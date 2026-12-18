# FirstSlip: draft Devpost write-up

> **Draft written by Claude (AI) for you to rewrite.** Parts in [brackets] are yours to fill in. Replace anything that does not sound like you. Do not add results you did not observe.

## Inspiration

[Your own story: a time you or a classmate lost marks on a long solution and couldn't tell where it went wrong. One or two sentences.]

## The educational problem

When a math answer is wrong, many students either redo the whole problem or check only the final line. Neither teaches them to find *where* their reasoning broke. Small slips, like a sign error when distributing, forgetting to reverse an inequality, or keeping an extra solution after squaring, come back again and again because students never learn to spot them in their own work.

The skill FirstSlip practises is narrow: read a solution line by line and ask, "Does this line follow from the one above it?" The first line where the answer is "no" is the first slip.

[Optional: add a source or your own observation for why this matters. Don't quote statistics you haven't checked.]

## What it does

- Shows a worked solution in a notebook layout with large, tappable lines.
- The learner picks the **first** wrong line, or "All steps are valid".
- If they pick a later line, the note beside it explains that the line follows from the line above, and they try again. The solution is not shown early.
- Once they find the slip, it explains the mistake, asks them to choose the correct line, then gives a **new problem with the same trap** to solve one line at a time.
- 13 problems: the starter from the brief plus 12 originals across distribution, inequalities and radicals. Three are fully correct, so "All steps are valid" is sometimes right.
- Built for phones (large tap targets; layout checked at phone width in a browser) and for the keyboard. Progress is saved in the browser. No login, server or paid API, and a new browser starts with empty progress.
- A **My progress** page counts wrong picks before the right one for each attempt, including retakes.

## How it was built

React, TypeScript and Vite. The learner never types math; they only click lines, so the app never evaluates input.

To make sure the answer keys are right, the tests include a small math checker (a parser for the app's own fixed problem strings, no `eval`). For every problem it recomputes which line is the first wrong one from the math itself and compares it with the key. It also checks that every line after a slip really does follow from the line above (so the "this line follows" message is true), that each fix question and twin step has exactly one valid choice, and that correct examples end with the right answer. Squaring steps are checked as one-way, since squaring can add solutions.

124 automated tests pass, and the production build succeeds.

## Challenges

- **Radicals.** Squaring both sides is a valid step that can still add a wrong answer, so "does this line follow?" needed a different rule for squaring and for the final check.
- **Not giving the answer away.** Feedback on a wrong pick has to be useful without pointing at the slip, and the explanation of the slip must not hand over the answer to the next question. A test now checks that.
- [Add a challenge you personally ran into while testing or editing.]

## Testing with classmates

[Fill this in only with what actually happened. If you don't run the test, delete this section or say it was not done yet.]

Plan: three classmates each try one slip problem they haven't seen (first attempt), then the same-trap problem and a retake (follow-up attempt). Read the counts from the **My progress** page. On a shared device, press **Reset all progress** between people. Ask permission first; record initials or "Classmate A/B/C" only, no names or ages.

| Classmate | Problem # | First attempt: wrong picks before finding the slip | First attempt: wrong picks on the fix | Follow-up: wrong picks on the same-trap problem | Follow-up: retake, wrong picks before finding the slip | Notes (what they said or did) |
|---|---|---|---|---|---|---|
| A | | | | | | |
| B | | | | | | |
| C | | | | | | |

What we can and can't conclude: three people is far too few to show the app improves learning. At most this can show whether the app is usable and whether the follow-up attempt looked different from the first for these three people.

## What's next

- [Your ideas. Some options: let teachers add their own problems; more topics such as fractions and exponents; a "write your own next line" mode with a safe checker; a larger, properly designed classroom trial.]

## AI use

I used Claude Code (Anthropic's AI coding agent) to help build FirstSlip. ConstructEd 2026 allows AI coding assistants and encourages disclosure.

- **Claude:** planned the app, wrote the code, the 13 problems, explanations and tests, ran the build and tests, and drafted this write-up and the demo plan.
- **Me:** [list only what you actually did. For example, if true: chose the idea and set the requirements, checked the problems by hand, tested on my phone, ran the classmate test, rewrote this write-up, recorded the demo. Delete anything you did not do.]

[Before submitting: make sure the "Me" list is true. See AI_USE_LOG.md.]

## Links

- GitHub: https://github.com/NotMe22221/FirstSlip
- Live demo: [optional, if you host the `dist/` folder]
- Video: [add after recording]
