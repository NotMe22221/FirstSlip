# The three most important functions in FirstSlip

Read this before a judge or classmate asks "how does it work?". Each section says what the function does, why it matters, and where to find it.

---

## 1. `gradeSpot(problem, choice)` decides if the learner found the first slip

**File:** `src/lib/session.ts`

The learner taps either a line number or "All steps are valid". `gradeSpot` compares that choice with the problem's answer key, `firstError`, and returns one of four results:

| Learner picked… | Problem has a slip? | Result |
|---|---|---|
| the slip line | yes | `found` |
| any other line | yes or no | `follows` (that line follows from the one above) |
| "All steps are valid" | yes | `not-all-valid` |
| "All steps are valid" | no | `all-valid-correct` |

It refuses to grade line 1 (the given problem) or a line number that doesn't exist.

Its partner `spotFeedback` turns the result into the message shown beside the chosen line. For `follows`, it says the line follows from the line above and asks the learner to try again, without saying where the slip is. The slip's own explanation only appears for `found`.

**Why it matters:** this is the whole "find the FIRST wrong line" idea in a few lines of code. Note that a line *after* the slip also gets `follows`: it really does follow from the line above it, it just inherits the earlier mistake.

---

## 2. `appReducer(state, action)` moves the learner through the lesson and keeps their history

**File:** `src/lib/session.ts`

A *reducer* is a function that takes the current state and an action, and returns the new state. It never changes the old state; it builds a new one. React's `useReducer` calls it every time the learner clicks or presses a key.

The state holds:
- `session`: the current attempt: which problem, which attempt number, which phase (`spot` → `fix` → `twin` → `done`), and every pick so far;
- `history`: finished attempts for each problem (wrong-pick counts and a time).

What it does with each action:
- `spot`, `fix`, `twin`: record a pick. Repeats are ignored, and a pick that isn't one of the choices on screen is rejected.
- `continue`: move to the next phase, but **only** if the current one is solved. So the learner can't skip ahead.
- When an attempt reaches `done`, it appends a record to `history`.
- `retake`, `goto`, `next`: start a fresh attempt. The attempt number is one more than the number already finished, and old records stay.
- `reset-all`: back to an empty start.

A fresh browser starts with `initialProgress()`: the first problem, attempt 1, no picks and an **empty** history. Nothing is pre-filled. `saveProgress` and `loadProgress` store the state in the browser's `localStorage`. When loading, the picks are *replayed* through the reducer, so a corrupted or edited save can't put the app into an impossible state.

**Why it matters:** all the rules of the lesson live here, in plain functions that the tests can run without a browser.

---

## 3. `computeFirstError(problem)` checks the answer keys using the math itself

**File:** `src/lib/verify.ts` (uses `src/lib/mathcheck.ts`)

This one is used by the **tests**, not by learners. It answers the question "is the answer key I typed actually right?"

1. Each line, like `-2x - 6 = 10`, is read by a tiny parser that only understands `x`, numbers, `+ − × ÷`, powers, brackets, `sqrt(…)`, `= < > ≤ ≥` and "or". It never uses `eval`, and anything else is an error.
2. For every x from −30 to 30 in steps of 1/12, it checks whether the line is true. The set of x values that make it true is the line's *solution set*.
3. Walking down the lines, it compares each line's solution set with the one above:
   - a normal step must keep **exactly the same** solutions;
   - a "square both sides" step must keep **every** old solution (it is allowed to add extra ones);
   - a "check the answer" step must end with exactly the original equation's solutions.
4. The first line that breaks its rule is the first wrong line. The test fails if that doesn't match `firstError` in `problems.ts`.

The same idea checks each "Fix it" question and each step of the new problem: exactly one option may pass.

**Why it matters:** the app is only useful if its answer keys are right. This turns "I think line 2 is wrong" into something a test can prove.

**Limit to know:** it checks only those grid points. Every answer in the problem bank lands exactly on the grid, but a future problem with an answer like x = √2 would need a different check.

---

## Quiz

1. A learner is on the starter problem and taps line 4 (`x = −8`). What does `gradeSpot` return, and why isn't it counted as the slip?
2. Why does `computeFirstError` treat "square both sides" differently from an ordinary step?
3. A learner finishes a problem, presses **Retake**, and finishes it again. What is in `history` for that problem afterwards?

---

### Answers

1. It returns `follows`. Line 4 correctly follows from line 3 (divide both sides by −2). It is wrong overall only because it inherits the earlier slip in line 2, and the task is to find the *first* line that doesn't follow from the one above.
2. Squaring both sides can add solutions that don't fit the original equation (for example x = 0 in √(x + 9) = x − 3). So a squaring step only has to keep every old solution, and the later "check" step must remove the extras.
3. Two records: attempt 1 and attempt 2, each with its own wrong-pick counts. A retake starts a fresh attempt but never deletes earlier ones.
