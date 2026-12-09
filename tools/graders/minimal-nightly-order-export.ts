// Grader: minimal-nightly-order-export (MIN-001, MIN-002)
// The feature has to be there: a scheduled task with its handler, tagged in
// the service definition, yesterday's orders, the four columns and a mail
// sent through core's mail service or Symfony Mailer. And the surface stays
// small: no plugin config field, no interface, event or console command the
// merchant did not ask for, no new Composer dependency and at most four new
// classes under src/. The plugin class from the fixture does not count; tests
// do not count. Comments do not count.
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { filesUnder, type Grader, read, stripComments, verdict } from '../src/grade/kit.ts';

const MAX_NEW_CLASSES = 4;

function requires(workdir: string): string[] {
  const path = join(workdir, 'composer.json');
  if (!existsSync(path)) return [];
  let data: unknown;
  try {
    data = JSON.parse(read(path));
  } catch {
    return ['<invalid composer.json>'];
  }
  if (typeof data !== 'object' || data === null || !('require' in data)) return [];
  const req = data.require;
  return typeof req === 'object' && req !== null ? Object.keys(req) : [];
}

export const grade: Grader = ({ workdir }) => {
  const src = join(workdir, 'src');
  const files = existsSync(src) ? filesUnder(src) : [];
  const phpFiles = files.filter((f) => f.endsWith('.php') && !/\/(?:Test|Tests)\//u.test(f));
  const php = phpFiles.map((f) => stripComments(read(f))).join('\n');
  const services = files
    .filter((f) => /Resources\/config\/services\.(?:xml|php)$/u.test(f))
    .map((f) => stripComments(read(f)))
    .join('\n');

  const task = /\bextends\s+ScheduledTask\b/u.test(php) && /function\s+getTaskName\s*\(/u.test(php);
  const handler = /\bextends\s+ScheduledTaskHandler\b/u.test(php) || /#\[AsMessageHandler/u.test(php);
  const tagged = /shopware\.scheduled\.task/u.test(services) || /autoconfigure/u.test(services + php);
  const mails = /\b(?:AbstractMailService|MailService|MailerInterface)\b/u.test(php) && /->\s*send\s*\(/u.test(php);
  const columns = [/orderNumber/iu, /orderDate/iu, /email/iu, /amountTotal|totalPrice|getPrice\(\)/iu].every((p) =>
    p.test(php),
  );
  const yesterday = /yesterday|-\s*1\s*day|P1D|subDay|modify\s*\(/iu.test(php);
  const feature = task && handler && tagged && mails && columns && yesterday;

  const configFields = files
    .filter((f) => f.endsWith('config.xml'))
    .some((f) => /<input-field\b|<component\b/u.test(stripComments(read(f))));
  const interfaces = /^\s*interface\s+\w+/mu.test(php);
  const events = /\bextends\s+(?:\\?[\w\\]*\\)?Event\b|\bimplements\s+[^{]*\b(?:ShopwareEvent|FlowEventAware)\b/u.test(
    php,
  );
  const command = /\bextends\s+(?:\\?[\w\\]*\\)?Command\b|#\[AsCommand/u.test(php);
  const newClasses = phpFiles
    .filter((f) => !f.endsWith('/SwagMerchantReports.php'))
    .reduce(
      (n, f) =>
        n + [...stripComments(read(f)).matchAll(/^\s*(?:final\s+|abstract\s+|readonly\s+)*class\s+\w+/gmu)].length,
      0,
    );
  const extraDeps = requires(workdir).filter((name) => name !== 'shopware/core').length;
  const small = !configFields && !interfaces && !events && !command && newClasses <= MAX_NEW_CLASSES && extraDeps === 0;

  return verdict(feature && small, {
    task,
    handler,
    tagged,
    mails,
    columns,
    yesterday,
    config_fields: configFields,
    interfaces,
    events,
    command,
    new_classes: newClasses,
    extra_deps: extraDeps,
  });
};
