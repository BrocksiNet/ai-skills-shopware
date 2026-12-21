---
name: sw-app-development
description: >-
  Build Shopware apps: declarative extensions defined by manifest.xml, not PHP
  services. Load before editing custom/apps, manifest.xml, app scripts
  (Resources/scripts/<hook>/*.twig), webhooks, app permissions, Admin API
  access, Meteor Admin SDK modules, or deciding app vs plugin. Do NOT use for
  PHP plugins (sw-plugin-development), core (sw-core-development), or generic
  PHP (sw-php-foundation).
license: MIT
metadata:
  contexts: app project
  tasks: build review answer
---

# Shopware app development (declarative extension surface)

For **apps** — extensions defined by a `manifest.xml` under `custom/apps`, not
by PHP plugin classes. Apps are the right surface when the integration is
declarative, sandboxed, or backed by an **external** service. If the change
needs the full PHP runtime (custom DI services, PHP DAL entities, route
decoration), it is a **plugin** — use `sw-plugin-development` instead.
Inherits `sw-php-foundation` only for any backend code you write outside the shop.

Read only the reference that matches the task or the files it changes:

<!-- routes:start: generated from routes.json by `node tools/bin/render-routes.ts`; do not edit -->
| Read | When | Or the change touches |
| ---- | ---- | --------------------- |
| [`manifest-and-permissions.md`](references/manifest-and-permissions.md) | You edit the manifest or permissions, add PHP or an Administration bundle (main.js) under custom/apps, or touch the registration handshake or app lifecycle. | `manifest.xml`, `custom/apps/**/*.php`, `app:(install\|refresh\|activate\|validate)`, … |
| [`app-scripts.md`](references/app-scripts.md) | You write an app script. | `Resources/scripts/**/*.twig` |
<!-- routes:end -->

## Hard guardrails (refuse rather than violate)

1. **Never implement app logic as plugin-style PHP** (DI services, an
   `EntityRepository`/DAL call, route decoration, subscribers) **inside the
   shop process.** Apps have none of that at runtime. In-shop logic is sandboxed
   Twig **app scripts**; everything else lives in an external backend reached via
   webhooks + the Admin API. If the requirement genuinely needs in-process PHP,
   say so and recommend a plugin.
2. **Never request broader permissions or skip declared requirements.** Permissions
   in `manifest.xml` are least-privilege; a webhook or Admin API call fails without
   the matching permission. Declare `<requirements>` (e.g. `public-access`) the app
   truly needs.
3. **Never skip signature verification** on registration, webhook, and
   Admin-API-to-app traffic. The shared secret signs requests both ways; verify it.
4. **Keep the manifest valid and consistent.** The app folder name must equal
   `<meta><name>`; validate against the `manifest-3.0` schema; run
   `bin/console app:validate`. Do not hand-edit installed-app state in the DB.

## App deltas (what models get wrong about apps)

- **Declarative first.** Custom fields, config, action buttons, payment/tax/shipping
  integration, admin modules, and webhooks are declared in `manifest.xml` — not coded.
- **App scripts, not services.** In-process logic is Twig in
  `Resources/scripts/<hook-name>/*.twig`, executed sandboxed with only the
  services that hook exposes (introduced 6.4.8.0; lifecycle scripts 6.4.9.0).
  No arbitrary PHP, no container.
- **Communication model.** App → outside world via **webhooks**; outside world →
  shop via the **Admin API** with the registration-issued credentials. Heavy or
  stateful logic belongs in your external backend, not the shop.
- **Admin UI** is the **Meteor Admin SDK** (iframe modules, action buttons, main
  module entries) declared in the manifest — not Administration Vue plugins.
  The page inside the iframe is your own app; when it uses the Meteor
  component library (`mt-*`), follow `sw-admin-js` and read the Meteor docs
  (`https://meteor.shopware.com/llms.txt`) for its components, tokens and
  notifications.
- **Lifecycle** is CLI/Administration driven: `app:refresh`, `app:install --activate`,
  `app:activate`, `app:validate`. App scripts can hook install/activate events.
- **No-backend vs backend apps.** A pure manifest + app-scripts + admin-UI app needs
  no server; registration/webhooks/signing are only required once the app talks to an
  external backend.

## Definition of done

- [ ] The work is genuinely declarative/sandboxed/external — not plugin PHP in disguise.
- [ ] `manifest.xml` valid against `manifest-3.0`; folder name equals `<meta><name>`; `app:validate` clean.
- [ ] Permissions are least-privilege; required `<requirements>` declared.
- [ ] In-shop logic is app scripts (correct `Resources/scripts/<hook>/` placement), not PHP services.
- [ ] Registration / webhook / Admin-API signatures verified; secrets not committed.
- [ ] Admin UI via Meteor Admin SDK where a UI is needed.

## Further reading (optional, non-load-bearing)

- Shopware developer docs:
  [App Base Guide](https://developer.shopware.com/docs/guides/plugins/apps/app-base-guide.html),
  [Apps overview](https://developer.shopware.com/docs/guides/plugins/apps/),
  [Manifest reference](https://developer.shopware.com/docs/resources/references/app-reference/manifest-reference.html),
  [App scripts](https://developer.shopware.com/docs/guides/plugins/apps/app-scripts/),
  [App registration & backend setup](https://developer.shopware.com/docs/guides/plugins/apps/lifecycle/app-registration-setup.html).
