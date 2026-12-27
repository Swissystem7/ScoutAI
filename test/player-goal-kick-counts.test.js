const assert = require('node:assert/strict');
const test = require('node:test');
const { playerGoalKickCounts } = require('../src/lib/player-goal-kick-counts.js');

test('counts goal kicks per player', () => {
  const events = [
    { playerId: 10, type: 'Goal Kick' },
    { playerId: 10, type: 'Goal Kick' },
    { playerId: 20, type: 'Goal Kick' }
  ];
  assert.deepEqual(playerGoalKickCounts(events), [
    { playerId: 10, goalKicks: 2 },
    { playerId: 20, goalKicks: 1 }
  ]);
});

test('ignores other event types', () => {
  const events = [
    { playerId: 10, type: 'Goal Kick' },
    { playerId: 10, type: 'Pass' },
    { playerId: 10, type: 'Shot' },
    { playerId: 10, type: 'goal kick' },
    { playerId: 10, type: 'Clearance' },
    { playerId: 10 }
  ];
  assert.deepEqual(playerGoalKickCounts(events), [{ playerId: 10, goalKicks: 1 }]);
});

test('ignores events with missing or invalid playerId', () => {
  const events = [
    { type: 'Goal Kick' },
    { playerId: null, type: 'Goal Kick' },
    { playerId: undefined, type: 'Goal Kick' },
    { playerId: '', type: 'Goal Kick' },
    { playerId: '   ', type: 'Goal Kick' },
    { playerId: Number.NaN, type: 'Goal Kick' },
    null,
    'Goal Kick',
    42,
    { playerId: 7, type: 'Goal Kick' }
  ];
  assert.deepEqual(playerGoalKickCounts(events), [{ playerId: 7, goalKicks: 1 }]);
});

test('orders results by goalKicks descending', () => {
  const events = [
    { playerId: 1, type: 'Goal Kick' },
    { playerId: 3, type: 'Goal Kick' },
    { playerId: 3, type: 'Goal Kick' },
    { playerId: 3, type: 'Goal Kick' },
    { playerId: 2, type: 'Goal Kick' },
    { playerId: 2, type: 'Goal Kick' }
  ];
  assert.deepEqual(playerGoalKickCounts(events), [
    { playerId: 3, goalKicks: 3 },
    { playerId: 2, goalKicks: 2 },
    { playerId: 1, goalKicks: 1 }
  ]);
});

test('breaks ties by playerId ascending', () => {
  const numericEvents = [
    { playerId: 30, type: 'Goal Kick' },
    { playerId: 2, type: 'Goal Kick' },
    { playerId: 10, type: 'Goal Kick' }
  ];
  assert.deepEqual(playerGoalKickCounts(numericEvents), [
    { playerId: 2, goalKicks: 1 },
    { playerId: 10, goalKicks: 1 },
    { playerId: 30, goalKicks: 1 }
  ]);

  const stringEvents = [
    { playerId: 'p-c', type: 'Goal Kick' },
    { playerId: 'p-a', type: 'Goal Kick' },
    { playerId: 'p-b', type: 'Goal Kick' }
  ];
  assert.deepEqual(playerGoalKickCounts(stringEvents), [
    { playerId: 'p-a', goalKicks: 1 },
    { playerId: 'p-b', goalKicks: 1 },
    { playerId: 'p-c', goalKicks: 1 }
  ]);
});

test('handles a single player', () => {
  const events = [
    { playerId: 'keeper-1', type: 'Goal Kick' },
    { playerId: 'keeper-1', type: 'Goal Kick' },
    { playerId: 'keeper-1', type: 'Goal Kick' }
  ];
  assert.deepEqual(playerGoalKickCounts(events), [{ playerId: 'keeper-1', goalKicks: 3 }]);
});

test('handles empty input array', () => {
  assert.deepEqual(playerGoalKickCounts([]), []);
});

test('returns empty array for non-array input', () => {
  for (const input of [undefined, null, {}, 'Goal Kick', 123, true]) {
    assert.deepEqual(playerGoalKickCounts(input), []);
  }
});

test('does not mutate input array or event objects', () => {
  const events = Object.freeze([
    Object.freeze({ playerId: 20, type: 'Goal Kick' }),
    Object.freeze({ playerId: 10, type: 'Goal Kick' }),
    Object.freeze({ playerId: 10, type: 'Pass' })
  ]);
  const snapshot = JSON.parse(JSON.stringify(events));
  const result = playerGoalKickCounts(events);
  assert.deepEqual(events, snapshot);
  assert.deepEqual(result, [
    { playerId: 10, goalKicks: 1 },
    { playerId: 20, goalKicks: 1 }
  ]);
});

test('supports string playerIds and numeric zero playerId', () => {
  const events = [
    { playerId: 0, type: 'Goal Kick' },
    { playerId: 'p1', type: 'Goal Kick' },
    { playerId: 'p1', type: 'Goal Kick' }
  ];
  assert.deepEqual(playerGoalKickCounts(events), [
    { playerId: 'p1', goalKicks: 2 },
    { playerId: 0, goalKicks: 1 }
  ]);
});
