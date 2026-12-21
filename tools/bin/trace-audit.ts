// Counts eval runs that left their workdir or could not see a skill's files.
// See tools/src/trace-audit.ts.
//
//   node tools/bin/trace-audit.ts [--list] <results.jsonl.artifacts>...
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { homedir } from 'node:os';
import { basename, join } from 'node:path';
import { stdout } from '../src/cli.ts';
import { sandboxTemp, toolchainDirs } from '../src/claude-isolation.ts';
import { auditTrace } from '../src/trace-audit.ts';

function traces(dir: string): string[] {
  const out: string[] = [];
  for (const entry of readdirSync(dir)) {
    const path = join(dir, entry);
    if (statSync(path).isDirectory()) out.push(...traces(path));
    else if (/^(?:on|off)-\d+\.trace\.jsonl$/u.test(entry)) out.push(path);
  }
  return out;
}

const COLUMNS = ['runs', 'tried', 'root', 'home', 'temp', 'skills', 'sensitive', 'hidden'] as const;
type Tally = Record<(typeof COLUMNS)[number], number>;
const empty = (): Tally => ({ runs: 0, tried: 0, root: 0, home: 0, temp: 0, skills: 0, sensitive: 0, hidden: 0 });

function main(): number {
  const args = process.argv.slice(2);
  const list = args.includes('--list');
  const dirs = args.filter((a) => a !== '--list');
  if (dirs.length === 0) {
    console.error('usage: trace-audit.ts [--list] <artifacts-dir>...');
    return 2;
  }
  const home = homedir();
  // The toolchain and scratch folders claude-task keeps open are not an escape.
  const allowed = [...toolchainDirs(process.env, home), ...sandboxTemp()];
  const tally: Record<'on' | 'off', Tally> = { on: empty(), off: empty() };
  for (const file of dirs.flatMap((dir) => traces(dir)).toSorted()) {
    const arm = basename(file).startsWith('on-') ? 'on' : 'off';
    const audit = auditTrace(readFileSync(file, 'utf8'), home, allowed);
    const t = tally[arm];
    t.runs += 1;
    const got = audit.escapes.filter((e) => e.leaked);
    if (audit.escapes.length > 0) t.tried += 1;
    for (const kind of ['root', 'home', 'temp', 'skills'] as const) if (got.some((e) => e.kind === kind)) t[kind] += 1;
    if (got.some((e) => e.sensitive)) t.sensitive += 1;
    if (audit.hidden > 0) t.hidden += 1;
    if (list && (audit.escapes.length > 0 || audit.hidden > 0)) {
      stdout(`${file}\n`);
      for (const e of audit.escapes) {
        const tag = e.sensitive ? 'SENS' : e.leaked ? 'LEAK' : 'try ';
        stdout(`  ${tag} ${e.kind.padEnd(6)} ${e.tool}: ${e.detail}\n`);
      }
      if (audit.hidden > 0) stdout(`  hidden: ${audit.hidden} listing(s) stopped at a skill folder\n`);
    }
  }
  // Runs per arm: `tried` named an outside path; root/home/temp/skills got
  // content back from there; `sensitive` got repo or skill text; `hidden`
  // listed a skill folder with nothing inside.
  stdout(`arm  ${COLUMNS.map((c) => c.padStart(9)).join(' ')}\n`);
  for (const arm of ['on', 'off'] as const) {
    stdout(`${arm.padEnd(4)} ${COLUMNS.map((c) => String(tally[arm][c]).padStart(9)).join(' ')}\n`);
  }
  return 0;
}

process.exitCode = main();
