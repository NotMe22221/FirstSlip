import type { Problem } from '../lib/types';

/**
 * The problem bank. Every line, fix option and twin option here is checked by
 * src/test/answerKeys.test.ts, which recomputes the first wrong line from the
 * math itself and fails if any key below is wrong.
 *
 * Math strings use plain ASCII: "-" for minus, "sqrt(...)", "^2", "<=", ">=" (or ≤ ≥).
 * They are rendered with proper symbols by src/components/MathText.tsx.
 */
export const PROBLEMS: Problem[] = [
  // ── Starter problem from the brief ─────────────────────────────────────────
  {
    id: 'starter',
    topic: 'distribution',
    original: false,
    trap: 'Sign error when distributing a negative',
    lines: [
      { math: '-2(x - 3) = 10', note: 'The problem as given.' },
      {
        math: '-2x - 6 = 10',
        note: 'Slip: −2 times −3 is +6, not −6. The −2 must multiply both terms inside the brackets, signs included.',
      },
      { math: '-2x = 16', note: 'Add 6 to both sides.' },
      { math: 'x = -8', note: 'Divide both sides by −2.' },
    ],
    firstError: 1,
    wrapUp: 'Fixed: −2x + 6 = 10 → −2x = 4 → x = −2. Check: −2(−2 − 3) = −2(−5) = 10 ✓',
    fix: {
      prompt: 'Which line correctly expands −2(x − 3) = 10?',
      correct: { math: '-2x + 6 = 10', feedback: 'Yes: −2 · x = −2x and −2 · (−3) = +6.' },
      distractors: [
        { math: '-2x - 6 = 10', feedback: 'That is the original slip: −2 · (−3) is positive.' },
        { math: '-2x - 3 = 10', feedback: 'The −2 has to multiply the 3 as well.' },
        { math: '-2x + 3 = 10', feedback: 'The sign changed, but the −2 never multiplied the 3.' },
      ],
    },
    twin: {
      start: '-3(x - 4) = 9',
      steps: [
        {
          prompt: 'Expand the brackets.',
          correct: { math: '-3x + 12 = 9', feedback: '−3 · (−4) = +12.' },
          distractors: [
            { math: '-3x - 12 = 9', feedback: 'Same trap: −3 times −4 is +12.' },
            { math: '-3x - 4 = 9', feedback: 'The −3 has to multiply the 4 as well.' },
          ],
        },
        {
          prompt: 'Get the x-term alone.',
          correct: { math: '-3x = -3', feedback: 'Subtract 12 from both sides.' },
          distractors: [
            { math: '-3x = 21', feedback: 'To undo +12, subtract 12: 9 − 12 = −3.' },
            { math: '-3x = 3', feedback: '9 − 12 is −3, not 3.' },
          ],
        },
        {
          prompt: 'Solve for x.',
          correct: { math: 'x = 1', feedback: 'Divide by −3: −3 ÷ −3 = 1.' },
          distractors: [
            { math: 'x = -1', feedback: 'A negative divided by a negative is positive.' },
            { math: 'x = -6', feedback: 'Divide both sides by −3; don’t add or subtract it.' },
          ],
        },
      ],
      wrapUp: 'Check: −3(1 − 4) = −3(−3) = 9 ✓',
    },
  },

  // ── 1. Distribution: subtracting before distributing ───────────────────────
  {
    id: 'dist-subtract-first',
    topic: 'distribution',
    original: true,
    trap: 'Subtracting before distributing',
    lines: [
      { math: '5 - 2(x + 4) = 9', note: 'The problem as given.' },
      {
        math: '3(x + 4) = 9',
        note: 'Slip: 5 − 2 was worked out first, but multiplication comes before subtraction. The 2 is multiplying the brackets, so the brackets must be dealt with before anything is subtracted.',
      },
      { math: '3x + 12 = 9', note: 'Expand 3(x + 4).' },
      { math: '3x = -3', note: 'Subtract 12 from both sides.' },
      { math: 'x = -1', note: 'Divide both sides by 3.' },
    ],
    firstError: 1,
    wrapUp: 'Fixed: 5 − 2x − 8 = 9 → −2x − 3 = 9 → −2x = 12 → x = −6. Check: 5 − 2(−6 + 4) = 5 − 2(−2) = 9 ✓',
    fix: {
      prompt: 'Which line correctly rewrites 5 − 2(x + 4) = 9?',
      correct: { math: '5 - 2x - 8 = 9', feedback: 'Yes: distribute the −2 first. −2 · x = −2x and −2 · 4 = −8.' },
      distractors: [
        { math: '3(x + 4) = 9', feedback: 'That is the slip: 5 − 2 can’t be combined while the 2 is still multiplying the brackets.' },
        { math: '5 - 2x + 8 = 9', feedback: '−2 · 4 is −8, not +8.' },
        { math: '5 - 2x - 4 = 9', feedback: 'The 2 has to multiply the 4 as well.' },
      ],
    },
    twin: {
      start: '10 - 3(x + 2) = 1',
      steps: [
        {
          prompt: 'Deal with the brackets.',
          correct: { math: '10 - 3x - 6 = 1', feedback: '−3 · x = −3x and −3 · 2 = −6.' },
          distractors: [
            { math: '7(x + 2) = 1', feedback: 'Same trap: multiply before you subtract.' },
            { math: '10 - 3x + 6 = 1', feedback: '−3 · 2 is −6.' },
          ],
        },
        {
          prompt: 'Combine the numbers.',
          correct: { math: '4 - 3x = 1', feedback: '10 − 6 = 4.' },
          distractors: [
            { math: '16 - 3x = 1', feedback: '10 − 6 is 4, not 16.' },
            { math: '-4 - 3x = 1', feedback: '10 − 6 is +4.' },
          ],
        },
        {
          prompt: 'Get the x-term alone.',
          correct: { math: '-3x = -3', feedback: 'Subtract 4 from both sides.' },
          distractors: [
            { math: '-3x = 5', feedback: 'Subtract 4 from both sides: 1 − 4 = −3.' },
            { math: '3x = -3', feedback: 'The x-term is −3x; keep its sign.' },
          ],
        },
        {
          prompt: 'Solve for x.',
          correct: { math: 'x = 1', feedback: 'Divide both sides by −3.' },
          distractors: [
            { math: 'x = -1', feedback: 'A negative divided by a negative is positive.' },
            { math: 'x = 3', feedback: 'If x = 3, then −3x = −9, not −3. Divide both sides by −3.' },
          ],
        },
      ],
      wrapUp: 'Check: 10 − 3(1 + 2) = 10 − 9 = 1 ✓',
    },
  },

  // ── 2. Inequalities: forgetting to reverse ─────────────────────────────────
  {
    id: 'ineq-forgot-flip',
    topic: 'inequalities',
    original: true,
    trap: 'Forgetting to reverse the sign',
    lines: [
      { math: '-3x + 4 > 13', note: 'The problem as given.' },
      { math: '-3x > 9', note: 'Subtract 4 from both sides.' },
      {
        math: 'x > -3',
        note: 'Slip: dividing both sides by a negative number (−3) reverses the inequality sign. This line kept the same sign.',
      },
    ],
    firstError: 2,
    wrapUp: 'Fixed: x < −3. Check x = −4: −3(−4) + 4 = 16 > 13 ✓. Check x = 0: 4 > 13 ✗, so 0 is rightly left out.',
    fix: {
      prompt: 'Which line correctly follows from −3x > 9?',
      correct: { math: 'x < -3', feedback: 'Yes: divide by −3 and reverse the sign.' },
      distractors: [
        { math: 'x > -3', feedback: 'That is the slip: dividing by a negative reverses the sign.' },
        { math: 'x < 3', feedback: 'Reversing is right, but 9 ÷ (−3) is −3.' },
        { math: 'x > 3', feedback: '9 ÷ (−3) is −3, and the sign must reverse.' },
      ],
    },
    twin: {
      start: '-4x - 2 <= 10',
      steps: [
        {
          prompt: 'Undo the −2.',
          correct: { math: '-4x <= 12', feedback: 'Add 2 to both sides.' },
          distractors: [
            { math: '-4x <= 8', feedback: 'To undo −2, add 2: 10 + 2 = 12.' },
            { math: '-4x >= 12', feedback: 'Adding a number never reverses the sign.' },
          ],
        },
        {
          prompt: 'Solve for x.',
          correct: { math: 'x >= -3', feedback: 'Divide by −4 and reverse: ≤ becomes ≥.' },
          distractors: [
            { math: 'x <= -3', feedback: 'Same trap: dividing by −4 reverses the sign.' },
            { math: 'x >= 3', feedback: '12 ÷ (−4) is −3.' },
          ],
        },
      ],
      wrapUp: 'Check x = 0 (inside the answer): −2 ≤ 10 ✓. Check x = −4 (outside): 14 ≤ 10 ✗ ✓',
    },
  },

  // ── 3. Radicals: squaring term by term ─────────────────────────────────────
  {
    id: 'rad-square-terms',
    topic: 'radicals',
    original: true,
    trap: 'Squaring term by term',
    lines: [
      { math: 'sqrt(x) + 2 = 5', note: 'The problem as given.' },
      {
        math: 'x + 4 = 25',
        kind: 'square',
        note: 'Slip: squaring each term separately is not squaring both sides. (√x + 2)² is x + 4√x + 4, not x + 4. It is easier to get the square root alone before squaring.',
      },
      { math: 'x = 21', note: 'Subtract 4 from both sides.' },
    ],
    firstError: 1,
    wrapUp: 'Fixed: √x = 3 → x = 9. Check: √9 + 2 = 5 ✓',
    fix: {
      prompt: 'Which line is a correct next step from √x + 2 = 5?',
      correct: { math: 'sqrt(x) = 3', feedback: 'Yes: get the square root alone first, then square.' },
      distractors: [
        { math: 'x + 4 = 25', feedback: 'That is the slip: you can’t square term by term.' },
        { math: 'sqrt(x) = 7', feedback: 'To undo +2, subtract 2: 5 − 2 = 3.' },
        { math: 'x + 2 = 25', feedback: 'Only some parts were squared, so the two sides are no longer equal.' },
      ],
    },
    twin: {
      start: 'sqrt(x) - 4 = 1',
      steps: [
        {
          prompt: 'Get the square root alone.',
          correct: { math: 'sqrt(x) = 5', feedback: 'Add 4 to both sides.' },
          distractors: [
            { math: 'x - 16 = 1', feedback: 'Same trap: that squares term by term. Get √x alone first.' },
            { math: 'sqrt(x) = -3', feedback: 'To undo −4, add 4: 1 + 4 = 5.' },
          ],
        },
        {
          prompt: 'Square both sides.',
          kind: 'square',
          correct: { math: 'x = 25', feedback: '5² = 25.' },
          distractors: [
            { math: 'x = 5', feedback: 'Square both sides: 5² = 25.' },
            { math: 'x = 10', feedback: '5² means 5 × 5.' },
          ],
        },
      ],
      wrapUp: 'Check: √25 − 4 = 5 − 4 = 1 ✓',
    },
  },

  // ── 4. Distribution: minus sign in front of brackets ───────────────────────
  {
    id: 'dist-negative-bracket',
    topic: 'distribution',
    original: true,
    trap: 'Minus sign in front of brackets',
    lines: [
      { math: '-(x - 7) = 3x + 1', note: 'The problem as given.' },
      {
        math: '-x - 7 = 3x + 1',
        note: 'Slip: a minus in front of brackets changes the sign of every term inside, not just the first one.',
      },
      { math: '-8 = 4x', note: 'Add x to both sides, then subtract 1 from both sides.' },
      { math: 'x = -2', note: 'Divide both sides by 4 and swap the sides.' },
    ],
    firstError: 1,
    wrapUp: 'Fixed: −x + 7 = 3x + 1 → 6 = 4x → x = 3/2. Check: −(1.5 − 7) = 5.5 and 3(1.5) + 1 = 5.5 ✓',
    fix: {
      prompt: 'Which line correctly removes the brackets in −(x − 7) = 3x + 1?',
      correct: { math: '-x + 7 = 3x + 1', feedback: 'Yes: the minus changes both signs inside.' },
      distractors: [
        { math: '-x - 7 = 3x + 1', feedback: 'That is the slip: −(−7) is +7.' },
        { math: 'x - 7 = 3x + 1', feedback: 'The minus applies to the x too.' },
        { math: '-x + 7 = -3x - 1', feedback: 'The minus belongs to the left side only.' },
      ],
    },
    twin: {
      start: '8 - (2x - 4) = 6',
      steps: [
        {
          prompt: 'Remove the brackets.',
          correct: { math: '8 - 2x + 4 = 6', feedback: 'The minus changes both signs: −2x and +4.' },
          distractors: [
            { math: '8 - 2x - 4 = 6', feedback: 'Same trap: −(−4) is +4.' },
            { math: '8 + 2x - 4 = 6', feedback: 'The minus changes 2x to −2x, and −4 to +4.' },
          ],
        },
        {
          prompt: 'Combine the numbers.',
          correct: { math: '12 - 2x = 6', feedback: '8 + 4 = 12.' },
          distractors: [
            { math: '4 - 2x = 6', feedback: 'It is +4 now, so 8 + 4 = 12.' },
            { math: '12 + 2x = 6', feedback: 'Keep −2x as it is.' },
          ],
        },
        {
          prompt: 'Get the x-term alone.',
          correct: { math: '-2x = -6', feedback: 'Subtract 12 from both sides.' },
          distractors: [
            { math: '-2x = 18', feedback: 'Subtract 12: 6 − 12 = −6.' },
            { math: '2x = -6', feedback: 'The x-term is −2x; keep its sign.' },
          ],
        },
        {
          prompt: 'Solve for x.',
          correct: { math: 'x = 3', feedback: 'Divide both sides by −2.' },
          distractors: [
            { math: 'x = -3', feedback: 'A negative divided by a negative is positive.' },
            { math: 'x = -8', feedback: 'Divide both sides by −2.' },
          ],
        },
      ],
      wrapUp: 'Check: 8 − (2 · 3 − 4) = 8 − 2 = 6 ✓',
    },
  },

  // ── 5. Inequalities: reversing when you shouldn't ──────────────────────────
  {
    id: 'ineq-wrong-flip',
    topic: 'inequalities',
    original: true,
    trap: 'Reversing the sign when you shouldn’t',
    lines: [
      { math: '2x + 5 > -1', note: 'The problem as given.' },
      { math: '2x > -6', note: 'Subtract 5 from both sides.' },
      {
        math: 'x < -3',
        note: 'Slip: the sign reverses only when you multiply or divide by a negative. Here you divide by +2, so it stays >. The −6 being negative does not matter.',
      },
    ],
    firstError: 2,
    wrapUp: 'Fixed: x > −3. Check x = 0: 5 > −1 ✓. Check x = −4: −3 > −1 ✗, so −4 is rightly left out.',
    fix: {
      prompt: 'Which line correctly follows from 2x > −6?',
      correct: { math: 'x > -3', feedback: 'Yes: divide by +2 and the sign stays.' },
      distractors: [
        { math: 'x < -3', feedback: 'That is the slip: dividing by a positive keeps the sign.' },
        { math: 'x > 3', feedback: '−6 ÷ 2 is −3.' },
        { math: 'x < 3', feedback: 'Keep the sign, and −6 ÷ 2 is −3.' },
      ],
    },
    twin: {
      start: '4x - 3 <= -11',
      steps: [
        {
          prompt: 'Undo the −3.',
          correct: { math: '4x <= -8', feedback: 'Add 3 to both sides.' },
          distractors: [
            { math: '4x <= -14', feedback: 'To undo −3, add 3: −11 + 3 = −8.' },
            { math: '4x >= -8', feedback: 'Adding a number never reverses the sign.' },
          ],
        },
        {
          prompt: 'Solve for x.',
          correct: { math: 'x <= -2', feedback: 'Divide by +4; the sign stays.' },
          distractors: [
            { math: 'x >= -2', feedback: 'Same trap: you divided by +4, so the sign stays ≤.' },
            { math: 'x <= 2', feedback: '−8 ÷ 4 is −2.' },
          ],
        },
      ],
      wrapUp: 'Check x = −2: −8 − 3 = −11 ≤ −11 ✓. Check x = 0: −3 ≤ −11 ✗ ✓',
    },
  },

  // ── 6. Radicals: keeping an extra solution ─────────────────────────────────
  {
    id: 'rad-extraneous',
    topic: 'radicals',
    original: true,
    trap: 'Keeping an extra solution made by squaring',
    lines: [
      { math: 'sqrt(x + 9) = x - 3', note: 'The problem as given.' },
      {
        math: 'x + 9 = x^2 - 6x + 9',
        kind: 'square',
        note: 'Square both sides: (x − 3)² = x² − 6x + 9. Squaring is allowed, but it can add extra solutions, so every candidate must be checked at the end.',
      },
      { math: '0 = x^2 - 7x', note: 'Subtract x and 9 from both sides.' },
      { math: '0 = x(x - 7)', note: 'Factor out x.' },
      { math: 'x = 0 or x = 7', note: 'A product is zero when one of its factors is zero. These are candidates.' },
      {
        math: 'x = 0 or x = 7',
        label: 'Both work, so the answer is',
        kind: 'check',
        note: 'Slip: squaring can add solutions that do not fit the original equation. Each candidate has to be checked in the original before it is kept, and this line keeps both without checking.',
      },
    ],
    firstError: 5,
    wrapUp: 'The answer is x = 7. Squaring is a fine step, but it can add solutions, so checking in the original equation is part of the method.',
    fix: {
      prompt: 'Check each candidate in the ORIGINAL equation. What is the answer?',
      correct: {
        math: 'x = 7',
        label: 'Answer:',
        feedback: 'Yes: x = 7 checks (√16 = 4 = 7 − 3) and x = 0 fails (√9 = 3, but 0 − 3 = −3).',
      },
      distractors: [
        { math: 'x = 0 or x = 7', label: 'Answer:', feedback: 'x = 0 fails the check: √9 = 3, not −3.' },
        { math: 'x = 0', label: 'Answer:', feedback: 'x = 0 fails: √9 = 3, but 0 − 3 = −3.' },
        { math: 'no solution', label: 'Answer:', feedback: 'x = 7 does work: √16 = 4 and 7 − 3 = 4.' },
      ],
    },
    twin: {
      start: 'sqrt(x + 4) = x - 2',
      steps: [
        {
          prompt: 'Square both sides.',
          kind: 'square',
          correct: { math: 'x + 4 = x^2 - 4x + 4', feedback: '(x − 2)² = x² − 4x + 4.' },
          distractors: [
            { math: 'x + 4 = x^2 + 4', feedback: '(x − 2)² is not x² + 4; it is x² − 4x + 4.' },
            { math: 'x + 4 = x^2 - 4', feedback: '(x − 2)² = x² − 4x + 4, with +4 at the end.' },
          ],
        },
        {
          prompt: 'Collect everything on one side.',
          correct: { math: '0 = x^2 - 5x', feedback: 'Subtract x and 4 from both sides.' },
          distractors: [
            { math: '0 = x^2 - 3x', feedback: '−4x − x = −5x.' },
            { math: '0 = x^2 - 5x + 8', feedback: '4 − 4 = 0, so no number is left over.' },
          ],
        },
        {
          prompt: 'Solve the quadratic.',
          correct: { math: 'x = 0 or x = 5', feedback: 'x(x − 5) = 0, so x = 0 or x = 5. These are candidates.' },
          distractors: [
            { math: 'x = 5', feedback: 'Keep both candidates for now; checking comes next.' },
            { math: 'x = 0 or x = -5', feedback: 'x − 5 = 0 gives x = 5.' },
          ],
        },
        {
          prompt: 'Check each candidate in the ORIGINAL equation.',
          kind: 'check',
          correct: {
            math: 'x = 5',
            label: 'Answer:',
            feedback: 'x = 5: √9 = 3 = 5 − 2 ✓. x = 0: √4 = 2, but 0 − 2 = −2 ✗.',
          },
          distractors: [
            { math: 'x = 0 or x = 5', label: 'Answer:', feedback: 'Same trap: x = 0 gives √4 = 2, but 0 − 2 = −2.' },
            { math: 'x = 0', label: 'Answer:', feedback: 'x = 0 fails; x = 5 works: √9 = 3 = 5 − 2.' },
          ],
        },
      ],
      wrapUp: 'Answer: x = 5.',
    },
  },

  // ── 7. Distribution: fully correct example ─────────────────────────────────
  {
    id: 'dist-valid',
    topic: 'distribution',
    original: true,
    trap: null,
    lines: [
      { math: '3(2x - 1) - 4 = 2(x + 5)', note: 'The problem as given.' },
      {
        math: '6x - 3 - 4 = 2x + 10',
        note: 'Expand both brackets: 3 · 2x = 6x, 3 · (−1) = −3, 2 · x = 2x, 2 · 5 = 10.',
      },
      { math: '6x - 7 = 2x + 10', note: 'Combine −3 − 4 = −7.' },
      { math: '4x - 7 = 10', note: 'Subtract 2x from both sides.' },
      { math: '4x = 17', note: 'Add 7 to both sides.' },
      { math: 'x = 17/4', note: 'Divide both sides by 4. A fraction answer is not a sign of a mistake.' },
    ],
    firstError: null,
    wrapUp: 'Every line follows from the one above. Check: 3(2 · 4.25 − 1) − 4 = 18.5 and 2(4.25 + 5) = 18.5 ✓',
  },

  // ── 8. Inequalities: compound inequality ───────────────────────────────────
  {
    id: 'ineq-compound',
    topic: 'inequalities',
    original: true,
    trap: 'Compound inequality: change all three parts',
    lines: [
      { math: '-1 < 2x + 3 <= 9', note: 'The problem as given.' },
      {
        math: '-4 < 2x <= 9',
        note: 'Slip: in a compound inequality, every step must be done to all three parts. 3 was subtracted from the left and the middle, but not from the 9.',
      },
      { math: '-2 < x <= 9/2', note: 'Divide all three parts by 2.' },
    ],
    firstError: 1,
    wrapUp: 'Fixed: −4 < 2x ≤ 6 → −2 < x ≤ 3. Check x = 3: 2 · 3 + 3 = 9 ≤ 9 ✓. Check x = 4: 11 ≤ 9 ✗ ✓',
    fix: {
      prompt: 'Which line correctly follows from −1 < 2x + 3 ≤ 9?',
      correct: { math: '-4 < 2x <= 6', feedback: 'Yes: subtract 3 from all three parts.' },
      distractors: [
        { math: '-4 < 2x <= 9', feedback: 'That is the slip: the 9 needs −3 too.' },
        { math: '2 < 2x <= 12', feedback: 'To undo +3, subtract 3; don’t add it.' },
        { math: '-4 < 2x <= 12', feedback: 'Subtract 3 from every part, including the 9.' },
      ],
    },
    twin: {
      start: '3 <= 4x - 5 < 11',
      steps: [
        {
          prompt: 'Undo the −5.',
          correct: { math: '8 <= 4x < 16', feedback: 'Add 5 to all three parts.' },
          distractors: [
            { math: '8 <= 4x < 11', feedback: 'Same trap: add 5 to all three parts.' },
            { math: '-2 <= 4x < 6', feedback: 'To undo −5, add 5.' },
          ],
        },
        {
          prompt: 'Solve for x.',
          correct: { math: '2 <= x < 4', feedback: 'Divide all three parts by 4. 4 is positive, so nothing reverses.' },
          distractors: [
            { math: '2 >= x > 4', feedback: 'Dividing by a positive number never reverses the signs.' },
            { math: '2 <= x <= 4', feedback: 'The right-hand sign was <, and it stays <.' },
          ],
        },
      ],
      wrapUp: 'Check x = 2: 4 · 2 − 5 = 3, and 3 ≤ 3 < 11 ✓. Check x = 4: 11 < 11 ✗, so 4 is rightly left out.',
    },
  },

  // ── 9. Radicals: (a + b)² is not a² + b² ───────────────────────────────────
  {
    id: 'rad-binomial-square',
    topic: 'radicals',
    original: true,
    trap: '(a + b)² is not a² + b²',
    lines: [
      { math: 'sqrt(2x + 7) = x + 2', note: 'The problem as given.' },
      {
        math: '2x + 7 = x^2 + 4',
        kind: 'square',
        note: 'Slip: (x + 2)² is not x² + 4. Write it as (x + 2)(x + 2) and multiply it out: a middle term is missing.',
      },
      { math: '0 = x^2 - 2x - 3', note: 'Subtract 2x and 7 from both sides.' },
      { math: '0 = (x - 3)(x + 1)', note: 'Factor: −3 · 1 = −3 and −3 + 1 = −2.' },
      { math: 'x = 3 or x = -1', note: 'A product is zero when one of its factors is zero.' },
    ],
    firstError: 1,
    wrapUp: 'Fixed: 2x + 7 = x² + 4x + 4 → 0 = x² + 2x − 3 = (x + 3)(x − 1). Candidates: x = −3, x = 1. Check: x = 1 gives √9 = 3 = 1 + 2 ✓; x = −3 gives √1 = 1, but −3 + 2 = −1 ✗. Answer: x = 1.',
    fix: {
      prompt: 'Which line correctly squares both sides of √(2x + 7) = x + 2?',
      correct: { math: '2x + 7 = x^2 + 4x + 4', feedback: 'Yes: (x + 2)² = x² + 4x + 4.' },
      distractors: [
        { math: '2x + 7 = x^2 + 4', feedback: 'That is the slip: the middle term 4x is missing.' },
        { math: '2x + 7 = x^2 + 2x + 4', feedback: 'The middle term is 2 · x · 2 = 4x.' },
        {
          math: '4x^2 + 28x + 49 = x^2 + 4x + 4',
          feedback: 'Squaring √(2x + 7) gives 2x + 7: the square and the square root undo each other.',
        },
      ],
    },
    twin: {
      start: 'sqrt(x + 10) = x - 2',
      steps: [
        {
          prompt: 'Square both sides.',
          kind: 'square',
          correct: { math: 'x + 10 = x^2 - 4x + 4', feedback: '(x − 2)² = x² − 4x + 4.' },
          distractors: [
            { math: 'x + 10 = x^2 + 4', feedback: 'Same trap: (x − 2)² has a middle term, −4x.' },
            { math: 'x + 10 = x^2 - 4', feedback: '(x − 2)² ends in +4 and has −4x in the middle.' },
          ],
        },
        {
          prompt: 'Collect everything on one side.',
          correct: { math: '0 = x^2 - 5x - 6', feedback: 'Subtract x and 10 from both sides.' },
          distractors: [
            { math: '0 = x^2 - 3x - 6', feedback: '−4x − x = −5x.' },
            { math: '0 = x^2 - 5x + 14', feedback: '4 − 10 = −6.' },
          ],
        },
        {
          prompt: 'Factor.',
          correct: { math: '0 = (x - 6)(x + 1)', feedback: '−6 · 1 = −6 and −6 + 1 = −5.' },
          distractors: [
            { math: '0 = (x + 6)(x - 1)', feedback: 'That gives a middle term of +5x; you need −5x.' },
            { math: '0 = (x - 3)(x + 2)', feedback: '(x − 3)(x + 2) = x² − x − 6.' },
          ],
        },
        {
          prompt: 'Solve.',
          correct: { math: 'x = 6 or x = -1', feedback: 'Each factor can be zero. These are candidates.' },
          distractors: [
            { math: 'x = -6 or x = 1', feedback: 'x − 6 = 0 gives x = 6, and x + 1 = 0 gives x = −1.' },
            { math: 'x = 6', feedback: 'Keep both candidates until you check them.' },
          ],
        },
        {
          prompt: 'Check each candidate in the ORIGINAL equation.',
          kind: 'check',
          correct: {
            math: 'x = 6',
            label: 'Answer:',
            feedback: 'x = 6: √16 = 4 = 6 − 2 ✓. x = −1: √9 = 3, but −1 − 2 = −3 ✗.',
          },
          distractors: [
            { math: 'x = 6 or x = -1', label: 'Answer:', feedback: 'x = −1 fails: √9 = 3, not −3.' },
            { math: 'x = -1', label: 'Answer:', feedback: 'x = −1 fails the check; x = 6 works.' },
          ],
        },
      ],
      wrapUp: 'Answer: x = 6.',
    },
  },

  // ── 10. Inequalities: fully correct example ────────────────────────────────
  {
    id: 'ineq-valid',
    topic: 'inequalities',
    original: true,
    trap: null,
    lines: [
      { math: '3x - 7 < 5x + 1', note: 'The problem as given.' },
      { math: '-2x - 7 < 1', note: 'Subtract 5x from both sides.' },
      { math: '-2x < 8', note: 'Add 7 to both sides.' },
      { math: 'x > -4', note: 'Divide by −2, so the sign reverses. Here reversing is correct.' },
    ],
    firstError: null,
    wrapUp: 'Every line follows from the one above. Check x = 0: −7 < 1 ✓. Check x = −5: −22 < −24 ✗, so −5 is rightly left out.',
  },

  // ── 11. Distribution: undoing subtraction ──────────────────────────────────
  {
    id: 'dist-both-sides',
    topic: 'distribution',
    original: true,
    trap: 'Undoing a subtraction the wrong way',
    lines: [
      { math: '4(x - 5) = 2(x + 3)', note: 'The problem as given.' },
      { math: '4x - 20 = 2x + 6', note: 'Expand both brackets.' },
      { math: '2x - 20 = 6', note: 'Subtract 2x from both sides.' },
      {
        math: '2x = -14',
        note: 'Slip: to undo −20 you add 20 to both sides. This line subtracted 20 instead.',
      },
      { math: 'x = -7', note: 'Divide both sides by 2.' },
    ],
    firstError: 3,
    wrapUp: 'Fixed: 2x = 26 → x = 13. Check: 4(13 − 5) = 32 and 2(13 + 3) = 32 ✓',
    fix: {
      prompt: 'Which line correctly follows from 2x − 20 = 6?',
      correct: { math: '2x = 26', feedback: 'Yes: add 20 to both sides.' },
      distractors: [
        { math: '2x = -14', feedback: 'That subtracts 20 instead of adding it.' },
        { math: '2x = -26', feedback: '6 + 20 is +26.' },
        { math: 'x = 26', feedback: 'Adding 20 gives 2x = 26; the 2 is still there.' },
      ],
    },
    twin: {
      start: '3(x - 2) = x + 8',
      steps: [
        {
          prompt: 'Expand.',
          correct: { math: '3x - 6 = x + 8', feedback: '3 · x = 3x and 3 · (−2) = −6.' },
          distractors: [
            { math: '3x - 2 = x + 8', feedback: 'The 3 has to multiply the 2 as well.' },
            { math: '3x + 6 = x + 8', feedback: '3 · (−2) is −6.' },
          ],
        },
        {
          prompt: 'Collect the x-terms on the left.',
          correct: { math: '2x - 6 = 8', feedback: 'Subtract x from both sides.' },
          distractors: [
            { math: '4x - 6 = 8', feedback: 'Subtract x from both sides: 3x − x = 2x.' },
            { math: '2x + 6 = 8', feedback: 'Only the x moved; −6 stays −6.' },
          ],
        },
        {
          prompt: 'Undo the −6.',
          correct: { math: '2x = 14', feedback: 'Add 6 to both sides.' },
          distractors: [
            { math: '2x = 2', feedback: 'Same trap: to undo −6, add 6. 8 + 6 = 14.' },
            { math: '2x = -14', feedback: '8 + 6 is +14.' },
          ],
        },
        {
          prompt: 'Solve for x.',
          correct: { math: 'x = 7', feedback: 'Divide both sides by 2.' },
          distractors: [
            { math: 'x = 12', feedback: 'Divide by 2; don’t subtract it.' },
            { math: 'x = 28', feedback: 'Divide by 2; don’t multiply.' },
          ],
        },
      ],
      wrapUp: 'Check: 3(7 − 2) = 15 and 7 + 8 = 15 ✓',
    },
  },

  // ── 12. Radicals: fully correct example (with the check) ───────────────────
  {
    id: 'rad-valid',
    topic: 'radicals',
    original: true,
    trap: null,
    lines: [
      { math: 'sqrt(3x + 1) = x - 3', note: 'The problem as given.' },
      { math: '3x + 1 = x^2 - 6x + 9', kind: 'square', note: 'Square both sides: (x − 3)² = x² − 6x + 9.' },
      { math: '0 = x^2 - 9x + 8', note: 'Subtract 3x and 1 from both sides.' },
      { math: '0 = (x - 1)(x - 8)', note: 'Factor: (−1)(−8) = 8 and −1 + (−8) = −9.' },
      { math: 'x = 1 or x = 8', note: 'Each factor can be zero. These are candidates.' },
      {
        math: 'x = 8',
        label: 'Answer:',
        kind: 'check',
        note: 'Check: x = 8 gives √25 = 5 = 8 − 3 ✓. x = 1 gives √4 = 2, but 1 − 3 = −2 ✗, so x = 1 is thrown out.',
      },
    ],
    firstError: null,
    wrapUp: 'Every line follows from the one above, including the check that throws out x = 1.',
  },
];

export function getProblem(id: string): Problem | undefined {
  return PROBLEMS.find((p) => p.id === id);
}
