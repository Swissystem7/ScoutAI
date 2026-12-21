const assert = require('node:assert/strict');
const test = require('node:test');
const { playerThroughBallCounts } = require('../src/lib/player-through-ball-counts.js');

test('counts played and completed through balls per player', () => {
  const events = [
    { player: 'Alice', type: 'through-ball', completed: true },
    { player: 'Alice', type: 'through-ball', completed: false },
    { player: 'Alice', type: 'through-ball', completed: true },
    { player: 'Bob', type: 'through-ball', completed: false }
  ];
  assert.deepEqual(playerThroughBallCounts(events), [
    { player: 'Alice', played: 3, completed: 2, completionRate: 0.667 },
    { player: 'Bob', played: 1, completed: 0, completionRate: 0 }
  ]);
});

test('rounds completion rate to 3 decimals', () => {
  const events = [
    { player: 'Third', type: 'through-ball', completed: true },
    { player: 'Third', type: 'through-ball', completed: false },
    { player: 'Third', type: 'through-ball', completed: false },
    { player: 'Sixth', type: 'through-ball', completed: true },
    { player: 'Sixth', type: 'through-ball', completed: false },
    { player: 'Sixth', type: 'through-ball', completed: false },
    { player: 'Sixth', type: 'through-ball', completed: false },
    { player: 'Sixth', type: 'through-ball', completed: false },
    { player: 'Sixth', type: 'through-ball', completed: false }
  ];
  assert.deepEqual(playerThroughBallCounts(events), [
    { player: 'Sixth', played: 6, completed: 1, completionRate: 0.167 },
    { player: 'Third', played: 3, completed: 1, completionRate: 0.333 }
  ]);
});

test('matches type case-insensitively', () => {
  const events = [
    { player: 'Alice', type: 'Through-Ball', completed: true },
    { player: 'Alice', type: 'THROUGH-BALL', completed: false },
    { player: 'Alice', type: 'through-ball', completed: true },
    { player: 'Bob', type: 'ThRoUgH-BaLl', completed: true }
  ];
  assert.deepEqual(playerThroughBallCounts(events), [
    { player: 'Alice', played: 3, completed: 2, completionRate: 0.667 },
    { player: 'Bob', played: 1, completed: 1, completionRate: 1 }
  ]);
});

test('ignores other types', () => {
  const events = [
    { player: 'Alice', type: 'pass', completed: true },
    { player: 'Alice', type: 'shot', completed: true },
    { player: 'Alice', type: 'through_ball', completed: true },
    { player: 'Alice', type: 'through-ball', completed: true }
  ];
  assert.deepEqual(playerThroughBallCounts(events), [
    { player: 'Alice', played: 1, completed: 1, completionRate: 1 }
  ]);
});

test('ignores events with non-boolean completed', () => {
  const events = [
    { player: 'Alice', type: 'through-ball', completed: true },
    { player: 'Alice', type: 'through-ball', completed: 1 },
    { player: 'Alice', type: 'through-ball', completed: 'true' },
    { player: 'Alice', type: 'through-ball', completed: null },
    { player: 'Alice', type: 'through-ball' },
    { player: 'Alice', type: 'through-ball', completed: false }
  ];
  assert.deepEqual(playerThroughBallCounts(events), [
    { player: 'Alice', played: 2, completed: 1, completionRate: 0.5 }
  ]);
});

test('ignores events with missing or invalid player', () => {
  const events = [
    { type: 'through-ball', completed: true },
    { player: '', type: 'through-ball', completed: true },
    { player: null, type: 'through-ball', completed: true },
    { player: 42, type: 'through-ball', completed: true },
    null,
    'not-an-event',
    { player: 'Alice', type: 'through-ball', completed: true }
  ];
  assert.deepEqual(playerThroughBallCounts(events), [
    { player: 'Alice', played: 1, completed: 1, completionRate: 1 }
  ]);
});

test('orders by played descending then player ascending on ties', () => {
  const events = [
    { player: 'Charlie', type: 'through-ball', completed: true },
    { player: 'Alice', type: 'through-ball', completed: false },
    { player: 'Bob', type: 'through-ball', completed: true },
    { player: 'Bob', type: 'through-ball', completed: true },
    { player: 'Alice', type: 'through-ball', completed: true }
  ];
  assert.deepEqual(playerThroughBallCounts(events), [
    { player: 'Alice', played: 2, completed: 1, completionRate: 0.5 },
    { player: 'Bob', played: 2, completed: 2, completionRate: 1 },
    { player: 'Charlie', played: 1, completed: 1, completionRate: 1 }
  ]);
});

test('returns empty array for empty input', () => {
  assert.deepEqual(playerThroughBallCounts([]), []);
});

test('returns empty array for non-array input', () => {
  for (const input of [undefined, null, {}, 'events', 42, true]) {
    assert.deepEqual(playerThroughBallCounts(input), []);
  }
});

test('does not mutate input array or event objects', () => {
  const events = [
    { player: 'Bob', type: 'through-ball', completed: false },
    { player: 'Alice', type: 'pass', completed: true },
    { player: 'Bob', type: 'through-ball', completed: true }
  ];
  const snapshot = structuredClone(events);
  playerThroughBallCounts(events);
  assert.deepEqual(events, snapshot);
});
