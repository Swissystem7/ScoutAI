const test = require('node:test');
const assert = require('node:assert/strict');

const { playerDispossessedCounts } = require('../src/lib/player-dispossessed-counts');

test('counts dispossessed events per player', () => {
  const events = [
    { playerId: 1, type: 'Dispossessed' },
    { playerId: 2, type: 'Dispossessed' },
    { playerId: 1, type: 'Dispossessed' },
    { playerId: 3, type: 'Shot' },
    { playerId: 2, type: 'Dispossessed' },
    { playerId: 2, type: 'Dispossessed' }
  ];
  const result = playerDispossessedCounts(events);
  assert.deepEqual(result, [
    { playerId: 2, dispossessed: 3 },
    { playerId: 1, dispossessed: 2 }
  ]);
});

test('ignores non‑Dispossessed types', () => {
  const events = [
    { playerId: 1, type: 'Shot' },
    { playerId: 2, type: 'Pass' }
  ];
  assert.deepEqual(playerDispossessedCounts(events), []);
});

test('ignores events without playerId', () => {
  const events = [
    { type: 'Dispossessed' },
    { playerId: null, type: 'Dispossessed' },
    { playerId: undefined, type: 'Dispossessed' }
  ];
  assert.deepEqual(playerDispossessedCounts(events), []);
});

test('sorting ties by playerId ascending', () => {
  const events = [
    { playerId: 5, type: 'Dispossessed' },
    { playerId: 3, type: 'Dispossessed' },
    { playerId: 5, type: 'Dispossessed' },
    { playerId: 3, type: 'Dispossessed' }
  ];
  const result = playerDispossessedCounts(events);
  assert.deepEqual(result, [
    { playerId: 3, dispossessed: 2 },
    { playerId: 5, dispossessed: 2 }
  ]);
});

test('single player', () => {
  const events = [{ playerId: 'A', type: 'Dispossessed' }];
  assert.deepEqual(playerDispossessedCounts(events), [{ playerId: 'A', dispossessed: 1 }]);
});

test('empty array returns empty array', () => {
  assert.deepEqual(playerDispossessedCounts([]), []);
});

test('non‑array input returns empty array', () => {
  assert.deepEqual(playerDispossessedCounts(null), []);
  assert.deepEqual(playerDispossessedCounts({}), []);
});

test('does not mutate input array', () => {
  const events = [
    { playerId: 1, type: 'Dispossessed' },
    { playerId: 2, type: 'Dispossessed' }
  ];
  const copy = JSON.parse(JSON.stringify(events));
  playerDispossessedCounts(events);
  assert.deepEqual(events, copy);
});
