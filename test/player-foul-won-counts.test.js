'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const { playerFoulWonCounts } = require('../src/lib/player-foul-won-counts');

test('counts fouls won per player correctly', () => {
  const events = [
    { player: { name: 'Alice' }, type: { name: 'Foul-Won' } },
    { player: { name: 'Alice' }, type: { name: 'Foul-Won' } },
    { player: { name: 'Bob' }, type: { name: 'Foul-Won' } }
  ];
  const result = playerFoulWonCounts(events);
  assert.deepEqual(result, [
    { player: 'Alice', foulsWon: 2 },
    { player: 'Bob', foulsWon: 1 }
  ]);
});

test('handles case-insensitive type matching for foul-won', () => {
  const events = [
    { player: 'Alice', type: 'FOUL-WON' },
    { player: 'Bob', type: 'foul-won' },
    { player: 'Charlie', type: 'Foul-Won' }
  ];
  const result = playerFoulWonCounts(events);
  assert.equal(result.length, 3);
  assert.equal(result[0].foulsWon, 1);
});

test('ignores other event types', () => {
  const events = [
    { player: 'Alice', type: 'Shot' },
    { player: 'Alice', type: 'Pass' },
    { player: 'Bob', type: 'foul-won' }
  ];
  const result = playerFoulWonCounts(events);
  assert.deepEqual(result, [
    { player: 'Bob', foulsWon: 1 }
  ]);
});

test('ignores events with missing or invalid player', () => {
  const events = [
    { type: 'foul-won' },
    { player: null, type: 'foul-won' },
    { player: { name: '' }, type: 'foul-won' },
    { player: 'Alice', type: 'foul-won' }
  ];
  const result = playerFoulWonCounts(events);
  assert.deepEqual(result, [
    { player: 'Alice', foulsWon: 1 }
  ]);
});

test('sorts by foulsWon descending, then player ascending on ties', () => {
  const events = [
    { player: 'Zack', type: 'foul-won' },
    { player: 'Alice', type: 'foul-won' },
    { player: 'Bob', type: 'foul-won' },
    { player: 'Bob', type: 'foul-won' }
  ];
  const result = playerFoulWonCounts(events);
  assert.deepEqual(result, [
    { player: 'Bob', foulsWon: 2 },
    { player: 'Alice', foulsWon: 1 },
    { player: 'Zack', foulsWon: 1 }
  ]);
});

test('returns empty array for empty input', () => {
  const result = playerFoulWonCounts([]);
  assert.deepEqual(result, []);
});

test('returns empty array for non-array input', () => {
  assert.deepEqual(playerFoulWonCounts(null), []);
  assert.deepEqual(playerFoulWonCounts(undefined), []);
  assert.deepEqual(playerFoulWonCounts({}), []);
  assert.deepEqual(playerFoulWonCounts('string'), []);
});

test('does not mutate input events array or objects', () => {
  const events = [
    { player: { name: 'Alice' }, type: { name: 'foul-won' } },
    { player: { name: 'Bob' }, type: { name: 'Shot' } }
  ];
  const originalEvents = JSON.parse(JSON.stringify(events));

  playerFoulWonCounts(events);

  assert.deepEqual(events, originalEvents);
});
