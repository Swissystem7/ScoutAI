const assert = require('node:assert/strict');
const test = require('node:test');
const { playerUnderPressurePasses } = require('../src/lib/player-under-pressure-passes.js');

test('counts passes played under pressure per player', () => {
  const events = [
    { playerId: 'p1', type: 'Pass', underPressure: true },
    { playerId: 'p2', type: 'Pass', underPressure: true },
    { playerId: 'p1', type: 'Pass', underPressure: true },
    { playerId: 'p1', type: 'Pass', underPressure: true }
  ];

  assert.deepEqual(playerUnderPressurePasses(events), [
    { playerId: 'p1', underPressurePasses: 3 },
    { playerId: 'p2', underPressurePasses: 1 }
  ]);
});

test('ignores passes without underPressure === true', () => {
  const events = [
    { playerId: 'p1', type: 'Pass', underPressure: true },
    { playerId: 'p1', type: 'Pass', underPressure: false },
    { playerId: 'p2', type: 'Pass' },
    { playerId: 'p2', type: 'Pass', underPressure: null },
    { playerId: 'p2', type: 'Pass', underPressure: 1 },
    { playerId: 'p2', type: 'Pass', underPressure: 'true' }
  ];

  assert.deepEqual(playerUnderPressurePasses(events), [{ playerId: 'p1', underPressurePasses: 1 }]);
});

test('ignores non-Pass events even when underPressure is true', () => {
  const events = [
    { playerId: 'p1', type: 'Pass', underPressure: true },
    { playerId: 'p1', type: 'Shot', underPressure: true },
    { playerId: 'p2', type: 'Carry', underPressure: true },
    { playerId: 'p2', type: 'pass', underPressure: true },
    { playerId: 'p2', underPressure: true }
  ];

  assert.deepEqual(playerUnderPressurePasses(events), [{ playerId: 'p1', underPressurePasses: 1 }]);
});

test('ignores events with missing, empty, or invalid playerId and non-object entries', () => {
  const events = [
    { playerId: 'p1', type: 'Pass', underPressure: true },
    { type: 'Pass', underPressure: true },
    { playerId: null, type: 'Pass', underPressure: true },
    { playerId: undefined, type: 'Pass', underPressure: true },
    { playerId: '', type: 'Pass', underPressure: true },
    { playerId: '   ', type: 'Pass', underPressure: true },
    { playerId: Number.NaN, type: 'Pass', underPressure: true },
    { playerId: Number.POSITIVE_INFINITY, type: 'Pass', underPressure: true },
    { playerId: {}, type: 'Pass', underPressure: true },
    null,
    undefined,
    'not-an-event'
  ];

  assert.deepEqual(playerUnderPressurePasses(events), [{ playerId: 'p1', underPressurePasses: 1 }]);
});

test('sorts by underPressurePasses descending and breaks ties by playerId ascending', () => {
  const stringEvents = [
    { playerId: 'p3', type: 'Pass', underPressure: true },
    { playerId: 'p1', type: 'Pass', underPressure: true },
    { playerId: 'p2', type: 'Pass', underPressure: true },
    { playerId: 'p2', type: 'Pass', underPressure: true },
    { playerId: 'p4', type: 'Pass', underPressure: true },
    { playerId: 'p4', type: 'Pass', underPressure: true },
    { playerId: 'p4', type: 'Pass', underPressure: true }
  ];

  assert.deepEqual(playerUnderPressurePasses(stringEvents), [
    { playerId: 'p4', underPressurePasses: 3 },
    { playerId: 'p2', underPressurePasses: 2 },
    { playerId: 'p1', underPressurePasses: 1 },
    { playerId: 'p3', underPressurePasses: 1 }
  ]);

  const numericEvents = [
    { playerId: 10, type: 'Pass', underPressure: true },
    { playerId: 2, type: 'Pass', underPressure: true },
    { playerId: 1, type: 'Pass', underPressure: true }
  ];

  assert.deepEqual(playerUnderPressurePasses(numericEvents), [
    { playerId: 1, underPressurePasses: 1 },
    { playerId: 2, underPressurePasses: 1 },
    { playerId: 10, underPressurePasses: 1 }
  ]);
});

test('returns empty array for empty input', () => {
  assert.deepEqual(playerUnderPressurePasses([]), []);
});

test('returns empty array for non-array input', () => {
  assert.deepEqual(playerUnderPressurePasses(null), []);
  assert.deepEqual(playerUnderPressurePasses(undefined), []);
  assert.deepEqual(playerUnderPressurePasses({}), []);
  assert.deepEqual(playerUnderPressurePasses('events'), []);
  assert.deepEqual(playerUnderPressurePasses(42), []);
  assert.deepEqual(playerUnderPressurePasses(true), []);
});

test('does not mutate input array or event objects', () => {
  const events = [
    Object.freeze({ playerId: 'p2', type: 'Pass', underPressure: true }),
    Object.freeze({ playerId: 'p1', type: 'Pass', underPressure: true }),
    Object.freeze({ playerId: 'p1', type: 'Pass', underPressure: false })
  ];
  Object.freeze(events);

  const snapshot = structuredClone(events);
  const result = playerUnderPressurePasses(events);

  assert.deepEqual(events, snapshot);
  assert.deepEqual(result, [
    { playerId: 'p1', underPressurePasses: 1 },
    { playerId: 'p2', underPressurePasses: 1 }
  ]);
});
