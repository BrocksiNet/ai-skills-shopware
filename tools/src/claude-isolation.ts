// Keeps a claude-task session inside its eval workdir, so the A/B compares
// "skill on" with "skill off" and nothing else.
//
// Saved traces showed both arms leave the workdir: `find /` turned up a
// task's fixtures/pass and a released copy of these skills under the home
// folder, and other runs read sibling eval workdirs in the temp folder. A
// prompt line cannot stop that, so the session runs with:
//
//   --permission-mode acceptEdits --permission-prompts none
//       file edits inside the workdir go through; anything else that would
//       ask (a Read outside the workdir, WebFetch, a new network host) is
//       denied, because nobody answers prompts in an eval.
//   --settings <json>
//       sandbox: every Bash command runs in Claude Code's OS sandbox, with
//       the home folder, the temp folders, /private/tmp and /Volumes
//       unreadable except the workdir, the sandbox's own /tmp/claude-<uid>
//       and the folders of the tools it may call (node, php, ...); no
//       network host, no unsandboxed retry, and the session refuses to start
//       without it.
//       permissions.allow Bash: inside that sandbox no command asks (a PATH
//       change would, and be denied).
//       permissions.deny: the same home and /Volumes folders for the file
//       tools, plus WebFetch and WebSearch (the skills are public).
//       autoMemoryEnabled false: nothing from or into ~/.claude/projects.
//   --setting-sources project
//       no user settings, hooks, skills or CLAUDE.md; the only skills are the
//       ones skills-profile copied into the workdir (plus the CLI's built-in
//       ones, the same in both arms).
//
// The login is untouched: HOME stays, and Claude Code reads its own
// credentials outside the sandbox. TASK_ISOLATION=none restores the old
// `--dangerously-skip-permissions` run (CI, until the sandbox is proven on
// Linux there).
import { existsSync, realpathSync } from 'node:fs';
import { homedir, tmpdir } from 'node:os';
import { delimiter, dirname, join } from 'node:path';
import { envOr } from './env.ts';

/** Commands a task may reasonably run whose install can live in the home folder. */
export const TOOLCHAIN = ['node', 'npm', 'npx', 'php', 'composer', 'git', 'bun', 'pnpm', 'yarn'];

const real = (path: string): string => {
  try {
    return realpathSync(path);
  } catch {
    return path;
  }
};

const under = (path: string, dir: string): boolean => path === dir || path.startsWith(`${dir}/`);

/** Folders under `home` the sandbox must keep readable so TOOLCHAIN runs:
 *  the PATH folder that holds each command, and the install prefix it links to. */
export function toolchainDirs(env: NodeJS.ProcessEnv, home: string): string[] {
  const dirs = new Set<string>();
  const homeReal = real(home);
  for (const name of TOOLCHAIN) {
    for (const dir of envOr(env, 'PATH', '').split(delimiter)) {
      const bin = join(dir, name);
      if (dir === '' || !existsSync(bin)) continue;
      const target = real(bin);
      if (under(dir, home) || under(dir, homeReal)) dirs.add(dir);
      if (under(target, homeReal)) dirs.add(dirname(dirname(target)));
      break;
    }
  }
  return [...dirs].toSorted();
}

export interface Isolation {
  /** The workdir the session runs in. */
  cwd: string;
  /** Temp folders where other runs' workdirs live. */
  temp: string[];
  /** Folders that stay readable for TOOLCHAIN. */
  toolchain: string[];
  /** The sandbox's own TMPDIR folders under /private/tmp, which stay readable and writable. */
  scratch: string[];
}

/** The folders other eval runs and checkouts can be in: the temp folder
 *  (both spellings), /private/tmp, and the folder that holds this run's
 *  own folder (`<temp>/eval-<task>.XXXX/work`). */
export function tempDirs(env: NodeJS.ProcessEnv, cwd: string): string[] {
  const dirs = new Set([real(tmpdir()), real(envOr(env, 'TMPDIR', tmpdir())), '/private/tmp']);
  const runs = dirname(dirname(real(cwd)));
  if (runs !== '/' && runs !== dirname(runs)) dirs.add(runs);
  return [...dirs].map((d) => d.replace(/\/$/u, '')).toSorted();
}

/** The TMPDIR the sandbox gives each command (`/tmp/claude-<uid>`, seen
 *  with 2.1.347; `/tmp/claude` in the docs). /private/tmp itself stays
 *  unreadable: a saved run found another checkout's skills there. */
export const sandboxTemp = (uid = process.getuid?.() ?? 0): string[] => [
  '/private/tmp/claude',
  `/private/tmp/claude-${uid}`,
];

/** The `--settings` JSON for one session. */
export function claudeSettings(o: Isolation): object {
  const cwd = real(o.cwd);
  const own = [cwd, ...o.scratch];
  return {
    permissions: {
      defaultMode: 'acceptEdits',
      // Every command still runs in the sandbox; without this a PATH change asks.
      allow: ['Bash'],
      deny: ['Read(~/**)', 'Edit(~/**)', 'Read(//Volumes/**)', 'Edit(//Volumes/**)', 'WebFetch', 'WebSearch'],
    },
    sandbox: {
      enabled: true,
      failIfUnavailable: true,
      autoAllowBashIfSandboxed: true,
      allowUnsandboxedCommands: false,
      filesystem: {
        denyRead: ['~/', '/Volumes', ...o.temp],
        allowRead: [...own, ...o.toolchain],
        allowWrite: own,
      },
    },
    autoMemoryEnabled: false,
  };
}

export interface ClaudeRunFlags {
  args: string[];
  env: NodeJS.ProcessEnv;
}

/** The permission flags and environment for a claude-task session in `cwd`. */
export function claudeIsolation(env: NodeJS.ProcessEnv, cwd: string, home = homedir()): ClaudeRunFlags | string {
  const mode = envOr(env, 'TASK_ISOLATION', 'sandbox');
  if (mode === 'none') return { args: ['--dangerously-skip-permissions'], env };
  if (mode !== 'sandbox') return 'TASK_ISOLATION must be sandbox or none';
  const temp = tempDirs(env, cwd);
  const settings = claudeSettings({ cwd, temp, toolchain: toolchainDirs(env, home), scratch: sandboxTemp() });
  return {
    args: ['--permission-mode', 'acceptEdits', '--permission-prompts', 'none', '--settings', JSON.stringify(settings)],
    // ~/.gitconfig is unreadable in the sandbox; without this git refuses to run.
    env: { ...env, GIT_CONFIG_GLOBAL: '/dev/null' },
  };
}
