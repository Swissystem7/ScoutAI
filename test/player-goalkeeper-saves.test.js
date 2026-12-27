'use strict';

const assert = require('node:assert/strict');
const test = require('node:test');
const { playerGoalkeeperSaves } = require('../src/lib/player-goalkeeper-saves.js');

test('counts goalkeeper saves per player', () => {
  const events = [
    { player: 'Alisson', type: 'save' },
    { player: 'Ederson', type: 'save' },
    { player: 'Alisson', type: 'save' },
    { player: 'Alisson', type: 'save' }
  ];

  assert.deepEqual(playerGoalkeeperSaves(events), [
    { player: 'Alisson', saves: 3 },
    { player: 'Ederson', saves: 1 }
  ]);
});

test('matches save type case-insensitively', () => {
  const events = [
    { player: 'Courtois', type: 'save' },
    { player: 'Courtois', type: 'Save' },
    { player: 'Courtois', type: 'SAVE' },
    { player: 'Neuer', type: 'sAvE' }
  ];

  assert.deepEqual(playerGoalkeeperSaves(events), [
    { player: 'Courtois', saves: 3 },
    { player: 'Neuer', saves: 1 }
  ]);
});

test('ignores other event types and invalid type values', () => {
  const events = [
    { player: 'Alisson', type: 'save' },
    { player: 'Alisson', type: 'shot' },
    { player: 'Alisson', type: 'pass' },
    { player: 'Ederson', type: 'goal' },
    { player: 'Ederson', type: 'saved' },
    { player: 'Ederson', type: '' },
    { player: 'Ederson', type: null },
    { player: 'Ederson', type: 123 },
    { player: 'Ederson' }
  ];

  assert.deepEqual(playerGoalkeeperSaves(events), [{ player: 'Alisson', saves: 1 }]);
});

test('ignores events with missing, empty, or invalid player and non-object events', () => {
  const events = [
    { player: 'Oblak', type: 'save' },
    { type: 'save' },
    { player: '', type: 'save' },
    { player: '   ', type: 'save' },
    { player: null, type: 'save' },
    { player: undefined, type: 'save' },
    { player: 42, type: 'save' },
    { player: { name: 'Oblak' }, type: 'save' },
    null,
    undefined,
    'not-an-event'
  ];

  assert.deepEqual(playerGoalkeeperSaves(events), [{ player: 'Oblak', saves: 1 }]);
});

test('orders results by saves descending', () => {
  const events = [
    { player: 'Donnarumma', type: 'save' },
    { player: 'Ter Stegen', type: 'save' },
    { player: 'Ter Stegen', type: 'save' },
    { player: 'Ter Stegen', type: 'save' },
    { player: 'Raya', type: 'save' },
    { player: 'Raya', type: 'save' }
  ];

  assert.deepEqual(playerGoalkeeperSaves(events), [
    { player: 'Ter Stegen', saves: 3 },
    { player: 'Raya', saves: 2 },
    { player: 'Donnarumma', saves: 1 }
  ]);
});

test('breaks ties by player name ascending', () => {
  const events = [
    { player: 'Sommer', type: 'save' },
    { player: 'Alisson', type: 'save' },
    { player: 'Maignan', type: 'save' },
    { player: 'Sommer', type: 'save' },
    { player: 'Alisson', type: 'save' },
    { player: 'Maignan', type: 'save' }
  ];

  assert.deepEqual(playerGoalkeeperSaves(events), [
    { player: 'Alisson', saves: 2 },
    { player: 'Maignan', saves: 2 },
    { player: 'Sommer', saves: 2 }
  ]);
});

test('returns empty array for empty input array', () => {
  assert.deepEqual(playerGoalkeeperSaves([]), []);
});

test('returns empty array for non-array input', () => {
  assert.deepEqual(playerGoalkeeperSaves(null), []);
  assert.deepEqual(playerGoalkeeperSaves(undefined), []);
  assert.deepEqual(playerGoalkeeperSaves({}), []);
  assert.deepEqual(playerGoalkeeperSaves('events'), []);
  assert.deepEqual(playerGoalkeeperSaves(123), []);
  assert.deepEqual(playerGoalkeeperSaves(true), []);
});

test('does not mutate input array or event objects', () => {
  const events = [
    Object.freeze({ player: 'Ederson', type: 'Save' }),
    Object.freeze({ player: 'Alisson', type: 'save' }),
    Object.freeze({ player: 'Alisson', type: 'pass' })
  ];
  Object.freeze(events);

  const snapshot = structuredClone(events);
  const result = playerGoalkeeperSaves(events);

  assert.deepEqual(events, snapshot);
  assert.deepEqual(result, [
    { player: 'Alisson', saves: 1 },
    { player: 'Ederson', saves: 1 }
  ]);
});
