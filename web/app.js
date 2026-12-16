import { parseCsv, rankTeams, compareTeams } from '../src/ranking.js';

const $ = (id) => document.getElementById(id);
let records = [];
let sortKey = null; // null = keep the ranking order from rankTeams
let ascending = false;

function render() {
  const metric = $('metric').value;
  const query = $('filter').value.trim();
  let rows = rankTeams(records, metric);
  if (query) rows = rows.filter((r) => String(r.team).includes(query));
  if (sortKey) {
    rows = [...rows].sort((a, b) => (a[sortKey] - b[sortKey]) * (ascending ? 1 : -1));
  }
  const tbody = $('table').tBodies[0];
  tbody.replaceChildren(...rows.map((r) => {
    const tr = document.createElement('tr');
    for (const key of ['rank', 'team', 'matches', 'auto', 'teleop', 'endgame', 'total']) {
      const td = document.createElement('td');
      td.textContent = Number.isInteger(r[key]) ? r[key] : r[key].toFixed(1);
      tr.append(td);
    }
    return tr;
  }));
  $('table').hidden = records.length === 0;
  for (const th of document.querySelectorAll('th')) {
    th.classList.toggle('sorted', th.dataset.key === sortKey);
    th.classList.toggle('asc', th.dataset.key === sortKey && ascending);
  }
}

function renderCompare() {
  const rows = rankTeams(records, 'total');
  const section = $('compare');
  section.hidden = rows.length < 2;
  if (rows.length < 2) return;
  const selA = $('teamA');
  const selB = $('teamB');
  const prevA = selA.value;
  const prevB = selB.value;
  for (const sel of [selA, selB]) {
    sel.replaceChildren(...rows.map((r) => new Option(r.team, r.team)));
  }
  selA.value = rows.some((r) => String(r.team) === prevA) ? prevA : rows[0].team;
  selB.value = rows.some((r) => String(r.team) === prevB) ? prevB : rows[1].team;
  const table = $('compare-table');
  try {
    const { a, b, diff } = compareTeams(rows, selA.value, selB.value);
    $('compare-msg').textContent = '';
    $('head-a').textContent = `Team ${a.team}`;
    $('head-b').textContent = `Team ${b.team}`;
    const fmt = (n) => (Number.isInteger(n) ? n : n.toFixed(1));
    table.tBodies[0].replaceChildren(...['matches', 'auto', 'teleop', 'endgame', 'total'].map((k) => {
      const tr = document.createElement('tr');
      const cells = [k[0].toUpperCase() + k.slice(1), fmt(a[k]), fmt(b[k]), (diff[k] > 0 ? '+' : '') + fmt(diff[k])];
      for (const c of cells) { const td = document.createElement('td'); td.textContent = c; tr.append(td); }
      return tr;
    }));
    table.hidden = false;
  } catch (err) {
    $('compare-msg').textContent = err.message;
    table.hidden = true;
  }
}

function load(text, label) {
  const result = parseCsv(text);
  records = result.records;
  $('errors').replaceChildren(...result.errors.map((e) => {
    const li = document.createElement('li');
    li.textContent = e;
    return li;
  }));
  $('status').textContent = records.length
    ? `${label}: ${records.length} matches loaded, ${result.errors.length} rows skipped.`
    : `${label}: no usable rows. ${result.errors[0] ?? ''}`;
  render();
  renderCompare();
}

$('file').addEventListener('change', async (e) => {
  const file = e.target.files[0];
  if (file) load(await file.text(), file.name);
});

// The sample button fetches a bundled file; if that fails (opened from disk, offline cache miss),
// we say so instead of failing silently.
$('sample').addEventListener('click', async () => {
  try {
    const res = await fetch('../data/sample-matches.csv');
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    load(await res.text(), 'sample-matches.csv');
  } catch (err) {
    $('status').textContent = `Could not load sample data (${err.message}). Use the file picker instead.`;
  }
});

$('metric').addEventListener('change', () => { sortKey = null; render(); });
$('filter').addEventListener('input', render);
$('teamA').addEventListener('change', renderCompare);
$('teamB').addEventListener('change', renderCompare);
document.querySelector('thead').addEventListener('click', (e) => {
  const key = e.target.dataset?.key;
  if (!key) return;
  ascending = sortKey === key ? !ascending : false;
  sortKey = key;
  render();
});
