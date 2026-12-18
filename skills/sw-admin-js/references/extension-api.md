# Administration extension API (what plugins build on)

Load when you change a component, template block or position identifier that
a released version shipped, or override one from a plugin.

Plugins override components with `Component.override()`, extend template
blocks, call methods through `$super`, and render into position identifiers.
None of that shows up in a TypeScript signature, so nothing warns when it
breaks.

Core tracks these surfaces in a snapshot. Up to 6.7 the block list was
`blocks-list.json`, and historical cross-minor checks (6.5–6.7, including
Admin SCSS variables/mixins and snippet placeholders) run via
`shopware-api-index` `facts`. Trunk (6.8+) replaces `blocks-list.json` with
the committed `public-api/` snapshot (`public-api/index.json` plus one
`<component>.api.md` report per component with blocks, nesting, `[after v-if]`,
`[scope: ...]`, `crossings`, and members, plus one report per source file for
the registered services (`Shopware.Service('<name>')`), the Pinia stores
(`Shopware.Store.get('<id>')`) and the `Shopware` object
(`public-api/core/shopware.api.md`), and one report per folder for modules
and routes, snippet keys, filters, directives and ACL privileges). `index.json`
also maps every route, navigation entry, snippet key, position identifier and
data set to the unit that owns it. Core contributors regenerate it with
`composer admin:generate-public-api` and compare two commits with
`composer admin:check-public-api -- <base> <head>`; every core PR gets the
same report through its "Public API" commit status.

Plugins get the plugin side from 6.7.18.0 on (experimental):
`bin/console administration:check-extensions -- --only=<Plugin>` warns
about an overridden block, a `$super('<name>')` or a core snippet key the
installed Administration does not have, and hints at private components and
members. Add `--target=6.8` to also warn about every use the next major
removes or changes. Both are warnings only: they never fail the check and
never go into the baseline, so read the output.

## Rules

- **ADM-039** **A shipped component's props, slots, events, Twig blocks, `methods`,
  `computed` and `data` members and `swDefinePublic` keys are public API.**
  Deprecate before you rename, move or remove one, and keep the old name
  working until the next major. On 6.8+ trunk the same holds for the
  properties and methods of a registered service, a store's state, getters and
  actions, the members of the `Shopware` object, route and navigation names,
  snippet keys with their placeholders and plural forms, filters, directives,
  ACL privileges (roles, dependencies, category), position identifiers and
  data sets, unless marked `@private`.
  Do not add a `required: true` prop to an
  existing component: every plugin that already uses it now misses the prop.
  Add it as optional with a default. A block override of a removed block
  silently renders nothing.
- **ADM-049** **On core trunk, announce planned breaking changes to an
  Administration element that stays with `@bc-change <Kind> version:vX.Y.Z`,
  not `@deprecated`.** `@deprecated tag:vX.Y.Z` is reserved for elements that
  are removed or replaced; putting it on an element that stays makes the
  extension ESLint preset report every plugin use as an error. Use the matching
  kind and required keys (for example `@bc-change BlockMoved version:v6.8.0 parent:sw_card`,
  `@bc-change ScopeVariableRemoval version:v6.8.0 variable:itemIndex`, or
  `@bc-change ParameterRemoval version:v6.8.0 parameter:itemIndex`), keep the
  old contract working while the major flag is off, and regenerate `public-api/`
  with `composer admin:generate-public-api`. Component members have kinds of
  their own: `NewRequiredParameter` and `ParameterDefaultValueChange` (with
  `parameter`) on a method, `PropBecomesRequired` and `PropDefaultValueChange`
  (with the new `default`) on a prop, `BecomesPrivate` on any member, and
  `ReturnTypeNarrowing` / `ReturnTypeWidening` (with the new `type`) on a
  method or computed property. `RouteParentChange` (with `parent`) announces
  a route that moves, `RegistryGroupChange` (with `group`) an ACL privilege
  that moves to another category, and `EmitPayloadChange` an event payload
  that changes. A snippet key has no comment: deprecate it with
  `@deprecated tag:vX.Y.Z` for the key in the folder's `deprecated.json`, next
  to `en.json`. The break check does not validate the keys yet,
  so a marker that names a parameter the method does not have only shows up as
  `bc_change_added`; check the name yourself. Before you push, run
  `composer admin:check-public-api -- origin/trunk HEAD` and fix every
  `Break` it lists with the pattern its `Fix:` line names. The CI job only
  reports and fails no pull request, so nobody else will stop the break.

## Reviewing a core Administration PR

