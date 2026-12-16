# Testing

## Automated tests
```bash
npm test
```
Uses Node's built-in test runner (no dependencies). Expected result: 13 tests, 13 pass.

What is covered (`test/ranking.test.js`):
- Valid record accepted and total computed.
- Missing field, non-numeric score, negative score, null/non-object input rejected.
- CSV: bad rows skipped with line numbers, empty file, missing header columns, Windows line endings and blank lines.
- Ranking: correct order on the sample data, ranking by another metric, tie-breaking, empty input, unknown metric.
- Comparison: both teams and the difference returned; unknown team and identical teams rejected.

## Manual check of the web page
1. `python3 -m http.server 8000` from the repo root, open http://localhost:8000/web/index.html
2. Click **Load sample data**. Expect order 5678, 1234, 9012, 3456 and "9 matches loaded, 0 rows skipped".
3. Click the **Team** header: sorts by team number; click again to reverse.
4. Type `12` in the filter: 2 rows (1234, 9012).
5. Scroll to **Compare two teams**: with the sample data, Team A 5678 vs Team B 1234 shows Total 43.5 vs 33.7 (+9.8). Choosing the same team twice shows an error.
6. Choose a CSV with a bad value (e.g. `2,1,x,1,1`): the good rows load and the bad one is listed as `line N: auto "x" is not a non-negative number`.

## Bugs found
- The first `npm test` script was `node --test test/` and crashed with `MODULE_NOT_FOUND`: Node treated `test/` as a module path. Fixed by pointing at `test/*.test.js`.
- A comment in the ranking test said team 9012 averages 31.0; the real average is 32.7. The test only checked order so it still passed. Found while verifying numbers in the UI; fixed the comment.

## Not covered
- The browser code in `web/app.js` has no automated tests; it was checked by hand.
- No tests with real match data.
