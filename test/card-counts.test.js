const assert = require('node:assert/strict');
const test = require('node:test');
const { cardCounts } = require('../src/lib/card-counts.js');

test('counts yellow cards per player', () => {
  const events = [
    { playerId: 'p1', card: 'Yellow Card' },
    { playerId: 'p2', card: 'Yellow Card' },
    { playerId: 'p1', card: 'Yellow Card' }
  ];

  assert.deepEqual(cardCounts(events), [
    { playerId: 'p1', yellow: 2, red: 0 },
    { playerId: 'p2', yellow: 1, red: 0 }
  ]);
});

test('counts straight red cards per player', () => {
  const events = [
    { playerId: 7, card: 'Red Card' },
    { playerId: 10, card: 'Red Card' },
    { playerId: 7, card: 'Red Card' }
  ];

  assert.deepEqual(cardCounts(events), [
    { playerId: 7, yellow: 0, red: 2 },
    { playerId: 10, yellow: 0, red: 1 }
  ]);
});

test('counts second yellow as red', () => {
  const events = [
    { playerId: 'p1', card: 'Yellow Card' },
    { playerId: 'p1', card: 'Second Yellow' },
    { playerId: 'p2', card: 'Second Yellow' }
  ];

  assert.deepEqual(cardCounts(events), [
    { playerId: 'p1', yellow: 1, red: 1 },
    { playerId: 'p2', yellow: 0, red: 1 }
  ]);
});

test('ignores unknown, missing, or non-string card values', () => {
  const events = [
    { playerId: 'p1', card: 'Yellow Card' },
    { playerId: 'p1', card: 'Blue Card' },
    { playerId: 'p2', card: 'yellow card' },
    { playerId: 'p3', card: null },
    { playerId: 'p4' },
    { playerId: 'p5', card: 123 },
    null,
    'not-an-event'
  ];

  assert.deepEqual(cardCounts(events), [{ playerId: 'p1', yellow: 1, red: 0 }]);
});

test('ignores events with missing or invalid playerId', () => {
  const events = [
    { card: 'Yellow Card' },
    { playerId: undefined, card: 'Red Card' },
    { playerId: null, card: 'Second Yellow' },
    { playerId: '', card: 'Yellow Card' },
    { playerId: Number.NaN, card: 'Red Card' },
    { playerId: 0, card: 'Yellow Card' }
  ];

  assert.deepEqual(cardCounts(events), [{ playerId: 0, yellow: 1, red: 0 }]);
});

test('sorts by red descending, then yellow descending, then playerId ascending', () => {
  const events = [
    { playerId: 'c', card: 'Yellow Card' },
    { playerId: 'a', card: 'Yellow Card' },
    { playerId: 'b', card: 'Yellow Card' },
    { playerId: 'b', card: 'Yellow Card' },
    { playerId: 'd', card: 'Red Card' },
    { playerId: 'e', card: 'Red Card' },
    { playerId: 'e', card: 'Yellow Card' },
    { playerId: 'f', card: 'Second Yellow' },
    { playerId: 'f', card: 'Red Card' }
  ];

  assert.deepEqual(cardCounts(events), [
    { playerId: 'f', yellow: 0, red: 2 },
    { playerId: 'e', yellow: 1, red: 1 },
    { playerId: 'd', yellow: 0, red: 1 },
    { playerId: 'b', yellow: 2, red: 0 },
    { playerId: 'a', yellow: 1, red: 0 },
    { playerId: 'c', yellow: 1, red: 0 }
  ]);
});

test('sorts numeric playerIds numerically when card counts tie', () => {
  const events = [
    { playerId: 10, card: 'Yellow Card' },
    { playerId: 2, card: 'Yellow Card' },
    { playerId: 1, card: 'Yellow Card' }
  ];

  assert.deepEqual(cardCounts(events), [
    { playerId: 1, yellow: 1, red: 0 },
    { playerId: 2, yellow: 1, red: 0 },
    { playerId: 10, yellow: 1, red: 0 }
  ]);
});

test('returns an empty array for non-array input', () => {
  for (const input of [undefined, null, {}, 'Yellow Card', 42, true]) {
    assert.deepEqual(cardCounts(input), []);
  }
  assert.deepEqual(cardCounts([]), []);
});

test('does not mutate input array or event objects', () => {
  const events = Object.freeze([
    Object.freeze({ playerId: 'p2', card: 'Yellow Card', type: 'Foul Committed' }),
    Object.freeze({ playerId: 'p1', card: 'Second Yellow', type: 'Bad Behaviour' })
  ]);
  const snapshot = structuredClone(events);

  const result = cardCounts(events);

  assert.deepEqual(events, snapshot);
  assert.deepEqual(result, [
    { playerId: 'p1', yellow: 0, red: 1 },
    { playerId: 'p2', yellow: 1, red: 0 }
  ]);
});
