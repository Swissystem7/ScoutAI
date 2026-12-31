const assert = require('node:assert/strict');
const test = require('node:test');
const { carryCountPerPlayer } = require('../src/lib/carry-count-per-player.js');

test('counts carry events per player', () => {
  const events = [
    { playerId: 10, type: 'Carry' },
    { playerId: 10, type: 'Carry' },
    { playerId: 20, type: 'Carry' }
  ];
  assert.deepEqual(carryCountPerPlayer(events), [
    { playerId: 10, carries: 2 },
    { playerId: 20, carries: 1 }
  ]);
});

test('other types ignored', () => {
  const events = [
    { playerId: 10, type: 'Carry' },
    { playerId: 10, type: 'Pass' },
    { playerId: 10, type: 'Shot' },
    { playerId: 10, type: 'carry' },
    { playerId: 10 }
  ];
  assert.deepEqual(carryCountPerPlayer(events), [{ playerId: 10, carries: 1 }]);
});

test('missing playerId ignored', () => {
  const events = [
    { type: 'Carry' },
    { playerId: null, type: 'Carry' },
    { playerId: undefined, type: 'Carry' },
    { playerId: '', type: 'Carry' },
    { playerId: '   ', type: 'Carry' },
    { playerId: Number.NaN, type: 'Carry' },
    null,
    'Carry',
    { playerId: 7, type: 'Carry' }
  ];
  assert.deepEqual(carryCountPerPlayer(events), [{ playerId: 7, carries: 1 }]);
});

test('ordering by carries descending', () => {
  const events = [
    { playerId: 1, type: 'Carry' },
    { playerId: 3, type: 'Carry' },
    { playerId: 3, type: 'Carry' },
    { playerId: 3, type: 'Carry' },
    { playerId: 2, type: 'Carry' },
    { playerId: 2, type: 'Carry' }
  ];
  assert.deepEqual(carryCountPerPlayer(events), [
    { playerId: 3, carries: 3 },
    { playerId: 2, carries: 2 },
    { playerId: 1, carries: 1 }
  ]);
});

test('tie by playerId ascending', () => {
  const numericEvents = [
    { playerId: 30, type: 'Carry' },
    { playerId: 2, type: 'Carry' },
    { playerId: 10, type: 'Carry' }
  ];
  assert.deepEqual(carryCountPerPlayer(numericEvents), [
    { playerId: 2, carries: 1 },
    { playerId: 10, carries: 1 },
    { playerId: 30, carries: 1 }
  ]);

  const stringEvents = [
    { playerId: 'p-c', type: 'Carry' },
    { playerId: 'p-a', type: 'Carry' },
    { playerId: 'p-b', type: 'Carry' }
  ];
  assert.deepEqual(carryCountPerPlayer(stringEvents), [
    { playerId: 'p-a', carries: 1 },
    { playerId: 'p-b', carries: 1 },
    { playerId: 'p-c', carries: 1 }
  ]);
});

test('empty input', () => {
  assert.deepEqual(carryCountPerPlayer([]), []);
});

test('non-array input', () => {
  for (const input of [undefined, null, {}, 'Carry', 123, true]) {
    assert.deepEqual(carryCountPerPlayer(input), []);
  }
});

test('inputs not mutated', () => {
  const events = Object.freeze([
    Object.freeze({ playerId: 20, type: 'Carry' }),
    Object.freeze({ playerId: 10, type: 'Carry' }),
    Object.freeze({ playerId: 10, type: 'Pass' })
  ]);
  const snapshot = JSON.parse(JSON.stringify(events));
  const result = carryCountPerPlayer(events);
  assert.deepEqual(events, snapshot);
  assert.deepEqual(result, [
    { playerId: 10, carries: 1 },
    { playerId: 20, carries: 1 }
  ]);
});

test('supports string playerIds and numeric zero playerId', () => {
  const events = [
    { playerId: 0, type: 'Carry' },
    { playerId: 'p1', type: 'Carry' },
    { playerId: 'p1', type: 'Carry' }
  ];
  assert.deepEqual(carryCountPerPlayer(events), [
    { playerId: 'p1', carries: 2 },
    { playerId: 0, carries: 1 }
  ]);
});
