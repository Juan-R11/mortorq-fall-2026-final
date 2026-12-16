# MorTorq Pick List

An offline scouting tool that loads match data from a CSV and ranks teams, so the strategy lead can build a pick list during alliance selection.

**Who uses it:** the scouting team (upload and review data), the strategy team (compare and pick alliance partners) and the drive team (prepare for upcoming matches).
**Demo video:** TODO (add link before submitting)

## What it does
- Loads a CSV of match records (team, match, auto, teleop, endgame points).
- Averages each team's matches and ranks teams by Total, Auto, Teleop or Endgame.
- Lets you filter by team number and click any column header to re-sort.
- Compares any two teams side by side, with the difference for each stat.
- Skips bad rows (typos, missing values) and lists them by line number instead of crashing.
- Runs entirely in the browser with no server calls, so it works with no wifi at the venue.

## Setup and run
You need Node 20+ (tests) and Python 3 (to serve the page locally). There are no dependencies to install.

```bash
git clone https://github.com/Juan-R11/mortorq-fall-2026-final
cd mortorq-fall-2026-final
npm test                      # runs the unit tests
python3 -m http.server 8000   # run from the repo root
```
Then open http://localhost:8000/web/index.html and click **Load sample data**, or choose your own CSV.

Serve from the repo root. Opening `index.html` directly from disk will not work, because browsers block module imports from `file://`.

## CSV format
Header row required, columns in any order, no commas inside values:
```
team,match,auto,teleop,endgame
1234,1,8,22,5
```

## Project layout
- `src/ranking.js`: validation, CSV parsing and ranking (no browser APIs, so it is easy to test)
- `web/`: the page (`index.html`, `app.js`, `style.css`)
- `test/`: unit tests
- `data/sample-matches.csv`: made-up sample data

See `DESIGN.md`, `TESTING.md` and `AI_LOG.md` for decisions, verification and AI use.
