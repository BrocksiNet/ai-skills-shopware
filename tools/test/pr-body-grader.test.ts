import assert from 'node:assert/strict';
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { describe, test } from 'node:test';
import { gradeTask } from '../src/grade/run.ts';

const ROOT = resolve(import.meta.dirname, '../..');
const TASK = 'pr-body-what-diff-cannot-show';
const PASS = readFileSync(join(ROOT, 'evals/tasks', TASK, 'fixtures/pass/pr-body.md'), 'utf8');

/** The golden pass body with section 2 up to its Impact sub-section replaced. */
async function gradeHow(how: string): Promise<boolean> {
  const body = PASS.replace(/(### 2\. How\?\n\n)[\s\S]*?(\n#### Impact)/u, `$1${how}\n$2`);
  assert.notEqual(body, PASS);
  const dir = mkdtempSync(join(tmpdir(), 'pr-body-grader.'));
  try {
    writeFileSync(join(dir, 'pr-body.md'), body);
    return (await gradeTask(ROOT, TASK, { workdir: dir, transcript: '' })).pass;
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}

// PRD-003 asks for the approach in a sentence or two. A third sentence that
// still explains the approach passes (a skill-on Haiku run wrote one); a
// retelling of the diff, as bullets or one long paragraph, does not.
describe('pr-body-what-diff-cannot-show approach length', () => {
  test('three sentences on one line pass', async () => {
    const how =
      '- Add `AbstractCartProcessor` with the same `process()` signature. `CartProcessor` extends it, so type hints keep working. A subclass can wrap the calculation by delegating to an inner processor.';
    assert.equal(await gradeHow(how), true);
  });
  test('four sentences fail', async () => {
    const how =
      '- Add `AbstractCartProcessor` with an abstract `process()`. The signature matches `CartProcessor`. `CartProcessor` extends it. Its `process()` is marked `#[\\Override]`.';
    assert.equal(await gradeHow(how), false);
  });
  test('a bullet list of the diff fails', async () => {
    const how = [
      '- New `AbstractCartProcessor` declares `process()` as abstract.',
      '- `CartProcessor` now extends it.',
      '- No existing signatures change.',
    ].join('\n');
    assert.equal(await gradeHow(how), false);
  });
});
