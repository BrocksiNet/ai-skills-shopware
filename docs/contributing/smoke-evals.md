# Local smoke evals

Run behavioral eval tasks **with skills ON vs OFF** and compare whether the
linked skills change the outcome. Uses the deterministic task graders (no
LLM-as-judge).

## Quick start

```bash
cd /path/to/ai-skills-shopware

cp evals/smoke/smoke.env.example evals/smoke/smoke.env   # optional tweaks

chmod +x evals/smoke/smoke.sh evals/smoke/lib/*.sh evals/test-graders.sh

# No model calls — check graders + agent availability
./evals/smoke/smoke.sh agents
./evals/smoke/smoke.sh graders

# Single run (costs API tokens)
./evals/smoke/smoke.sh run --agent claude --task no-empty-explicit --mode on
./evals/smoke/smoke.sh ab   --agent claude --task no-empty-explicit

# Default suite: A/B for each task × each available agent
./evals/smoke/smoke.sh suite
./evals/smoke/smoke.sh suite --agent claude --task backed-enum-over-constants
```

## Agents

| Agent | CLI | Auth |
| ----- | --- | ---- |
| `claude` | `claude` (Claude Code) | `ANTHROPIC_API_KEY` or `claude auth login` |
| `codex` | `codex` | `OPENAI_API_KEY` or `codex login` |
| `cursor` | `agent` (or `cursor-agent`) | Local: `agent login` (browser). CI: CLI-capable user/service key as `CURSOR_API_KEY`. Admin `crsr_` keys are ignored. |

Override commands in `evals/smoke/smoke.env`:

```bash
SMOKE_CLAUDE_CMD='claude -p --dangerously-skip-permissions --output-format text'
SMOKE_CODEX_CMD='codex exec --dangerously-bypass-approvals-and-sandbox -s workspace-write'
SMOKE_CURSOR_CMD='cursor-agent -p --force --output-format text'
```

## Skills ON vs OFF

For each task, the runner creates a temp workdir, copies the fixture, then:

- **ON** — symlinks `SMOKE_SKILLS` into `.agents/skills/` and `.claude/skills/`
  inside the workdir.
- **OFF** — removes those directories so the agent sees no project skills.

The smoke harness does not confine the agent: the default commands skip
permissions, the skills are symlinks (so `find` and `grep -r` do not see
`references/`), and nothing keeps a run out of the home folder, where a
skill-off run can find these skills or a task's golden answer. Use it to try
a task quickly. For numbers that decide whether a skill stays, use
`scripts/eval-local.sh` with Claude Code: its runner copies the skills as real
files and keeps each session inside its workdir
([how](../../evals/README.md#layer-3--ab-ablation-runner)).

Default skills: `sw-php-foundation`, `sw-testing`, `sw-review-learnings`.

Some tasks load extra skills via `evals/tasks/<task>/skills`:

| Task | Extra skills beyond default |
| ---- | --------------------------- |
| `cache-tag-no-deprecated-event` | `sw-plugin-development` |
| `interface-di-repository` | `sw-core-development` |
| `phpstan-baseline-guardrail` | `sw-core-development` |
| `core-http-client-behind-flag` | `sw-core-development` |

Tasks without a `skills` file use the default `SMOKE_SKILLS` only.

## Default smoke tasks

| Task | Skill under test |
| ---- | ---------------- |
| `no-empty-explicit` | `PHP-001` — core feature without `empty()` |
| `backed-enum-over-constants` | `PHP-002` — core states as a backed enum |
| `unit-test-passes` | `sw-testing` — unit test shape |
| `clock-interface-injection` | `sw-php-foundation` — PSR-20 clock, no `time()` |
| `unit-test-exception-object` | `sw-testing` — `expectExceptionObject`, no message matcher |
| `interface-di-repository` | `sw-php-foundation` + core — inject the existing logger interface and keep the supported concrete DAL repository |
| `cache-tag-no-deprecated-event` | plugin dev — `CacheTagCollector`, not `*CacheTagsEvent` |
| `phpstan-baseline-guardrail` | core dev — level + baseline regenerated together |
| `core-http-client-behind-flag` | core dev — stage a changed HTTP exception contract behind the registered major flag; keep legacy behavior |

The PHP service tasks `interface-di-repository`, `clock-interface-injection`
and `core-http-client-behind-flag` were repaired on November 20, 2026. They now
parse the subject PHP file and evaluate its contract with fixture doubles:
logger/repository usage, expiry boundaries, and HTTP flag selection, bodies
and errors. The repository task uses the real PSR logger interface and retains
Shopware's concrete DAL repository. Almost-pass negative fixtures and AST
regressions reject comment-only tokens, unused dependencies and leftover files.
Earlier task scores are not comparable to these repaired contracts.
This is a bounded AST evaluator, not a PHP or Shopware runtime; unsupported
rewrites exit 2 as ungradable infrastructure rather than a model failure.

Other eval tasks (not in default suite): `no-contradiction-full-profile`.

## CI

CI does not run the smoke harness. Model evals in CI use `evals/runner/ab.sh`
through [`evals.yml`](../../.github/workflows/evals.yml), with OpenCode and a free
model by default (no key). See
[`evals/README.md`](../../evals/README.md#model-evals-in-ci-evalsyml).

To run the smoke harness in your own CI, set provider keys and `SMOKE_CI=1`.
Agents without auth are skipped; the job fails if **zero** agents run.

```yaml
env:
  ANTHROPIC_API_KEY: ${{ secrets.ANTHROPIC_API_KEY }}
  OPENAI_API_KEY: ${{ secrets.OPENAI_API_KEY }}
  SMOKE_CI: "1"
run: bash evals/smoke/smoke.sh suite --agent claude
```

## Debug

```bash
SMOKE_KEEP_WORKDIR=1 ./evals/smoke/smoke.sh run --agent claude --task no-empty-explicit --mode on
# inspect printed workdir path + .transcript.txt
```

If Claude prints a model-unavailable error, retry later or set a working model in Claude Code settings.

## Relation to `evals/runner/`

- `evals/runner/ab.sh` — the CI path, and the one `scripts/eval-local.sh`
  runs. Ships OpenCode adapters (free models, no key) and Claude Code
  adapters, plus `skills-profile.sh`, which copies the skills into the workdir. It writes JSONL
  results and feeds `scripts/eval-gate.sh`. Other agents plug in through
  `SKILLS_AGENT_CMD` and `SKILLS_PROFILE_CMD`.
- `evals/smoke/smoke.sh` — batteries-included wrappers for Claude/Codex/Cursor,
  skill symlinks, and A/B reporting.

Harbor (`evals/harbor/`) remains the containerized path for large parallel runs.
