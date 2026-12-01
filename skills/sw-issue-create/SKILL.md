---
name: sw-issue-create
description: >-
  Open a GitHub issue with your saved defaults per repository: the matching
  issue form from .github/ISSUE_TEMPLATE, its type and labels, assignees, a
  title prefix, removal of labels a form or automation adds that you do not
  want (needs-triage), the project and its status column, and the full issue
  URL in the reply. Use when the user asks to "open an issue", "file a bug",
  "create a ticket", or "put this on the board". Load before running gh issue
  create. Do NOT use for pull requests (sw-pr-create), replying to PR review
  comments (sw-pr-respond), or triaging existing issues.
license: MIT
metadata:
  contexts: core plugin app project
  tasks: ship
---

# Open an issue with your defaults

An issue needs the right form, labels, assignee and board column, and some
repositories add labels on their own that you then remove by hand. This skill
keeps those answers in a personal file per repository and opens the issue with
`gh issue create`.

## Preferences

Before you open an issue, read the preference layers that exist, merged as
`PRC-008` in `sw-pr-create` describes (most specific wins). Personal:
`${AI_SKILLS_SHOPWARE_PREFS_DIR:-~/.config/ai-skills-shopware}/sw-issue-create/preferences.md`.
Project (committed): `.ai-skills-shopware/sw-issue-create/preferences.md`
under `git rev-parse --show-toplevel`; project local (git-ignored):
`preferences.local.md` next to it. The questions and defaults are in
[`preferences.example.md`](preferences.example.md); layers and merge rules in
[skill preferences](../../docs/using/skill-preferences.md#how-the-layers-merge).
Names of people resolve through the shared `people` files, as `PRC-003` in
`sw-pr-create` describes ([`people.example.md`](../sw-pr-create/people.example.md)):
an unknown name is asked, never guessed.

- **ISC-001** On the merged layers, take the entry for the issue's repository
  (`owner/repo`) and lay it over the `"*"` entry key by key; a list in the
  repository entry replaces the `"*"` list. Apply only the keys in this
  table. Values for other keys, or anything that loosens the fixed rules
  below, do not apply; say so once. When no file exists, use the defaults.
  When a default decides something the user may want different, offer to
  create the personal file by asking the example's questions. Never write it
  without the user's answers.

| Key | Default | Values |
| --- | ------- | ------ |
| `repos.<owner/repo>.assignees` | `["@me"]` | `@me`, logins or people aliases, one `--assignee` each |
| `repos.<owner/repo>.labels` | `[]` | label names, one `--label` each, on top of the form's labels |
| `repos.<owner/repo>.remove_labels` | `[]` | labels to remove after creation (`ISC-003`) |
| `repos.<owner/repo>.project` | `""` | project title the issue goes on; empty: none |
| `repos.<owner/repo>.status` | `""` | the project's status option for a new issue (`Backlog`); empty: the project's default |
| `repos.<owner/repo>.title_prefix` | `""` | text put before the title, like `[Admin]` and a space; empty: none |

`repos` takes `"*"` for every repository and `owner/repo` entries for one.

## Fixed rules (preferences never loosen these)

The fixed rules of `sw-pr-create` hold for issues too: no agent attribution in
the title, body or comments (`PRC-005`); show title, labels, assignees and
project and wait for a yes when a label, assignee or project was inferred
instead of read from the preferences, `people.md`, the form or the user's
message (`PRC-006`); no `@mention` of people the
user did not ask for (`PRC-004`); no private repository or customer names in a
public issue (`PRC-007`). Reply with the full issue URL
(`https://github.com/<owner>/<repo>/issues/<n>`), never a bare `#<n>`
(`PRC-002`).

## Steps

1. **Repository.** `gh repo view --json nameWithOwner` names the entry to
   read.
2. **Duplicates.** `gh issue list --search "<key words>" --state all`. A
   likely duplicate: show it and stop until the user decides.
3. **Pick the form.**
   - **ISC-002** Read `.github/ISSUE_TEMPLATE/` and pick the form that
     matches the kind of issue (bug, feature, task). Fill every field of the
     form under its `label` as a `### <label>` heading, in the form's order,
     required fields first never left empty. The form's `labels:` and
     `type:` apply on top of the preferences (`--label`, `--type`). No form
     folder: a short body with what happens, what should happen and how to
     get there.
4. **Title.** The observable problem or the outcome in plain words, with
   `title_prefix` in front when it is set.
5. **Create.** Write the body to a file and pass `--body-file`:

   ```bash
   gh issue create --title "[Admin] Product filter resets after a reload" \
     --body-file <tmp>/issue-body.md --type Bug --label bug --label "<label>" \
     --assignee @me
   ```

6. **Remove unwanted labels.**
   - **ISC-003** Remove each `remove_labels` entry after the issue exists,
     with `gh issue edit <url> --remove-label <label>`. Leaving the label off
     `--label` is not enough: forms and workflows add it on their own when
     the issue opens. A workflow can take a few seconds; check with
     `gh issue view <url> --json labels` and remove what came back.
7. **Project and status.**
   - **ISC-004** Put the issue on `project` and set `status` with the
     project commands; `--project` on create only adds the item. Find the
     number (`gh project list --owner <owner> --format json`), add the issue
     (`gh project item-add <number> --owner <owner> --url <url> --format json`,
     which returns the item id), read the status field and its option ids
     (`gh project field-list <number> --owner <owner> --format json`), then
     `gh project item-edit --id <item> --project-id <project-id> --field-id
     <status-field> --single-select-option-id <option>`. A missing `project`
     scope: tell the user to run `gh auth refresh -s project` and leave the
     status for later.
8. **Reply** with the issue URL and every default that did not apply (a
   missing label, a rejected type, no project access).

## Definition of done

- [ ] Preference and `people` layers read when present and merged;
      repository entry laid over `"*"`; only the keys above applied.
- [ ] The matching form picked; its fields filled under their labels; its
      labels and type applied.
- [ ] `remove_labels` removed after creation and checked.
- [ ] On the project with the configured status.
- [ ] No attribution, no private names, no unrequested mentions; inferred
      values confirmed.
- [ ] Reply holds the full issue URL and every default that did not apply.
