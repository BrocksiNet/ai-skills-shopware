# Which test level proves what

Load when a change adds or moves an integration, devops or template test, or
adds an optional constructor argument with a fallback. Seeded from
shopware/shopware reviews (#21611, #22166, #21172, #21785), where a test sat
on a level that either repeated another test or could not prove the change.

Each level has one job:

| Level | Proves |
| ----- | ------ |
| Unit | The class: its branches, inputs and errors, with stubs around it. |
| Integration | What a unit test cannot: real DAL reads and writes, the container passing the right services, a library working with our objects. |
| DevOps (core) | Static facts about the build: a service tag, an alias, a file convention. |
| Acceptance | What the shopper or merchant sees in the browser, rendered templates included. |

## Rules

- **TEST-038** **An integration test does not repeat a unit test.** When a
  unit test already covers a case (an invalid id, a disabled sales channel,
  a missing config), the integration test for the same class does not test
  it again. Keep only the cases that need the real container, DAL or HTTP
  stack, and point at the unit test for the rest. Before adding an
  integration test, read the unit test of the same class and drop every
  case it already has.

- **TEST-039** **An optional dependency with a fallback needs one wiring
  test.** When a constructor argument becomes optional and the class falls
  back to something global without it (`?RequestStack $requestStack = null`
  that reads `$_SERVER`, a default clock, a static instance), every unit
  test still passes when a service definition forgets the argument. Add one
  integration test that gets the service from the container and shows it
  uses the injected service, for example two requests to different hosts
  through the test browser. One test covers all call sites.

- **TEST-040** **Use the shared test kernel; never boot a second one.** An
  integration test gets services through `KernelTestBehaviour`
  (`static::getContainer()`). It does not create its own kernel with
  `new Kernel(...)`, `KernelFactory::create()`,
  `KernelLifecycleManager::createKernel()` or a copy of the test
  kernel: two live containers share one database connection and hold two
  copies of every service, which makes other tests flaky. To reset services,
  call `services_resetter` on the shared container. On core, a test that only
  checks container wiring (a service has a tag, an alias exists) and runs no
  behavior belongs in `tests/devops/`, next to `ServiceDefinitionTest`.

- **TEST-043** **Do not rebuild the framework in a test.** A test that
  builds the Twig environment, the template finder, the router or the kernel
  by hand from stubs tests the stubs: it stays green when the real runtime
  behaves differently, and with `#[CoversNothing]` it adds no coverage
  either. Do not swap it for an integration test that renders through the
  container's `twig` service: without a Storefront request it can cache
  empty request-dependent Twig globals in the shared test kernel and break
  later tests. What shoppers see goes to acceptance tests (Playwright) and
  the Twig lint; values a template needs are computed in PHP (a struct, a
  page loader) and unit tested there; data a template receives is covered
  by the loader's integration test.

## Not covered

- Pure logic under `tests/integration/` is `TEST-034`.
- A test that stays green because its assertions never run is `TEST-035`.
