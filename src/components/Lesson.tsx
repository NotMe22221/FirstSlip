import { useEffect, useRef, type RefObject } from 'react';
import { PROBLEMS } from '../data/problems';
import {
  fixSolved,
  gradeSpot,
  lineNumber,
  orderOptions,
  spotFeedback,
  spotSolved,
  twinComplete,
  type AppAction,
  type AttemptRecord,
  type Session,
  type ShownOption,
} from '../lib/session';
import { TOPIC_LABEL, type Problem } from '../lib/types';
import { MathText } from './MathText';

export const fixSeed = (s: Session) => `${s.problemId}#${s.attempt}#fix`;
export const twinSeed = (s: Session, step: number) => `${s.problemId}#${s.attempt}#twin${step}`;

export function fixOptions(p: Problem, s: Session): ShownOption[] {
  return p.fix ? orderOptions(p.fix, fixSeed(s)) : [];
}

export function twinOptions(p: Problem, s: Session): ShownOption[] {
  const step = p.twin?.steps[s.twinStep];
  return step ? orderOptions(step, twinSeed(s, s.twinStep)) : [];
}

/** The newest piece of feedback, for the screen-reader live region. */
export function latestFeedback(p: Problem, s: Session): string {
  if (s.phase === 'spot' || (s.phase === 'done' && !p.fix)) {
    const last = s.spotPicks[s.spotPicks.length - 1];
    return last === undefined ? '' : spotFeedback(p, last);
  }
  if (s.phase === 'fix' && p.fix) {
    const last = s.fixPicks[s.fixPicks.length - 1];
    const o = [p.fix.correct, ...p.fix.distractors].find((x) => x.math === last);
    return o ? (last === p.fix.correct.math ? 'Correct. ' : 'Not this one. ') + o.feedback : '';
  }
  if ((s.phase === 'twin' || s.phase === 'done') && p.twin) {
    for (let j = s.twinPicks.length - 1; j >= 0; j--) {
      const picks = s.twinPicks[j];
      if (!picks?.length) continue;
      const step = p.twin.steps[j];
      const last = picks[picks.length - 1];
      const o = [step.correct, ...step.distractors].find((x) => x.math === last);
      if (!o) return '';
      return (last === step.correct.math ? 'Correct. ' : 'Not this one. ') + o.feedback;
    }
  }
  return '';
}

interface Props {
  problem: Problem;
  session: Session;
  history: AttemptRecord[];
  dispatch: (a: AppAction) => void;
}

export function Lesson({ problem: p, session: s, history, dispatch }: Props) {
  const index = PROBLEMS.findIndex((x) => x.id === p.id);
  const fixRef = useRef<HTMLHeadingElement>(null);
  const twinRef = useRef<HTMLHeadingElement>(null);
  const doneRef = useRef<HTMLHeadingElement>(null);
  const prevPhase = useRef(s.phase);

  // Move keyboard focus to the new section when the phase changes (not on first load).
  // Comparing with the previous phase keeps this correct under React StrictMode's double effects.
  useEffect(() => {
    if (prevPhase.current === s.phase) return;
    prevPhase.current = s.phase;
    const target = s.phase === 'fix' ? fixRef : s.phase === 'twin' ? twinRef : s.phase === 'done' ? doneRef : null;
    target?.current?.focus();
  }, [s.phase]);

  return (
    <article className="lesson" aria-labelledby="problem-heading">
      <header className="lesson-head">
        <p className="eyebrow">
          Problem {index + 1} of {PROBLEMS.length} · {TOPIC_LABEL[p.topic]}
          {!p.original && ' · starter'}
          {s.attempt > 1 && ` · attempt ${s.attempt}`}
        </p>
        <h2 id="problem-heading" tabIndex={-1}>
          Find the first slip
        </h2>
        <p className="instructions">
          Choose the <strong>first</strong> line that does not follow from the line above it. If every line is fine,
          choose “All steps are valid”.
        </p>
        <Stepper p={p} s={s} />
      </header>

      <SpotSection p={p} s={s} dispatch={dispatch} />

      {p.fix && (s.phase === 'fix' || s.phase === 'twin' || s.phase === 'done') && (
        <FixSection p={p} s={s} dispatch={dispatch} headingRef={fixRef} />
      )}

      {p.twin && (s.phase === 'twin' || s.phase === 'done') && (
        <TwinSection p={p} s={s} dispatch={dispatch} headingRef={twinRef} />
      )}

      {s.phase === 'done' && <DoneSection p={p} s={s} history={history} dispatch={dispatch} headingRef={doneRef} />}
    </article>
  );
}

