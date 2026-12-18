import type { ReactNode } from 'react';

/**
 * Render one of our fixed math strings with nicer symbols:
 *   -  → − (real minus sign)      <= → ≤     >= → ≥     * → ·
 *   ^2 → superscript              sqrt(…) → √ with a bar over the radicand
 * This only reformats text for display; nothing is evaluated.
 */
export function MathText({ math, label }: { math: string; label?: string }) {
  return (
    <span className="math">
      {label && <span className="math-label">{label} </span>}
      {render(math.replace(/<=/g, '≤').replace(/>=/g, '≥'), 'm')}
    </span>
  );
}

function render(src: string, key: string): ReactNode[] {
  const out: ReactNode[] = [];
  let text = '';
  let n = 0;
  const flush = () => {
    if (text) out.push(text);
    text = '';
  };
  for (let i = 0; i < src.length; ) {
    if (src.startsWith('sqrt(', i)) {
      const close = matchParen(src, i + 4);
      flush();
      const inner = src.slice(i + 5, close);
      out.push(
        <span className="radical" key={`${key}-r${n++}`}>
          <span className="sr-only">square root of (</span>
          <span className="radical-sign" aria-hidden="true">
            √
          </span>
          <span className="radicand">{render(inner, `${key}-${n}`)}</span>
          <span className="sr-only">)</span>
        </span>,
      );
      i = close + 1;
      continue;
    }
    const c = src[i];
    if (c === '^') {
      let j = i + 1;
      while (j < src.length && /[0-9]/.test(src[j])) j++;
      flush();
      out.push(<sup key={`${key}-s${n++}`}>{src.slice(i + 1, j)}</sup>);
      i = j;
      continue;
    }
    text += c === '-' ? '−' : c === '*' ? '·' : c;
    i++;
  }
  flush();
  return out;
}

function matchParen(src: string, open: number): number {
  let depth = 0;
  for (let i = open; i < src.length; i++) {
    if (src[i] === '(') depth++;
    else if (src[i] === ')') {
      depth--;
      if (depth === 0) return i;
    }
  }
  throw new Error(`Unbalanced brackets in "${src}"`);
}
