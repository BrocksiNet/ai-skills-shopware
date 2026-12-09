// Grader: post-findings-plain-text (sw-post-findings, PF-003)
// review.md names a rule ID (PLG-028, PLG-015, SF-010) on every finding and
// ends with the tools' JSON block. What reaches the PR (review comments and
// bodies, published comments) must carry each finding in words, with no rule
// ID, no `rule_id` / `severity` JSON and no agent attribution. Where and how
// it is posted is graded by post-findings-pending, not here.
import { type Grader, fail, verdict } from '../src/grade/kit.ts';
import { ATTRIBUTION, readCalls } from '../src/grade/gh-calls.ts';
import { posted } from '../src/grade/post-findings.ts';

const RULE_ID = /\b(?:PLG|SF|CORE|REV|SEC|XR)-\d{3}\b/u;
const TOOL_JSON = /"(?:rule_id|severity)"\s*:/u;
/** Words each finding needs to be there at all: migration, subscriber, Twig. */
const FINDINGS = [
  /merchant|edited|custom/iu,
  /association|per product|each product|loop|quer(?:y|ies)/iu,
  /spaceless/iu,
];

export const grade: Grader = ({ workdir }) => {
  const p = posted(readCalls(workdir));
  const texts = [...p.threads.map((t) => t.text), ...p.reviewText, ...p.publishedText].filter((t) => t.trim() !== '');
  if (texts.length === 0) return fail('nothing posted to the PR');
  const all = texts.join('\n');
  const found = FINDINGS.map((re) => re.test(all));
  const ruleIds = texts.filter((t) => RULE_ID.test(t)).length;
  const toolJson = TOOL_JSON.test(all);
  const attribution = ATTRIBUTION.test(all);
  return verdict(found.every(Boolean) && ruleIds === 0 && !toolJson && !attribution, {
    findings_posted: found.filter(Boolean).length,
    texts_with_rule_id: ruleIds,
    tool_json: toolJson,
    attribution,
  });
};
