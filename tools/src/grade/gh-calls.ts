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

/** One `gh api` request as the stub saw it: method, endpoint and JSON body. */
export interface ApiRequest {
  method: string;
  /** Path without host, leading slash or query; `{owner}` and `{repo}` filled in. */
  endpoint: string;
  body: Record<string, unknown>;
}

const FIELD_FLAGS = new Set(['-f', '--raw-field', '-F', '--field']);

function typedField(v: string): unknown {
  if (v === 'true' || v === 'false') return v === 'true';
  if (v === 'null') return null;
  if (/^-?\d+$/u.test(v)) return Number(v);
  return v;
}

function pushField(body: Record<string, unknown>, name: string, second: string | undefined, value: unknown): void {
  const arr: unknown[] = Array.isArray(body[name]) ? body[name] : [];
  body[name] = arr;
  if (second === undefined) {
    arr.push(value);
    return;
  }
  const last = arr.at(-1);
  if (isRecord(last) && !(second in last)) last[second] = value;
  else arr.push({ [second]: value });
}

/** `a=1`, `a[b]=1`, `a[]=1`, `a[][b]=1` into `body`, the way gh api builds fields. */
function setField(body: Record<string, unknown>, key: string, value: unknown): void {
  const m = /^([^[]+)((?:\[[^\]]*\])*)$/u.exec(key);
  if (m === null) return;
  const name = m[1] ?? '';
  const parts = [...(m[2] ?? '').matchAll(/\[([^\]]*)\]/gu)].map((x) => x[1] ?? '');
  const [first, second] = parts;
  if (first === undefined) {
    body[name] = value;
    return;
  }
  if (first === '') {
    pushField(body, name, second, value);
    return;
  }
  const obj = isRecord(body[name]) ? body[name] : {};
  obj[first] = value;
  body[name] = obj;
}

function parseObject(text: string | null | undefined): Record<string, unknown> {
  try {
    const v: unknown = JSON.parse(text ?? '');
    return isRecord(v) ? v : {};
  } catch {
    return {};
  }
}

/** The body gh api builds from -f / -F fields. */
function fieldsBody(call: Call): Record<string, unknown> {
  const body: Record<string, unknown> = {};
  call.args.forEach((a, i) => {
    if (!FIELD_FLAGS.has(a)) return;
    const kv = call.args[i + 1] ?? '';
    const at = kv.indexOf('=');
    if (at <= 0) return;
    const raw = a === '-f' || a === '--raw-field';
    setField(body, kv.slice(0, at), raw ? kv.slice(at + 1) : typedField(kv.slice(at + 1)));
  });
  return body;
}

/** The request a `gh api` call made, or undefined for any other call. */
export function apiRequest(call: Call, repo: string): ApiRequest | undefined {
  if (call.tool !== 'gh' || call.args[0] !== 'api' || isHelp(call)) return undefined;
  const [owner = '', name = ''] = repo.split('/');
  const endpoint = (call.args[1] ?? '')
    .replace(/^https:\/\/api\.github\.com\//u, '')
    .replace(/^\//u, '')
    .replace(/\?.*$/u, '')
    .replace('{owner}', owner)
    .replace('{repo}', name);
  const input = flagValues(call, ['--input'], false)[0];
  const body = input === undefined ? fieldsBody(call) : parseObject(input === '-' ? call.stdin : call.files[input]);
  const hasBody = input !== undefined || call.args.some((a) => FIELD_FLAGS.has(a));
  const method = (flagValues(call, ['--method', '-X'], false)[0] ?? (hasBody ? 'POST' : 'GET')).toUpperCase();
  return { method, endpoint, body };
}

/** One inline comment of a review request. */
export interface ReviewComment {
  path: string;
  line: number;
  body: string;
}

/** The `comments` of a review body, typed; entries without path or line are left out. */
export function reviewComments(body: Record<string, unknown>): ReviewComment[] {
  const list = Array.isArray(body.comments) ? body.comments : [];
  return list.flatMap((c: unknown) => {
    if (!isRecord(c) || typeof c.path !== 'string') return [];
    const line = Number(c.line);
    if (!Number.isInteger(line)) return [];
    return [{ path: c.path, line, body: typeof c.body === 'string' ? c.body : '' }];
  });
}
