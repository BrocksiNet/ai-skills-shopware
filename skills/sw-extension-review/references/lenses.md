# Review lenses

Ask these of every plugin or app diff, whether a borrowed reference is
selected or not. Each question points at the rule that owns the answer; the
rule's own text decides, not this list.

## Backward compatibility for extenders

A released extension is an API for the shops and the other extensions that
build on it. For each removed or renamed name, ask who used it:

- A route field changed type or nullability, or a route got stricter:
  `PLG-027`, `PLG-031`.
- A route's access or cache default changed: `SEC-007`.
- A Twig block, template variable, SCSS variable, state class or snippet key
  was renamed or removed: `SF-001`, `SF-012`.
- A JS plugin's name, option, method or event changed: `SF-011`.
- An admin component prop or block changed: `ADM-039`.
- An extension event gained the whole `Request`: `ARCH-005`.

A rename without a deprecation and a fallback is a removal. A deprecation
points at a replacement the extenders can use today: `CORE-063`.

## Supported versions

- Does the diff call a Shopware class or method that the oldest release in
  the `shopware/core` range lacks, such as the replacement for a deprecated
  method, without a guard or an announced range bump: `PLG-001`?
- Does a new `class_exists` or `method_exists` guard name API that every
  release in the range already ships: `REV-015`? Does it check the class
  when only the method is new: `PLG-024`?
- Answer the two questions above with the `shopware-api-index` npm
  package. Run it with `npx` (Node 26 or newer) from the extension's root:

  ```bash
  git diff origin/main...HEAD | npx -y shopware-api-index@0.1.0-beta.2 facts --diff - .
  ```

  The directory must hold the code after the change: the tool reads the
  diff's line numbers from those files. With only a patch file and the
  files from before it, copy them to a temporary folder, run
  `git apply <patch>` there, and run `facts --diff <patch> .` in that
  folder; on the old files it checks the removed lines and misses new
  files, so it reports nothing new.

  It lists, for every release in the `shopware/core` range, the API the
  change adds that is missing, deprecated or internal there, with the
  `file:line` that uses it. That covers PHP classes and members, admin
  components and blocks, storefront templates and blocks, JS plugins and
  Twig functions; one missing from a release of the range is `PLG-001`
  too. Without `--diff` it checks the whole extension. The second line is
  the summary. These are facts about Shopware's source per release, not
  findings: check each against the diff before you report it. When the
  task already comes with `facts` output, use that. Run `--diff` on the
  code after the change: given only the old files and a `diff.patch`, apply
  the patch to a copy first, or the tool finds no added code and prints
  `Summary: 0 facts`. `0 facts` never shows that a class exists in every
  release. A `moved` class
  still works under its old name, a runtime alias; it is not `PLG-001`,
  but the alias goes away in the release the line names. A block
  `changed` in a release still renders; it is a finding only when the
  override copies core markup that release reworked.
- The `facts` command reads releases from a weekly index it downloads
  once. To compare two refs of a shopware/shopware clone instead, use
  `diff --repo <clone> --base <ref> --head <ref>` (`--help` lists the
  options). Run it before you decide it cannot run; do not assume Node or
  the network is missing. Without Node 26 or newer the script refuses to
  run: check the oldest tag of the range by hand (`git show
  v6.6.0.0:src/...` in a clone) and say that the facts did not run.
- Does code that loads on every request use a package that `composer.json`
  only suggests, outside its guard: `PLG-032`?
- Does an admin override replace a core method without `$super`:
  `ADM-042`, or override / call `$super` on a method name the target does not
  declare: `ADM-050`?
- Does an admin template override drop `{% parent %}` on a block with a
  crossing tag or open `v-if` chain: `ADM-046`, or use a `v-for` / slot
  variable the block does not expose: `ADM-047`?
- Does plugin admin code reach into `this.$parent` or import directly from
  core's internal `src/` tree: `ADM-048`? (Reading core `$refs` or styling
  core CSS classes is advisory/`minor`, not blocking.)
- For 6.8+ plugins, core also ships `public-api/` (look a name up in
  `public-api/index.json`). From 6.7.18.0 on, when the task comes with
  `administration:check-extensions` output, its `no-unknown-public-api`
  and `no-removed-public-api` warnings name such uses; check each against
  the diff before you report it. `shopware-api-index` `facts`
  covers historical 6.5–6.7 ranges (including SCSS variables/mixins and
  snippet placeholders).
- Does a bundle for 6.5 and 6.6+ bind `sw-*` fields with `@change` or a
  bare `@update:value`: `ADM-044`?

## Change scope

- Does a bug fix also refactor or sweep code in other files or modules the
  bug does not reach? That is a minor finding, `REV-032`: ask for the sweep
  in its own PR. A cleanup inside the code the fix touches is fine
  (`REV-029`).

## Setup the merchant must do

- Does the new feature do nothing until the merchant turns on a new setting
  that is off by default, sends a new header, or runs a command by hand:
  `IMP-005`? Report it `major`, even when the code behind the switch is
  correct: ship the feature on, with no switch, or compute what it needs
  from data the shop already has. A new switch that turns off behaviour the
  shop already has is not this rule.

## Cache

- Does a cached result still vary only by what its cache key holds:
  `IMP-008`?
- Does the change switch the HTTP cache off for a group of customers instead
  of changing the policy: `SF-013`?
- Are cache tags invalidated through the 6.7 tag model, not deprecated
  events (see the plugin `cache-tags.md` reference)?

## Data and migrations

