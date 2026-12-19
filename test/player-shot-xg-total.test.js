const assert = require('node:assert/strict');
const test = require('node:test');
const { playerShotXgTotal } = require('../src/lib/player-shot-xg-total.js');

test('total xg per player', () => {
  const events = [
    { playerId: 'p1', type: 'Shot', xg: 0.3 },
    { playerId: 'p1', type: 'Shot', xg: 0.4 },
    { playerId: 'p2', type: 'Shot', xg: 0.2 }
  ];

  assert.deepEqual(playerShotXgTotal(events), [
    { playerId: 'p1', shots: 2, totalXg: 0.7 },
    { playerId: 'p2', shots: 1, totalXg: 0.2 }
  ]);
});

test('zero xg counted', () => {
  const events = [
    { playerId: 'p1', type: 'Shot', xg: 0 },
    { playerId: 'p1', type: 'Shot', xg: 0.5 }
  ];

  assert.deepEqual(playerShotXgTotal(events), [{ playerId: 'p1', shots: 2, totalXg: 0.5 }]);
});

test('negative or NaN xg ignored', () => {
  const events = [
    { playerId: 'p1', type: 'Shot', xg: -0.2 },
    { playerId: 'p1', type: 'Shot', xg: Number.NaN },
    { playerId: 'p1', type: 'Shot', xg: null },
    { playerId: 'p1', type: 'Shot', xg: undefined },
    { playerId: 'p1', type: 'Shot', xg: '0.5' },
    { playerId: 'p1', type: 'Shot', xg: 0.5 }
  ];

  assert.deepEqual(playerShotXgTotal(events), [{ playerId: 'p1', shots: 1, totalXg: 0.5 }]);
});

test('non-shot ignored', () => {
  const events = [
    { playerId: 'p1', type: 'Pass', xg: 0.5 },
    { playerId: 'p1', type: 'Goal', xg: 0.8 },
    { playerId: 'p1', type: 'Shot', xg: 0.3 }
  ];

  assert.deepEqual(playerShotXgTotal(events), [{ playerId: 'p1', shots: 1, totalXg: 0.3 }]);
});

test('missing playerId ignored', () => {
  const events = [
    { type: 'Shot', xg: 0.5 },
    { playerId: undefined, type: 'Shot', xg: 0.5 },
    { playerId: null, type: 'Shot', xg: 0.5 },
    { playerId: '', type: 'Shot', xg: 0.5 },
    { playerId: 'p1', type: 'Shot', xg: 0.4 }
  ];

  assert.deepEqual(playerShotXgTotal(events), [{ playerId: 'p1', shots: 1, totalXg: 0.4 }]);
});

test('rounding to 3 decimals', () => {
  const events = [
    { playerId: 'p1', type: 'Shot', xg: 0.12345 },
    { playerId: 'p1', type: 'Shot', xg: 0.23456 }
  ];

  assert.deepEqual(playerShotXgTotal(events), [{ playerId: 'p1', shots: 2, totalXg: 0.358 }]);
});

test('ordering by totalXg descending then playerId ascending', () => {
  const events = [
    { playerId: 'b', type: 'Shot', xg: 0.5 },
    { playerId: 'a', type: 'Shot', xg: 0.8 },
    { playerId: 'c', type: 'Shot', xg: 0.8 },
    { playerId: 'd', type: 'Shot', xg: 0.2 }
  ];

  assert.deepEqual(playerShotXgTotal(events), [
    { playerId: 'a', shots: 1, totalXg: 0.8 },
    { playerId: 'c', shots: 1, totalXg: 0.8 },
    { playerId: 'b', shots: 1, totalXg: 0.5 },
    { playerId: 'd', shots: 1, totalXg: 0.2 }
  ]);
});

test('non-array input returns empty array', () => {
  assert.deepEqual(playerShotXgTotal(null), []);
  assert.deepEqual(playerShotXgTotal(undefined), []);
  assert.deepEqual(playerShotXgTotal({}), []);
  assert.deepEqual(playerShotXgTotal('not-an-array'), []);
});
