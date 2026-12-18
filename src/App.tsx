import { useEffect, useReducer, useRef, useState } from 'react';
import { PROBLEMS, getProblem } from './data/problems';
import { Lesson, fixOptions, latestFeedback, twinOptions } from './components/Lesson';
import { Results } from './components/Results';
import {
  appReducer,
  fixSolved,
  loadProgress,
  saveProgress,
  spotSolved,
  twinComplete,
  type AppAction,
  type Progress,
} from './lib/session';
import { TOPIC_LABEL } from './lib/types';

type View = 'lesson' | 'results';

function reducer(state: Progress, a: AppAction) {
  return appReducer(state, a);
}

/** localStorage, or a do-nothing stand-in when the browser blocks it (some private modes do). */
function browserStorage(): Pick<Storage, 'getItem' | 'setItem'> {
  try {
    const st = window.localStorage;
    st.getItem('firstslip.probe');
    return st;
  } catch {
    return { getItem: () => null, setItem: () => {} };
  }
}

export default function App() {
  const [storage] = useState(browserStorage);
  const [state, dispatch] = useReducer(reducer, undefined, () => loadProgress(storage));
  const [view, setView] = useState<View>('lesson');
  const [showHelp, setShowHelp] = useState(false);

  useEffect(() => saveProgress(storage, state), [state, storage]);

  const s = state.session;

  // When the learner moves to another problem or a retake, put keyboard focus on the new
  // problem's heading, so shortcuts work straight away (not on first load).
  const attemptKey = `${s.problemId}#${s.attempt}`;
  const prevAttemptKey = useRef(attemptKey);
  useEffect(() => {
    if (prevAttemptKey.current === attemptKey) return;
    prevAttemptKey.current = attemptKey;
    document.getElementById('problem-heading')?.focus();
  }, [attemptKey]);
  const problem = getProblem(s.problemId)!;
  const completed = PROBLEMS.filter((p) => (state.history[p.id]?.length ?? 0) > 0).length;

  // Keyboard support. Buttons already work with Tab + Enter/Space; these are shortcuts.
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'SELECT' || tag === 'INPUT' || tag === 'TEXTAREA') return;
      const key = e.key.toLowerCase();
      if (key === '?') {
        setShowHelp((h) => !h);
        return;
      }
      if (view !== 'lesson') return;

      if (key === 'arrowdown' || key === 'arrowup') {
        const buttons = Array.from(document.querySelectorAll<HTMLButtonElement>('[data-choice]:not(:disabled)'));
        if (buttons.length === 0) return;
        e.preventDefault();
        const i = buttons.indexOf(document.activeElement as HTMLButtonElement);
        const next = key === 'arrowdown' ? (i + 1) % buttons.length : (i - 1 + buttons.length) % buttons.length;
        buttons[i === -1 ? 0 : next].focus();
        return;
      }

      if (s.phase === 'spot' && !spotSolved(s)) {
        const n = Number(key);
        if (Number.isInteger(n) && n >= 2 && n <= problem.lines.length) {
          if (!s.spotPicks.includes(n - 1)) dispatch({ type: 'spot', choice: n - 1 });
        } else if (key === 'a' && !s.spotPicks.includes('valid')) {
          dispatch({ type: 'spot', choice: 'valid' });
        }
        return;
      }

      const letter = key.length === 1 ? key.charCodeAt(0) - 97 : -1;
      if (s.phase === 'fix' && !fixSolved(s)) {
        const o = fixOptions(problem, s)[letter];
        if (o && !s.fixPicks.includes(o.math)) dispatch({ type: 'fix', math: o.math });
        return;
      }
      if (s.phase === 'twin' && !twinComplete(s)) {
        const o = twinOptions(problem, s)[letter];
        if (o && !(s.twinPicks[s.twinStep] ?? []).includes(o.math)) dispatch({ type: 'twin', math: o.math });
        return;
      }
      if (s.phase === 'done') {
        if (key === 'n') dispatch({ type: 'next' });
        if (key === 'r') dispatch({ type: 'retake' });
      }
    }
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [s, problem, view]);

  return (
    <div className="app">
      <header className="topbar">
        <div>
          <h1 className="brand">
            First<span>Slip</span>
          </h1>
          <p className="tagline">Find the first wrong line in a worked solution. Then fix it, and beat the same trap again.</p>
        </div>
        <nav className="tabs" aria-label="Views">
          <button type="button" aria-pressed={view === 'lesson'} onClick={() => setView('lesson')}>
            Practice
          </button>
          <button type="button" aria-pressed={view === 'results'} onClick={() => setView('results')}>
            My progress
          </button>
          <button type="button" aria-pressed={showHelp} onClick={() => setShowHelp((h) => !h)} aria-label="Keyboard help">
            ?
          </button>
        </nav>
      </header>

      {showHelp && (
        <aside className="help" aria-label="Keyboard shortcuts">
          <h2>Keyboard</h2>
          <ul>
            <li>
              <kbd>Tab</kbd> / <kbd>↑</kbd> <kbd>↓</kbd> move between choices; <kbd>Enter</kbd> or <kbd>Space</kbd> picks
              one.
            </li>
            <li>
              Finding the slip: press the line number (<kbd>2</kbd>, <kbd>3</kbd> …) or <kbd>A</kbd> for “All steps are
              valid”.
            </li>
            <li>
              Choosing a line: press the letter beside it (<kbd>A</kbd>–<kbd>D</kbd>).
            </li>
            <li>
              When a problem is finished: <kbd>N</kbd> next problem, <kbd>R</kbd> retake.
            </li>
            <li>
              <kbd>?</kbd> shows or hides this help.
            </li>
          </ul>
        </aside>
      )}

      {view === 'lesson' ? (
        <main>
          <div className="picker">
            <label htmlFor="problem-select">Problem</label>
            <select
              id="problem-select"
              value={s.problemId}
              onChange={(e) => dispatch({ type: 'goto', problemId: e.target.value })}
            >
              {PROBLEMS.map((p, i) => {
                const done = (state.history[p.id]?.length ?? 0) > 0;
                return (
                  <option key={p.id} value={p.id}>
                    {i + 1}. {TOPIC_LABEL[p.topic]}
                    {p.original ? '' : ' (starter)'}
                    {done ? ' ✓' : ''}
                  </option>
                );
              })}
            </select>
            <span className="count">
              {completed} of {PROBLEMS.length} finished
            </span>
          </div>
          <Lesson
            key={`${s.problemId}#${s.attempt}`}
            problem={problem}
            session={s}
            history={state.history[s.problemId] ?? []}
            dispatch={dispatch}
          />
          <p className="sr-only" aria-live="polite">
            {latestFeedback(problem, s)}
          </p>
        </main>
      ) : (
        <main>
          <Results
            history={state.history}
            onOpen={(id) => {
              dispatch({ type: 'goto', problemId: id });
              setView('lesson');
            }}
            onReset={() => dispatch({ type: 'reset-all' })}
          />
        </main>
      )}

      <footer className="foot">
        No account, no server: your progress is saved only in this browser.
      </footer>
    </div>
  );
}
