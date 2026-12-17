// Stored Administration public API reports in the review collector (plan
// 2026-12-admin-public-api, phase 3). `fixtures/public-api/` holds the
// pointer and the report of shopware/shopware#23894, recorded 2026-12-17
// with the cut-out `code` of each finding removed: one unannounced Break
// (a new required parameter), one Addition, one Private change.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, test } from 'node:test';
import { collect, summary } from '../src/collect-run.ts';
import type { GitHubGraphql } from '../src/github.ts';
import { mapSignals } from '../src/map-signal.ts';
import { ADMIN_ROOT, breakSignals, type FetchJson, readyPointer, reportSignals } from '../src/public-api-reports.ts';
import { readStore } from '../src/review-store.ts';
import { CORE, INDEX, page, ROOT, tmp } from './review-fixture.ts';

const fixture = (name: string): unknown =>
  JSON.parse(readFileSync(join(import.meta.dirname, 'fixtures/public-api', name), 'utf8'));
const POINTER = fixture('pull-23894.json');
const REPORT = fixture('report-23894.json');
const WORKER = CORE.public_api_reports ?? assert.fail('core-reviews names no public_api_reports');
const PR = { number: 23894, title: 'fix(administration): preview credit notes', merged_at: '2026-12-10T09:00:00Z' };
const pointer = readyPointer(POINTER) ?? assert.fail('recorded pointer is not ready');

/** Answers the recorded pointer and report; `{ state: 'none' }` for any other PR. */
const recorded: FetchJson = (url) => {
  if (url === `${WORKER}/api/pulls/23894`) return Promise.resolve(POINTER);
  if (url === `${WORKER}/api/reports/${pointer.base}..${pointer.head}`) return Promise.resolve(REPORT);
  if (url.includes('/api/pulls/')) return Promise.resolve({ state: 'none' });
  return Promise.resolve(null);
};

/** PR 1's pointer fails; the rest answer as recorded. */
const flaky: FetchJson = (url) =>
  url.endsWith('/api/pulls/1') ? Promise.reject(new Error('HTTP 503')) : recorded(url);
/** One merged PR, #23894, without review comments. */
const merged: GitHubGraphql = () =>
  Promise.resolve(page([{ number: PR.number, title: PR.title, mergedAt: PR.merged_at, author: { login: 'a' } }]));

describe('breakSignals on #23894', () => {
  const signals = breakSignals(CORE, PR, 'https://example.test', REPORT);
  const signal = signals[0] ?? assert.fail('no Break signal');
  test('keeps the Break only', () => {
    assert.equal(signals.length, 1, 'Addition and Private are no signals');
    assert.equal(signal.kind, 'api-break');
    assert.equal(
      signal.id,
      'shopware/shopware#23894/api-break/param_now_required/component:sw-order-document-card/method:previewDocumentV2/param:referencedDocumentId',
    );
    assert.equal(signal.path, `${ADMIN_ROOT}src/module/sw-order/component/sw-order-document-card/index.js`);
    assert.match(signal.text, /^param_now_required .* Fix: pattern "New required parameter"/u);
    assert.equal(signal.date, PR.merged_at, 'files under the month of merge');
  });
  test('maps to the reference that owns ADM-039 and ADM-049', () => {
    const [mapped] = mapSignals([signal], INDEX);
    const admin = mapped?.map.find((m) => m.reference === 'references/extension-api.md');
    assert.ok(admin, 'the plugin example and the @bc-change marker hit the extension-api route');
    assert.ok(admin.rules.includes('ADM-039') && admin.rules.includes('ADM-049'));
  });
});

describe('readyPointer', () => {
  test('only a ready pointer with two commit hashes counts', () => {
    assert.deepEqual(readyPointer(POINTER), pointer);
    assert.equal(readyPointer({ state: 'none' }), undefined);
    assert.equal(readyPointer({ ...pointer, state: 'building' }), undefined);
    assert.equal(readyPointer({ state: 'ready', base: '../x', head: pointer.head }), undefined);
  });
});

describe('reportSignals', () => {
  test('skips PRs without a report and keeps going past an unreadable one', async () => {
    const got = await reportSignals(flaky, CORE, [{ ...PR, number: 1 }, PR, { ...PR, number: 2 }]);
    assert.equal(got.reports, 1);
    assert.equal(got.signals.length, 1);
    assert.deepEqual(got.errors, ['#1: HTTP 503']);
  });
  test('a source without public_api_reports reads nothing', async () => {
    const { id, repo, base } = CORE;
    const got = await reportSignals(() => assert.fail('no request'), { id, repo, base, private: false }, [PR]);
    assert.deepEqual(got, { signals: [], reports: 0, errors: [] });
  });
});

describe('collect with reports', () => {
  test('stores the Break next to the review comments and says so', async () => {
    const dir = tmp();
    const r = await collect({
      root: ROOT,
      gql: merged,
      dir,
      sources: ['core-reviews'],
      since: '2026-12-10',
      until: '2026-12-10',
      now: '2026-12-17T06:00:00Z',
      reports: recorded,
    });
    assert.deepEqual(r.runs[0]?.api, { reports: 1, breaks: 1, errors: [] });
    assert.deepEqual(
      readStore(dir, 'core-reviews').map((s) => s.kind),
      ['api-break'],
    );
    assert.match(summary(r), /core-reviews: 1 public API report\(s\), 1 break\(s\)\n/u);
  });
  test('without a reader, no report is fetched', async () => {
    const r = await collect({
      root: ROOT,
      gql: merged,
      dir: tmp(),
      sources: ['core-reviews'],
      since: '2026-12-10',
      until: '2026-12-10',
      now: '2026-12-17T06:00:00Z',
    });
    assert.equal(r.runs[0]?.api, undefined);
    assert.doesNotMatch(summary(r), /public API/u);
  });
});
