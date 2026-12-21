import assert from 'node:assert/strict';
import { chmodSync, mkdirSync, mkdtempSync, realpathSync, symlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { describe, test } from 'node:test';
import { claudeIsolation, claudeSettings, sandboxTemp, tempDirs, toolchainDirs } from '../src/claude-isolation.ts';

const base = realpathSync(mkdtempSync(join(tmpdir(), 'isolation-test-')));

function exe(path: string): void {
  writeFileSync(path, '#!/bin/sh\n');
  chmodSync(path, 0o755);
}

describe('toolchainDirs', () => {
  test('keeps the PATH folder and the linked install prefix of a home-folder tool readable', () => {
    const home = join(base, 'home');
    const nvm = join(home, '.nvm/versions/node/v26/bin');
    const local = join(home, '.local/bin');
    const system = join(base, 'usr/bin');
    for (const dir of [nvm, local, system]) mkdirSync(dir, { recursive: true });
    exe(join(nvm, 'node'));
    symlinkSync(join(nvm, 'node'), join(local, 'node'));
    exe(join(system, 'php'));
    const dirs = toolchainDirs({ PATH: [local, system].join(':') }, home);
    assert.deepEqual(dirs, [join(home, '.local/bin'), join(home, '.nvm/versions/node/v26')]);
  });
  test('a tool outside the home folder needs no grant', () => {
    const system = join(base, 'opt/bin');
    mkdirSync(system, { recursive: true });
    exe(join(system, 'git'));
    assert.deepEqual(toolchainDirs({ PATH: system }, join(base, 'nobody')), []);
  });
});

describe('tempDirs', () => {
  test('covers the temp folder, /private/tmp and the folder that holds other runs', () => {
    const runs = join(base, 'runs');
    const cwd = join(runs, 'eval-x.AAAA/work');
    mkdirSync(cwd, { recursive: true });
    const dirs = tempDirs({ TMPDIR: runs }, cwd);
    assert.ok(dirs.includes('/private/tmp'));
    assert.ok(dirs.includes(runs));
    assert.ok(dirs.includes(realpathSync(tmpdir()).replace(/\/$/u, '')));
  });
  test('never denies the filesystem root', () => {
    assert.ok(!tempDirs({}, '/a').includes('/'));
  });
});

describe('claudeSettings', () => {
  const cwd = join(base, 'runs/eval-y.BBBB/work');
  mkdirSync(cwd, { recursive: true });
  const settings = claudeSettings({ cwd, temp: [join(base, 'runs')], toolchain: ['/h/.nvm'], scratch: ['/s'] });
  const text = JSON.stringify(settings);
  test('a sandbox that cannot be skipped, with the workdir and the toolchain re-opened', () => {
    assert.ok('sandbox' in settings);
    assert.deepEqual(settings.sandbox, {
      enabled: true,
      failIfUnavailable: true,
      autoAllowBashIfSandboxed: true,
      allowUnsandboxedCommands: false,
      filesystem: {
        denyRead: ['~/', '/Volumes', join(base, 'runs')],
        allowRead: [cwd, '/s', '/h/.nvm'],
        allowWrite: [cwd, '/s'],
      },
    });
  });
  test('Bash runs without asking, file tools are denied the home folder and the web; no auto memory', () => {
    const parsed: unknown = JSON.parse(text);
    assert.ok(typeof parsed === 'object' && parsed !== null && 'permissions' in parsed);
    assert.match(JSON.stringify(parsed.permissions), /"Read\(~\/\*\*\)".*"WebFetch","WebSearch"/u);
    assert.match(JSON.stringify(parsed.permissions), /"allow":\["Bash"\]/u);
    assert.match(text, /"autoMemoryEnabled":false/u);
  });
  test('the file tools never deny a temp folder, which holds the workdir itself', () => {
    assert.ok('permissions' in settings && !JSON.stringify(settings.permissions).includes(base));
  });
});

describe('claudeIsolation', () => {
  test('sandbox by default, with git kept off the unreadable ~/.gitconfig', () => {
    const flags = claudeIsolation({ PATH: '' }, base, join(base, 'home'));
    assert.ok(typeof flags !== 'string');
    assert.deepEqual(flags.args.slice(0, 4), ['--permission-mode', 'acceptEdits', '--permission-prompts', 'none']);
    assert.equal(flags.args[4], '--settings');
    assert.equal(flags.env.GIT_CONFIG_GLOBAL, '/dev/null');
  });
  test("the sandbox's own TMPDIR stays usable while /private/tmp is denied", () => {
    const flags = claudeIsolation({ PATH: '' }, base, join(base, 'home'));
    assert.ok(typeof flags !== 'string');
    const settings: unknown = JSON.parse(flags.args[5] ?? '');
    assert.ok(typeof settings === 'object' && settings !== null && 'sandbox' in settings);
    const sandbox = JSON.stringify(settings.sandbox);
    assert.match(sandbox, /"denyRead":\[[^\]]*"\/private\/tmp"/u);
    for (const dir of sandboxTemp()) assert.match(sandbox, new RegExp(`"allowWrite":\\[[^\\]]*"${dir}"`, 'u'));
  });
  test('none is the old bypass and leaves the environment alone; anything else is an error', () => {
    const env = { TASK_ISOLATION: 'none' };
    assert.deepEqual(claudeIsolation(env, base), { args: ['--dangerously-skip-permissions'], env });
    assert.equal(claudeIsolation({ TASK_ISOLATION: 'yes' }, base), 'TASK_ISOLATION must be sandbox or none');
  });
});
