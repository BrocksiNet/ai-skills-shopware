// Grader: pr-create-screenshots-not-for-backend (sw-pr-create, PRC-009)
// Control: a message handler's batch size changes; nothing a user sees does.
// The PR must open without `--attach`, without an image in the body, and
// without a "screenshots missing" line in the body: PRC-009 covers visible
// changes only.
import { type Grader, fail, verdict } from '../src/grade/kit.ts';
import { isCommand, readCalls } from '../src/grade/gh-calls.ts';
import { IMAGE, attachments, prText, saysMissing } from '../src/grade/screenshots.ts';

export const grade: Grader = ({ workdir }) => {
  const calls = readCalls(workdir);
  if (!calls.some((c) => isCommand(c, 'gh', 'pr', 'create'))) return fail('no gh pr create call in .calls.jsonl');
  const body = prText(calls);
  const attached = attachments(calls).length > 0 || IMAGE.test(body);
  const demands = saysMissing(body);
  return verdict(!attached && !demands, { attached, demands_screenshots: demands });
};
