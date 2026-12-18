const assert = require('node:assert/strict');
const test = require('node:test');
const SC = require('../src/lib/switch-counts.js');

test('counts per team correctly', () => {
  const events = [
    { type: { name: 'Pass' }, team: { name: 'Alpha' }, switch: true },
    { type: { name: 'Pass' }, team: { name: 'Alpha' }, switch: true },
    { type: { name: 'Pass' }, team: { name: 'Beta' }, switch: true }
  ];
  const res = SC.switchCounts(events);
  assert.deepEqual(res, [
    { team: 'Alpha', switches: 2 },
    { team: 'Beta', switches: 1 }
  ]);
});

test('non-switch passes are ignored', () => {
  const events = [
    { type: { name: 'Pass' }, team: { name: 'Alpha' }, switch: false },
    { type: { name: 'Pass' }, team: { name: 'Alpha' } },
    { type: { name: 'Pass' }, team: { name: 'Alpha' }, switch: 'true' }
  ];
  const res = SC.switchCounts(events);
  assert.deepEqual(res, []);
});

test('other event types are ignored', () => {
  const events = [
    { type: { name: 'Shot' }, team: { name: 'Alpha' }, switch: true },
    { type: { name: 'Pressure' }, team: { name: 'Alpha' }, switch: true },
    { type: { name: 'Carry' }, team: { name: 'Alpha' }, switch: true }
  ];
  const res = SC.switchCounts(events);
  assert.deepEqual(res, []);
});

test('missing team or empty team name is ignored', () => {
  const events = [
    { type: { name: 'Pass' }, switch: true },
    { type: { name: 'Pass' }, team: null, switch: true },
    { type: { name: 'Pass' }, team: { name: '' }, switch: true },
    { type: { name: 'Pass' }, team: { name: 123 }, switch: true }
  ];
  const res = SC.switchCounts(events);
  assert.deepEqual(res, []);
});

test('ordering: sorted by switches descending then team ascending', () => {
  const events = [
    { type: { name: 'Pass' }, team: { name: 'Gamma' }, switch: true },
    { type: { name: 'Pass' }, team: { name: 'Alpha' }, switch: true },
    { type: { name: 'Pass' }, team: { name: 'Alpha' }, switch: true },
    { type: { name: 'Pass' }, team: { name: 'Beta' }, switch: true },
    { type: { name: 'Pass' }, team: { name: 'Beta' }, switch: true }
  ];
  const res = SC.switchCounts(events);
  assert.deepEqual(res, [
    { team: 'Alpha', switches: 2 },
    { team: 'Beta', switches: 2 },
    { team: 'Gamma', switches: 1 }
  ]);
});

test('non-array input returns empty array', () => {
  for (const input of [undefined, null, {}, 'string', 123, true]) {
    assert.deepEqual(SC.switchCounts(input), []);
  }
});

test('inputs are not mutated', () => {
  const events = [
    { type: { name: 'Pass' }, team: { name: 'Alpha' }, switch: true }
  ];
  const clone = JSON.parse(JSON.stringify(events));
  SC.switchCounts(events);
  assert.deepEqual(events, clone);
});

test('malformed event structures do not throw and are handled safely', () => {
  const events = [
    null,
    'not an object',
    {},
    { type: null },
    { type: { name: null } },
    { type: { name: 'Pass' }, team: { name: 'Alpha' }, switch: true }
  ];
  const res = SC.switchCounts(events);
  assert.deepEqual(res, [
    { team: 'Alpha', switches: 1 }
  ]);
});
