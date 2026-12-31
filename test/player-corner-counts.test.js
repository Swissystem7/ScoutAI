const assert = require('node:assert/strict');
const test = require('node:test');
const { playerCornerCounts } = require('../src/lib/player-corner-counts.js');

test('counts corners per player', () => {
  const events = [
    { player: 'Alice', type: 'corner' },
    { player: 'Bob', type: 'corner' },
    { player: 'Alice', type: 'corner' },
    { player: 'Alice', type: 'corner' }
  ];

  assert.deepEqual(playerCornerCounts(events), [
    { player: 'Alice', corners: 3 },
    { player: 'Bob', corners: 1 }
  ]);
});

test('matches corner type case-insensitively', () => {
  const events = [
    { player: 'Alice', type: 'Corner' },
    { player: 'Alice', type: 'CORNER' },
    { player: 'Bob', type: 'CoRnEr' },
    { player: 'Alice', type: 'corner' }
  ];

  assert.deepEqual(playerCornerCounts(events), [
    { player: 'Alice', corners: 3 },
    { player: 'Bob', corners: 1 }
  ]);
});

test('ignores other types', () => {
  const events = [
    { player: 'Alice', type: 'pass' },
    { player: 'Alice', type: 'shot' },
    { player: 'Bob', type: 'free-kick' },
    { player: 'Bob', type: '' },
    { player: 'Alice', type: 'corner' }
  ];

  assert.deepEqual(playerCornerCounts(events), [{ player: 'Alice', corners: 1 }]);
});

test('ignores events with missing or invalid player', () => {
  const events = [
    { type: 'corner' },
    { player: undefined, type: 'corner' },
    { player: null, type: 'corner' },
    { player: '', type: 'corner' },
    { player: '   ', type: 'corner' },
    { player: 42, type: 'corner' },
    null,
    'corner',
    { player: 'Alice', type: 'corner' }
  ];

  assert.deepEqual(playerCornerCounts(events), [{ player: 'Alice', corners: 1 }]);
});

test('orders results by corners descending', () => {
  const events = [
    { player: 'Alpha', type: 'corner' },
    { player: 'Gamma', type: 'corner' },
    { player: 'Gamma', type: 'corner' },
    { player: 'Gamma', type: 'corner' },
    { player: 'Beta', type: 'corner' },
    { player: 'Beta', type: 'corner' }
  ];

  assert.deepEqual(playerCornerCounts(events), [
    { player: 'Gamma', corners: 3 },
    { player: 'Beta', corners: 2 },
    { player: 'Alpha', corners: 1 }
  ]);
});

test('breaks ties by player ascending', () => {
  const events = [
    { player: 'Zeta', type: 'corner' },
    { player: 'Alpha', type: 'corner' },
    { player: 'Middle', type: 'corner' },
    { player: 'Zeta', type: 'corner' },
    { player: 'Alpha', type: 'corner' },
    { player: 'Middle', type: 'corner' }
  ];

  assert.deepEqual(playerCornerCounts(events), [
    { player: 'Alpha', corners: 2 },
    { player: 'Middle', corners: 2 },
    { player: 'Zeta', corners: 2 }
  ]);
});

test('returns empty array for empty input', () => {
  assert.deepEqual(playerCornerCounts([]), []);
});

test('returns empty array for non-array input', () => {
  for (const input of [undefined, null, {}, 'events', 42, true]) {
    assert.deepEqual(playerCornerCounts(input), []);
  }
});

test('does not mutate input array or event objects', () => {
  const events = [
    { player: 'Beta', type: 'corner' },
    { player: 'Alpha', type: 'corner' },
    { player: 'Alpha', type: 'pass' }
  ];
  const snapshot = structuredClone(events);
  for (const event of events) Object.freeze(event);
  Object.freeze(events);

  const result = playerCornerCounts(events);

  assert.deepEqual(events, snapshot);
  assert.deepEqual(result, [
    { player: 'Alpha', corners: 1 },
    { player: 'Beta', corners: 1 }
  ]);
});
