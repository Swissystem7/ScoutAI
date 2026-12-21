const assert = require('node:assert/strict');
const test = require('node:test');
const { teamCounterpressCounts } = require('../src/lib/team-counterpress-counts');

test('counts counterpresses per team', () => {
  const events = [
    { team: 'A', counterpress: true },
    { team: 'B', counterpress: true },
    { team: 'A', counterpress: true }
  ];
  const expected = [
    { team: 'A', counterpresses: 2 },
    { team: 'B', counterpresses: 1 }
  ];
  assert.deepStrictEqual(teamCounterpressCounts(events), expected);
});

test('ignores events without counterpress flag', () => {
  const events = [
    { team: 'A', counterpress: false },
    { team: 'A' },
    { team: 'B', counterpress: true }
  ];
  const expected = [{ team: 'B', counterpresses: 1 }];
  assert.deepStrictEqual(teamCounterpressCounts(events), expected);
});

test('ignores events with missing or empty team', () => {
  const events = [
    { team: '', counterpress: true },
    { counterpress: true },
    { team: 'C', counterpress: true }
  ];
  const expected = [{ team: 'C', counterpresses: 1 }];
  assert.deepStrictEqual(teamCounterpressCounts(events), expected);
});

test('orders ties alphabetically by team name', () => {
  const events = [
    { team: 'Beta', counterpress: true },
    { team: 'Alpha', counterpress: true },
    { team: 'Beta', counterpress: true },
    { team: 'Alpha', counterpress: true }
  ];
  const expected = [
    { team: 'Alpha', counterpresses: 2 },
    { team: 'Beta', counterpresses: 2 }
  ];
  assert.deepStrictEqual(teamCounterpressCounts(events), expected);
});

test('single team handling', () => {
  const events = [
    { team: 'Solo', counterpress: true },
    { team: 'Solo', counterpress: true }
  ];
  const expected = [{ team: 'Solo', counterpresses: 2 }];
  assert.deepStrictEqual(teamCounterpressCounts(events), expected);
});

test('empty input returns empty array', () => {
  assert.deepStrictEqual(teamCounterpressCounts([]), []);
});

test('non‑array input returns empty array', () => {
  assert.deepStrictEqual(teamCounterpressCounts(null), []);
  assert.deepStrictEqual(teamCounterpressCounts(undefined), []);
});

test('does not mutate the original events array', () => {
  const events = [{ team: 'X', counterpress: true }];
  const copy = JSON.parse(JSON.stringify(events));
  teamCounterpressCounts(events);
  assert.deepStrictEqual(events, copy);
});
