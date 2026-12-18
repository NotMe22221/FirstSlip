import { solutionSet, stepIsValid, type SolutionSet, type StepKind } from './mathcheck';
import type { Problem } from './types';

/**
 * Recompute, from the math alone, the index of the first line that does not
 * follow from the line above it. Returns null when every line is valid.
 * Used by the tests to check the hand-written answer keys.
 */
export function computeFirstError(problem: Problem): number | null {
  const sets = problem.lines.map((l) => solutionSet(l.math));
  const original = sets[0];
  for (let i = 1; i < problem.lines.length; i++) {
    const kind: StepKind = problem.lines[i].kind ?? 'equiv';
    if (!stepIsValid(sets[i - 1], sets[i], kind, original)) return i;
  }
  return null;
}

/** True if `candidate` is a valid next line after `prev`, under `kind`, for a problem starting at `start`. */
export function isValidNextLine(prev: string, candidate: string, kind: StepKind, start: string): boolean {
  const p: SolutionSet = solutionSet(prev);
  const c: SolutionSet = solutionSet(candidate);
  return stepIsValid(p, c, kind, solutionSet(start));
}
