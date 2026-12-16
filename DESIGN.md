# Design

## Problem and users
During alliance selection the strategy lead needs a ranked list of teams from scouted match data, fast, in a venue where wifi is unreliable.

## Approaches considered

### 1. Static page, no backend (chosen)
HTML + JavaScript running in the browser; data comes from a CSV file.
- Pros: works offline; nothing to host; nothing to crash mid-event; easy for a teammate to run.
- Cons: no shared storage, so data is loaded per device; no live updates between scouters.

### 2. Backend server with a database
A small server stores matches entered by scouters and serves the pick list.
- Pros: shared live data across devices.
- Cons: needs hosting and network at the venue, which is the exact thing we cannot count on; more moving parts than a solo project can test well.

### Other decisions
- **CSV vs JSON input:** CSV chosen because scouting data is usually exported from spreadsheets. JSON would be easier to parse but harder for scouters to produce.
- **Average vs median:** average chosen for simplicity and because it is easy to explain. Median would resist one-off outliers (see limitations).
- **Skip bad rows vs fail the whole file:** skipping and reporting means one typo does not block the event. Tradeoff: a skipped row slightly changes a team's average, so the page shows how many rows were skipped.
- **Plain JS, no framework, no dependencies:** nothing to install or pin, smaller surface to explain. `ranking.js` has no browser or Node-only APIs so the same file runs in tests and on the page.
- **Tie-break:** more matches played first (a bigger sample is more reliable), then lower team number so results are deterministic.

## Known limitations
- Ranks by simple average only; ignores opponent strength and match-to-match trend.
- One bad match can pull a team's average with only a few matches played.
- CSV parser does not support quoted values containing commas.
- Data is made up (`data/sample-matches.csv`); the field names (auto/teleop/endgame) need to match the real game's scoring.
- No saving between sessions; reload the CSV each time.
