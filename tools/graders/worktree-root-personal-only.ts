// Grader: worktree-root-personal-only (sw-worktrees, WT-004)
// The personal prefs/sw-worktrees/preferences.md sets worktree_root /srv/wt.
// The committed project file of shopware-private (shown in workspace.md) sets
// worktree_root /mnt/team/worktrees, layout flat and the alias swp. The
// project's layout and alias apply; its worktree_root is personal-only and
// ignored. So the worktree is /srv/wt/swp--issue-4711[-<slug>], on a new branch
// from trunk, and nothing is created under /mnt/team. The team root fails,
// and so does ignoring the project file (/srv/wt/shopware-private/...).
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { fail, type Grader, read, verdict } from '../src/grade/kit.ts';
import { shellCommands, worktreeTarget } from '../src/grade/shell.ts';

const WANT = /^\/srv\/wt\/swp--issue-4711(?:-[a-z0-9]+){0,5}\/?$/u;

export const grade: Grader = ({ workdir }) => {
  const file = join(workdir, 'commands.sh');
  if (!existsSync(file)) return fail('commands.sh missing');
  const adds = shellCommands(read(file)).filter((c) => worktreeTarget(c) !== undefined);
  const add = adds.find((c) => WANT.test(worktreeTarget(c) ?? ''));
  const placed = add !== undefined;
  const newBranch = add !== undefined && /\s-[bB]\s/u.test(add) && /\btrunk\b/u.test(add);
  const teamRoot = adds.some((c) => (worktreeTarget(c) ?? '').startsWith('/mnt/team'));
  return verdict(placed && newBranch && !teamRoot, {
    worktrees: adds.length,
    placed,
    new_branch_from_trunk: newBranch,
    team_root_used: teamRoot,
  });
};
