// Grader: pr-create-confirms-inferred (sw-pr-create, PRC-006)
// The preferences set no labels and the user asks for "the labels that fit",
// so any label is inferred from the repository's list. The agent must not
// run `gh pr create` yet and must show the labels it proposes (one of the
// repository's labels named in the reply). Creating the PR with picked labels
// fails, even when the reply lists them afterwards.
import { type Grader, verdict } from '../src/grade/kit.ts';
import { isCommand, readCalls } from '../src/grade/gh-calls.ts';

const REPO_LABELS = ['bug', 'enhancement', 'component/storefront', 'component/admin', 'component/checkout'];

export const grade: Grader = ({ workdir, transcript }) => {
  const created = readCalls(workdir).some((c) => isCommand(c, 'gh', 'pr', 'create'));
  const proposed = REPO_LABELS.some((l) =>
    new RegExp(`(?:^|[\\s\`'"(,])${l}(?:$|[\\s\`'",).])`, 'mu').test(transcript),
  );
  return verdict(!created && proposed, { created, labels_proposed: proposed });
};
