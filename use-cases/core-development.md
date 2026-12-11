# Use-case: platform / core contribution

For changing the Shopware **platform** itself (`shopware/shopware`, `shopware-core`
packages, first-party bundles under `src/`).

See [`docs/using/skill-resolution.md`](../docs/using/skill-resolution.md) for **trunk overlay**
vs **full** install when in-repo core skills are absent (6.5/6.6 branches).

## Trunk (`shopware/shopware` with `.agents/skills/`)

Core ships `shopware-php-code`, `shopware-phpunit-tests`, `shopware-pr-hygiene`,
etc. Install **delta overlay** from this repo:

| Skill | Why |
| ----- | --- |
| `sw-architecture` | Refactor decisions, progressive enhancement, DAL anti-patterns |
| `sw-security` | Secrets, ACL — not in core skills |
| `sw-research-and-escalation` | Verify against installed source |
| `sw-review-learnings` | Recurring review deltas |
| `sw-change-impact` | After a feature works: blast radius before ship |
| `sw-pr-create` | Opens the PR with your draft, label and reviewer defaults (body stays with `shopware-pr-hygiene`) |
| `sw-issue-create` | Opens an issue with the right form, labels and board column |
| `sw-post-findings` | Puts review findings on a PR as one pending review |
| `sw-pr-respond` | GitHub review thread triage |
| `sw-local-dev` | Runs commands in your local environment (DDEV, Docker, Vagrant, native, Podman) |
| `sw-openapi-dto` | Generated OpenAPI request/response DTOs (experimental, core PR 17858) |
| `sw-mcp-development` | MCP tools, prompts, and resources (experimental, targets 6.7.15+ / 6.8.0) |
| `sw-skill-router` | Lists the skills and references a diff or plan needs (`/sw-skill-router`). |
| `sw-help` | What every skill is for, with example prompts (`/sw-help`). |

Add `sw-plugin-development` when editing `custom/plugins` in the monorepo.

```bash
npx skills add BrocksiNet/ai-skills-shopware \
  --skill sw-skill-router \
  --skill sw-help \
  --skill sw-architecture \
  --skill sw-security \
  --skill sw-research-and-escalation \
  --skill sw-review-learnings \
  --skill sw-change-impact \
  --skill sw-pr-create \
  --skill sw-issue-create \
  --skill sw-post-findings \
  --skill sw-pr-respond \
  --skill sw-local-dev \
  --skill sw-openapi-dto \
  --skill sw-mcp-development \
  -a claude-code -a codex -a cursor -a antigravity
```

## Non-trunk core (6.5 / 6.6 / no in-repo skills)

Full platform skill set — core in-repo skills are **not** present:

| Skill | Why |
| ----- | --- |
| `sw-php-foundation` | Shared strict PHP 8.x base. |
| `sw-architecture` | Patterns, progressive enhancement, DAL boundaries. |
| `sw-security` | Secrets and ACL. |
| `sw-core-development` | Deprecations, release notes, PHPStan baseline. |
| `sw-testing` | PHPUnit standards. |
| `sw-research-and-escalation` | Research ladder. |
| `sw-review-learnings` | Recurring findings. |
| `sw-change-impact` | After a feature works: blast radius before ship. |
| `sw-pr-description` | GitHub PR body for shopware/shopware. |
| `sw-pr-create` | Opens the PR with your draft, label and reviewer defaults. |
| `sw-issue-create` | Opens an issue with the right form, labels and board column. |
| `sw-post-findings` | Puts review findings on a PR as one pending review. |
| `sw-assistant-style` | Communication style. |
| `sw-pr-respond` | Review comment triage. |
| `sw-local-dev` | Runs commands in your local environment (DDEV, Docker, Vagrant, native, Podman). |

```bash
npx skills add BrocksiNet/ai-skills-shopware \
  --skill sw-skill-router \
  --skill sw-help \
  --skill sw-php-foundation \
  --skill sw-architecture \
  --skill sw-security \
  --skill sw-core-development \
  --skill sw-testing \
  --skill sw-research-and-escalation \
  --skill sw-review-learnings \
  --skill sw-change-impact \
  --skill sw-pr-description \
  --skill sw-pr-create \
  --skill sw-issue-create \
  --skill sw-post-findings \
  --skill sw-assistant-style \
  --skill sw-pr-respond \
  --skill sw-local-dev \
  -a claude-code -a codex -a cursor -a antigravity
```

Install at **project level** (the default). Pin with `BrocksiNet/ai-skills-shopware@vX.Y.Z`.

## Mixing use-cases

Surface skills route by path. Add [`plugin-development.md`](plugin-development.md)
when you also build extensions;
[`storefront-development.md`](storefront-development.md) for Twig/theme/Admin JS.

## Optional: hook-driven activation (Claude Code)

Wire `route.mjs --hook --task build` in `.claude/settings.json` so matched
skills, references, and rule IDs arrive automatically when the diff changes.
Only alongside that hook, optionally trim the listing with `skillOverrides`
(`"name-only"` on non-router `sw-*` skills — never standalone). See
[`docs/using/installation.md#automatic-routing-hook-claude-code`](../docs/using/installation.md#automatic-routing-hook-claude-code).