/**
 * Find → Fix → Same trap. It looks the same for every problem until the slip question is
 * answered, so it never reveals whether a problem has a slip.
 */
function Stepper({ p, s }: { p: Problem; s: Session }) {
  const order: Session['phase'][] = ['spot', 'fix', 'twin', 'done'];
  const at = order.indexOf(s.phase);
  const noSlip = p.firstError === null && spotSolved(s);
  const steps = [
    { label: 'Find the slip', phase: 0 },
    { label: 'Fix the line', phase: 1 },
    { label: 'Same trap, new problem', phase: 2 },
  ];
  return (
    <ol className="stepper" aria-label="Lesson steps">
      {steps.map((st) => {
        const skipped = noSlip && st.phase > 0;
        const done = !skipped && (at > st.phase || (st.phase === 0 && spotSolved(s)));
        const current = !done && !skipped && at === st.phase;
        const state = skipped ? 'skipped' : done ? 'done' : current ? 'current' : 'todo';
        return (
          <li key={st.label} className={`step step-${state}`} aria-current={current ? 'step' : undefined}>
            <span className="step-dot" aria-hidden="true">
              {done ? '✓' : st.phase + 1}
            </span>
            {st.label}
            {skipped && <span className="sr-only"> (not needed: no slip)</span>}
            {done && <span className="sr-only"> (done)</span>}
          </li>
        );
      })}
    </ol>
  );
}

function KeyHint({ k }: { k: string }) {
  return (
    <kbd className="key-hint" aria-hidden="true">
      {k}
    </kbd>
  );
}

function SpotSection({ p, s, dispatch }: { p: Problem; s: Session; dispatch: (a: AppAction) => void }) {
  const solved = spotSolved(s);
  const last = s.spotPicks[s.spotPicks.length - 1];
  const validPicked = s.spotPicks.includes('valid');
  const validResult = validPicked ? gradeSpot(p, 'valid') : null;

  return (
    <section className="page" aria-label="Worked solution">
      <ol className="lines" data-group="spot">
        {p.lines.map((line, i) => {
          const picked = s.spotPicks.includes(i);
          const result = picked ? gradeSpot(p, i) : null;
          // Once the slip is found, lines after it are shown as "follows, but carries the slip".
          const inherited = solved && p.firstError !== null && i > p.firstError;
          const rowClass = [
            'line-row',
            result === 'found' ? 'is-slip' : '',
            result === 'follows' && !inherited ? 'is-follows' : '',
            inherited ? 'is-inherited' : '',
          ]
            .filter(Boolean)
            .join(' ');
          return (
            <li key={i} className={rowClass}>
              <span className="line-no" aria-hidden="true">
                {lineNumber(i)}
              </span>
              {i === 0 ? (
                <div className="eq eq-given">
                  <span className="sr-only">Line 1, the given problem: </span>
                  <MathText math={line.math} label={line.label} />
                </div>
              ) : (
                <button
                  type="button"
                  className="eq"
                  data-choice
                  disabled={solved || picked}
                  onClick={() => dispatch({ type: 'spot', choice: i })}
                >
                  <span className="sr-only">Line {lineNumber(i)}: </span>
                  <MathText math={line.math} label={line.label} />
                  {!solved && !picked && <KeyHint k={String(lineNumber(i))} />}
                </button>
              )}
              <div className="margin-note">
                {i === 0 && <span className="tag tag-given">given</span>}
                {picked && last === i && (
                  <p className={`note ${result === 'found' ? 'note-slip' : 'note-follows'}`}>{spotFeedback(p, i)}</p>
                )}
                {picked && last !== i && result === 'follows' && !inherited && (
                  <p className="note note-follows note-compact">✓ follows from line {lineNumber(i - 1)}</p>
                )}
                {inherited && last !== i && (
                  <p className="note note-inherited">
                    Follows from line {lineNumber(i - 1)} ({line.note.charAt(0).toLowerCase() + line.note.slice(1).replace(/\.$/, '')}), but it
                    carries the slip from line {lineNumber(p.firstError!)}.
                  </p>
                )}
                {solved && !picked && !inherited && i > 0 && <p className="note note-review">{line.note}</p>}
              </div>
            </li>
          );
        })}
      </ol>

      <div className={`line-row valid-row ${validResult === 'all-valid-correct' ? 'is-valid' : ''}`}>
        <span className="line-no" aria-hidden="true" />
        <button
          type="button"
          className="eq eq-valid"
          data-choice
          disabled={solved || validPicked}
          onClick={() => dispatch({ type: 'spot', choice: 'valid' })}
        >
          All steps are valid
          {!solved && !validPicked && <KeyHint k="A" />}
        </button>
        <div className="margin-note">
          {validPicked && last === 'valid' && (
            <p className={`note ${validResult === 'all-valid-correct' ? 'note-right' : 'note-wrong'}`}>
              {spotFeedback(p, 'valid')}
            </p>
          )}
          {validPicked && last !== 'valid' && <p className="note note-wrong note-compact">✗ there is a slip</p>}
        </div>
      </div>

      {solved && s.phase === 'spot' && (
        <div className="actions">
          {p.trap && (
            <p className="trap">
              Trap: <strong>{p.trap}</strong>
            </p>
          )}
          <button type="button" className="primary" autoFocus onClick={() => dispatch({ type: 'continue' })}>
            {p.fix ? 'Next: choose the correct line →' : 'Finish this problem →'}
          </button>
        </div>
      )}
    </section>
  );
}

