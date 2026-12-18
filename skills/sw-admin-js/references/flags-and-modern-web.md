# Admin flags, deprecations, and the modern-web gate

## Feature flags

- **ADM-022** Flags are temporary rollout/deprecation branches, not permanent config.
  A major flag such as `v6.8.0.0` (`V6_8_0_0` in the Administration) goes
  away with that major, so a branch on it is already temporary.
- **ADM-025** Keep the old behavior in the branch that will be deleted with the flag.
  `if (Feature.isActive(...)) { new } return old;` is that shape: the
  fall-through after the flag check is the old branch. With the flag off the
  code must return what it returned before the change, for every input,
  negative and edge values included. A refactor that routes the old branch
  through a new helper that differs for some input changes every shop that
  has not turned the flag on: report it as major.
- **ADM-026** Test both relevant flag states while both branches exist.

## Deprecations

- **ADM-030** Removing a flag also removes the legacy branch, flag config, obsolete
  tests, and stale docs in the same change.

## Do not replace Meteor / Admin components

`mt-modal`, `mt-popover`, `mt-banner`, `mt-select`, and the `sw-*` already
in the file are the primitive. Raw `<dialog>`, Popover API, custom
`<select>`, or a third-party overlay is a miss unless the user asked to
replace the design system.

For what Meteor does not own (container queries in custom Admin CSS, INP in
a custom widget, a11y), use the companion `modern-web-guidance` skill; steps
are in
[`modern-web-guidance.md`](../../sw-research-and-escalation/references/modern-web-guidance.md).
Adapt the guide. The Meteor component still wins if both apply.
