# AI Log

Tool: Claude (Anthropic), used in chat. Claude also pushed the first commits to this repo, which is why those commits show the author "Claude".

## 2026-12-15: Core ranking logic and tests
- **Asked for:** a solo web-dev scouting tool; core logic to validate rows, parse CSV and rank teams, plus tests.
- **What AI produced:** `src/ranking.js`, `test/ranking.test.js`, `data/sample-matches.csv`, `package.json`.
- **Problem AI hit:** test script `node --test test/` failed (MODULE_NOT_FOUND); AI changed it to `test/*.test.js`.
- **Reviewed / changed by me:** I read ranking.js and the tests on GitHub. I did not change the code.
- **Kept / rejected and why:** AI chose to skip bad CSV rows and report them instead of throwing. I kept it because one typo at a competition should not block the whole pick list, and the page shows how many rows were skipped.

## 2026-12-15: Web page
- **Asked for:** a page to load a CSV, show ranked teams, sort and filter.
- **What AI produced:** `web/index.html`, `web/app.js`, `web/style.css`. AI checked it in a headless browser.
- **Problem AI hit:** a test comment had a wrong average (31.0 vs 32.7); AI corrected it.
- **Reviewed / changed by me:** I reviewed the page code on GitHub and did not run it myself. I did not change the code.

## 2026-12-15: Documentation
- **Asked for:** drafts of README, DESIGN, TESTING and this log.
- **Reviewed / changed by me:** I opened and merged the pull requests for these files. I did not rewrite them.

## 2026-12-15: Team comparison (missing acceptance criterion)
- **Asked for:** check the repo against the kickoff issue; AI found the "compare two teams side by side" criterion was not built and added it.
- **What AI produced:** `compareTeams()` in `src/ranking.js`, two tests, and a compare section on the page.
- **Reviewed / changed by me:** I ran the comparison feature in the browser, checked that 5678 vs 1234 shows the expected differences, and demonstrated it in my demo video. I did not change the code.
