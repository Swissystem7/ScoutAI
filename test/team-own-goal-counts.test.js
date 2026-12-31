const assert = require('node:assert/strict');
const test = require('node:test');
const { teamOwnGoalCounts } = require('../src/lib/team-own-goal-counts.js');

test('teamOwnGoalCounts: counts own goals per team', () => {
  const events = [
    { team: 'Barcelona', type: 'Own Goal Against' },
    { team: 'Real Madrid', type: 'Own Goal Against' },
    { team: 'Barcelona', type: 'Own Goal Against' }
  ];
  assert.deepStrictEqual(teamOwnGoalCounts(events), [
    { team: 'Barcelona', ownGoals: 2 },
    { team: 'Real Madrid', ownGoals: 1 }
  ]);
});

test('teamOwnGoalCounts: counts both Own Goal For and Own Goal Against', () => {
  const events = [
    { team: 'Arsenal', type: 'Own Goal For' },
    { team: 'Arsenal', type: 'Own Goal Against' },
    { team: 'Chelsea', type: 'Own Goal For' }
  ];
  assert.deepStrictEqual(teamOwnGoalCounts(events), [
    { team: 'Arsenal', ownGoals: 2 },
    { team: 'Chelsea', ownGoals: 1 }
  ]);
});

test('teamOwnGoalCounts: ignores other event types', () => {
  const events = [
    { team: 'Liverpool', type: 'Shot' },
    { team: 'Liverpool', type: 'Pass' },
    { team: 'Liverpool', type: 'Own Goal Against' },
    { team: 'Everton', type: 'Goal' },
    { team: 'Everton', type: 'Own Goal' }
  ];
  assert.deepStrictEqual(teamOwnGoalCounts(events), [{ team: 'Liverpool', ownGoals: 1 }]);
});

test('teamOwnGoalCounts: ignores events with missing or empty team', () => {
  const events = [
    { type: 'Own Goal For' },
    { team: '', type: 'Own Goal Against' },
    { team: '   ', type: 'Own Goal For' },
    { team: null, type: 'Own Goal Against' },
    { team: 42, type: 'Own Goal For' },
    null,
    undefined,
    'not an object',
    { team: 'Valencia', type: 'Own Goal Against' }
  ];
  assert.deepStrictEqual(teamOwnGoalCounts(events), [{ team: 'Valencia', ownGoals: 1 }]);
});

test('teamOwnGoalCounts: sorts by ownGoals descending then team ascending on ties', () => {
  const events = [
    { team: 'Sevilla', type: 'Own Goal For' },
    { team: 'Atletico', type: 'Own Goal Against' },
    { team: 'Betis', type: 'Own Goal For' },
    { team: 'Betis', type: 'Own Goal Against' },
    { team: 'Atletico', type: 'Own Goal For' },
    { team: 'Valencia', type: 'Own Goal Against' },
    { team: 'Valencia', type: 'Own Goal For' },
    { team: 'Valencia', type: 'Own Goal Against' }
  ];
  assert.deepStrictEqual(teamOwnGoalCounts(events), [
    { team: 'Valencia', ownGoals: 3 },
    { team: 'Atletico', ownGoals: 2 },
    { team: 'Betis', ownGoals: 2 },
    { team: 'Sevilla', ownGoals: 1 }
  ]);
});

test('teamOwnGoalCounts: empty input returns empty array', () => {
  assert.deepStrictEqual(teamOwnGoalCounts([]), []);
});

test('teamOwnGoalCounts: non-array input returns empty array', () => {
  assert.deepStrictEqual(teamOwnGoalCounts(null), []);
  assert.deepStrictEqual(teamOwnGoalCounts(undefined), []);
  assert.deepStrictEqual(teamOwnGoalCounts('events'), []);
  assert.deepStrictEqual(teamOwnGoalCounts(123), []);
  assert.deepStrictEqual(teamOwnGoalCounts({ team: 'A', type: 'Own Goal For' }), []);
});

test('teamOwnGoalCounts: does not mutate input array or event objects', () => {
  const events = [
    { team: 'Napoli', type: 'Own Goal Against' },
    { team: 'Milan', type: 'Own Goal For' },
    { team: 'Milan', type: 'Shot' }
  ];
  const snapshot = events.map((e) => ({ ...e }));

  const result = teamOwnGoalCounts(events);
  assert.deepStrictEqual(events, snapshot);
  assert.notStrictEqual(result, events);
});
