const assert = require('node:assert/strict');
const test = require('node:test');
const { keyPasses } = require('../src/lib/key-passes.js');

test('key pass count: counts shotAssist === true as key passes', () => {
  const events = [
    { playerId: 1, type: 'Pass', shotAssist: true, goalAssist: false },
    { playerId: 1, type: 'Pass', shotAssist: true, goalAssist: false },
    { playerId: 1, type: 'Pass', shotAssist: false, goalAssist: false }
  ];
  const result = keyPasses(events);
  assert.equal(result.length, 1);
  assert.equal(result[0].keyPasses, 2);
  assert.equal(result[0].passes, 3);
});

test('assist count: counts goalAssist === true as assists', () => {
  const events = [
    { playerId: 2, type: 'Pass', shotAssist: false, goalAssist: true },
    { playerId: 2, type: 'Pass', shotAssist: true, goalAssist: true }
  ];
  const result = keyPasses(events);
  assert.equal(result.length, 1);
  assert.equal(result[0].assists, 2);
  assert.equal(result[0].keyPasses, 1);
  assert.equal(result[0].passes, 2);
});

test('pass totals: counts total passes per player with at least one pass', () => {
  const events = [
    { playerId: 3, type: 'Pass', shotAssist: false, goalAssist: false },
    { playerId: 3, type: 'Pass', shotAssist: false, goalAssist: false },
    { playerId: 4, type: 'Shot' }
  ];
  const result = keyPasses(events);
  assert.equal(result.length, 1);
  assert.equal(result[0].playerId, 3);
  assert.equal(result[0].passes, 2);
});

test('ordering: sorts by keyPasses descending, then assists descending, then playerId ascending', () => {
  const events = [
    { playerId: 'b', type: 'Pass', shotAssist: 1, goalAssist: 0 }, // non-boolean shotAssist ignored
    { playerId: 'c', type: 'Pass', shotAssist: true, goalAssist: false },
    { playerId: 'a', type: 'Pass', shotAssist: true, goalAssist: true },
    { playerId: 'd', type: 'Pass', shotAssist: true, goalAssist: true }
  ];
  const result = keyPasses(events);
  // a: kp=1, ast=1, id='a'
  // d: kp=1, ast=1, id='d'
  // c: kp=1, ast=0, id='c'
  // b: kp=0, ast=0, id='b' (passes = 1 since type is Pass)
  assert.deepEqual(
    result.map((r) => r.playerId),
    ['a', 'd', 'c', 'b']
  );
});

test('tie breaks: handles tie breaks correctly with numeric and string playerIds', () => {
  const events = [
    { playerId: 10, type: 'Pass', shotAssist: true, goalAssist: false },
    { playerId: 5, type: 'Pass', shotAssist: true, goalAssist: false },
    { playerId: 20, type: 'Pass', shotAssist: true, goalAssist: false }
  ];
  const result = keyPasses(events);
  assert.deepEqual(
    result.map((r) => r.playerId),
    [5, 10, 20]
  );
});

test('non-pass ignored: ignores non-Pass events and non-boolean assists', () => {
  const events = [
    { playerId: 1, type: 'Shot', shotAssist: true, goalAssist: true },
    { playerId: 1, type: 'Pass', shotAssist: 'true', goalAssist: 1 },
    { playerId: 1, type: 'Pass', shotAssist: null, goalAssist: undefined }
  ];
  const result = keyPasses(events);
  assert.equal(result.length, 1);
  assert.equal(result[0].passes, 2);
  assert.equal(result[0].keyPasses, 0);
  assert.equal(result[0].assists, 0);
});

test('non-array input: returns empty array for non-array input', () => {
  for (const input of [undefined, null, {}, 'string', 123]) {
    assert.deepEqual(keyPasses(input), []);
  }
});

test('inputs not mutated: does not mutate input events array or objects', () => {
  const events = [
    { playerId: 1, type: 'Pass', shotAssist: true, goalAssist: false }
  ];
  const copy = JSON.parse(JSON.stringify(events));
  keyPasses(events);
  assert.deepEqual(events, copy);
});
