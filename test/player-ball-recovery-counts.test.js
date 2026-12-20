const assert = require('node:assert/strict');
const test = require('node:test');
const { playerBallRecoveryCounts } = require('../src/lib/player-ball-recovery-counts.js');

test('ball recoveries per player', () => {
  const events = [
    { playerId: 10, type: 'Ball Recovery' },
    { playerId: 7, type: 'Ball Recovery' },
    { playerId: 10, type: 'Ball Recovery' },
    { playerId: 10, type: 'Ball Recovery' }
  ];
  assert.deepEqual(playerBallRecoveryCounts(events), [
    { playerId: 10, recoveries: 3 },
    { playerId: 7, recoveries: 1 }
  ]);
});

test('non-recovery events are ignored', () => {
  const events = [
    { playerId: 10, type: 'Ball Recovery' },
    { playerId: 10, type: 'Pass' },
    { playerId: 10, type: 'Shot' },
    { playerId: 7, type: 'Pressure' }
  ];
  assert.deepEqual(playerBallRecoveryCounts(events), [
    { playerId: 10, recoveries: 1 }
  ]);
});

test('missing or invalid playerId is ignored', () => {
  const events = [
    { type: 'Ball Recovery' },
    { playerId: null, type: 'Ball Recovery' },
    { playerId: undefined, type: 'Ball Recovery' },
    { playerId: '', type: 'Ball Recovery' },
    { playerId: 10, type: 'Ball Recovery' }
  ];
  assert.deepEqual(playerBallRecoveryCounts(events), [
    { playerId: 10, recoveries: 1 }
  ]);
});

test('ordering by recoveries descending and ties by playerId ascending', () => {
  const events = [
    { playerId: 'player-c', type: 'Ball Recovery' },
    { playerId: 'player-a', type: 'Ball Recovery' },
    { playerId: 'player-b', type: 'Ball Recovery' },
    { playerId: 'player-a', type: 'Ball Recovery' },
    { playerId: 'player-c', type: 'Ball Recovery' }
  ];
  assert.deepEqual(playerBallRecoveryCounts(events), [
    { playerId: 'player-a', recoveries: 2 },
    { playerId: 'player-c', recoveries: 2 },
    { playerId: 'player-b', recoveries: 1 }
  ]);
});

test('single player', () => {
  const events = [
    { playerId: 42, type: 'Ball Recovery' },
    { playerId: 42, type: 'Ball Recovery' }
  ];
  assert.deepEqual(playerBallRecoveryCounts(events), [
    { playerId: 42, recoveries: 2 }
  ]);
});

test('empty input returns empty array', () => {
  assert.deepEqual(playerBallRecoveryCounts([]), []);
});

test('non-array input returns empty array', () => {
  for (const input of [undefined, null, {}, 'events', 123, true]) {
    assert.deepEqual(playerBallRecoveryCounts(input), []);
  }
});

test('inputs are not mutated', () => {
  const events = [
    Object.freeze({ playerId: 10, type: 'Ball Recovery' }),
    Object.freeze({ playerId: 7, type: 'Ball Recovery' })
  ];
  Object.freeze(events);
  const snapshot = JSON.parse(JSON.stringify(events));

  const result = playerBallRecoveryCounts(events);
  assert.deepEqual(result, [
    { playerId: 7, recoveries: 1 },
    { playerId: 10, recoveries: 1 }
  ]);
  assert.deepEqual(events, snapshot);
});