function OptionList({
  options,
  picks,
  disabled,
  onPick,
  group,
}: {
  options: ShownOption[];
  picks: string[];
  disabled: boolean;
  onPick: (math: string) => void;
  group: string;
}) {
  const last = picks[picks.length - 1];
  return (
    <ol className="options" data-group={group}>
      {options.map((o, k) => {
        const picked = picks.includes(o.math);
        const cls = ['line-row', picked ? (o.correct ? 'is-valid' : 'is-wrong') : ''].filter(Boolean).join(' ');
        return (
          <li key={o.math} className={cls}>
            <span className="line-no" aria-hidden="true">
              {String.fromCharCode(97 + k)}
            </span>
            <button
              type="button"
              className="eq"
              data-choice
              disabled={disabled || picked}
              onClick={() => onPick(o.math)}
            >
              <span className="sr-only">Option {String.fromCharCode(65 + k)}: </span>
              <MathText math={o.math} label={o.label} />
            </button>
            <div className="margin-note">
              {picked && last === o.math && (
                <p className={`note ${o.correct ? 'note-right' : 'note-wrong'}`}>
                  {o.correct ? 'Correct. ' : 'Not this one. '}
                  {o.feedback}
                </p>
              )}
              {picked && last !== o.math && !o.correct && <p className="note note-wrong note-compact">✗ tried</p>}
            </div>
          </li>
        );
      })}
    </ol>
  );
}

function FixSection({
  p,
  s,
  dispatch,
  headingRef,
}: {
  p: Problem;
  s: Session;
  dispatch: (a: AppAction) => void;
  headingRef: RefObject<HTMLHeadingElement | null>;
}) {
  const solved = fixSolved(s);
  return (
    <section className="page" aria-labelledby="fix-heading">
      <h3 id="fix-heading" ref={headingRef} tabIndex={-1}>
        Fix it
      </h3>
      <p className="instructions">{p.fix!.prompt}</p>
      <OptionList
        group="fix"
        options={fixOptions(p, s)}
        picks={s.fixPicks}
        disabled={solved || s.phase !== 'fix'}
        onPick={(math) => dispatch({ type: 'fix', math })}
      />
      {solved && s.phase === 'fix' && (
        <div className="actions">
          <button type="button" className="primary" autoFocus onClick={() => dispatch({ type: 'continue' })}>
            Next: same trap, new problem →
          </button>
        </div>
      )}
    </section>
  );
}

