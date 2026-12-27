const assert = require('node:assert/strict');
const test = require('node:test');
const { playerBallReceiptCounts } = require('../src/lib/player-ball-receipt-counts.js');

test('counts ball receipts per player', () => {
  const events = [
    { playerId: 10, type: 'Ball Receipt*' },
    { playerId: 10, type: 'Ball Receipt*' },
    { playerId: 20, type: 'Ball Receipt*' },
    { playerId: 10, type: 'Ball Receipt*' }
  ];
  assert.deepEqual(playerBallReceiptCounts(events), [
    { playerId: 10, receipts: 3 },
    { playerId: 20, receipts: 1 }
  ]);
});

test('ignores other event types and missing types', () => {
  const events = [
    { playerId: 10, type: 'Ball Receipt*' },
    { playerId: 10, type: 'Ball Receipt' },
    { playerId: 10, type: 'ball receipt*' },
    { playerId: 10, type: 'Pass' },
    { playerId: 10, type: 'Shot' },
    { playerId: 10 }
  ];
  assert.deepEqual(playerBallReceiptCounts(events), [{ playerId: 10, receipts: 1 }]);
});

test('ignores missing or invalid playerId and non-object events', () => {
  const events = [
    { type: 'Ball Receipt*' },
    { playerId: null, type: 'Ball Receipt*' },
    { playerId: undefined, type: 'Ball Receipt*' },
    { playerId: '', type: 'Ball Receipt*' },
    { playerId: '   ', type: 'Ball Receipt*' },
    { playerId: Number.NaN, type: 'Ball Receipt*' },
    null,
    'Ball Receipt*',
    { playerId: 7, type: 'Ball Receipt*' }
  ];
  assert.deepEqual(playerBallReceiptCounts(events), [{ playerId: 7, receipts: 1 }]);
});

test('orders results by receipts descending and breaks ties by playerId ascending', () => {
  const numericEvents = [
    { playerId: 30, type: 'Ball Receipt*' },
    { playerId: 2, type: 'Ball Receipt*' },
    { playerId: 10, type: 'Ball Receipt*' },
    { playerId: 5, type: 'Ball Receipt*' },
    { playerId: 5, type: 'Ball Receipt*' }
  ];
  assert.deepEqual(playerBallReceiptCounts(numericEvents), [
    { playerId: 5, receipts: 2 },
    { playerId: 2, receipts: 1 },
    { playerId: 10, receipts: 1 },
    { playerId: 30, receipts: 1 }
  ]);

  const stringEvents = [
    { playerId: 'p-c', type: 'Ball Receipt*' },
    { playerId: 'p-a', type: 'Ball Receipt*' },
    { playerId: 'p-b', type: 'Ball Receipt*' }
  ];
  assert.deepEqual(playerBallReceiptCounts(stringEvents), [
    { playerId: 'p-a', receipts: 1 },
    { playerId: 'p-b', receipts: 1 },
    { playerId: 'p-c', receipts: 1 }
  ]);
});

test('handles a single player with one or more receipts', () => {
  const events = [
    { playerId: 42, type: 'Ball Receipt*' },
    { playerId: 42, type: 'Carry' },
    { playerId: 42, type: 'Ball Receipt*' }
  ];
  assert.deepEqual(playerBallReceiptCounts(events), [{ playerId: 42, receipts: 2 }]);
});

test('handles empty input array', () => {
  assert.deepEqual(playerBallReceiptCounts([]), []);
});

test('returns empty array for non-array input', () => {
  for (const input of [undefined, null, {}, 'Ball Receipt*', 123, true]) {
    assert.deepEqual(playerBallReceiptCounts(input), []);
  }
});

test('does not mutate input array or event objects', () => {
  const events = Object.freeze([
    Object.freeze({ playerId: 20, type: 'Ball Receipt*' }),
    Object.freeze({ playerId: 10, type: 'Ball Receipt*' }),
    Object.freeze({ playerId: 10, type: 'Pass' })
  ]);
  const snapshot = JSON.parse(JSON.stringify(events));
  const result = playerBallReceiptCounts(events);
  assert.deepEqual(events, snapshot);
  assert.deepEqual(result, [
    { playerId: 10, receipts: 1 },
    { playerId: 20, receipts: 1 }
  ]);
});

test('supports string playerIds and numeric zero playerId', () => {
  const events = [
    { playerId: 0, type: 'Ball Receipt*' },
    { playerId: 'p1', type: 'Ball Receipt*' },
    { playerId: 'p1', type: 'Ball Receipt*' }
  ];
  assert.deepEqual(playerBallReceiptCounts(events), [
    { playerId: 'p1', receipts: 2 },
    { playerId: 0, receipts: 1 }
  ]);
});
