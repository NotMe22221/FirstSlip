# ConstructEd 2026: submission checklist for FirstSlip

Sources, re-read Dec 17, 2026: the rules page (constructed-2026.devpost.com/rules), the overview page, and the "Frequent Questions" update.

## What the official rules require

| # | Requirement (from the rules) | Status | What proves it |
|---|---|---|---|
| 1 | Submit on the official ConstructEd 2026 Devpost page **by 11:45 PM Central, Dec 28, 2026** | ☐ **You** | Your Devpost submission confirmation. Not done: Claude does not submit. |
| 2 | Include a **project write-up** (the only required item for every track) | ◐ Draft ready | `docs/WRITEUP_DRAFT.md`. You must fill the [brackets] and rewrite it in your own words. |
| 3 | Projects made before the submission period are allowed | ✅ | Rules: "Builders are welcome to submit projects created before the submission period." |
| 4 | Eligibility: overview says ages 13+, students; the FAQ update says anyone may take part | ✅ (you: first-year CS student) | Overview "Who can participate"; FAQ update #1 |
| 5 | AI use allowed; disclosure encouraged, not required | ✅ Disclosed | Overview + FAQ #3; "AI use" section in the write-up; `AI_USE_LOG.md` |

Note: the overview lists excluded countries/territories, but FAQ #4 says any international participant may submit. This doesn't affect you if you're not in one of those places; ask the organisers if it does.

## Suggested (optional) items for the App/Software track

| Item | Status | What proves it |
|---|---|---|
| Brief write-up: problem, inspiration, solution, process, challenges, future plans | ◐ | `docs/WRITEUP_DRAFT.md` has every section; Inspiration and "What's next" need your words |
| Public GitHub repository | ✅ | https://github.com/NotMe22221/FirstSlip (public, branch `main`). Commits use a repo-only identity (Karthik Uppala, GitHub noreply email). |
| Open-source license | ✅ | MIT: `LICENSE` (Copyright (c) 2026 Karthik Uppala) and `"license": "MIT"` in `package.json`. GitHub shows it on the repo page. |
| Prototype link | ✅ | https://notme22221.github.io/FirstSlip/ (GitHub Pages). The `.github/workflows/deploy-pages.yml` workflow runs the tests, builds, and redeploys on every push to `main`. If a test fails, nothing is deployed. |
| Demo video (no length limit) | ☐ **You** | Script: `docs/DEMO_PLAN.md` |

## Judging criteria and where the submission addresses them

| Criterion | Weight | Where |
|---|---|---|
| Clarity and significance of the educational problem | 30% | Write-up: "The educational problem" (add your own observation) |
| Creativity and originality | 25% | Find the *first* slip, then fix it, then face the same trap again; 12 original problems |
| Quality of solution or prototype | 25% | Working app; 127 tests; build passes; answer keys checked from the math |
| Depth of evaluation and planning | 20% | Blank classmate table and honest limits in the write-up. **Only real results count.** |

## Pre-submission checks done by Claude (Dec 17, 2026)

| Check | Result |
|---|---|
| `npm test` | ✅ 127 passed (5 files) |
| `npm run build` | ✅ succeeded |
| No demo or seeded data | ✅ A fresh browser starts at "0 of 13 finished" with empty history. A test proves it; also checked by hand in the dev and production builds after clearing storage. The only fictional data is inside `src/test/` (fixed timestamps and picks used by tests). |
| Main flow from cleared storage | ✅ find slip (wrong picks, then right) → fix → same-trap problem → finish → progress saved → retake → reload keeps progress → fully correct example → My progress page. Done with mouse and keyboard. |
| Answer keys | ✅ The checker recomputes every first wrong line, fix answer and twin step. Every explanation was also read by hand for math and wording. |
| Secrets | ✅ None: no keys, tokens, `.env` files or passwords |
| Copied assets | ✅ None: no images, fonts, audio or third-party content. The only outside code is open-source npm packages. The app ships only React and React DOM (MIT). Build and test tools are MIT, except TypeScript (Apache-2.0). |
| Network use | ✅ The app makes no network requests |
| Misleading data or claims | ✅ No scores or results are invented. The write-up says three testers can't show learning gains. Phone support is described as "checked at phone width in a browser", not "tested on phones". |

### Fixed during this review
1. Several slip explanations gave away the exact answer to the next "Fix it" question. They now explain the mistake without the answer, and a test enforces this.
2. After picking a problem from the dropdown, keyboard focus stayed in the dropdown, so shortcuts didn't work. Focus now moves to the problem heading, and a test covers it.
3. The focus jump between sections behaved differently in dev and production builds. It is now consistent.
4. If a browser blocks storage (some private modes), the app crashed on load. It now runs without saving, and a test covers it.
5. Slip explanations started with a lowercase letter after "Yes, line N is the first slip." Fixed, with a test.
6. Two feedback messages were reworded for clarity.
7. Write-up: corrected the test count, softened the phone claim, and changed the "Me" part of the AI note so it no longer lists things you may not have done.

## Couldn't verify (flagged)
- A real phone or tablet. Only browser emulation at 375 px and 1280 px was checked, and a 10.0.0.87 LAN request from this PC.
- Real screen readers (NVDA, VoiceOver). Only accessible names were checked in tests.
- Safari and Firefox. Checked only in the built-in Chromium-based browser and jsdom.
- Whether the problems suit your intended learners: no learner has used the app yet.
- Any learning effect: no data exists.
