# Judging review: FirstSlip vs. ConstructEd 2026

Re-read the Devpost page on Dec 17, 2026, in the built-in browser. Scores are Claude's honest estimates out of 10, not a prediction of the judges' scores.

**What the page says:**
- Judges assess each project "for its own merit rather than alignment with a rubric", but give this approximate breakdown: Problem 30%, Creativity 25%, Quality 25%, Evaluation & planning 20%.
- There is one prize pool (1st $250, 2nd $150, 3rd $100), and tracks don't affect prizes.
- The only required item is the write-up. For app projects, a GitHub repo, a prototype link and a demo video ("no time minimum or maximum") are suggested.
- AI coding assistants are allowed, and disclosure "will not affect judge perception or scoring".
- Nothing on the page mentions AI voices, narration or music.

## Scores

| Criterion (weight) | Before this pass | After this pass | Current strength | Remaining gap | Highest-impact change still open |
|---|---|---|---|---|---|
| **Problem clarity & significance (30%)** | 6 | 7 | Narrow, concrete skill (find where reasoning broke), tied to the hackathon's own framing ("understanding rather than accuracy and perfect scores"). | No evidence or personal story yet. The "[Your own observation]" bracket is the biggest hole. | **You:** add one true, specific story (yours or a classmate's) of losing marks without knowing where. If you cite a source, read it first. |
| **Creativity & originality (25%)** | 7 | 8 | Diagnose → fix → same trap again is a tight loop. The new "follows, but carries the slip" marking shows the core idea: a line can be locally right and still wrong overall. "All steps are valid" stops guessing. | Problem bank is small (13) and fixed. | Teacher-authored problems validated by the existing checker (future work: describe it, don't build it now). |
| **Quality of solution (25%)** | 8 | 8.5 | Live on GitHub Pages; works on phone width and with the keyboard; 127 tests; every answer key checked from the math; CI runs tests before each deploy. New: step indicator and a clearer first screen. | Not checked on a real phone, Safari/Firefox or a real screen reader. | **You:** 5 minutes on your phone with the live link; note anything awkward. |
| **Evaluation & planning (20%)** | 4 | 6 | New "Evaluation and planning" section: what to measure, what counts as a promising sign (set before testing), the limits, and why the follow-up uses a *new* problem. The app already records the right counts. | No real tester data. The classmate table is blank. | **You:** run the 3-classmate test and fill in the table honestly, including anything that went badly. This is the single biggest score lever left. |

Rough weighted estimate: before ≈ 6.4/10, after ≈ 7.4/10, and around 8+ if the two "You" items for problem and evaluation are done well. These are guesses, not scores.

## What changed in this pass

1. **"Carries the slip" marking (app).** After the slip is found, every later line is marked with a dashed border and a note: "Follows from line 2 (add 6 to both sides), but it carries the slip from line 2." Before, those lines just showed a generic review note. It is tested in `App.test.tsx`.
2. **Step indicator (app).** Find the slip → Fix the line → Same trap, new problem, shown under the instructions. It looks identical for slip and no-slip problems until the learner answers, so it never leaks the answer; a test checks this. On a correct problem, steps 2–3 are struck through after answering.
3. **Tagline (app).** One line under the logo says what the app is for, so the first 10 seconds explain themselves.
4. **Write-up first screen.** Opens with links and a 2-sentence pitch. Adds a 3-step "What it does", a trap catalog table (kept honest by a new test, `docs.test.ts`), a clearer explanation of how answer keys are checked, and an Evaluation and planning section.
5. **README first screen.** Live link, the problem in one sentence, the 3-step loop, and key facts.

No seeded progress, results or demo data were added.

## Top gaps Claude can't close

1. **No real learner data.** Only you can run the classmate test. Without it, Evaluation stays around 6/10 and no learning claim can be made.
2. **No personal story for the problem.** Judges weight the problem at 30%. A real, specific story beats any general paragraph Claude can write.
3. **Not verified on real devices or assistive tech.** Open the live link on your phone (and on Safari if a friend has an iPhone) before recording or submitting.
