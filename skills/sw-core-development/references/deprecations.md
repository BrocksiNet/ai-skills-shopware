# Deprecations & breaking changes (core)

Load this when removing, renaming, or changing the behavior of anything that
might be public. When **replacing an internal implementation** with Symfony or a
newer service, see also
[`modernization-and-flags.md`](modernization-and-flags.md).

**Applies to shopware/shopware platform code.** Plugins still deprecate with a
normal `@deprecated` + replacement; they do not use the BC-change attributes
below.

## The rule

Public API is **announced in one minor and removed in the next major**. You
never delete or change a public symbol's contract in place. If you are not sure
whether a symbol is public, assume it is.

**CORE-011** Pick the tool by situation. Do not mix them.

| Situation | Tool |
| --------- | ---- |
| Planned major-version contract change, **no replacement today** | A `BCChange` attribute. Keep the current API usable. |
| Functionality is **removed or has a replacement callers must use now** | `@deprecated` plus `Feature::triggerDeprecationOrThrow()` on executable paths. |
| Deprecated **exception class** constructor or factory, or a deprecated **framework callback** the framework still calls normally (subscriber, listener, DAL exception handler, rule method) | `Feature::throwIfActive($majorFlag, $message)` as the first statement. It stays silent before removal, so callers who cannot migrate get no noise, and throws once the flag is active, even inside `Feature::silent()`. |

**CORE-012** On trunk, discovery methods return a neutral value when the removal flag is
active instead of throwing: `getSubscribedEvents()` and Twig `getFilters()` /
`getFunctions()` return `[]`, DAL `matchException()` and rule `getConfig()`
return `null`. PHPStan checks these contracts. Together with the callback's
`throwIfActive()` (`CORE-011`) this is the intended split: with the flag on, the
framework stops calling the class and a direct call throws. Deprecated factories on
**retained** domain exception classes keep `triggerDeprecationOrThrow()`.

**CORE-013** Do **not** use `@deprecated reason:*` as a planning marker. Third-party static
analysis treats those as actionable deprecations even when nothing should change
yet. PHPStan on trunk rejects them.

## Planning a future break (`BCChange`)

Use an attribute from `Shopware\Core\Framework\Deprecation\BCChange`. It is
planning metadata, not a deprecation. The code keeps its current shape until
the announced version: a class with `#[BecomesFinal]` is not `final` yet, a
method with `#[ParameterTypeNarrowing]` keeps the wide type. Making the change
now is the break the attribute exists to avoid; trunk PHPStan rejects an
attribute whose change is already true. The `UPGRADE` entry in the same PR
still says the class "was made final": it is read after the major, so a
past-tense entry next to an unchanged class is the convention, not a mismatch.

```php
use Shopware\Core\Framework\Deprecation\BCChange\ParameterTypeNarrowing;

#[ParameterTypeNarrowing(version: 'v6.8.0', parameterName: 'id', newType: 'string')]
public function load(string|int $id): void
{
    // current contract stays callable until v6.8.0
}
```

**CORE-014** Pick the most specific attribute. Audience:

- **`CallSiteCompatibilityChange`** — calling the method can break, including
  `parent::` from a subclass (`ParameterTypeNarrowing`, `ParameterRemoval`,
  `NewRequiredParameter`, `ReturnTypeNarrowing`, …).
- **`ExtenderCompatibilityChange`** — an override or inheritance relationship
  can break (`BecomesAbstract`, `BecomesFinal`, `ClassHierarchyChange`, …).
- Some attributes implement both.

**CORE-015** Values must stay machine-readable: `vX.Y.Z` version, parameter names **without**
`$`, `::class` for class references, the real default for `NewOptionalParameter`.
PHPStan rejects attributes that do not describe a structurally possible change.
For Administration elements that stay on trunk (blocks, props, methods, scope
variables, services, stores, `Shopware` object members), use the matching `@bc-change <Kind> version:vX.Y.Z` comment marker
and regenerate `public-api/` (`ADM-049`).

## Deprecating code that already has a replacement

Feature methods take the registered four-part flag ID, such as `v6.8.0.0`.
Deprecation tags and `BCChange(version: ...)` keep the three-part release label,
such as `v6.8.0`; do not substitute it into a feature check.

```php
/**
 * @deprecated tag:v6.8.0 - Will be removed, use NewService::handle() instead.
 */
public function oldHandle(Context $context): void
{
    Feature::triggerDeprecationOrThrow(
        'v6.8.0.0',
        Feature::deprecatedMethodMessage(self::class, __METHOD__, 'v6.8.0.0', 'NewService::handle()')
    );
    // old behavior
}
```

- **CORE-018** Wrap removed-in-major behavior changes in `if (Feature::isActive('v6.8.0.0')) { … }`
  so both paths exist until the major.
