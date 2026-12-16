import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { validateRecord, parseCsv, rankTeams, compareTeams } from '../src/ranking.js';

test('validateRecord accepts a good record and computes total', () => {
  const r = validateRecord({ team: '254', match: '1', auto: '5', teleop: '10', endgame: '2' });
  assert.equal(r.ok, true);
  assert.equal(r.record.total, 17);
});

test('validateRecord rejects missing field', () => {
  const r = validateRecord({ team: 254, match: 1, auto: 5, teleop: 10 });
  assert.equal(r.ok, false);
  assert.match(r.error, /endgame/);
});

test('validateRecord rejects non-numeric and negative scores', () => {
  assert.equal(validateRecord({ team: 1, match: 1, auto: 'abc', teleop: 1, endgame: 1 }).ok, false);
  assert.equal(validateRecord({ team: 1, match: 1, auto: -3, teleop: 1, endgame: 1 }).ok, false);
});

test('validateRecord rejects null and non-object input', () => {
  assert.equal(validateRecord(null).ok, false);
  assert.equal(validateRecord('hello').ok, false);
});

test('parseCsv skips bad rows but keeps good ones, and reports line numbers', () => {
  const csv = 'team,match,auto,teleop,endgame\n1,1,1,1,1\n2,1,oops,1,1\n3,1,2,2,2\n';
  const { records, errors } = parseCsv(csv);
  assert.equal(records.length, 2);
  assert.equal(errors.length, 1);
  assert.match(errors[0], /line 3/);
});

test('parseCsv handles empty file and missing header columns', () => {
  assert.deepEqual(parseCsv('').records, []);
  assert.match(parseCsv('').errors[0], /empty/);
  assert.match(parseCsv('team,match\n1,1').errors[0], /missing column/);
});

test('parseCsv tolerates Windows line endings and blank lines', () => {
  const { records, errors } = parseCsv('team,match,auto,teleop,endgame\r\n1,1,1,1,1\r\n\r\n');
  assert.equal(records.length, 1);
  assert.equal(errors.length, 0);
});

test('rankTeams ranks by average total on the sample data', () => {
  const { records, errors } = parseCsv(readFileSync(new URL('../data/sample-matches.csv', import.meta.url), 'utf8'));
  assert.equal(errors.length, 0);
  const ranked = rankTeams(records);
  // 5678 averages 43.5, 1234 averages 33.67, 9012 averages 32.7, 3456 averages 10
  assert.deepEqual(ranked.map((r) => r.team), [5678, 1234, 9012, 3456]);
  assert.equal(ranked[0].rank, 1);
  assert.equal(ranked[0].total, 43.5);
});

test('rankTeams can rank by a different metric', () => {
  const { records } = parseCsv(readFileSync(new URL('../data/sample-matches.csv', import.meta.url), 'utf8'));
  assert.equal(rankTeams(records, 'auto')[0].team, 9012);
});

test('rankTeams breaks ties by matches played, then team number', () => {
  const records = [
    { team: 20, match: 1, auto: 0, teleop: 10, endgame: 0, total: 10 },
    { team: 10, match: 1, auto: 0, teleop: 10, endgame: 0, total: 10 },
    { team: 30, match: 1, auto: 0, teleop: 10, endgame: 0, total: 10 },
    { team: 30, match: 2, auto: 0, teleop: 10, endgame: 0, total: 10 },
  ];
  assert.deepEqual(rankTeams(records).map((r) => r.team), [30, 10, 20]);
});

test('rankTeams handles empty input and rejects unknown metric', () => {
  assert.deepEqual(rankTeams([]), []);
  assert.throws(() => rankTeams([], 'bogus'), /unknown metric/);
});

test('compareTeams returns both teams and the difference (a minus b)', () => {
  const { records } = parseCsv(readFileSync(new URL('../data/sample-matches.csv', import.meta.url), 'utf8'));
  const rows = rankTeams(records);
  const { a, b, diff } = compareTeams(rows, 5678, 1234);
  assert.equal(a.team, 5678);
  assert.equal(b.team, 1234);
  assert.equal(diff.total, a.total - b.total);
  assert.ok(diff.total > 0);
});

test('compareTeams rejects unknown teams and identical teams', () => {
  const rows = rankTeams([{ team: 1, match: 1, auto: 1, teleop: 1, endgame: 1, total: 3 },
                          { team: 2, match: 1, auto: 2, teleop: 2, endgame: 2, total: 6 }]);
  assert.throws(() => compareTeams(rows, 1, 99), /not found/);
  assert.throws(() => compareTeams(rows, 1, 1), /different/);
});
