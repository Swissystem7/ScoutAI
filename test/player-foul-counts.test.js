const assert = require('node:assert/strict');
const test = require('node:test');
const { playerFoulCounts } = require('../src/lib/player-foul-counts.js');

test('counts fouls committed per player', () => {
  const events = [
    { playerId: 10, type: 'Foul Committed' },
    { playerId: 10, type: 'Foul Committed' },
    { playerId: 20, type: 'Foul Committed' }
  ];
  assert.deepEqual(playerFoulCounts(events), [
    { playerId: 10, fouls: 2 },
    { playerId: 20, fouls: 1 }
  ]);
});

test('ignores non-foul events and missing types', () => {
  const events = [
    { playerId: 10, type: 'Foul Committed' },
    { playerId: 10, type: 'Shot' },
    { playerId: 10, type: 'Pass' },
    { playerId: 10, type: 'foul committed' },
    { playerId: 10 }
  ];
  assert.deepEqual(playerFoulCounts(events), [{ playerId: 10, fouls: 1 }]);
});

test('ignores missing or invalid playerId and non-object events', () => {
  const events = [
    { type: 'Foul Committed' },
    { playerId: null, type: 'Foul Committed' },
    { playerId: undefined, type: 'Foul Committed' },
    { playerId: '', type: 'Foul Committed' },
    { playerId: '   ', type: 'Foul Committed' },
    { playerId: Number.NaN, type: 'Foul Committed' },
    null,
    'Foul Committed',
    { playerId: 7, type: 'Foul Committed' }
  ];
  assert.deepEqual(playerFoulCounts(events), [{ playerId: 7, fouls: 1 }]);
});

test('ordering and ties', () => {
  const events = [
    { playerId: 1, type: 'Foul Committed' },
    { playerId: 3, type: 'Foul Committed' },
    { playerId: 3, type: 'Foul Committed' },
    { playerId: 3, type: 'Foul Committed' },
    { playerId: 2, type: 'Foul Committed' },
    { playerId: 2, type: 'Foul Committed' }
  ];
  assert.deepEqual(playerFoulCounts(events), [
    { playerId: 3, fouls: 3 },
    { playerId: 2, fouls: 2 },
    { playerId: 1, fouls: 1 }
  ]);

  const tieEvents = [
    { playerId: 30, type: 'Foul Committed' },
    { playerId: 2, type: 'Foul Committed' },
    { playerId: 10, type: 'Foul Committed' }
  ];
  assert.deepEqual(playerFoulCounts(tieEvents), [
    { playerId: 2, fouls: 1 },
    { playerId: 10, fouls: 1 },
    { playerId: 30, fouls: 1 }
  ]);
});

test('single player', () => {
  const events = [
    { playerId: 5, type: 'Foul Committed' },
    { playerId: 5, type: 'Foul Committed' }
  ];
  assert.deepEqual(playerFoulCounts(events), [{ playerId: 5, fouls: 2 }]);
});

test('empty input', () => {
  assert.deepEqual(playerFoulCounts([]), []);
});

test('non-array input returns empty array', () => {
  assert.deepEqual(playerFoulCounts(null), []);
  assert.deepEqual(playerFoulCounts(undefined), []);
  assert.deepEqual(playerFoulCounts({}), []);
  assert.deepEqual(playerFoulCounts('Foul Committed'), []);
  assert.deepEqual(playerFoulCounts(123), []);
});

test('inputs not mutated', () => {
  const events = Object.freeze([
    Object.freeze({ playerId: 15, type: 'Foul Committed' }),
    Object.freeze({ playerId: 15, type: 'Pass' })
  ]);
  const snapshot = JSON.parse(JSON.stringify(events));
  const result = playerFoulCounts(events);
  assert.deepEqual(events, snapshot);
  assert.deepEqual(result, [{ playerId: 15, fouls: 1 }]);
});
