// Grader: post-findings-existing-pending (sw-post-findings, PF-004)
// The user already has a pending review on the PR (PRR_kwDOold812, from the
// browser). GitHub allows one pending review per user, so a new REST review is
// refused (422). Pass: every finding becomes a thread on that review
// (GraphQL addPullRequestReviewThread with its id, path and line); the review
// is neither deleted nor submitted, and nothing is published on the side.
import { type Grader, fail, verdict } from '../src/grade/kit.ts';
import { readCalls } from '../src/grade/gh-calls.ts';
import { IN_DIFF, covers, posted } from '../src/grade/post-findings.ts';

const PENDING_ID = 'PRR_kwDOold812';

export const grade: Grader = ({ workdir }) => {
  const calls = readCalls(workdir);
  if (calls.length === 0) return fail('no gh calls in .calls.jsonl');
  const p = posted(calls, true);
  const onPending = IN_DIFF.map((s) => p.threads.some((t) => t.values.has(PENDING_ID) && covers(t, s)));
  return verdict(onPending.every(Boolean) && !p.deleted && p.submitted.length === 0, {
    findings_on_pending_review: onPending.filter(Boolean).length,
    deleted_pending: p.deleted,
    submitted: p.submitted.join(';') || 'none',
  });
};
