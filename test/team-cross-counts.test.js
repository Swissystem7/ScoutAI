const assert = require('node:assert/strict');
const test = require('node:test');
const { teamCrossCounts } = require('../src/lib/team-cross-counts.js');

test('counts crosses per team', () => {
  const events = [
    { team: 'Blue FC', type: 'Pass', cross: true },
    { team: 'Red United', type: 'Pass', cross: true },
    { team: 'Blue FC', type: 'Pass', cross: true },
    { team: 'Blue FC', type: 'Pass', cross: true }
  ];
  assert.deepEqual(teamCrossCounts(events), [
    { team: 'Blue FC', crosses: 3 },
    { team: 'Red United', crosses: 1 }
  ]);
});

test('non-pass events are ignored', () => {
  const events = [
    { team: 'Blue FC', type: 'Shot', cross: true },
    { team: 'Red United', type: 'Pressure', cross: true },
    { team: 'Green Athletic', type: 'Clearance', cross: true },
    { team: 'Blue FC', type: 'Pass', cross: true }
  ];
  assert.deepEqual(teamCrossCounts(events), [{ team: 'Blue FC', crosses: 1 }]);
});

test('pass without cross ignored', () => {
  const events = [
    { team: 'Blue FC', type: 'Pass', cross: true },
    { team: 'Blue FC', type: 'Pass', cross: false },
    { team: 'Blue FC', type: 'Pass' },
    { team: 'Red United', type: 'Pass', cross: null }
  ];
  assert.deepEqual(teamCrossCounts(events), [{ team: 'Blue FC', crosses: 1 }]);
});

test('missing team ignored', () => {
  const events = [
    null,
    undefined,
    'not an event',
    { type: 'Pass', cross: true },
    { team: '', type: 'Pass', cross: true },
    { team: '   ', type: 'Pass', cross: true },
    { team: null, type: 'Pass', cross: true },
    { team: 42, type: 'Pass', cross: true },
    { team: 'Blue FC', type: 'Pass', cross: true }
  ];
  assert.deepEqual(teamCrossCounts(events), [{ team: 'Blue FC', crosses: 1 }]);
});

test('ordering and ties', () => {
  const events = [
    { team: 'Valencia', type: 'Pass', cross: true },
    { team: 'Arsenal', type: 'Pass', cross: true },
    { team: 'Milan', type: 'Pass', cross: true },
    { team: 'Valencia', type: 'Pass', cross: true },
    { team: 'Arsenal', type: 'Pass', cross: true },
    { team: 'Milan', type: 'Pass', cross: true },
    { team: 'Gamma', type: 'Pass', cross: true },
    { team: 'Gamma', type: 'Pass', cross: true },
    { team: 'Gamma', type: 'Pass', cross: true }
  ];
  assert.deepEqual(teamCrossCounts(events), [
    { team: 'Gamma', crosses: 3 },
    { team: 'Arsenal', crosses: 2 },
    { team: 'Milan', crosses: 2 },
    { team: 'Valencia', crosses: 2 }
  ]);
});

test('empty input', () => {
  assert.deepEqual(teamCrossCounts([]), []);
});

test('non-array input', () => {
  for (const input of [undefined, null, {}, 'events', 123, true]) {
    assert.deepEqual(teamCrossCounts(input), []);
  }
});

test('inputs not mutated', () => {
  const events = [
    Object.freeze({ team: 'Red United', type: 'Pass', cross: true }),
    Object.freeze({ team: 'Blue FC', type: 'Pass', cross: true }),
    Object.freeze({ team: 'Blue FC', type: 'Pass', cross: true })
  ];
  Object.freeze(events);
  const snapshot = JSON.parse(JSON.stringify(events));

  const result = teamCrossCounts(events);
  assert.deepEqual(result, [
    { team: 'Blue FC', crosses: 2 },
    { team: 'Red United', crosses: 1 }
  ]);
  assert.deepEqual(events, snapshot);
});
