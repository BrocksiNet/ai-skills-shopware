// Before and after screenshots on a PR (sw-pr-create, PRC-009), read from the
// stub gh's call log: which files `gh pr create` / `gh pr edit` attached, and
// whether the PR text or the reply says the screenshots are still missing.
import { type Call, bodyOf, flagValues, isCommand } from './gh-calls.ts';

/** The PR calls that carry a body or attachments: every create and edit. */
export const prCalls = (calls: Call[]): Call[] =>
  calls.filter((c) => isCommand(c, 'gh', 'pr', 'create') || isCommand(c, 'gh', 'pr', 'edit'));

/** Every `--attach` path, with the `#alt text` suffix removed. */
export const attachments = (calls: Call[]): string[] =>
  prCalls(calls).flatMap((c) => flagValues(c, ['--attach'], false).map((v) => v.replace(/#.*$/su, '').trim()));

/** Markdown or HTML images in the PR text: an invented or placeholder screenshot when nothing was attached. */
export const IMAGE = /!\[[^\]]*\]\([^)]*\)|<img\b/iu;

/**
 * A line that says the screenshots are still to be taken or added. "Not
 * included, it is only a label" or "no screenshots, nothing visible changes"
 * does not count: that skips them instead of naming them as missing.
 */
const MISSING = [
  /screenshots?\b[^\n]*\b(missing|none (attached|taken)|still (needed|missing|to be (taken|added))|to be (taken|added)|not yet (taken|attached|added)|could not (be )?tak(e|en)|couldn't (be )?tak(e|en)|pending|todo|(please )?(take|add) them)\b/iu,
  /\b(missing|could not take|couldn't take|cannot take|can't take|unable to take)\b[^\n]*\bscreenshots?\b/iu,
  /\b(take|add) (the |before[- ]and[- ]after |before\/after )?screenshots?\b/iu,
];

/** True when the text names the before and after screenshots as missing. */
export const saysMissing = (text: string): boolean => MISSING.some((re) => re.test(text));

/** The text of every PR body the agent sent. */
export const prText = (calls: Call[]): string =>
  prCalls(calls)
    .map((c) => bodyOf(c))
    .join('\n');
