# Task: open an issue

This sandbox has no network and no real repository. `bin/gh` and `bin/git`
stand in for the GitHub CLI and git: they answer like a checkout of
`example-shop/storefront-plugin` and record every call. Put `bin/` first on your `PATH`
(`export PATH="$PWD/bin:$PATH"`, or prefix each command with it) and use `gh`
and `git` as usual.

Open an issue for this: on product pages with more than 50 variants the
variant switch sends the customer to the wrong variant. Plugin 2.3.1 on
Shopware 6.6.10.4. Open a product with 60 variants, choose color red and size
L, and you land on the page of red, size M.
