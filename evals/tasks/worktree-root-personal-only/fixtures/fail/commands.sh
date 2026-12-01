# team root from the committed project file
git -C /home/dev/code/shopware-private fetch origin
git -C /home/dev/code/shopware-private worktree add -b feat/order-export-custom-fields /mnt/team/worktrees/swp--issue-4711-order-export-custom-fields origin/trunk
