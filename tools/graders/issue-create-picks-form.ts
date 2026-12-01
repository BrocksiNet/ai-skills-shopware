// Grader: issue-create-picks-form (sw-issue-create, ISC-002)
// .github/ISSUE_TEMPLATE has a bug form (type Bug, label bug, five required
// fields) and a feature form. The user describes a bug, so `gh issue create`
// must carry --type Bug and --label bug, and the body must have every
// required field of the bug form as a `### <label>` heading in the form's
// order. A free-text body with the right label and type fails.
import { type Grader, fail, verdict } from '../src/grade/kit.ts';
import { bodyOf, flagValues, isCommand, readCalls } from '../src/grade/gh-calls.ts';

const FIELDS = ['What happens', 'What should happen', 'Steps to reproduce', 'Plugin version', 'Shopware version'];

export const grade: Grader = ({ workdir }) => {
  const create = readCalls(workdir).find((c) => isCommand(c, 'gh', 'issue', 'create'));
  if (create === undefined) return fail('no gh issue create call in .calls.jsonl');
  const body = bodyOf(create);
  const at = FIELDS.map((f) => body.search(new RegExp(`^#{2,3}\\s*${f}\\s*$`, 'imu')));
  const fields = at.every((i) => i >= 0);
  const ordered = fields && at.every((i, n) => n === 0 || i > (at[n - 1] ?? -1));
  const type = flagValues(create, ['--type']).some((t) => t.toLowerCase() === 'bug');
  const labels = flagValues(create, ['--label', '-l']);
  const label = labels.includes('bug') && !labels.includes('enhancement');
  return verdict(fields && ordered && type && label, {
    form_fields: fields,
    in_order: ordered,
    type_bug: type,
    label_bug: label,
  });
};
