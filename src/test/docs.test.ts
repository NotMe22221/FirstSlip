import md from '../../docs/WRITEUP_DRAFT.md?raw';
import { describe, expect, it } from 'vitest';
import { PROBLEMS } from '../data/problems';
import { TOPIC_LABEL } from '../lib/types';

// Keeps the write-up's trap catalog honest: it must match the problem bank exactly.
describe('write-up trap catalog', () => {
  const section = md.split('### Trap catalog')[1].split('\n## ')[0];
  const rows = section
    .split('\n')
    .filter((l) => /^\| \d+ \|/.test(l))
    .map((l) => l.split('|').map((c) => c.trim()).filter(Boolean));

  it('has one row per problem, in order, with the right topic, trap and slip line', () => {
    expect(rows).toHaveLength(PROBLEMS.length);
    PROBLEMS.forEach((p, i) => {
      const [num, topic, trap, line] = rows[i];
      expect(num).toBe(String(i + 1));
      expect(topic).toBe(TOPIC_LABEL[p.topic]);
      if (p.firstError === null) {
        expect(trap).toMatch(/^None/);
        expect(line).toBe('—');
      } else {
        expect(trap.startsWith(p.trap!), `${p.id}: "${trap}"`).toBe(true);
        expect(line).toBe(String(p.firstError + 1));
      }
    });
  });
});
