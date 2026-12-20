const assert = require('node:assert/strict');
const test = require('node:test');
const { playerHeaderCounts } = require('../src/lib/player-header-counts.js');

test('counts headed shots per player', () => {
  const events = [
    { playerId: 'p1', type: 'Shot', bodyPart: 'Head' },
    { playerId: 'p2', type: 'Shot', bodyPart: 'Head' },
    { playerId: 'p1', type: 'Shot', bodyPart: 'Head' }
  ];
  assert.deepEqual(playerHeaderCounts(events), [
    { playerId: 'p1', headers: 2 },
    { playerId: 'p2', headers: 1 }
  ]);
});

test('non-shot events are ignored', () => {
  const events = [
    { playerId: 'p1', type: 'Pass', bodyPart: 'Head' },
    { playerId: 'p1', type: 'Pressure', bodyPart: 'Head' },
    { playerId: 'p1', type: 'Shot', bodyPart: 'Head' }
  ];
  assert.deepEqual(playerHeaderCounts(events), [
    { playerId: 'p1', headers: 1 }
  ]);
});

test('non-head shots are ignored', () => {
  const events = [
    { playerId: 'p1', type: 'Shot', bodyPart: 'Right Foot' },
    { playerId: 'p1', type: 'Shot', bodyPart: 'Left Foot' },
    { playerId: 'p1', type: 'Shot', bodyPart: 'Chest' },
    { playerId: 'p1', type: 'Shot', bodyPart: 'Head' }
  ];
  assert.deepEqual(playerHeaderCounts(events), [
    { playerId: 'p1', headers: 1 }
  ]);
});

test('missing or invalid playerId is ignored', () => {
  const events = [
    { type: 'Shot', bodyPart: 'Head' },
    { playerId: null, type: 'Shot', bodyPart: 'Head' },
    { playerId: undefined, type: 'Shot', bodyPart: 'Head' },
    { playerId: '', type: 'Shot', bodyPart: 'Head' },
    { playerId: NaN, type: 'Shot', bodyPart: 'Head' },
    { playerId: 'p1', type: 'Shot', bodyPart: 'Head' }
  ];
  assert.deepEqual(playerHeaderCounts(events), [
    { playerId: 'p1', headers: 1 }
  ]);
});

test('sorting order: headers descending then playerId ascending', () => {
  const events = [
    { playerId: 'p10', type: 'Shot', bodyPart: 'Head' },
    { playerId: 'p2', type: 'Shot', bodyPart: 'Head' },
    { playerId: 'p2', type: 'Shot', bodyPart: 'Head' },
    { playerId: 'p1', type: 'Shot', bodyPart: 'Head' },
    { playerId: 'p1', type: 'Shot', bodyPart: 'Head' },
    { playerId: 'p1', type: 'Shot', bodyPart: 'Head' },
    { playerId: 10, type: 'Shot', bodyPart: 'Head' },
    { playerId: 2, type: 'Shot', bodyPart: 'Head' },
    { playerId: 2, type: 'Shot', bodyPart: 'Head' }
  ];
  assert.deepEqual(playerHeaderCounts(events), [
    { playerId: 'p1', headers: 3 },
    { playerId: 2, headers: 2 },
    { playerId: 'p2', headers: 2 },
    { playerId: 10, headers: 1 },
    { playerId: 'p10', headers: 1 }
  ]);
});

test('empty input returns empty array', () => {
  assert.deepEqual(playerHeaderCounts([]), []);
});

test('non-array input returns empty array', () => {
  for (const input of [undefined, null, {}, 'events', 123, true]) {
    assert.deepEqual(playerHeaderCounts(input), []);
  }
});

test('inputs are not mutated', () => {
  const events = [
    Object.freeze({ playerId: 'p1', type: 'Shot', bodyPart: 'Head' }),
    Object.freeze({ playerId: 'p2', type: 'Shot', bodyPart: 'Head' })
  ];
  Object.freeze(events);
  const snapshot = JSON.parse(JSON.stringify(events));

  const result = playerHeaderCounts(events);
  assert.deepEqual(result, [
    { playerId: 'p1', headers: 1 },
    { playerId: 'p2', headers: 1 }
  ]);
  assert.deepEqual(events, snapshot);
});
