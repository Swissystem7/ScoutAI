const assert = require('node:assert/strict');
const test = require('node:test');
const { foulBalance } = require('../src/lib/foul-balance.js');

test('foulBalance: counts committed fouls correctly', () => {
  const events = [
    { playerId: 1, type: 'Foul Committed' },
    { playerId: 1, type: 'Foul Committed' },
    { playerId: 2, type: 'Foul Committed' }
  ];
  const result = foulBalance(events);
  assert.equal(result.length, 2);
  // player 2 has balance 0 (-2 vs 0), player 1 has balance -2 (-2 vs 0)
  // sorted by balance descending: 0 > -2, so player 2 first, then player 1 (or tie break by playerId)
  const p1 = result.find((r) => r.playerId === 1);
  const p2 = result.find((r) => r.playerId === 2);
  assert.equal(p1.committed, 2);
  assert.equal(p1.won, 0);
  assert.equal(p1.balance, -2);
  assert.equal(p2.committed, 1);
  assert.equal(p2.won, 0);
  assert.equal(p2.balance, -1);
});

test('foulBalance: counts won fouls correctly and supports object type name', () => {
  const events = [
    { playerId: 10, type: { name: 'Foul Won' } },
    { playerId: 10, type: { name: 'Foul Won' } },
    { playerId: 10, type: { name: 'Foul Committed' } }
  ];
  const result = foulBalance(events);
  assert.equal(result.length, 1);
  assert.deepEqual(result[0], {
    playerId: 10,
    committed: 1,
    won: 2,
    balance: 1
  });
});

test('foulBalance: handles negative balance correctly', () => {
  const events = [
    { playerId: 5, type: 'Foul Won' },
    { playerId: 5, type: 'Foul Committed' },
    { playerId: 5, type: 'Foul Committed' }
  ];
  const result = foulBalance(events);
  assert.equal(result.length, 1);
  assert.equal(result[0].balance, -1);
});

test('foulBalance: sorts by balance descending', () => {
  const events = [
    { playerId: 1, type: 'Foul Committed' }, // balance -1
    { playerId: 2, type: 'Foul Won' }, // balance +1
    { playerId: 3, type: 'Foul Committed' },
    { playerId: 3, type: 'Foul Committed' } // balance -2
  ];
  const result = foulBalance(events);
  assert.deepEqual(
    result.map((r) => r.playerId),
    [2, 1, 3]
  );
  assert.deepEqual(
    result.map((r) => r.balance),
    [1, -1, -2]
  );
});

test('foulBalance: breaks ties by playerId ascending when balance is equal', () => {
  const events = [
    { playerId: 20, type: 'Foul Won' },
    { playerId: 10, type: 'Foul Won' },
    { playerId: 15, type: 'Foul Won' }
  ];
  const result = foulBalance(events);
  assert.deepEqual(
    result.map((r) => r.playerId),
    [10, 15, 20]
  );
});

test('foulBalance: ignores events without playerId or with null/undefined playerId', () => {
  const events = [
    { type: 'Foul Won' },
    { playerId: null, type: 'Foul Won' },
    { playerId: undefined, type: 'Foul Won' },
    { playerId: 7, type: 'Foul Won' }
  ];
  const result = foulBalance(events);
  assert.equal(result.length, 1);
  assert.equal(result[0].playerId, 7);
  assert.equal(result[0].won, 1);
});

test('foulBalance: returns empty array for non-array input', () => {
  for (const input of [null, undefined, {}, 'string', 123]) {
    assert.deepEqual(foulBalance(input), []);
  }
});

test('foulBalance: inputs are not mutated', () => {
  const events = [
    { playerId: 1, type: 'Foul Committed' },
    { playerId: 2, type: 'Foul Won' }
  ];
  const clone = JSON.parse(JSON.stringify(events));
  foulBalance(events);
  assert.deepEqual(events, clone);
});
