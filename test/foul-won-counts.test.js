const assert = require('node:assert/strict');
const test = require('node:test');
const { foulWonCounts } = require('../src/lib/foul-won-counts.js');

test('counts fouls won per player', () => {
  const events = [
    { playerId: 'p1', type: 'Foul Won', penalty: false },
    { playerId: 'p2', type: 'Foul Won', penalty: false },
    { playerId: 'p1', type: 'Foul Won' },
    { playerId: 'p1', type: 'Foul Won', penalty: false },
    { playerId: 'p2', type: 'Foul Won' }
  ];

  assert.deepEqual(foulWonCounts(events), [
    { playerId: 'p1', foulsWon: 3, penaltiesWon: 0 },
    { playerId: 'p2', foulsWon: 2, penaltiesWon: 0 }
  ]);
});

test('counts penalties won when penalty is strictly true', () => {
  const events = [
    { playerId: 10, type: 'Foul Won', penalty: true },
    { playerId: 10, type: 'Foul Won', penalty: false },
    { playerId: 10, type: 'Foul Won', penalty: true },
    { playerId: 7, type: 'Foul Won', penalty: true }
  ];

  assert.deepEqual(foulWonCounts(events), [
    { playerId: 10, foulsWon: 3, penaltiesWon: 2 },
    { playerId: 7, foulsWon: 1, penaltiesWon: 1 }
  ]);
});

test('does not count non-boolean penalty values as penalties won', () => {
  const events = [
    { playerId: 'p1', type: 'Foul Won', penalty: 1 },
    { playerId: 'p1', type: 'Foul Won', penalty: 'true' },
    { playerId: 'p1', type: 'Foul Won', penalty: 'yes' },
    { playerId: 'p1', type: 'Foul Won', penalty: {} },
    { playerId: 'p1', type: 'Foul Won', penalty: null },
    { playerId: 'p1', type: 'Foul Won', penalty: undefined }
  ];

  assert.deepEqual(foulWonCounts(events), [{ playerId: 'p1', foulsWon: 6, penaltiesWon: 0 }]);
});

test('ignores events with types other than Foul Won', () => {
  const events = [
    { playerId: 'p1', type: 'Foul Committed', penalty: true },
    { playerId: 'p1', type: 'Pass', penalty: false },
    { playerId: 'p1', type: 'Shot', penalty: true },
    { playerId: 'p1', type: 'foul won', penalty: true },
    { playerId: 'p1', type: null, penalty: true },
    { playerId: 'p1' },
    { playerId: 'p2', type: 'Foul Won', penalty: false }
  ];

  assert.deepEqual(foulWonCounts(events), [{ playerId: 'p2', foulsWon: 1, penaltiesWon: 0 }]);
});

test('ignores events with missing or invalid playerId and malformed entries', () => {
  const events = [
    null,
    undefined,
    'Foul Won',
    42,
    { type: 'Foul Won', penalty: true },
    { playerId: undefined, type: 'Foul Won', penalty: true },
    { playerId: null, type: 'Foul Won', penalty: true },
    { playerId: '', type: 'Foul Won', penalty: true },
    { playerId: Number.NaN, type: 'Foul Won', penalty: true },
    { playerId: 'p1', type: 'Foul Won', penalty: true }
  ];

  assert.deepEqual(foulWonCounts(events), [{ playerId: 'p1', foulsWon: 1, penaltiesWon: 1 }]);
});

test('orders by foulsWon descending then playerId ascending on ties', () => {
  const stringEvents = [
    { playerId: 'charlie', type: 'Foul Won', penalty: false },
    { playerId: 'alpha', type: 'Foul Won', penalty: false },
    { playerId: 'bravo', type: 'Foul Won', penalty: true },
    { playerId: 'bravo', type: 'Foul Won', penalty: false },
    { playerId: 'delta', type: 'Foul Won', penalty: true },
    { playerId: 'delta', type: 'Foul Won', penalty: false },
    { playerId: 'echo', type: 'Foul Won', penalty: false },
    { playerId: 'echo', type: 'Foul Won', penalty: false },
    { playerId: 'echo', type: 'Foul Won', penalty: false }
  ];

  assert.deepEqual(foulWonCounts(stringEvents), [
    { playerId: 'echo', foulsWon: 3, penaltiesWon: 0 },
    { playerId: 'bravo', foulsWon: 2, penaltiesWon: 1 },
    { playerId: 'delta', foulsWon: 2, penaltiesWon: 1 },
    { playerId: 'alpha', foulsWon: 1, penaltiesWon: 0 },
    { playerId: 'charlie', foulsWon: 1, penaltiesWon: 0 }
  ]);

  const numericEvents = [
    { playerId: 10, type: 'Foul Won', penalty: false },
    { playerId: 2, type: 'Foul Won', penalty: false },
    { playerId: 0, type: 'Foul Won', penalty: true }
  ];

  assert.deepEqual(foulWonCounts(numericEvents), [
    { playerId: 0, foulsWon: 1, penaltiesWon: 1 },
    { playerId: 2, foulsWon: 1, penaltiesWon: 0 },
    { playerId: 10, foulsWon: 1, penaltiesWon: 0 }
  ]);
});

test('returns empty array for non-array and empty array inputs', () => {
  for (const input of [undefined, null, {}, 'events', 42, true, []]) {
    assert.deepEqual(foulWonCounts(input), []);
  }
});

test('does not mutate input array or event objects', () => {
  const events = [
    { playerId: 'p2', type: 'Foul Won', penalty: true },
    { playerId: 'p1', type: 'Foul Won', penalty: false },
    { playerId: 'p2', type: 'Pass', penalty: false }
  ];
  const snapshot = structuredClone(events);
  Object.freeze(events);
  for (const event of events) {
    Object.freeze(event);
  }

  const result = foulWonCounts(events);
  assert.deepEqual(events, snapshot);
  assert.deepEqual(result, [
    { playerId: 'p1', foulsWon: 1, penaltiesWon: 0 },
    { playerId: 'p2', foulsWon: 1, penaltiesWon: 1 }
  ]);
});
