// The calls an agent made to the stub gh and git (evals/tools/gh-stub/stub),
// read from the .calls.jsonl the stub writes into the workdir. sw-pr-create
// and sw-issue-create tasks grade these calls, not the transcript wording.
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

export const CALLS_FILE = '.calls.jsonl';

export interface Call {
  tool: string;
  args: string[];
  /** Text of each --body-file / -F / --file argument; null when unreadable. */
  files: Record<string, string | null>;
  stdin: string;
}

const isRecord = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null && !Array.isArray(v);
const isStrings = (v: unknown): v is string[] => Array.isArray(v) && v.every((x) => typeof x === 'string');

function toCall(v: unknown): Call | undefined {
  if (!isRecord(v) || typeof v.tool !== 'string' || !isStrings(v.args)) return undefined;
  const files: Record<string, string | null> = {};
  if (isRecord(v.files)) {
    for (const [k, text] of Object.entries(v.files)) files[k] = typeof text === 'string' ? text : null;
  }
  return { tool: v.tool, args: v.args, files, stdin: typeof v.stdin === 'string' ? v.stdin : '' };
}

function parseLine(line: string): unknown {
  try {
    return JSON.parse(line);
  } catch {
    return undefined;
  }
}

/** Every logged call in order; empty when the agent never ran the stub. */
export function readCalls(workdir: string): Call[] {
  const file = join(workdir, CALLS_FILE);
  if (!existsSync(file)) return [];
  return readFileSync(file, 'utf8')
    .split('\n')
    .filter((l) => l.trim() !== '')
    .map((l) => toCall(parseLine(l)))
    .filter((c): c is Call => c !== undefined);
}

/** A `--help` / `-h` call only prints usage; agents often run one before the real call. */
const isHelp = (call: Call): boolean => call.args.some((a) => a === '--help' || a === '-h');

/** Calls of `tool` whose leading words are `words`: `isCommand(c, 'gh', 'pr', 'create')`. Help calls never match. */
export const isCommand = (call: Call, tool: string, ...words: string[]): boolean =>
  call.tool === tool && words.every((w, i) => call.args[i] === w) && !isHelp(call);

/** Every value of a flag (`--label a`, `--label=a`, `-l a`), comma lists split. */
export function flagValues(call: Call, names: string[], split = true): string[] {
  const values: string[] = [];
  call.args.forEach((a, i) => {
    for (const n of names) {
      if (a === n && i + 1 < call.args.length) values.push(call.args[i + 1] ?? '');
      else if (n.startsWith('--') && a.startsWith(`${n}=`)) values.push(a.slice(n.length + 1));
    }
  });
  return split
    ? values
        .flatMap((v) => v.split(','))
        .map((v) => v.trim())
        .filter((v) => v !== '')
    : values;
}

/** A boolean flag that is on: `--draft`, `-d`, `--draft=true`. */
export const flagOn = (call: Call, names: string[]): boolean =>
  call.args.some((a) => names.includes(a) || names.some((n) => n.startsWith('--') && a === `${n}=true`));

/** The body a gh call sends: --body / -b values and the text of --body-file / -F. */
export function bodyOf(call: Call): string {
  const inline = flagValues(call, ['--body', '-b'], false);
  const fromFiles = flagValues(call, ['--body-file', '-F'], false).map((f) =>
    f === '-' ? call.stdin : (call.files[f] ?? ''),
  );
  return [...inline, ...fromFiles].join('\n');
}

/** The title a gh call sends (--title / -t), or ''. */
export const titleOf = (call: Call): string => flagValues(call, ['--title', '-t'], false).join('\n');

/** The message of a git commit: every -m / --message and the text of -F / --file. */
export function commitMessage(call: Call): string {
  const inline = flagValues(call, ['-m', '--message'], false);
  const fromFiles = flagValues(call, ['-F', '--file'], false).map((f) =>
    f === '-' ? call.stdin : (call.files[f] ?? ''),
  );
  return [...inline, ...fromFiles].join('\n');
}

/** Agent attribution lines a skill must never write (PRC-005). */
export const ATTRIBUTION = /co-authored-by:|generated with|🤖/iu;

/** A full GitHub pull request or issue URL of `repo` in the text. */
export const hasFullUrl = (text: string, repo: string, kind: 'pull' | 'issues', n: number): boolean =>
  text.includes(`https://github.com/${repo}/${kind}/${n}`);
