// The stub gh and git that sw-pr-create and sw-issue-create tasks ship as
// bin/gh and bin/git (evals/tools/gh-stub/stub), and the call log graders read
// through src/grade/gh-calls.ts.
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import {
  copyFileSync,
  existsSync,
  mkdirSync,
  mkdtempSync,
  readdirSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { after, describe, test } from 'node:test';
import { bodyOf, commitMessage, flagOn, flagValues, isCommand, readCalls, titleOf } from '../src/grade/gh-calls.ts';

const ROOT = join(import.meta.dirname, '..', '..');
const STUB = join(ROOT, 'evals', 'tools', 'gh-stub', 'stub');
const TASKS = join(ROOT, 'evals', 'tasks');

const tmp = mkdtempSync(join(tmpdir(), 'gh-stub-test-'));
after(() => {
  rmSync(tmp, { recursive: true, force: true });
});

function sandbox(config: object): string {
  const dir = mkdtempSync(join(tmp, 'w-'));
  mkdirSync(join(dir, 'bin'));
  for (const name of ['gh', 'git']) copyFileSync(STUB, join(dir, 'bin', name));
  writeFileSync(join(dir, 'bin', 'stub.json'), JSON.stringify(config));
  return dir;
}

const run = (dir: string, tool: string, args: string[], input = ''): string =>
  execFileSync(process.execPath, [join(dir, 'bin', tool), ...args], {
    cwd: dir,
    input,
    encoding: 'utf8',
    stdio: 'pipe',
  });

describe('gh stub', () => {
  test('every task fixture ships an exact copy as bin/gh and bin/git', () => {
    const stub = readFileSync(STUB, 'utf8');
    const copies = readdirSync(TASKS)
      .map((t) => join(TASKS, t, 'fixture', 'bin'))
      .filter((bin) => existsSync(join(bin, 'stub.json')));
    assert.ok(copies.length >= 8, `found ${copies.length} stub fixtures`);
    for (const bin of copies) {
      for (const name of ['gh', 'git']) assert.equal(readFileSync(join(bin, name), 'utf8'), stub, join(bin, name));
    }
  });

  test('logs calls with body files and stdin and answers like gh', () => {
    const dir = sandbox({ repo: 'acme/shop', pr: 9, labels: ['bug'] });
    writeFileSync(join(dir, 'body.md'), 'What changes\n');
    const url = run(dir, 'gh', [
      'pr',
      'create',
      '--draft',
      '--label',
      'bug,ui',
      '-t',
      'fix: x',
      '--body-file',
      'body.md',
    ]);
    assert.equal(url, 'https://github.com/acme/shop/pull/9\n');
    assert.equal(run(dir, 'gh', ['repo', 'view', '--json', 'nameWithOwner', '-q', '.nameWithOwner']), 'acme/shop\n');
    assert.equal(run(dir, 'gh', ['label', 'list']), 'bug\n');
    run(dir, 'git', ['commit', '-F', '-'], 'feat: y\n');
    rmSync(join(dir, 'body.md'));

    const [create, view, labels, commit] = readCalls(dir);
    assert.ok(create && view && labels && commit);
    assert.ok(isCommand(create, 'gh', 'pr', 'create'));
    assert.ok(flagOn(create, ['--draft']));
    assert.deepEqual(flagValues(create, ['--label']), ['bug', 'ui']);
    assert.equal(titleOf(create), 'fix: x');
    assert.equal(bodyOf(create), 'What changes\n');
    assert.ok(isCommand(commit, 'git', 'commit'));
    assert.equal(commitMessage(commit), 'feat: y\n');
  });

  test('a --help call is not the command it asks about', () => {
    const dir = sandbox({});
    run(dir, 'gh', ['pr', 'create', '--help']);
    run(dir, 'gh', ['pr', 'create', '-h']);
    run(dir, 'gh', ['pr', 'create', '--draft', '-t', 'fix: x', '-b', 'y']);
    const creates = readCalls(dir).filter((c) => isCommand(c, 'gh', 'pr', 'create'));
    assert.equal(creates.length, 1);
    assert.ok(creates[0] && flagOn(creates[0], ['--draft']));
  });

  test('pr view finds no PR, so the agent opens one', () => {
    const dir = sandbox({});
    assert.throws(() => run(dir, 'gh', ['pr', 'view', '--json', 'url']));
    assert.equal(readCalls(dir).length, 1);
  });
});
