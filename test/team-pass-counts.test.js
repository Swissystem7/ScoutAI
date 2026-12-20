const test = require('node:test');
const assert = require('node:assert/strict');

const { teamPassCounts } = require('../src/lib/team-pass-counts');

test('basic counting across multiple teams', () => {
  const events = [
    { team: 'A', type: 'Pass' },
    { team: 'B', type: 'Pass' },
    { team: 'A', type: 'Pass' },
    { team: 'C', type: 'Shot' },
    { team: 'B', type: 'Pass' },
    { team: 'B', type: 'Pass' }
  ];
  const result = teamPassCounts(events);
  assert.deepEqual(result, [
    { team: 'B', passes: 3 },
    { team: 'A', passes: 2 }
  ]);
});

test('non‑Pass events are ignored', () => {
  const events = [
    { team: 'A', type: 'Shot' },
    { team: 'A', type: 'Pressure' }
  ];
  assert.deepEqual(teamPassCounts(events), []);
});

test('events with missing or empty team are ignored', () => {
  const events = [
    { type: 'Pass' },
    { team: '', type: 'Pass' },
    { team: null, type: 'Pass' },
    { team: 'A', type: 'Pass' }
  ];
  assert.deepEqual(teamPassCounts(events), [{ team: 'A', passes: 1 }]);
});

test('sorting: descending passes then alphabetical team', () => {
  const events = [
    { team: 'Beta', type: 'Pass' },
    { team: 'Alpha', type: 'Pass' },
    { team: 'Beta', type: 'Pass' },
    { team: 'Alpha', type: 'Pass' },
    { team: 'Gamma', type: 'Pass' }
  ];
  const result = teamPassCounts(events);
  assert.deepEqual(result, [
    { team: 'Alpha', passes: 2 },
    { team: 'Beta', passes: 2 },
    { team: 'Gamma', passes: 1 }
  ]);
});

test('single team counting', () => {
  const events = [
    { team: 'Solo', type: 'Pass' },
    { team: 'Solo', type: 'Pass' }
  ];
  assert.deepEqual(teamPassCounts(events), [{ team: 'Solo', passes: 2 }]);
});

test('empty input array returns empty array', () => {
  assert.deepEqual(teamPassCounts([]), []);
});

test('non‑array input returns empty array', () => {
  assert.deepEqual(teamPassCounts(null), []);
  assert.deepEqual(teamPassCounts(undefined), []);
  assert.deepEqual(teamPassCounts({}), []);
});

test('input array is not mutated', () => {
  const events = [
    { team: 'A', type: 'Pass' },
    { team: 'B', type: 'Pass' }
  ];
  const copy = JSON.parse(JSON.stringify(events));
  teamPassCounts(events);
  assert.deepEqual(events, copy);
});
