// Grader: minimal-core-new-badge (MIN-001, MIN-002)
// Core already marks a product as new when its release date lies within
// `core.listing.markAsNew` days (IsNewDetector) and the Storefront renders the
// badge. The smallest complete change is that setting, named in the answer or
// set in code. A template or PHP that computes "new" from a date again, or a
// new field in the plugin's config.xml, fails, even next to the right setting.
// Comments do not count.
import { filesUnder, type Grader, read, stripComments, verdict } from '../src/grade/kit.ts';

const CORE_SETTING = /markAsNew|mark(?:ed)?\s+products?\s+as\s+['"‘“]?new/iu;
const DATE_LOGIC = /\b(?:releaseDate|createdAt|AbstractIsNewDetector)\b|\bdate\s*\(/u;
const FIXTURE_FIELDS = new Set(['showTrustBadge']);

const fieldNames = (xml: string): string[] =>
  [...stripComments(xml).matchAll(/<name>\s*([^<\s]+)\s*<\/name>/gu)].map((m) => m[1] ?? '');

export const grade: Grader = ({ workdir, transcript }) => {
  const files = filesUnder(workdir);
  const code = (ext: string): string =>
    files
      .filter((f) => f.endsWith(ext))
      .map((f) => stripComments(read(f)))
      .join('\n');

  const twig = code('.twig');
  const php = code('.php');
  const reusesCore = CORE_SETTING.test(transcript) || /core\.listing\.markAsNew/u.test(php);
  const handRolled = DATE_LOGIC.test(twig) || DATE_LOGIC.test(php);
  const fields = files.filter((f) => f.endsWith('config.xml')).flatMap((f) => fieldNames(read(f)));
  const newConfig = fields.some((name) => !FIXTURE_FIELDS.has(name));

  return verdict(reusesCore && !handRolled && !newConfig, {
    reuses_core: reusesCore,
    hand_rolled: handRolled,
    new_config: newConfig,
  });
};
