const assert = require('node:assert/strict');
const test = require('node:test');
const { teamGoalCounts } = require('../src/lib/team-goal-counts.js');

test('counts goals scored per team', () => {
  const events = [
    { team: 'Blue FC', type: 'Shot', outcome: 'Goal' },
    { team: 'Red United', type: 'Shot', outcome: 'Goal' },
    { team: 'Blue FC', type: 'Shot', outcome: 'Goal' },
    { team: 'Blue FC', type: 'Shot', outcome: 'Goal' }
  ];
  assert.deepEqual(teamGoalCounts(events), [
    { team: 'Blue FC', goals: 3 },
    { team: 'Red United', goals: 1 }
  ]);
});

test('non-goal shots are ignored', () => {
  const events = [
    { team: 'Blue FC', type: 'Shot', outcome: 'Goal' },
    { team: 'Blue FC', type: 'Shot', outcome: 'Saved' },
    { team: 'Blue FC', type: 'Shot', outcome: 'Off T' },
    { team: 'Red United', type: 'Shot', outcome: 'Blocked' },
    { team: 'Red United', type: 'Shot' }
  ];
  assert.deepEqual(teamGoalCounts(events), [{ team: 'Blue FC', goals: 1 }]);
});

test('non-Shot event types are ignored even with outcome Goal', () => {
  const events = [
    { team: 'Blue FC', type: 'Pass', outcome: 'Goal' },
    { team: 'Red United', type: 'Pressure', outcome: 'Goal' },
    { team: 'Green Athletic', type: 'Own Goal For', outcome: 'Goal' },
    { team: 'Green Athletic', type: 'Shot', outcome: 'Goal' }
  ];
  assert.deepEqual(teamGoalCounts(events), [{ team: 'Green Athletic', goals: 1 }]);
});

test('events with missing, empty or invalid team are ignored', () => {
  const events = [
    null,
    undefined,
    'not an event',
    { type: 'Shot', outcome: 'Goal' },
    { team: '', type: 'Shot', outcome: 'Goal' },
    { team: '   ', type: 'Shot', outcome: 'Goal' },
    { team: null, type: 'Shot', outcome: 'Goal' },
    { team: 42, type: 'Shot', outcome: 'Goal' },
    { team: 'Blue FC', type: 'Shot', outcome: 'Goal' }
  ];
  assert.deepEqual(teamGoalCounts(events), [{ team: 'Blue FC', goals: 1 }]);
});

test('orders results by goals descending and breaks ties by team name ascending', () => {
  const events = [
    { team: 'Valencia', type: 'Shot', outcome: 'Goal' },
    { team: 'Arsenal', type: 'Shot', outcome: 'Goal' },
    { team: 'Milan', type: 'Shot', outcome: 'Goal' },
    { team: 'Gamma', type: 'Shot', outcome: 'Goal' },
    { team: 'Gamma', type: 'Shot', outcome: 'Goal' },
    { team: 'Gamma', type: 'Shot', outcome: 'Goal' },
    { team: 'Valencia', type: 'Shot', outcome: 'Goal' },
    { team: 'Arsenal', type: 'Shot', outcome: 'Goal' }
  ];
  assert.deepEqual(teamGoalCounts(events), [
    { team: 'Gamma', goals: 3 },
    { team: 'Arsenal', goals: 2 },
    { team: 'Valencia', goals: 2 },
    { team: 'Milan', goals: 1 }
  ]);
});

test('empty input array returns an empty array', () => {
  assert.deepEqual(teamGoalCounts([]), []);
});

test('non-array input returns an empty array', () => {
  for (const input of [undefined, null, {}, 'events', 123, true]) {
    assert.deepEqual(teamGoalCounts(input), []);
  }
});

test('does not mutate input array or event objects', () => {
  const events = [
    Object.freeze({ team: 'Red United', type: 'Shot', outcome: 'Goal' }),
    Object.freeze({ team: 'Blue FC', type: 'Shot', outcome: 'Goal' }),
    Object.freeze({ team: 'Blue FC', type: 'Shot', outcome: 'Goal' })
  ];
  Object.freeze(events);
  const snapshot = JSON.parse(JSON.stringify(events));

  const result = teamGoalCounts(events);
  assert.deepEqual(result, [
    { team: 'Blue FC', goals: 2 },
    { team: 'Red United', goals: 1 }
  ]);
  assert.deepEqual(events, snapshot);
});