- **CORE-019** Deprecate the whole surface: class, method, parameter, constant, public
  property, service id (only once core no longer uses it, `CORE-025`), event,
  and route as applicable.

## Calling deprecated code from core (BC)

- **CORE-021** **Do not add new code paths** that call deprecated functionality. Move internal
  callers to the replacement API and keep legacy behavior only in focused BC tests.
- **CORE-022** When adding `@deprecated` on executable PHP, add matching
  `Feature::triggerDeprecationOrThrow()`. A deprecated subscriber, listener, DAL
  exception handler or rule class is the exception: the callbacks the framework
  still calls start with `Feature::throwIfActive()` (`CORE-011`) and its
  discovery methods return a neutral value (`CORE-012`); trunk PHPStan wants
  exactly that, so a missing `triggerDeprecationOrThrow()` there is correct, not
  a finding. Administration and
  Storefront JavaScript follow the same pairing: a `@deprecated tag:` function
  calls `Shopware.Feature.triggerDeprecationOrThrow()` (Administration, as its
  first statement) or `window.Feature.triggerDeprecationOrThrow()` (Storefront),
  and a hand-written `console.warn` deprecation notice is no replacement.
- **CORE-023** For **private implementation cleanup** (not a public deprecation cycle), use a
  short inline comment: `// @deprecated tag:vX.Y.Z - …` near the branch to remove
  later — not a method-level `@deprecated` annotation.
- **CORE-024** If a deprecated API remains for BC, add or keep **dedicated legacy tests** that
  are easy to remove with the deprecation; guard with the relevant major feature
  flag when needed. The trunk pattern is `#[DisabledFeatures(['v6.8.0.0'])]` on
  the existing test; when the whole class goes, its test file goes with it, so
  it needs no split. Trunk adds no test that only asserts the trigger fires.
  The flag-on path of a deprecated subscriber (the `[]` from discovery, the
  `throwIfActive()` in a callback) is checked by trunk PHPStan, so a missing
  test for it is not a finding either.

**CORE-025** Do **not** mark a DI service definition `<deprecated>` while Shopware core still
references that service id anywhere. Internal references still fire container
deprecations and spam compile/warmup logs. Deprecate the PHP API or class if
needed; add the DI tag only after core no longer uses the id.

## Which marker, when

| Situation | Marker |
| --------- | ------ |
| New public API still being stabilised | `@internal` until it is released |
| Planned major contract change, no replacement yet | `#[…]` from `BCChange` (see above) |
| Obsolete public code with a replacement **shipping now** | `@deprecated tag:v6.x.0` + `Feature::triggerDeprecationOrThrow()` |
| Private cleanup reminder | `// @deprecated tag:vX.Y.Z` next to the branch |

Always name the replacement (or the future contract) and the target version.
Keep both code paths alive until the major lands. See the developer-docs
[Backward Compatibility](https://developer.shopware.com/docs/resources/guidelines/code/backward-compatibility.html)
guide for the full matrix.

## Breaking-change checklist

- [ ] Is there a non-breaking alternative (add new, deprecate old)? Prefer it.
- [ ] Planned break uses a `BCChange` attribute, not `@deprecated reason:*`.
- [ ] Real removal/replacement uses `@deprecated tag:` plus
      `Feature::triggerDeprecationOrThrow()` on executable paths; framework
      callbacks of a deprecated class use `Feature::throwIfActive()` instead
      (`CORE-011`).
- [ ] Open the replacement the warning names: extensions must be able to call
      it today, so not `@internal` or `@experimental` (`CORE-063`).
- [ ] `RELEASE_INFO-6.x.md` describes the replacement (or the announced change)
      and who is affected.
- [ ] `UPGRADE-6.x.md` describes what will break and the concrete migration steps.
      A deprecation adds its entry in the same PR, next to the `RELEASE_INFO`
      one, in the past tense; see
      [release-notes-and-adr.md](release-notes-and-adr.md#deprecations-across-the-lifecycle).
- [ ] Legacy tests stay guarded with `#[DisabledFeatures(['v6.8.0.0'])]` (or
      `Feature::skipTestIfActive()` in integration tests) and the replacement
      has test coverage; do not add a test that only asserts the deprecation
      trigger fires (`CORE-024`).

## What counts as breaking

**CORE-026** Changing a method signature, return type, or thrown exception; removing a
service/event/route; tightening a parameter type; changing default behavior;
renaming a public property or constant. Internal-only (`@internal`) symbols are
exempt — but verify the `@internal` was there before your change, not added by
you to dodge the policy.

## Eval

`review-bc-change-most-specific-catch` / `-ignore` (CORE-014).
