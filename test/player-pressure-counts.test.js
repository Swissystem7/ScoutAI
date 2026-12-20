const assert = require('node:assert/strict');
const test = require('node:test');
const { playerPressureCounts } = require('../src/lib/player-pressure-counts.js');

test('counts pressures per player', () => {
  const events = [
    { playerId: 10, type: 'Pressure' },
    { playerId: 7, type: 'Pressure' },
    { playerId: 10, type: 'Pressure' },
    { playerId: 10, type: 'Pressure' }
  ];
  assert.deepEqual(playerPressureCounts(events), [
    { playerId: 10, pressures: 3 },
    { playerId: 7, pressures: 1 }
  ]);
});

test('non-pressure events are ignored', () => {
  const events = [
    { playerId: 10, type: 'Pressure' },
    { playerId: 10, type: 'Pass' },
    { playerId: 10, type: 'Shot' },
    { playerId: 7, type: 'Foul' },
    { playerId: 7, type: 'Pressure' }
  ];
  assert.deepEqual(playerPressureCounts(events), [
    { playerId: 7, pressures: 1 },
    { playerId: 10, pressures: 1 }
  ]);
});

test('missing or invalid playerId is ignored', () => {
  const events = [
    { type: 'Pressure' },
    { playerId: null, type: 'Pressure' },
    { playerId: undefined, type: 'Pressure' },
    { playerId: '', type: 'Pressure' },
    { playerId: '   ', type: 'Pressure' },
    { playerId: NaN, type: 'Pressure' },
    { playerId: 10, type: 'Pressure' }
  ];
  assert.deepEqual(playerPressureCounts(events), [
    { playerId: 10, pressures: 1 }
  ]);
});

test('ordering and ties (descending pressures then ascending playerId)', () => {
  const events = [
    { playerId: 'player-b', type: 'Pressure' },
    { playerId: 'player-a', type: 'Pressure' },
    { playerId: 'player-c', type: 'Pressure' },
    { playerId: 'player-c', type: 'Pressure' },
    { playerId: 'player-a', type: 'Pressure' },
    { playerId: 'player-b', type: 'Pressure' }
  ];
  // player-a: 2, player-b: 2, player-c: 2. Ties broken by playerId ascending: player-a, player-b, player-c.
  assert.deepEqual(playerPressureCounts(events), [
    { playerId: 'player-a', pressures: 2 },
    { playerId: 'player-b', pressures: 2 },
    { playerId: 'player-c', pressures: 2 }
  ]);
});

test('single player pressures', () => {
  const events = [
    { playerId: 42, type: 'Pressure' },
    { playerId: 42, type: 'Pressure' }
  ];
  assert.deepEqual(playerPressureCounts(events), [
    { playerId: 42, pressures: 2 }
  ]);
});

test('empty input returns empty array', () => {
  assert.deepEqual(playerPressureCounts([]), []);
});

test('non-array input returns empty array', () => {
  for (const invalid of [null, undefined, 123, 'string', {}, true]) {
    assert.deepEqual(playerPressureCounts(invalid), []);
  }
});

test('inputs not mutated', () => {
  const events = [
    Object.freeze({ playerId: 10, type: 'Pressure' }),
    Object.freeze({ playerId: 7, type: 'Pressure' })
  ];
  Object.freeze(events);
  const copy = JSON.parse(JSON.stringify(events));

  const result = playerPressureCounts(events);
  assert.equal(result.length, 2);
  assert.deepEqual(events, copy);
});
