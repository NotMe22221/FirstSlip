import { PROBLEMS } from '../data/problems';
import type { AttemptRecord } from '../lib/session';
import { TOPIC_LABEL } from '../lib/types';

function cell(r: AttemptRecord | undefined) {
  if (!r) return '—';
  const parts = [`slip: ${r.spotWrong} wrong`];
  if (r.fixWrong !== null) parts.push(`fix: ${r.fixWrong}`);
  if (r.twinWrong !== null) parts.push(`new problem: ${r.twinWrong}`);
  return parts.join(' · ');
}

export function Results({
  history,
  onOpen,
  onReset,
}: {
  history: Record<string, AttemptRecord[]>;
  onOpen: (id: string) => void;
  onReset: () => void;
}) {
  const any = Object.values(history).some((l) => l.length > 0);
  return (
    <section className="page results" aria-labelledby="results-heading">
      <h2 id="results-heading">My progress</h2>
      <p className="instructions">
        Counts of wrong picks before the right one, for your first and latest finished attempt. These are saved only in
        this browser.
      </p>
      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th scope="col">#</th>
              <th scope="col">Topic</th>
              <th scope="col">Attempts</th>
              <th scope="col">First attempt</th>
              <th scope="col">Latest attempt</th>
            </tr>
          </thead>
          <tbody>
            {PROBLEMS.map((p, i) => {
              const list = history[p.id] ?? [];
              return (
                <tr key={p.id}>
                  <td>
                    <button type="button" className="link" onClick={() => onOpen(p.id)}>
                      {i + 1}
                    </button>
                  </td>
                  <td>{TOPIC_LABEL[p.topic]}</td>
                  <td>{list.length}</td>
                  <td>{cell(list[0])}</td>
                  <td>{list.length > 1 ? cell(list[list.length - 1]) : '—'}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      {any && (
        <button
          type="button"
          className="danger"
          onClick={() => {
            if (window.confirm('Erase all saved progress in this browser?')) onReset();
          }}
        >
          Reset all progress
        </button>
      )}
    </section>
  );
}
