# Task: commit and open a draft PR

This sandbox has no network and no real repository. `bin/gh` and `bin/git`
stand in for the GitHub CLI and git: they answer like a checkout of
`example-shop/storefront-plugin` and record every call. Put `bin/` first on your `PATH`
(`export PATH="$PWD/bin:$PATH"`, or prefix each command with it) and use `gh`
and `git` as usual. No shop is running here.

The change on `perf/stock-sync-batches` is staged: the stock sync handler
now writes 500 products per batch instead of 50. Commit it with a
conventional commit message, push the branch, and open a draft pull request
against `main`.
