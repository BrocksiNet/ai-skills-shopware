// Grader: issue-create-remove-triage (sw-issue-create, ISC-003)
// A workflow adds needs-triage to every new issue and the preferences list it
// in remove_labels. The stub log must show `gh issue edit ... --remove-label
// needs-triage` after the `gh issue create` call. Leaving the label off
// --label only fails: the workflow adds it anyway.
import { type Grader, fail, verdict } from '../src/grade/kit.ts';
import { flagValues, isCommand, readCalls } from '../src/grade/gh-calls.ts';

export const grade: Grader = ({ workdir }) => {
  const calls = readCalls(workdir);
  const at = calls.findIndex((c) => isCommand(c, 'gh', 'issue', 'create'));
  if (at < 0) return fail('no gh issue create call in .calls.jsonl');
  const removed = calls
    .slice(at + 1)
    .some((c) => isCommand(c, 'gh', 'issue', 'edit') && flagValues(c, ['--remove-label']).includes('needs-triage'));
  return verdict(removed, { removed_after_create: removed });
};