function TwinSection({
  p,
  s,
  dispatch,
  headingRef,
}: {
  p: Problem;
  s: Session;
  dispatch: (a: AppAction) => void;
  headingRef: RefObject<HTMLHeadingElement | null>;
}) {
  const twin = p.twin!;
  const complete = twinComplete(s);
  const step = twin.steps[s.twinStep];
  const stepRef = useRef<HTMLParagraphElement>(null);
  const prevStep = useRef(s.twinStep);
  useEffect(() => {
    if (prevStep.current === s.twinStep) return;
    prevStep.current = s.twinStep;
    stepRef.current?.focus();
  }, [s.twinStep]);

  return (
    <section className="page" aria-labelledby="twin-heading">
      <h3 id="twin-heading" ref={headingRef} tabIndex={-1}>
        Same trap, new problem
      </h3>
      <p className="instructions">Solve it one line at a time. At each step, choose the line that correctly follows.</p>
      <ol className="lines">
        <li className="line-row">
          <span className="line-no" aria-hidden="true">
            1
          </span>
          <div className="eq eq-given">
            <MathText math={twin.start} />
          </div>
          <div className="margin-note">
            <span className="tag tag-given">given</span>
          </div>
        </li>
        {twin.steps.slice(0, s.twinStep).map((st, j) => (
          <li key={j} className="line-row is-valid">
            <span className="line-no" aria-hidden="true">
              {j + 2}
            </span>
            <div className="eq eq-given">
              <MathText math={st.correct.math} label={st.correct.label} />
            </div>
            <div className="margin-note">
              <p className="note note-right note-compact">{st.correct.feedback}</p>
            </div>
          </li>
        ))}
      </ol>

      {!complete && step && (
        <div className="twin-step">
          <p className="step-prompt" ref={stepRef} tabIndex={-1}>
            Line {s.twinStep + 2}: {step.prompt}
          </p>
          <OptionList
            group="twin"
            options={twinOptions(p, s)}
            picks={s.twinPicks[s.twinStep] ?? []}
            disabled={s.phase !== 'twin'}
            onPick={(math) => dispatch({ type: 'twin', math })}
          />
        </div>
      )}

      {complete && (
        <div className="actions">
          <p className="wrap-up">{twin.wrapUp}</p>
          {s.phase === 'twin' && (
            <button type="button" className="primary" autoFocus onClick={() => dispatch({ type: 'continue' })}>
              Finish this problem →
            </button>
          )}
        </div>
      )}
    </section>
  );
}

function plural(n: number, word: string) {
  return `${n} ${word}${n === 1 ? '' : 's'}`;
}

function DoneSection({
  p,
  s,
  history,
  dispatch,
  headingRef,
}: {
  p: Problem;
  s: Session;
  history: AttemptRecord[];
  dispatch: (a: AppAction) => void;
  headingRef: RefObject<HTMLHeadingElement | null>;
}) {
  const rec = history.find((r) => r.attempt === s.attempt) ?? history[history.length - 1];
  return (
    <section className="page done" aria-labelledby="done-heading">
      <h3 id="done-heading" ref={headingRef} tabIndex={-1}>
        Problem finished
      </h3>
      <p className="wrap-up">{p.wrapUp}</p>
      {rec && (
        <ul className="attempt-summary">
          <li>
            Finding the slip: {rec.spotWrong === 0 ? 'first try' : `${plural(rec.spotWrong, 'wrong pick')} first`}
          </li>
          {rec.fixWrong !== null && (
            <li>Fixing the line: {rec.fixWrong === 0 ? 'first try' : `${plural(rec.fixWrong, 'wrong pick')} first`}</li>
          )}
          {rec.twinWrong !== null && (
            <li>New problem: {rec.twinWrong === 0 ? 'no wrong picks' : plural(rec.twinWrong, 'wrong pick')}</li>
          )}
        </ul>
      )}
      <div className="actions">
        <button type="button" className="primary" autoFocus onClick={() => dispatch({ type: 'next' })}>
          Next problem → <KeyHint k="N" />
        </button>
        <button type="button" onClick={() => dispatch({ type: 'retake' })}>
          Retake this problem <KeyHint k="R" />
        </button>
      </div>
    </section>
  );
}
