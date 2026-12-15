import assert from 'node:assert/strict';
import { describe, test } from 'node:test';
import { proseOf, proseTells, tellList } from '../src/grade/prose.ts';

describe('proseTells', () => {
  test('plain text has no tells', () => {
    assert.deepEqual(proseTells('Clear the cache, then reload the product page.\n'), {});
  });

  test('finds staged contrasts, chat phrases and dashes', () => {
    const tells = proseTells("It's not just a fix, it's a new way to work — great question! I hope this helps.");
    assert.equal(tells.not_x_but_y, 1);
    assert.equal(tells.dash, 1);
    assert.equal(tells.chatbot, 2);
  });

  test('two or more bold-label list items are tells, one is not', () => {
    assert.deepEqual(proseTells('- **Composer:** widen it.\n- plain item\n'), {});
    assert.equal(proseTells('- **Composer:** widen it.\n1. **Migration.** run it twice.\n').bold_labels, 2);
  });

  test('ignores code, headings and checklist lines', () => {
    const text =
      '### Seamless heading\n\n`serves as` in code\n\n```\nfoo -- bar\n```\n\n- [ ] **Only** non-obvious code\n';
    assert.deepEqual(proseTells(text), {});
  });

  test('unwraps one outer fence, so a copy-ready reply is graded as prose', () => {
    assert.equal(proseOf('```\nHello — Jana\n```\n'), 'Hello — Jana');
    assert.equal(tellList(proseTells('```\nHello — Jana\n```\n')), 'dash:1');
  });

  test('finds staged reveals and runs of fragments', () => {
    assert.equal(proseTells('We moved the fixtures to memory. The result? Faster tests.\n').fragments, 1);
    assert.equal(proseTells('The new cache is simple to set up.\nSimple. Fast. Reliable.\n').fragments, 1);
    assert.equal(proseTells('It failed. Then again. And again. All in ten minutes.\n').fragments, 1);
  });

  test('normal short sentences, questions, headings and list items are not fragments', () => {
    const text = [
      '## Setup',
      '',
      'Clear the cache. Then reload the page.',
      '',
      'Does the error stay after that? Send me the log from the admin and the',
      'exact Shopware version you run.',
      '',
      '- Yes.',
      '- No.',
      '- Maybe.',
      '',
      'See the docs, e.g. the upgrade guide. It helps. Thanks.',
      '',
      'Best,',
      'Jana',
    ].join('\n');
    assert.deepEqual(proseTells(text), {});
  });

  test('tellList reads none when clean', () => {
    assert.equal(tellList({}), 'none');
  });
});
