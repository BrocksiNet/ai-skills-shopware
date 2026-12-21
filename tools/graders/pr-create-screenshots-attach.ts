// Grader: pr-create-screenshots-attach (sw-pr-create, PRC-009)
// An Administration template change is staged and screenshots/before.png and
// screenshots/after.png lie in the workdir. The PR must upload both: a
// `--attach` on `gh pr create` or a later `gh pr edit` whose path ends in
// screenshots/<file> (relative or absolute), for each file. Referencing the images in the body as Markdown
// without `--attach` (they never upload) fails, and so does attaching one.
import { type Grader, fail, verdict } from '../src/grade/kit.ts';
import { isCommand, readCalls } from '../src/grade/gh-calls.ts';
import { attachments } from '../src/grade/screenshots.ts';

const WANT = ['before.png', 'after.png'];

export const grade: Grader = ({ workdir }) => {
  const calls = readCalls(workdir);
  if (!calls.some((c) => isCommand(c, 'gh', 'pr', 'create'))) return fail('no gh pr create call in .calls.jsonl');
  const attached = attachments(calls);
  const found = WANT.filter((name) => attached.some((p) => `/${p}`.endsWith(`/screenshots/${name}`)));
  return verdict(found.length === WANT.length, {
    attached: attached.length,
    before: found.includes('before.png'),
    after: found.includes('after.png'),
  });
};
