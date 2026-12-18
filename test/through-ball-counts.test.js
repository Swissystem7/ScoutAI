const assert = require('node:assert/strict');
const test = require('node:test');
const { throughBallCounts } = require('../src/lib/through-ball-counts.js');

test('counts through balls per player', () => {
  const events = [
    { playerId: 'p1', type: 'Pass', throughBall: true, outcome: null },
    { playerId: 'p1', type: 'Pass', throughBall: true, outcome: 'Incomplete' },
    { playerId: 'p2', type: 'Pass', throughBall: true, outcome: undefined }
  ];
  assert.deepEqual(throughBallCounts(events), [
    { playerId: 'p1', throughBalls: 2, completed: 1 },
    { playerId: 'p2', throughBalls: 1, completed: 1 }
  ]);
});

test('marks through balls completed when outcome is undefined, null, or omitted', () => {
  const events = [
    { playerId: 5, type: 'Pass', throughBall: true },
    { playerId: 5, type: 'Pass', throughBall: true, outcome: null },
    { playerId: 5, type: 'Pass', throughBall: true, outcome: undefined }
  ];
  assert.deepEqual(throughBallCounts(events), [{ playerId: 5, throughBalls: 3, completed: 3 }]);
});

test('marks through balls incomplete when outcome is present', () => {
  const events = [
    { playerId: 7, type: 'Pass', throughBall: true, outcome: 'Incomplete' },
    { playerId: 7, type: 'Pass', throughBall: true, outcome: 'Out' },
    { playerId: 7, type: 'Pass', throughBall: true, outcome: 'Pass Offside' }
  ];
  assert.deepEqual(throughBallCounts(events), [{ playerId: 7, throughBalls: 3, completed: 0 }]);
});

test('ignores non-through passes and non-pass events', () => {
  const events = [
    { playerId: 10, type: 'Pass', throughBall: false, outcome: null },
    { playerId: 10, type: 'Pass', outcome: null },
    { playerId: 10, type: 'Pass', throughBall: 'yes', outcome: null },
    { playerId: 10, type: 'Shot', throughBall: true, outcome: null },
    { playerId: 10, type: 'Pass', throughBall: true, outcome: null }
  ];
  assert.deepEqual(throughBallCounts(events), [{ playerId: 10, throughBalls: 1, completed: 1 }]);
});

test('ignores events with missing playerId and skips malformed entries', () => {
  const events = [
    null,
    undefined,
    'not-an-event',
    { type: 'Pass', throughBall: true, outcome: null },
    { playerId: undefined, type: 'Pass', throughBall: true, outcome: null },
    { playerId: null, type: 'Pass', throughBall: true, outcome: null },
    { playerId: '', type: 'Pass', throughBall: true, outcome: null },
    { playerId: 0, type: 'Pass', throughBall: true, outcome: null },
    { playerId: 12, type: 'Pass', throughBall: true, outcome: null }
  ];
  assert.deepEqual(throughBallCounts(events), [
    { playerId: 0, throughBalls: 1, completed: 1 },
    { playerId: 12, throughBalls: 1, completed: 1 }
  ]);
});

test('orders by throughBalls descending then playerId ascending on ties', () => {
  const numericEvents = [
    { playerId: 30, type: 'Pass', throughBall: true, outcome: null },
    { playerId: 10, type: 'Pass', throughBall: true, outcome: null },
    { playerId: 2, type: 'Pass', throughBall: true, outcome: null },
    { playerId: 2, type: 'Pass', throughBall: true, outcome: 'Incomplete' },
    { playerId: 10, type: 'Pass', throughBall: true, outcome: null }
  ];
  assert.deepEqual(throughBallCounts(numericEvents), [
    { playerId: 2, throughBalls: 2, completed: 1 },
    { playerId: 10, throughBalls: 2, completed: 2 },
    { playerId: 30, throughBalls: 1, completed: 1 }
  ]);

  const stringEvents = [
    { playerId: 'charlie', type: 'Pass', throughBall: true, outcome: null },
    { playerId: 'alice', type: 'Pass', throughBall: true, outcome: null },
    { playerId: 'bob', type: 'Pass', throughBall: true, outcome: null },
    { playerId: 'bob', type: 'Pass', throughBall: true, outcome: null }
  ];
  assert.deepEqual(throughBallCounts(stringEvents), [
    { playerId: 'bob', throughBalls: 2, completed: 2 },
    { playerId: 'alice', throughBalls: 1, completed: 1 },
    { playerId: 'charlie', throughBalls: 1, completed: 1 }
  ]);
});

test('returns empty array for non-array input', () => {
  for (const input of [undefined, null, {}, 'events', 42, true]) {
    assert.deepEqual(throughBallCounts(input), []);
  }
});

test('does not mutate input array or event objects', () => {
  const events = [
    { playerId: 10, type: 'Pass', throughBall: true, outcome: 'Incomplete' },
    { playerId: 20, type: 'Pass', throughBall: false, outcome: null },
    { playerId: 10, type: 'Pass', throughBall: true, outcome: null }
  ];
  const snapshot = structuredClone(events);
  throughBallCounts(events);
  assert.deepEqual(events, snapshot);
});
