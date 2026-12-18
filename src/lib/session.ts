import { PROBLEMS, getProblem } from '../data/problems';
import type { Option, Problem } from './types';

// ─── Grading the "find the first slip" step ─────────────────────────────────

/** A line index (1 … lines.length-1) or the "All steps are valid" choice. */
export type SpotChoice = number | 'valid';

export type SpotResult =
  | 'found' // picked the first wrong line
  | 'follows' // picked a line that follows from the line above
  | 'not-all-valid' // said "all valid" but there is a slip
  | 'all-valid-correct'; // said "all valid" and that is right

export function gradeSpot(problem: Problem, choice: SpotChoice): SpotResult {
  if (choice === 'valid') return problem.firstError === null ? 'all-valid-correct' : 'not-all-valid';
  if (!Number.isInteger(choice) || choice < 1 || choice >= problem.lines.length) {
    throw new Error(`Line ${choice} cannot be chosen`);
  }
  return choice === problem.firstError ? 'found' : 'follows';
}

export function isSpotCorrect(result: SpotResult): boolean {
  return result === 'found' || result === 'all-valid-correct';
}

/** Lines are numbered from 1 on screen; line 1 is the given problem. */
export const lineNumber = (index: number) => index + 1;

export function spotFeedback(problem: Problem, choice: SpotChoice): string {
  const result = gradeSpot(problem, choice);
  switch (result) {
    case 'found': {
      const i = choice as number;
      const why = problem.lines[i].note.replace(/^Slip:\s*/, '');
      return `Yes, line ${lineNumber(i)} is the first slip. ${why.charAt(0).toUpperCase()}${why.slice(1)}`;
    }
    case 'follows': {
      const i = choice as number;
      return (
        `Line ${lineNumber(i)} follows from line ${lineNumber(i - 1)} above it: ${problem.lines[i].note} ` +
        `So line ${lineNumber(i)} is not the first slip. (A line can follow correctly and still carry an earlier slip.) Try again.`
      );
    }
    case 'not-all-valid':
      return 'Not quite: at least one line does not follow from the line above it. Compare each line with the one just above it, then try again.';
    case 'all-valid-correct':
      return 'Right: every line follows from the one above it.';
  }
}

// ─── Stable option order (so the right answer is not always first) ─────────

