const assert = require('node:assert/strict');
const test = require('node:test');
const { shotConversion } = require('../src/lib/shot-conversion.js');

test('1. goals over shots and conversion rate calculation', () => {
  const events = [
    { playerId: 1, type: 'Shot', outcome: 'Goal' },
    { playerId: 1, type: 'Shot', outcome: 'Off T' },
    { playerId: 1, type: 'Shot', outcome: 'Saved' },
    { playerId: 1, type: 'Shot', outcome: 'Goal' }
  ];
  const res = shotConversion(events);
  assert.equal(res.length, 1);
  assert.deepEqual(res[0], {
    playerId: 1,
    shots: 4,
    goals: 2,
    conversion: 0.5
  });
});

test('2. sorting by conversion descending', () => {
  const events = [
    { playerId: 1, type: 'Shot', outcome: 'Saved' }, // 0/2 = 0.0
    { playerId: 1, type: 'Shot', outcome: 'Saved' },
    { playerId: 2, type: 'Shot', outcome: 'Goal' }, // 1/1 = 1.0
    { playerId: 3, type: 'Shot', outcome: 'Goal' }, // 1/2 = 0.5
    { playerId: 3, type: 'Shot', outcome: 'Saved' }
  ];
  const res = shotConversion(events);
  assert.equal(res.length, 3);
  assert.equal(res[0].playerId, 2);
  assert.equal(res[1].playerId, 3);
  assert.equal(res[2].playerId, 1);
});

test('3. tie breaks: conversion then shots then playerId ascending', () => {
  const events = [
    // Player 10: 1 goal, 2 shots (conv 0.5, shots 2)
    { playerId: 10, type: 'Shot', outcome: 'Goal' },
    { playerId: 10, type: 'Shot', outcome: 'Saved' },
    // Player 5: 1 goal, 2 shots (conv 0.5, shots 2) -> should be before 10 because playerId 5 < 10
    { playerId: 5, type: 'Shot', outcome: 'Goal' },
    { playerId: 5, type: 'Shot', outcome: 'Saved' },
    // Player 20: 2 goals, 4 shots (conv 0.5, shots 4) -> should be before 5 and 10 because shots 4 > 2
    { playerId: 20, type: 'Shot', outcome: 'Goal' },
    { playerId: 20, type: 'Shot', outcome: 'Goal' },
    { playerId: 20, type: 'Shot', outcome: 'Saved' },
    { playerId: 20, type: 'Shot', outcome: 'Saved' }
  ];
  const res = shotConversion(events);
  assert.equal(res.length, 3);
  assert.deepEqual(
    res.map((r) => r.playerId),
    [20, 5, 10]
  );
});

test('4. opts.minShots drops players with fewer shots', () => {
  const events = [
    { playerId: 1, type: 'Shot', outcome: 'Goal' }, // 1 shot
    { playerId: 2, type: 'Shot', outcome: 'Goal' }, // 2 shots
    { playerId: 2, type: 'Shot', outcome: 'Saved' }
  ];
  const res = shotConversion(events, { minShots: 2 });
  assert.equal(res.length, 1);
  assert.equal(res[0].playerId, 2);
  assert.equal(res[0].shots, 2);
});

test('5. non-shot events are ignored', () => {
  const events = [
    { playerId: 1, type: 'Pass', outcome: 'Goal' },
    { playerId: 1, type: 'Pressure' },
    { playerId: 1, type: 'Shot', outcome: 'Goal' }
  ];
  const res = shotConversion(events);
  assert.equal(res.length, 1);
  assert.equal(res[0].shots, 1);
  assert.equal(res[0].goals, 1);
});

test('6. missing playerId ignored', () => {
  const events = [
    { type: 'Shot', outcome: 'Goal' },
    { playerId: null, type: 'Shot', outcome: 'Goal' },
    { playerId: undefined, type: 'Shot', outcome: 'Goal' },
    { playerId: '', type: 'Shot', outcome: 'Goal' },
    { player: { name: 'No ID' }, type: 'Shot', outcome: 'Goal' },
    { playerId: 7, type: 'Shot', outcome: 'Goal' }
  ];
  const res = shotConversion(events);
  assert.equal(res.length, 1);
  assert.equal(res[0].playerId, 7);
});

test('7. non-array input returns empty array', () => {
  for (const input of [null, undefined, {}, 'string', 123, true]) {
    assert.deepEqual(shotConversion(input), []);
  }
});

test('8. inputs not mutated', () => {
  const events = [
    { playerId: 1, type: { name: 'Shot' }, shot: { outcome: { name: 'Goal' } } },
    { playerId: 2, type: 'Shot', outcome: 'Saved' }
  ];
  const clone = JSON.parse(JSON.stringify(events));
  shotConversion(events, { minShots: 1 });
  assert.deepEqual(events, clone);
});
