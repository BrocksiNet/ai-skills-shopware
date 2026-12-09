---
name: sw-minimal-change
description: >-
  Load before writing or changing any Shopware code (plugin, app, project,
  theme or core feature, fix or refactor): first check whether Shopware core
  already does it, often behind an Administration setting, then reuse what the
  extension, core or Symfony ships, add no option, config field, service, event
  or dependency nobody asked for, and end with what was skipped. Also when the
  user says "keep it simple", "smallest fix", "yagni" or complains about
  over-engineering. Do NOT use for
  reviewing a diff (sw-review-learnings) or splitting a large PR.
license: MIT
metadata:
  contexts: core plugin app project
  tasks: build
---

# Smallest complete change

The best code for a Shopware task is often code you do not write: core, the
DAL, Twig and the Administration component library already solve most of what
a plugin needs, and every public class or option you add is one more thing
Shopware's backwards-compatibility promise or the extension's users must carry.
Solve the whole task with the least new code.

Adapted from [`DietrichGebert/ponytail`](https://github.com/DietrichGebert/ponytail)
(MIT), rewritten for Shopware.

## Before you write

Read the task and the code it touches. List every place the change has to
reach: callers, service definitions (`services.xml` / `services.php`),
migrations, snippets, tests and fixtures. Check what it could break for shops:
data it could lose or expose, extensions that decorate or extend what you
change. That list is the scope. Features nobody asked for are not.

## Reuse first

- **MIN-001** Take the first rung that fully works, in this order: a feature
  the shop already has, often a setting in the Administration (then the change
  is that setting, not code); code that already exists in this extension or
  project; a Shopware core service, DAL
  feature, Twig filter or `mt-*` Administration component (for example
  `CurrencyFormatter::formatCurrencyByLanguage()` for a price, not
  `number_format()` plus an ISO code); Symfony or the PHP / browser standard
  library; a dependency already in `composer.json` or `package.json`; only then
  new code. Never add a dependency for a few lines. Use what you reuse the way
  the surrounding code does.

Before you rely on a core class, check that it exists in the Shopware versions
the extension supports and is not `@internal`. `sw-plugin-development` covers
version compatibility; `sw-research-and-escalation` covers how to look it up.

## Add no surface nobody asked for

- **MIN-002** Add no configuration option, `config.xml` field, public service,
  interface, event, extension point, route or abstraction "for later" that the
  task does not need. In core, each one becomes public API under the
  deprecation rules; in an extension, each config field is a setting merchants
  must understand. Name what you left out in one line instead.

Also:

- Keep the structure the codebase has: its layers, decorators, events and
  naming. A smaller diff that breaks the extension's conventions is not smaller.
- Deletion beats addition. Between two options of the same size, take the one
  that is correct on edge cases.
- Finish everything the task needs. Being lazy about the solution never means
  leaving callers, DI wiring, migrations or tests the change breaks.
- New logic with a branch, a loop, parsing, money or security gets one small
  test (`sw-testing`). Trivial changes need none.
- A shortcut with a known limit gets a one-line comment:
  `shortcut: <limit>, <when to replace it>`.

Never cut: validation at a trust boundary (Store API and Admin API input, app
webhooks), ACL checks, error handling that prevents data loss, accessibility,
or anything the user asked for.

## Close with what you skipped

- **MIN-003** End the reply with one or two lines: what you deliberately left
  out or did not check, and any risk the user has to know about.

## Related skills

| Need | Skill |
| ---- | ----- |
| Review a diff for oversized fixes, drive-by refactors, PR size | `sw-review-learnings` |
| Event vs decoration, layer boundaries, a new structure | `sw-architecture` |
| Version compatibility of a core API in a plugin | `sw-plugin-development` |
| Unsure whether core already has it | `sw-research-and-escalation` |
