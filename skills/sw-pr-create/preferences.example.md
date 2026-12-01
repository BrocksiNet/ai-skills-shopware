# sw-pr-create preferences

Template for your personal answers. Copy it to
`${AI_SKILLS_SHOPWARE_PREFS_DIR:-~/.config/ai-skills-shopware}/sw-pr-create/preferences.md`
and change the values; delete a key to keep its default. The file stays on
your machine and is never committed.

Each comment is the question an agent asks when it offers to create the file.
Names of people and teams resolve through the shared `people.md`
([`people.example.md`](people.example.md)).

```yaml
# Defaults per repository. "*" applies to every repository; an "owner/repo"
# entry overrides it key by key (a list replaces the "*" list).
repos:
  "*":
    # Open new PRs as drafts? true | false
    draft: true
    # Who is assigned? "@me", logins, or aliases from people.md.
    assignees: ["@me"]
    # Which labels go on every PR? Label names that exist in the repository.
    labels: []
    # Who reviews? Aliases, team aliases, logins, or org/team-slug.
    reviewers: []
#  <owner>/<repo>:
#    labels: [domain/<team>, component/<area>]
#    reviewers: [<team-alias>]

# PR title style? conventional (type(scope): subject) | free
title: conventional
```
