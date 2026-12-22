const assert = require('node:assert/strict');
const test = require('node:test');
const { shotBodyPartCounts } = require('../src/lib/shot-body-part-counts.js');

test('counts right foot and left foot shots per player', () => {
  const events = [
    { playerId: 'p1', type: 'Shot', bodyPart: 'Right Foot' },
    { playerId: 'p1', type: 'Shot', bodyPart: 'Right Foot' },
    { playerId: 'p1', type: 'Shot', bodyPart: 'Left Foot' },
    { playerId: 'p2', type: 'Shot', bodyPart: 'Left Foot' }
  ];

  assert.deepEqual(shotBodyPartCounts(events), [
    { playerId: 'p1', rightFoot: 2, leftFoot: 1, head: 0, other: 0, total: 3 },
    { playerId: 'p2', rightFoot: 0, leftFoot: 1, head: 0, other: 0, total: 1 }
  ]);
});

test('counts head shots and maps unknown or missing bodyPart to other', () => {
  const events = [
    { playerId: 'p1', type: 'Shot', bodyPart: 'Head' },
    { playerId: 'p1', type: 'Shot', bodyPart: 'Head' },
    { playerId: 'p1', type: 'Shot', bodyPart: 'Chest' },
    { playerId: 'p1', type: 'Shot', bodyPart: 'Other' },
    { playerId: 'p1', type: 'Shot', bodyPart: null },
    { playerId: 'p1', type: 'Shot' }
  ];

  assert.deepEqual(shotBodyPartCounts(events), [
    { playerId: 'p1', rightFoot: 0, leftFoot: 0, head: 2, other: 4, total: 6 }
  ]);
});

test('total equals the sum of rightFoot, leftFoot, head, and other', () => {
  const events = [
    { playerId: 10, type: 'Shot', bodyPart: 'Right Foot' },
    { playerId: 10, type: 'Shot', bodyPart: 'Left Foot' },
    { playerId: 10, type: 'Shot', bodyPart: 'Head' },
    { playerId: 10, type: 'Shot', bodyPart: 'Backheel' },
    { playerId: 10, type: 'Shot', bodyPart: 'Right Foot' }
  ];

  const [row] = shotBodyPartCounts(events);
  assert.equal(row.total, 5);
  assert.equal(row.total, row.rightFoot + row.leftFoot + row.head + row.other);
});

test('ignores non-Shot events', () => {
  const events = [
    { playerId: 'p1', type: 'Pass', bodyPart: 'Right Foot' },
    { playerId: 'p1', type: 'Pressure', bodyPart: 'Left Foot' },
    { playerId: 'p1', type: 'shot', bodyPart: 'Head' },
    { playerId: 'p1', type: 'Shot', bodyPart: 'Head' },
    { playerId: 'p2', type: 'Carry', bodyPart: 'Right Foot' }
  ];

  assert.deepEqual(shotBodyPartCounts(events), [
    { playerId: 'p1', rightFoot: 0, leftFoot: 0, head: 1, other: 0, total: 1 }
  ]);
});

test('ignores Shot events with missing or invalid playerId and malformed entries', () => {
  const events = [
    null,
    undefined,
    'Shot',
    42,
    { type: 'Shot', bodyPart: 'Right Foot' },
    { playerId: null, type: 'Shot', bodyPart: 'Left Foot' },
    { playerId: undefined, type: 'Shot', bodyPart: 'Head' },
    { playerId: '', type: 'Shot', bodyPart: 'Right Foot' },
    { playerId: Number.NaN, type: 'Shot', bodyPart: 'Right Foot' },
    { playerId: 0, type: 'Shot', bodyPart: 'Right Foot' }
  ];

  assert.deepEqual(shotBodyPartCounts(events), [
    { playerId: 0, rightFoot: 1, leftFoot: 0, head: 0, other: 0, total: 1 }
  ]);
});

test('orders results by total descending then playerId ascending on ties', () => {
  const stringEvents = [
    { playerId: 'p3', type: 'Shot', bodyPart: 'Right Foot' },
    { playerId: 'p1', type: 'Shot', bodyPart: 'Left Foot' },
    { playerId: 'p2', type: 'Shot', bodyPart: 'Right Foot' },
    { playerId: 'p2', type: 'Shot', bodyPart: 'Head' },
    { playerId: 'p3', type: 'Shot', bodyPart: 'Left Foot' },
    { playerId: 'p4', type: 'Shot', bodyPart: 'Right Foot' },
    { playerId: 'p4', type: 'Shot', bodyPart: 'Right Foot' },
    { playerId: 'p4', type: 'Shot', bodyPart: 'Right Foot' }
  ];

  assert.deepEqual(
    shotBodyPartCounts(stringEvents).map((r) => [r.playerId, r.total]),
    [
      ['p4', 3],
      ['p2', 2],
      ['p3', 2],
      ['p1', 1]
    ]
  );

  const numericEvents = [
    { playerId: 10, type: 'Shot', bodyPart: 'Right Foot' },
    { playerId: 2, type: 'Shot', bodyPart: 'Left Foot' },
    { playerId: 5, type: 'Shot', bodyPart: 'Head' }
  ];

  assert.deepEqual(
    shotBodyPartCounts(numericEvents).map((r) => r.playerId),
    [2, 5, 10]
  );
});

test('returns empty array for non-array input and empty array', () => {
  for (const input of [undefined, null, {}, 'events', 123, true, []]) {
    assert.deepEqual(shotBodyPartCounts(input), []);
  }
});

test('does not mutate the input array or event objects', () => {
  const events = [
    { playerId: 'p2', type: 'Shot', bodyPart: 'Left Foot' },
    { playerId: 'p1', type: 'Shot', bodyPart: 'Right Foot' },
    { playerId: 'p1', type: 'Pass', bodyPart: 'Head' }
  ];
  const snapshot = structuredClone(events);

  const result = shotBodyPartCounts(events);
  assert.deepEqual(events, snapshot);
  assert.equal(result.length, 2);
});
