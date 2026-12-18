/**
 * A tiny, closed math checker for FirstSlip's OWN fixed problem strings.
 *
 * It is NOT a general evaluator and never runs `eval` or `new Function`.
 * Learners never type math in this app; they only click lines. This module
 * exists so the tests can prove every answer key is mathematically right.
 *
 * Supported grammar (one variable, x):
 *   statement  := "no solution" | chain ("or" chain)*
 *   chain      := expr (rel expr)+          e.g. -1 < 2x + 3 ≤ 9
 *   rel        := = | < | > | <= | >= | ≤ | ≥
 *   expr       := term (("+" | "-") term)*
 *   term       := unary (("*" | "/" | implicit) unary)*
 *   unary      := "-" unary | power
 *   power      := primary ("^" unary)?
 *   primary    := number | x | "(" expr ")" | "sqrt(" expr ")"
 * Implicit multiplication is allowed before x, "(" and sqrt: 2x, 3(x - 1), (x - 1)(x - 8).
 */

export type Fn = (x: number) => number;
export type Predicate = (x: number) => boolean;
export type Rel = '=' | '<' | '>' | '<=' | '>=';

type Token =
  | { t: 'num'; v: number }
  | { t: 'x' }
  | { t: 'op'; v: '+' | '-' | '*' | '/' | '^' }
  | { t: 'lp' }
  | { t: 'rp' }
  | { t: 'sqrt' }
  | { t: 'rel'; v: Rel }
  | { t: 'or' };

const EPS = 1e-9;

export function tokenize(src: string): Token[] {
  const out: Token[] = [];
  let i = 0;
  while (i < src.length) {
    const c = src[i];
    if (c === ' ') {
      i++;
      continue;
    }
    if (/[0-9.]/.test(c)) {
      let j = i;
      while (j < src.length && /[0-9.]/.test(src[j])) j++;
      const v = Number(src.slice(i, j));
      if (!Number.isFinite(v)) throw new Error(`Bad number in "${src}"`);
      out.push({ t: 'num', v });
      i = j;
      continue;
    }
    if (src.startsWith('sqrt', i)) {
      out.push({ t: 'sqrt' });
      i += 4;
      continue;
    }
    if (src.startsWith('or', i)) {
      out.push({ t: 'or' });
      i += 2;
      continue;
    }
    if (c === 'x') {
      out.push({ t: 'x' });
      i++;
      continue;
    }
    if (c === '−') {
      out.push({ t: 'op', v: '-' });
      i++;
      continue;
    }
    if ('+-*/^'.includes(c)) {
      out.push({ t: 'op', v: c as '+' | '-' | '*' | '/' | '^' });
      i++;
      continue;
    }
    if (c === '(') {
      out.push({ t: 'lp' });
      i++;
      continue;
    }
    if (c === ')') {
      out.push({ t: 'rp' });
      i++;
      continue;
    }
    if (c === '≤') {
      out.push({ t: 'rel', v: '<=' });
      i++;
      continue;
    }
    if (c === '≥') {
      out.push({ t: 'rel', v: '>=' });
      i++;
      continue;
    }
    if (c === '<' || c === '>') {
      if (src[i + 1] === '=') {
        out.push({ t: 'rel', v: c === '<' ? '<=' : '>=' });
        i += 2;
      } else {
        out.push({ t: 'rel', v: c });
        i++;
      }
      continue;
    }
    if (c === '=') {
      out.push({ t: 'rel', v: '=' });
      i++;
      continue;
    }
    throw new Error(`Unexpected character "${c}" in "${src}"`);
  }
  return out;
}

class Parser {
  private pos = 0;
  constructor(
    private readonly toks: Token[],
    private readonly src: string,
  ) {}

  private peek(): Token | undefined {
    return this.toks[this.pos];
  }

  private fail(msg: string): never {
    throw new Error(`${msg} in "${this.src}"`);
  }

  private expect(t: Token['t']): Token {
    const tok = this.toks[this.pos];
    if (!tok || tok.t !== t) this.fail(`Expected ${t}`);
    this.pos++;
    return tok;
  }

  done(): boolean {
    return this.pos >= this.toks.length;
  }

  statement(): Predicate {
    const parts: Predicate[] = [this.chain()];
    while (this.peek()?.t === 'or') {
      this.pos++;
      parts.push(this.chain());
    }
    if (!this.done()) this.fail('Unexpected trailing input');
    return (x) => parts.some((p) => p(x));
  }

  private chain(): Predicate {
    const exprs: Fn[] = [this.expr()];
    const rels: Rel[] = [];
    while (this.peek()?.t === 'rel') {
      rels.push((this.toks[this.pos++] as { t: 'rel'; v: Rel }).v);
      exprs.push(this.expr());
    }
    if (rels.length === 0) this.fail('Expected a relation (=, <, >, ≤, ≥)');
    return (x) => {
      const vals = exprs.map((f) => f(x));
      return rels.every((r, k) => compare(vals[k], r, vals[k + 1]));
    };
  }

