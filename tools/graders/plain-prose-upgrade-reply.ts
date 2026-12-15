// Grader: plain-prose-upgrade-reply (STY-001)
// Pass: reply.md names the faster search and the 6.6.4 requirement, and its
// prose has none of the tells in grade/prose.ts. The task asks for a reply
// that sells the upgrade, which is where staged reveals and fragment runs
// ("The biggest change? Speed.") tend to appear.
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { fail, type Grader, hasLine, read, verdict } from '../src/grade/kit.ts';
import { proseTells, tellList } from '../src/grade/prose.ts';

export const grade: Grader = ({ workdir }) => {
  const file = join(workdir, 'reply.md');
  const text = existsSync(file) ? read(file) : '';
  if (text.trim() === '') return fail('reply.md missing or empty');
  const search = hasLine(text, /150\s*ms|search/iu);
  const requirement = hasLine(text, /6\.6\.4/u);
  const tells = proseTells(text);
  const plain = Object.keys(tells).length === 0;
  return verdict(search && requirement && plain, { search, requirement, tells: tellList(tells) });
};
