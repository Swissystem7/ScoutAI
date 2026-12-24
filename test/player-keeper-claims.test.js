const assert = require('node:assert/strict');
const test = require('node:test');
const { playerKeeperClaims } = require('../src/lib/player-keeper-claims.js');

test('counts goalkeeper claims per player', () => {
  const events = [
    { playerId: 'gk1', type: 'Goal Keeper', keeperType: 'Claim' },
    { playerId: 'gk2', type: 'Goal Keeper', keeperType: 'Claim' },
    { playerId: 'gk1', type: 'Goal Keeper', keeperType: 'Claim' },
    { playerId: 'gk1', type: 'Goal Keeper', keeperType: 'Claim' }
  ];

  assert.deepEqual(playerKeeperClaims(events), [
    { playerId: 'gk1', claims: 3 },
    { playerId: 'gk2', claims: 1 }
  ]);
});

test('ignores other goalkeeper types', () => {
  const events = [
    { playerId: 'gk1', type: 'Goal Keeper', keeperType: 'Claim' },
    { playerId: 'gk1', type: 'Goal Keeper', keeperType: 'Shot Saved' },
    { playerId: 'gk1', type: 'Goal Keeper', keeperType: 'Punch' },
    { playerId: 'gk2', type: 'Goal Keeper', keeperType: 'Smother' },
    { playerId: 'gk2', type: 'Goal Keeper', keeperType: 'claim' },
    { playerId: 'gk2', type: 'Goal Keeper', keeperType: null },
    { playerId: 'gk2', type: 'Goal Keeper' }
  ];

  assert.deepEqual(playerKeeperClaims(events), [{ playerId: 'gk1', claims: 1 }]);
});

test('ignores non-keeper events', () => {
  const events = [
    { playerId: 'gk1', type: 'Goal Keeper', keeperType: 'Claim' },
    { playerId: 'gk1', type: 'Pass', keeperType: 'Claim' },
    { playerId: 'gk2', type: 'Shot', keeperType: 'Claim' },
    { playerId: 'gk2', type: 'goal keeper', keeperType: 'Claim' },
    { playerId: 'gk2', keeperType: 'Claim' }
  ];

  assert.deepEqual(playerKeeperClaims(events), [{ playerId: 'gk1', claims: 1 }]);
});

test('ignores events with missing, empty, or malformed playerId and non-object entries', () => {
  const events = [
    { playerId: 'gk1', type: 'Goal Keeper', keeperType: 'Claim' },
    { type: 'Goal Keeper', keeperType: 'Claim' },
    { playerId: undefined, type: 'Goal Keeper', keeperType: 'Claim' },
    { playerId: null, type: 'Goal Keeper', keeperType: 'Claim' },
    { playerId: '', type: 'Goal Keeper', keeperType: 'Claim' },
    { playerId: '   ', type: 'Goal Keeper', keeperType: 'Claim' },
    { playerId: Number.NaN, type: 'Goal Keeper', keeperType: 'Claim' },
    null,
    undefined,
    'not-an-event',
    42
  ];

  assert.deepEqual(playerKeeperClaims(events), [{ playerId: 'gk1', claims: 1 }]);
});

test('orders by claims descending and breaks ties by playerId ascending', () => {
  const events = [
    { playerId: 'gk-c', type: 'Goal Keeper', keeperType: 'Claim' },
    { playerId: 'gk-a', type: 'Goal Keeper', keeperType: 'Claim' },
    { playerId: 'gk-b', type: 'Goal Keeper', keeperType: 'Claim' },
    { playerId: 'gk-b', type: 'Goal Keeper', keeperType: 'Claim' },
    { playerId: 'gk-c', type: 'Goal Keeper', keeperType: 'Claim' },
    { playerId: 'gk-d', type: 'Goal Keeper', keeperType: 'Claim' },
    { playerId: 'gk-d', type: 'Goal Keeper', keeperType: 'Claim' },
    { playerId: 'gk-d', type: 'Goal Keeper', keeperType: 'Claim' }
  ];

  assert.deepEqual(playerKeeperClaims(events), [
    { playerId: 'gk-d', claims: 3 },
    { playerId: 'gk-b', claims: 2 },
    { playerId: 'gk-c', claims: 2 },
    { playerId: 'gk-a', claims: 1 }
  ]);
});

test('breaks ties numerically when playerId values are numbers', () => {
  const events = [
    { playerId: 10, type: 'Goal Keeper', keeperType: 'Claim' },
    { playerId: 2, type: 'Goal Keeper', keeperType: 'Claim' },
    { playerId: 0, type: 'Goal Keeper', keeperType: 'Claim' }
  ];

  assert.deepEqual(playerKeeperClaims(events), [
    { playerId: 0, claims: 1 },
    { playerId: 2, claims: 1 },
    { playerId: 10, claims: 1 }
  ]);
});

test('returns empty array for empty input', () => {
  assert.deepEqual(playerKeeperClaims([]), []);
});

test('returns empty array for non-array input', () => {
  assert.deepEqual(playerKeeperClaims(null), []);
  assert.deepEqual(playerKeeperClaims(undefined), []);
  assert.deepEqual(playerKeeperClaims({}), []);
  assert.deepEqual(playerKeeperClaims('events'), []);
  assert.deepEqual(playerKeeperClaims(123), []);
  assert.deepEqual(playerKeeperClaims(true), []);
});

test('does not mutate input array or event objects', () => {
  const events = [
    Object.freeze({ playerId: 'gk2', type: 'Goal Keeper', keeperType: 'Claim' }),
    Object.freeze({ playerId: 'gk1', type: 'Goal Keeper', keeperType: 'Claim' }),
    Object.freeze({ playerId: 'gk1', type: 'Goal Keeper', keeperType: 'Punch' })
  ];
  Object.freeze(events);

  const snapshot = structuredClone(events);
  const result = playerKeeperClaims(events);

  assert.deepEqual(events, snapshot);
  assert.deepEqual(result, [
    { playerId: 'gk1', claims: 1 },
    { playerId: 'gk2', claims: 1 }
  ]);
});
