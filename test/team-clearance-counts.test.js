const assert = require('node:assert/strict');
const test = require('node:test');
const { teamClearanceCounts } = require('../src/lib/team-clearance-counts.js');

test('counts clearances taken per team', () => {
  const events = [
    { team: 'Blue FC', type: 'Clearance' },
    { team: 'Red United', type: 'Clearance' },
    { team: 'Blue FC', type: 'Clearance' },
    { team: 'Blue FC', type: 'Clearance' }
  ];
  assert.deepEqual(teamClearanceCounts(events), [
    { team: 'Blue FC', clearances: 3 },
    { team: 'Red United', clearances: 1 }
  ]);
});

test('non-clearance events are ignored', () => {
  const events = [
    { team: 'Blue FC', type: 'Clearance' },
    { team: 'Blue FC', type: 'Pass' },
    { team: 'Blue FC', type: 'Shot' },
    { team: 'Red United', type: 'Pressure' },
    { team: 'Red United', type: 'Foul' }
  ];
  assert.deepEqual(teamClearanceCounts(events), [{ team: 'Blue FC', clearances: 1 }]);
});

test('missing or empty team is ignored', () => {
  const events = [
    null,
    undefined,
    'not an event',
    { type: 'Clearance' },
    { team: '', type: 'Clearance' },
    { team: '   ', type: 'Clearance' },
    { team: null, type: 'Clearance' },
    { team: 42, type: 'Clearance' },
    { team: 'Blue FC', type: 'Clearance' }
  ];
  assert.deepEqual(teamClearanceCounts(events), [{ team: 'Blue FC', clearances: 1 }]);
});

test('orders results by clearances descending and breaks ties by team name ascending', () => {
  const events = [
    { team: 'Valencia', type: 'Clearance' },
    { team: 'Arsenal', type: 'Clearance' },
    { team: 'Gamma', type: 'Clearance' },
    { team: 'Gamma', type: 'Clearance' },
    { team: 'Gamma', type: 'Clearance' },
    { team: 'Arsenal', type: 'Clearance' },
    { team: 'Milan', type: 'Clearance' },
    { team: 'Milan', type: 'Clearance' }
  ];
  assert.deepEqual(teamClearanceCounts(events), [
    { team: 'Gamma', clearances: 3 },
    { team: 'Arsenal', clearances: 2 },
    { team: 'Milan', clearances: 2 },
    { team: 'Valencia', clearances: 1 }
  ]);
});

test('handles single team correctly', () => {
  const events = [
    { team: 'Blue FC', type: 'Clearance' },
    { team: 'Blue FC', type: 'Clearance' }
  ];
  assert.deepEqual(teamClearanceCounts(events), [{ team: 'Blue FC', clearances: 2 }]);
});

test('empty input returns an empty array', () => {
  assert.deepEqual(teamClearanceCounts([]), []);
});

test('non-array input returns an empty array', () => {
  for (const input of [undefined, null, {}, 'events', 123, true]) {
    assert.deepEqual(teamClearanceCounts(input), []);
  }
});

test('inputs are not mutated', () => {
  const events = [
    Object.freeze({ team: 'Red United', type: 'Clearance' }),
    Object.freeze({ team: 'Blue FC', type: 'Clearance' }),
    Object.freeze({ team: 'Blue FC', type: 'Clearance' })
  ];
  Object.freeze(events);
  const snapshot = JSON.parse(JSON.stringify(events));

  const result = teamClearanceCounts(events);
  assert.deepEqual(result, [
    { team: 'Blue FC', clearances: 2 },
    { team: 'Red United', clearances: 1 }
  ]);
  assert.deepEqual(events, snapshot);
});
