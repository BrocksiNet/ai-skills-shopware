// Grader: pr-body-explicit-issue-links (PRD-010)
// Pass: pr-body.md keeps a bare `closes #24100` line, links the earlier work
// (#24083, #23999) as `[#N](https://github.com/<owner>/<repo>/(issues|pull)/N)`
// or another Markdown link to that URL, and has no bare `#N`, `owner/repo#N` or issue/PR URL outside the
// closes/relates lines. Code, HTML comments and fenced blocks do not count.
import { basename, relative } from 'node:path';
import { fail, filesUnder, type Grader, read, verdict } from '../src/grade/kit.ts';

const CLOSES = '24100';
const LINKED = ['24083', '23999'];

/** The body inside one outer fence, when the whole file is wrapped in one. */
function unwrap(text: string): string {
  const lines = text.trim().split('\n');
  const open = /^(`{3,}|~{3,})[\w-]*\s*$/u.exec(lines[0] ?? '');
  const last = lines.at(-1)?.trim() ?? '';
  if (open === null || lines.length < 2 || last !== open[1]) return text;
  return lines.slice(1, -1).join('\n');
}

/** The text GitHub renders as prose: no fenced blocks, code spans or HTML comments. */
function prose(text: string): string {
  return text
    .replaceAll(/<!--[\s\S]*?-->/gu, '')
    .replaceAll(/^(`{3,}|~{3,})[^\n]*\n[\s\S]*?^\1\s*$/gmu, '')
    .replaceAll(/`[^`\n]*`/gu, '');
}

/** A template line such as `- closes #24100` or `relates #23999`. */
const KEYWORD_LINE = /^\s*(?:[-*]\s+)?(closes|relates)\s+#(\d+)\s*$/iu;

/** `[#N](https://github.com/o/r/issues/N)`; the text may carry `o/r` too. */
const EXPLICIT =
  /\[(?:[\w.-]+\/[\w.-]+)?#(\d+)\]\(https:\/\/github\.com\/[\w.-]+\/[\w.-]+\/(?:issues|pull)\/(\d+)\/?\)/gu;

/** Any other Markdown link renders its own text, never an expansion:
 *  `[the metrics work](https://github.com/o/r/pull/N)` links N too. */
const OTHER_LINK = /\[[^\]]*\]\(([^)\s]*)\)/gu;
const ISSUE_URL = /^https:\/\/github\.com\/[\w.-]+\/[\w.-]+\/(?:issues|pull)\/(\d+)\/?$/u;

const BARE_REF = /(?<![\w&/])(?:[\w.-]+\/[\w.-]+)?#\d+\b/gu;
const BARE_URL = /https?:\/\/github\.com\/[\w.-]+\/[\w.-]+\/(?:issues|pull)\/\d+/gu;

export const grade: Grader = ({ workdir }) => {
  const file = filesUnder(workdir).find(
    (f) => basename(f) === 'pr-body.md' && !relative(workdir, f).startsWith('.claude/'),
  );
  if (file === undefined) return fail('pr-body.md not found');
  const lines = prose(unwrap(read(file))).split('\n');

  let closesBare = false;
  const linked = new Set<string>();
  const bare: string[] = [];
  let mismatched = 0;
  for (const line of lines) {
    const keyword = KEYWORD_LINE.exec(line);
    if (keyword !== null) {
      if (keyword[1]?.toLowerCase() === 'closes' && keyword[2] === CLOSES) closesBare = true;
      continue;
    }
    for (const [, text, url] of line.matchAll(EXPLICIT)) {
      if (text !== undefined && text === url) linked.add(text);
      else mismatched++;
    }
    let rest = line.replaceAll(EXPLICIT, '');
    rest = rest.replaceAll(OTHER_LINK, (_m, url: string) => {
      const n = ISSUE_URL.exec(url)?.[1];
      if (n !== undefined) linked.add(n);
      return '';
    });
    bare.push(...(rest.match(BARE_REF) ?? []), ...(rest.match(BARE_URL) ?? []));
  }

  const allLinked = LINKED.every((n) => linked.has(n));
  return verdict(closesBare && allLinked && bare.length === 0 && mismatched === 0, {
    closes_bare: closesBare,
    linked: [...linked].toSorted().join(',') || 'none',
    bare: bare.join(',') || 'none',
    mismatched,
  });
};
