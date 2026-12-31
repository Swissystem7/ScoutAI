const assert = require('node:assert/strict');
const test = require('node:test');
const { playerGoalCounts } = require('../src/lib/player-goal-counts');

test('basic goal counting per player', () => {
  const events = [
    { playerId: 1, type: 'Shot', outcome: 'Goal' },
    { playerId: 2, type: 'Shot', outcome: 'Goal' },
    { playerId: 1, type: 'Shot', outcome: 'Goal' },
    { playerId: 3, type: 'Shot', outcome: 'Miss' }
  ];
  const result = playerGoalCounts(events);
  assert.deepStrictEqual(result, [
    { playerId: 1, goals: 2 },
    { playerId: 2, goals: 1 }
  ]);
});

test('non‑goal shots are ignored', () => {
  const events = [
    { playerId: 1, type: 'Shot', outcome: 'Miss' },
    { playerId: 1, type: 'Shot', outcome: 'Saved' }
  ];
  assert.deepStrictEqual(playerGoalCounts(events), []);
});

test('non‑shot events are ignored', () => {
  const events = [
    { playerId: 1, type: 'Pass', outcome: 'Goal' },
    { playerId: 2, type: 'Foul', outcome: 'Goal' }
  ];
  assert.deepStrictEqual(playerGoalCounts(events), []);
});

test('events missing playerId are ignored', () => {
  const events = [
    { type: 'Shot', outcome: 'Goal' },
    { playerId: null, type: 'Shot', outcome: 'Goal' }
  ];
  assert.deepStrictEqual(playerGoalCounts(events), []);
});

test('ordering: descending goals then ascending playerId', () => {
  const events = [
    { playerId: 5, type: 'Shot', outcome: 'Goal' },
    { playerId: 2, type: 'Shot', outcome: 'Goal' },
    { playerId: 5, type: 'Shot', outcome: 'Goal' },
    { playerId: 2, type: 'Shot', outcome: 'Goal' },
    { playerId: 3, type: 'Shot', outcome: 'Goal' }
  ];
  const result = playerGoalCounts(events);
  assert.deepStrictEqual(result, [
    { playerId: 2, goals: 2 },
    { playerId: 5, goals: 2 },
    { playerId: 3, goals: 1 }
  ]);
});

test('empty array returns empty result', () => {
  assert.deepStrictEqual(playerGoalCounts([]), []);
});

test('non‑array input returns empty result', () => {
  assert.deepStrictEqual(playerGoalCounts(null), []);
  assert.deepStrictEqual(playerGoalCounts(undefined), []);
  assert.deepStrictEqual(playerGoalCounts({}), []);
});

test('input array is not mutated', () => {
  const events = [
    { playerId: 1, type: 'Shot', outcome: 'Goal' },
    { playerId: 2, type: 'Shot', outcome: 'Goal' }
  ];
  const copy = JSON.parse(JSON.stringify(events));
  playerGoalCounts(events);
  assert.deepStrictEqual(events, copy);
});
