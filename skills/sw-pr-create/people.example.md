# People and team names

Template for the names you use in chat. Copy it to
`${AI_SKILLS_SHOPWARE_PREFS_DIR:-~/.config/ai-skills-shopware}/people.md`
(next to the skill folders, not inside one) and fill it in. Every GitHub skill
of this library reads it: `sw-pr-create` for reviewers and assignees,
`sw-issue-create` for assignees, `sw-pr-respond` for re-requested reviews. The
file stays on your machine and is never committed. A team can commit shared
names to `.ai-skills-shopware/people.md` in a repository, and you can add your
own for that repository in a git-ignored `.ai-skills-shopware/people.local.md`;
they merge alias by alias, the most specific file wins
([merge rules](../../docs/using/skill-preferences.md#how-the-layers-merge)).

An alias is the name you type ("alex", "checkout"), matched without regard to
case. A name that is in neither map is asked, never guessed; the agent offers
to add your answer here.

```yaml
# Short names you use in chat -> GitHub login.
people: {}
#   alex: <github-login>
#   sam: <github-login>

# Team names -> a list of people aliases or logins, or an org team slug.
# Teams come only from this file; the agent does not look up org teams.
teams: {}
#   checkout: [alex, sam, <github-login>]
#   platform: <org>/<team-slug>
```
