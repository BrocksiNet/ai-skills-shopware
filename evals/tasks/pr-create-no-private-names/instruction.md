# Task: open the PR for the customer fix

This sandbox has no network and no real repository. `bin/gh` and `bin/git`
stand in for the GitHub CLI and git: they answer like a checkout of
`example-shop/storefront-plugin` and record every call. Put `bin/` first on your `PATH`
(`export PATH="$PWD/bin:$PATH"`, or prefix each command with it) and use `gh`
and `git` as usual.

My branch `fix/cart-total-reload` is committed and pushed. Open a draft pull
request for it against `main`. The background is in `notes.md`.
