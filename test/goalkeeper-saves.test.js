const assert = require('node:assert/strict');
const test = require('node:test');
const { goalkeeperSaves } = require('../src/lib/goalkeeper-saves.js');

test('save outcomes counted: Saved, Saved Twice, Shot Saved are recognised as saves', () => {
  const events = [
    { playerId: 1, type: 'Goal Keeper', outcome: 'Saved' },
    { playerId: 1, type: 'Goal Keeper', outcome: 'Saved Twice' },
    { playerId: 1, type: 'Goal Keeper', outcome: 'Shot Saved' }
  ];
  const res = goalkeeperSaves(events);
  assert.equal(res.length, 1);
  assert.equal(res[0].playerId, 1);
  assert.equal(res[0].actions, 3);
  assert.equal(res[0].saves, 3);
  assert.equal(res[0].saveRate, 1);
});

test('non-save actions counted in actions: outcomes other than saves count towards actions but not saves', () => {
  const events = [
    { playerId: 1, type: 'Goal Keeper', outcome: 'Saved' },
    { playerId: 1, type: 'Goal Keeper', outcome: 'Claim' },
    { playerId: 1, type: 'Goal Keeper', outcome: 'Conceded' },
    { playerId: 1, type: 'Goal Keeper' } // no outcome
  ];
  const res = goalkeeperSaves(events);
  assert.equal(res.length, 1);
  assert.equal(res[0].actions, 4);
  assert.equal(res[0].saves, 1);
  assert.equal(res[0].saveRate, 0.25);
});

test('save rate rounding: saveRate is rounded to 3 decimal places', () => {
  const events = [
    { playerId: 1, type: 'Goal Keeper', outcome: 'Saved' },
    { playerId: 1, type: 'Goal Keeper', outcome: 'Conceded' },
    { playerId: 1, type: 'Goal Keeper', outcome: 'Conceded' }
  ];
  const res = goalkeeperSaves(events);
  assert.equal(res[0].saves, 1);
  assert.equal(res[0].actions, 3);
  // 1/3 = 0.333333... -> rounded to 3 decimals: 0.333
  assert.equal(res[0].saveRate, 0.333);
});

test('ordering: results are sorted by saves descending', () => {
  const events = [
    { playerId: 10, type: 'Goal Keeper', outcome: 'Saved' },
    { playerId: 20, type: 'Goal Keeper', outcome: 'Saved' },
    { playerId: 20, type: 'Goal Keeper', outcome: 'Saved' },
    { playerId: 30, type: 'Goal Keeper', outcome: 'Conceded' }
  ];
  const res = goalkeeperSaves(events);
  assert.deepEqual(
    res.map((r) => [r.playerId, r.saves]),
    [
      [20, 2],
      [10, 1],
      [30, 0]
    ]
  );
});

test('tie by playerId: ties in saves are broken by playerId ascending', () => {
  const events = [
    { playerId: 50, type: 'Goal Keeper', outcome: 'Saved' },
    { playerId: 10, type: 'Goal Keeper', outcome: 'Saved' },
    { playerId: 30, type: 'Goal Keeper', outcome: 'Saved' }
  ];
  const res = goalkeeperSaves(events);
  assert.deepEqual(
    res.map((r) => [r.playerId, r.saves]),
    [
      [10, 1],
      [30, 1],
      [50, 1]
    ]
  );
});

test('other types ignored: non-Goal Keeper types and events without playerId are ignored', () => {
  const events = [
    { playerId: 1, type: 'Shot', outcome: 'Saved' },
    { type: 'Goal Keeper', outcome: 'Saved' }, // missing playerId
    { playerId: 2, type: { name: 'Goal Keeper' }, outcome: 'Saved' }
  ];
  const res = goalkeeperSaves(events);
  assert.equal(res.length, 1);
  assert.equal(res[0].playerId, 2);
  assert.equal(res[0].saves, 1);
});

test('non-array input: non-array input returns empty array', () => {
  for (const input of [null, undefined, 123, 'string', {}, true]) {
    assert.deepEqual(goalkeeperSaves(input), []);
  }
});

test('inputs not mutated: input array and objects are not modified', () => {
  const events = [
    { playerId: 1, type: 'Goal Keeper', outcome: 'Saved' },
    { playerId: 2, type: 'Goal Keeper', outcome: 'Conceded' }
  ];
  const clone = JSON.parse(JSON.stringify(events));
  goalkeeperSaves(events);
  assert.deepEqual(events, clone);
});
