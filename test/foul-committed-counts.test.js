const assert = require('node:assert/strict');
const test = require('node:test');
const { foulCommittedCounts } = require('../src/lib/foul-committed-counts.js');

test('counts fouls committed per player', () => {
  const events = [
    { playerId: 'p1', type: 'Foul Committed', penalty: false },
    { playerId: 'p2', type: 'Foul Committed', penalty: false },
    { playerId: 'p1', type: 'Foul Committed', penalty: false },
    { playerId: 'p1', type: 'Foul Committed', penalty: false }
  ];

  assert.deepEqual(foulCommittedCounts(events), [
    { playerId: 'p1', fouls: 3, penaltiesConceded: 0 },
    { playerId: 'p2', fouls: 1, penaltiesConceded: 0 }
  ]);
});

test('counts penalties conceded when penalty is true', () => {
  const events = [
    { playerId: 'p1', type: 'Foul Committed', penalty: true },
    { playerId: 'p1', type: 'Foul Committed', penalty: false },
    { playerId: 'p1', type: 'Foul Committed', penalty: true },
    { playerId: 'p2', type: 'Foul Committed', penalty: true }
  ];

  assert.deepEqual(foulCommittedCounts(events), [
    { playerId: 'p1', fouls: 3, penaltiesConceded: 2 },
    { playerId: 'p2', fouls: 1, penaltiesConceded: 1 }
  ]);
});

test('does not count non-boolean penalty values as penalties conceded', () => {
  const events = [
    { playerId: 'p1', type: 'Foul Committed', penalty: 1 },
    { playerId: 'p1', type: 'Foul Committed', penalty: 'true' },
    { playerId: 'p1', type: 'Foul Committed', penalty: 'yes' },
    { playerId: 'p1', type: 'Foul Committed', penalty: {} },
    { playerId: 'p1', type: 'Foul Committed', penalty: null },
    { playerId: 'p1', type: 'Foul Committed' }
  ];

  assert.deepEqual(foulCommittedCounts(events), [{ playerId: 'p1', fouls: 6, penaltiesConceded: 0 }]);
});

test('ignores event types other than Foul Committed', () => {
  const events = [
    { playerId: 'p1', type: 'Pass', penalty: false },
    { playerId: 'p1', type: 'Shot', penalty: true },
    { playerId: 'p1', type: 'Foul Won', penalty: true },
    { playerId: 'p1', type: 'foul committed', penalty: true },
    { playerId: 'p1', type: null, penalty: true },
    { playerId: 'p1', penalty: true },
    { playerId: 'p2', type: 'Foul Committed', penalty: false }
  ];

  assert.deepEqual(foulCommittedCounts(events), [{ playerId: 'p2', fouls: 1, penaltiesConceded: 0 }]);
});

test('ignores events with missing or empty playerId and non-object entries', () => {
  const events = [
    null,
    undefined,
    'Foul Committed',
    42,
    { type: 'Foul Committed', penalty: true },
    { playerId: undefined, type: 'Foul Committed', penalty: true },
    { playerId: null, type: 'Foul Committed', penalty: true },
    { playerId: '', type: 'Foul Committed', penalty: true },
    { playerId: '   ', type: 'Foul Committed', penalty: true },
    { playerId: 0, type: 'Foul Committed', penalty: false }
  ];

  assert.deepEqual(foulCommittedCounts(events), [{ playerId: 0, fouls: 1, penaltiesConceded: 0 }]);
});

test('sorts results by fouls descending then playerId ascending on ties', () => {
  const stringEvents = [
    { playerId: 'charlie', type: 'Foul Committed', penalty: false },
    { playerId: 'alpha', type: 'Foul Committed', penalty: false },
    { playerId: 'bravo', type: 'Foul Committed', penalty: true },
    { playerId: 'bravo', type: 'Foul Committed', penalty: false },
    { playerId: 'delta', type: 'Foul Committed', penalty: false },
    { playerId: 'delta', type: 'Foul Committed', penalty: true }
  ];

  assert.deepEqual(foulCommittedCounts(stringEvents), [
    { playerId: 'bravo', fouls: 2, penaltiesConceded: 1 },
    { playerId: 'delta', fouls: 2, penaltiesConceded: 1 },
    { playerId: 'alpha', fouls: 1, penaltiesConceded: 0 },
    { playerId: 'charlie', fouls: 1, penaltiesConceded: 0 }
  ]);

  const numericEvents = [
    { playerId: 10, type: 'Foul Committed', penalty: false },
    { playerId: 2, type: 'Foul Committed', penalty: false },
    { playerId: 1, type: 'Foul Committed', penalty: false }
  ];

  assert.deepEqual(foulCommittedCounts(numericEvents), [
    { playerId: 1, fouls: 1, penaltiesConceded: 0 },
    { playerId: 2, fouls: 1, penaltiesConceded: 0 },
    { playerId: 10, fouls: 1, penaltiesConceded: 0 }
  ]);
});

test('returns empty array for non-array input and empty array', () => {
  for (const input of [undefined, null, {}, 'events', 42, true, []]) {
    assert.deepEqual(foulCommittedCounts(input), []);
  }
});

test('does not mutate input array or event objects', () => {
  const events = Object.freeze([
    Object.freeze({ playerId: 'p2', type: 'Foul Committed', penalty: true }),
    Object.freeze({ playerId: 'p1', type: 'Foul Committed', penalty: false }),
    Object.freeze({ playerId: 'p1', type: 'Foul Committed', penalty: true })
  ]);
  const snapshot = JSON.parse(JSON.stringify(events));

  const result = foulCommittedCounts(events);

  assert.deepEqual(events, snapshot);
  assert.deepEqual(result, [
    { playerId: 'p1', fouls: 2, penaltiesConceded: 1 },
    { playerId: 'p2', fouls: 1, penaltiesConceded: 1 }
  ]);
});
