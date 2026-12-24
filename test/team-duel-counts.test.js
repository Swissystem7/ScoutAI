const assert = require('node:assert/strict');
const test = require('node:test');
const { teamDuelCounts } = require('../src/lib/team-duel-counts.js');

test('counts duels per team', () => {
  const events = [
    { team: 'Blue FC', type: 'Duel' },
    { team: 'Red United', type: 'Duel' },
    { team: 'Blue FC', type: 'Duel' },
    { team: 'Blue FC', type: 'Duel' }
  ];
  assert.deepEqual(teamDuelCounts(events), [
    { team: 'Blue FC', duels: 3 },
    { team: 'Red United', duels: 1 }
  ]);
});

test('non-duel events are ignored', () => {
  const events = [
    { team: 'Blue FC', type: 'Duel' },
    { team: 'Blue FC', type: 'Pass' },
    { team: 'Blue FC', type: 'Shot' },
    { team: 'Red United', type: 'Pressure' },
    { team: 'Red United', type: 'Foul Committed' }
  ];
  assert.deepEqual(teamDuelCounts(events), [{ team: 'Blue FC', duels: 1 }]);
});

test('missing, empty or invalid team is ignored', () => {
  const events = [
    null,
    undefined,
    'not an event',
    { type: 'Duel' },
    { team: '', type: 'Duel' },
    { team: '   ', type: 'Duel' },
    { team: null, type: 'Duel' },
    { team: 123, type: 'Duel' },
    { team: 'Blue FC', type: 'Duel' }
  ];
  assert.deepEqual(teamDuelCounts(events), [{ team: 'Blue FC', duels: 1 }]);
});

test('ordering by duels descending', () => {
  const events = [
    { team: 'Alpha', type: 'Duel' },
    { team: 'Gamma', type: 'Duel' },
    { team: 'Gamma', type: 'Duel' },
    { team: 'Gamma', type: 'Duel' },
    { team: 'Beta', type: 'Duel' },
    { team: 'Beta', type: 'Duel' }
  ];
  assert.deepEqual(teamDuelCounts(events), [
    { team: 'Gamma', duels: 3 },
    { team: 'Beta', duels: 2 },
    { team: 'Alpha', duels: 1 }
  ]);
});

test('breaks ties by team name ascending', () => {
  const events = [
    { team: 'Valencia', type: 'Duel' },
    { team: 'Arsenal', type: 'Duel' },
    { team: 'Milan', type: 'Duel' },
    { team: 'Valencia', type: 'Duel' },
    { team: 'Arsenal', type: 'Duel' },
    { team: 'Milan', type: 'Duel' }
  ];
  assert.deepEqual(teamDuelCounts(events), [
    { team: 'Arsenal', duels: 2 },
    { team: 'Milan', duels: 2 },
    { team: 'Valencia', duels: 2 }
  ]);
});

test('single team handling', () => {
  const events = [
    { team: 'Lone FC', type: 'Duel' },
    { team: 'Lone FC', type: 'Pass' },
    { team: 'Lone FC', type: 'Duel' }
  ];
  assert.deepEqual(teamDuelCounts(events), [{ team: 'Lone FC', duels: 2 }]);
});

test('empty input returns empty array', () => {
  assert.deepEqual(teamDuelCounts([]), []);
});

test('non-array input returns empty array', () => {
  for (const input of [undefined, null, {}, 'events', 42, true]) {
    assert.deepEqual(teamDuelCounts(input), []);
  }
});

test('inputs are not mutated', () => {
  const events = [
    Object.freeze({ team: 'Red United', type: 'Duel' }),
    Object.freeze({ team: 'Blue FC', type: 'Duel' })
  ];
  Object.freeze(events);
  const snapshot = JSON.parse(JSON.stringify(events));

  const result = teamDuelCounts(events);
  assert.deepEqual(result, [
    { team: 'Blue FC', duels: 1 },
    { team: 'Red United', duels: 1 }
  ]);
  assert.deepEqual(events, snapshot);
});
