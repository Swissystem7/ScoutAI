const assert = require('node:assert/strict');
const test = require('node:test');
const { teamDispossessedCounts } = require('../src/lib/team-dispossessed-counts.js');

test('counts dispossessed events per team', () => {
  const events = [
    { team: 'Arsenal', type: 'Dispossessed' },
    { team: 'Arsenal', type: 'Dispossessed' },
    { team: 'Chelsea', type: 'Dispossessed' }
  ];
  assert.deepEqual(teamDispossessedCounts(events), [
    { team: 'Arsenal', dispossessed: 2 },
    { team: 'Chelsea', dispossessed: 1 }
  ]);
});

test('ignores other event types and missing types', () => {
  const events = [
    { team: 'Arsenal', type: 'Dispossessed' },
    { team: 'Arsenal', type: 'Shot' },
    { team: 'Arsenal', type: 'Pass' },
    { team: 'Arsenal', type: 'dispossessed' },
    { team: 'Arsenal' }
  ];
  assert.deepEqual(teamDispossessedCounts(events), [{ team: 'Arsenal', dispossessed: 1 }]);
});

test('ignores missing, empty, or invalid team and non-object events', () => {
  const events = [
    { type: 'Dispossessed' },
    { team: '', type: 'Dispossessed' },
    { team: '   ', type: 'Dispossessed' },
    { team: null, type: 'Dispossessed' },
    { team: undefined, type: 'Dispossessed' },
    { team: 123, type: 'Dispossessed' },
    null,
    'Dispossessed',
    { team: 'Liverpool', type: 'Dispossessed' }
  ];
  assert.deepEqual(teamDispossessedCounts(events), [{ team: 'Liverpool', dispossessed: 1 }]);
});

test('orders results by dispossessed count descending', () => {
  const events = [
    { team: 'Low FC', type: 'Dispossessed' },
    { team: 'Mid FC', type: 'Dispossessed' },
    { team: 'Mid FC', type: 'Dispossessed' },
    { team: 'Top FC', type: 'Dispossessed' },
    { team: 'Top FC', type: 'Dispossessed' },
    { team: 'Top FC', type: 'Dispossessed' }
  ];
  assert.deepEqual(teamDispossessedCounts(events), [
    { team: 'Top FC', dispossessed: 3 },
    { team: 'Mid FC', dispossessed: 2 },
    { team: 'Low FC', dispossessed: 1 }
  ]);
});

test('breaks ties by team name ascending', () => {
  const events = [
    { team: 'Zeta', type: 'Dispossessed' },
    { team: 'Beta', type: 'Dispossessed' },
    { team: 'Alpha', type: 'Dispossessed' },
    { team: 'Zeta', type: 'Dispossessed' },
    { team: 'Alpha', type: 'Dispossessed' },
    { team: 'Beta', type: 'Dispossessed' }
  ];
  assert.deepEqual(teamDispossessedCounts(events), [
    { team: 'Alpha', dispossessed: 2 },
    { team: 'Beta', dispossessed: 2 },
    { team: 'Zeta', dispossessed: 2 }
  ]);
});

test('handles single team', () => {
  const events = [
    { team: 'Arsenal', type: 'Dispossessed' },
    { team: 'Arsenal', type: 'Dispossessed' }
  ];
  assert.deepEqual(teamDispossessedCounts(events), [{ team: 'Arsenal', dispossessed: 2 }]);
});

test('handles empty input array', () => {
  assert.deepEqual(teamDispossessedCounts([]), []);
});

test('returns empty array for non-array input', () => {
  for (const input of [undefined, null, {}, 'Dispossessed', 123, true]) {
    assert.deepEqual(teamDispossessedCounts(input), []);
  }
});

test('does not mutate input array or event objects', () => {
  const events = Object.freeze([
    Object.freeze({ team: 'Chelsea', type: 'Dispossessed' }),
    Object.freeze({ team: 'Arsenal', type: 'Dispossessed' }),
    Object.freeze({ team: 'Arsenal', type: 'Pass' })
  ]);
  const snapshot = JSON.parse(JSON.stringify(events));
  const result = teamDispossessedCounts(events);
  assert.deepEqual(events, snapshot);
  assert.deepEqual(result, [
    { team: 'Arsenal', dispossessed: 1 },
    { team: 'Chelsea', dispossessed: 1 }
  ]);
});

test('supports team object with name property', () => {
  const events = [
    { team: { name: 'Arsenal' }, type: 'Dispossessed' },
    { team: { name: 'Arsenal' }, type: 'Dispossessed' },
    { team: { name: 'Chelsea' }, type: 'Dispossessed' }
  ];
  assert.deepEqual(teamDispossessedCounts(events), [
    { team: 'Arsenal', dispossessed: 2 },
    { team: 'Chelsea', dispossessed: 1 }
  ]);
});
