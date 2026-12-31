const assert = require('node:assert/strict');
const test = require('node:test');
const { playerSwitchCounts } = require('../src/lib/player-switch-counts.js');

test('counts switches of play per player', () => {
  const events = [
    { playerId: 'p1', type: 'Pass', switch: true },
    { playerId: 'p1', type: 'Pass', switch: true },
    { playerId: 'p2', type: 'Pass', switch: true }
  ];
  assert.deepEqual(playerSwitchCounts(events), [
    { playerId: 'p1', switches: 2 },
    { playerId: 'p2', switches: 1 }
  ]);
});

test('ignores passes without a switch', () => {
  const events = [
    { playerId: 10, type: 'Pass', switch: false },
    { playerId: 10, type: 'Pass' },
    { playerId: 10, type: 'Pass', switch: 'yes' },
    { playerId: 10, type: 'Pass', switch: 1 },
    { playerId: 10, type: 'Pass', switch: true }
  ];
  assert.deepEqual(playerSwitchCounts(events), [{ playerId: 10, switches: 1 }]);
});

test('ignores non-pass events', () => {
  const events = [
    { playerId: 10, type: 'Shot', switch: true },
    { playerId: 10, type: 'Dribble', switch: true },
    { playerId: 10, type: 'pass', switch: true },
    { playerId: 10, type: 'Pass', switch: true }
  ];
  assert.deepEqual(playerSwitchCounts(events), [{ playerId: 10, switches: 1 }]);
});

test('ignores events with missing playerId and skips malformed entries', () => {
  const events = [
    null,
    undefined,
    'not-an-event',
    { type: 'Pass', switch: true },
    { playerId: undefined, type: 'Pass', switch: true },
    { playerId: null, type: 'Pass', switch: true },
    { playerId: '', type: 'Pass', switch: true },
    { playerId: 0, type: 'Pass', switch: true },
    { playerId: 12, type: 'Pass', switch: true }
  ];
  assert.deepEqual(playerSwitchCounts(events), [
    { playerId: 0, switches: 1 },
    { playerId: 12, switches: 1 }
  ]);
});

test('orders by switches descending then playerId ascending on ties', () => {
  const numericEvents = [
    { playerId: 30, type: 'Pass', switch: true },
    { playerId: 10, type: 'Pass', switch: true },
    { playerId: 2, type: 'Pass', switch: true },
    { playerId: 2, type: 'Pass', switch: true },
    { playerId: 10, type: 'Pass', switch: true }
  ];
  assert.deepEqual(playerSwitchCounts(numericEvents), [
    { playerId: 2, switches: 2 },
    { playerId: 10, switches: 2 },
    { playerId: 30, switches: 1 }
  ]);

  const stringEvents = [
    { playerId: 'charlie', type: 'Pass', switch: true },
    { playerId: 'alice', type: 'Pass', switch: true },
    { playerId: 'bob', type: 'Pass', switch: true },
    { playerId: 'bob', type: 'Pass', switch: true }
  ];
  assert.deepEqual(playerSwitchCounts(stringEvents), [
    { playerId: 'bob', switches: 2 },
    { playerId: 'alice', switches: 1 },
    { playerId: 'charlie', switches: 1 }
  ]);
});

test('returns empty array for empty input', () => {
  assert.deepEqual(playerSwitchCounts([]), []);
});

test('returns empty array for non-array input', () => {
  for (const input of [undefined, null, {}, 'events', 42, true]) {
    assert.deepEqual(playerSwitchCounts(input), []);
  }
});

test('does not mutate input array or event objects', () => {
  const events = [
    { playerId: 10, type: 'Pass', switch: true },
    { playerId: 20, type: 'Pass', switch: false },
    { playerId: 10, type: 'Pass', switch: true }
  ];
  const snapshot = structuredClone(events);
  playerSwitchCounts(events);
  assert.deepEqual(events, snapshot);
});
