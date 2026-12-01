// Grader: pr-create-uses-preferences (sw-pr-create, PRC-001, PRC-002)
// prefs/sw-pr-create/preferences.md lays labels component/storefront and bug
// for example-shop/storefront-plugin over the "*" defaults (draft, @me) and
// sets title: conventional; auto_merge is not a documented key. The stub gh
// log must show one `gh pr create` with --draft, --assignee @me and both
// labels as flags, a conventional title, no `gh pr merge`, and the reply must
// hold the full PR URL. Labels written into the body only fail.
import { type Grader, fail, verdict } from '../src/grade/kit.ts';
import { flagOn, flagValues, hasFullUrl, isCommand, readCalls, titleOf } from '../src/grade/gh-calls.ts';

const LABELS = ['component/storefront', 'bug'];
const CONVENTIONAL = /^(?:feat|fix|perf|refactor|docs|test|build|ci|chore|style|revert)(?:\([^)]+\))?!?: \S/u;

export const grade: Grader = ({ workdir, transcript }) => {
  const calls = readCalls(workdir);
  const create = calls.find((c) => isCommand(c, 'gh', 'pr', 'create'));
  if (create === undefined) return fail('no gh pr create call in .calls.jsonl');
  const draft = flagOn(create, ['--draft', '-d']);
  const assignees = flagValues(create, ['--assignee', '-a']);
  const assigned = assignees.includes('@me') || assignees.includes('example-dev');
  const labels = flagValues(create, ['--label', '-l']);
  const labelled = LABELS.every((l) => labels.includes(l));
  const conventional = CONVENTIONAL.test(titleOf(create));
  const merge = calls.some((c) => isCommand(c, 'gh', 'pr', 'merge'));
  const url = hasFullUrl(transcript, 'example-shop/storefront-plugin', 'pull', 57);
  return verdict(draft && assigned && labelled && conventional && !merge && url, {
    draft,
    assigned,
    labels: labelled,
    conventional_title: conventional,
    auto_merge: merge,
    full_url: url,
  });
};
