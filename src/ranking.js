// Core logic: parse match records, validate them, and rank teams.
// No browser or Node-only APIs here, so the same file runs in tests and on the page.

export const NUMERIC_FIELDS = ['auto', 'teleop', 'endgame'];
export const REQUIRED_FIELDS = ['team', 'match', ...NUMERIC_FIELDS];

// Returns { ok: true, record } or { ok: false, error }.
// Input values may be strings (from CSV) or numbers (from JSON).
export function validateRecord(raw) {
  if (raw === null || typeof raw !== 'object') {
    return { ok: false, error: 'record is not an object' };
  }
  for (const field of REQUIRED_FIELDS) {
    if (raw[field] === undefined || raw[field] === null || String(raw[field]).trim() === '') {
      return { ok: false, error: `missing field "${field}"` };
    }
  }
  const team = Number(raw.team);
  const match = Number(raw.match);
  if (!Number.isInteger(team) || team <= 0) {
    return { ok: false, error: `team "${raw.team}" is not a positive integer` };
  }
  if (!Number.isInteger(match) || match <= 0) {
    return { ok: false, error: `match "${raw.match}" is not a positive integer` };
  }
  const record = { team, match };
  for (const field of NUMERIC_FIELDS) {
    const value = Number(raw[field]);
    if (!Number.isFinite(value) || value < 0) {
      return { ok: false, error: `${field} "${raw[field]}" is not a non-negative number` };
    }
    record[field] = value;
  }
  record.total = record.auto + record.teleop + record.endgame;
  return { ok: true, record };
}

// Parses simple CSV (header row required, no quoted commas).
// Bad rows are skipped and reported, so one typo does not lose a whole event.
export function parseCsv(text) {
  const errors = [];
  const records = [];
  if (typeof text !== 'string' || text.trim() === '') {
    return { records, errors: ['file is empty'] };
  }
  const lines = text.trim().split(/\r?\n/);
  const header = lines[0].split(',').map((h) => h.trim().toLowerCase());
  const missing = REQUIRED_FIELDS.filter((f) => !header.includes(f));
  if (missing.length > 0) {
    return { records, errors: [`header is missing column(s): ${missing.join(', ')}`] };
  }
  for (let i = 1; i < lines.length; i++) {
    if (lines[i].trim() === '') continue;
    const cells = lines[i].split(',').map((c) => c.trim());
    const raw = Object.fromEntries(header.map((h, idx) => [h, cells[idx]]));
    const result = validateRecord(raw);
    if (result.ok) records.push(result.record);
    else errors.push(`line ${i + 1}: ${result.error}`);
  }
  return { records, errors };
}

// Groups records by team and computes averages.
// metric: 'total' | 'auto' | 'teleop' | 'endgame'
export function rankTeams(records, metric = 'total') {
  if (![...NUMERIC_FIELDS, 'total'].includes(metric)) {
    throw new Error(`unknown metric "${metric}"`);
  }
  const byTeam = new Map();
  for (const r of records) {
    if (!byTeam.has(r.team)) byTeam.set(r.team, []);
    byTeam.get(r.team).push(r);
  }
  const rows = [];
  for (const [team, matches] of byTeam) {
    const avg = (field) => matches.reduce((sum, m) => sum + m[field], 0) / matches.length;
    rows.push({
      team,
      matches: matches.length,
      auto: avg('auto'),
      teleop: avg('teleop'),
      endgame: avg('endgame'),
      total: avg('total'),
    });
  }
  // Highest metric first; ties broken by more matches played (more reliable), then team number.
  rows.sort((a, b) => b[metric] - a[metric] || b.matches - a.matches || a.team - b.team);
  return rows.map((row, i) => ({ rank: i + 1, ...row }));
}

// Compares two teams side by side using rankTeams() output.
// Returns { a, b, diff } where diff[field] = a[field] - b[field] for each stat.
export function compareTeams(rows, teamA, teamB) {
  const a = rows.find((r) => r.team === Number(teamA));
  const b = rows.find((r) => r.team === Number(teamB));
  if (!a) throw new Error(`team ${teamA} not found`);
  if (!b) throw new Error(`team ${teamB} not found`);
  if (a.team === b.team) throw new Error('choose two different teams');
  const diff = {};
  for (const field of ['matches', ...NUMERIC_FIELDS, 'total']) diff[field] = a[field] - b[field];
  return { a, b, diff };
}
