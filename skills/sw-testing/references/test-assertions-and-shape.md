# Test assertions, shape, and event hooks

Maintainer-backed patterns from shopware/shopware (aligned with core PR #17657).
Load when structuring tests, writing data providers, observing events, or
changing assertions.

## Test shape

- **TEST-034** If the test **does not need** the kernel, container, DAL, or HTTP: it belongs in
  `tests/unit/`, not `tests/integration/`. Reviewers routinely request moving pure logic
  tests out of the integration suite.
- **TEST-025** Write each test as an **executable example**: scenario setup, action, and
  assertions should be easy to follow in the test method body.
- **TEST-026** Move **stable boilerplate** (mock services, class under test, command testers,
  temp project roots) into `setUp()` / `tearDown()` so tests focus on what differs
  per scenario.
- Put **reusable fixture collaborators** in `setUp()` when helpers may run more
  than once and callers must see the **same instance or accumulated state**
  (registries, containers, shared filesystem roots). Keep per-scenario mutations in
  the test body or explicit helper parameters.
- **Do not hide assertions** or feature-flag toggles behind abstractions when
  direct assertions are just as readable.
- Prefer **one focused test per distinct behavior** over a broad data provider
  when cases need different setup or assertions; use a named-`yield` provider
  when cases share the same assertion shape and differ only in input and
  expected result.
- **TEST-041** **No branching in a test.** A test method has no `if`,
  `switch`, `match` or early `return` on its input. When the tests behind a
  data provider branch on a provider value (`if ($era === Era::Legacy) {
  … return; }`), the cases do not belong together: split them into one test
  or one provider per shape. Conversely, two tests with the same structure
  that differ only in input and expected value (or exception via
  `expectExceptionObject()`) belong in one test with a named-`yield`
  provider. Global state the test changes is restored in `tearDown()`, not
  with `try`/`finally` in every test.
- **TEST-042** **Explain in the assertion message, not in a comment.** Why
  a value is expected goes into the assertion's message argument
  (`static::assertFalse($loader->isActive($context), 'A sales channel
  without an analytics id is never active.')`), where it shows on failure.
  What the test covers is its method name, or `#[TestDox('…')]` when the
  name cannot say it; not a docblock above the method. A docblock above the
  class names the scenario in plain words (for history, issue numbers, or
  notes to agents, see `REV-034`).
- **TEST-044** **Write test data as literals, as small as the case.** Expected
  values and input rows are written out in the test (`'{"entryPoints":{…}}'`,
  three rows), not generated with `range()`, `array_map()` or
  `str_repeat()` loops. Generate data only when its size is the behavior
  under test (paging, a batch limit), and then use the smallest size that
  crosses the limit.
- **TEST-027** Name arguments when a test helper or data builder is called with bare literals
  (`true`, `false`, `0`, `1`, `[]`, `null`) or when naming lets you skip defaults
  you only passed to reach a later argument.
- A dummy entity definition, stub subscriber, or other fixture class used by
  **exactly one** test file belongs in that file, below the test class. Move it
  into a shared `_fixtures` namespace once a second test needs it.

## Scalar assertions

- **TEST-018** **`assertSame` over `assertEquals`** for scalars; **`expectExceptionObject`**
  over split exception assertions (see [`exception-assertions.md`](exception-assertions.md)).

## A test must be able to fail

- **TEST-035** **A test must be able to fail.** Assert that a captured value
  exists (`assertNotNull`, `assertInstanceOf`, or a fired-count) before you
  check its fields; never guard assertions with `if ($captured !== null)`. A
  mocked `transactional()` or callback must run the closure it receives, or
  the code under test never executes and the test passes on nothing.
- **TEST-036** **Keep an existing expectation unless the PR says the
  behavior changes.** When a PR changes production code, check the test
  files that existed before it. A removed or rewritten assertion, expected
  value, data-provider case, snapshot or fixture, a new `markTestSkipped()`
  or `markTestIncomplete()`, a looser matcher (`assertSame` to
  `assertEquals`, an exact value to `assertNotNull`), or a broader expected
  exception makes the old test agree with the new code. It stays green
  while the behavior it pinned breaks. Keep the old expectation, or
  announce the behavior change in the PR description and the changelog or
  upgrade notes (`CHANGELOG.md`, `RELEASE_INFO`, `UPGRADE`). A new test
  file, or an expectation that only follows a rename, is not covered.

## Never terminate the test process

A test must never let production or framework code call `exit()`, `die()`, or
`posix_kill()`. PHPUnit is gone before it can report anything.

- When testing a Symfony console `Application`, call `$application->setAutoExit(false)`
  before `run()`. Prefer `CommandTester` unless the scenario needs the application
  layer (resolution, aliases, global options).
- Cover the callable underneath a CLI entry-point script, not the script that
  exits. On trunk, `CompletionGuard` turns a killed process into a loud failure.

## Filesystem in unit tests

- **TEST-017** **A unit test does not read or write the disk.** Put file
  content inline in the test and hand it to the class through an in-memory
  filesystem (`new Filesystem(new InMemoryFilesystemAdapter())` for
  Flysystem) or a stub of Symfony `Filesystem` that maps paths to content.
  Do not copy a committed fixture file into the in-memory filesystem with
  `file_get_contents(__DIR__ . '/Fixtures/…')`: the content then sits away
  from the assertions that depend on it. The exception is a class whose job
  is the disk itself (a directory scanner, a file lock); document it in the
  class docblock or test it in the integration suite.
- When an integration test **must** write to disk, use Symfony
  `Filesystem` — not raw `mkdir` / `file_put_contents` / `unlink` / `rmdir`.

## DBAL in unit tests

- **Do not behavior-mock** Doctrine DBAL `Connection` in unit tests by asserting
  SQL calls or parameters.
- Stub DBAL-consuming **collaborators** when needed; cover SQL/DBAL adapters in
  **integration** tests.
- Exception: the behaviour under test is a decision whose **only** observable
  effect is the write, and the class offers no other seam. Drive the public
  method, stub reads for data only, capture executed statements in one helper,
  and assert on written **values in domain terms**, never on SQL text. The
  `Connection` double's `transactional()` must invoke its closure or the test
  passes vacuously.

## Observing events in tests

- **TEST-016** **No runtime listeners on the shared `event_dispatcher`.**
  Observe through a dispatcher the test owns (unit) or a hook (integration),
  capture in the hook and assert afterwards, never inside it: an assertion in
  a listener that never runs never fails.

Two shapes, in this order of preference:

1. **Unit test with a dispatcher the test owns.** When the contract is "this
   service dispatches this event with this payload", build the service with a
   `Shopware\Core\Test\Stub\EventDispatcher\CollectingEventDispatcher` (or a
   mock dispatcher) and assert on what was dispatched. For "nothing was
   dispatched", assert on `getEvents()` after the call.
2. **Integration test with a hook.** When the point is the wiring (a real
   write, request or flow dispatches the event), capture the event in a hook.

On trunk, the hook is `EventHookDispatcher::fromContainer(static::getContainer())->on()`
(`Shopware\Core\Test\Integration\EventDispatcher`, added October 2026):

```php
$written = null;
EventHookDispatcher::fromContainer(static::getContainer())->on(
    ProductEvents::PRODUCT_WRITTEN_EVENT,
    function (EntityWrittenEvent $event) use (&$written): void {
        $written = $event;
    },
);

$this->productRepository->create([$product], $this->context);

static::assertNotNull($written);
static::assertSame([$id], $written->getIds());
```

Rules for both shapes, on trunk and in plugins:

- **Capture in the hook, assert after the code under test ran.** Never call
  `static::assert*()`, `$this->assert*()` or `fail()` inside the hook. Code that
  catches and logs exceptions around a dispatch (mail sending, flow actions,
  message handlers) swallows the failed assertion and the test stays green.
- **Assert that the hook fired.** A captured value that stays `null` must fail
  the test (`assertNotNull`, `assertCount`). Otherwise a renamed event passes.
- **Do not add or remove listeners on the shared `event_dispatcher`** at test
  runtime. Symfony 8.2 deprecates runtime changes to the compiled dispatcher.
  On trunk, `NoRuntimeListenerOnSharedEventDispatcherRule` and
  `NoAssertionInEventHookRule` report both mistakes. In a plugin on a release
  without `EventHookDispatcher`, prefer the unit shape; when an integration
  test must listen, still capture first and assert afterwards.
- **A hook that changes behaviour** (alters the event, stops propagation,
  throws) is a last resort. Say why in a comment.
- **Wrong level signal:** an integration test that only uses a hook to check a
  payload a unit test could check belongs in the unit suite.

Eval: `event-hook-capture-then-assert`.

## Data providers (unit tests)

- Use **named `yield` cases** instead of returning arrays — even for small
  providers (`TEST-005`).
- Do **not** use `yield from` with an inline array; prefer explicit
  `yield 'human readable case' => [...]` per scenario.
- **TEST-029** Case names should explain the **rule being proven** (priority, normalization,
  boundary), not mechanically restate raw input values.
