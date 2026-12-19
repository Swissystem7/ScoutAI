const test = require('node:test');
const assert = require('node:assert/strict');
const { teamCarryCounts } = require('../src/lib/team-carry-counts');

test('basic counting of carries per team', () => {
  const events = [
    { type: 'Carry', team: 'Team A' },
    { type: 'Carry', team: 'Team B' },
    { type: 'Carry', team: 'Team A' }
  ];
  const result = teamCarryCounts(events);
  assert.deepStrictEqual(result, [
    { team: 'Team A', carries: 2 },
    { team: 'Team B', carries: 1 }
  ]);
});

test('ignores non‑Carry events', () => {
  const events = [
    { type: 'Shot', team: 'Team A' },
    { type: 'Pass', team: 'Team B' },
    { type: 'Carry', team: 'Team A' }
  ];
  const result = teamCarryCounts(events);
  assert.deepStrictEqual(result, [{ team: 'Team A', carries: 1 }]);
});

test('ignores events with missing or empty team', () => {
  const events = [
    { type: 'Carry', team: '' },
    { type: 'Carry' },
    { type: 'Carry', team: 'Team X' }
  ];
  const result = teamCarryCounts(events);
  assert.deepStrictEqual(result, [{ team: 'Team X', carries: 1 }]);
});

test('sorts by carries descending then team name ascending', () => {
  const events = [
    { type: 'Carry', team: 'Beta' },
    { type: 'Carry', team: 'Alpha' },
    { type: 'Carry', team: 'Beta' },
    { type: 'Carry', team: 'Alpha' },
    { type: 'Carry', team: 'Gamma' }
  ];
  const result = teamCarryCounts(events);
  assert.deepStrictEqual(result, [
    { team: 'Alpha', carries: 2 },
    { team: 'Beta', carries: 2 },
    { team: 'Gamma', carries: 1 }
  ]);
});

test('returns empty array for empty input', () => {
  assert.deepStrictEqual(teamCarryCounts([]), []);
});

test('returns empty array for non‑array input', () => {
  assert.deepStrictEqual(teamCarryCounts(null), []);
  assert.deepStrictEqual(teamCarryCounts({}), []);
});

test('does not mutate the original events array', () => {
  const original = [
    { type: 'Carry', team: 'Team A' },
    { type: 'Carry', team: 'Team B' }
  ];
  const copy = JSON.parse(JSON.stringify(original));
  teamCarryCounts(original);
  assert.deepStrictEqual(original, copy);
});