- Does a migration overwrite merchant edits, narrow a column in `update()`,
  or backfill a large table in one statement: `PLG-028`, `PLG-030`,
  `PLG-019`?
- Is a migration behind a feature flag: `PLG-029`?
- Does a migration compute a value from other tables, such as a hash,
  keywords or a listing value: `PLG-020`, batched or not? Does
  `updateDestructive()` run a backfill or other long work: `PLG-018`?
- Does the plugin write its entities with raw SQL, so DAL events, indexers
  and cache invalidation never run: `PLG-003`, `PLG-007`?
- Does a hot path load associations per row: `REV-021`?

## Workers and long-running processes

- Does a service memoize in a property without resetting it between
  messages: `ARCH-001`?
- Does queued work fall back to running inline when the queue is down:
  `REV-033`?

## Security

- Is new route input validated and typed: `SEC-005`?
- Does new admin UI that reads a DAL entity or association ship the ACL
  privileges for it: `ADM-004`? Does a plugin role grant `system_config`
  privileges: `ADM-043`?
- Does a stored idempotent response replay only to its own caller:
  `SEC-008`?
- Does an app verify webhook signatures: `SEC-006`?
- Is XML from an upload, feed or response parsed with `XmlParser`, not
  `XmlUtils`: `SEC-010`?
- Does a new MCP tool call its own privilege check, not only declare
  `#[McpToolRequires]`: `SEC-011`?
- Are secrets read from configuration, not committed (see the security
  `secrets-and-config.md` reference)?

## Tests

- Can the new test fail? An assertion inside a hook or listener that never
  runs proves nothing: `TEST-016`, `TEST-035`.
- Did the diff change an existing test's expectation along with the code,
  without announcing the behavior change: `TEST-036`?
- Does a test that needs no kernel, container, DAL or HTTP sit under
  `tests/integration/` instead of `tests/unit/`: `TEST-034`?
- Does a new integration test repeat cases the unit test of the same class
  already covers: `TEST-038`? Does a constructor argument become optional
  with a global fallback, with no test that the container passes it:
  `TEST-039`? Does a test boot its own kernel: `TEST-040`? Does it build
  Twig, the router or the kernel by hand from stubs: `TEST-043` (do not ask
  for a PHPUnit Twig render test; PHP helpers and Twig filters are unit
  tested directly, templates go to Playwright and Twig lint)?
- Does a test branch on its input (`if`, early `return`): `TEST-041`? Does a
  docblock above a test method or an inline comment explain why an assertion
  holds? That reason belongs in the assertion's message argument, even when
  the comment is right: `TEST-042` (a nit or minor finding). Is test
  data generated in loops where a few literals would do: `TEST-044`? Does a
  unit test read a fixture file from disk: `TEST-017`?
- Does the test cover the case the diff changes, not only the happy path?
- A diff without a test is not a finding by itself. Report a missing test
  only where a rule asks for one (`TEST-039`); otherwise name the failure
  it would let through under that failure's own rule.

## Near misses

Real reviews cited these rules for problems they do not cover. Report the
problem with `null`, or with the rule that does cover it:

| Problem | Not | Use |
| ------- | --- | --- |
| A database query on every response or request, cache hits included | `SF-013` (cache switched off) | `null` |
| A write that skips cache invalidation | `IMP-008` (cache key inputs) | `PLG-007`, or `PLG-003` for raw SQL |
| An HTTP call made synchronously in the request, with no queue anywhere | `REV-033` (inline fallback when queueing fails) | `null` |
| An idempotency key or stored response not scoped to the caller | `SEC-005` (input validation) | `SEC-008` |
| An admin override of a core component that skips `$super` | `ADM-039` (the API a shipped component offers) | `ADM-042` |
| An override of a core admin block, storefront template or block, or JS plugin that a release in the `shopware/core` range lacks | `ADM-039`, `SF-001`, `SF-011` (the API the extension itself offers) | `PLG-001` |
| Plugin ACL roles that grant `system_config` read or write | `ADM-016` (UI checks of privileges) | `ADM-043` |

## Core-only rules

These rules sit in borrowed references but are for `shopware/shopware`
itself. Do not report them on a plugin or app diff:

- `ARCH-004`: new core Store API routes publish a typed extension event.
- `TEST-031`: tests for major feature flag behavior.
- `TEST-007`, `TEST-008`, `TEST-010`, `TEST-015`: core's `#[Package]`,
  `@internal`, cross-test `@see`, and `#[CoversClass]` conventions live in
  `core-platform-patterns.md`; a plugin test needs none of them.
- `TEST-045`: core's `WriteViolations` test helper is `@internal`, so a
  plugin test may catch the `WriteException` itself.
- `CORE-064` and `CORE-065`: shims for core removals and gating code that
  ends at the major.
- `CORE-011`, `CORE-012`, `CORE-013`, `CORE-014`, `CORE-015`, `CORE-017`,
  `CORE-018`, `CORE-019`, `CORE-021`, `CORE-023`, `CORE-024`, `CORE-025` and
  `CORE-026`: the core
  deprecation and BC-change rules in `deprecations.md`, for the core's own
  call sites and attributes.
- `CORE-061`: the core PHPStan baseline only shrinks. Its borrowed
  reference also holds `CORE-062`, which a plugin does report.
- `CORE-076`: cached pages keep the old file URLs, so a grace period counts
  from the moment the reference changed.
- `ADM-049`: core trunk `@bc-change` marker convention for Administration
  elements that stay (validated by `valid-api-markers` in core CI).
