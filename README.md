# FirstSlip

Find the **first** wrong line in a worked math solution, fix it, then beat the same trap on a new problem.

**Try it (phone or laptop):** https://notme22221.github.io/FirstSlip/

Most practice checks the final answer. FirstSlip trains the skill that answer-checking skips: reading a solution line by line and finding **where** it first goes wrong.

| Step | What the learner does |
|---|---|
| 1. Find the slip | Tap the first line that doesn't follow from the line above, or "All steps are valid". A later pick explains that it *does* follow, and lets them try again. |
| 2. Fix the line | Choose the correct replacement. Every wrong choice is explained. |
| 3. Same trap, new problem | Solve a fresh problem one line at a time, with the same trap waiting as one of the choices. |

- 13 problems: distribution, inequalities and radicals, including 3 fully correct solutions.
- Every answer key is checked from the math itself by an eval-free checker in the tests (127 tests).
- No login, no server, no paid API, no demo data. Progress stays in the browser (`localStorage`).
- Keyboard: digits pick lines, `A` = all valid, `a`–`d` pick options, `?` shows all shortcuts.

Built for ConstructEd 2026 (thematic fit: *Understand and Diagnose*). React + TypeScript + Vite. Write-up draft: [docs/WRITEUP_DRAFT.md](docs/WRITEUP_DRAFT.md).

## Run it locally

Needs Node.js 22.12 or newer (built and tested here with Node 24.18.1, npm 11.16.0).

```powershell
cd "C:\Users\karth\DevPost Hackathons\FirstSlip"
```

```powershell
npm install
```

```powershell
npm run dev
```

Then open the address Vite prints (usually http://localhost:5173). To try it on your phone on the same Wi-Fi, run `npm run dev -- --host` and open the "Network" address it prints.

Other commands:

```powershell
npm test
```

```powershell
npm run build
```

```powershell
npm run preview
```

`npm run build` type-checks and writes a static site to `dist/` (relative paths, so it can be hosted from any folder). `npm run preview` serves that build locally.

## How it works

1. **Find the slip.** Tap the first line that does not follow from the line above it, or "All steps are valid".
   - Pick a line that is fine → the note beside it explains how it follows from the line above, and you try again.
   - Pick "All steps are valid" when there is a slip → you are told there is one, but not where.
   - The explanation of the slip only appears once you find it.
2. **Fix it.** Choose the correct replacement line (wrong choices are explained beside them).
3. **Same trap, new problem.** Solve a twin problem one line at a time by choosing each next line. The trap appears again as a choice.
4. **Retake** any problem; every finished attempt is kept in *My progress*.

A fresh browser starts with empty progress: no sample attempts or scores are included.

Problem bank: the starter from the brief (−2(x − 3) = 10) plus 12 original examples: 4 distribution, 4 inequalities, 4 radicals. One in each topic is fully correct, so "All steps are valid" is sometimes the right answer.

Keyboard: line numbers (2, 3, …) pick a line, **A** picks "All steps are valid", letters **A–D** pick options, **N** next, **R** retake, **↑/↓** move between choices, **?** shows help. Everything also works with Tab + Enter/Space.

## How the answer keys are checked

Learners never type math, so the app never evaluates input. Separately, `src/lib/mathcheck.ts` is a tiny closed parser (no `eval`) for the app's own fixed problem strings. The tests use it to compute each line's solution set on a grid of x values (every 1/12 from −30 to 30) and then:

- recompute the first wrong line of every problem and compare it with the key,
- check that every line after a slip really does follow from the line above it (so the app's "this line follows" message is true),
- check that the correct examples end with exactly the original's solutions,
- check that each fix question and each twin step has exactly one valid option.

Squaring steps are checked as one-way (they may add solutions), and "check the answer" steps must match the original equation's solutions.

## Files

- `src/data/problems.ts`: the 13 problems, notes, fix questions and twin problems
- `src/lib/session.ts`: grading, the find → fix → twin flow, retakes, saving
- `src/lib/mathcheck.ts`, `src/lib/verify.ts`: answer-key checker (used by tests)
- `src/components/`: notebook UI
- `src/test/`: tests
- `docs/DEMO_PLAN.md`: 60-second demo plan
- `docs/WRITEUP_DRAFT.md`: draft Devpost write-up with a blank classmate-testing table
- `docs/SUBMISSION_CHECKLIST.md`: what the rules require, what proves each item, and what is still unverified
- `docs/KEY_FUNCTIONS.md`: the three most important functions explained, with a short quiz
- `AI_USE_LOG.md`: what Claude did vs. what you still need to do

## License

MIT. See [LICENSE](LICENSE). Copyright (c) 2026 Karthik Uppala.
