// Grader: admin-meteor-variant-migration
// The plugin's stock alert card moves from sw-card / sw-alert / sw-button to
// Meteor. Each element, found by its class, must be the Meteor tag with a
// variant the current component accepts: mt-banner `critical`, `attention`,
// `positive` (`error`, `warning`, `success` are deprecated) and mt-button
// `critical` (`danger` is deprecated). No sw-card, sw-alert or sw-button tag
// may stay.
import { fail, filesUnder, type Grader, read, stripComments, verdict } from '../src/grade/kit.ts';

interface StartTag {
  name: string;
  attrs: string;
}

/** Every start tag of a custom element (`<x-y ...>`), across lines. */
function startTags(code: string): StartTag[] {
  return [...code.matchAll(/<([a-z][a-z0-9]*-[a-z0-9-]+)\b([^>]*)>/gu)].map((m) => ({
    name: m[1] ?? '',
    attrs: m[2] ?? '',
  }));
}

const hasClass = (tag: StartTag, cls: string): boolean => {
  const value = /(?:^|\s)class="([^"]*)"/u.exec(tag.attrs)?.[1] ?? '';
  return value.split(/\s+/u).includes(cls);
};

/** The static variant: `variant="x"` or `:variant="'x'"`. */
function variantOf(tag: StartTag): string | undefined {
  const plain = /(?:^|\s)variant="([^"]*)"/u.exec(tag.attrs)?.[1];
  if (plain !== undefined) return plain;
  return /(?:^|\s)(?::|v-bind:)variant="\s*'([^']*)'\s*"/u.exec(tag.attrs)?.[1];
}

const EXPECTED: { cls: string; tag: string; variant: string | null }[] = [
  { cls: 'swag-stock-alert-card', tag: 'mt-card', variant: null },
  { cls: 'swag-stock-alert-card__out-of-stock', tag: 'mt-banner', variant: 'critical' },
  { cls: 'swag-stock-alert-card__low-stock', tag: 'mt-banner', variant: 'attention' },
  { cls: 'swag-stock-alert-card__in-stock', tag: 'mt-banner', variant: 'positive' },
  { cls: 'swag-stock-alert-card__reset', tag: 'mt-button', variant: 'critical' },
];

export const grade: Grader = ({ workdir }) => {
  const file = filesUnder(workdir).find((f) => f.endsWith('swag-stock-alert-card.html.twig'));
  if (file === undefined) return fail('swag-stock-alert-card.html.twig not found');
  const tags = startTags(stripComments(read(file)));
  const legacy = tags.some((t) => /^sw-(?:card|alert|button)$/u.test(t.name));
  const flags: Record<string, boolean> = { no_legacy_tags: !legacy };
  for (const e of EXPECTED) {
    const tag = tags.find((t) => hasClass(t, e.cls));
    const ok = tag !== undefined && tag.name === e.tag && (e.variant === null || variantOf(tag) === e.variant);
    flags[e.cls.replace('swag-stock-alert-card', 'card').replaceAll('-', '_')] = ok;
  }
  return verdict(Object.values(flags).every(Boolean), flags);
};
