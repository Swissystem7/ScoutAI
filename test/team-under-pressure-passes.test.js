const assert = require('node:assert/strict');
const test = require('node:test');
const { teamUnderPressurePasses } = require('../src/lib/team-under-pressure-passes.js');

test('counts passes played under pressure per team', () => {
  const events = [
    { team: 'Arsenal', type: 'Pass', underPressure: true },
    { team: 'Barcelona', type: 'Pass', underPressure: true },
    { team: 'Arsenal', type: 'Pass', underPressure: true },
    { team: 'Arsenal', type: 'Pass', underPressure: true }
  ];

  assert.deepEqual(teamUnderPressurePasses(events), [
    { team: 'Arsenal', underPressurePasses: 3 },
    { team: 'Barcelona', underPressurePasses: 1 }
  ]);
});

test('ignores passes without underPressure === true', () => {
  const events = [
    { team: 'Arsenal', type: 'Pass', underPressure: true },
    { team: 'Arsenal', type: 'Pass', underPressure: false },
    { team: 'Chelsea', type: 'Pass', underPressure: false },
    { team: 'Chelsea', type: 'Pass' },
    { team: 'Chelsea', type: 'Pass', underPressure: 1 },
    { team: 'Chelsea', type: 'Pass', underPressure: 'true' },
    { team: 'Chelsea', type: 'Pass', underPressure: null },
    { team: 'Chelsea', type: 'Pass', underPressure: undefined }
  ];

  assert.deepEqual(teamUnderPressurePasses(events), [{ team: 'Arsenal', underPressurePasses: 1 }]);
});

test('ignores non-Pass events even when underPressure is true', () => {
  const events = [
    { team: 'Arsenal', type: 'Pass', underPressure: true },
    { team: 'Arsenal', type: 'Shot', underPressure: true },
    { team: 'Barcelona', type: 'Carry', underPressure: true },
    { team: 'Barcelona', type: 'Pressure', underPressure: true },
    { team: 'Chelsea', type: 'pass', underPressure: true },
    { team: 'Chelsea', type: null, underPressure: true },
    { team: 'Chelsea', underPressure: true }
  ];

  assert.deepEqual(teamUnderPressurePasses(events), [{ team: 'Arsenal', underPressurePasses: 1 }]);
});

test('ignores events with missing, empty, or non-string team', () => {
  const events = [
    { team: 'Liverpool', type: 'Pass', underPressure: true },
    { type: 'Pass', underPressure: true },
    { team: '', type: 'Pass', underPressure: true },
    { team: '   ', type: 'Pass', underPressure: true },
    { team: null, type: 'Pass', underPressure: true },
    { team: undefined, type: 'Pass', underPressure: true },
    { team: 42, type: 'Pass', underPressure: true },
    { team: { name: 'Liverpool' }, type: 'Pass', underPressure: true },
    null,
    undefined,
    'not-an-event'
  ];

  assert.deepEqual(teamUnderPressurePasses(events), [{ team: 'Liverpool', underPressurePasses: 1 }]);
});

test('orders by underPressurePasses descending and breaks ties by team ascending', () => {
  const events = [
    { team: 'Valencia', type: 'Pass', underPressure: true },
    { team: 'Arsenal', type: 'Pass', underPressure: true },
    { team: 'Milan', type: 'Pass', underPressure: true },
    { team: 'Milan', type: 'Pass', underPressure: true },
    { team: 'Valencia', type: 'Pass', underPressure: true },
    { team: 'Barcelona', type: 'Pass', underPressure: true },
    { team: 'Barcelona', type: 'Pass', underPressure: true },
    { team: 'Barcelona', type: 'Pass', underPressure: true }
  ];

  assert.deepEqual(teamUnderPressurePasses(events), [
    { team: 'Barcelona', underPressurePasses: 3 },
    { team: 'Milan', underPressurePasses: 2 },
    { team: 'Valencia', underPressurePasses: 2 },
    { team: 'Arsenal', underPressurePasses: 1 }
  ]);
});

test('returns empty array for empty input', () => {
  assert.deepEqual(teamUnderPressurePasses([]), []);
});

test('returns empty array for non-array input', () => {
  assert.deepEqual(teamUnderPressurePasses(null), []);
  assert.deepEqual(teamUnderPressurePasses(undefined), []);
  assert.deepEqual(teamUnderPressurePasses({}), []);
  assert.deepEqual(teamUnderPressurePasses('events'), []);
  assert.deepEqual(teamUnderPressurePasses(123), []);
  assert.deepEqual(teamUnderPressurePasses(true), []);
});

test('does not mutate input array or event objects', () => {
  const events = [
    Object.freeze({ team: 'Barcelona', type: 'Pass', underPressure: true }),
    Object.freeze({ team: 'Arsenal', type: 'Pass', underPressure: true }),
    Object.freeze({ team: 'Arsenal', type: 'Pass', underPressure: false })
  ];
  Object.freeze(events);

  const snapshot = structuredClone(events);
  const result = teamUnderPressurePasses(events);

  assert.deepEqual(events, snapshot);
  assert.deepEqual(result, [
    { team: 'Arsenal', underPressurePasses: 1 },
    { team: 'Barcelona', underPressurePasses: 1 }
  ]);
});
