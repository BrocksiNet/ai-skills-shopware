# sw-worktrees preferences

Template for your answers. Copy it to one of these and change the values;
delete a key to keep the value of the layer below. The most specific file wins
([merge rules](../../docs/using/skill-preferences.md#how-the-layers-merge)):

- personal, every repository:
  `${AI_SKILLS_SHOPWARE_PREFS_DIR:-~/.config/ai-skills-shopware}/sw-worktrees/preferences.md`,
  never committed;
- project, shared with the team: `.ai-skills-shopware/sw-worktrees/preferences.md`
  in the repository, committed;
- project local, yours for one repository:
  `.ai-skills-shopware/sw-worktrees/preferences.local.md`, git-ignored
  (`.ai-skills-shopware/**/*.local.md`).

Each comment is the question an agent asks when it offers to create the file.

```yaml
# Where should all worktrees live? An absolute path.
# Default (empty): a worktrees/ folder next to the main checkout's folder.
# Personal only: ignored in the committed project file.
worktree_root: ""

# One folder per project (<root>/<project>/<name>) or one flat folder
# (<root>/<project>--<name>)? per-project | flat
layout: per-project

# Shorter folder names for some repositories? GitHub repo name: folder name.
project_aliases: {}
#   shopware-private: swp

# Store relative paths between the main checkout and its worktrees
# (git worktree add --relative-paths, Git 2.48+)? true | false
relative_paths: false

# When a PR is merged, ask before removing its worktree, or remove it
# automatically when it has no uncommitted or unpushed work? ask | auto
# Personal only: ignored in the committed project file.
cleanup_after_merge: ask
```
