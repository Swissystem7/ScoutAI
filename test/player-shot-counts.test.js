const assert = require('node:assert/strict');
const test = require('node:test');
const { playerShotCounts } = require('../src/lib/player-shot-counts.js');

test('counts shots per player', () => {
  const events = [
    { playerId: 10, type: 'Shot' },
    { playerId: 20, type: 'Shot' },
    { playerId: 10, type: 'Shot' },
    { playerId: 10, type: 'Shot' }
  ];
  assert.deepEqual(playerShotCounts(events), [
    { playerId: 10, shots: 3 },
    { playerId: 20, shots: 1 }
  ]);
});

test('ignores non-shot events and missing types', () => {
  const events = [
    { playerId: 10, type: 'Shot' },
    { playerId: 10, type: 'Pass' },
    { playerId: 10, type: 'Pressure' },
    { playerId: 10, type: 'shot' },
    { playerId: 10 }
  ];
  assert.deepEqual(playerShotCounts(events), [{ playerId: 10, shots: 1 }]);
});

test('ignores missing or invalid playerId and non-object events', () => {
  const events = [
    { type: 'Shot' },
    { playerId: null, type: 'Shot' },
    { playerId: undefined, type: 'Shot' },
    { playerId: '', type: 'Shot' },
    { playerId: '   ', type: 'Shot' },
    { playerId: Number.NaN, type: 'Shot' },
    null,
    'Shot',
    { playerId: 9, type: 'Shot' }
  ];
  assert.deepEqual(playerShotCounts(events), [{ playerId: 9, shots: 1 }]);
});

test('orders by shots descending and breaks ties by playerId ascending', () => {
  const numericEvents = [
    { playerId: 30, type: 'Shot' },
    { playerId: 2, type: 'Shot' },
    { playerId: 10, type: 'Shot' },
    { playerId: 10, type: 'Shot' }
  ];
  assert.deepEqual(playerShotCounts(numericEvents), [
    { playerId: 10, shots: 2 },
    { playerId: 2, shots: 1 },
    { playerId: 30, shots: 1 }
  ]);

  const stringEvents = [
    { playerId: 'p-c', type: 'Shot' },
    { playerId: 'p-a', type: 'Shot' },
    { playerId: 'p-b', type: 'Shot' }
  ];
  assert.deepEqual(playerShotCounts(stringEvents), [
    { playerId: 'p-a', shots: 1 },
    { playerId: 'p-b', shots: 1 },
    { playerId: 'p-c', shots: 1 }
  ]);
});

test('handles a single player with one or more shots', () => {
  const events = [
    { playerId: 'striker-9', type: 'Shot' },
    { playerId: 'striker-9', type: 'Shot' },
    { playerId: 'striker-9', type: 'Pass' }
  ];
  assert.deepEqual(playerShotCounts(events), [{ playerId: 'striker-9', shots: 2 }]);
});

test('handles empty input array', () => {
  assert.deepEqual(playerShotCounts([]), []);
});

test('returns empty array for non-array input', () => {
  for (const input of [undefined, null, {}, 'Shot', 42, true]) {
    assert.deepEqual(playerShotCounts(input), []);
  }
});

test('does not mutate input array or event objects', () => {
  const events = Object.freeze([
    Object.freeze({ playerId: 20, type: 'Shot' }),
    Object.freeze({ playerId: 10, type: 'Shot' }),
    Object.freeze({ playerId: 10, type: 'Pass' })
  ]);
  const snapshot = JSON.parse(JSON.stringify(events));
  const result = playerShotCounts(events);
  assert.deepEqual(events, snapshot);
  assert.deepEqual(result, [
    { playerId: 10, shots: 1 },
    { playerId: 20, shots: 1 }
  ]);
});

test('supports numeric zero playerId alongside string playerIds', () => {
  const events = [
    { playerId: 0, type: 'Shot' },
    { playerId: 'p1', type: 'Shot' },
    { playerId: 'p1', type: 'Shot' }
  ];
  assert.deepEqual(playerShotCounts(events), [
    { playerId: 'p1', shots: 2 },
    { playerId: 0, shots: 1 }
  ]);
});
