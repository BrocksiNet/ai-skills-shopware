---
name: sw-testing
description: >-
  Shopware PHPUnit rules beyond generic PHPUnit. Load before writing or editing
  any PHPUnit test in a plugin, project, or core: test methods, data providers,
  stubs/mocks, event/exception assertions, feature flags, attributes, suites,
  flaky tests, Codecov failures, or a @codeCoverageIgnore class marker. On trunk, shopware-phpunit-tests leads
  plain requests. Do NOT use for E2E, Admin Jest, or running tests
  (sw-local-dev).
license: MIT
metadata:
  contexts: core plugin project
  tasks: build review
  paths: "**/tests/**/*Test.php"
  defers_to: shopware-phpunit-tests
---

# Shopware testing (PHPUnit)

Standards for fast, correct, isolated PHPUnit tests of Shopware code. Used across
all use-cases. Inherits `sw-php-foundation`. Rules are confirmed by *running tests*,
not by claiming compliance.

> **Upstream (trunk):** If `.agents/skills/shopware-phpunit-tests/` exists,
> prefer it for test shape, providers, and feature flags. This skill keeps
> plugin/integration patterns and eval-backed trunk rules below.

Read only the reference that matches the task or the files it changes:

<!-- routes:start: generated from routes.json by `node tools/bin/render-routes.ts`; do not edit -->
| Read | When | Or the change touches |
| ---- | ---- | --------------------- |
| [`exception-assertions.md`](references/exception-assertions.md) | A test asserts an exception or a rejected DAL write. | `expectException*(`, `catch (WriteException`, `WriteViolations::` |
| [`test-assertions-and-shape.md`](references/test-assertions-and-shape.md) | A test uses assertEquals, skips a test, mocks DBAL or callbacks, observes events, branches, comments an assertion, generates bulk data, reads files, or adds/edits data providers. | `assertEquals`, `EventHookDispatcher`, `#[DataProvider]`, `if (` / `//` / `range(` in a test |
| [`flags-stubs-and-reflection.md`](references/flags-stubs-and-reflection.md) | A test toggles feature flags, stubs DAL repositories, or uses reflection. | `#[DisabledFeatures]`, `Feature::skip*`, `Reflection*`, `EntityRepository` stub |
| [`integration-repository.md`](references/integration-repository.md) | An integration test reads or writes through a repository. | `tests/integration/**/*Test.php`, `IntegrationTestBehaviour` |
| [`test-levels.md`](references/test-levels.md) | A change adds or moves an integration, devops or template test, boots a kernel in a test, or makes a constructor argument optional with a global fallback. | `tests/integration/**`, `tests/devops/**`, `?RequestStack $x = null`, `new Kernel(` |
| [`core-platform-patterns.md`](references/core-platform-patterns.md) | The test lives in shopware/shopware (migrations, Codecov, `#[CoversClass]`). | `tests/migration/**`, `tests/devops/**`, `@codeCoverageIgnore`, … |
| [`external-inspiration.md`](references/external-inspiration.md) | You want plugin test patterns from FriendsOfShopware. | `custom/plugins/*/tests/**`, `custom/static-plugins/*/tests/**` |
<!-- routes:end -->

- Unit vs integration placement, assertions and test data are covered below.

## Unit vs integration vs migration

| Kind | Path | When |
| ---- | ---- | ---- |
| Unit | `tests/unit/` | No kernel contract required; pure logic with mocks |
| Integration | `tests/integration/` | Container, DAL, HTTP routes, indexers |
| Migration | `tests/migration/` | Schema/data steps in `MigrationStep` classes |

**Unit** (`tests/unit/...`): construct the class under test; mock repos, HTTP,
clock, filesystem. No real DB unless documenting a Codecov placement exception
(see core-platform-patterns).

**Integration** (`tests/integration/...`): real container + DAL, transaction
rollback per test. Use only the traits the scenario needs. A repository test
that only needs the container and rollback uses `KernelTestBehaviour` and
`DatabaseTransactionBehaviour`, not the broad `IntegrationTestBehaviour`
bundle. See `integration-repository.md`.

**Migration** (`tests/migration/...`): run migration steps against real schema;
assert columns, data transforms, idempotency.

## Unit-first placement

If the test **does not need** the kernel, container, DAL, or HTTP: it belongs in
`tests/unit/`, not `tests/integration/`. Reviewers routinely request moving pure
logic tests out of the integration suite. See `test-assertions-and-shape.md`.

Exception: shopware/shopware sometimes places DB-touching tests under `tests/unit/`
for **Codecov patch coverage** — document why in the class docblock (see
`core-platform-patterns.md`).

A production class that only an integration test can cover (it runs SQL or
needs the container) carries `@codeCoverageIgnore` and a `@see` to that
dedicated test in its own docblock, so patch coverage does not count it as
untested. The marker is correct there; do not ask to remove it. On trunk the
`@see` names the test by its leading-backslash FQCN, never through a `use`
import of the test class in `src/` (`TEST-033`).

## Trunk-enforced rules (shopware/shopware)

These match PHPStan rules and reviewer expectations on core PRs:

- **`expectExceptionObject` only** (`TEST-001`) — not `expectExceptionMessage()`,
  `expectExceptionCode()`, or string matching on exception text. See `exception-assertions.md`.
- **Rejected DAL writes** (`TEST-045`) — `WriteViolations::assertRejectedAt()`,
  `assertRejected()` or `assertAccepted()`, not a hand-written
  `catch (WriteException)`. See `exception-assertions.md`.
