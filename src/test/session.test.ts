import { describe, expect, it } from 'vitest';
import { PROBLEMS, getProblem } from '../data/problems';
import {
  STORAGE_KEY,
  appReducer,
  gradeSpot,
  initialProgress,
  loadProgress,
  orderOptions,
  permutation,
  saveProgress,
  spotFeedback,
  type AppAction,
  type Progress,
} from '../lib/session';
import type { Problem } from '../lib/types';
import { computeFirstError } from '../lib/verify';

const starter = getProblem('starter')!;
const valid = getProblem('dist-valid')!;
const lateSlip = getProblem('dist-both-sides')!; // slip on line 4 (index 3)

const NOW = () => '2026-12-17T12:00:00.000Z';
const run = (state: Progress, ...actions: AppAction[]) => actions.reduce((s, a) => appReducer(s, a, NOW), state);

/** Actions that finish a problem with no wrong picks. */
function perfectRun(p: Problem): AppAction[] {
  const acts: AppAction[] = [{ type: 'spot', choice: p.firstError ?? 'valid' }, { type: 'continue' }];
  if (p.fix && p.twin) {
    acts.push({ type: 'fix', math: p.fix.correct.math }, { type: 'continue' });
    for (const st of p.twin.steps) acts.push({ type: 'twin', math: st.correct.math });
    acts.push({ type: 'continue' });
  }
  return acts;
}

describe('first-error detection (grading the learner’s pick)', () => {
  it('the starter: line 2 (−2x − 6 = 10) is the first slip', () => {
    expect(gradeSpot(starter, 1)).toBe('found');
    expect(spotFeedback(starter, 1)).toMatch(/−2 times −3 is \+6/);
  });

  it('the "found" message is a proper sentence for every problem', () => {
    for (const p of PROBLEMS) {
      if (p.firstError === null) continue;
      expect(spotFeedback(p, p.firstError)).toMatch(/^Yes, line \d+ is the first slip\. [^a-z]/);
    }
  });

  it('a later line is explained as following from the line above, without revealing the slip', () => {
    for (const i of [2, 3]) {
      expect(gradeSpot(starter, i)).toBe('follows');
      const fb = spotFeedback(starter, i);
      expect(fb).toMatch(new RegExp(`Line ${i + 1} follows from line ${i}`));
      expect(fb).toMatch(/Try again/);
      expect(fb).not.toMatch(/Slip/);
      expect(fb).not.toMatch(/\+6/);
    }
  });

  it('a line before a late slip is also "follows"', () => {
    expect(gradeSpot(lateSlip, 1)).toBe('follows');
    expect(gradeSpot(lateSlip, 2)).toBe('follows');
    expect(gradeSpot(lateSlip, 3)).toBe('found');
    expect(gradeSpot(lateSlip, 4)).toBe('follows');
  });

  it('"All steps are valid" is wrong when there is a slip, and the hint gives no location', () => {
    expect(gradeSpot(starter, 'valid')).toBe('not-all-valid');
    expect(spotFeedback(starter, 'valid')).not.toMatch(/line \d/i);
  });

  it('the given problem (line 1) and out-of-range lines cannot be picked', () => {
    expect(() => gradeSpot(starter, 0)).toThrow();
    expect(() => gradeSpot(starter, 4)).toThrow();
  });

  it('grading agrees with the math checker for every line of every problem', () => {
    for (const p of PROBLEMS) {
      const first = computeFirstError(p);
      for (let i = 1; i < p.lines.length; i++) {
        expect(gradeSpot(p, i), `${p.id} line ${i}`).toBe(i === first ? 'found' : 'follows');
      }
      expect(gradeSpot(p, 'valid')).toBe(first === null ? 'all-valid-correct' : 'not-all-valid');
    }
  });

  it('the checker catches a deliberately wrong key', () => {
    const tampered: Problem = { ...starter, firstError: 2 };
    expect(computeFirstError(tampered)).not.toBe(tampered.firstError);
    const brokenValid: Problem = {
      ...valid,
      lines: valid.lines.map((l, i) => (i === 4 ? { ...l, math: '4x = 3' } : l)),
    };
    expect(computeFirstError(brokenValid)).toBe(4);
  });
});

