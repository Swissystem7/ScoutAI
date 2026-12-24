'use strict';

const assert = require('node:assert/strict');
const test = require('node:test');
const { playerThrowInCounts } = require('../src/lib/player-throw-in-counts.js');

test('counts throw-ins per player', () => {
  const events = [
    { player: 'Alice', type: 'throw-in' },
    { player: 'Bob', type: 'throw-in' },
    { player: 'Alice', type: 'throw-in' }
  ];
  assert.deepEqual(playerThrowInCounts(events), [
    { player: 'Alice', throwIns: 2 },
    { player: 'Bob', throwIns: 1 }
  ]);
});

test('matches type case-insensitively', () => {
  const events = [
    { player: 'Alice', type: 'Throw-In' },
    { player: 'Alice', type: 'THROW-IN' },
    { player: 'Bob', type: 'tHrOw-In' }
  ];
  assert.deepEqual(playerThrowInCounts(events), [
    { player: 'Alice', throwIns: 2 },
    { player: 'Bob', throwIns: 1 }
  ]);
});

test('ignores other types', () => {
  const events = [
    { player: 'Alice', type: 'pass' },
    { player: 'Alice', type: 'shot' },
    { player: 'Alice', type: 'throw-in' },
    { player: 'Bob', type: 'corner' }
  ];
  assert.deepEqual(playerThrowInCounts(events), [{ player: 'Alice', throwIns: 1 }]);
});

test('ignores missing or invalid player', () => {
  const events = [
    { type: 'throw-in' },
    { player: '', type: 'throw-in' },
    { player: '   ', type: 'throw-in' },
    { player: null, type: 'throw-in' },
    { player: 42, type: 'throw-in' },
    { player: 'Alice', type: 'throw-in' }
  ];
  assert.deepEqual(playerThrowInCounts(events), [{ player: 'Alice', throwIns: 1 }]);
});

test('ignores invalid events and invalid types', () => {
  const events = [
    null,
    undefined,
    'throw-in',
    42,
    { player: 'Alice' },
    { player: 'Alice', type: null },
    { player: 'Alice', type: 42 },
    { player: 'Alice', type: 'throw-in' }
  ];
  assert.deepEqual(playerThrowInCounts(events), [{ player: 'Alice', throwIns: 1 }]);
});

test('orders by throwIns descending and breaks ties by player ascending', () => {
  const events = [
    { player: 'Carol', type: 'throw-in' },
    { player: 'Alice', type: 'throw-in' },
    { player: 'Bob', type: 'throw-in' },
    { player: 'Bob', type: 'throw-in' },
    { player: 'Carol', type: 'throw-in' },
    { player: 'Alice', type: 'throw-in' },
    { player: 'Alice', type: 'throw-in' }
  ];
  assert.deepEqual(playerThrowInCounts(events), [
    { player: 'Alice', throwIns: 3 },
    { player: 'Bob', throwIns: 2 },
    { player: 'Carol', throwIns: 2 }
  ]);
});

test('returns empty array for empty input', () => {
  assert.deepEqual(playerThrowInCounts([]), []);
});

test('returns empty array for non-array input', () => {
  for (const input of [undefined, null, {}, 'throw-in', 123, true]) {
    assert.deepEqual(playerThrowInCounts(input), []);
  }
});

test('does not mutate inputs', () => {
  const events = Object.freeze([
    Object.freeze({ player: 'Bob', type: 'throw-in' }),
    Object.freeze({ player: 'Alice', type: 'throw-in' }),
    Object.freeze({ player: 'Alice', type: 'pass' })
  ]);
  const snapshot = JSON.parse(JSON.stringify(events));
  const result = playerThrowInCounts(events);
  assert.deepEqual(events, snapshot);
  assert.deepEqual(result, [
    { player: 'Alice', throwIns: 1 },
    { player: 'Bob', throwIns: 1 }
  ]);
});
