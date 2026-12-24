'use strict';

const assert = require('node:assert/strict');
const test = require('node:test');
const { playerPassesIntoBox } = require('../src/lib/player-passes-into-box.js');

test('counts passes ending in the box', () => {
  const result = playerPassesIntoBox([
    { player: 'Alice', type: 'pass', endX: 110, endY: 40 },
    { player: 'Alice', type: 'pass', endX: 105, endY: 30 },
    { player: 'Bob', type: 'pass', endX: 115, endY: 50 }
  ]);
  assert.deepEqual(result, [
    { player: 'Alice', passesIntoBox: 2 },
    { player: 'Bob', passesIntoBox: 1 }
  ]);
});

test('includes boundary coordinates 102, 18 and 62', () => {
  const result = playerPassesIntoBox([
    { player: 'Alice', type: 'pass', endX: 102, endY: 18 },
    { player: 'Alice', type: 'pass', endX: 102, endY: 62 },
    { player: 'Alice', type: 'pass', endX: 102, endY: 40 }
  ]);
  assert.deepEqual(result, [{ player: 'Alice', passesIntoBox: 3 }]);
});

test('ignores passes outside the box', () => {
  const result = playerPassesIntoBox([
    { player: 'Alice', type: 'pass', endX: 101.9, endY: 40 },
    { player: 'Alice', type: 'pass', endX: 110, endY: 17.9 },
    { player: 'Alice', type: 'pass', endX: 110, endY: 62.1 },
    { player: 'Alice', type: 'pass', endX: 110, endY: 40 }
  ]);
  assert.deepEqual(result, [{ player: 'Alice', passesIntoBox: 1 }]);
});

test('ignores non-pass types and matches pass case-insensitively', () => {
  const result = playerPassesIntoBox([
    { player: 'Alice', type: 'shot', endX: 110, endY: 40 },
    { player: 'Alice', type: 'Shot', endX: 110, endY: 40 },
    { player: 'Alice', type: 'PASS', endX: 110, endY: 40 },
    { player: 'Alice', type: 'Pass', endX: 110, endY: 40 }
  ]);
  assert.deepEqual(result, [{ player: 'Alice', passesIntoBox: 2 }]);
});

test('ignores non-finite or non-numeric coordinates', () => {
  const result = playerPassesIntoBox([
    { player: 'Alice', type: 'pass', endX: Number.NaN, endY: 40 },
    { player: 'Alice', type: 'pass', endX: 110, endY: Number.POSITIVE_INFINITY },
    { player: 'Alice', type: 'pass', endX: Number.NEGATIVE_INFINITY, endY: 40 },
    { player: 'Alice', type: 'pass', endX: '110', endY: 40 },
    { player: 'Alice', type: 'pass', endY: 40 },
    { player: 'Alice', type: 'pass', endX: 110, endY: 40 }
  ]);
  assert.deepEqual(result, [{ player: 'Alice', passesIntoBox: 1 }]);
});

test('normalises numeric player to string', () => {
  const result = playerPassesIntoBox([
    { player: 7, type: 'pass', endX: 110, endY: 40 },
    { player: '7', type: 'pass', endX: 110, endY: 40 },
    { player: 10, type: 'pass', endX: 110, endY: 40 }
  ]);
  assert.deepEqual(result, [
    { player: '7', passesIntoBox: 2 },
    { player: '10', passesIntoBox: 1 }
  ]);
});

test('ignores null and non-object records', () => {
  const result = playerPassesIntoBox([
    null,
    undefined,
    'bad',
    42,
    true,
    { player: 'Alice', type: 'pass', endX: 110, endY: 40 }
  ]);
  assert.deepEqual(result, [{ player: 'Alice', passesIntoBox: 1 }]);
});

test('ignores player empty after trim', () => {
  const result = playerPassesIntoBox([
    { player: '', type: 'pass', endX: 110, endY: 40 },
    { player: '   ', type: 'pass', endX: 110, endY: 40 },
    { player: null, type: 'pass', endX: 110, endY: 40 },
    { player: '  Alice  ', type: 'pass', endX: 110, endY: 40 }
  ]);
  assert.deepEqual(result, [{ player: 'Alice', passesIntoBox: 1 }]);
});

test('sorts by passesIntoBox descending then player ascending', () => {
  const result = playerPassesIntoBox([
    { player: 'Zoe', type: 'pass', endX: 110, endY: 40 },
    { player: 'Anna', type: 'pass', endX: 110, endY: 40 },
    { player: 'Ben', type: 'pass', endX: 110, endY: 40 },
    { player: 'Ben', type: 'pass', endX: 111, endY: 41 },
    { player: 'Carl', type: 'pass', endX: 90, endY: 40 }
  ]);
  assert.deepEqual(result, [
    { player: 'Ben', passesIntoBox: 2 },
    { player: 'Anna', passesIntoBox: 1 },
    { player: 'Zoe', passesIntoBox: 1 }
  ]);
});

test('returns empty array for empty input', () => {
  assert.deepEqual(playerPassesIntoBox([]), []);
});

test('returns empty array for non-array input', () => {
  for (const input of [undefined, null, {}, 'passes', 123, true]) {
    assert.deepEqual(playerPassesIntoBox(input), []);
  }
});

test('does not mutate input events', () => {
  const events = [
    { player: 'Alice', type: 'pass', endX: 110, endY: 40 },
    { player: 'Bob', type: 'pass', endX: 90, endY: 40 }
  ];
  const snapshot = structuredClone(events);
  playerPassesIntoBox(events);
  assert.deepEqual(events, snapshot);
});
