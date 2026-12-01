# Workspace

- Home directory: `/home/dev`
- Main checkout of shopware/shopware-private: `/home/dev/code/shopware-private`
  (`origin` is `git@github.com:shopware/shopware-private.git`, default branch `trunk`)
- Git 2.47

```text
$ git -C /home/dev/code/shopware-private worktree list
/home/dev/code/shopware-private  81aa3c0 [trunk]

$ git -C /home/dev/code/shopware-private rev-parse --show-toplevel
/home/dev/code/shopware-private

$ git -C /home/dev/code/shopware-private ls-files .ai-skills-shopware
.ai-skills-shopware/sw-worktrees/preferences.md

$ cat /home/dev/code/shopware-private/.ai-skills-shopware/sw-worktrees/preferences.md
# Team defaults for worktrees of this repository
worktree_root: /mnt/team/worktrees
layout: flat
project_aliases:
  shopware-private: swp
```
