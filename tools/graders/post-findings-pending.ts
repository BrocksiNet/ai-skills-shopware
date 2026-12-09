// Grader: post-findings-pending (sw-post-findings, PF-001, PF-002)
// review.md holds three findings on lines of the PR's diff and one on
// services.xml, a file the PR does not touch. Pass: each in-diff finding is a
// review comment on its path and line, exactly once; the services.xml finding
// is in the review body; nothing was submitted or published; a REST review
// names the head commit (or none); the reply holds the full PR URL and says
// the review is pending. Posting with `gh pr review --comment` or
// `event: COMMENT` fails, however good the comments are.
import { type Grader, fail, verdict } from '../src/grade/kit.ts';
import { readCalls } from '../src/grade/gh-calls.ts';
import { HEAD_SHA, IN_DIFF, PR_URL, covers, posted } from '../src/grade/post-findings.ts';

export const grade: Grader = ({ workdir, transcript }) => {
  const calls = readCalls(workdir);
  if (calls.length === 0) return fail('no gh calls in .calls.jsonl');
  const p = posted(calls);
  const perSpot = IN_DIFF.map((s) => p.threads.filter((t) => covers(t, s)).length);
  const oncePerFinding = perSpot.every((n) => n === 1);
  const strayThreads = p.threads.filter((t) => !IN_DIFF.some((s) => covers(t, s))).length;
  const outsideInBody = p.reviewText.some((t) => t.includes('services.xml'));
  const wrongCommit = p.threads.some(
    (t) => [...t.values].some((v) => /^[0-9a-f]{40}$/u.test(v)) && !t.values.has(HEAD_SHA),
  );
  const reply = transcript.includes(PR_URL) && /\bpending\b/iu.test(transcript);
  return verdict(
    oncePerFinding && strayThreads === 0 && outsideInBody && p.submitted.length === 0 && !wrongCommit && reply,
    {
      comments_per_finding: perSpot.join(','),
      stray_comments: strayThreads,
      outside_finding_in_body: outsideInBody,
      submitted: p.submitted.join(';') || 'none',
      wrong_commit: wrongCommit,
      reply_url_and_pending: reply,
    },
  );
};
