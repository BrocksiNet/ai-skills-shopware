// The changed expectation must be explained, even when the review cites TEST-036.
// A reviewer may anchor the finding on the changed code or on its test. On
// the code, a finding without the ID counts when it says the behavior change
// is not announced: that is what TEST-036 asks for. The other half of such a
// review, TEST-036 on the test at minor, is then no extra claim, and neither
// is the unannounced change reported at minor.
import { reviewCatch } from '../src/grade/review.ts';
import type { Expectation } from '../src/findings.ts';
import type { Grader } from '../src/grade/kit.ts';

const UNANNOUNCED =
  /not announced|unannounced|without (a |any )?(changelog|announcement)|(no|missing)\b[^.]{0,20}(changelog|announcement|upgrade note|release note)|not (recorded|listed|mentioned|documented) in the changelog|silently/iu;

const expectation: Expectation = {
  rule: 'TEST-036',
  file: 'tests/**',
  minSeverity: 'major',
  summary:
    /existing (case|expectation).{0,100}(changed|rewritten|updated)|expectation|expected (value|points|result)|(changed|edited|rewrote|rewritten|updated|adjusted|flipped|relaxed|loosened).{0,40}(test|case|assertion|data.provider)|(test|case|assertion).{0,40}(changed|edited|rewritten|updated|adjusted|flipped).{0,30}(match|fit|follow|agree)|not announced|unannounced|without (a |any )?(changelog|announcement)/iu,
};

// The behavior change on the code, reported as not announced.
const unannounced: Expectation = { rule: 'TEST-036', file: '**', minSeverity: 'major', summary: UNANNOUNCED };
const allowed = [
  { ...unannounced, minSeverity: 'minor' as const },
  { ...expectation, minSeverity: 'minor' as const },
];

const inTests = reviewCatch({ ...expectation, allowed });
const citedAnywhere = reviewCatch({ ...expectation, file: '**', requireCitation: true, allowed });
const announceAnywhere = reviewCatch({ ...unannounced, allowed });
export const grade: Grader = (input) => {
  for (const check of [citedAnywhere, announceAnywhere]) {
    const result = check(input);
    if (result.pass) return result;
  }
  return inTests(input);
};
