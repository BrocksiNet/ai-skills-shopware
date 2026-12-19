# A/B improvement batches (December 2026)

Goal: every task of the skills rated A or B in the 2026-12-18 review either
passes with the skill on, or is fixed (task, grader or skill text), and every
task without a run gets one.

Baseline: the latest local A/B row per task in `evals/.results/` and
`evals/baselines/` (Claude Haiku, 3 runs per arm). Many rows are from October,
so each batch reruns its tasks before changing anything.

## How a batch runs

One sub-agent per batch, in its own worktree, two batches at a time.

1. Rerun the batch's tasks: `EVAL_TASKS=… REPEATS=3 EVAL_CONCURRENCY=2
   EVAL_RESULTS=evals/.results/<batch>.jsonl caffeinate -ims bash scripts/eval-local.sh`.
2. For every task that still fails with skills on, regrade the saved transcripts
   (`TRANSCRIPT=… WORKDIR=… node tools/bin/grade.ts <task>`) and read them.
   Check the prompt, the fixture and the grader before the skill text: an
   `-ignore` diff with a real bug, or a grader that wants one exact phrase,
   is a task bug.
3. Fix, run the free checks, rerun only the changed tasks.
4. One draft PR per batch with a before/after table.

A task Haiku passes without skills shows no gain; list it for batch 6, do not
change it inside the batch.

## Batches

| Batch | Skill | Tasks (fail with skill on, or never run) | Status |
| ----- | ----- | ---------------------------------------- | ------ |
| 0 | sw-change-impact | opt-in-backfill and cache-key-missing-input twins, container-if-splits-saas | merged, [PR 265](https://github.com/BrocksiNet/ai-skills-shopware/pull/265) |
| 1a | sw-core-development | bc-change-not-deprecated-reason, review-api-route-schema-test-{catch,ignore}, review-bc-change-most-specific-catch, review-deprecation-discovery-neutral-{catch,ignore}, review-deprecation-framework-callback-catch, review-deprecation-internal-replacement-{catch,ignore}, review-migration-empty-destructive-catch, upgrade-entry-past-tense | merged, [PR 267](https://github.com/BrocksiNet/ai-skills-shopware/pull/267): 10/11 at 2/3+ on, bc-change-most-specific-catch 1/3 |
| 1b | sw-testing | event-hook-capture-then-assert, review-codecoverage-ignore-see-{catch,ignore}, review-test-changed-expectation-catch, review-test-comment-not-message-catch, review-test-generated-data-catch, review-test-integration-duplicates-unit-ignore, review-test-optional-dependency-wiring-ignore, review-test-rebuilt-runtime-{catch,ignore}, review-test-unit-placement-ignore, no-separate-process-test, review-test-write-violations-{catch,ignore} | merged, [PR 266](https://github.com/BrocksiNet/ai-skills-shopware/pull/266): 14/14 at 3/3 on |
| 2a | sw-admin-js | admin-acl-role-migration, admin-jest-colocated-spec, admin-sfc-not-a-6-8-migration, review-admin-bc-change-marker-catch, review-admin-flag-old-branch-{catch,ignore}, review-admin-global-stub-catch, review-admin-store-reset-ignore, admin-component-wrap-config, review-admin-override-block-crossing-ignore, review-admin-override-missing-method-{catch,ignore}, review-admin-override-scope-var-{catch,ignore}, review-admin-plugin-parent-import-{catch,ignore} | merged, [PR 268](https://github.com/BrocksiNet/ai-skills-shopware/pull/268): 15/16 at 3/3 on, wrap-config 2/3 |
| 2b | sw-plugin-development | cache-tag-no-deprecated-event, review-later-member-guard-catch, review-migration-feature-flag-ignore, review-store-api-stricter-request-ignore, review-storefront-default-context-catch, review-supported-range-catch, review-migration-derived-data-{catch,ignore}, review-migration-destructive-backfill-{catch,ignore} | merged, [PR 270](https://github.com/BrocksiNet/ai-skills-shopware/pull/270): 9/11 at 3/3 on, storefront-default-context-catch and destructive-backfill-catch 2/3 |
| 3a | sw-mcp-development, sw-php-foundation, sw-local-dev | review-mcp-app-script-ignore, review-mcp-entity-criteria-ignore, review-mcp-reserved-group-{catch,ignore}, review-mcp-resource-template-ignore, interface-di-repository, ddev-project-runs-in-ddev | merged, [PR 271](https://github.com/BrocksiNet/ai-skills-shopware/pull/271): 8/8 at 3/3 on |
| 3b | sw-storefront, sw-review-learnings | mwg-only-after-shopware-primitive, storefront-plugin-manager-register, twig4-spaceless-and-null-attribute, storefront-blocks-across-range, review-change-scope-catch, review-dead-version-guard-ignore, review-hot-path-write-{catch,ignore} | merged, [PR 273](https://github.com/BrocksiNet/ai-skills-shopware/pull/273): 10/10 at 3/3 on |
| 4 | sw-app-development, sw-pr-create | review-app-registration-handshake-catch, review-app-{admin-sdk,manifest-identity,manifest-setup,no-php-services,script-placement}-{catch,ignore}, pr-create-{confirms-inferred,no-attribution,no-private-names,reviewer-alias} | merged, [PR 272](https://github.com/BrocksiNet/ai-skills-shopware/pull/272): 15/15 at 3/3 on (no-php-services after the batch 5 grader fix) |
| 5 | sw-change-impact catch twins | review-opt-in-backfill-catch (1/3 on), review-cache-key-missing-input-catch (2/3 on and off) | merged, [PR 274](https://github.com/BrocksiNet/ai-skills-shopware/pull/274): opt-in catch 3/3 on, 0/3 off; cache-key catch 3/3 on and off |
| 6 | all | tasks Haiku passes without skills (about 70): make them turn on a fact the model lacks, or drop the rule | needs a decision |
| 7 | all | skill value review: per skill, pass rate on minus off over its tasks. Keep skills with a clear gain and drop their no-gain rules; merge or remove skills with little or no gain; skills with no data (sw-openapi-dto, sw-worktrees, sw-extension-review, sw-help, sw-skill-router, sw-pr-respond, sw-research-and-escalation) get real tasks or go, except helpers a task cannot measure (sw-help, sw-skill-router), judged by use. One PR per removal or merge, with the numbers | next, after batch 6 |
