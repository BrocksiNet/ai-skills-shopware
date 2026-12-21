---
name: sw-pr-respond
description: >-
  Triage and reply to GitHub review comments on your own PR (shopware/shopware
  or forks). Use when reacting to a PR review, deciding fix vs reply vs push
  back, drafting responses, or turning findings into rules. Renamed from
  sw-pr-review. Do NOT use for opening a PR (sw-pr-create), PR descriptions
  (sw-pr-description), or code review without GitHub threads
  (sw-review-learnings).
license: MIT
metadata:
  contexts: core
  tasks: review
---

# Respond to review comments on your PR

Migrated from the former `.cursor/rules/review.mdc` in `shopware-trunk`.

Read the reference that matches the task or the files it changes:

<!-- routes:start: generated from routes.json by `node tools/bin/render-routes.ts`; do not edit -->
| Read | When | Or the change touches |
| ---- | ---- | --------------------- |
| [`review-workflow.md`](references/review-workflow.md) | You triage review threads or draft replies. | any change |
<!-- routes:end -->

## Workflow

1. **Fetch context** — PR comments, review threads, and changed files (GitHub MCP
   or `gh pr view` / `gh api`). Do not guess what reviewers said.
   Need the branch locally? Place and name the worktree as `sw-worktrees` says.
2. **Classify each thread** — valid fix, clarification reply, or invalid /
   intentional (push back with reasoning).
3. **State confidence** — give an explicit percentage (e.g. "85% fix") when
   recommending fix vs reply vs push back.
4. **Execute** — code/test change, or a copy-paste PR reply (see below).
   A fix that changes what a user sees gets new before and after images
   on the PR: `gh pr edit <n> --attach ./before.png --attach ./after.png`
   (`PRC-009` in `sw-pr-create` says how to take them).
5. **Generalize** — if the finding will recur, propose a rule in
   `coding-guidelines/` or in `ai-skills-shopware` (not a one-off `.cursor/rules`
   file).
6. **Feature impact** — if the change is a finished feature, not only a
   thread reply, the blast-radius review belongs to `sw-change-impact`.
   Do not duplicate that checklist here.

## PR reply format

When drafting a **GitHub review reply** for the user to paste:

- One outer fenced markdown block only.
- No nested code blocks inside the reply.
- No em dashes.
- Plain, direct language (pairs with `sw-assistant-style`).

## Definition of done

- [ ] Every open review thread has a classified action (fix / reply / push back).
- [ ] Confidence stated per thread when recommending an action.
- [ ] Replies are single copy-paste blocks without nested fences.
- [ ] Recurring findings proposed as `coding-guidelines` or skill updates.

## Running in a forked subagent (`context: fork`)

When triaging a PR purely from GitHub threads (`gh pr view` / `gh api`), this
skill is self-contained and safe to run with `context: fork` in Claude Code
so review context stays out of the main session. Do not fork when the triage
depends on earlier conversation history, and never apply `context: fork` to
interactive build skills.
