# AI Log

Tool: Claude (Anthropic), used in chat. Claude also pushed the first commits to this repo, which is why those commits show the author "Claude".

> NOTE TO SELF (delete before submitting): fill in the "Reviewed / changed by me" lines with what you actually did. Do not leave claims here that you cannot explain.

## 2026-12-15: Core ranking logic and tests
- **Asked for:** a solo web-dev scouting tool; core logic to validate rows, parse CSV and rank teams, plus tests.
- **What AI produced:** `src/ranking.js`, `test/ranking.test.js`, `data/sample-matches.csv`, `package.json`.
- **Problem AI hit:** test script `node --test test/` failed (MODULE_NOT_FOUND); AI changed it to `test/*.test.js`.
- **Reviewed / changed by me:** TODO
- **Kept / rejected and why:** AI chose to skip bad CSV rows and report them instead of throwing. TODO: say whether you agree and why.

## 2026-12-15: Web page
- **Asked for:** a page to load a CSV, show ranked teams, sort and filter.
- **What AI produced:** `web/index.html`, `web/app.js`, `web/style.css`. AI checked it in a headless browser.
- **Problem AI hit:** a test comment had a wrong average (31.0 vs 32.7); AI corrected it.
- **Reviewed / changed by me:** TODO

## 2026-12-15: Documentation
- **Asked for:** drafts of README, DESIGN, TESTING and this log.
- **Reviewed / changed by me:** TODO
