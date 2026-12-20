const test = require('node:test');
const assert = require('node:assert/strict');
const { playerMiscontrolCounts } = require('../src/lib/player-miscontrol-counts');

test('counts miscontrols per player correctly', () => {
  const events = [
    { playerId: 1, type: 'Miscontrol' },
    { playerId: 1, type: 'Miscontrol' },
    { playerId: 2, type: 'Miscontrol' }
  ];
  const result = playerMiscontrolCounts(events);
  assert.deepEqual(result, [
    { playerId: 1, miscontrols: 2 },
    { playerId: 2, miscontrols: 1 }
  ]);
});

test('ignores non-miscontrol events', () => {
  const events = [
    { playerId: 1, type: 'Miscontrol' },
    { playerId: 1, type: 'Pass' },
    { playerId: 2, type: 'Shot' }
  ];
  const result = playerMiscontrolCounts(events);
  assert.deepEqual(result, [
    { playerId: 1, miscontrols: 1 }
  ]);
});

test('ignores events with missing playerId', () => {
  const events = [
    { type: 'Miscontrol' },
    { playerId: null, type: 'Miscontrol' },
    { playerId: undefined, type: 'Miscontrol' },
    { playerId: 1, type: 'Miscontrol' }
  ];
  const result = playerMiscontrolCounts(events);
  assert.deepEqual(result, [
    { playerId: 1, miscontrols: 1 }
  ]);
});

test('sorts by miscontrols descending then playerId ascending', () => {
  const events = [
    { playerId: 'b', type: 'Miscontrol' },
    { playerId: 'a', type: 'Miscontrol' },
    { playerId: 'c', type: 'Miscontrol' },
    { playerId: 'c', type: 'Miscontrol' }
  ];
  const result = playerMiscontrolCounts(events);
  assert.deepEqual(result, [
    { playerId: 'c', miscontrols: 2 },
    { playerId: 'a', miscontrols: 1 },
    { playerId: 'b', miscontrols: 1 }
  ]);
});

test('handles single player correctly', () => {
  const events = [
    { playerId: 42, type: 'Miscontrol' }
  ];
  const result = playerMiscontrolCounts(events);
  assert.deepEqual(result, [
    { playerId: 42, miscontrols: 1 }
  ]);
});

test('returns empty array for empty input', () => {
  const result = playerMiscontrolCounts([]);
  assert.deepEqual(result, []);
});

test('returns empty array for non-array input', () => {
  assert.deepEqual(playerMiscontrolCounts(null), []);
  assert.deepEqual(playerMiscontrolCounts(undefined), []);
  assert.deepEqual(playerMiscontrolCounts({}), []);
  assert.deepEqual(playerMiscontrolCounts('string'), []);
});

test('does not mutate input events array or objects', () => {
  const events = [
    { playerId: 1, type: 'Miscontrol' },
    { playerId: 2, type: 'Pass' }
  ];
  const originalEvents = JSON.parse(JSON.stringify(events));
  playerMiscontrolCounts(events);
  assert.deepEqual(events, originalEvents);
});
