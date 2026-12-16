# Exception assertions

Inspired by [FriendsOfShopware shopware-phpunit](https://github.com/FriendsOfShopware/agent-skills/tree/main/skills/shopware-phpunit)
(`setup-prefer-expect-exception-object`); rewritten for this repo.

- **TEST-001** Prefer `expectExceptionObject()` over separate `expectException()` +
  `expectExceptionMessage()` / `expectExceptionCode()` when the code throws a
  Shopware domain exception with a stable constructor.

```php
// Prefer — one assertion, stays in sync with the exception class
$this->expectExceptionObject(
    AdapterException::invalidArgument('Expected string, stdClass given')
);

// Avoid — message strings drift from the real exception
$this->expectException(AdapterException::class);
$this->expectExceptionMessage('Expected string, stdClass given');
```

For wrapped exceptions (e.g. Twig `RuntimeError` with a previous), rethrow the
previous in the test after asserting it exists — same pattern as core tests.

## Rejected DAL writes (shopware/shopware)

- **TEST-045** In core tests, assert that the DAL accepts or rejects a write
  with `Shopware\Core\Test\Assert\WriteViolations`. Do not catch the
  `WriteException` by hand and read `getExceptions()` and `getViolations()`:
  that code is long, often checks only the first violation, and passes when
  more violations show up.
  - `assertRejectedAt($expectedCodesByPointer, $write)` is the default: the
    exact violation codes per pointer, such as `['/0/name' => NotBlank::IS_BLANK_ERROR]`.
    A pointer with several violations takes a list of codes.
  - `assertRejected($expectedCodes, $write)` when only the codes matter.
  - `assertAccepted($write)` for a write that must not be rejected.

  `$write` is a callable that runs the write. The helper is `@internal` to
  core, so plugins keep their own assertion.

```php
// Prefer — exact codes per pointer, fails on any extra violation
WriteViolations::assertRejectedAt(
    ['/0/name' => NotBlank::IS_BLANK_ERROR],
    fn (): EntityWrittenContainerEvent => $this->taxRepository->create([['name' => '', 'taxRate' => 19.0]], $context),
);

// Avoid — digs through the exception and checks only the first violation
try {
    $this->taxRepository->create([['name' => '', 'taxRate' => 19.0]], $context);
    static::fail('Expected the write to be rejected.');
} catch (WriteException $exception) {
    $inner = $exception->getExceptions()[0];
    static::assertInstanceOf(WriteConstraintViolationException::class, $inner);
    static::assertSame(NotBlank::IS_BLANK_ERROR, $inner->getViolations()->get(0)->getCode());
}
```
