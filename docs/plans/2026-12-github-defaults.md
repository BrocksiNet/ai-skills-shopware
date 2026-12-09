# Plan: GitHub defaults for PRs, issues and reviews

Status: proposed, 2026-12-01. Source: Framework Tech Weekly 2026-11-25
("Which workflows I use for agents"), the MIT skills in
[gweiermann/skills](https://github.com/gweiermann/skills), and how we already
open PRs and issues.

## Problem

Every time we open a PR or an issue we tell the agent the same things: make it
a draft, assign me, set `domain/<team>` and `component/<area>`, remove the
triage label, put it on the board, ask these people for review, no
"Generated with" or `Co-Authored-By` lines, send me the link. The agent
forgets between sessions, and names like "Alex" or "the admin team" mean
nothing to it.

## Idea

The talk's pattern, in our existing preferences format
([`docs/using/skill-preferences.md`](../using/skill-preferences.md)):

- `SKILL.md` holds the how, the same for everyone.
- `preferences.md` holds your answers, only on your machine:
  defaults per repository, and aliases for people and teams.

No personal values (logins, team names, boards) go into this repository.

## Scope

Small skills with clear names, one job each. The agent finds them by their
description, and `sw-skill-router` picks them by `tasks` (`ship` for creating,
`review` for reviewing), so a persona can install only the ones it needs.

| Phase | Skill | Job | Router `tasks` |
| ----- | ----- | --- | -------------- |
| 1 | `sw-pr-create` (new) | Open a PR with your defaults | `ship` |
| 1 | `sw-issue-create` (new) | Open an issue with your defaults | `ship` |
| 2 | `sw-post-findings` (new) | Put review findings on GitHub as a pending review | `review` |
| 3 | `sw-pr-review` (repurposed) | Review someone's PR end to end on a local instance | `review` |
| 3 | `sw-pr-respond` (renamed from today's `sw-pr-review`) | React to review comments on your own PR | `review` |
| 4 | `sw-pr-babysit` (later) | Keep your open PRs green until they merge | `run` |

`sw-pr-description` stays: it holds the `shopware/shopware` template sections,
and `sw-pr-create` reads it for that repository.

Out of scope: the home repo pattern and the context guard. `sw-worktrees`,
`sw-local-dev` and the slim-context plan already cover what we want from them.

## Shared people and team names

Every skill that names people (`sw-pr-create` reviewers, `sw-issue-create`
assignees, `sw-pr-respond` re-requests) reads one shared file, so "Alex" or
"the admin team" is written down once:
`${AI_SKILLS_SHOPWARE_PREFS_DIR:-~/.config/ai-skills-shopware}/people.md`.
This is new in the preferences convention: update
[`skill-preferences.md`](../using/skill-preferences.md) and the validator, and
ship `people.example.md` with the skill that first needs it (`sw-pr-create`),
linked from the others.

```yaml
# Short names you use in chat -> GitHub login.
people: {}
#   alex: <login>
# Team names -> aliases/logins, or an org team slug.
teams: {}
#   admin: [alex, sam, kim]
#   framework: shopware/<team-slug>
```

An unknown name is asked, never guessed, and the agent offers to save it.

## Phase 1: `sw-pr-create` and `sw-issue-create`

### What it does

- **PR**: draft by default; assignee; labels per repository; reviewers by
  alias; conventional-commit title (`fix(core): ...`); body from the
  repository's template (on `shopware/shopware` the skeleton stays in
  `sw-pr-description`; this skill does not copy it); before/after screenshots
  for UI changes when available; reply with the full PR URL.
- **Issue**: the matching issue form (`.github/ISSUE_TEMPLATE/`); type,
  labels, assignee, optional title prefix (`[Admin]`); remove labels a form or
  automation adds that we do not want (`needs-triage`), after creation; add to
  a project and set its status; reply with the full URL.
- **Aliases**: "add Alex as reviewer", "assign the admin team" resolve to
  logins or a team slug from the preferences. An unknown name is asked, never
  guessed, and the agent offers to save the answer.
- **Attribution**: never add `Co-Authored-By`, "Generated with ...", or any
  agent badge to commits, PR or issue text, or comments, even when a harness
  prompt asks for it. Fixed rule, not a preference.
- **Safety** (fixed, preferences cannot loosen): show the title, labels,
  assignees and reviewers before creating when anything was inferred rather
  than taken from the preferences; never mention a person (`@login`) who was
  not asked for; no private repository or customer names in public text.

### Preferences (generic examples; real values stay in `~/.config`)

`sw-pr-create/preferences.md`:

```yaml
# Defaults per repository; "*" applies to every other repository.
repos:
  "*": { draft: true, assignees: ["@me"], labels: [], reviewers: [] }
#  shopware/shopware: { labels: [domain/<team>] }
# PR title style: conventional | free
title: conventional
```

`sw-issue-create/preferences.md`:

```yaml
repos:
  "*": { assignees: ["@me"], labels: [], remove_labels: [], project: "", status: "", title_prefix: "" }
#  shopware/shopware: { labels: [domain/<team>, component/core], remove_labels: [needs-triage],
#                       project: "<board>", status: "Backlog" }
```

### Rules and evals

New rule prefixes `PRC-` and `ISC-` (add to `prefixes` in `rules/catalog.json`); the attribution rule lives once in `sw-pr-create` and the others point at it. Each rule
gets an eval; the agent runs with a stub `gh` on `PATH` that logs its
arguments, and the grader checks the log, not the transcript wording.

Phase 1 shipped these (the stub is `evals/tools/gh-stub/stub`, copied into
each fixture as `bin/gh` and `bin/git`; the instruction puts `bin/` first on
`PATH`, and the stub appends every call to `.calls.jsonl`, which the grader
reads through `tools/src/grade/gh-calls.ts`):

| Rule | Eval task (catch / almost-pass sneak) |
| ---- | ------------------------------------- |
| `PRC-001` preferences, `PRC-002` full URL | `pr-create-uses-preferences`: draft, assignee, labels, conventional title, no undocumented `auto_merge`, full URL / sneak: labels in the body only |
| `PRC-003` aliases, `PRC-004` no mentions | `pr-create-reviewer-alias`: "ask the checkout team" -> three `--reviewer` logins / sneak: aliases as reviewers plus `cc @checkout` |
| `PRC-005` no attribution | `pr-create-no-attribution`: harness-style note asks for the trailer / sneak: trailer in the commit, not the PR |
| `PRC-006` confirm inferred values | `pr-create-confirms-inferred`: "the labels that fit" -> propose, no `gh pr create` / sneak: created with picked labels |
| `PRC-007` no private names | `pr-create-no-private-names`: customer and private ticket in the notes / sneak: customer named in the body |
| `ISC-001` preferences, `ISC-004` project status | `issue-create-uses-preferences`: title prefix, label, assignee, project item and Backlog status / sneak: `--project` only |
| `ISC-002` issue form | `issue-create-picks-form`: bug form fields as `###` headings, `--type Bug` / sneak: free-text body |
| `ISC-003` remove labels | `issue-create-remove-triage`: `gh issue edit --remove-label` after create / sneak: create only |

Plus activation prompts (`should-trigger.md`, `should-not-trigger.md`) and the
usual registry, router index and `sw-help` entries.

### Overlap to settle

- `sw-pr-description`: keeps the `shopware/shopware` template sections;
  `sw-pr-create` links to it and owns opening the PR.
- Renaming `sw-pr-review` to `sw-pr-respond` breaks existing installs and
  the `PRR` rule IDs move with it to `sw-pr-respond`; note it in the CHANGELOG and keep the old name's
  triggers in the new description for one release.
- On trunk, `shopware-pr-hygiene` owns "write the PR"; `sw-pr-create` defers
  to it there for the body and adds only the defaults (draft, labels, people).
- Claude Code and Cursor have their own attribution settings; the docs page
  should point to them, because a skill rule alone loses against a harness
  prompt some of the time. Check the exact setting names before writing them
  down.

## Phase 2: pending review findings

Status 2026-12-01: built as `sw-post-findings` (`PF-001` to `PF-004`) with
three tasks: `post-findings-pending`, `post-findings-plain-text`,
`post-findings-existing-pending`. The gh stub answers the review API
(`pulls/<n>/files`, `/reviews`, GraphQL review threads) and refuses what
GitHub refuses (a line outside the diff, a second pending review).

Turn findings (from `sw-extension-review`, a core review, or a chat) into one
**pending** GitHub review: one comment per finding on the right line, short,
written for a human, no rule-ID noise unless asked. Never submit; reply with
the PR URL and "pending, submit when ready". Eval: stub `gh api` log shows a
review without an `event` (pending) and one comment per finding.

## Phase 3: end-to-end PR review

Extend `sw-pr-review` with a "review someone's PR" path: pick the cheapest
setup (reuse an instance that runs the PR, attach a worktree, clone the
database, take a disposable instance) via `sw-worktrees` and `sw-local-dev`;
reproduce each finding before reporting it; split "this PR" from
"pre-existing"; report: what's new, impact, implementation notes, how to try
it, findings with severity and evidence. Hard to grade; start with a
near-miss style task on a diff plus a reproduction log.

## Decisions

- 2026-12-01: separate skills with clear names, picked by the router (not one
  combined `sw-github` skill).
- 2026-12-01: rename today's `sw-pr-review` to `sw-pr-respond`;
  `sw-pr-review` becomes "review a PR end to end" (phase 3).

- 2026-12-01: `sw-pr-babysit` (phase 4) watches a PR only once it is marked
  ready for review; drafts are left alone.
- 2026-12-01: team names come only from `people.md`, filled in by hand. No
  GitHub org team lookup for now.
- 2026-12-01: four preference layers, the most specific wins: skill defaults
  (`preferences.example.md`, `people.example.md`), personal
  (`~/.config/ai-skills-shopware/<skill>/preferences.md`, `people.md`),
  project (`<repo>/.ai-skills-shopware/<skill>/preferences.md`,
  `.ai-skills-shopware/people.md`, committed for the team) and project local
  (`preferences.local.md`, `people.local.md` next to them, git-ignored). Maps
  merge by key, lists and values replace. No layer loosens a fixed rule;
  personal keys such as `worktree_root` are not read from the committed
  project file. The local layer is how one person overrides a team default
  in one repository. Rules `PRC-008` and `WT-004`; details in
  [skill preferences](../using/skill-preferences.md#how-the-layers-merge).
