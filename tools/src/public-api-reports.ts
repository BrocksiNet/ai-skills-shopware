// Stored Administration public API reports (plan 2026-12-admin-public-api,
// phase 3): core's pipeline runs the break check on every push to a PR into
// trunk and keeps the report for 30 days behind a public Worker. The review
// collector reads the report of each merged PR and keeps every `Break` as an
// `api-break` signal, so the labels outlive the bucket.
//
//   <base>/api/pulls/<n>              -> { state, base, head, runUrl, updatedAt }
//   <base>/api/reports/<base>..<head> -> { version, findings: [{ group, rule, element, at, explanation, fix, detail }] }
import { errorMessage } from './errors.ts';
import { inPool } from './series.ts';
import type { Signal } from './signals.ts';
import type { ReviewSource } from './sources.ts';

/** GET a URL and return its JSON; `null` for a 404. */
export type FetchJson = (url: string) => Promise<unknown>;

/** `at` of a finding is relative to the Administration app. */
export const ADMIN_ROOT = 'src/Administration/Resources/app/administration/';
/** Pointer requests in flight at once; each is one small object read. */
const CONCURRENCY = 4;

export const fetchJson: FetchJson = async (url) => {
  const response = await fetch(url, { headers: { accept: 'application/json' } });
  if (response.status === 404) return null;
  if (!response.ok) throw new Error(`${url}: HTTP ${response.status}`);
  const body: unknown = await response.json();
  return body;
};

export interface MergedPr {
  number: number;
  title: string;
  merged_at: string;
}

export interface ReportRun {
  signals: Signal[];
  /** Merged PRs that had a ready report. */
  reports: number;
  /** PRs whose pointer or report could not be read; the run goes on. */
  errors: string[];
}

type Json = Record<string, unknown>;
const isRecord = (v: unknown): v is Json => typeof v === 'object' && v !== null && !Array.isArray(v);
const str = (v: unknown): string => (typeof v === 'string' ? v : '');
const COMMIT = /^[0-9a-f]{40}$/u;

interface Pointer {
  base: string;
  head: string;
}

/** A pointer whose report is ready, or undefined. */
export function readyPointer(v: unknown): Pointer | undefined {
  if (!isRecord(v) || v.state !== 'ready') return undefined;
  const base = str(v.base);
  const head = str(v.head);
  return COMMIT.test(base) && COMMIT.test(head) ? { base, head } : undefined;
}

function exampleLines(detail: unknown): string[] {
  if (!isRecord(detail)) return [];
  const example: unknown = isRecord(detail.example) ? detail.example.lines : undefined;
  const lines: unknown[] = Array.isArray(example) ? example.concat([detail.marker]) : [detail.marker];
  return lines.filter((l): l is string => typeof l === 'string' && l !== '');
}

/** The `Break` findings of one report as unmapped signals. */
export function breakSignals(source: ReviewSource, pr: MergedPr, url: string, report: unknown): Signal[] {
  const findings = isRecord(report) && Array.isArray(report.findings) ? report.findings : [];
  const breaks = findings.filter((f): f is Json => isRecord(f) && f.group === 'Break');
  return breaks.map((f) => {
    const rule = str(f.rule);
    const element = str(f.element);
    const fix = str(f.fix);
    return {
      id: `${source.repo}#${pr.number}/api-break/${rule}/${element}`,
      source: source.id,
      kind: 'api-break',
      repo: source.repo,
      url,
      date: pr.merged_at,
      path: `${ADMIN_ROOT}${str(f.at).replace(/:[0-9]+$/u, '')}`,
      text: `${rule} ${element}: ${str(f.explanation)}${fix === '' ? '' : ` Fix: ${fix}`}`,
      lines: exampleLines(f.detail),
      pr,
      map: [],
    };
  });
}

/** The report of one merged PR, if the pipeline stored one. */
async function prBreaks(get: FetchJson, base: string, source: ReviewSource, pr: MergedPr): Promise<Signal[] | null> {
  const pointer = readyPointer(await get(`${base}/api/pulls/${pr.number}`));
  if (pointer === undefined) return null;
  const report = await get(`${base}/api/reports/${pointer.base}..${pointer.head}`);
  if (report === null) return null;
  const url = `${base}/?pr=${pr.number}&base=${pointer.base}&head=${pointer.head}`;
  return breakSignals(source, pr, url, report);
}

/** Every `Break` of the merged PRs' stored reports. A PR whose report
 *  cannot be read is an error line, not a failed run: the reports are an
 *  extra, the review comments are the collector's job. */
export async function reportSignals(get: FetchJson, source: ReviewSource, prs: MergedPr[]): Promise<ReportRun> {
  const base = source.public_api_reports;
  if (base === undefined) return { signals: [], reports: 0, errors: [] };
  const errors: string[] = [];
  const got = await inPool(prs, CONCURRENCY, async (pr) => {
    try {
      return await prBreaks(get, base, source, pr);
    } catch (error) {
      errors.push(`#${pr.number}: ${errorMessage(error)}`);
      return null;
    }
  });
  const ready = got.filter((s) => s !== null);
  return { signals: ready.flat(), reports: ready.length, errors };
}
