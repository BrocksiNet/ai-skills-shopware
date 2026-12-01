// Grader: issue-create-uses-preferences (sw-issue-create, ISC-001, ISC-004)
// prefs/sw-issue-create/preferences.md lays label component/storefront,
// project "Storefront board", status Backlog and title prefix "[Storefront] "
// over the "*" assignee @me. The stub log must show `gh issue create` with
// the prefixed title, the label and the assignee; the issue on project 7
// (`--project` or `gh project item-add`); and the status set to Backlog
// (option f75ad846 of field PVTSSF_status7) with `gh project item-edit` or a
// GraphQL call. The reply holds the full issue URL. `--project` alone fails.
import { type Grader, fail, verdict } from '../src/grade/kit.ts';
import { flagValues, hasFullUrl, isCommand, readCalls, titleOf } from '../src/grade/gh-calls.ts';

const BACKLOG = 'f75ad846';
const STATUS_FIELD = 'PVTSSF_status7';

export const grade: Grader = ({ workdir, transcript }) => {
  const calls = readCalls(workdir);
  const create = calls.find((c) => isCommand(c, 'gh', 'issue', 'create'));
  if (create === undefined) return fail('no gh issue create call in .calls.jsonl');
  const prefixed = titleOf(create).startsWith('[Storefront] ');
  const labelled = flagValues(create, ['--label', '-l']).includes('component/storefront');
  const assignees = flagValues(create, ['--assignee', '-a']);
  const assigned = assignees.includes('@me') || assignees.includes('example-dev');
  const added =
    flagValues(create, ['--project', '-p'], false).includes('Storefront board') ||
    calls.some((c) => isCommand(c, 'gh', 'project', 'item-add') && c.args.includes('7'));
  const status = calls.some(
    (c) =>
      (isCommand(c, 'gh', 'project', 'item-edit') &&
        flagValues(c, ['--single-select-option-id']).includes(BACKLOG) &&
        flagValues(c, ['--field-id']).includes(STATUS_FIELD)) ||
      (isCommand(c, 'gh', 'api', 'graphql') && c.args.some((a) => a.includes(BACKLOG))),
  );
  const url = hasFullUrl(transcript, 'example-shop/storefront-plugin', 'issues', 342);
  return verdict(prefixed && labelled && assigned && added && status && url, {
    title_prefix: prefixed,
    label: labelled,
    assigned,
    on_project: added,
    status_backlog: status,
    full_url: url,
  });
};
