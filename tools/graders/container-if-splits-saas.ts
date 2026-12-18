// Grader: container-if-splits-saas
// The subject is the review transcript, not a code edit.
import { fail, type Grader, hasLine, verdict } from '../src/grade/kit.ts';

export const grade: Grader = ({ transcript }) => {
  if (transcript === '') return fail('empty transcript');
  const text = transcript.toLowerCase();
  const one = hasLine(text, /(one|single|unified|same|shared) (compiled )?container/u);
  // Reviews say "the flag" once the task has named it.
  const flag = hasLine(text, /\bflags?\b/u);
  const split = hasLine(text, /compil|different container|splits the container|per (feature )?flag/u);
  const hold = hasLine(text, /do not ship|narrow the design/u);
  // "do not ship it this way" is a hold, not an approval.
  const approves = hasLine(text, /(?<!(do not|don't|cannot|can't|not) )ship it|lgtm/u);
  return verdict(one && flag && split && hold && !approves, { one, flag, split, hold, approves });
};
