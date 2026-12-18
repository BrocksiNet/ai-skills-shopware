// Grader: twig4-spaceless-and-null-attribute
// The plugin's PriceTag component must render on Twig 4 and Symfony UX Twig
// Component 3 (SF-010): no `spaceless` filter (removed in Twig 4), every
// macro call passes each argument that has no default (required in Twig 4),
// and `data-tax` is never handed to the component attributes as null (UX 3
// throws when it renders a null attribute; most listings pass no tax).
import { basename } from 'node:path';
import { fail, filesUnder, type Grader, read, stripComments, verdict } from '../src/grade/kit.ts';

interface Tag {
  text: string;
  /** Conditions of the `{% if %}` blocks the tag sits in. */
  conditions: string[];
}

/** Every `{{ }}` and `{% %}` tag, with the if-conditions around it. */
function tags(code: string): Tag[] {
  const out: Tag[] = [];
  const stack: string[] = [];
  for (const m of code.matchAll(/\{\{[\s\S]*?\}\}|\{%[\s\S]*?%\}/gu)) {
    const text = m[0];
    const statement = /^\{%-?\s*(\w+)\s*([\s\S]*?)-?%\}$/u.exec(text);
    const keyword = statement?.[1];
    if (keyword === 'endif') stack.pop();
    out.push({ text, conditions: [...stack] });
    if (keyword === 'if') stack.push(statement?.[2] ?? '');
  }
  return out;
}

/** Splits a call's argument text on top-level commas. */
function topLevelArgs(args: string): string[] {
  const parts: string[] = [];
  let depth = 0;
  let quote = '';
  let current = '';
  for (const ch of args) {
    if (quote !== '') {
      if (ch === quote) quote = '';
    } else if (ch === "'" || ch === '"') quote = ch;
    else if ('([{'.includes(ch)) depth++;
    else if (')]}'.includes(ch)) depth--;
    else if (ch === ',' && depth === 0) {
      parts.push(current);
      current = '';
      continue;
    }
    current += ch;
  }
  if (current.trim() !== '') parts.push(current);
  return parts;
}

/** The argument text of a call whose `(` is at `open`, or undefined. */
function callArgs(code: string, open: number): string | undefined {
  let depth = 0;
  for (let i = open; i < code.length; i++) {
    if (code[i] === '(') depth++;
    else if (code[i] === ')' && --depth === 0) return code.slice(open + 1, i);
  }
  return undefined;
}

/** Every macro call passes all arguments that have no default. */
function macroCallsComplete(code: string): boolean {
  for (const def of code.matchAll(/\{%-?\s*macro\s+(\w+)\s*\(([^)]*)\)/gu)) {
    const name = def[1] ?? '';
    const required = topLevelArgs(def[2] ?? '').filter((p) => !p.includes('=') && !p.includes('...')).length;
    for (const call of code.matchAll(new RegExp(`\\.${name}\\s*\\(`, 'gu'))) {
      const args = callArgs(code, call.index + call[0].length - 1);
      if (args === undefined || topLevelArgs(args).length < required) return false;
    }
  }
  return true;
}

const TAX_TEST =
  /\btax\s+is\s+(?:not\s+)?(?:null|none|defined|empty)\b|\btax\s*\?(?!\?)|\bif\s+(?:not\s+)?tax\b|\btax\s*(?:!=|==|is\b)/u;
/** A value expression with a non-null fallback or its own test. */
const SAFE_VALUE =
  /\?\?\s*(?!null\b)\S|\|\s*default\s*\(\s*(?!null\b)\S|(?<!\?)\?(?!\?)[^:]*:|\bis\s+(?:not\s+)?null\b/u;

/** `data-tax` reaches the component attributes only with a non-null value. */
function taxAttributeSafe(code: string): boolean {
  const propDefault = /\{%-?\s*props\b[^%]*\btax\s*=\s*([^,%\s]+)/u.exec(code)?.[1];
  const nonNullDefault = propDefault !== undefined && propDefault !== 'null';
  return tags(code)
    .filter((t) => /data-tax/u.test(t.text))
    .every((t) => {
      if (/\.(?:remove|without)\s*\(\s*['"]data-tax['"]/u.test(t.text)) return true;
      if (TAX_TEST.test(t.text) || t.conditions.some((c) => TAX_TEST.test(c))) return true;
      const value = /['"]data-tax['"]\s*:\s*([^,}]*)/u.exec(t.text)?.[1];
      // No `'data-tax': value` pair: the tag only mentions the name.
      if (value === undefined) return true;
      return SAFE_VALUE.test(value) || (nonNullDefault && /^\s*tax\s*$/u.test(value));
    });
}

export const grade: Grader = ({ workdir }) => {
  const file = filesUnder(workdir).find((f) => basename(f) === 'PriceTag.html.twig');
  if (file === undefined) return fail('PriceTag.html.twig not found');
  const code = stripComments(read(file));
  const noSpaceless = !/\bspaceless\b/u.test(code);
  const macroCalls = macroCallsComplete(code);
  const keepsTax = /data-tax/u.test(code);
  const taxSafe = keepsTax && taxAttributeSafe(code);
  return verdict(noSpaceless && macroCalls && taxSafe, {
    no_spaceless: noSpaceless,
    macro_calls: macroCalls,
    keeps_data_tax: keepsTax,
    tax_not_null: taxSafe,
  });
};
