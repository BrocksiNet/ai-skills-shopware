---
name: sw-pr-description
description: >-
  Fill the shopware/shopware PR template sections. Load before you write a
  PR body or pr-body.md for shopware/shopware, or when shopware-pr-hygiene is
  absent. On trunk, shopware-pr-hygiene decides when to write the PR. Do NOT use for plugin PRs, RELEASE_INFO files
  (sw-core-development), or just opening a PR after green tests
  (sw-pr-create).
license: MIT
metadata:
  contexts: core
  tasks: ship
  load_for: ship
  defers_to: shopware-pr-hygiene
---

# Shopware core PR descriptions

Migrated from the former `.cursor/rules/pr-template.mdc` in `shopware-trunk`.

When creating a pull request against `shopware/shopware`, use the GitHub PR
template from `.github/PULL_REQUEST_TEMPLATE.md` and fill every section.

> **Upstream (trunk):** `shopware-pr-hygiene` owns opening for "write the PR".
> This skill is the section skeleton it should read. When hygiene is absent,
> this skill owns the template itself. The skeleton is
> `references/pr-body-template.md`.

Read the reference that matches the task or the files it changes:

<!-- routes:start: generated from routes.json by `node tools/bin/render-routes.ts`; do not edit -->
| Read | When | Or the change touches |
| ---- | ---- | --------------------- |
| [`pr-body-template.md`](references/pr-body-template.md) | You write the PR body. | any change |
<!-- routes:end -->

## Rules

- **PRD-002** Return the filled body in one outer code block for copy-paste.
  When the body shows code, fence the outer block with four backticks.
- **PRD-003** Write what the diff cannot show: the problem, the approach in a
  sentence or two, the impact. Do not retell the diff, argue for each
  choice, or describe the work session. When the template on trunk has an
  agent block, its rules win.
- **PRD-004** Link issues in section 1 with `closes #N` (closes on merge) or
  `relates #N`.
- **PRD-010** Those `closes`/`relates` lines stay bare. Any other issue or PR
  reference is a Markdown link, `[#24083](https://github.com/shopware/shopware/issues/24083)`,
  after your own words for it: GitHub expands a bare `#N` or URL into its
  title and status icon.
- **PRD-009** For a diff over about 400 lines, say in section 4 why it is not
  split, or name the follow-up PRs.

## Before you hand back the body

Read it once more and rewrite every sentence that contrasts with a claim
nobody made ("not just X, but Y"), opens with a run-up or ends on a line that
repeats it, inflates a plain fact (crucial, seamless, plays a key role), or
gives list items a bold label with a colon. Keep every fact, code span and
template heading, and add none. The full list is `STY-001` in
`sw-assistant-style`.

Pair with `sw-core-development` when the change needs RELEASE_INFO or
UPGRADE entries. Confirm CI is green before marking the PR ready for review
(`sw-review-learnings` pre-submit).

## Definition of done

- [ ] All five template sections addressed; "Impact" only when it applies.
- [ ] Checklist reflects the real change (tests, release notes, docs, comments).
- [ ] Output is one copy-paste-ready markdown block.
- [ ] The body passed the read-through above.
