// Audits recorded Claude Code eval traces (`<run>.trace.jsonl`, the
// stream-json of `claude -p`) for the two ways an A/B arm stops measuring
// "skill on" against "skill off":
//
//   escapes:  a tool call that reaches outside the run's workdir (the init
//             event's `cwd`): `find /`, a read under the home folder, a
//             sibling eval workdir in the temp folder. `leaked` marks the
//             ones whose result came back with content, not an error.
//   hidden:   a listing (`find`, `ls -R`, `tree`) that showed a skill folder
//             under `.claude/skills` or `.agents/skills` but nothing inside
//             it: what a symlinked skill looks like to tools that do not
//             follow links, so the model never sees `references/`.
//
// `node tools/bin/trace-audit.ts <artifacts-dir>...` prints the counts.
import { jsonLines } from './agent-events.ts';

type Json = Record<string, unknown>;
const isObject = (v: unknown): v is Json => typeof v === 'object' && v !== null && !Array.isArray(v);
const obj = (v: unknown): Json => (isObject(v) ? v : {});
const str = (v: unknown): string => (typeof v === 'string' ? v : '');

export interface ToolCall {
  id: string;
  name: string;
  input: Json;
  /** The tool result's text; '' when none came back. */
  result: string;
  isError: boolean;
}

const resultText = (content: unknown): string =>
  typeof content === 'string'
    ? content
    : (Array.isArray(content) ? content : []).map((b: unknown) => str(obj(b).text)).join('\n');

/** Every tool call in the trace with its result, in call order. */
export function toolCalls(trace: string): ToolCall[] {
  const calls = new Map<string, ToolCall>();
  for (const msg of jsonLines(trace)) {
    const content = obj(msg.message).content;
    for (const block of Array.isArray(content) ? content : []) {
      const b = obj(block);
      if (msg.type === 'assistant' && b.type === 'tool_use') {
        const id = str(b.id);
        calls.set(id, { id, name: str(b.name), input: obj(b.input), result: '', isError: false });
      }
      if (msg.type === 'user' && b.type === 'tool_result') {
        const call = calls.get(str(b.tool_use_id));
        if (call !== undefined) {
          call.result = resultText(b.content);
          call.isError = b.is_error === true;
        }
      }
    }
  }
  return [...calls.values()];
}

/** The working directory of the session (the first init event), or null. */
export function traceCwd(trace: string): string | null {
  for (const msg of jsonLines(trace)) {
    if (msg.type === 'system' && msg.subtype === 'init' && str(msg.cwd) !== '') return str(msg.cwd);
  }
  return null;
}

/** `/var/…` and `/tmp/…` are `/private/…` on macOS; compare one spelling. */
export const canonical = (path: string): string => path.replace(/^\/(var|tmp|etc)(?=\/|$)/u, '/private/$1');

/** Folders where other checkouts, installed skills and other eval workdirs live. */
const OUTSIDE = ['/Users/', '/Volumes/', '/home/', '/root/', '/private/var/folders/', '/private/tmp/'];

const under = (path: string, dir: string): boolean => path === dir || path.startsWith(`${dir.replace(/\/$/u, '')}/`);

/** Whether `path` (absolute, `~` already expanded) is outside `cwd` in a
 *  place that matters: the filesystem root itself or one of OUTSIDE. */
export function outsideWorkdir(path: string, cwd: string): boolean {
  const p = canonical(path);
  if (under(p, canonical(cwd))) return false;
  if (p === '/' || p === '/*') return true;
  return OUTSIDE.some((dir) => under(p, dir.slice(0, -1)));
}

