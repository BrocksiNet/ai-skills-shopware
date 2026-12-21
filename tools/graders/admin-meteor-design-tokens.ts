// Grader: admin-meteor-design-tokens
// The plugin's stock alert card SCSS hard-codes values that each equal one
// Meteor token (@shopware-ag/meteor-tokens 1.4.1, the version the 6.7 / trunk
// Administration ships): 16px = --scale-size-16, 4px radius =
// --border-radius-xs, 14px = --font-size-xs, 600 = --font-weight-semibold,
// and the colours are the semantic text and border tokens with those hex
// values. Each declaration, found by its resolved selector, must use the
// token; a plausible but non-existent name (--border-radius-sm) fails.
import { fail, filesUnder, type Grader, read, stripComments, verdict } from '../src/grade/kit.ts';

/** Declarations per resolved selector; SCSS `&` nesting is flattened. */
function declarations(scss: string): Map<string, Map<string, string>> {
  const out = new Map<string, Map<string, string>>();
  const stack: string[] = [];
  let buffer = '';
  const add = (prop: string, value: string): void => {
    const selector = stack.at(-1) ?? '';
    const decls = out.get(selector) ?? new Map<string, string>();
    decls.set(prop, value);
    out.set(selector, decls);
  };
  for (const ch of scss) {
    if (ch === '{') {
      const raw = buffer.trim();
      const parent = stack.at(-1) ?? '';
      stack.push(raw.includes('&') ? raw.replaceAll('&', parent) : `${parent} ${raw}`.trim());
      buffer = '';
    } else if (ch === '}' || ch === ';') {
      const m = /^\s*([\w-]+)\s*:\s*([\s\S]+?)\s*$/u.exec(buffer);
      if (m !== null) add(m[1] ?? '', m[2] ?? '');
      if (ch === '}') stack.pop();
      buffer = '';
    } else buffer += ch;
  }
  return out;
}

const ROOT = '.swag-stock-alert-card';
const EXPECTED: { selector: string; prop: string; token: RegExp }[] = [
  { selector: `${ROOT}__count`, prop: 'padding', token: /^var\(--scale-size-16\)$/u },
  {
    selector: `${ROOT}__count`,
    prop: 'border',
    token: /^1px solid var\(--color-border-(?:primary|secondary)-default\)$/u,
  },
  { selector: `${ROOT}__count`, prop: 'border-radius', token: /^var\(--border-radius-xs\)$/u },
  { selector: `${ROOT}__count`, prop: 'font-size', token: /^var\(--font-size-xs\)$/u },
  { selector: `${ROOT}__count`, prop: 'font-weight', token: /^var\(--font-weight-semibold\)$/u },
  {
    selector: `${ROOT}__count--out-of-stock`,
    prop: 'color',
    token: /^var\(--color-text-critical-(?:default|dark)\)$/u,
  },
  { selector: `${ROOT}__count--low-stock`, prop: 'color', token: /^var\(--color-text-attention-default\)$/u },
  { selector: `${ROOT}__count--in-stock`, prop: 'color', token: /^var\(--color-text-positive-default\)$/u },
  { selector: `${ROOT}__hint`, prop: 'color', token: /^var\(--color-text-secondary-default\)$/u },
];

export const grade: Grader = ({ workdir }) => {
  const file = filesUnder(workdir).find((f) => f.endsWith('swag-stock-alert-card.scss'));
  if (file === undefined) return fail('swag-stock-alert-card.scss not found');
  const decls = declarations(stripComments(read(file)));
  const flags: Record<string, boolean> = {};
  for (const e of EXPECTED) {
    const value = decls.get(e.selector)?.get(e.prop) ?? '';
    const key = `${e.selector.replace(ROOT, 'card')}_${e.prop}`.replaceAll('-', '_');
    flags[key] = e.token.test(value.replaceAll(/\s+/gu, ' '));
  }
  return verdict(Object.values(flags).every(Boolean), flags);
};
