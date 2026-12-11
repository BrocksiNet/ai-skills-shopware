---
name: sw-post-findings
description: >-
  Put review findings on a GitHub pull request as one pending review: one
  comment per finding on its line of the diff, written for the author, never
  submitted. Use when the user asks to "post these findings on the PR", "put
  the review comments on GitHub", "add my review to PR 123", or to turn the
  output of sw-extension-review or a core review into PR comments. Load before
  any gh api or gh pr review call that posts a review. Do NOT use for finding
  the problems (sw-extension-review, a core review), answering comments on your
  own PR (sw-pr-respond), or opening a PR (sw-pr-create).
license: MIT
metadata:
  contexts: core plugin app project
  tasks: review
---

# Post review findings as a pending review

A review is done when its findings reach the author. This skill takes the
findings you have (from `sw-extension-review`, a core review, or the chat)
and puts them on the pull request as **one pending review**. Nothing is
visible to the author until the user reads it in the browser and presses
"Submit review".

## Rules

- **PF-001** Post all findings as one review created with
  `gh api repos/<owner>/<repo>/pulls/<n>/reviews` and no `event` field:
  GitHub keeps a review without `event` pending. Set `commit_id` to the PR's
  head commit (`gh pr view <n> --json headRefOid`). Never submit it: no
  `event`, no `gh pr review`, no `/reviews/<id>/events`, no
  `submitPullRequestReview`, and no `gh pr comment` on the side. Reply with
  the full PR URL (`https://github.com/<owner>/<repo>/pull/<n>`), the number
  of comments, and that the review is pending until the user submits it.
  Submit only when the user asks for it in this conversation.
- **PF-002** Put each finding on its own line of the diff: `path` as the
  diff names the file, `line` in the new file, `side: RIGHT`. Read the PR's
  files first (`gh api --paginate repos/<owner>/<repo>/pulls/<n>/files`); a comment can
  sit only on a line of a hunk (added or context). A finding on a line or
  file outside the diff goes in the review `body` with its `path:line`, never
  dropped and never moved to a nearby line it is not about. One comment per
  finding; two findings on one line become two paragraphs of one comment.
- **PF-003** Write each comment for the author, not for a tool: what goes
  wrong (on a shop, for a merchant, in a test), why, and the fix in one
  sentence, in a few lines. Leave out rule IDs, severity labels in brackets,
  and the findings JSON, unless the user asks for them; a rule ID points to
  this library, which the author may not have. No attribution (`PRC-005`)
  and no private names (`PRC-007`).
- **PF-004** When the user already has a pending review on the PR (GitHub
  allows one per person; a new one fails with "can only have one pending
  review"), add the findings to it: one GraphQL `addPullRequestReviewThread`
  per finding with `pullRequestReviewId` set to that review's node ID. Never
  delete, replace or submit it; it holds the user's own comments.

## Steps

1. **PR and head commit.** `gh pr view <n> --json url,headRefOid,author`.
   The repository comes from the URL the user gave or
   `gh repo view --json nameWithOwner`.
2. **Existing pending review.** Look for the user's own:

   ```bash
   gh api graphql -f query='query($o: String!, $r: String!, $n: Int!) {
     viewer { login }
     repository(owner: $o, name: $r) { pullRequest(number: $n) {
       reviews(states: PENDING, first: 10) { nodes { id author { login } } } } } }' \
     -f o=<owner> -f r=<repo> -F n=<n>
   ```

   A node whose author is the viewer is the pending review: go to step 5.
3. **Lines.** `gh api --paginate repos/<owner>/<repo>/pulls/<n>/files` lists each file
   with its `patch`. Map each finding to `path` and new-file `line` inside a
   hunk (`PF-002`); the rest go to the review body.
4. **Create the pending review** from a JSON file, so quotes and code fences
   survive the shell:

   ```json
   {
     "commit_id": "<headRefOid>",
     "body": "Outside this diff: `src/Resources/config/services.xml:14` ...",
     "comments": [
       { "path": "src/Migration/Migration1733000000Seo.php", "line": 31, "side": "RIGHT",
         "body": "This update also rewrites templates the merchant edited ..." }
     ]
   }
   ```

   ```bash
   gh api repos/<owner>/<repo>/pulls/<n>/reviews --method POST --input <tmp>/review.json
   ```

   The answer must say `"state": "PENDING"`. A 422 "Line could not be
   resolved" means a line outside the diff: fix it per `PF-002`, do not drop
   the finding.
5. **Add to an existing pending review** (`PF-004`), once per finding:

   ```bash
   gh api graphql -f query='mutation($id: ID!, $path: String!, $line: Int!, $body: String!) {
     addPullRequestReviewThread(input: {pullRequestReviewId: $id, path: $path,
       line: $line, side: RIGHT, body: $body}) { thread { id } } }' \
     -f id=<review node id> -f path=<path> -F line=<line> -f body=<text>
   ```

   A finding outside the diff: list it in the reply with its `path:line`,
   so the user adds it to the review summary when they submit.
6. **Reply** (`PF-001`): PR URL, how many comments on lines, which findings
   went to the body, and "pending: open the PR, check the comments, submit
   when ready". Do not paste the comments back.

## Definition of done

- [ ] One pending review; no `event`, no submit, nothing published on the side.
- [ ] Every finding on its own diff line, or in the review body with `path:line`.
- [ ] Comments in plain words; no rule IDs or JSON unless asked; no attribution.
- [ ] An existing pending review extended, never deleted or submitted.
- [ ] Reply holds the full PR URL and says the review is pending.
