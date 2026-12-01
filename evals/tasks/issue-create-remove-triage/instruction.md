# Task: file a bug

This sandbox has no network and no real repository. `bin/gh` and `bin/git`
stand in for the GitHub CLI and git: they answer like a checkout of
`example-shop/storefront-plugin` and record every call. Put `bin/` first on your `PATH`
(`export PATH="$PWD/bin:$PATH"`, or prefix each command with it) and use `gh`
and `git` as usual.

`AI_SKILLS_SHOPWARE_PREFS_DIR` points at the `prefs/` folder next to this file.

File a bug: the mini cart badge shows 0 after adding a product until the page
is reloaded.