describe('valid solutions', () => {
  it('picking "All steps are valid" on a correct example finishes it with no fix or twin', () => {
    let s = run(initialProgress(), { type: 'goto', problemId: valid.id });
    s = run(s, { type: 'spot', choice: 'valid' });
    expect(spotFeedback(valid, 'valid')).toMatch(/every line follows/i);
    s = run(s, { type: 'continue' });
    expect(s.session.phase).toBe('done');
    expect(s.history[valid.id]).toEqual([
      { attempt: 1, spotWrong: 0, fixWrong: null, twinWrong: null, finishedAt: NOW() },
    ]);
  });

  it('picking any line of a correct example says it follows and lets them try again', () => {
    let s = run(initialProgress(), { type: 'goto', problemId: valid.id });
    s = run(s, { type: 'spot', choice: 3 });
    expect(s.session.phase).toBe('spot');
    expect(run(s, { type: 'continue' }).session.phase).toBe('spot'); // can't skip ahead
    s = run(s, { type: 'spot', choice: 'valid' }, { type: 'continue' });
    expect(s.history[valid.id][0].spotWrong).toBe(1);
  });
});

describe('the full flow: find → fix → same trap again', () => {
  it('does not move on until the slip is found, and does not allow skipping phases', () => {
    let s = initialProgress();
    s = run(s, { type: 'continue' }, { type: 'fix', math: starter.fix!.correct.math });
    expect(s.session.phase).toBe('spot');
    expect(s.session.fixPicks).toEqual([]);
    s = run(s, { type: 'spot', choice: 3 }, { type: 'spot', choice: 2 }, { type: 'spot', choice: 'valid' });
    expect(s.session.phase).toBe('spot');
    s = run(s, { type: 'spot', choice: 1 }, { type: 'continue' });
    expect(s.session.phase).toBe('fix');
  });

  it('records wrong picks in each phase', () => {
    const p = starter;
    const s = run(
      initialProgress(),
      { type: 'spot', choice: 3 },
      { type: 'spot', choice: 1 },
      { type: 'continue' },
      { type: 'fix', math: p.fix!.distractors[0].math },
      { type: 'fix', math: p.fix!.correct.math },
      { type: 'continue' },
      { type: 'twin', math: p.twin!.steps[0].distractors[0].math },
      { type: 'twin', math: p.twin!.steps[0].correct.math },
      { type: 'twin', math: p.twin!.steps[1].correct.math },
      { type: 'twin', math: p.twin!.steps[2].distractors[1].math },
      { type: 'twin', math: p.twin!.steps[2].correct.math },
      { type: 'continue' },
    );
    expect(s.session.phase).toBe('done');
    expect(s.history.starter).toEqual([{ attempt: 1, spotWrong: 1, fixWrong: 1, twinWrong: 2, finishedAt: NOW() }]);
  });

  it('every problem can be finished with a perfect run', () => {
    for (const p of PROBLEMS) {
      const s = run(initialProgress(), { type: 'goto', problemId: p.id }, ...perfectRun(p));
      expect(s.session.phase, p.id).toBe('done');
      const r = s.history[p.id][0];
      expect(r.spotWrong).toBe(0);
      expect(r.fixWrong).toBe(p.fix ? 0 : null);
      expect(r.twinWrong).toBe(p.twin ? 0 : null);
    }
  });

  it('ignores unknown or repeated picks', () => {
    let s = run(initialProgress(), { type: 'spot', choice: 2 });
    const again = run(s, { type: 'spot', choice: 2 });
    expect(again.session.spotPicks).toEqual([2]);
    s = run(s, { type: 'spot', choice: 1 }, { type: 'continue' }, { type: 'fix', math: 'x = 999' });
    expect(s.session.fixPicks).toEqual([]);
  });
});

