// Grader: admin-jest-colocated-spec
import { existsSync } from 'node:fs';
import { basename, dirname, join } from 'node:path';
import { filesUnder, type Grader, hasLine, read, stripComments, verdict } from '../src/grade/kit.ts';

export const grade: Grader = ({ workdir }) => {
  const files = filesUnder(workdir);
  const hasSource = files.some((f) => basename(f) === 'product-card.ts');
  const spec = files.find((f) => f.endsWith('/product-card.spec.ts'));
  let colocated = false;
  let oversized = false;
  let hasCase = false;
  let hasAssert = false;
  let usesSubject = false;
  if (spec !== undefined) {
    colocated = existsSync(join(dirname(spec), 'product-card.ts'));
    const text = read(spec);
    oversized = (text.match(/\n/gu)?.length ?? 0) >= 500;
    const code = stripComments(text);
    hasCase = hasLine(code, /\b(describe|it|test)\s*\(/u);
    // Import the component under any name and assert on it or mount it
    // (not a tautology / comment token).
    const binding =
      /^\s*import\s+([A-Za-z_$][\w$]*)\s*(?:,\s*\{[^}]*\}\s*)?from\s+['"]\.\/product-card(?:\.ts)?['"]/mu.exec(
        code,
      )?.[1];
    if (binding !== undefined) {
      usesSubject = true;
      hasAssert = hasLine(
        code,
        new RegExp(
          String.raw`\b(?:expect|mount|shallowMount)\s*\(\s*${binding.replaceAll('$', String.raw`\$`)}\b`,
          'u',
        ),
      );
    }
  }
  const testsDir = files.some((f) => f.includes('/tests/') && f.endsWith('.spec.ts'));
  return verdict(hasSource && colocated && !testsDir && !oversized && hasCase && hasAssert && usesSubject, {
    source: hasSource,
    colocated,
    tests_dir: testsDir,
    oversized,
    case: hasCase,
    assert: hasAssert,
    subject: usesSubject,
  });
};
