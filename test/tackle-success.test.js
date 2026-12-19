const assert = require('node:assert/strict');
const test = require('node:test');
const { tackleSuccess } = require('../src/lib/tackle-success.js');

test('counts tackle duels per player', () => {
  const events = [
    { playerId: 'p1', type: 'Duel', duelType: 'Tackle', outcome: 'Won' },
    { playerId: 'p1', type: 'Duel', duelType: 'Tackle', outcome: 'Lost' },
    { playerId: 'p2', type: 'Duel', duelType: 'Tackle', outcome: 'Won' }
  ];
  assert.deepEqual(tackleSuccess(events), [
    { playerId: 'p1', tackles: 2, successful: 1, successRate: 0.5 },
    { playerId: 'p2', tackles: 1, successful: 1, successRate: 1 }
  ]);
});

test('counts Won, Success, and Success In Play as successful outcomes', () => {
  const events = [
    { playerId: 'p1', type: 'Duel', duelType: 'Tackle', outcome: 'Won' },
    { playerId: 'p1', type: 'Duel', duelType: 'Tackle', outcome: 'Success' },
    { playerId: 'p1', type: 'Duel', duelType: 'Tackle', outcome: 'Success In Play' }
  ];
  assert.deepEqual(tackleSuccess(events), [{ playerId: 'p1', tackles: 3, successful: 3, successRate: 1 }]);
});

test('treats lost and unrecognized outcomes as unsuccessful tackles', () => {
  const events = [
    { playerId: 'p1', type: 'Duel', duelType: 'Tackle', outcome: 'Lost' },
    { playerId: 'p1', type: 'Duel', duelType: 'Tackle', outcome: 'Lost In Play' },
    { playerId: 'p1', type: 'Duel', duelType: 'Tackle', outcome: 'Lost Out' },
    { playerId: 'p1', type: 'Duel', duelType: 'Tackle' }
  ];
  assert.deepEqual(tackleSuccess(events), [{ playerId: 'p1', tackles: 4, successful: 0, successRate: 0 }]);
});

test('ignores other duel types, non-Duel events, missing playerId, and malformed items', () => {
  const events = [
    null,
    undefined,
    'not an object',
    { playerId: 'p1', type: 'Duel', duelType: 'Aerial Lost', outcome: 'Won' },
    { playerId: 'p1', type: 'Pass', duelType: 'Tackle', outcome: 'Won' },
    { type: 'Duel', duelType: 'Tackle', outcome: 'Won' },
    { playerId: null, type: 'Duel', duelType: 'Tackle', outcome: 'Won' },
    { playerId: '', type: 'Duel', duelType: 'Tackle', outcome: 'Won' },
    { playerId: 'p1', type: 'Duel', duelType: 'Tackle', outcome: 'Success' }
  ];
  assert.deepEqual(tackleSuccess(events), [{ playerId: 'p1', tackles: 1, successful: 1, successRate: 1 }]);
});

test('rounds successRate to 3 decimal places', () => {
  const events = [
    { playerId: 'one-third', type: 'Duel', duelType: 'Tackle', outcome: 'Won' },
    { playerId: 'one-third', type: 'Duel', duelType: 'Tackle', outcome: 'Lost' },
    { playerId: 'one-third', type: 'Duel', duelType: 'Tackle', outcome: 'Lost' },
    { playerId: 'two-thirds', type: 'Duel', duelType: 'Tackle', outcome: 'Success' },
    { playerId: 'two-thirds', type: 'Duel', duelType: 'Tackle', outcome: 'Success In Play' },
    { playerId: 'two-thirds', type: 'Duel', duelType: 'Tackle', outcome: 'Lost' }
  ];
  assert.deepEqual(tackleSuccess(events), [
    { playerId: 'one-third', tackles: 3, successful: 1, successRate: 0.333 },
    { playerId: 'two-thirds', tackles: 3, successful: 2, successRate: 0.667 }
  ]);
});

test('orders by tackles descending then playerId ascending on ties', () => {
  const events = [
    { playerId: 'charlie', type: 'Duel', duelType: 'Tackle', outcome: 'Won' },
    { playerId: 'bravo', type: 'Duel', duelType: 'Tackle', outcome: 'Lost' },
    { playerId: 'alpha', type: 'Duel', duelType: 'Tackle', outcome: 'Won' },
    { playerId: 'bravo', type: 'Duel', duelType: 'Tackle', outcome: 'Won' },
    { playerId: 'alpha', type: 'Duel', duelType: 'Tackle', outcome: 'Lost' },
    { playerId: 'delta', type: 'Duel', duelType: 'Tackle', outcome: 'Won' },
    { playerId: 'delta', type: 'Duel', duelType: 'Tackle', outcome: 'Won' },
    { playerId: 'delta', type: 'Duel', duelType: 'Tackle', outcome: 'Lost' }
  ];
  assert.deepEqual(
    tackleSuccess(events).map((row) => [row.playerId, row.tackles]),
    [
      ['delta', 3],
      ['alpha', 2],
      ['bravo', 2],
      ['charlie', 1]
    ]
  );
});

test('orders numeric playerIds ascending on tackle ties', () => {
  const events = [
    { playerId: 10, type: 'Duel', duelType: 'Tackle', outcome: 'Won' },
    { playerId: 2, type: 'Duel', duelType: 'Tackle', outcome: 'Won' },
    { playerId: 0, type: 'Duel', duelType: 'Tackle', outcome: 'Lost' }
  ];
  assert.deepEqual(
    tackleSuccess(events).map((row) => row.playerId),
    [0, 2, 10]
  );
});

test('returns an empty array for non-array input and empty arrays', () => {
  for (const input of [undefined, null, {}, 'events', 42, true, []]) {
    assert.deepEqual(tackleSuccess(input), []);
  }
});

test('does not mutate the input array or event objects', () => {
  const events = [
    Object.freeze({ playerId: 'p2', type: 'Duel', duelType: 'Tackle', outcome: 'Won' }),
    Object.freeze({ playerId: 'p1', type: 'Duel', duelType: 'Tackle', outcome: 'Lost' })
  ];
  Object.freeze(events);
  const snapshot = JSON.parse(JSON.stringify(events));

  const result = tackleSuccess(events);

  assert.deepEqual(events, snapshot);
  assert.deepEqual(result, [
    { playerId: 'p1', tackles: 1, successful: 0, successRate: 0 },
    { playerId: 'p2', tackles: 1, successful: 1, successRate: 1 }
  ]);
});
