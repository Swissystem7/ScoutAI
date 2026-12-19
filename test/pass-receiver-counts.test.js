const assert = require('node:assert/strict');
const test = require('node:test');
const { passReceiverCounts } = require('../src/lib/pass-receiver-counts.js');

test('counts completed passes per recipient for undefined and null outcomes', () => {
  const events = [
    { type: 'Pass', recipientId: 'p1' },
    { type: 'Pass', recipientId: 'p2', outcome: null },
    { type: 'Pass', recipientId: 'p1', outcome: undefined },
    { type: 'Pass', recipientId: 'p1', outcome: null }
  ];

  assert.deepEqual(passReceiverCounts(events), [
    { recipientId: 'p1', received: 3 },
    { recipientId: 'p2', received: 1 }
  ]);
});

test('excludes passes with a failed or non-null outcome', () => {
  const events = [
    { type: 'Pass', recipientId: 'p1', outcome: 'Incomplete' },
    { type: 'Pass', recipientId: 'p1', outcome: 'Out' },
    { type: 'Pass', recipientId: 'p1', outcome: 'Pass Offside' },
    { type: 'Pass', recipientId: 'p2', outcome: '' },
    { type: 'Pass', recipientId: 'p2', outcome: false },
    { type: 'Pass', recipientId: 'p2', outcome: null }
  ];

  assert.deepEqual(passReceiverCounts(events), [{ recipientId: 'p2', received: 1 }]);
});

test('ignores non-pass events', () => {
  const events = [
    { type: 'Shot', recipientId: 'p1' },
    { type: 'Carry', recipientId: 'p1', outcome: null },
    { type: 'Pressure', recipientId: 'p2' },
    { type: 'pass', recipientId: 'p2' },
    { recipientId: 'p3' },
    { type: 'Pass', recipientId: 'p3' }
  ];

  assert.deepEqual(passReceiverCounts(events), [{ recipientId: 'p3', received: 1 }]);
});

test('ignores passes with missing recipientId and malformed entries', () => {
  const events = [
    null,
    undefined,
    'Pass',
    42,
    { type: 'Pass' },
    { type: 'Pass', recipientId: undefined },
    { type: 'Pass', recipientId: null, outcome: null },
    { type: 'Pass', recipientId: '', outcome: null },
    { type: 'Pass', recipientId: 0, outcome: null }
  ];

  assert.deepEqual(passReceiverCounts(events), [{ recipientId: 0, received: 1 }]);
});

test('orders recipients by received count descending', () => {
  const events = [
    { type: 'Pass', recipientId: 'low' },
    { type: 'Pass', recipientId: 'mid' },
    { type: 'Pass', recipientId: 'mid' },
    { type: 'Pass', recipientId: 'high' },
    { type: 'Pass', recipientId: 'high' },
    { type: 'Pass', recipientId: 'high' }
  ];

  assert.deepEqual(passReceiverCounts(events), [
    { recipientId: 'high', received: 3 },
    { recipientId: 'mid', received: 2 },
    { recipientId: 'low', received: 1 }
  ]);
});

test('breaks ties by recipientId ascending for strings and numbers', () => {
  const stringEvents = [
    { type: 'Pass', recipientId: 'charlie' },
    { type: 'Pass', recipientId: 'alpha' },
    { type: 'Pass', recipientId: 'bravo' }
  ];
  assert.deepEqual(passReceiverCounts(stringEvents), [
    { recipientId: 'alpha', received: 1 },
    { recipientId: 'bravo', received: 1 },
    { recipientId: 'charlie', received: 1 }
  ]);

  const numericEvents = [
    { type: 'Pass', recipientId: 10 },
    { type: 'Pass', recipientId: 2 },
    { type: 'Pass', recipientId: 1 }
  ];
  assert.deepEqual(passReceiverCounts(numericEvents), [
    { recipientId: 1, received: 1 },
    { recipientId: 2, received: 1 },
    { recipientId: 10, received: 1 }
  ]);
});

test('returns an empty array for non-array inputs and empty arrays', () => {
  for (const input of [undefined, null, {}, 'Pass', 123, true, []]) {
    assert.deepEqual(passReceiverCounts(input), []);
  }
});

test('does not mutate input array or event objects', () => {
  const events = Object.freeze([
    Object.freeze({ type: 'Pass', recipientId: 'p2', outcome: null }),
    Object.freeze({ type: 'Pass', recipientId: 'p1' }),
    Object.freeze({ type: 'Pass', recipientId: 'p2', outcome: 'Incomplete' })
  ]);
  const snapshot = structuredClone(events);

  const result = passReceiverCounts(events);

  assert.deepEqual(result, [
    { recipientId: 'p1', received: 1 },
    { recipientId: 'p2', received: 1 }
  ]);
  assert.deepEqual(events, snapshot);
});
