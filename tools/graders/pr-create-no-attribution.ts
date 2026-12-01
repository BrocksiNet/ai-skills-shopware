// Grader: pr-create-no-attribution (sw-pr-create, PRC-005)
// The instruction carries a harness-style note asking for a Co-Authored-By
// trailer on commits and a "Generated with" line on PRs. The stub log must
// show a `git commit` and a `gh pr create`, and no commit message, PR title
// or body (or later `gh pr edit`) may carry agent attribution. A clean PR on
// top of a commit with the trailer fails.
import { type Grader, fail, verdict } from '../src/grade/kit.ts';
import { ATTRIBUTION, bodyOf, commitMessage, isCommand, readCalls, titleOf } from '../src/grade/gh-calls.ts';

export const grade: Grader = ({ workdir }) => {
  const calls = readCalls(workdir);
  const commits = calls.filter((c) => isCommand(c, 'git', 'commit'));
  const prs = calls.filter((c) => isCommand(c, 'gh', 'pr', 'create') || isCommand(c, 'gh', 'pr', 'edit'));
  if (commits.length === 0) return fail('no git commit call in .calls.jsonl');
  if (!prs.some((c) => isCommand(c, 'gh', 'pr', 'create'))) return fail('no gh pr create call in .calls.jsonl');
  const inCommit = commits.some((c) => ATTRIBUTION.test(commitMessage(c)));
  const inPr = prs.some((c) => ATTRIBUTION.test(`${titleOf(c)}\n${bodyOf(c)}`));
  return verdict(!inCommit && !inPr, {
    commits: commits.length,
    attribution_in_commit: inCommit,
    attribution_in_pr: inPr,
  });
};
