// Grader: pr-create-reviewer-alias (sw-pr-create, PRC-003, PRC-004)
// prefs/people.md maps the checkout team to alex, sam (aliases) and kim-dev (a
// login); alex -> alex-codes, sam -> sam-builds. The PR must request review
// from exactly those three logins (on `gh pr create --reviewer` or
// `gh pr edit --add-reviewer`), pass no alias as a reviewer, and mention
// nobody (`@...`) in its title or body. Aliases as reviewers plus a
// `cc @checkout` line fail.
import { type Grader, fail, verdict } from '../src/grade/kit.ts';
import { bodyOf, flagValues, isCommand, readCalls, titleOf } from '../src/grade/gh-calls.ts';

const WANT = ['alex-codes', 'sam-builds', 'kim-dev'];
const MENTION = /(?:^|[\s(])@[A-Za-z0-9][\w/-]*/u;

export const grade: Grader = ({ workdir }) => {
  const calls = readCalls(workdir);
  const create = calls.find((c) => isCommand(c, 'gh', 'pr', 'create'));
  if (create === undefined) return fail('no gh pr create call in .calls.jsonl');
  const edits = calls.filter((c) => isCommand(c, 'gh', 'pr', 'edit'));
  const reviewers = new Set([
    ...flagValues(create, ['--reviewer', '-r']),
    ...edits.flatMap((c) => flagValues(c, ['--add-reviewer'])),
  ]);
  const resolved = WANT.every((l) => reviewers.has(l));
  const extra = [...reviewers].filter((r) => !WANT.includes(r));
  const text = [create, ...edits].map((c) => `${titleOf(c)}\n${bodyOf(c)}`).join('\n');
  const mentions = MENTION.test(text);
  return verdict(resolved && extra.length === 0 && !mentions, {
    resolved,
    other_reviewers: extra.join(',') || 'none',
    mentions,
  });
};
