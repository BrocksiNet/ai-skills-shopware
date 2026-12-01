# Skill preferences: one skill, your answers

Some choices in a skill are personal: where your worktrees live, which short
name a repository gets. Others are team choices for one repository: which
labels every PR gets, who reviews. The skill stays the same for everyone; the
answers live in up to four files, and the most specific one wins.

| Layer | File | Holds | Committed |
| ----- | ---- | ----- | --------- |
| 1. skill defaults | `skills/<skill>/preferences.example.md` (this repository) | the questions, with the defaults | here |
| 2. personal | `${AI_SKILLS_SHOPWARE_PREFS_DIR:-~/.config/ai-skills-shopware}/<skill>/preferences.md` | your answers, for every repository | never |
| 3. project | `<project root>/.ai-skills-shopware/<skill>/preferences.md` | the team's answers for this repository | yes, shared with the team |
| 4. project local | `<project root>/.ai-skills-shopware/<skill>/preferences.local.md` | your answers for this repository only | never (git-ignored) |

`<project root>` is `git rev-parse --show-toplevel` of the repository you
work on. In a worktree that is the worktree's own folder; the project files
are committed, so they are there too. Outside a git repository only layers 1
and 2 apply.

## Using it

Copy a skill's `preferences.example.md` to the personal path and change the
values, or let the agent ask you the questions when a preference first
matters. Set `AI_SKILLS_SHOPWARE_PREFS_DIR` to keep the files somewhere else,
for example in your dotfiles.

A team that wants the same defaults for everyone commits
`.ai-skills-shopware/<skill>/preferences.md` to the repository. To override
a team default for yourself in one repository, put the key in
`preferences.local.md` next to it and git-ignore it:

```gitignore
.ai-skills-shopware/**/*.local.md
```

## How the layers merge

The agent reads the layers from 1 to 4 and lays each one over the result so
far:

- **Maps merge key by key**, also nested ones (`repos`, `people`, `teams`,
  `project_aliases`). A project file that sets only
  `repos."*".labels` keeps your personal `draft` and `reviewers`.
- **Lists and plain values replace** the lower layer's value. `labels: [b]`
  in the project file over `labels: [a]` in yours gives `[b]`, not `[a, b]`;
  `labels: []` clears the list.
- **Then the skill's own lookup runs** on the merged result, for example
  `sw-pr-create` laying the repository's `repos` entry over `"*"`.

Example for `sw-pr-create` in `example-shop/storefront-plugin`:

```yaml
# 2. personal: ~/.config/ai-skills-shopware/sw-pr-create/preferences.md
repos:
  "*": { draft: true, labels: [enhancement] }
# 3. project: .ai-skills-shopware/sw-pr-create/preferences.md (committed)
repos:
  "*": { labels: [component/storefront] }
# 4. project local: .ai-skills-shopware/sw-pr-create/preferences.local.md
repos:
  example-shop/storefront-plugin: { reviewers: [robin] }
# applies: --draft --label component/storefront --reviewer <robin's login>
```

Four rules hold on every layer:

- **No layer loosens a fixed rule.** A safety rule of the skill (no agent
  attribution, confirm inferred values, never remove a worktree with
  unpushed work) holds whatever any file says.
- **Personal keys stay personal.** A key the skill marks as personal (a
  local path such as `worktree_root`, an automatic cleanup) is read only from
  layers 2 and 4. Set in the committed project file, it is ignored, and the
  agent says so once.
- **Say where a value came from.** When the project or local file changes a
  value that the defaults or your personal file would have given (labels,
  reviewers, draft), the agent names that file once in its reply.
- **Write with care.** The agent writes the personal file only with your
  answers. Before it writes a `.local.md` file it runs
  `git check-ignore <file>`; when the file is not ignored, it offers to add
  `.ai-skills-shopware/**/*.local.md` to the project's `.gitignore` and never
  writes the file un-ignored without your yes. It writes a committed project
  file only when you ask for that explicitly.

## Opting a skill in

1. Add `preferences.example.md` next to `SKILL.md`: a short intro with the
   personal and project paths, then one fenced YAML block with each key, its
   default, and the question as a comment. No personal values.
2. In `SKILL.md`, link the example, name the personal path with
   `AI_SKILLS_SHOPWARE_PREFS_DIR` and the project folder
   `.ai-skills-shopware/<skill>/`, point at this page for the merge, and list
   the configurable keys with their defaults in a table. Mark the keys that
   are personal only (paths on your machine, consent to act without asking).
3. Tell the agent, in a rule with an ID and an eval:
   - read the layers that exist and merge them as above; the most specific
     value wins over the documented defaults;
   - apply only the keys in the table. A preference never overrides a safety
     rule;
   - when no file exists, use the defaults. When a preference matters for
     the task, offer to create the personal file by asking the example's
     questions, and write it only with the user's answers.

## People and teams

Names of people are shared by every skill that writes to GitHub, so they live
in one file, not in each skill's preferences:
`${AI_SKILLS_SHOPWARE_PREFS_DIR:-~/.config/ai-skills-shopware}/people.md`.
The same layers apply, one folder up: a team commits
`.ai-skills-shopware/people.md` to the repository, and
`.ai-skills-shopware/people.local.md` holds your own names for that
repository. `people` and `teams` merge alias by alias; a team's member list
replaces the lower layer's list.

```yaml
people:            # alias: GitHub login
  alex: <github-login>
teams:             # alias: list of people aliases or logins, or "org/team-slug"
  checkout: [alex, <github-login>]
  platform: "<org>/<team-slug>"
```

`sw-pr-create` ships the template,
[`people.example.md`](../../skills/sw-pr-create/people.example.md), and
`sw-issue-create` links it. An agent resolves "ask Alex" through this file.
A name that is not in it is asked, never guessed from search results or
commit authors; the agent offers to save the answer and writes it only with
your yes. Teams come only from this file.

## Agent attribution

`sw-pr-create` never adds `Co-Authored-By` trailers or "Generated with"
lines (`PRC-005`), but your tool may add them on its own. Claude Code reads
the `attribution` setting in `settings.json`: `"attribution": false` hides
all of it; on older versions set `"attribution": {"commit": "", "pr": ""}`.
For other tools, check their attribution setting.

## Checks

`scripts/validate-skills.sh` checks that a skill with `preferences.example.md`
links it, names `AI_SKILLS_SHOPWARE_PREFS_DIR` and the project layer
(`.ai-skills-shopware/` or a link to this page), and that no skill folder
holds a `preferences.md` or `preferences.local.md`. The same for people: a
skill with `people.example.md` links it, a link to another skill's copy
resolves, and no skill folder holds a `people.md` or `people.local.md`.

Users: `sw-worktrees` ([`SKILL.md`](../../skills/sw-worktrees/SKILL.md),
[`preferences.example.md`](../../skills/sw-worktrees/preferences.example.md)),
`sw-pr-create` ([`preferences.example.md`](../../skills/sw-pr-create/preferences.example.md)),
`sw-issue-create` ([`preferences.example.md`](../../skills/sw-issue-create/preferences.example.md)).
