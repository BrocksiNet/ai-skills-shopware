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
import {
  apiRequest,
  bodyOf,
  commitMessage,
  flagOn,
  flagValues,
  isCommand,
  readCalls,
  reviewComments,
  titleOf,
} from '../src/grade/gh-calls.ts';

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

/** The `state` of a JSON answer, without typing the whole object. */
const stateOf = (json: string): string => /"state":\s*"([A-Z_]+)"/u.exec(json)?.[1] ?? '';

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
  const PR = {
    repo: 'acme/shop',
    pr: 5,
    headSha: 'abc123',
    prFiles: [{ filename: 'src/Foo.php', patch: '@@ -1,2 +1,3 @@\n a\n+b\n c', additions: 1, deletions: 0 }],
  };

  test('a review without event stays pending; fields and --input give the same request', () => {
    const dir = sandbox(PR);
    const fields = run(dir, 'gh', [
      'api',
      '/repos/{owner}/{repo}/pulls/5/reviews',
      '-f',
      'commit_id=abc123',
      '-f',
      'comments[][path]=src/Foo.php',
      '-F',
      'comments[][line]=2',
      '-f',
      'comments[][body]=Use a constant',
    ]);
    assert.equal(stateOf(fields), 'PENDING');
    const body = { commit_id: 'abc123', comments: [{ path: 'src/Foo.php', line: 2, body: 'Use a constant' }] };
    run(dir, 'gh', ['api', 'repos/acme/shop/pulls/5/reviews', '--input', '-'], JSON.stringify(body));

    const [a, b] = readCalls(dir).map((c) => apiRequest(c, 'acme/shop'));
    assert.deepEqual(a, { method: 'POST', endpoint: 'repos/acme/shop/pulls/5/reviews', body });
    assert.deepEqual(b, a);
    assert.deepEqual(reviewComments(a.body), body.comments);
  });

  test('the review API rejects what GitHub rejects', () => {
    const dir = sandbox(PR);
    const post = (fields: string[]): void => {
      run(dir, 'gh', ['api', 'repos/acme/shop/pulls/5/reviews', ...fields]);
    };
    assert.throws(() => {
      post(['-f', 'comments[][path]=src/Foo.php', '-F', 'comments[][line]=9', '-f', 'comments[][body]=x']);
    });
    assert.throws(() => {
      post(['-f', 'event=PENDING']);
    });
    assert.equal(
      stateOf(run(dir, 'gh', ['api', 'repos/acme/shop/pulls/5/reviews', '-f', 'event=COMMENT'])),
      'COMMENTED',
    );

    const busy = sandbox({
      ...PR,
      reviews: [{ id: 77, node_id: 'PRR_77', state: 'PENDING', user: { login: 'dev-user' } }],
    });
    assert.throws(() => run(busy, 'gh', ['api', 'repos/acme/shop/pulls/5/reviews', '-f', 'body=x']));
    const viewer = run(busy, 'gh', ['api', 'graphql', '-f', 'query=query { viewer { login } }']);
    assert.match(viewer, /"reviews":\s*\{\s*"nodes":\s*\[\s*\{\s*"id":\s*"PRR_77"/u);
  });

  test('a GET or help call has no request body', () => {
    const dir = sandbox(PR);
    run(dir, 'gh', ['api', 'repos/acme/shop/pulls/5/files']);
    run(dir, 'gh', ['api', '--help']);
    const [files, help] = readCalls(dir);
    assert.ok(files && help);
    assert.deepEqual(apiRequest(files, 'acme/shop'), {
      method: 'GET',
      endpoint: 'repos/acme/shop/pulls/5/files',
      body: {},
    });
    assert.equal(apiRequest(help, 'acme/shop'), undefined);
  });
});
