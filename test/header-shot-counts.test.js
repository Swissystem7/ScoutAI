const assert = require('node:assert/strict');
const test = require('node:test');
const { headerShotCounts } = require('../src/lib/header-shot-counts.js');

test('counts headed shots per player', () => {
  const events = [
    { playerId: 'p1', type: 'Shot', bodyPart: 'Head', outcome: 'Saved' },
    { playerId: 'p1', type: 'Shot', bodyPart: 'Head', outcome: 'Off T' },
    { playerId: 'p2', type: 'Shot', bodyPart: 'Head', outcome: 'Blocked' }
  ];

  assert.deepEqual(headerShotCounts(events), [
    { playerId: 'p1', headers: 2, goals: 0 },
    { playerId: 'p2', headers: 1, goals: 0 }
  ]);
});

test('counts headed goals separately within headed shots', () => {
  const events = [
    { playerId: 'p1', type: 'Shot', bodyPart: 'Head', outcome: 'Goal' },
    { playerId: 'p1', type: 'Shot', bodyPart: 'Head', outcome: 'Saved' },
    { playerId: 'p1', type: 'Shot', bodyPart: 'Head', outcome: 'Goal' },
    { playerId: 'p2', type: 'Shot', bodyPart: 'Head', outcome: 'Goal' }
  ];

  assert.deepEqual(headerShotCounts(events), [
    { playerId: 'p1', headers: 3, goals: 2 },
    { playerId: 'p2', headers: 1, goals: 1 }
  ]);
});

test('ignores shots taken with other body parts', () => {
  const events = [
    { playerId: 'p1', type: 'Shot', bodyPart: 'Right Foot', outcome: 'Goal' },
    { playerId: 'p1', type: 'Shot', bodyPart: 'Left Foot', outcome: 'Saved' },
    { playerId: 'p1', type: 'Shot', bodyPart: 'Other', outcome: 'Off T' },
    { playerId: 'p1', type: 'Shot', outcome: 'Goal' },
    { playerId: 'p2', type: 'Shot', bodyPart: 'Head', outcome: 'Saved' }
  ];

  assert.deepEqual(headerShotCounts(events), [{ playerId: 'p2', headers: 1, goals: 0 }]);
});

test('ignores non-shot events even when bodyPart is Head', () => {
  const events = [
    { playerId: 'p1', type: 'Pass', bodyPart: 'Head', outcome: 'Complete' },
    { playerId: 'p1', type: 'Clearance', bodyPart: 'Head', outcome: 'Goal' },
    { playerId: 'p1', type: 'Duel', bodyPart: 'Head', outcome: 'Won' },
    { playerId: 'p2', type: 'Shot', bodyPart: 'Head', outcome: 'Goal' }
  ];

  assert.deepEqual(headerShotCounts(events), [{ playerId: 'p2', headers: 1, goals: 1 }]);
});

test('ignores events with missing or invalid playerId and non-object entries', () => {
  const events = [
    null,
    undefined,
    'not-an-event',
    { type: 'Shot', bodyPart: 'Head', outcome: 'Goal' },
    { playerId: undefined, type: 'Shot', bodyPart: 'Head', outcome: 'Goal' },
    { playerId: null, type: 'Shot', bodyPart: 'Head', outcome: 'Goal' },
    { playerId: '', type: 'Shot', bodyPart: 'Head', outcome: 'Goal' },
    { playerId: Number.NaN, type: 'Shot', bodyPart: 'Head', outcome: 'Goal' },
    { playerId: 7, type: 'Shot', bodyPart: 'Head', outcome: 'Saved' }
  ];

  assert.deepEqual(headerShotCounts(events), [{ playerId: 7, headers: 1, goals: 0 }]);
});

test('orders results by headers descending then playerId ascending on ties', () => {
  const stringEvents = [
    { playerId: 'charlie', type: 'Shot', bodyPart: 'Head', outcome: 'Goal' },
    { playerId: 'alpha', type: 'Shot', bodyPart: 'Head', outcome: 'Saved' },
    { playerId: 'bravo', type: 'Shot', bodyPart: 'Head', outcome: 'Saved' },
    { playerId: 'bravo', type: 'Shot', bodyPart: 'Head', outcome: 'Goal' }
  ];

  assert.deepEqual(headerShotCounts(stringEvents), [
    { playerId: 'bravo', headers: 2, goals: 1 },
    { playerId: 'alpha', headers: 1, goals: 0 },
    { playerId: 'charlie', headers: 1, goals: 1 }
  ]);

  const numericEvents = [
    { playerId: 10, type: 'Shot', bodyPart: 'Head', outcome: 'Saved' },
    { playerId: 2, type: 'Shot', bodyPart: 'Head', outcome: 'Goal' }
  ];

  assert.deepEqual(headerShotCounts(numericEvents), [
    { playerId: 2, headers: 1, goals: 1 },
    { playerId: 10, headers: 1, goals: 0 }
  ]);
});

test('returns empty array for non-array input and empty array', () => {
  for (const input of [undefined, null, {}, 'events', 42, true, []]) {
    assert.deepEqual(headerShotCounts(input), []);
  }
});

test('does not mutate input array or event objects', () => {
  const events = [
    { playerId: 'p2', type: 'Shot', bodyPart: 'Head', outcome: 'Goal' },
    { playerId: 'p1', type: 'Shot', bodyPart: 'Head', outcome: 'Saved' },
    { playerId: 'p2', type: 'Pass', bodyPart: 'Head', outcome: 'Complete' }
  ];
  const snapshot = structuredClone(events);

  const result = headerShotCounts(events);
  assert.deepEqual(events, snapshot);
  assert.equal(result.length, 2);
});
