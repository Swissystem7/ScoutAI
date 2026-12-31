const assert = require('node:assert/strict');
const test = require('node:test');
const { playerOwnGoalCounts } = require('../src/lib/player-own-goal-counts.js');

test('playerOwnGoalCounts: counts own goals per player', () => {
  const events = [
    { playerId: 'p1', type: 'Own Goal Against' },
    { playerId: 'p2', type: 'Own Goal Against' },
    { playerId: 'p1', type: 'Own Goal Against' }
  ];
  assert.deepStrictEqual(playerOwnGoalCounts(events), [
    { playerId: 'p1', ownGoals: 2 },
    { playerId: 'p2', ownGoals: 1 }
  ]);
});

test('playerOwnGoalCounts: counts both Own Goal For and Own Goal Against', () => {
  const events = [
    { playerId: 'p1', type: 'Own Goal For' },
    { playerId: 'p1', type: 'Own Goal Against' },
    { playerId: 'p2', type: 'Own Goal For' }
  ];
  assert.deepStrictEqual(playerOwnGoalCounts(events), [
    { playerId: 'p1', ownGoals: 2 },
    { playerId: 'p2', ownGoals: 1 }
  ]);
});

test('playerOwnGoalCounts: ignores other event types', () => {
  const events = [
    { playerId: 'p1', type: 'Shot' },
    { playerId: 'p1', type: 'Pass' },
    { playerId: 'p1', type: 'Own Goal' },
    { playerId: 'p2', type: 'Own Goal Against' },
    { playerId: 'p3', type: 'Pressure' }
  ];
  assert.deepStrictEqual(playerOwnGoalCounts(events), [{ playerId: 'p2', ownGoals: 1 }]);
});

test('playerOwnGoalCounts: ignores events with missing or invalid playerId', () => {
  const events = [
    { type: 'Own Goal Against' },
    { playerId: null, type: 'Own Goal For' },
    { playerId: undefined, type: 'Own Goal Against' },
    { playerId: '', type: 'Own Goal For' },
    { playerId: Number.NaN, type: 'Own Goal Against' },
    null,
    undefined,
    { playerId: 'p1', type: 'Own Goal Against' }
  ];
  assert.deepStrictEqual(playerOwnGoalCounts(events), [{ playerId: 'p1', ownGoals: 1 }]);
});

test('playerOwnGoalCounts: sorts by ownGoals descending then playerId ascending on ties', () => {
  const events = [
    { playerId: 'p3', type: 'Own Goal Against' },
    { playerId: 'p1', type: 'Own Goal For' },
    { playerId: 'p2', type: 'Own Goal Against' },
    { playerId: 'p2', type: 'Own Goal For' },
    { playerId: 'p4', type: 'Own Goal Against' },
    { playerId: 'p4', type: 'Own Goal Against' }
  ];
  assert.deepStrictEqual(playerOwnGoalCounts(events), [
    { playerId: 'p2', ownGoals: 2 },
    { playerId: 'p4', ownGoals: 2 },
    { playerId: 'p1', ownGoals: 1 },
    { playerId: 'p3', ownGoals: 1 }
  ]);
});

test('playerOwnGoalCounts: handles numeric playerId sorting and zero id', () => {
  const events = [
    { playerId: 10, type: 'Own Goal For' },
    { playerId: 2, type: 'Own Goal Against' },
    { playerId: 0, type: 'Own Goal For' }
  ];
  assert.deepStrictEqual(playerOwnGoalCounts(events), [
    { playerId: 0, ownGoals: 1 },
    { playerId: 2, ownGoals: 1 },
    { playerId: 10, ownGoals: 1 }
  ]);
});

test('playerOwnGoalCounts: empty input returns empty array', () => {
  assert.deepStrictEqual(playerOwnGoalCounts([]), []);
});

test('playerOwnGoalCounts: non-array input returns empty array', () => {
  assert.deepStrictEqual(playerOwnGoalCounts(null), []);
  assert.deepStrictEqual(playerOwnGoalCounts(undefined), []);
  assert.deepStrictEqual(playerOwnGoalCounts('events'), []);
  assert.deepStrictEqual(playerOwnGoalCounts(42), []);
  assert.deepStrictEqual(playerOwnGoalCounts({ playerId: 'p1', type: 'Own Goal For' }), []);
});

test('playerOwnGoalCounts: does not mutate input array or event objects', () => {
  const events = [
    { playerId: 'p2', type: 'Own Goal Against' },
    { playerId: 'p1', type: 'Own Goal For' },
    { playerId: 'p2', type: 'Own Goal For' }
  ];
  const snapshot = events.map((event) => ({ ...event }));
  const result = playerOwnGoalCounts(events);

  assert.deepStrictEqual(events, snapshot);
  assert.notStrictEqual(result, events);
  assert.deepStrictEqual(result, [
    { playerId: 'p2', ownGoals: 2 },
    { playerId: 'p1', ownGoals: 1 }
  ]);
});
