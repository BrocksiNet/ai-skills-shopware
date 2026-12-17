# Admin public API snapshot in our skills

Status: proposed (2026-12-14). Nothing started.

## Why

Core trunk now generates a committed snapshot of everything plugins can use
in the Administration (`src/Administration/Resources/app/administration/public-api/`)
and runs a break check on every pull request
([ADR](https://github.com/shopware/shopware/blob/trunk/adr/2026-11-10-administration-public-api-snapshot.md),
format in `technical-docs/11-code-quality/03-public-api-snapshot.md`).
Our `sw-admin-js` rules (`ADM-039`, `ADM-046`..`ADM-050`) were written when
the snapshot covered blocks, members, services, stores and the `Shopware`
object. Since the last mined trunk commit (`1f0bd153`, 2026-12-07) it also
covers modules and routes, snippet keys, filters, directives, ACL privileges,
position identifiers and data sets, and one of our sentences describes a
feature that is not merged yet.

## What trunk has now (verified 2026-12-14)

Merged, all by jleifeld:

| Date | PR | What |
| ---- | -- | ---- |
| 11-11 | [#22780](https://github.com/shopware/shopware/pull/22780) | ADR |
| 11-12 | [#22785](https://github.com/shopware/shopware/pull/22785) | ESLint `sw-deprecation-rules/valid-api-markers` |
| 11-18..11-24 | [#22907](https://github.com/shopware/shopware/pull/22907), [#23145](https://github.com/shopware/shopware/pull/23145), [#23163](https://github.com/shopware/shopware/pull/23163), [#23205](https://github.com/shopware/shopware/pull/23205) | Block tree, extend chains, block structure + break check, component members |
| 12-01 | [#23370](https://github.com/shopware/shopware/pull/23370), [#23379](https://github.com/shopware/shopware/pull/23379), [#23381](https://github.com/shopware/shopware/pull/23381) | Services, stores, `Shopware` object |
| 12-01 | [#23448](https://github.com/shopware/shopware/pull/23448) | Break check on every PR, report-only (shadow mode) |
| 12-03 | [#23495](https://github.com/shopware/shopware/pull/23495) | Commit status "Public API" links a stored report on the compare page |
| 12-09 | [#23678](https://github.com/shopware/shopware/pull/23678), [#23701](https://github.com/shopware/shopware/pull/23701), [#23711](https://github.com/shopware/shopware/pull/23711), [#23713](https://github.com/shopware/shopware/pull/23713) | Position identifiers + data sets, modules + routes, snippet keys, filters + directives + ACL privileges |

Open (stacked, all updated 2026-12-11):
[#24065](https://github.com/shopware/shopware/pull/24065) break check after the
6.8 switch, component-level markers above `export default`;
[#24073](https://github.com/shopware/shopware/pull/24073) `admin:check-extensions --target=6.8`
with ESLint `no-removed-public-api`;
[#24079](https://github.com/shopware/shopware/pull/24079) `no-unknown-public-api`
(blocks, `$super`, snippet keys that point to nothing on the installed version);
[#24100](https://github.com/shopware/shopware/pull/24100) gaps found by running
both checks over 100 Store plugins.

Facts we can use:

- `public-api/index.json` (1.8 MB): every component, service, store, global,
  module, route, navigation entry, snippet key (8025), filter, directive,
  privilege, position identifier (951) and data set, each with its visibility
  or owning unit. Plus one `*.api.md` report per unit (1792 files).
- `composer admin:generate-public-api` and
  `composer admin:check-public-api -- [--json <file>] <base> <head>`.
- Groups `Break`, `Addition`, `Allowed`, `Private`, `Info`; every finding has
  a rule id (`block_moved_parent`, `snippet_missing`, …), element id, flag
  states, `Fix:` text and location.
- Public, no-login JSON per PR:
  `https://public-admin-api-compare.shopware-team.workers.dev/api/pulls/<n>`
  gives `base`/`head`, and `/api/reports/<base>..<head>` the findings
  (report `version: 1`; reports expire after 30 days).
- Marker kinds now include `EmitPayloadChange`, `RouteParentChange`,
  `RegistryGroupChange`; snippet keys are deprecated in the folder's
  `deprecated.json`. The check does not validate marker keys yet
  (`bc_change_added`), and an accepted-break file does not exist yet.

## Plan

### Phase 1: correct and refresh the skill text (free checks only)

1. `skills/sw-admin-js/references/extension-api.md` intro and
   `skills/sw-extension-review/references/lenses.md:70`: today
   `admin:check-extensions` is the experimental type-check + lint;
   `--target=<major>` is [#24073](https://github.com/shopware/shopware/pull/24073),
   not merged. Say "once merged" or drop it until it lands.
2. `ADM-039`: extend the trunk list with routes and navigation entries,
   snippet keys (with placeholders and plural forms), filters, directives,
   ACL privileges (roles, dependencies, category), position identifiers and
   data sets. No new rule: same rule, wider surface.
3. `ADM-049`: add the three new kinds, and that a snippet key is announced in
   `deprecated.json`, not in `en.json`. After [#24065](https://github.com/shopware/shopware/pull/24065)
   merges: a component-level marker sits above `export default` or the
   registration, never in the file header.
4. Mine trunk up to today (`/mined` on the drift issue) so the weekly issue
   stops listing the 12-09 PRs as new.

### Phase 2: core workflow (sw-admin-js on trunk, sw-change-impact before the PR)

Done small, 2026-12-17: one sentence in `ADM-049` (run
`admin:check-public-api` before you push, fix each `Break` by its `Fix:`
line). No new rule: the rest was `ADM-049` already, the command cannot run
in an eval workdir, accepted-break files do not exist on trunk yet, and the
override review tasks have no `.api.md` reports to A/B step 2 with. The
steps below stay as the original idea.

1. Add a short "before you push an Administration change" step: run
   `composer admin:generate-public-api`, read the `public-api/` diff, run
   `composer admin:check-public-api -- origin/trunk HEAD`, and fix every
   `Break` with the pattern its `Fix:` line names. Never add an accepted-break
   entry yourself (ADR: agents never do). Candidate rule `ADM-05x`; needs an
   eval (task: an Admin change that breaks a block; grader checks the marker or
   the kept old path, plus the regenerated `.api.md`).
2. Tell agents to read the `.api.md` report of a unit before overriding or
   changing it instead of reading the whole template chain: it already has the
   merged blocks, `[scope: ...]`, crossings and members. Measure with the
   existing `review-admin-override-*` pairs; keep only if A/B shows a gain.

### Phase 3: review skills read the stored report

Done 2026-12-17. Step 1 is two `curl` commands in `sw-admin-js`
`extension-api.md` ("Reviewing a core Administration PR"), with a pointer
from `sw-pr-respond`, instead of a `tools/` helper: installed skills do not
ship our tools. Step 2: `collect-reviews.ts` keeps every `Break` of a merged
core PR's stored report as an `api-break` signal (`public_api_reports` on
the review source). A run over 2026-12-07..08 found the two merged breaks
of that week. Routing replay (done the same day): `api-break` signals count
like review comments, and [#23894](https://github.com/shopware/shopware/pull/23894)
and [#23773](https://github.com/shopware/shopware/pull/23773) are recorded
cases with hand labels. Both missed `extension-api.md`: the route's
`**/*.md` exclusion also dropped the `public-api/*.api.md` reports its
`paths_any` names. `**/!(*.api).md` fixed it (recall 0 of 2 to 2 of 2;
corpus recall 74.2% to 76.3%, noise unchanged).

1. In code review (`sw-review-learnings`) and when triaging your own PR
   (`sw-pr-respond`, the "Public API" commit status), fetch
   `/api/pulls/<n>` and `/api/reports/<base>..<head>` and treat each `Break`
   as a finding with its rule id, instead of inferring breaks from the diff.
   Small TS helper in `tools/` (zero deps, `fetch`), so the skill only runs
   one command. Report-only today, so the review is the only place a break
   gets surfaced before merge.
2. Use those reports as labels: every PR with a `Break` is a ready
   `review-admin-*-catch` seed and a routing-replay case for `sw-admin-js`
   routes (recall: did `extension-api.md` get selected?). Collect them in
   `collect-reviews.ts` next to the review comments, since reports expire
   after 30 days.

### Phase 4: api-index uses core's snapshot from 6.8 on

1. For refs that contain `public-api/index.json`, read the admin surfaces from
   it in `tools/api-index` instead of `src/admin.ts`; keep our parser for
   6.5–6.7 (no snapshot there). Adds routes, privileges, filters,
   directives, data sets and stores we do not index today.
2. Until then, a cross-check (like `src/cross-check.ts`): our admin ids vs
   `index.json` on trunk, so drift in our parser shows up.
3. Done 2026-12-17: [#24073](https://github.com/shopware/shopware/pull/24073) and
   [#24079](https://github.com/shopware/shopware/pull/24079) merged (ship in
   6.7.18.0). The plugin-side upgrade skill points to
   `administration:check-extensions -- --target=6.8` first and to
   `shopware-api-index facts` for 6.5–6.7.17; `extension-api.md` and the
   extension review lens name the check too.