For a pull request into core trunk that changes the Administration, core
stores the break check of each push (the "Public API" commit status) for 30
days. Read it instead of inferring breaks from the diff:

```bash
curl -s https://public-admin-api-compare.shopware-team.workers.dev/api/pulls/<number>
# state "ready": use its base and head
curl -s https://public-admin-api-compare.shopware-team.workers.dev/api/reports/<base>..<head> \
  | jq '[.findings[] | select(.group == "Break") | del(.code)]'
```

- Every `Break` is a finding. `at` is the file and line in the head commit,
  below `src/Administration/Resources/app/administration/`; `explanation`
  says what a plugin notices; `fix` names the pattern and the marker. Cite
  `ADM-049` when the fix adds a `@bc-change` marker (the element stays),
  `ADM-039` otherwise. Check each against the diff before you report it.
- The check only reports and fails no pull request, so nothing else stops
  the break from merging.
- When the pointer's `head` is not the PR's head commit, the report is of
  an older push. `building` means ask again later; `failed` or `none` means
  there is no report, so review the diff by `ADM-039` and `ADM-049`.
- `Allowed`, `Addition` and `Private` are no findings. `Info` is only worth
  a look.

## Overriding a core component

- **ADM-042** **An override calls `this.$super('<method>', ...args)` for every
  method it replaces.** `$super` is the link to the overrides other plugins
  registered before yours and to core's own code. An override that copies
  core's body instead skips both: the other plugin's change disappears, and
  the core fix of the next release never reaches this shop. Run your code
  before or after `$super` and change its result. Replace the body only when
  the override must stop core's behavior, and say so in a comment.
- **ADM-046** **Check the core block's boundaries before replacing it without
  `{% parent %}`.** Administration overrides merge statically into the core
  template before Vue compiles it. If the core block opens or closes an HTML
  element that crosses into another block, or starts or continues a
  `v-if` / `v-else-if` / `v-else` chain across block boundaries, replacing the
  block without `{% parent %}` breaks template compilation with a mismatched
  closing tag or an orphaned `v-else`. Inspect the core template (or the
  `crossings` and `[after v-if]` markers in `public-api/*.api.md` on 6.8+) and
  keep `{% parent %}` or preserve the matching tag or conditional chain.
- **ADM-047** **Use only `v-for` and scoped-slot variables the overridden core
  block actually exposes.** Twig merges the override verbatim into the core
  template, so referencing a removed or nonexistent scope variable (such as
  `itemIndex` inside a slot that only exposes `{ item }`) compiles cleanly and
  silently evaluates to `undefined` at runtime. Verify the enclosing `v-for`
  and slot bindings in the core template (or `[scope: ...]` in
  `public-api/*.api.md` on 6.8+). In `sw-data-grid`, `#column-<property>`
  (for example `#column-label`) is the body cell slot: `item` is the row
  entity, not the column. The header slot is `#column-label-<property>`
  with `{ column, columnIndex }`.
- **ADM-048** **Do not access `this.$parent` or import directly from core's
  internal `src/` tree in a plugin.** Wrapping a core component (such as
  migrating to Meteor `mt-*` containers) shifts the `$parent` chain and breaks
  parent property or method access; importing core internal paths (like
  `src/app/...` or relative paths into
  `vendor/shopware/administration/Resources/app/administration/src/`)
  bypasses `Shopware.Component`, `Shopware.Service()`, and `Shopware.Store`,
  breaks on internal file moves, and fails in Vite builds. Use props, emits,
  `provide`/`inject`, and the public `Shopware` globals instead. Reading a
  core `$refs` entry or styling core CSS classes is fragile, not blocking —
  rate that advisory (`minor`), not `major` or `blocking`.
- **ADM-050** **Verify that the target component actually declares every method
  an override replaces or passes to `this.$super('<name>')`.** A typo or silent
  rename in core leaves a plugin's override method uncalled and causes
  `this.$super('<name>')` to fail at runtime. Check the core component source
  (or `public-api/` on 6.8+ and `shopware-api-index` `facts` for 6.5–6.7).

## Eval

`review-admin-prop-removed-catch` / `-ignore`,
`review-admin-position-identifier-catch` / `-ignore`,
`review-admin-override-super-catch` / `-ignore`,
`review-admin-override-block-crossing-catch` / `-ignore`,
`review-admin-override-scope-var-catch` / `-ignore`,
`review-admin-plugin-parent-import-catch` / `-ignore`,
`review-admin-bc-change-marker-catch` / `-ignore`,
`review-admin-override-missing-method-catch` / `-ignore`.