function hash(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

/** Deterministic shuffle of 0..n-1 from a seed string. */
export function permutation(n: number, seed: string): number[] {
  const out = Array.from({ length: n }, (_, i) => i);
  let s = hash(seed) || 1;
  const rand = () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  for (let i = n - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

export interface ShownOption extends Option {
  correct: boolean;
}

export function orderOptions(q: { correct: Option; distractors: Option[] }, seed: string): ShownOption[] {
  const all: ShownOption[] = [{ ...q.correct, correct: true }, ...q.distractors.map((d) => ({ ...d, correct: false }))];
  return permutation(all.length, seed).map((i) => all[i]);
}

// ─── Session: one attempt at one problem ────────────────────────────────────

export type Phase = 'spot' | 'fix' | 'twin' | 'done';

export interface Session {
  problemId: string;
  attempt: number;
  phase: Phase;
  spotPicks: SpotChoice[];
  /** Math strings picked in the fix question, in order. */
  fixPicks: string[];
  twinStep: number;
  /** Math strings picked at each twin step, in order. */
  twinPicks: string[][];
}

export function newSession(problemId: string, attempt: number): Session {
  return { problemId, attempt, phase: 'spot', spotPicks: [], fixPicks: [], twinStep: 0, twinPicks: [] };
}

function problemOf(s: Session): Problem {
  const p = getProblem(s.problemId);
  if (!p) throw new Error(`Unknown problem ${s.problemId}`);
  return p;
}

export function spotSolved(s: Session): boolean {
  const p = problemOf(s);
  return s.spotPicks.some((c) => isSpotCorrect(gradeSpot(p, c)));
}

export function fixSolved(s: Session): boolean {
  const p = problemOf(s);
  return !!p.fix && s.fixPicks.includes(p.fix.correct.math);
}

export function twinComplete(s: Session): boolean {
  const p = problemOf(s);
  return !!p.twin && s.twinStep >= p.twin.steps.length;
}

export type SessionAction =
  | { type: 'spot'; choice: SpotChoice }
  | { type: 'fix'; math: string }
  | { type: 'twin'; math: string }
  | { type: 'continue' };

export function sessionReducer(s: Session, a: SessionAction): Session {
  const p = problemOf(s);
  switch (a.type) {
    case 'spot': {
      if (s.phase !== 'spot' || spotSolved(s) || s.spotPicks.includes(a.choice)) return s;
      gradeSpot(p, a.choice); // throws on an impossible choice
      return { ...s, spotPicks: [...s.spotPicks, a.choice] };
    }
    case 'fix': {
      if (s.phase !== 'fix' || !p.fix || fixSolved(s) || s.fixPicks.includes(a.math)) return s;
      const known = [p.fix.correct, ...p.fix.distractors].some((o) => o.math === a.math);
      if (!known) return s;
      return { ...s, fixPicks: [...s.fixPicks, a.math] };
    }
    case 'twin': {
      if (s.phase !== 'twin' || !p.twin || twinComplete(s)) return s;
      const step = p.twin.steps[s.twinStep];
      const picks = s.twinPicks[s.twinStep] ?? [];
      if (picks.includes(a.math)) return s;
      const known = [step.correct, ...step.distractors].some((o) => o.math === a.math);
      if (!known) return s;
      const twinPicks = [...s.twinPicks];
      twinPicks[s.twinStep] = [...picks, a.math];
      const twinStep = a.math === step.correct.math ? s.twinStep + 1 : s.twinStep;
      return { ...s, twinPicks, twinStep };
    }
    case 'continue': {
      if (s.phase === 'spot' && spotSolved(s)) return { ...s, phase: p.firstError === null ? 'done' : 'fix' };
      if (s.phase === 'fix' && fixSolved(s)) return { ...s, phase: 'twin' };
      if (s.phase === 'twin' && twinComplete(s)) return { ...s, phase: 'done' };
      return s;
    }
  }
}

// ─── Attempt records and saved progress ─────────────────────────────────────

export interface AttemptRecord {
  attempt: number;
  /** Wrong picks before finding the first slip (0 = found on the first pick). */
  spotWrong: number;
  /** Wrong picks in the "choose the correct line" question (null for fully correct examples). */
  fixWrong: number | null;
  /** Wrong picks while solving the twin problem (null for fully correct examples). */
  twinWrong: number | null;
  finishedAt: string;
}

export function summarize(s: Session, finishedAt: string): AttemptRecord {
  const p = problemOf(s);
  const hasFollowUp = p.firstError !== null;
  return {
    attempt: s.attempt,
    spotWrong: s.spotPicks.filter((c) => !isSpotCorrect(gradeSpot(p, c))).length,
    fixWrong: hasFollowUp ? s.fixPicks.filter((m) => m !== p.fix!.correct.math).length : null,
    twinWrong: hasFollowUp
      ? s.twinPicks.reduce((n, picks, j) => n + picks.filter((m) => m !== p.twin!.steps[j].correct.math).length, 0)
      : null,
    finishedAt,
  };
}

export interface Progress {
  version: 1;
  session: Session;
  history: Record<string, AttemptRecord[]>;
}

export function initialProgress(): Progress {
  return { version: 1, session: newSession(PROBLEMS[0].id, 1), history: {} };
}

export type AppAction =
  | SessionAction
  | { type: 'goto'; problemId: string }
  | { type: 'retake' }
  | { type: 'next' }
  | { type: 'reset-all' };

export function appReducer(state: Progress, a: AppAction, now: () => string = () => new Date().toISOString()): Progress {
  switch (a.type) {
    case 'goto': {
      if (!getProblem(a.problemId)) return state;
      const done = state.history[a.problemId]?.length ?? 0;
      return { ...state, session: newSession(a.problemId, done + 1) };
    }
    case 'retake':
      return appReducer(state, { type: 'goto', problemId: state.session.problemId }, now);
    case 'next': {
      const i = PROBLEMS.findIndex((p) => p.id === state.session.problemId);
      const nextId = PROBLEMS[(i + 1) % PROBLEMS.length].id;
      return appReducer(state, { type: 'goto', problemId: nextId }, now);
    }
    case 'reset-all':
      return initialProgress();
    default: {
      const session = sessionReducer(state.session, a);
      if (session === state.session) return state;
      if (session.phase === 'done' && state.session.phase !== 'done') {
        const id = session.problemId;
        const record = summarize(session, now());
        return { ...state, session, history: { ...state.history, [id]: [...(state.history[id] ?? []), record] } };
      }
      return { ...state, session };
    }
  }
}

// ─── Local storage (no server, no account) ──────────────────────────────────

export const STORAGE_KEY = 'firstslip.progress.v1';

function isRecord(x: unknown): x is AttemptRecord {
  if (typeof x !== 'object' || x === null) return false;
  const r = x as Record<string, unknown>;
  const numOrNull = (v: unknown) => v === null || typeof v === 'number';
  return (
    typeof r.attempt === 'number' &&
    typeof r.spotWrong === 'number' &&
    numOrNull(r.fixWrong) &&
    numOrNull(r.twinWrong) &&
    typeof r.finishedAt === 'string'
  );
}

/** Rebuild a session by replaying its picks, so a tampered or stale save can't put the app in an impossible state. */
function replaySession(raw: unknown): Session | null {
  if (typeof raw !== 'object' || raw === null) return null;
  const r = raw as Record<string, unknown>;
  if (typeof r.problemId !== 'string' || !getProblem(r.problemId)) return null;
  const attempt = typeof r.attempt === 'number' && r.attempt >= 1 ? Math.floor(r.attempt) : 1;
  let s = newSession(r.problemId, attempt);
  try {
    for (const c of Array.isArray(r.spotPicks) ? r.spotPicks : []) {
      if (c === 'valid' || typeof c === 'number') s = sessionReducer(s, { type: 'spot', choice: c });
    }
    const targetPhase = r.phase;
    if (targetPhase === 'fix' || targetPhase === 'twin' || targetPhase === 'done') s = sessionReducer(s, { type: 'continue' });
    for (const m of Array.isArray(r.fixPicks) ? r.fixPicks : []) {
      if (typeof m === 'string') s = sessionReducer(s, { type: 'fix', math: m });
    }
    if (targetPhase === 'twin' || (targetPhase === 'done' && s.phase === 'fix')) s = sessionReducer(s, { type: 'continue' });
    const twin = Array.isArray(r.twinPicks) ? r.twinPicks : [];
    for (const step of twin) {
      for (const m of Array.isArray(step) ? step : []) {
        if (typeof m === 'string') s = sessionReducer(s, { type: 'twin', math: m });
      }
    }
    if (targetPhase === 'done') s = sessionReducer(s, { type: 'continue' });
  } catch {
    return newSession(r.problemId, attempt);
  }
  return s;
}

export function loadProgress(storage: Pick<Storage, 'getItem'>): Progress {
  try {
    const text = storage.getItem(STORAGE_KEY);
    if (!text) return initialProgress();
    const raw = JSON.parse(text) as Record<string, unknown>;
    if (raw.version !== 1) return initialProgress();
    const history: Record<string, AttemptRecord[]> = {};
    if (typeof raw.history === 'object' && raw.history !== null) {
      for (const [id, list] of Object.entries(raw.history as Record<string, unknown>)) {
        if (getProblem(id) && Array.isArray(list)) history[id] = list.filter(isRecord);
      }
    }
    const session = replaySession(raw.session) ?? initialProgress().session;
    return { version: 1, session, history };
  } catch {
    return initialProgress();
  }
}

export function saveProgress(storage: Pick<Storage, 'setItem'>, p: Progress): void {
  try {
    storage.setItem(STORAGE_KEY, JSON.stringify(p));
  } catch {
    // Storage full or blocked (e.g. private mode): the app still works, it just won't remember.
  }
}
