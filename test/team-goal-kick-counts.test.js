const assert = require('node:assert/strict');
const test = require('node:test');
const { teamGoalKickCounts } = require('../src/lib/team-goal-kick-counts.js');

test('counts goal kicks per team', () => {
  const events = [
    { team: 'Blue FC', type: 'Goal Kick' },
    { team: 'Red United', type: 'Goal Kick' },
    { team: 'Blue FC', type: 'Goal Kick' },
    { team: 'Blue FC', type: 'Goal Kick' }
  ];
  assert.deepEqual(teamGoalKickCounts(events), [
    { team: 'Blue FC', goalKicks: 3 },
    { team: 'Red United', goalKicks: 1 }
  ]);
});

test('ignores other types', () => {
  const events = [
    { team: 'Blue FC', type: 'Pass' },
    { team: 'Blue FC', type: 'Shot' },
    { team: 'Blue FC', type: 'Corner' },
    { team: 'Blue FC', type: 'Goal Kick' },
    { team: 'Blue FC', type: 'goal kick' },
    { team: 'Blue FC', type: 'Free Kick' }
  ];
  assert.deepEqual(teamGoalKickCounts(events), [{ team: 'Blue FC', goalKicks: 1 }]);
});

test('ignores events with missing team', () => {
  const events = [
    { type: 'Goal Kick' },
    { team: undefined, type: 'Goal Kick' },
    { team: null, type: 'Goal Kick' },
    { team: '', type: 'Goal Kick' },
    { team: '   ', type: 'Goal Kick' },
    { team: 42, type: 'Goal Kick' },
    { team: 'Green Rovers', type: 'Goal Kick' }
  ];
  assert.deepEqual(teamGoalKickCounts(events), [{ team: 'Green Rovers', goalKicks: 1 }]);
});

test('orders results by goalKicks descending', () => {
  const events = [
    { team: 'Alpha', type: 'Goal Kick' },
    { team: 'Gamma', type: 'Goal Kick' },
    { team: 'Gamma', type: 'Goal Kick' },
    { team: 'Gamma', type: 'Goal Kick' },
    { team: 'Beta', type: 'Goal Kick' },
    { team: 'Beta', type: 'Goal Kick' }
  ];
  assert.deepEqual(teamGoalKickCounts(events), [
    { team: 'Gamma', goalKicks: 3 },
    { team: 'Beta', goalKicks: 2 },
    { team: 'Alpha', goalKicks: 1 }
  ]);
});

test('breaks ties by team ascending', () => {
  const events = [
    { team: 'Valencia', type: 'Goal Kick' },
    { team: 'Arsenal', type: 'Goal Kick' },
    { team: 'Milan', type: 'Goal Kick' },
    { team: 'Valencia', type: 'Goal Kick' },
    { team: 'Arsenal', type: 'Goal Kick' },
    { team: 'Milan', type: 'Goal Kick' }
  ];
  assert.deepEqual(teamGoalKickCounts(events), [
    { team: 'Arsenal', goalKicks: 2 },
    { team: 'Milan', goalKicks: 2 },
    { team: 'Valencia', goalKicks: 2 }
  ]);
});

test('handles a single team', () => {
  const events = [
    { team: 'Solo FC', type: 'Goal Kick' },
    { team: 'Solo FC', type: 'Goal Kick' }
  ];
  assert.deepEqual(teamGoalKickCounts(events), [{ team: 'Solo FC', goalKicks: 2 }]);
});

test('returns empty array for empty input', () => {
  assert.deepEqual(teamGoalKickCounts([]), []);
});

test('returns empty array for non-array input', () => {
  for (const input of [undefined, null, {}, 'events', 123, true]) {
    assert.deepEqual(teamGoalKickCounts(input), []);
  }
});

test('does not mutate inputs', () => {
  const events = [
    Object.freeze({ team: 'Red United', type: 'Goal Kick' }),
    Object.freeze({ team: 'Blue FC', type: 'Goal Kick' }),
    Object.freeze({ team: 'Blue FC', type: 'Goal Kick' })
  ];
  Object.freeze(events);
  const snapshot = JSON.parse(JSON.stringify(events));

  const result = teamGoalKickCounts(events);

  assert.deepEqual(result, [
    { team: 'Blue FC', goalKicks: 2 },
    { team: 'Red United', goalKicks: 1 }
  ]);
  assert.deepEqual(events, snapshot);
});

test('skips malformed entries', () => {
  const events = [null, undefined, 'bad', 7, {}, { team: 'Napoli', type: 'Goal Kick' }];
  assert.deepEqual(teamGoalKickCounts(events), [{ team: 'Napoli', goalKicks: 1 }]);
});
