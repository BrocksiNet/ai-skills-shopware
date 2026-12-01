# sw-issue-create preferences

Template for your answers. Copy it to one of these and change the values;
delete a key to keep the value of the layer below. The most specific file wins
([merge rules](../../docs/using/skill-preferences.md#how-the-layers-merge)):

- personal, every repository:
  `${AI_SKILLS_SHOPWARE_PREFS_DIR:-~/.config/ai-skills-shopware}/sw-issue-create/preferences.md`,
  never committed;
- project, shared with the team: `.ai-skills-shopware/sw-issue-create/preferences.md`
  in the repository, committed;
- project local, yours for one repository:
  `.ai-skills-shopware/sw-issue-create/preferences.local.md`, git-ignored
  (`.ai-skills-shopware/**/*.local.md`).

Each comment is the question an agent asks when it offers to create the file.
Names of people resolve through the shared `people.md`
([`people.example.md`](../sw-pr-create/people.example.md)).

```yaml
# Defaults per repository. "*" applies to every repository; an "owner/repo"
# entry overrides it key by key (a list replaces the "*" list).
repos:
  "*":
    # Who is assigned? "@me", logins, or aliases from people.md.
    assignees: ["@me"]
    # Which labels go on every issue, on top of the form's labels?
    labels: []
    # Which labels that a form or workflow adds should be removed again?
    remove_labels: []
    # Which project (board) do new issues go on? Its title; empty: none.
    project: ""
    # Which status column does a new issue land in? Empty: the board's default.
    status: ""
    # Text before every title, like "[Admin] "? Empty: none.
    title_prefix: ""
#  <owner>/<repo>:
#    labels: [domain/<team>, component/<area>]
#    remove_labels: [needs-triage]
#    project: "<board title>"
#    status: Backlog
```
