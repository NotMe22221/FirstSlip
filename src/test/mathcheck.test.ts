import { describe, expect, it } from 'vitest';
import { GRID, parseExpression, parseStatement, sameSet, solutionSet, stepIsValid } from '../lib/mathcheck';

describe('expression parser', () => {
  const at = (src: string, x: number) => parseExpression(src)(x);

  it('handles implicit multiplication and signs', () => {
    expect(at('-2(x - 3)', 1)).toBe(4);
    expect(at('-2x', 5)).toBe(-10);
    expect(at('(x - 1)(x - 8)', 3)).toBe(-10);
    expect(at('5 - 2(x + 4)', 0)).toBe(-3);
  });

  it('applies powers before unary minus', () => {
    expect(at('-x^2', 3)).toBe(-9);
    expect(at('x^2 - 6x + 9', 3)).toBe(0);
  });

  it('evaluates square roots, with NaN outside the domain', () => {
    expect(at('sqrt(x + 9)', 7)).toBe(4);
    expect(Number.isNaN(at('sqrt(x)', -1))).toBe(true);
  });

  it('rejects anything outside the small grammar (no eval of arbitrary input)', () => {
    expect(() => parseStatement('alert(1) = 2')).toThrow();
    expect(() => parseStatement('x + 1')).toThrow(); // no relation
    expect(() => parseStatement('x = = 2')).toThrow();
    expect(() => parseStatement('y = 2')).toThrow();
    expect(() => parseStatement('(x = 2')).toThrow();
  });
});

describe('statements and solution sets', () => {
  it('solves simple equations on the grid', () => {
    const s = solutionSet('-2(x - 3) = 10');
    expect(GRID.filter((_, i) => s[i])).toEqual([-2]);
  });

  it('handles strict vs non-strict boundaries', () => {
    const lt = solutionSet('x < 3');
    const le = solutionSet('x <= 3');
    const le2 = solutionSet('x ≤ 3');
    expect(sameSet(lt, le)).toBe(false);
    expect(sameSet(le, le2)).toBe(true);
  });

  it('handles compound inequalities and "or"', () => {
    const c = solutionSet('-1 < 2x + 3 <= 9');
    expect(sameSet(c, solutionSet('-2 < x <= 3'))).toBe(true);
    const o = solutionSet('x = 0 or x = 7');
    expect(GRID.filter((_, i) => o[i])).toEqual([0, 7]);
  });

  it('treats squaring as one-way and checking as filtering to the original answer', () => {
    const orig = solutionSet('sqrt(x + 9) = x - 3');
    const squared = solutionSet('x + 9 = x^2 - 6x + 9');
    expect(stepIsValid(orig, squared, 'square', orig)).toBe(true);
    expect(stepIsValid(orig, squared, 'equiv', orig)).toBe(false);
    expect(stepIsValid(squared, solutionSet('x = 7'), 'check', orig)).toBe(true);
    expect(stepIsValid(squared, solutionSet('x = 0 or x = 7'), 'check', orig)).toBe(false);
  });

  it('"no solution" is the empty set', () => {
    expect(solutionSet('no solution').some(Boolean)).toBe(false);
  });
});
