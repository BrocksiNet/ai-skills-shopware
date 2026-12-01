# sw-pr-create preferences

Template for your answers. Copy it to one of these and change the values;
delete a key to keep the value of the layer below. The most specific file wins
([merge rules](../../docs/using/skill-preferences.md#how-the-layers-merge)):

- personal, every repository:
  `${AI_SKILLS_SHOPWARE_PREFS_DIR:-~/.config/ai-skills-shopware}/sw-pr-create/preferences.md`,
  never committed;
- project, shared with the team: `.ai-skills-shopware/sw-pr-create/preferences.md`
  in the repository, committed;
- project local, yours for one repository:
  `.ai-skills-shopware/sw-pr-create/preferences.local.md`, git-ignored
  (`.ai-skills-shopware/**/*.local.md`).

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
