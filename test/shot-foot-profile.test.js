const assert = require('node:assert/strict');
const test = require('node:test');
const { shotFootProfile } = require('../src/lib/shot-foot-profile.js');

test('left and right foot counts per player', () => {
  const events = [
    { playerId: 'p1', type: 'Shot', bodyPart: 'Left Foot' },
    { playerId: 'p1', type: 'Shot', bodyPart: 'Right Foot' },
    { playerId: 'p1', type: 'Shot', bodyPart: 'Right Foot' },
    { playerId: 'p2', type: 'Shot', bodyPart: 'Left Foot' }
  ];

  assert.deepEqual(shotFootProfile(events), [
    { playerId: 'p1', leftFoot: 1, rightFoot: 2, total: 3 },
    { playerId: 'p2', leftFoot: 1, rightFoot: 0, total: 1 }
  ]);
});

test('header and other body parts ignored', () => {
  const events = [
    { playerId: 'p1', type: 'Shot', bodyPart: 'Head' },
    { playerId: 'p1', type: 'Shot', bodyPart: 'Chest' },
    { playerId: 'p1', type: 'Shot', bodyPart: 'Other' },
    { playerId: 'p2', type: 'Shot', bodyPart: 'Left Foot' }
  ];

  assert.deepEqual(shotFootProfile(events), [
    { playerId: 'p2', leftFoot: 1, rightFoot: 0, total: 1 }
  ]);
});

test('non-shot events ignored', () => {
  const events = [
    { playerId: 'p1', type: 'Pass', bodyPart: 'Right Foot' },
    { playerId: 'p1', type: 'Dribble', bodyPart: 'Left Foot' },
    { playerId: 'p2', type: 'Shot', bodyPart: 'Right Foot' }
  ];

  assert.deepEqual(shotFootProfile(events), [
    { playerId: 'p2', leftFoot: 0, rightFoot: 1, total: 1 }
  ]);
});

test('missing playerId ignored', () => {
  const events = [
    { type: 'Shot', bodyPart: 'Right Foot' },
    { playerId: undefined, type: 'Shot', bodyPart: 'Right Foot' },
    { playerId: null, type: 'Shot', bodyPart: 'Left Foot' },
    { playerId: '', type: 'Shot', bodyPart: 'Right Foot' },
    { playerId: Number.NaN, type: 'Shot', bodyPart: 'Right Foot' },
    { playerId: 'p1', type: 'Shot', bodyPart: 'Right Foot' }
  ];

  assert.deepEqual(shotFootProfile(events), [
    { playerId: 'p1', leftFoot: 0, rightFoot: 1, total: 1 }
  ]);
});

test('total sum equals leftFoot plus rightFoot', () => {
  const events = [
    { playerId: 'p1', type: 'Shot', bodyPart: 'Left Foot' },
    { playerId: 'p1', type: 'Shot', bodyPart: 'Left Foot' },
    { playerId: 'p1', type: 'Shot', bodyPart: 'Right Foot' }
  ];

  const result = shotFootProfile(events);
  assert.equal(result.length, 1);
  assert.equal(result[0].total, result[0].leftFoot + result[0].rightFoot);
  assert.equal(result[0].total, 3);
});

test('ordering by total descending then playerId ascending', () => {
  const events = [
    { playerId: 'charlie', type: 'Shot', bodyPart: 'Left Foot' },
    { playerId: 'alpha', type: 'Shot', bodyPart: 'Right Foot' },
    { playerId: 'alpha', type: 'Shot', bodyPart: 'Left Foot' },
    { playerId: 'bravo', type: 'Shot', bodyPart: 'Right Foot' },
    { playerId: 'bravo', type: 'Shot', bodyPart: 'Left Foot' }
  ];

  assert.deepEqual(shotFootProfile(events), [
    { playerId: 'alpha', leftFoot: 1, rightFoot: 1, total: 2 },
    { playerId: 'bravo', leftFoot: 1, rightFoot: 1, total: 2 },
    { playerId: 'charlie', leftFoot: 1, rightFoot: 0, total: 1 }
  ]);

  const numericEvents = [
    { playerId: 10, type: 'Shot', bodyPart: 'Right Foot' },
    { playerId: 2, type: 'Shot', bodyPart: 'Left Foot' }
  ];

  assert.deepEqual(shotFootProfile(numericEvents), [
    { playerId: 2, leftFoot: 1, rightFoot: 0, total: 1 },
    { playerId: 10, leftFoot: 0, rightFoot: 1, total: 1 }
  ]);
});

test('non-array input returns empty array', () => {
  for (const input of [undefined, null, {}, 'events', 42, true]) {
    assert.deepEqual(shotFootProfile(input), []);
  }
});

test('inputs are not mutated', () => {
  const events = Object.freeze([
    Object.freeze({ playerId: 'p1', type: 'Shot', bodyPart: 'Left Foot' }),
    Object.freeze({ playerId: 'p1', type: 'Shot', bodyPart: 'Right Foot' })
  ]);

  const copy = JSON.stringify(events);
  const result = shotFootProfile(events);
  assert.equal(JSON.stringify(events), copy);
  assert.ok(Array.isArray(result));
});
