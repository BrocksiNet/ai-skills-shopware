# Skill registry

The catalog of every skill in this repository, its owner, its activation
triggers, and — most importantly — the **topic → owning-skill coverage matrix**.
The coverage matrix is the mechanism that keeps skills from contradicting each
other: every topic has exactly one owning skill. `scripts/validate-skills.sh`
flags duplicate topic ownership and overlapping trigger phrases.

Skills are organised by **target surface** — *what you are editing* — not by
persona. The surface is usually obvious from the path (`src/Core` vs
`custom/plugins` vs `custom/apps`), so the right skill activates by context and
the surface skills can all be installed together without contradicting (see
[Precedence](#precedence-when-more-than-one-applies)).

## Catalog

| Skill | Owner | Surface | Triggers on | Stays quiet for |
| ----- | ----- | ------- | ----------- | --------------- |
| `sw-php-foundation` | maintainer | any PHP | Writing/refactoring PHP for Shopware: types, enums, DTOs, coding style | Non-PHP, generic JS/Vue/Twig-only work |
| `sw-core-development` | maintainer (platform-controlled) | platform (`shopware/shopware`, `src/`) | Public API, deprecation, PHPStan baseline, RELEASE_INFO. A private bugfix stays with shopware-php-code | Plugins, apps, a private CartProcessor fix |
| `sw-openapi-dto` | maintainer (platform-controlled) | platform (`src/Core/Framework/Api`, schema JSON with `x-dto-namespace`) | Generated request and response DTOs: schema-first changes, `open-api:generate-dtos`, field presence and defaults, returning a response DTO, generator fixtures. Experimental, core PR 17858 | Core routes without DTOs, plugin Store API schemas, hand-written DTOs |
| `sw-mcp-development` | maintainer | plugin / app / platform (`**/Mcp/**`, `Resources/mcp.xml`) | Authoring and reviewing Shopware MCP tools, prompts, and resources: `McpToolResponse`, `McpToolResult`, `#[McpToolGroup]`, `ToolAnnotations`, dry-run writes, DAL criteria/includes, serverless app scripts, resource templates. Experimental, targets 6.7.15+ / 6.8.0 | MCP tool ACL privileges (`sw-security`), running or configuring an MCP server, plain Store-API routes |
| `sw-plugin-development` | maintainer | plugin / project (`custom/plugins`, project `src/`) | PHP extensions on top of Shopware: DAL, services, cache, migrations, decoration, 6.6–6.8 compat, XML DI → PHP | Platform code, declarative apps, generic PHP libraries |
| `sw-app-development` | maintainer | app (`custom/apps`, `manifest.xml`) | Declarative apps: manifest, permissions, app scripts, webhooks, Admin API | Plugin PHP (DI/DAL/decoration), platform code |
| `sw-architecture` | maintainer | any PHP refactor / design | Introducing a new structure, or breaking an existing one without the diff saying so. Event vs decoration, silent second path, layer boundary, repository search with no limit | Writing the ADR or RELEASE_INFO, secrets, a private bugfix |
| `sw-security` | maintainer | any PHP/API/config | A new or changed controller, Store-API or Admin route, ACL privilege, webhook, secret, or access key | Generic security lectures, OpenAPI shape without a privilege |
| `sw-testing` | maintainer | any test | PHPUnit in a plugin or project; on trunk, wrong suite, missing Package, flaky, or Codecov. A plain add-a-test on trunk stays with shopware-phpunit-tests | Storefront E2E, Jest, running the suite |
| `sw-review-learnings` | maintainer + contributors | any review | Reviewing Shopware code, "is this idiomatic", recurring pitfalls | Greenfield generic PHP, non-Shopware review |
| `sw-change-impact` | maintainer | after a feature works | The change works and the next step is a commit or PR: shared cache, who pays, remote assets, one container | Still writing the fix, running phpunit, GitHub thread triage |
| `sw-minimal-change` | maintainer | any build task | The smallest complete change: reuse extension code, a core service or `mt-*` component, Symfony or an installed dependency before new code; no option, service or abstraction nobody asked for; a closing line on what was skipped | Reviewing a diff for oversized fixes or PR size (`sw-review-learnings`), event vs decoration (`sw-architecture`) |
| `sw-research-and-escalation` | maintainer | any | Uncertainty about Shopware behavior/symbols, "should I research", being stuck | Tasks the model is confident about |
| `sw-pr-description` | maintainer | core PR workflow | The shopware/shopware PR template sections. Opening the PR stays with shopware-pr-hygiene on trunk | Plugin PRs, RELEASE_INFO files, "tests are green, open the PR" |
| `sw-assistant-style` | maintainer | any communication | Support ticket replies, short/plain answers, copy-ready customer text | Code rules, PR templates, release notes |
| `sw-pr-respond` | maintainer | PR review threads | Reacting to GitHub review comments on your own PR, fix vs reply vs push back (renamed from `sw-pr-review`) | Initial PR body, opening the PR, generic idiomatic review |
| `sw-pr-create` | maintainer + contributors | any GitHub repository of Shopware work | Opening a pull request with your saved defaults per repository: draft, assignees, labels, reviewers by alias, conventional title, the repo's template, the full PR URL. Shared people and team aliases (`people.md`). No agent attribution | The shopware/shopware template sections (`sw-pr-description`), review replies (`sw-pr-respond`), issues (`sw-issue-create`) |
| `sw-issue-create` | maintainer + contributors | any GitHub repository of Shopware work | Opening an issue with your saved defaults per repository: the matching issue form, labels, assignees, title prefix, removing unwanted automatic labels, project and status, the full issue URL | Pull requests (`sw-pr-create`), triaging existing issues |
| `sw-extension-review` | maintainer | plugin / app review (`custom/plugins`, `custom/apps`) | Reviewing a whole plugin or app diff before merge, release or Store submission; findings with rule IDs and severities | Core PRs (core `sw-review`), review thread replies, writing the code, feature blast radius |
| `sw-post-findings` | maintainer + contributors | any GitHub pull request under review | Putting review findings on a PR as one pending review: one comment per finding on its diff line, plain words, never submitted, extending a pending review that exists | Finding the problems (`sw-extension-review`, core reviews), answering comments on your own PR (`sw-pr-respond`), opening PRs (`sw-pr-create`) |
| `sw-local-dev` | maintainer | local environment: DDEV, Docker Compose, Vagrant, native, linked Podman checkout, or Shopware CLI project | Running php/composer/phpunit/console/npm where the project runs, or shopware-cli project/extension validate | Test structure, PR text, release notes |
| `sw-worktrees` | maintainer | any git repository of Shopware work (core, plugins, apps, related repos) | Creating, naming, finding, renaming and cleaning up git worktrees; a separate checkout to review a PR; personal root and layout via preferences | Running commands inside a worktree (`sw-local-dev`), review thread replies, rebases and merges |
| `sw-storefront` | maintainer | storefront (Twig/theme/JS) | Storefront plugins, Twig blocks, theme SCSS, HTTP-cache-safe AJAX | Admin Vue, PHP DAL, generic CSS lectures |
| `sw-admin-js` | maintainer | Administration JS/TS/Vue | Admin Vue/TS, Meteor `mt-*`, Jest specs, Admin ACL | Storefront Twig, PHPUnit, PHP services |
| `sw-skill-router` | maintainer | any (the library itself) | "Which skill should I use", the start of Shopware work, a diff or a plan to route; runs `scripts/route.mjs` | Explaining the library (`sw-help`), the topics themselves |
| `sw-help` | maintainer | any (the library itself) | "What can the Shopware skills do", new users, an overview with example prompts | Routing a concrete diff (`sw-skill-router`), Shopware questions |

## Coverage matrix (one topic → one owning skill)

| Topic | Owning skill |
| ----- | ------------ |
| PHP language baseline (`strict_types`, attributes, `#[\Override]`) | `sw-php-foundation` |
| Type safety (enums over constants, DTOs/VOs over arrays, generics) | `sw-php-foundation` |
| Coding style (PER-CS, import usage, `list<>` over `array<>`, named arguments for bare literals) | `sw-php-foundation` |
| Core contribution process (release notes RELEASE_INFO/UPGRADE, ADR, conventional commits) | `sw-core-development` |
| Core service architecture (hexagonal services, public surface vs `@internal`) | `sw-core-development` |
| Architecture decisions, DAL boundaries, progressive enhancement, anti-patterns | `sw-architecture` |
| Bounded DAL reads; repository vs Connection for entity data | `sw-architecture` |
| Extension mechanism choice (event vs decoration vs entity extension) | `sw-architecture` |
| Long-running service state (`ResetInterface`, `kernel.reset`, HTTP reset lifecycle); extension event properties as contract | `sw-architecture` |
| Secrets, access keys, API ACL, app least privilege | `sw-security` |
| Access and cache defaults of existing routes (`_routeScope`, `_loginRequired`, `_httpCache`, `_acl`) | `sw-security` |
| Idempotency keys and replayed responses scoped to their caller | `sw-security` |
| Parsing XML from outside the extension (`XmlParser` over `XmlUtils`) | `sw-security` |
| MCP tool ACL and privilege checks (`#[McpToolRequires]`, `requirePrivilegeResult()`, Store API vs Admin API ACL); tool authoring belongs to `sw-mcp-development` | `sw-security` |
| MCP capability authoring (PHP tools, prompts, resources, resource templates, `McpToolResponse`/`McpToolResult`, tool groups, `ToolAnnotations`, dry-run writes, DAL criteria/includes, serverless `mcp.xml` app tools) | `sw-mcp-development` |
| Plugin/extension Store-API & Admin OpenAPI contracts | `sw-plugin-development` |
| Plugin/extension Store-API & Admin request and response compatibility (field types, required parameters, status codes, validation) | `sw-plugin-development` |
| Core Admin/Store API OpenAPI schemas | `sw-core-development` |
| Core OpenAPI-generated request and response DTOs (`x-dto-*` keys, `open-api:generate-dtos`, DTO contract, generator fixtures) | `sw-openapi-dto` |
| Deprecation policy (`BCChange` attributes vs `@deprecated tag:`, `Feature::silent`, no DI `<deprecated>` while core still uses the id) | `sw-core-development` |
| Core modernization (equivalent internal swaps; flags and legacy paths for incompatible changes or staged rollouts) | `sw-core-development` |
| Local filesystem in core PHP (Symfony `Filesystem`, not raw file functions) | `sw-core-development` |
| Static-analysis baseline discipline (PHPStan level, shrink-not-delete) | `sw-core-development` |
| Public-API / `@internal` boundaries | `sw-core-development` |
| Core BC of data, config and CLI (`ApiAware`, `autoload`, feature flag defaults, config keys, commands) | `sw-core-development` |
| Core deprecation replacements, shims and code that ends at the major | `sw-core-development` |
| Core platform scope (hosting-only options, silent environment probes, product-specific code) | `sw-core-development` |
| Theme and media asset lifetime behind the HTTP cache (core) | `sw-core-development` |
| Plugin structure & lifecycle (install/activate/uninstall, keepUserData) | `sw-plugin-development` |
| Suggested (optional) packages such as `shopware/storefront`: guards in boot-time code | `sw-plugin-development` |
| DAL usage (Criteria, associations, write/sync, avoid N+1) | `sw-plugin-development` |
| HTTP cache & cache tags (6.7 `CacheTagCollector`) | `sw-plugin-development` |
| Database migrations (`MigrationStep`, destructive/non-destructive) | `sw-plugin-development` |
| Version compatibility (6.6 / 6.7 / 6.8; Symfony XML DI → PHP; `V6_8_0_0=1`; behavior that still compiles) | `sw-plugin-development` |
| Symfony-first (HttpClient, Messenger, Validator, Filesystem vs custom code) | `sw-plugin-development` |
| Service decoration & DI registration (PHP `ContainerConfigurator` on 6.8) | `sw-plugin-development` |
| App manifest, permissions & lifecycle (`manifest.xml`, `app:install`, requirements) | `sw-app-development` |
| App scripts (sandboxed Twig hooks in `Resources/scripts/`) | `sw-app-development` |
| App communication (webhooks, Admin API, registration & signing) | `sw-app-development` |
| Unit vs integration test placement | `sw-testing` |
| Integration test wiring (`IntegrationTestBehaviour`, DAL fixtures) | `sw-testing` |
| Test data, data providers, assertions | `sw-testing` |
| PHPUnit feature flags, dual-major `DisabledFeatures`, `@codeCoverageIgnore`, integration vs unit coverage attrs | `sw-testing` |
| `#[Package]` on test classes (core CI routing; must match owning package) | `sw-testing` |
| Test class `@internal`; one `#[CoversClass]` per unit/migration file | `sw-testing` |
| No reflection into private/protected Shopware methods in tests | `sw-testing` |
| Tests must not `exit()` / `die()`; `setAutoExit(false)` on console `Application` | `sw-testing` |
| `StaticEntityRepository` stubbing and generic inference | `sw-testing` |
| Recurring review findings (cross-cutting, delta-only) | `sw-review-learnings` |
| Blast radius after a feature works (shared cache, who pays, easier vs more complex, remote asset loading, one compiled container) | `sw-change-impact` |
| Cache key inputs and tag count of cached data | `sw-change-impact` |
| Bug-fix scope and boyscouting (root cause vs drive-by refactors) | `sw-review-learnings` |
| Comments and docblocks that narrate the change's history | `sw-review-learnings` |
| Visibility checks that bypass restrictions on loaded entities (Dynamic Access) | `sw-review-learnings` |
| Build-time scope: reuse ladder before new code, no speculative surface, what was skipped | `sw-minimal-change` |
| When to research vs proceed; docs map; Context7 | `sw-research-and-escalation` |
| What to do when stuck (escalation ladder) | `sw-research-and-escalation` |
| shopware/shopware PR body format (GitHub template, copy-paste output) | `sw-pr-description` |
| Opening a PR with saved defaults per repository (draft, assignees, labels, reviewers, conventional title, full PR URL) | `sw-pr-create` |
| No agent attribution (`Co-Authored-By`, "Generated with") in commits, PR and issue text, comments | `sw-pr-create` |
| People and team aliases for GitHub logins (`people.md`), shared by the GitHub skills | `sw-pr-create` |
| Opening an issue with saved defaults per repository (issue form, labels, removing automatic labels, project status) | `sw-issue-create` |
| Posting review findings as one pending GitHub review (diff lines, review body for the rest, no rule IDs, existing pending review) | `sw-post-findings` |
| PR follow-up commits after review (no amend unless asked) | `sw-pr-description` |
| Assistant tone: plain language, concise answers, support-ticket copy blocks | `sw-assistant-style` |
| Reacting to GitHub PR review comments (fix / reply / push back, confidence %) | `sw-pr-respond` |
| Reviewing plugin and app diffs as a whole: route rules by changed paths, rule-tagged findings (workflow only; each rule stays with its topic skill) | `sw-extension-review` |
| Migration tests, Codecov `#[CoversClass]`, core platform test placement | `sw-testing` |
| Local execution per environment (DDEV, Docker Compose, Vagrant, native, Podman on shopware-dev; shopware-cli on CLI projects; MCP never blocking) | `sw-local-dev` |
| shopware-dev hub (`~/shopware-dev`, `sw-dev link`, Mutagen, multi-lane proxy) | `sw-local-dev` |
| Git worktrees: root, `<project>/<kind>-<number>[-<slug>]` naming, creation from the default branch or `pull/<n>/head`, safe cleanup (`git worktree remove`, prune) | `sw-worktrees` |
| Storefront Twig/theme inheritance, PluginManager JS, Bootstrap storefront components, Twig 4 (`spaceless`, null attributes) | `sw-storefront` |
| Storefront HTTP cache vs AJAX; no speculation/prerender on cart/checkout/account | `sw-storefront` |
| Storefront public API for themes (Twig blocks and variables, JS plugin options and events, SCSS variables, `theme.json` fields, snippet keys) | `sw-storefront` |
| Administration Vue/TS, Meteor `mt-*`, Jest next to code, Admin ACL + privilege migrations (no `system_config` grants in plugin roles), component overrides with `$super`, form field binding across 6.5 and 6.6+; experimental SFC is not the 6.8 upgrade | `sw-admin-js` |
| Administration extension API (component props, blocks, `swDefinePublic`, the `public-api/` snapshot (`blocks-list.json` before 6.8), position identifiers) | `sw-admin-js` |
| Generic modern CSS/HTML/JS lookup (`modern-web-guidance` companion skill and CLI) after Shopware primitives | `sw-research-and-escalation` |
| Picking skills and references for a change, plan or task (context and task filters, `index.json`) | `sw-skill-router` |
| Overview of the library: what each skill is for, example prompts, install | `sw-help` |

### Precedence (when more than one applies)

The surface skills (`sw-core-development`, `sw-plugin-development`,
`sw-app-development`) are **mutually exclusive per task**, not per install:
exactly one matches the surface you are editing. They can all be installed at
once — the descriptions disambiguate on the target (path / artifact), so only
the right one activates. There is no project-level "core vs plugin" choice.

1. **Surface wins.** The target you are editing selects the surface skill
   (`src/Core…` → core; `custom/plugins…` → plugin; `custom/apps` + `manifest.xml`
   → app). If a request is ambiguous, resolve the surface first.
2. Project-local skills override user-global skills (standard tool behavior).
3. A surface skill extends `sw-php-foundation` with stricter deltas, but must state
   any intentional override explicitly — never silently contradict the base.
4. `sw-review-learnings` records findings; it points at the owning skill
   rather than re-defining a topic. Blast radius of a finished feature is
   `sw-change-impact`, not a finding list.
   A whole plugin or app diff review is `sw-extension-review`: it reads
   the owning skills' references through borrowed routes and defines no rule.
5. **Frontend is a second axis.** Twig/theme/storefront JS → `sw-storefront`;
   Administration Vue/TS → `sw-admin-js`. Those can sit next to a PHP
   surface skill in the same plugin. Generic modern CSS/JS lookup after
   primitives are checked → `sw-research-and-escalation`.
6. **Unsure which applies?** `sw-skill-router` reads the diff or planned
   paths, detects core, plugin, app or project, and lists the skills to load.
   It never replaces them: each topic still has one owner above.

## Sources behind the seed (rewritten, not copied)

| Source | Role | License note |
| ------ | ---- | ------------ |
| Shopware `coding-guidelines/core/` + `ecs.php` + `shopwarelabs/phpstan-shopware` | Primary PHP/static-analysis anchor | MIT |
| `shopwareLabs/ai-coding-tools` | Testing rules + optional MCP (do not copy hooks) | MIT (depend/link) |
| `shopwareLabs/ai-coding-tools` `xml-config-migrating` | 6.8 XML DI → PHP (rewritten; no dump scripts) | MIT (rewrite) |
| `shopware/shopware-cli` skills | CLI project/extension workflows (install, do not vendor) | MIT (link) |
| [`FriendsOfShopware/shopware-rector`](https://github.com/FriendsOfShopware/shopware-rector) | Maintained Shopware PHP migration sets, rules and compatibility evidence; consult upstream, do not copy rule implementations | MIT (link) |
| `bartundmett/skills` shopware6/rules | Granular rule inspiration (DAL, admin, storefront…) | rewrite |
| `biotech-shopware/claude-shopware-skill` | Skill shape + source policy + docs-map idea | model-after |
| `netresearch/php-modernization-skill` | PHP 8.x modernization patterns + guardrail idea | CC-BY-SA → rewrite |
| LambdaTest phpunit-skill / mcpmarket php-testing-standards | Generic PHPUnit patterns | rewrite |
| FriendsOfShopware/agent-skills `shopware-phpunit` | Plugin/integration patterns, fixtures, mocks | link in `sw-testing/references/external-inspiration.md` |
| brocksi.net blog (API-aware guidelines, PHPStan+ECS) | Review learnings + Shopware static analysis | own content |
| Shopware `coding-guidelines/administration/` + Admin `AGENTS.md` | Admin JS/TS/Vue/Jest deltas | rewrite |
| [DietrichGebert/ponytail](https://github.com/DietrichGebert/ponytail) | Smallest-complete-change discipline behind `sw-minimal-change` | MIT (rewrite, credited) |
| [GoogleChrome/modern-web-guidance](https://github.com/GoogleChrome/modern-web-guidance) | Default companion skill and CLI for generic web-platform APIs | install as companion, do not vendor (Apache-2.0 code, CC-BY-4.0 guides) |

## Adding a skill or rule

1. Confirm it passes the five inclusion criteria (see [README](README.md#curation--governance)).
2. Assign it to exactly one topic row above (or add a new row — never a second owner).
3. Write the rule in the owning skill, self-contained, in our own words.
4. Give it a rule ID (`**TEST-035**`) and an entry in [`rules/catalog.json`](rules/catalog.json).
5. Add an eval (`evals/tasks/` for behavior, `skills/<skill>/evals/should-*.md` for activation).
6. Run `./scripts/validate-skills.sh` — it must pass (no conflicts, within budgets, rule IDs match the catalog).

See [`AGENTS.md`](AGENTS.md) for repo layout and the full validation workflow.
