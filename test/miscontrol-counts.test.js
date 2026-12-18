const test = require('node:test');
const assert = require('node:assert/strict');
const { miscontrolCounts } = require('../src/lib/miscontrol-counts.js');

test('counts miscontrols per player', () => {
  const events = [
    { playerId: 10, type: { name: 'Miscontrol' } },
    { playerId: 10, type: { name: 'Miscontrol' } },
    { playerId: 20, type: { name: 'Miscontrol' } }
  ];
  const res = miscontrolCounts(events);
  assert.deepEqual(res, [
    { playerId: 10, miscontrols: 2 },
    { playerId: 20, miscontrols: 1 }
  ]);
});

test('other types ignored', () => {
  const events = [
    { playerId: 10, type: { name: 'Shot' } },
    { playerId: 10, type: { name: 'Pass' } },
    { playerId: 10, type: { name: 'Miscontrol' } }
  ];
  const res = miscontrolCounts(events);
  assert.deepEqual(res, [
    { playerId: 10, miscontrols: 1 }
  ]);
});

test('missing playerId ignored', () => {
  const events = [
    { type: { name: 'Miscontrol' } },
    { playerId: null, type: { name: 'Miscontrol' } },
    { playerId: undefined, type: { name: 'Miscontrol' } },
    { playerId: 15, type: { name: 'Miscontrol' } }
  ];
  const res = miscontrolCounts(events);
  assert.deepEqual(res, [
    { playerId: 15, miscontrols: 1 }
  ]);
});

test('ordering: descending by miscontrols', () => {
  const events = [
    { playerId: 1, type: { name: 'Miscontrol' } },
    { playerId: 2, type: { name: 'Miscontrol' } },
    { playerId: 2, type: { name: 'Miscontrol' } }
  ];
  const res = miscontrolCounts(events);
  assert.deepEqual(res, [
    { playerId: 2, miscontrols: 2 },
    { playerId: 1, miscontrols: 1 }
  ]);
});

test('tie by playerId: ascending order', () => {
  const events = [
    { playerId: 30, type: { name: 'Miscontrol' } },
    { playerId: 10, type: { name: 'Miscontrol' } },
    { playerId: 20, type: { name: 'Miscontrol' } }
  ];
  const res = miscontrolCounts(events);
  assert.deepEqual(res, [
    { playerId: 10, miscontrols: 1 },
    { playerId: 20, miscontrols: 1 },
    { playerId: 30, miscontrols: 1 }
  ]);
});

test('empty input returns []', () => {
  const res = miscontrolCounts([]);
  assert.deepEqual(res, []);
});

test('non-array input returns []', () => {
  assert.deepEqual(miscontrolCounts(null), []);
  assert.deepEqual(miscontrolCounts(undefined), []);
  assert.deepEqual(miscontrolCounts({}), []);
  assert.deepEqual(miscontrolCounts('string'), []);
});

test('inputs not mutated', () => {
  const events = [
    { playerId: 10, type: { name: 'Miscontrol' } },
    { playerId: 20, type: { name: 'Pass' } }
  ];
  const clone = JSON.parse(JSON.stringify(events));
  miscontrolCounts(events);
  assert.deepEqual(events, clone);
});
