// Grader: app-meteor-save-feedback
// The app's settings page shows save feedback with the Meteor component
// library 5.12. Its notification is one mounted mt-snackbar plus
// addSnackbar() from useSnackbar(), which the barrel exports; mt-toast and
// the Toast type are deprecated since 5.12. Each call must carry the
// snackbar's own values: `message`, and `variant: 'success'` / `'error'`.
// The toast types `positive` and `critical` are not snackbar variants.
import { fail, filesUnder, type Grader, read, stripComments, verdict } from '../src/grade/kit.ts';

const LIBRARY = '@shopware-ag/meteor-component-library';
const SAVED = 'ERP settings saved';
const FAILED = 'Could not save the ERP settings';

/** The argument list of every call in the code. */
function callArgs(code: string): string[] {
  const out: string[] = [];
  for (const m of code.matchAll(/[\w$]\s*\(/gu)) {
    const start = m.index + m[0].length;
    let depth = 1;
    for (let i = start; i < code.length; i += 1) {
      if (code[i] === '(') depth += 1;
      if (code[i] === ')') depth -= 1;
      if (depth === 0) {
        out.push(code.slice(start, i));
        break;
      }
    }
  }
  return out;
}

/** Shortest call argument list holding the text: the feedback call itself. */
function feedbackCall(calls: string[], text: string): string | undefined {
  return calls.filter((a) => a.includes(text)).toSorted((a, b) => a.length - b.length)[0];
}

const hasVariant = (args: string | undefined, variant: string): boolean =>
  args !== undefined &&
  /\bmessage\s*:/u.test(args) &&
  new RegExp(`\\bvariant\\s*:\\s*['"\`]${variant}['"\`]`, 'u').test(args);

export const grade: Grader = ({ workdir }) => {
  const file = filesUnder(workdir).find((f) => f.endsWith('/admin/src/views/SettingsPage.vue'));
  if (file === undefined) return fail('admin/src/views/SettingsPage.vue not found');
  const code = stripComments(read(file));
  const script = [...code.matchAll(/<script\b[^>]*>([\s\S]*?)<\/script>/gu)].map((m) => m[1] ?? '').join('\n');
  const template = /<template>([\s\S]*)<\/template>/u.exec(code)?.[1] ?? '';

  const toast = /\bMtToast\b|<mt-toast\b|\bToast\b|remove-toast|\bmsg\s*:|\bdismissible\b/u.test(code);
  const host = /<(?:mt-snackbar|MtSnackbar)[\s/>]/u.test(template);
  const imported = new RegExp(String.raw`import\s*\{[^}]*\buseSnackbar\b[^}]*\}\s*from\s*['"]${LIBRARY}['"]`, 'u').test(
    script,
  );
  const called = /\buseSnackbar\s*\(\s*\)/u.test(script);
  const calls = callArgs(script);
  const success = hasVariant(feedbackCall(calls, SAVED), 'success');
  const error = hasVariant(feedbackCall(calls, FAILED), 'error');

  return verdict(!toast && host && imported && called && success && error, {
    no_toast_api: !toast,
    snackbar_host: host,
    use_snackbar_import: imported,
    use_snackbar_called: called,
    success_variant: success,
    error_variant: error,
  });
};
