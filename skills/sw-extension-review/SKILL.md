---
name: sw-extension-review
description: >-
  Review a Shopware plugin or app diff before merge or Store release. Use for
  "review my plugin PR", "review this diff" in custom/plugins or custom/apps,
  "is this plugin safe to release", or "check this before the Store submission"
  to get findings with rule IDs and severities. Do NOT use for core PRs (core
  sw-review), PR threads (sw-pr-respond), writing fixes, or blast radius
  (sw-change-impact).
license: MIT
metadata:
  contexts: plugin app project
  tasks: review
  load_for: review
---

# Extension review (plugin and app diffs)

Review the diff the way a maintainer of a shop with fifty other plugins
would. This skill owns the workflow only. Each rule stays with its topic
skill; the routes below load those skills' references, so a rule changes in
one place.

Read the references the change selects:

<!-- routes:start: generated from routes.json by `node tools/bin/render-routes.ts`; do not edit -->
| Read | When | Or the change touches |
| ---- | ---- | --------------------- |
| [`lenses.md`](references/lenses.md) | Any review: backward compatibility, cache, queue, security and test questions, and the core-only rules to skip. | any change |
| [`output.md`](references/output.md) | Writing the findings. | any change |
| [`plugin-development: dal-usage.md`](../sw-plugin-development/references/dal-usage.md) | You read or write data through the DAL. | `*Definition.php`, `*Entity.php`, `new Criteria(`, … |
| [`plugin-development: api-contracts.md`](../sw-plugin-development/references/api-contracts.md) | You add or change a Store-API or Admin route, its response struct, or its OpenAPI schema. | `StoreApi/**/*.php`, `Resources/Schema/**`, `#[Route(`, … |
| [`plugin-development: cache-tags.md`](../sw-plugin-development/references/cache-tags.md) | A change affects cached pages or needs cache tags (6.7+). | `CacheTagCollector`, … |
| [`plugin-development: migrations.md`](../sw-plugin-development/references/migrations.md) | You add or change a database migration. | `Migration/Migration*.php`, `extends MigrationStep`, … |
| [`plugin-development: version-compatibility.md`](../sw-plugin-development/references/version-compatibility.md) | The plugin must support more than one Shopware minor, or runs without a package it only suggests. | `composer.json`, `Resources/config/services.xml`, `"shopware/core"`, … |
| [`plugin-development: symfony-first.md`](../sw-plugin-development/references/symfony-first.md) | You are about to write code a Symfony component already provides. | `file_put_contents(`, … |
| [`app-development: manifest-and-permissions.md`](../sw-app-development/references/manifest-and-permissions.md) | You edit the manifest or permissions, add PHP or an Administration bundle (main.js) under custom/apps, or touch the registration handshake or app lifecycle. | `manifest.xml`, `custom/apps/**/*.php`, `app:(install\|refresh\|activate\|validate)`, … |
| [`app-development: app-scripts.md`](../sw-app-development/references/app-scripts.md) | You write an app script. | `Resources/scripts/**/*.twig` |
| [`security: secrets-and-config.md`](../sw-security/references/secrets-and-config.md) | Code reads a secret, an access key or a config value. | `.env`, `.env.*`, `sw-access-key\|SW_ACCESS_KEY`, … |
| [`security: api-acl-and-input.md`](../sw-security/references/api-acl-and-input.md) | You add or change a route, an ACL privilege or user input handling. | `#[Route(`, … |
| [`security: apps-and-webhooks.md`](../sw-security/references/apps-and-webhooks.md) | An app or webhook sends or receives data. | `manifest.xml`, `shopware-(shop\|app)-signature`, … |
| [`security: untrusted-xml.md`](../sw-security/references/untrusted-xml.md) | Code parses XML that comes from an upload, a feed, an API response or another extension. | `XmlUtils::(parse\|loadFile)(`, … |
| [`security: mcp-tool-acl.md`](../sw-security/references/mcp-tool-acl.md) | A plugin adds or changes an MCP tool or the privileges it declares. | `#[McpTool(Requires\|RequiresNoPrivilege)?(`, … |
| [`mcp-development: tool-contract.md`](../sw-mcp-development/references/tool-contract.md) | You add or change a PHP MCP tool class, its DI service tag, tool group, annotations, dry-run behavior, or DAL criteria handling. | `Mcp/Tool/**/*.php`, `Mcp/**/*Tool.php`, `#[McpTool(Group\|DependsOn)?(`, … |
| [`mcp-development: apps-prompts-resources.md`](../sw-mcp-development/references/apps-prompts-resources.md) | An app declares MCP capabilities in Resources/mcp.xml or app scripts, or you add an MCP resource, resource template, or prompt. | `Resources/mcp.xml`, `Mcp/Resource/**/*.php`, `<mcp-(tool\|prompt\|resource)\b`, … |
| [`storefront: js-plugins.md`](../sw-storefront/references/js-plugins.md) | You write or register a storefront JS plugin. | `Resources/app/storefront/src/**/*.{js,ts}`, `PluginManager.register(`, … |
| [`storefront: twig-and-theme.md`](../sw-storefront/references/twig-and-theme.md) | You edit Twig blocks, the theme, snippets or assets. | `Resources/views/storefront/**/*.twig`, `Resources/app/storefront/src/scss/**`, `{% sw_extends`, … |
| [`storefront: cache-and-modern-web.md`](../sw-storefront/references/cache-and-modern-web.md) | Content depends on the user or cache, or you need a modern web API. | `CacheTagCollector`, … |
| [`admin-js: architecture.md`](../sw-admin-js/references/architecture.md) | You add a module, component override or ACL privilege. | `administration/src/module/**`, `acl/index.*`, `Shopware.Module.register(` |
| [`admin-js: extension-api.md`](../sw-admin-js/references/extension-api.md) | You change a shipped component, template block, deprecation marker or position identifier. | `blocks-list.json`, `administration/public-api/**`, `positionIdentifier`, … |
| [`architecture: symfony-in-shopware.md`](../sw-architecture/references/symfony-in-shopware.md) | You reach for a Symfony component or container feature, or rely on service resets. | `HttpClientInterface`, … |
| [`core-development: deprecations.md`](../sw-core-development/references/deprecations.md) | You deprecate or break a public API. | `@deprecated tag:v`, … |
| [`core-development: removals-and-shims.md`](../sw-core-development/references/removals-and-shims.md) | You deprecate or remove an API, or add code that only lives until the next major. | `@deprecated tag:v`, … |
| [`core-development: static-analysis-baseline.md`](../sw-core-development/references/static-analysis-baseline.md) | You touch the PHPStan baseline or suppress a PHPStan error. | `phpstan-baseline.neon`, `phpstan*.neon`, `@phpstan-ignore`, … |
| [`core-development: asset-lifetime.md`](../sw-core-development/references/asset-lifetime.md) | Code deletes, moves or overwrites theme files, media or thumbnails, or schedules their cleanup. | `UnusedThemeDirectoryDeleter`, … |
| [`change-impact: impact-review.md`](../sw-change-impact/references/impact-review.md) | The extension caches a computed value under its own key, or adds a setting or console command the merchant must use. | `CacheInterface` / `CacheItemPoolInterface`, a new `config.xml` field, `#[AsCommand]` |
| [`architecture: extension-mechanisms.md`](../sw-architecture/references/extension-mechanisms.md) | You choose between an event, a decoration and a core edit, or change an event. | `*Event.php`, `Resources/config/services.{xml,php}`, `decorates`, … |
| [`architecture: dal-contracts.md`](../sw-architecture/references/dal-contracts.md) | You touch a DAL definition, entity or repository contract. | `*Definition.php`, `*EntityExtension.php` |
| [`review-learnings: api-aware.md`](../sw-review-learnings/references/api-aware.md) | The code serves Store-API or headless clients. | `StoreApi/**/*.php`, `SalesChannel/**/*Route.php`, `store-api`, … |
| [`review-learnings: dal-and-performance.md`](../sw-review-learnings/references/dal-and-performance.md) | The code queries the DAL, checks what a customer can see, runs on a hot path, writes with SQL outside a migration, or dispatches queued work. | `new Criteria(`, … |
| [`review-learnings: pr-size.md`](../sw-review-learnings/references/pr-size.md) | Any review of a change: the changed-line count and whether it bundles separate concerns. | any change |
| [`review-learnings: version-guards.md`](../sw-review-learnings/references/version-guards.md) | The change adds or keeps a class_exists or method_exists check for Shopware API. | `class_exists` / `method_exists` for Shopware |
| [`review-learnings: feature-flags.md`](../sw-review-learnings/references/feature-flags.md) | The change reads a Shopware feature flag, or an environment variable that may be one. | `getenv(`, … |
| [`review-learnings: code-comments.md`](../sw-review-learnings/references/code-comments.md) | The change adds or edits comments or docblocks that talk about earlier versions, removed code or the issue. | history, PR or issue-number comments |
| [`review-learnings: change-scope.md`](../sw-review-learnings/references/change-scope.md) | A fix grows beyond the bug. | on demand |
| [`testing: test-assertions-and-shape.md`](../sw-testing/references/test-assertions-and-shape.md) | A test uses assertEquals, skips a test, mocks DBAL or callbacks, observes events, branches, comments an assertion, generates bulk data, reads files, or adds/edits data providers. | `assertEquals`, `EventHookDispatcher`, `#[DataProvider]`, `if (` / `//` / `range(` in a test |
| [`testing: flags-stubs-and-reflection.md`](../sw-testing/references/flags-stubs-and-reflection.md) | A test toggles feature flags, stubs DAL repositories, or uses reflection. | `#[DisabledFeatures]`, `Feature::skip*`, `Reflection*`, `EntityRepository` stub |
| [`testing: integration-repository.md`](../sw-testing/references/integration-repository.md) | An integration test reads or writes through a repository. | `tests/integration/**/*Test.php`, `IntegrationTestBehaviour` |
| [`testing: test-levels.md`](../sw-testing/references/test-levels.md) | A change adds or moves an integration, devops or template test, boots a kernel in a test, or makes a constructor argument optional with a global fallback. | `tests/integration/**`, `tests/devops/**`, `?RequestStack $x = null`, `new Kernel(` |
| [`testing: exception-assertions.md`](../sw-testing/references/exception-assertions.md) | A test asserts an exception or a rejected DAL write. | `expectException*(`, `catch (WriteException`, `WriteViolations::` |
<!-- routes:end -->

