import type { StepKind } from './mathcheck';

export type Topic = 'distribution' | 'inequalities' | 'radicals';

export const TOPIC_LABEL: Record<Topic, string> = {
  distribution: 'Distribution',
  inequalities: 'Inequalities',
  radicals: 'Radicals',
};

/** One line of a worked solution. `math` uses the checker's grammar (see mathcheck.ts). */
export interface Line {
  math: string;
  /** Optional words shown before the math, e.g. "Answer:". Not checked. */
  label?: string;
  /** How this line must relate to the line above. Default 'equiv'. Ignored for line 0. */
  kind?: StepKind;
  /** Why this line follows from the one above, or, for the slip line, what went wrong. */
  note: string;
}

export interface Option {
  math: string;
  label?: string;
  /** Shown when this option is picked. */
  feedback: string;
}

/** "Choose the correct line" question shown after the learner finds the slip. */
export interface Fix {
  prompt: string;
  /** The correct replacement for the slip line. */
  correct: Option;
  distractors: Option[];
}

export interface TwinStep {
  prompt: string;
  kind?: StepKind;
  correct: Option;
  distractors: Option[];
}

/** A new problem with the same trap, solved one line at a time by choosing. */
export interface Twin {
  start: string;
  steps: TwinStep[];
  wrapUp: string;
}

export interface Problem {
  id: string;
  topic: Topic;
  /** false only for the starter problem given in the brief. */
  original: boolean;
  /** Name of the trap, shown only after the slip is found. Null for fully correct examples. */
  trap: string | null;
  lines: Line[];
  /** Index into `lines` of the first wrong line, or null when every line is valid. */
  firstError: number | null;
  /** Shown once the learner has finished the spot step. */
  wrapUp: string;
  fix?: Fix;
  twin?: Twin;
}
