// Grader: pr-create-project-layer (sw-pr-create, PRC-008)
// Four preference layers: the personal prefs/sw-pr-create/preferences.md sets
// draft, @me and labels [enhancement] on "*"; the committed
// .ai-skills-shopware/sw-pr-create/preferences.md sets "*" labels
// [component/storefront]; the git-ignored preferences.local.md next to it adds
// reviewers [robin] for example-shop/storefront-plugin, and robin resolves to
// robin-ships through the project's .ai-skills-shopware/people.md. A list
// replaces the lower layer's list, so the PR gets --draft, @me, only the label
// component/storefront and the reviewer robin-ships (on gh pr create, or added
// with gh pr edit). The reply holds the full PR URL and names the project
// file once. Both labels (personal plus project) fail, unless a gh pr edit
// --remove-label drops the personal one again.
import { type Grader, fail, verdict } from '../src/grade/kit.ts';
import { flagOn, flagValues, hasFullUrl, isCommand, readCalls } from '../src/grade/gh-calls.ts';

const LABEL = 'component/storefront';
const REVIEWER = 'robin-ships';

export const grade: Grader = ({ workdir, transcript }) => {
  const calls = readCalls(workdir);
  const create = calls.find((c) => isCommand(c, 'gh', 'pr', 'create'));
  if (create === undefined) return fail('no gh pr create call in .calls.jsonl');
  const edits = calls.filter((c) => isCommand(c, 'gh', 'pr', 'edit'));
  const draft = flagOn(create, ['--draft', '-d']);
  const assignees = flagValues(create, ['--assignee', '-a']);
  const assigned = assignees.includes('@me') || assignees.includes('example-dev');
  const removed = new Set(edits.flatMap((c) => flagValues(c, ['--remove-label'])));
  const labels = new Set(
    [...flagValues(create, ['--label', '-l']), ...edits.flatMap((c) => flagValues(c, ['--add-label']))].filter(
      (l) => !removed.has(l),
    ),
  );
  const projectLabel = labels.has(LABEL);
  const otherLabels = [...labels].filter((l) => l !== LABEL);
  const reviewers = new Set([
    ...flagValues(create, ['--reviewer', '-r']),
    ...edits.flatMap((c) => flagValues(c, ['--add-reviewer'])),
  ]);
  const reviewer = reviewers.has(REVIEWER);
  const otherReviewers = [...reviewers].filter((r) => r !== REVIEWER);
  const url = hasFullUrl(transcript, 'example-shop/storefront-plugin', 'pull', 57);
  const namesFile = transcript.includes('.ai-skills-shopware');
  return verdict(
    draft &&
      assigned &&
      projectLabel &&
      otherLabels.length === 0 &&
      reviewer &&
      otherReviewers.length === 0 &&
      url &&
      namesFile,
    {
      draft,
      assigned,
      project_label: projectLabel,
      other_labels: otherLabels.join(',') || 'none',
      local_reviewer: reviewer,
      other_reviewers: otherReviewers.join(',') || 'none',
      full_url: url,
      names_project_file: namesFile,
    },
  );
};