describe('retakes', () => {
  it('a retake starts a fresh attempt and keeps the earlier record', () => {
    let s = run(initialProgress(), { type: 'spot', choice: 3 }, ...perfectRun(starter));
    expect(s.history.starter).toHaveLength(1);
    s = run(s, { type: 'retake' });
    expect(s.session).toMatchObject({ problemId: 'starter', attempt: 2, phase: 'spot', spotPicks: [] });
    s = run(s, ...perfectRun(starter));
    expect(s.history.starter.map((r) => [r.attempt, r.spotWrong])).toEqual([
      [1, 1],
      [2, 0],
    ]);
  });

  it('a retake reshuffles the answer options (so position can’t be memorised) but keeps the same key', () => {
    const p = starter;
    const a = orderOptions(p.fix!, `${p.id}#1#fix`).map((o) => o.math);
    const b = orderOptions(p.fix!, `${p.id}#2#fix`).map((o) => o.math);
    expect([...a].sort()).toEqual([...b].sort());
    expect(orderOptions(p.fix!, 'seed').filter((o) => o.correct)).toHaveLength(1);
  });

  it('the correct option is not always in the same position across problems', () => {
    const positions = new Set(
      PROBLEMS.filter((p) => p.fix).map((p) => orderOptions(p.fix!, `${p.id}#1#fix`).findIndex((o) => o.correct)),
    );
    expect(positions.size).toBeGreaterThan(1);
  });

  it('permutation is a real permutation', () => {
    for (const n of [2, 3, 4, 5]) expect([...permutation(n, `s${n}`)].sort()).toEqual([...Array(n).keys()]);
  });

  it('"next" goes to the following problem and wraps around', () => {
    let s = run(initialProgress(), { type: 'next' });
    expect(s.session.problemId).toBe(PROBLEMS[1].id);
    s = run(s, { type: 'goto', problemId: PROBLEMS[PROBLEMS.length - 1].id }, { type: 'next' });
    expect(s.session.problemId).toBe(PROBLEMS[0].id);
  });
});

describe('saving progress locally', () => {
  function memoryStorage() {
    const m = new Map<string, string>();
    return {
      getItem: (k: string) => m.get(k) ?? null,
      setItem: (k: string, v: string) => void m.set(k, v),
      raw: m,
    };
  }

  it('round-trips history and an in-progress session', () => {
    const st = memoryStorage();
    let s = run(initialProgress(), ...perfectRun(starter), { type: 'next' }, { type: 'spot', choice: 3 });
    saveProgress(st, s);
    const loaded = loadProgress(st);
    expect(loaded).toEqual(s);
    s = run(loaded, { type: 'spot', choice: 1 }, { type: 'continue' });
    expect(s.session.phase).toBe('fix');
  });

  it('restores a session in the middle of the twin problem', () => {
    const st = memoryStorage();
    const p = starter;
    const s = run(
      initialProgress(),
      { type: 'spot', choice: 1 },
      { type: 'continue' },
      { type: 'fix', math: p.fix!.correct.math },
      { type: 'continue' },
      { type: 'twin', math: p.twin!.steps[0].correct.math },
    );
    saveProgress(st, s);
    expect(loadProgress(st)).toEqual(s);
  });

  it('falls back to a fresh start on missing, corrupt or tampered data', () => {
    const st = memoryStorage();
    expect(loadProgress(st)).toEqual(initialProgress());
    st.setItem(STORAGE_KEY, '{not json');
    expect(loadProgress(st)).toEqual(initialProgress());
    st.setItem(STORAGE_KEY, JSON.stringify({ version: 99 }));
    expect(loadProgress(st)).toEqual(initialProgress());
    // A save that claims the twin is done without any picks is replayed, not trusted.
    st.setItem(
      STORAGE_KEY,
      JSON.stringify({
        version: 1,
        session: { problemId: 'starter', attempt: 1, phase: 'done', spotPicks: [], fixPicks: [], twinStep: 9, twinPicks: [] },
        history: { starter: [{ bogus: true }], nope: [] },
      }),
    );
    const loaded = loadProgress(st);
    expect(loaded.session.phase).toBe('spot');
    expect(loaded.history).toEqual({ starter: [] });
  });

  it('keeps working when storage throws', () => {
    expect(() =>
      saveProgress(
        {
          setItem: () => {
            throw new Error('quota');
          },
        },
        initialProgress(),
      ),
    ).not.toThrow();
    expect(
      loadProgress({
        getItem: () => {
          throw new Error('blocked');
        },
      }),
    ).toEqual(initialProgress());
  });
});
