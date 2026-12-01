# sw-issue-create preferences

Template for your personal answers. Copy it to
`${AI_SKILLS_SHOPWARE_PREFS_DIR:-~/.config/ai-skills-shopware}/sw-issue-create/preferences.md`
and change the values; delete a key to keep its default. The file stays on
your machine and is never committed.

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