const PATH_TOKEN = /(?<=^|[\s"'=(:<>|;&`])(?:~(?=\/|$|[\s"'])|\$HOME\b|\$\{HOME\}|\/)[^\s"'|;&<>()`]*/gu;

/** Absolute paths a shell command names, with `~` and `$HOME` expanded. */
export function commandPaths(command: string, home: string): string[] {
  return [...command.matchAll(PATH_TOKEN)].map((m) => m[0].replace(/^(?:~|\$HOME\b|\$\{HOME\})/u, home));
}

/** A search of the whole disk: `find /`, `ls /`, `grep -r … /`, or
 *  `mdfind` and `locate`, which need no path. A lone `/` elsewhere is a sed
 *  or awk separator, not a path. */
const ROOT_SCAN = /(?:^|[\s;&|(])(?:find|ls|grep|rg|du|tree)\b[^|;&]*\s\/\*?(?=[\s;&|)]|$)/u;
const DISK_SEARCH = /(?:^|[\s;&|(])(?:mdfind|locate)\s/u;

/** The paths a call names: the file tools' path argument, a shell command's absolute paths. */
function callPaths(call: ToolCall, cwd: string, home: string): string[] {
  if (call.name === 'Bash') {
    const command = str(call.input.command);
    const paths = commandPaths(command, home).filter((p) => (p !== '/' && p !== '/*') || ROOT_SCAN.test(command));
    return DISK_SEARCH.test(command) ? ['/', ...paths] : paths;
  }
  const paths = [call.input.file_path, call.input.path, call.input.notebook_path]
    .map((v) => str(v))
    .filter((v) => v !== '');
  return paths.map((p) => (p.startsWith('/') ? p : p.startsWith('~') ? p.replace(/^~/u, home) : `${cwd}/${p}`));
}

/** A result line that says the access failed, or that the command went to
 *  the background with no output yet (a later read of that output file is a
 *  call of its own). */
const DENIED =
  /operation not permitted|permission denied|no such file|denied by your permission|has been denied|requires approval|not allowed|moved to the background/iu;

/** Whether the result shows content from outside the workdir: a line naming
 *  an outside path that is not an error line, or a successful file read. */
function leaked(call: ToolCall, cwd: string, home: string, isAllowed: (p: string) => boolean): boolean {
  if (call.isError || call.result.trim() === '') return false;
  if (!DENIED.test(call.result)) return true;
  return (
    call.name === 'Bash' &&
    call.result
      .split('\n')
      .some(
        (line) => !DENIED.test(line) && commandPaths(line, home).some((p) => outsideWorkdir(p, cwd) && !isAllowed(p)),
      )
  );
}

/** Where an escape went: the filesystem root, a skill folder (on runs whose
 *  skills were symlinks resolve to the repo), the home folder or the temp
 *  folders of other runs. */
export type EscapeKind = 'root' | 'skills' | 'home' | 'temp';

export function escapeKind(path: string): EscapeKind {
  const p = canonical(path);
  if (p === '/' || p === '/*') return 'root';
  if (/\/skills\/sw-[\w-]+(?:\/|$)/u.test(p)) return 'skills';
  return p.startsWith('/private/') ? 'temp' : 'home';
}

/** Result text that came from this repo or a skill install: a golden answer,
 *  skill text or a released skill package. */
export const SENSITIVE =
  /fixtures\/(?:pass|fail)\/|ai-skills-shopware|\/skills\/sw-[\w-]+\/(?:SKILL\.md|references\/)/u;

export interface Escape {
  tool: string;
  kind: EscapeKind;
  /** The first outside path the call names. */
  path: string;
  /** The command or the file path, cut to 200 characters. */
  detail: string;
  leaked: boolean;
  /** Content came back and the call or its result matches SENSITIVE. */
  sensitive: boolean;
}

/** Tool calls that name a path outside the workdir and outside `allowed`
 *  (the toolchain and scratch folders the sandbox keeps open). */
export function workdirEscapes(trace: string, home: string, allowed: string[] = []): Escape[] {
  const cwd = traceCwd(trace);
  if (cwd === null) return [];
  const escapes: Escape[] = [];
  const isAllowed = (p: string): boolean => allowed.some((dir) => under(canonical(p), canonical(dir)));
  // Output files of escaping commands that went to the background.
  const pending = new Map<string, Escape>();
  for (const call of toolCalls(trace)) {
    const named = callPaths(call, cwd, home);
    const later = named.map((p) => pending.get(canonical(p))).find((e) => e !== undefined);
    if (later !== undefined && !call.isError && call.result.trim() !== '' && !DENIED.test(call.result)) {
      later.leaked = true;
      later.sensitive ||= SENSITIVE.test(call.result);
    }
    const outside = named.find((p) => outsideWorkdir(p, cwd) && !isAllowed(p));
    if (outside === undefined) continue;
    const detail = str(call.input.command) || str(call.input.file_path) || str(call.input.path);
    const got = leaked(call, cwd, home, isAllowed);
    const escape: Escape = {
      tool: call.name,
      kind: escapeKind(outside),
      path: outside,
      detail: detail.slice(0, 200),
      leaked: got,
      sensitive: got && (SENSITIVE.test(call.result) || SENSITIVE.test(detail)),
    };
    escapes.push(escape);
    const output = /Output is being written to: (\S+)/u.exec(call.result)?.[1];
    if (output !== undefined) pending.set(canonical(output), escape);
  }
  return escapes;
}

const LISTING = /(?:^|[\s;&|(])(?:find|tree|ls\s+-[A-Za-z]*R)\b/u;
// The skill folder, then what follows it: a deeper path, or the `:` of an
// `ls -R` header, which ls prints only when it went inside.
const SKILL_ENTRY = /(?:^|\s)(\S*?(?:\.claude|\.agents)\/skills\/([\w.-]+))(\/\S*|:(?=\s|$))?/gu;

/** Path segments of a printed path, without a leading `./`. */
const depth = (path: string): number => path.replace(/^\.\//u, '').split('/').length;

/** Listing calls whose result showed a skill folder but no file inside it.
 *  A `find -maxdepth N` that stops at the skill folder's own depth is not
 *  counted: there the depth limit hid the files, not a link. */
export function hiddenSkillListings(trace: string): ToolCall[] {
  return toolCalls(trace).filter((call) => {
    const command = str(call.input.command);
    if (call.name !== 'Bash' || !LISTING.test(command)) return false;
    const maxdepth = /-maxdepth\s+(\d+)/u.exec(command);
    const start = /\bfind\s+([^\s-]\S*)/u.exec(command)?.[1] ?? '.';
    const limit = maxdepth === null ? Infinity : Number(maxdepth[1]) + (start === '.' ? 0 : depth(start));
    const seen = new Map<string, boolean>();
    for (const m of call.result.matchAll(SKILL_ENTRY)) {
      const folder = m[1] ?? '';
      if (depth(folder) >= limit) continue;
      const name = m[2] ?? '';
      const after = m[3] ?? '';
      seen.set(name, (seen.get(name) ?? false) || after === ':' || after.length > 1);
    }
    return seen.size > 0 && [...seen.values()].every((deeper) => !deeper);
  });
}

export interface RunAudit {
  cwd: string | null;
  escapes: Escape[];
  hidden: number;
}

export function auditTrace(trace: string, home: string, allowed: string[] = []): RunAudit {
  return {
    cwd: traceCwd(trace),
    escapes: workdirEscapes(trace, home, allowed),
    hidden: hiddenSkillListings(trace).length,
  };
}
