'use strict';

const assert = require('node:assert/strict');
const test = require('node:test');
const { playerCarryDistance } = require('../src/lib/player-carry-distance.js');

test('playerCarryDistance: sums distance per player', () => {
  const events = [
    { player: 'Alice', type: 'carry', distance: 10 },
    { player: 'Bob', type: 'carry', distance: 5 },
    { player: 'Alice', type: 'carry', distance: 7.5 }
  ];
  assert.deepStrictEqual(playerCarryDistance(events), [
    { player: 'Alice', carries: 2, distance: 17.5 },
    { player: 'Bob', carries: 1, distance: 5 }
  ]);
});

test('playerCarryDistance: counts carries per player', () => {
  const events = [
    { player: 'Alice', type: 'carry', distance: 1 },
    { player: 'Alice', type: 'carry', distance: 2 },
    { player: 'Alice', type: 'carry', distance: 3 },
    { player: 'Bob', type: 'carry', distance: 100 }
  ];
  const result = playerCarryDistance(events);
  assert.strictEqual(result.find((entry) => entry.player === 'Alice').carries, 3);
  assert.strictEqual(result.find((entry) => entry.player === 'Bob').carries, 1);
});

test('playerCarryDistance: ignores non-carry types', () => {
  const events = [
    { player: 'Alice', type: 'pass', distance: 50 },
    { player: 'Alice', type: 'shot', distance: 50 },
    { player: 'Alice', type: 'carry', distance: 10 }
  ];
  assert.deepStrictEqual(playerCarryDistance(events), [{ player: 'Alice', carries: 1, distance: 10 }]);
});

test('playerCarryDistance: matches type case-insensitively', () => {
  const events = [
    { player: 'Alice', type: 'Carry', distance: 10 },
    { player: 'Alice', type: 'CARRY', distance: 5 },
    { player: 'Alice', type: 'cArRy', distance: 2.5 }
  ];
  assert.deepStrictEqual(playerCarryDistance(events), [{ player: 'Alice', carries: 3, distance: 17.5 }]);
});

test('playerCarryDistance: ignores negative distance', () => {
  const events = [
    { player: 'Alice', type: 'carry', distance: -5 },
    { player: 'Alice', type: 'carry', distance: 10 }
  ];
  assert.deepStrictEqual(playerCarryDistance(events), [{ player: 'Alice', carries: 1, distance: 10 }]);
});

test('playerCarryDistance: ignores missing or invalid player', () => {
  const events = [
    { type: 'carry', distance: 10 },
    { player: '', type: 'carry', distance: 10 },
    { player: null, type: 'carry', distance: 10 },
    { player: 42, type: 'carry', distance: 10 },
    { player: 'Alice', type: 'carry', distance: 10 }
  ];
  assert.deepStrictEqual(playerCarryDistance(events), [{ player: 'Alice', carries: 1, distance: 10 }]);
});

test('playerCarryDistance: rounds distance to 1 decimal', () => {
  const events = [
    { player: 'Alice', type: 'carry', distance: 10.04 },
    { player: 'Alice', type: 'carry', distance: 2.02 }
  ];
  assert.deepStrictEqual(playerCarryDistance(events), [{ player: 'Alice', carries: 2, distance: 12.1 }]);
});

test('playerCarryDistance: sorts by distance descending then player ascending on ties', () => {
  const events = [
    { player: 'Zoe', type: 'carry', distance: 10 },
    { player: 'Alice', type: 'carry', distance: 10 },
    { player: 'Bob', type: 'carry', distance: 20 },
    { player: 'Carol', type: 'carry', distance: 5 }
  ];
  assert.deepStrictEqual(playerCarryDistance(events), [
    { player: 'Bob', carries: 1, distance: 20 },
    { player: 'Alice', carries: 1, distance: 10 },
    { player: 'Zoe', carries: 1, distance: 10 },
    { player: 'Carol', carries: 1, distance: 5 }
  ]);
});

test('playerCarryDistance: returns empty array for empty input', () => {
  assert.deepStrictEqual(playerCarryDistance([]), []);
});

test('playerCarryDistance: returns empty array for non-array input', () => {
  assert.deepStrictEqual(playerCarryDistance(null), []);
  assert.deepStrictEqual(playerCarryDistance(undefined), []);
  assert.deepStrictEqual(playerCarryDistance('carry'), []);
  assert.deepStrictEqual(playerCarryDistance({ player: 'Alice', type: 'carry', distance: 10 }), []);
  assert.deepStrictEqual(playerCarryDistance(42), []);
});

test('playerCarryDistance: ignores invalid events and does not mutate inputs', () => {
  const events = [
    { player: 'Alice', type: 'carry', distance: 10 },
    null,
    'carry',
    { player: 'Alice', type: 'carry', distance: Number.NaN },
    { player: 'Alice', type: 'carry', distance: Number.POSITIVE_INFINITY },
    { player: 'Alice', type: 'carry', distance: '10' },
    { player: 'Alice', type: 'carry' },
    { player: 'Alice', distance: 10 }
  ];
  const copy = events.map((event) => (event !== null && typeof event === 'object' ? { ...event } : event));
  assert.deepStrictEqual(playerCarryDistance(events), [{ player: 'Alice', carries: 1, distance: 10 }]);
  assert.deepStrictEqual(events, copy);
});
