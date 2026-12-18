# AI use log: FirstSlip

Tool: Claude Code (Claude Opus 5.5), Dec 17, 2026. ConstructEd 2026 rules allow AI coding assistants ("Usage of AI assistants and coding agents ... is permitted") and encourage disclosure.

## What Claude did

- Read the ConstructEd 2026 brief and rules page. The rules allow projects made before the submission period; only a write-up is required. Nothing forbids building now. Deadline: Dec 28, 2026, 11:45 PM Central.
- Set up React + TypeScript + Vite + Vitest by hand in this folder (no template).
- Wrote all code in `src/`: notebook UI, find → fix → same-trap flow, keyboard shortcuts, local saving, retakes, progress page.
- Wrote the 12 original problems (plus the brief's starter), all explanations, fix questions and twin problems.
- Wrote a small math checker (no `eval`) and the tests, including the answer-key checks.
- Ran `npm test` and `npm run build`. Latest run: 127 passed, build succeeded.
- Opened the app in a browser at 375 px (phone size) and 1280 px wide to check the layout. The note appears under the chosen line on a phone and beside it on desktop.
- Drafted `README.md`, `docs/DEMO_PLAN.md`, `docs/WRITEUP_DRAFT.md`, and this log.

Pre-submission review (same day, requested through the parent session):
- Confirmed no demo or seeded data ships: a fresh browser starts with empty progress (now covered by a test).
- Re-read the rules and the organisers' FAQ update; wrote `docs/SUBMISSION_CHECKLIST.md`.
- Clicked through the main flow from cleared storage in the dev and production builds.
- Fixed: slip explanations that gave away the fix answer, keyboard focus after choosing a problem, inconsistent focus between dev and production, a crash when storage is blocked, lowercase explanation text, and two unclear messages. Toned down claims in the write-up.
- Scanned for secrets, copied assets and network calls (none found).
- Wrote `docs/KEY_FUNCTIONS.md` (3 key functions + quiz).
- Cleared the test progress it created in the browser.

Claude did **not** publish, deploy, push, submit, create accounts, or contact anyone.

At your request, Claude ran `git init` here and made the first commits, using a repo-only git identity (your name and GitHub noreply email). The repo is public at https://github.com/NotMe22221/FirstSlip.

## Judging pass (Dec 17, 2026)

Claude re-read the judging criteria and scored the project in `docs/JUDGING_REVIEW.md`. Claude then:
- added the "carries the slip" marking on lines after the slip;
- added the Find → Fix → Same trap step indicator, which never reveals whether a problem has a slip;
- added a tagline;
- rewrote the first screen of the README and the write-up;
- added a trap catalog checked by a new test, and an Evaluation and planning section.

No demo data was added. 127 tests pass, and the build succeeds.

## What you still need to do (not done or not verified)

- [ ] **Check the math yourself.** Tests check the answer keys, but read every problem and explanation for wording and level.
- [ ] **Test on a real phone.** Only browser phone-size emulation was checked, not a real device. Safari/Firefox also not checked.
- [ ] **Screen readers** were not tested with real assistive technology (only labels in automated tests).
- [ ] **Run the classmate test** and fill in the table in `docs/WRITEUP_DRAFT.md`. No learner data exists yet; don't invent any.
- [ ] **Rewrite the write-up in your own words** and fill every [bracket], especially Inspiration and the "Me" part of AI use.
- [ ] Record the demo video (`docs/DEMO_PLAN.md`).
- [ ] Read `docs/KEY_FUNCTIONS.md` and try the quiz, so you can explain the code yourself.
- [ ] Work through `docs/SUBMISSION_CHECKLIST.md`.
- [x] GitHub repo: https://github.com/NotMe22221/FirstSlip (public).
- [x] MIT license added (`LICENSE`, `package.json`, README) at your request.
- [x] Live prototype: https://notme22221.github.io/FirstSlip/ (GitHub Pages, set up by Claude at your request; redeploys on every push to `main`).
- [ ] Submit on Devpost before Dec 28, 2026, 11:45 PM Central.
- [ ] Note: `npm install` pulled the newest package versions (Vite 8, Vitest 5, TypeScript 7, React 19.3). They worked here; if a fresh install breaks later, use the versions in `package-lock.json`.
