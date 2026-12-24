const assert = require('node:assert/strict');
const test = require('node:test');
const { playerAerialDuels } = require('../src/lib/player-aerial-duels.js');

test('playerAerialDuels: counts won and lost per player', () => {
  const events = [
    { player: 'Virgil', type: 'aerial-duel', won: true },
    { player: 'Virgil', type: 'aerial-duel', won: true },
    { player: 'Virgil', type: 'aerial-duel', won: false },
    { player: 'Erling', type: 'aerial-duel', won: true },
    { player: 'Erling', type: 'aerial-duel', won: false },
    { player: 'Erling', type: 'aerial-duel', won: false }
  ];

  assert.deepStrictEqual(playerAerialDuels(events), [
    { player: 'Virgil', won: 2, lost: 1 },
    { player: 'Erling', won: 1, lost: 2 }
  ]);
});

test('playerAerialDuels: matches aerial-duel type case-insensitively', () => {
  const events = [
    { player: 'Alice', type: 'AERIAL-DUEL', won: true },
    { player: 'Alice', type: 'Aerial-Duel', won: false },
    { player: 'Alice', type: 'AERIAL-duel', won: true }
  ];

  assert.deepStrictEqual(playerAerialDuels(events), [{ player: 'Alice', won: 2, lost: 1 }]);
});

test('playerAerialDuels: ignores other event types', () => {
  const events = [
    { player: 'Alice', type: 'pass', won: true },
    { player: 'Alice', type: 'shot', won: false },
    { player: 'Alice', type: 'ground-duel', won: true },
    { player: 'Alice', type: 'aerial-duel', won: true },
    { player: 'Bob', type: 'tackle', won: true }
  ];

  assert.deepStrictEqual(playerAerialDuels(events), [{ player: 'Alice', won: 1, lost: 0 }]);
});

test('playerAerialDuels: ignores events with non-boolean won', () => {
  const events = [
    { player: 'Alice', type: 'aerial-duel', won: 1 },
    { player: 'Alice', type: 'aerial-duel', won: 0 },
    { player: 'Alice', type: 'aerial-duel', won: 'true' },
    { player: 'Alice', type: 'aerial-duel', won: null },
    { player: 'Alice', type: 'aerial-duel', won: undefined },
    { player: 'Alice', type: 'aerial-duel' },
    { player: 'Alice', type: 'aerial-duel', won: false }
  ];

  assert.deepStrictEqual(playerAerialDuels(events), [{ player: 'Alice', won: 0, lost: 1 }]);
});

test('playerAerialDuels: ignores missing or invalid player and malformed events', () => {
  const events = [
    null,
    undefined,
    'not-an-event',
    42,
    { type: 'aerial-duel', won: true },
    { player: '', type: 'aerial-duel', won: true },
    { player: '   ', type: 'aerial-duel', won: true },
    { player: 123, type: 'aerial-duel', won: true },
    { player: null, type: 'aerial-duel', won: false },
    { player: 'Valid', type: null, won: true },
    { player: 'Valid', type: 'aerial-duel', won: true }
  ];

  assert.deepStrictEqual(playerAerialDuels(events), [{ player: 'Valid', won: 1, lost: 0 }]);
});

test('playerAerialDuels: sorts by won descending then player ascending on ties', () => {
  const events = [
    { player: 'Zara', type: 'aerial-duel', won: true },
    { player: 'Zara', type: 'aerial-duel', won: true },
    { player: 'Ben', type: 'aerial-duel', won: true },
    { player: 'Ben', type: 'aerial-duel', won: true },
    { player: 'Anna', type: 'aerial-duel', won: true },
    { player: 'Anna', type: 'aerial-duel', won: true },
    { player: 'Cara', type: 'aerial-duel', won: true },
    { player: 'Cara', type: 'aerial-duel', won: true },
    { player: 'Cara', type: 'aerial-duel', won: true },
    { player: 'Dan', type: 'aerial-duel', won: false }
  ];

  assert.deepStrictEqual(playerAerialDuels(events), [
    { player: 'Cara', won: 3, lost: 0 },
    { player: 'Anna', won: 2, lost: 0 },
    { player: 'Ben', won: 2, lost: 0 },
    { player: 'Zara', won: 2, lost: 0 },
    { player: 'Dan', won: 0, lost: 1 }
  ]);
});

test('playerAerialDuels: empty array returns empty array', () => {
  assert.deepStrictEqual(playerAerialDuels([]), []);
});

test('playerAerialDuels: non-array input returns empty array', () => {
  assert.deepStrictEqual(playerAerialDuels(null), []);
  assert.deepStrictEqual(playerAerialDuels(undefined), []);
  assert.deepStrictEqual(playerAerialDuels('aerial-duel'), []);
  assert.deepStrictEqual(playerAerialDuels(123), []);
  assert.deepStrictEqual(playerAerialDuels({ player: 'Alice', type: 'aerial-duel', won: true }), []);
});

test('playerAerialDuels: does not mutate input array or event objects', () => {
  const events = [
    { player: 'Bob', type: 'aerial-duel', won: false },
    { player: 'Alice', type: 'Aerial-Duel', won: true }
  ];
  const snapshot = structuredClone(events);

  const result = playerAerialDuels(events);

  assert.deepStrictEqual(events, snapshot);
  assert.notStrictEqual(result, events);
  assert.deepStrictEqual(result, [
    { player: 'Alice', won: 1, lost: 0 },
    { player: 'Bob', won: 0, lost: 1 }
  ]);
});
