---
name: sw-help
description: >-
  Explain what the Shopware skills library offers and how to start. Use when
  the user asks "what can the Shopware skills do", "sw help", "which Shopware
  skills are there", or "how do I use these skills". Lists skills by goal,
  example prompts, and install commands. Do NOT use to route a diff/plan
  (sw-skill-router).
license: MIT
metadata:
  contexts: core plugin app project
  tasks: answer
---

# Shopware skills: what you can do

Answer from this page. Keep it short: show the group that matches what the
user is doing, or the overview when they asked in general. When
`sw-skill-router` is installed, `node <router-folder>/scripts/route.mjs --list`
shows which skills are installed here.

## How the skills work

- Skills load by themselves when a request matches their description. Naming
  one ("use sw-testing") forces it.
- Not sure which one? Run `/sw-skill-router`, or ask "which skill should I
  use for this change". It reads the diff or the planned files, detects core,
  plugin, app or project, and lists the skills and references to load.
- Every rule has an ID such as `PLG-028`. A review cites the ID, so a finding
  can be looked up.

## Build something

| You want to | Skill | Try |
| ----------- | ----- | --- |
| Write plugin or project backend code | `sw-plugin-development` | "Add a scheduled task to my plugin" |
| Build an app (manifest, app scripts, webhooks) | `sw-app-development` | "Should this be an app or a plugin?" |
| Change shopware/shopware without breaking extensions | `sw-core-development` | "Deprecate this public method properly" |
| Generate core API request and response DTOs from OpenAPI schemas (experimental) | `sw-openapi-dto` | "Add an optional field to this generated request DTO" |
| Build or review MCP tools, prompts, and resources in plugins, apps, or core (experimental, 6.7.15+ / 6.8.0) | `sw-mcp-development` | "Add an MCP tool to my plugin with McpToolResult and dryRun" |
| Change the Administration (Vue, Meteor, Pinia) | `sw-admin-js` | "Override this sw-product-detail component" |
| Change the Storefront (Twig, SCSS, JS plugins) | `sw-storefront` | "Extend the product box template" |
| Write modern, strict PHP | `sw-php-foundation` | "Turn these constants into a backed enum" |
| Write or fix PHPUnit tests | `sw-testing` | "Write a unit test for this service" |
| Handle routes, ACL, secrets and webhooks safely | `sw-security` | "Is this Store-API route safe?" |
| Choose an architecture: event, decorator, new entity | `sw-architecture` | "Event or decorator for this change?" |
| Make the smallest complete change: reuse core, add nothing nobody asked for | `sw-minimal-change` | "Add this with the least new code" |

## Before you ship

| You want to | Skill | Try |
| ----------- | ----- | --- |
| Check cache, performance and who pays for a working change | `sw-change-impact` | "This works. What breaks for other shops?" |
| Write the shopware/shopware pull request body | `sw-pr-description` | "Fill the PR template for this branch" |
| Open a PR with your draft, label and reviewer defaults | `sw-pr-create` | "Open a draft PR and ask the checkout team for review" |
| Open an issue with the right form, labels and board column | `sw-issue-create` | "File a bug for this and put it on our board" |
| Put review findings on a PR as a pending review | `sw-post-findings` | "Post these findings on PR 61 so I can check them first" |

## Review

| You want to | Skill | Try |
| ----------- | ----- | --- |
| Review a plugin or app diff with rule IDs and severities | `sw-extension-review` | "Review my plugin PR" |
| Find what reviewers keep flagging in Shopware code | `sw-review-learnings` | "What would a reviewer flag here?" |
| Answer review comments on a shopware/shopware PR | `sw-pr-respond` | "Help me reply to these review comments" |

## Run, research and answer

| You want to | Skill | Try |
| ----------- | ----- | --- |
| Run tests, linters and the dev environment in the right place (DDEV, Docker, Vagrant, native, Podman) | `sw-local-dev` | "Run phpunit for this test in my DDEV project" |
| Research instead of guessing, and escalate when stuck | `sw-research-and-escalation` | "Does this service exist in 6.6?" |
| Write short, plain answers and support replies | `sw-assistant-style` | "Draft a reply to this customer ticket" |
| Create, find and clean up git worktrees in one place, with your own root and layout | `sw-worktrees` | "Check out PR 13742 in a worktree for review" |

## About the library

| You want to | Skill | Try |
| ----------- | ----- | --- |
| Find the skills a change or plan needs | `sw-skill-router` | `/sw-skill-router` |
| See this overview | `sw-help` | `/sw-help` |

## Install more

All skills come from one repository. Install one by name, or a set from the
use-case pages in the repository's `use-cases/` folder:

```bash
npx skills add BrocksiNet/ai-skills-shopware --skill sw-skill-router --skill sw-help
```

In a shopware/shopware checkout that has its own `.agents/skills`, the core
skills lead for platform work and these skills are an overlay.

For Storefront and Administration work, also install the default frontend
companion, Google Chrome's `modern-web-guidance`, for generic CSS, HTML, JS,
Core Web Vitals and a11y. Shopware components (Bootstrap, Meteor `mt-*`) win
when both apply:

```bash
npx skills add GoogleChrome/modern-web-guidance --skill modern-web-guidance
```
