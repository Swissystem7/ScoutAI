const assert = require('node:assert/strict');
const test = require('node:test');
const { playerDuelCounts } = require('../src/lib/player-duel-counts.js');

test('counts ground and aerial duels per player', () => {
  const events = [
    { playerId: 'p1', type: 'Duel', duelType: 'Aerial Won' },
    { playerId: 'p1', type: 'Duel', duelType: 'Tackle' },
    { playerId: 'p2', type: 'Duel', duelType: 'Aerial Lost' },
    { playerId: 'p1', type: 'Duel', duelType: 'Aerial Won' }
  ];

  assert.deepEqual(playerDuelCounts(events), [
    { playerId: 'p1', ground: 1, aerial: 2, total: 3 },
    { playerId: 'p2', ground: 0, aerial: 1, total: 1 }
  ]);
});

test('counts missing duelType as ground', () => {
  const events = [
    { playerId: 'p1', type: 'Duel' },
    { playerId: 'p1', type: 'Duel', duelType: null },
    { playerId: 'p1', type: 'Duel', duelType: 'Aerial Won' }
  ];

  assert.deepEqual(playerDuelCounts(events), [
    { playerId: 'p1', ground: 2, aerial: 1, total: 3 }
  ]);
});

test('ignores non-duel events', () => {
  const events = [
    { playerId: 'p1', type: 'Pass', duelType: 'Aerial Won' },
    { playerId: 'p1', type: 'Shot' },
    { playerId: 'p1', type: 'Duel', duelType: 'Tackle' }
  ];

  assert.deepEqual(playerDuelCounts(events), [
    { playerId: 'p1', ground: 1, aerial: 0, total: 1 }
  ]);
});

test('ignores events with missing or invalid playerId', () => {
  const events = [
    { type: 'Duel', duelType: 'Aerial Won' },
    { playerId: undefined, type: 'Duel', duelType: 'Aerial Won' },
    { playerId: null, type: 'Duel' },
    { playerId: '', type: 'Duel' },
    { playerId: Number.NaN, type: 'Duel' },
    { playerId: 10, type: 'Duel', duelType: 'Tackle' }
  ];

  assert.deepEqual(playerDuelCounts(events), [
    { playerId: 10, ground: 1, aerial: 0, total: 1 }
  ]);
});

test('computes correct total sum of ground and aerial duels', () => {
  const events = [
    { playerId: 'p1', type: 'Duel', duelType: 'Aerial Won' },
    { playerId: 'p1', type: 'Duel', duelType: 'Aerial Lost' },
    { playerId: 'p1', type: 'Duel' },
    { playerId: 'p1', type: 'Duel', duelType: 'Tackle' }
  ];

  const result = playerDuelCounts(events);
  assert.equal(result.length, 1);
  assert.equal(result[0].total, result[0].ground + result[0].aerial);
  assert.equal(result[0].ground, 2);
  assert.equal(result[0].aerial, 2);
  assert.equal(result[0].total, 4);
});

test('sorts by total descending, then playerId ascending', () => {
  const events = [
    { playerId: 'c', type: 'Duel', duelType: 'Tackle' },
    { playerId: 'a', type: 'Duel', duelType: 'Aerial Won' },
    { playerId: 'a', type: 'Duel', duelType: 'Tackle' },
    { playerId: 'b', type: 'Duel', duelType: 'Aerial Lost' },
    { playerId: 'b', type: 'Duel', duelType: 'Tackle' },
    { playerId: 'd', type: 'Duel', duelType: 'Tackle' }
  ];

  assert.deepEqual(playerDuelCounts(events), [
    { playerId: 'a', ground: 1, aerial: 1, total: 2 },
    { playerId: 'b', ground: 1, aerial: 1, total: 2 },
    { playerId: 'c', ground: 1, aerial: 0, total: 1 },
    { playerId: 'd', ground: 1, aerial: 0, total: 1 }
  ]);
});

test('sorts numeric playerIds numerically when totals tie', () => {
  const events = [
    { playerId: 10, type: 'Duel' },
    { playerId: 2, type: 'Duel' },
    { playerId: 1, type: 'Duel' }
  ];

  assert.deepEqual(playerDuelCounts(events), [
    { playerId: 1, ground: 1, aerial: 0, total: 1 },
    { playerId: 2, ground: 1, aerial: 0, total: 1 },
    { playerId: 10, ground: 1, aerial: 0, total: 1 }
  ]);
});

test('returns an empty array for non-array input', () => {
  for (const input of [undefined, null, {}, 'Duel', 42, true]) {
    assert.deepEqual(playerDuelCounts(input), []);
  }
  assert.deepEqual(playerDuelCounts([]), []);
});

test('does not mutate input array or event objects', () => {
  const events = Object.freeze([
    Object.freeze({ playerId: 'p2', type: 'Duel', duelType: 'Aerial Won' }),
    Object.freeze({ playerId: 'p1', type: 'Duel', duelType: 'Tackle' })
  ]);
  const snapshot = structuredClone(events);

  const result = playerDuelCounts(events);

  assert.deepEqual(events, snapshot);
  assert.deepEqual(result, [
    { playerId: 'p1', ground: 1, aerial: 0, total: 1 },
    { playerId: 'p2', ground: 0, aerial: 1, total: 1 }
  ]);
});