## Workflow

1. **Collect the diff.** `git diff <base>...HEAD` for a branch, `gh pr diff
   <number>` for a pull request. Read the touched files before the change
   too: a removed block, a narrowed `WHERE` or a renamed option only shows
   as a problem next to the code that used it.
2. **Classify the changed paths by surface:** plugin PHP, migration, Store
   API or Admin API route, storefront (Twig, JS, SCSS, snippets),
   administration, app manifest or app script, tests. A change can touch
   several.
3. **Select the references** from the table above: a row applies when the
   change touches its globs or adds or removes a line matching its anchor.
   Always read [`lenses.md`](references/lenses.md): the backward
   compatibility and cache questions apply to any PHP or storefront change,
   whether a reference is selected or not. Open each reference by its path
   next to this skill (`../<skill>/references/<file>.md`). Skill folders are
   often symlinks that file search does not follow, so a search that lists
   nothing does not mean the file is missing. Only a path that fails to open
   is a skill that is not installed: skip it and say which surface you could
   not check.
4. **Check each selected rule** against the diff. Report a rule only when
   it applies to an extension; [`lenses.md`](references/lenses.md#core-only-rules)
   lists the core-only rules in the borrowed references.
5. **Write each finding** with the rule ID, the file and line, and the
   concrete failure on a real shop: which request, which worker, which
   other extension, which merchant edit. "Could be a problem" is not a
   finding.
6. **Do not flag** what ECS, PHPStan, `bin/console lint:container` or
   `shopware-cli extension validate` already report on this extension.
   Drop style comments unless asked; drop findings outside the diff unless
   the diff makes them worse.
7. **Hand off.** The blast radius of the feature as a whole (who pays when
   it is off, shared HTTP cache, one container) goes to
   `sw-change-impact`. Store listing and compliance checks go to the
   `shopware-cli-extension-store` skill when it is installed.

## Severity

| Severity | Meaning |
| -------- | ------- |
| blocking | Data loss, a security hole, or a removal without deprecation in an API other extensions use |
| major | Breaks shops behind the HTTP cache, with workers, or with other extensions; overwrites merchant edits; a test that passes without the behaviour it claims to cover, so the bug ships unnoticed |
| minor | Correct, but costly or fragile |
| nit | Style; only when asked |

Rate the failure, not the rule: the same rule can be `major` in a
released extension and `minor` in code nobody else extends.

## Output

End with the findings block from [`output.md`](references/output.md). An
empty list is a valid review; say what you checked instead of inventing a
finding.

When the user wants the findings on the pull request, `sw-post-findings`
posts them as one pending review.

## Forked subagent (`context: fork`)

This skill reads `git diff` / `gh pr diff` directly, so Claude Code can run
it with `context: fork` to keep borrowed references out of the main build
context. Use `context: fork` only for self-contained review skills
(`sw-extension-review`, `sw-pr-respond`), never for build skills or chat-only
diffs.
