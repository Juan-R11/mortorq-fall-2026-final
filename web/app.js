import { parseCsv, rankTeams } from '../src/ranking.js';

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
document.querySelector('thead').addEventListener('click', (e) => {
  const key = e.target.dataset?.key;
  if (!key) return;
  ascending = sortKey === key ? !ascending : false;
  sortKey = key;
  render();
});
