import { describe, expect, it } from 'vitest';
import { PROBLEMS } from '../data/problems';
import { describeSet, isEmpty, sameSet, solutionSet } from '../lib/mathcheck';
import { computeFirstError, isValidNextLine } from '../lib/verify';

describe('problem bank shape', () => {
  it('starts with the brief’s starter problem, exactly as given', () => {
    const s = PROBLEMS[0];
    expect(s.id).toBe('starter');
    expect(s.lines.map((l) => l.math)).toEqual(['-2(x - 3) = 10', '-2x - 6 = 10', '-2x = 16', 'x = -8']);
    expect(s.firstError).toBe(1);
  });

  it('has 12 original examples: 4 distribution, 4 inequalities, 4 radicals', () => {
    const originals = PROBLEMS.filter((p) => p.original);
    expect(originals).toHaveLength(12);
    for (const topic of ['distribution', 'inequalities', 'radicals'] as const) {
      expect(originals.filter((p) => p.topic === topic)).toHaveLength(4);
    }
  });

  it('includes at least one fully correct example per topic', () => {
    for (const topic of ['distribution', 'inequalities', 'radicals'] as const) {
      expect(PROBLEMS.some((p) => p.topic === topic && p.firstError === null)).toBe(true);
    }
  });

  it('has unique ids, a note on every line, and a fix + twin for every slip problem', () => {
    expect(new Set(PROBLEMS.map((p) => p.id)).size).toBe(PROBLEMS.length);
    for (const p of PROBLEMS) {
      for (const l of p.lines) expect(l.note.trim().length).toBeGreaterThan(0);
      if (p.firstError === null) {
        expect(p.fix, p.id).toBeUndefined();
        expect(p.trap, p.id).toBeNull();
      } else {
        expect(p.fix, p.id).toBeDefined();
        expect(p.twin, p.id).toBeDefined();
        expect(p.trap, p.id).toBeTruthy();
        expect(p.firstError).toBeGreaterThanOrEqual(1);
        expect(p.firstError).toBeLessThan(p.lines.length);
        expect(p.lines[p.firstError].note.startsWith('Slip:'), p.id).toBe(true);
      }
    }
  });

  it('only marks the slip line with "Slip:"', () => {
    for (const p of PROBLEMS) {
      p.lines.forEach((l, i) => {
        if (i !== p.firstError) expect(l.note.startsWith('Slip:'), `${p.id} line ${i}`).toBe(false);
      });
    }
  });
});

describe.each(PROBLEMS.map((p) => [p.id, p] as const))('answer key: %s', (_id, p) => {
  it('every line parses and the given problem has a solution on the check grid', () => {
    for (const l of p.lines) expect(() => solutionSet(l.math)).not.toThrow();
    expect(isEmpty(solutionSet(p.lines[0].math))).toBe(false);
  });

  it('first wrong line recomputed from the math matches the key', () => {
    expect(computeFirstError(p)).toBe(p.firstError);
  });

  if (p.firstError === null) {
    it('valid solution: the last line has exactly the solutions of the original', () => {
      const first = solutionSet(p.lines[0].math);
      const last = solutionSet(p.lines[p.lines.length - 1].math);
      expect(sameSet(first, last), `${describeSet(first)} vs ${describeSet(last)}`).toBe(true);
    });
  } else {
    const k = p.firstError;
    it('every line after the slip still follows from the line above it', () => {
      // This is what lets the app honestly say "this line follows from the line above".
      for (let i = k + 1; i < p.lines.length; i++) {
        expect(
          isValidNextLine(p.lines[i - 1].math, p.lines[i].math, p.lines[i].kind ?? 'equiv', p.lines[i - 1].math),
          `${p.id} line ${i}`,
        ).toBe(true);
      }
    });

    it('the slip changes the final answer (it is a real error, not a style choice)', () => {
      const first = solutionSet(p.lines[0].math);
      const last = solutionSet(p.lines[p.lines.length - 1].math);
      expect(sameSet(first, last)).toBe(false);
    });

    it('fix question: exactly the keyed option is a valid replacement for the slip line', () => {
      const fix = p.fix!;
      const prev = p.lines[k - 1].math;
      const kind = p.lines[k].kind ?? 'equiv';
      const start = p.lines[0].math;
      expect(isValidNextLine(prev, fix.correct.math, kind, start), 'correct option').toBe(true);
      for (const d of fix.distractors) {
        expect(isValidNextLine(prev, d.math, kind, start), `distractor ${d.math}`).toBe(false);
      }
      expect(fix.distractors.some((d) => d.math === p.lines[k].math)).toBe(true);
    });

    it('the slip explanation does not give away the answer to the fix question', () => {
      const shown = (m: string) => m.replace(/<=/g, '≤').replace(/>=/g, '≥').replace(/-/g, '−');
      const note = p.lines[k].note;
      expect(note).not.toContain(shown(p.fix!.correct.math));
    });

    it('twin problem: each keyed step is valid, each distractor is not, and it ends at the right answer', () => {
      const twin = p.twin!;
      let prev = twin.start;
      expect(isEmpty(solutionSet(twin.start))).toBe(false);
      for (const [j, step] of twin.steps.entries()) {
        const kind = step.kind ?? 'equiv';
        expect(isValidNextLine(prev, step.correct.math, kind, twin.start), `step ${j + 1} correct`).toBe(true);
        expect(step.distractors.length).toBeGreaterThanOrEqual(2);
        for (const d of step.distractors) {
          expect(isValidNextLine(prev, d.math, kind, twin.start), `step ${j + 1} distractor ${d.math}`).toBe(false);
        }
        const texts = [step.correct.math, ...step.distractors.map((d) => d.math)];
        expect(new Set(texts).size).toBe(texts.length);
        prev = step.correct.math;
      }
      expect(sameSet(solutionSet(prev), solutionSet(twin.start))).toBe(true);
    });
  }
});