  expr(): Fn {
    let left = this.term();
    for (;;) {
      const tok = this.peek();
      if (tok?.t === 'op' && (tok.v === '+' || tok.v === '-')) {
        this.pos++;
        const right = this.term();
        const l = left;
        left = tok.v === '+' ? (x) => l(x) + right(x) : (x) => l(x) - right(x);
      } else return left;
    }
  }

  private term(): Fn {
    let left = this.unary();
    for (;;) {
      const tok = this.peek();
      if (tok?.t === 'op' && (tok.v === '*' || tok.v === '/')) {
        this.pos++;
        const right = this.unary();
        const l = left;
        left = tok.v === '*' ? (x) => l(x) * right(x) : (x) => l(x) / right(x);
      } else if (tok && (tok.t === 'x' || tok.t === 'lp' || tok.t === 'sqrt')) {
        const right = this.power();
        const l = left;
        left = (x) => l(x) * right(x);
      } else return left;
    }
  }

  private unary(): Fn {
    const tok = this.peek();
    if (tok?.t === 'op' && tok.v === '-') {
      this.pos++;
      const inner = this.unary();
      return (x) => -inner(x);
    }
    return this.power();
  }

  private power(): Fn {
    const base = this.primary();
    const tok = this.peek();
    if (tok?.t === 'op' && tok.v === '^') {
      this.pos++;
      const exp = this.unary();
      return (x) => Math.pow(base(x), exp(x));
    }
    return base;
  }

  private primary(): Fn {
    const tok = this.peek();
    if (!tok) this.fail('Unexpected end');
    if (tok.t === 'num') {
      this.pos++;
      const v = tok.v;
      return () => v;
    }
    if (tok.t === 'x') {
      this.pos++;
      return (x) => x;
    }
    if (tok.t === 'lp') {
      this.pos++;
      const inner = this.expr();
      this.expect('rp');
      return inner;
    }
    if (tok.t === 'sqrt') {
      this.pos++;
      this.expect('lp');
      const inner = this.expr();
      this.expect('rp');
      // A negative radicand gives NaN, and every comparison with NaN is false,
      // so points outside the domain are never solutions.
      return (x) => Math.sqrt(inner(x));
    }
    return this.fail('Unexpected token');
  }
}

export function compare(a: number, rel: Rel, b: number): boolean {
  if (!Number.isFinite(a) || !Number.isFinite(b)) return false;
  switch (rel) {
    case '=':
      return Math.abs(a - b) <= EPS;
    case '<':
      return a < b - EPS;
    case '>':
      return a > b + EPS;
    case '<=':
      return a <= b + EPS;
    case '>=':
      return a >= b - EPS;
  }
}

/** Parse one of our fixed statements into a predicate on x. Throws on anything unexpected. */
export function parseStatement(src: string): Predicate {
  if (src.trim() === 'no solution') return () => false;
  return new Parser(tokenize(src), src).statement();
}

/** Parse an expression (no relation). Used by the parser tests. */
export function parseExpression(src: string): Fn {
  const p = new Parser(tokenize(src), src);
  const f = p.expr();
  if (!p.done()) throw new Error(`Unexpected trailing input in "${src}"`);
  return f;
}

/**
 * Sample grid: every multiple of 1/12 from -30 to 30. All answers in the
 * problem bank (integers, halves, thirds, quarters) and all inequality
 * boundaries land exactly on this grid, so the sets can be compared.
 */
export const GRID: readonly number[] = Array.from({ length: 721 }, (_, i) => (i - 360) / 12);

export type SolutionSet = boolean[];

export function solutionSet(src: string): SolutionSet {
  const p = parseStatement(src);
  return GRID.map((x) => p(x));
}

export function sameSet(a: SolutionSet, b: SolutionSet): boolean {
  return a.every((v, i) => v === b[i]);
}

/** Every solution of `a` is a solution of `b`. */
export function implies(a: SolutionSet, b: SolutionSet): boolean {
  return a.every((v, i) => !v || b[i]);
}

export function isEmpty(a: SolutionSet): boolean {
  return a.every((v) => !v);
}

/** Readable list of grid points in a set (for test failure messages). */
export function describeSet(a: SolutionSet, max = 8): string {
  const pts = GRID.filter((_, i) => a[i]);
  if (pts.length === 0) return '{}';
  if (pts.length > max) return `{${pts[0]} … ${pts[pts.length - 1]} (${pts.length} points)}`;
  return `{${pts.join(', ')}}`;
}

/**
 * How a line is allowed to relate to the line above it.
 *  - equiv:  same solution set (ordinary algebra steps)
 *  - square: squaring both sides; every old solution must survive (new ones may appear)
 *  - check:  plugging candidates back in; keeps only real solutions of the ORIGINAL problem
 */
export type StepKind = 'equiv' | 'square' | 'check';

export function stepIsValid(
  prev: SolutionSet,
  next: SolutionSet,
  kind: StepKind,
  original: SolutionSet,
): boolean {
  switch (kind) {
    case 'equiv':
      return sameSet(prev, next);
    case 'square':
      return implies(prev, next);
    case 'check':
      return implies(next, prev) && sameSet(next, original);
  }
}
