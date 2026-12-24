const assert = require('node:assert/strict');
const test = require('node:test');
const { teamNutmegCounts } = require('../src/lib/team-nutmeg-counts.js');

test('counts nutmegs per team', () => {
  const events = [
    { team: 'Blue FC', type: 'dribble', nutmeg: true },
    { team: 'Red United', type: 'dribble', nutmeg: true },
    { team: 'Blue FC', type: 'dribble', nutmeg: true },
    { team: 'Blue FC', type: 'dribble', nutmeg: true }
  ];
  assert.deepEqual(teamNutmegCounts(events), [
    { team: 'Blue FC', nutmegs: 3 },
    { team: 'Red United', nutmegs: 1 }
  ]);
});

test('does not count dribbles without nutmeg', () => {
  const events = [
    { team: 'Blue FC', type: 'dribble', nutmeg: true },
    { team: 'Blue FC', type: 'dribble' },
    { team: 'Red United', type: 'dribble' }
  ];
  assert.deepEqual(teamNutmegCounts(events), [{ team: 'Blue FC', nutmegs: 1 }]);
});

test('does not count nutmeg false', () => {
  const events = [
    { team: 'Blue FC', type: 'dribble', nutmeg: false },
    { team: 'Red United', type: 'dribble', nutmeg: false },
    { team: 'Red United', type: 'dribble', nutmeg: true }
  ];
  assert.deepEqual(teamNutmegCounts(events), [{ team: 'Red United', nutmegs: 1 }]);
});

test('matches dribble type case-insensitively', () => {
  const events = [
    { team: 'Blue FC', type: 'Dribble', nutmeg: true },
    { team: 'Blue FC', type: 'DRIBBLE', nutmeg: true },
    { team: 'Red United', type: 'DrIbBlE', nutmeg: true }
  ];
  assert.deepEqual(teamNutmegCounts(events), [
    { team: 'Blue FC', nutmegs: 2 },
    { team: 'Red United', nutmegs: 1 }
  ]);
});

test('ignores other event types', () => {
  const events = [
    { team: 'Blue FC', type: 'pass', nutmeg: true },
    { team: 'Blue FC', type: 'shot', nutmeg: true },
    { team: 'Red United', type: 'tackle', nutmeg: true },
    { team: 'Red United', type: 'dribble', nutmeg: true }
  ];
  assert.deepEqual(teamNutmegCounts(events), [{ team: 'Red United', nutmegs: 1 }]);
});

test('ignores events with missing or invalid team', () => {
  const events = [
    null,
    undefined,
    'dribble',
    { type: 'dribble', nutmeg: true },
    { team: '', type: 'dribble', nutmeg: true },
    { team: '   ', type: 'dribble', nutmeg: true },
    { team: null, type: 'dribble', nutmeg: true },
    { team: 42, type: 'dribble', nutmeg: true },
    { team: 'Blue FC', type: 'dribble', nutmeg: true }
  ];
  assert.deepEqual(teamNutmegCounts(events), [{ team: 'Blue FC', nutmegs: 1 }]);
});

test('orders by nutmegs descending and breaks ties by team ascending', () => {
  const events = [
    { team: 'Valencia', type: 'dribble', nutmeg: true },
    { team: 'Arsenal', type: 'dribble', nutmeg: true },
    { team: 'Milan', type: 'dribble', nutmeg: true },
    { team: 'Milan', type: 'dribble', nutmeg: true },
    { team: 'Valencia', type: 'dribble', nutmeg: true },
    { team: 'Arsenal', type: 'dribble', nutmeg: true },
    { team: 'Arsenal', type: 'dribble', nutmeg: true }
  ];
  assert.deepEqual(teamNutmegCounts(events), [
    { team: 'Arsenal', nutmegs: 3 },
    { team: 'Milan', nutmegs: 2 },
    { team: 'Valencia', nutmegs: 2 }
  ]);
});

test('returns an empty array for empty input', () => {
  assert.deepEqual(teamNutmegCounts([]), []);
});

test('returns an empty array for non-array input', () => {
  for (const input of [undefined, null, {}, 'events', 123, true]) {
    assert.deepEqual(teamNutmegCounts(input), []);
  }
});

test('does not mutate input array or event objects', () => {
  const events = [
    Object.freeze({ team: 'Red United', type: 'dribble', nutmeg: true }),
    Object.freeze({ team: 'Blue FC', type: 'dribble', nutmeg: true }),
    Object.freeze({ team: 'Blue FC', type: 'Dribble', nutmeg: true })
  ];
  Object.freeze(events);
  const snapshot = JSON.parse(JSON.stringify(events));

  const result = teamNutmegCounts(events);
  assert.deepEqual(result, [
    { team: 'Blue FC', nutmegs: 2 },
    { team: 'Red United', nutmegs: 1 }
  ]);
  assert.deepEqual(events, snapshot);
});
