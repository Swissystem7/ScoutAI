const assert = require('node:assert/strict');
const test = require('node:test');
const { playerProgressivePasses } = require('../src/lib/player-progressive-passes.js');

test('counts progressive passes per player', () => {
  const result = playerProgressivePasses([
    { player: 'Alice', type: 'pass', progressive: true },
    { player: 'Alice', type: 'pass', progressive: true },
    { player: 'Bob', type: 'pass', progressive: true }
  ]);
  assert.deepEqual(result, [
    { player: 'Alice', progressivePasses: 2 },
    { player: 'Bob', progressivePasses: 1 }
  ]);
});

test('does not count a pass without a progressive flag', () => {
  const result = playerProgressivePasses([
    { player: 'Alice', type: 'pass' },
    { player: 'Alice', type: 'pass', progressive: true }
  ]);
  assert.deepEqual(result, [{ player: 'Alice', progressivePasses: 1 }]);
});

test('does not count a pass with progressive false', () => {
  const result = playerProgressivePasses([
    { player: 'Alice', type: 'pass', progressive: false },
    { player: 'Bob', type: 'pass', progressive: 'true' }
  ]);
  assert.deepEqual(result, []);
});

test('matches the pass type case-insensitively', () => {
  const result = playerProgressivePasses([
    { player: 'Alice', type: 'Pass', progressive: true },
    { player: 'Alice', type: 'PASS', progressive: true },
    { player: 'Alice', type: 'pAsS', progressive: true }
  ]);
  assert.deepEqual(result, [{ player: 'Alice', progressivePasses: 3 }]);
});

test('ignores other event types even when progressive is true', () => {
  const result = playerProgressivePasses([
    { player: 'Alice', type: 'shot', progressive: true },
    { player: 'Alice', type: 'carry', progressive: true },
    { player: 'Alice', type: 'pass', progressive: true }
  ]);
  assert.deepEqual(result, [{ player: 'Alice', progressivePasses: 1 }]);
});

test('ignores events with a missing or invalid player', () => {
  const result = playerProgressivePasses([
    { type: 'pass', progressive: true },
    { player: '', type: 'pass', progressive: true },
    { player: '   ', type: 'pass', progressive: true },
    { player: null, type: 'pass', progressive: true },
    { player: 7, type: 'pass', progressive: true },
    null,
    'pass',
    { player: 'Alice', type: 'pass', progressive: true }
  ]);
  assert.deepEqual(result, [{ player: 'Alice', progressivePasses: 1 }]);
});

test('sorts by progressivePasses descending and breaks ties by player ascending', () => {
  const result = playerProgressivePasses([
    { player: 'Zoe', type: 'pass', progressive: true },
    { player: 'Anna', type: 'pass', progressive: true },
    { player: 'Ben', type: 'pass', progressive: true },
    { player: 'Ben', type: 'pass', progressive: true },
    { player: 'Carl', type: 'pass', progressive: true }
  ]);
  assert.deepEqual(result, [
    { player: 'Ben', progressivePasses: 2 },
    { player: 'Anna', progressivePasses: 1 },
    { player: 'Carl', progressivePasses: 1 },
    { player: 'Zoe', progressivePasses: 1 }
  ]);
});

test('returns an empty array for empty input', () => {
  assert.deepEqual(playerProgressivePasses([]), []);
});

test('returns an empty array for non-array input', () => {
  for (const input of [undefined, null, {}, 'passes', 123, true]) {
    assert.deepEqual(playerProgressivePasses(input), []);
  }
});

test('does not mutate the input events', () => {
  const events = [
    { player: 'Alice', type: 'pass', progressive: true },
    { player: 'Bob', type: 'pass', progressive: false }
  ];
  const snapshot = structuredClone(events);
  playerProgressivePasses(events);
  assert.deepEqual(events, snapshot);
});
