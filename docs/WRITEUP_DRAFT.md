# FirstSlip: draft Devpost write-up

> **Draft written by Claude (AI) for you to rewrite.** Parts in [brackets] are yours to fill in. Replace anything that does not sound like you. Do not add results you did not observe.

**Try it:** https://notme22221.github.io/FirstSlip/ · **Code:** https://github.com/NotMe22221/FirstSlip · **Video:** [add after uploading]

**FirstSlip trains one skill that answer-checking never teaches: finding the first line where a worked solution goes wrong.** The learner taps the first line that doesn't follow from the one above it, chooses the correct line, then meets the same trap again in a new problem. It runs on a phone, needs no account, and every answer key is checked from the math by automated tests.

## The educational problem

When a math answer is wrong, many students either redo the whole problem or check only the final line. Neither shows them *where* their reasoning broke. So the same small slips come back: a sign error when distributing, forgetting to reverse an inequality, keeping an extra solution after squaring.

ConstructEd's brief asks for tools that build understanding rather than chase accuracy and perfect scores. Finding the first slip is that kind of skill. A student who can read a solution line by line and ask "does this line follow from the one above?" can check their own work, a classmate's, or an AI-generated solution, long after the app is closed.

[Your own observation or story: a time you or a classmate lost marks and couldn't tell where it went wrong. Don't quote statistics you haven't checked.]

## What it does

1. **Find the first slip.** A worked solution appears in a notebook layout, one large tappable line each. The learner picks the *first* line that doesn't follow from the line above, or "All steps are valid".
   - Pick a later line → the note beside it explains that the line *does* follow from the line above, and the learner tries again. The slip isn't shown early.
   - Find the slip → the explanation appears beside it, and every later line is marked "follows, but carries the slip". That's the core idea made visible: a line can be correct *locally* and still be wrong overall.
2. **Fix the line.** Choose the correct replacement. Every wrong choice is explained.
3. **Same trap, new problem.** Solve a fresh problem one line at a time; the trap shows up again as one of the choices.

Three of the 13 problems are fully correct, so "All steps are valid" is sometimes the right answer and learners can't assume there's always a mistake. A step indicator shows Find → Fix → Same trap, and it looks identical for every problem until the slip question is answered, so it never leaks the answer.

Also: keyboard shortcuts for every choice, a phone-first layout, a **My progress** page (wrong picks before the right one, for every attempt and retake), and progress saved only in the browser. No login, server or paid API, and a new browser starts with empty progress.

### Trap catalog

| # | Topic | Trap | First wrong line |
|---|---|---|---|
| 1 | Distribution | Sign error when distributing a negative (starter from the brief) | 2 |
| 2 | Distribution | Subtracting before distributing | 2 |
| 3 | Inequalities | Forgetting to reverse the sign | 3 |
| 4 | Radicals | Squaring term by term | 2 |
| 5 | Distribution | Minus sign in front of brackets | 2 |
| 6 | Inequalities | Reversing the sign when you shouldn’t | 3 |
| 7 | Radicals | Keeping an extra solution made by squaring | 6 |
| 8 | Distribution | None: all steps valid | — |
| 9 | Inequalities | Compound inequality: change all three parts | 2 |
| 10 | Radicals | (a + b)² is not a² + b² | 2 |
| 11 | Inequalities | None: all steps valid | — |
| 12 | Distribution | Undoing a subtraction the wrong way | 4 |
| 13 | Radicals | None: all steps valid | — |

The slip isn't always on line 2: it is on line 3, 4 or 6 in some problems, so "pick the first non-given line" doesn't work.

## How it was built

React, TypeScript and Vite, hosted as a static site on GitHub Pages. Learners never type math; they only tap lines. So the app never evaluates input.

**Checked answer keys.** The tests include a small math checker: a parser for the app's own problem strings, with no `eval`. For every problem it works out which x values make each line true, then walks down the lines:
- an ordinary step must keep exactly the same solutions;
- squaring both sides must keep every old solution (it may add new ones);
- a "check the answer" step must end with exactly the original equation's solutions.

The first line that breaks its rule must match the answer key. The same checker proves:
- every line after a slip really does follow from the line above, so the app's "this line follows" message is true;
- each "Fix it" question and each new-problem step has exactly one valid choice;
- correct examples end with the right answer;
- no slip explanation gives away the answer to the next question.

126 automated tests pass, the production build succeeds, and GitHub Actions re-runs the tests before every deploy.

## Challenges

- **Radicals.** Squaring both sides is a valid step that can still add a wrong answer, so "does this line follow?" needed separate rules for squaring and for the final check.
- **Not giving the answer away.** Feedback on a wrong pick has to help without pointing at the slip. The slip's explanation must not hand over the answer to the next question, and even the step indicator must look the same whether or not a problem has a slip.
- [Add a challenge you personally ran into while testing or editing.]

## Evaluation and planning

**What we'd want to know:** after finding a trap once, do learners find the same trap faster in a new problem? And does the app work for people who didn't build it?

**What the app already records** (per attempt, on the learner's device only): wrong picks before finding the slip, wrong picks on the fix, and wrong picks on the same-trap problem, including retakes.

**What would count as a promising sign (decided before testing):** fewer wrong picks on the same-trap problem and on the retake than on the first attempt, for most testers. What would make us rethink: testers who find the slip by elimination (trying lines in order) rather than by reading, or explanations they say they don't understand. Notes from watching each tester matter as much as the counts.

**Limits:** three classmates is far too few to show the app improves learning. At most it shows whether the app is usable and whether the follow-up looked different from the first attempt for these three people. Retakes can also improve just from remembering the problem. That's why the follow-up also includes a *new* problem with the same trap.

### Testing with classmates

[Fill this in only with what actually happened. If you don't run the test, say it hasn't been done yet.]

Plan: three classmates each try one slip problem they haven't seen (first attempt), then the same-trap problem and a retake (follow-up). Read the counts from **My progress**. On a shared device, press **Reset all progress** between people. Ask permission first, and record only "Classmate A/B/C", no names or ages.

| Classmate | Problem # | First attempt: wrong picks before finding the slip | First attempt: wrong picks on the fix | Follow-up: wrong picks on the same-trap problem | Follow-up: retake, wrong picks before finding the slip | Notes (what they said or did) |
|---|---|---|---|---|---|---|
| A | | | | | | |
| B | | | | | | |
| C | | | | | | |

**Next study, if this continues:** a class set where half the students see each problem as a first attempt and half as a follow-up, so ordering effects can be separated from learning.

## What's next

- [Your ideas. Some options: let teachers add their own problems (the checker already validates new keys); more topics such as fractions and exponents; a "write your own next line" mode with the safe checker; a proper classroom trial.]

## AI use

I used Claude Code (Anthropic's AI coding agent) to help build FirstSlip. ConstructEd 2026 allows AI coding assistants and encourages disclosure.

- **Claude:** planned the app; wrote the code, the 13 problems, explanations and tests; ran the build and tests; set up GitHub Pages; drafted this write-up, the demo plan and the video script; and produced the demo video.
- **Demo video narration** is an AI-generated voice from ElevenLabs, not my own voice.
- **Me:** [list only what you actually did. For example, if true: chose the idea and set the requirements, checked the problems by hand, tested on my phone, ran the classmate test, rewrote this write-up, reviewed the video. Delete anything you did not do.]

[Before submitting: make sure the "Me" list is true. See AI_USE_LOG.md.]
