const assert = require('node:assert/strict');
const test = require('node:test');
const { dribbleSuccess } = require('../src/lib/dribble-success');

test('basic success rate', t => {
  const events = [
    { playerId: 1, type: 'Dribble', outcome: 'Complete' },
    { playerId: 1, type: 'Dribble', outcome: 'Incomplete' },
    { playerId: 2, type: 'Dribble', outcome: 'Complete' },
    { playerId: 2, type: 'Dribble', outcome: 'Complete' },
  ];
  const res = dribbleSuccess(events);
  assert.deepStrictEqual(res, [
    { playerId: 2, dribbles: 2, completed: 2, successRate: 1 },
    { playerId: 1, dribbles: 2, completed: 1, successRate: 0.5 },
  ]);
});

test('rounding to three decimals', t => {
  const events = [
    { playerId: 1, type: 'Dribble', outcome: 'Complete' },
    { playerId: 1, type: 'Dribble', outcome: 'Incomplete' },
    { playerId: 1, type: 'Dribble', outcome: 'Incomplete' },
  ];
  const res = dribbleSuccess(events);
  assert.deepStrictEqual(res[0].successRate, 0.333);
});

test('ordering tie break by dribbles then playerId', t => {
  const events = [
    { playerId: 1, type: 'Dribble', outcome: 'Complete' },
    { playerId: 1, type: 'Dribble', outcome: 'Incomplete' },
    { playerId: 2, type: 'Dribble', outcome: 'Complete' },
    { playerId: 2, type: 'Dribble', outcome: 'Incomplete' },
    { playerId: 2, type: 'Dribble', outcome: 'Incomplete' },
    { playerId: 3, type: 'Dribble', outcome: 'Complete' },
    { playerId: 3, type: 'Dribble', outcome: 'Incomplete' },
  ];
  // player 1: 0.5 (1/2), dribbles 2
  // player 2: 0.333 (1/3), dribbles 3
  // player 3: 0.5 (1/2), dribbles 2, same rate/dribbles as player 1 but higher id
  const res = dribbleSuccess(events);
  assert.deepStrictEqual(res.map(r => r.playerId), [1, 3, 2]);
});

test('minDribbles option filters', t => {
  const events = [
    { playerId: 1, type: 'Dribble', outcome: 'Complete' },
    { playerId: 1, type: 'Dribble', outcome: 'Incomplete' },
    { playerId: 2, type: 'Dribble', outcome: 'Complete' },
  ];
  const res = dribbleSuccess(events, { minDribbles: 2 });
  assert.deepStrictEqual(res, [
    { playerId: 1, dribbles: 2, completed: 1, successRate: 0.5 },
  ]);
});

test('non-dribble events ignored', t => {
  const events = [
    { playerId: 1, type: 'Pass', outcome: 'Complete' },
    { playerId: 2, type: 'Shot', outcome: 'Goal' },
  ];
  const res = dribbleSuccess(events);
  assert.deepStrictEqual(res, []);
});

test('non-array input returns empty array', t => {
  assert.deepStrictEqual(dribbleSuccess(null), []);
  assert.deepStrictEqual(dribbleSuccess(undefined), []);
  assert.deepStrictEqual(dribbleSuccess({}), []);
});

test('events missing playerId are ignored', t => {
  const events = [
    { type: 'Dribble', outcome: 'Complete' },
    { playerId: 2, type: 'Dribble', outcome: 'Complete' },
  ];
  const res = dribbleSuccess(events);
  assert.deepStrictEqual(res, [
    { playerId: 2, dribbles: 1, completed: 1, successRate: 1 },
  ]);
});

test('input not mutated', t => {
  const events = [
    { playerId: 1, type: 'Dribble', outcome: 'Complete' },
  ];
  const copy = JSON.parse(JSON.stringify(events));
  dribbleSuccess(events);
  assert.deepStrictEqual(events, copy);
});