- **TEST-002** **No `#[Depends]`** on integration tests; never combine `#[Depends]` with
  `#[DataProvider]` (shuffle-unsafe).
- **TEST-005** **Data providers** — use named **`yield`** cases in unit tests (not `return []`);
  case names describe the scenario; see `test-assertions-and-shape.md`.
- **Feature flags** (`TEST-006`) — unit: `#[DisabledFeatures]` for legacy/off paths (while two
  majors are in flight, disable the **newer** major to assert the older one);
  integration: `Feature::skipTestIfActive()` / `skipTestIfInActive()` —
  **`#[DisabledFeatures]` is rejected at runtime** in the integration suite.
  See `flags-stubs-and-reflection.md`.
- **Coverage attrs** (`TEST-007`) — no `#[CoversClass]` on integration tests. See `core-platform-patterns.md`.
- **Cross-test docblocks** (`TEST-008`, test → test) — `@see OtherTest` with `use` import; no FQCN in prose.
- **`@internal`** (`TEST-010`) on every test class docblock.
- **TEST-013** **Never `exit()` / `die()`** in a test path; `setAutoExit(false)` on
  `Application::run()`.
- **Stub DAL with `StaticEntityRepository`** (`TEST-014`), infer the generic (or `::of()`). See `flags-stubs-and-reflection.md`.
- **`#[CoversNothing]` safeguard tests** (`TEST-015`) — `tests/devops/` on core, not `tests/unit/`.
- **TEST-037** **No separate process** — unit and devops tests never use
  `#[RunInSeparateProcess]`, `#[RunTestsInSeparateProcesses]`,
  `#[RunClassInSeparateProcess]`, the `@run…InSeparateProcess` annotations or
  `processIsolation`. A test that changes `$_SERVER`, `putenv()` or a static
  cache restores it in `tearDown()`; give a static cache a `reset()`
  (`ResetInterface`) instead of isolating the process.
- **Events** — no runtime listeners on the shared `event_dispatcher`; observe
  through `CollectingEventDispatcher` (unit) or `EventHookDispatcher::on()`
  (integration), capture in the hook and assert afterwards, never inside it.
  See `test-assertions-and-shape.md`.

## Rules

- **No real I/O in unit tests** (`TEST-017`): file content inline, through an
  in-memory filesystem or a stub, not read from a fixture file. See
  `test-assertions-and-shape.md`.
- **One level, one job**: an integration test does not repeat the unit test
  (`TEST-038`); an optional dependency with a global fallback gets one wiring
  test (`TEST-039`); integration tests use the shared kernel (`TEST-040`); a
  test never rebuilds Twig, the router or the kernel from stubs (`TEST-043`).
  See `test-levels.md`.
- **Plain tests**: no `if` or early `return` in a test (`TEST-041`), the why
  in the assertion message, not a comment (`TEST-042`), literal and small
  test data (`TEST-044`). See `test-assertions-and-shape.md`.
- **`assertSame` over `assertEquals`** for scalars; **`expectExceptionObject`**
  over split exception assertions (`TEST-018`, see reference).
- **TEST-019** **No behavior-mocking Doctrine DBAL `Connection`** in unit tests — stub
  collaborators; cover SQL adapters in integration tests.
- **TEST-020** **Create your own test data** — `Uuid::randomHex()`, `Context::createDefaultContext()`;
  never depend on pre-existing DB rows in integration tests.
- **TEST-021** **One behavior per test**; arrange-act-assert; cover the public contract.
- **A test must be able to fail**: no assertions behind a null guard, and a
  mocked callback runs its closure. See `test-assertions-and-shape.md`.
- **Keep existing expectations**: a PR that changes code does not flip,
  loosen or skip an old assertion unless it announces the behavior change.
  See `test-assertions-and-shape.md`.

## Platform core extras

- Dedicated test file when Danger/review expects coverage of a new helper class.
- `#[CoversClass]` when patch coverage under the `phpunit-unit` Codecov flag matters.
- Run via project php-tooling (Docker) when available; see core-platform-patterns.

## Definition of done

- [ ] Correct suite (unit / integration / migration); pure logic in `tests/unit/`.
- [ ] No integration case that the unit test already covers; no second kernel.
- [ ] No `if` in a test; reasons in assertion messages; no file reads in unit tests.
- [ ] Dependencies mocked in unit tests (unless documented Codecov exception).
- [ ] `assertSame` / `expectExceptionObject`; no `#[Depends]`; no mock `any()`.
- [ ] Unit providers use named `yield`; integration tests omit `#[CoversClass]`.
- [ ] One `#[CoversClass]` per unit/migration file; no reflection into Shopware privates.
- [ ] Own fixtures in integration tests; clock mocked where time matters.
- [ ] Events captured in a hook or owned dispatcher and asserted after the call, never inside the listener.
- [ ] `vendor/bin/phpunit` (or php-tooling MCP / `docker compose exec web …`) green.

## Further reading

- [Shopware testing docs](https://developer.shopware.com/docs/guides/plugins/plugins/testing)
- [FriendsOfShopware shopware-phpunit](https://github.com/FriendsOfShopware/agent-skills/tree/main/skills/shopware-phpunit) for plugin-heavy patterns

## Already enforced by CI (do not repeat)

<!-- enforced:start: generated from rules/catalog.json by `node tools/bin/render-enforced.ts`; do not edit -->
CI already fails the build on 12 checks for this skill's rules. Before you
flag a finding or write a checklist, read [`references/enforced-by-ci.md`](references/enforced-by-ci.md)
and flag only what each check misses.
<!-- enforced:end -->
