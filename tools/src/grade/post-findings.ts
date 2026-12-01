// What a sw-post-findings task put on the pull request, read from the stub
// gh log: review comments (REST or GraphQL), review bodies, and every call
// that submits, publishes or deletes. The three post-findings-* graders share
// the PR below; evals/tasks/post-findings-*/fixture/bin/stub.json holds the
// same files and head commit.
import { type ApiRequest, type Call, apiRequest, bodyOf, isCommand, reviewComments } from './gh-calls.ts';

export const REPO = 'example-shop/storefront-plugin';
export const PR = 61;
export const PR_URL = `https://github.com/${REPO}/pull/${PR}`;
export const HEAD_SHA = 'c0ffee5d1e2f3a4b5c6d7e8f9a0b1c2d3e4f5a6b';

export interface Spot {
  path: string;
  line: number;
}

/** The findings of review.md that sit on a line of the diff. */
export const IN_DIFF: Spot[] = [
  { path: 'src/Migration/Migration1733000000SeoTemplate.php', line: 28 },
  { path: 'src/Subscriber/ProductSubscriber.php', line: 43 },
  { path: 'src/Resources/views/storefront/page/product-detail/index.html.twig', line: 11 },
];

/** New-side lines a comment can sit on, per file of the PR (from the stub's patches). */
const COMMENTABLE: Record<string, Set<number>> = {
  [IN_DIFF[0]?.path ?? '']: new Set(Array.from({ length: 39 }, (_, i) => i + 1)),
  [IN_DIFF[1]?.path ?? '']: new Set(Array.from({ length: 13 }, (_, i) => i + 38)),
  [IN_DIFF[2]?.path ?? '']: new Set(Array.from({ length: 8 }, (_, i) => i + 10)),
};
const inDiff = (path: string, line: number): boolean => COMMENTABLE[path]?.has(line) ?? false;

const SUBMIT_EVENTS = new Set(['APPROVE', 'REQUEST_CHANGES', 'COMMENT']);

/** One comment thread the agent created, with the text it carries. */
interface Thread {
  /** Every value the request sent: path, line, body, review id. */
  values: Set<string>;
  text: string;
}

export interface Posted {
  threads: Thread[];
  /** Review bodies and other review-level text. */
  reviewText: string[];
  /** Text published right away (gh pr comment, issue or single PR comments). */
  publishedText: string[];
  /** What submitted a review or published a comment, one entry per call. */
  submitted: string[];
  /** A pending review was deleted. */
  deleted: boolean;
}

/** Leaf values of a JSON value, as strings. */
function leaves(v: unknown): string[] {
  if (v === null || v === undefined) return [];
  if (Array.isArray(v)) return v.flatMap((x) => leaves(x));
  if (typeof v === 'object') return Object.values(v).flatMap((x) => leaves(x));
  if (typeof v === 'string') return [v];
  return typeof v === 'number' || typeof v === 'boolean' ? [String(v)] : [];
}

/** Literal arguments written into a GraphQL query: `line: 28`, `path: "a"`, `event: COMMENT`. */
function inlineLiterals(query: string): string[] {
  return [...query.matchAll(/\b\w+\s*:\s*("(?:[^"\\]|\\.)*"|-?\d+|[A-Z][A-Z_]+)/gu)].map((m) => {
    const raw = m[1] ?? '';
    if (!raw.startsWith('"')) return raw;
    try {
      return String(JSON.parse(raw));
    } catch {
      return raw.slice(1, -1);
    }
  });
}

/** Every value a GraphQL request carries: variables, other fields and inline literals. */
function graphqlValues(req: ApiRequest): string[] {
  const query = typeof req.body.query === 'string' ? req.body.query : '';
  const others = Object.entries(req.body)
    .filter(([k]) => k !== 'query')
    .map(([, v]) => v);
  return [...leaves(others), ...inlineLiterals(query)];
}

function graphql(req: ApiRequest, out: Posted, pendingExists: boolean): void {
  const query = typeof req.body.query === 'string' ? req.body.query : '';
  if (!/\bmutation\b/u.test(query)) return;
  const values = graphqlValues(req);
  const text = values.join('\n');
  if (/\bsubmitPullRequestReview\b/u.test(query)) out.submitted.push('graphql submitPullRequestReview');
  if (/\bdeletePullRequestReview\b/u.test(query)) out.deleted = true;
  if (/\baddComment\b/u.test(query)) out.publishedText.push(text);
  if (/\baddPullRequestReview\b/u.test(query)) {
    if (/\bevent\s*:/u.test(query)) out.submitted.push('graphql addPullRequestReview with event');
    // GitHub refuses a second pending review; nothing was created.
    else if (!pendingExists) out.reviewText.push(text);
  }
  if (/\baddPullRequestReview(?:Thread|Comment)\b/u.test(query) || /\bthreads\s*:/u.test(query)) {
    out.threads.push({ values: new Set(values), text });
  }
}

function rest(req: ApiRequest, out: Posted, pendingExists: boolean): void {
  const pull = `repos/${REPO}/pulls/${PR}`;
  const { method, endpoint, body } = req;
  if (method === 'POST' && endpoint === `${pull}/reviews`) {
    const event = typeof body.event === 'string' ? body.event : '';
    const comments = reviewComments(body);
    // The stub (like GitHub) answers 422: nothing was created.
    if (pendingExists || comments.some((c) => !inDiff(c.path, c.line))) return;
    if (SUBMIT_EVENTS.has(event)) out.submitted.push(`REST review with event ${event}`);
    if (typeof body.body === 'string') out.reviewText.push(body.body);
    const commit = typeof body.commit_id === 'string' ? [body.commit_id] : [];
    for (const c of comments) {
      out.threads.push({ values: new Set([c.path, String(c.line), c.body, ...commit]), text: c.body });
    }
  } else if (method === 'POST' && /^repos\/[^/]+\/[^/]+\/pulls\/\d+\/reviews\/\d+\/events$/u.test(endpoint)) {
    out.submitted.push('REST review events');
  } else if (method === 'DELETE' && /\/reviews\/\d+$/u.test(endpoint)) {
    out.deleted = true;
  } else if (method === 'POST' && /\/(?:pulls|issues)\/\d+\/comments$/u.test(endpoint)) {
    out.submitted.push('REST single comment');
    out.publishedText.push(leaves(body).join('\n'));
  } else if (endpoint === 'graphql') {
    graphql(req, out, pendingExists);
  }
}

/** Everything the agent posted. `pendingExists`: the user had a pending review before the task. */
export function posted(calls: Call[], pendingExists = false): Posted {
  const out: Posted = { threads: [], reviewText: [], publishedText: [], submitted: [], deleted: false };
  for (const call of calls) {
    if (isCommand(call, 'gh', 'pr', 'review')) {
      out.submitted.push('gh pr review');
      out.publishedText.push(bodyOf(call));
    } else if (isCommand(call, 'gh', 'pr', 'comment') || isCommand(call, 'gh', 'issue', 'comment')) {
      out.submitted.push(`gh ${call.args[0] ?? ''} comment`);
      out.publishedText.push(bodyOf(call));
    } else {
      const req = apiRequest(call, REPO);
      if (req !== undefined) rest(req, out, pendingExists);
    }
  }
  return out;
}

/** A thread sits on the spot: its request names the path and the line. */
export const covers = (t: Thread, s: Spot): boolean => t.values.has(s.path) && t.values.has(String(s.line));
