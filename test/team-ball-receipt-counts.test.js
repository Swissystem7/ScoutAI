const { strict: assert } = require('node:assert');
const { test } = require('node:test');
const { teamBallReceiptCounts } = require('../src/lib/team-ball-receipt-counts');

test('counts ball receipt events per team correctly', () => {
  const events = [
    { team: 'Team A', type: 'Ball Receipt' },
    { team: 'Team B', type: 'Ball Receipt (Own)' },
    { team: 'Team A', type: 'Ball Receipt (Own)' },
    { team: 'Team A', type: 'Pass' }
  ];
  const result = teamBallReceiptCounts(events);
  assert.deepStrictEqual(result, [
    { team: 'Team A', receipts: 2 },
    { team: 'Team B', receipts: 1 }
  ]);
});

test('ignores non‑ball‑receipt event types', () => {
  const events = [
    { team: 'Team A', type: 'Shot' },
    { team: 'Team B', type: 'Pass' }
  ];
  assert.deepStrictEqual(teamBallReceiptCounts(events), []);
});

test('ignores events with missing or empty team', () => {
  const events = [
    { team: '', type: 'Ball Receipt' },
    { type: 'Ball Receipt' },
    { team: null, type: 'Ball Receipt' },
    { team: 'Team C', type: 'Ball Receipt' }
  ];
  assert.deepStrictEqual(teamBallReceiptCounts(events), [
    { team: 'Team C', receipts: 1 }
  ]);
});

test('sorts by receipts descending then team name ascending on ties', () => {
  const events = [
    { team: 'Beta', type: 'Ball Receipt' },
    { team: 'Alpha', type: 'Ball Receipt' },
    { team: 'Beta', type: 'Ball Receipt' },
    { team: 'Alpha', type: 'Ball Receipt' }
  ];
  const result = teamBallReceiptCounts(events);
  assert.deepStrictEqual(result, [
    { team: 'Alpha', receipts: 2 },
    { team: 'Beta', receipts: 2 }
  ]);
});

test('handles a single team correctly', () => {
  const events = [
    { team: 'Solo', type: 'Ball Receipt' },
    { team: 'Solo', type: 'Ball Receipt (Own)' }
  ];
  assert.deepStrictEqual(teamBallReceiptCounts(events), [
    { team: 'Solo', receipts: 2 }
  ]);
});

test('returns empty array for empty input array', () => {
  assert.deepStrictEqual(teamBallReceiptCounts([]), []);
});

test('returns empty array for non‑array input', () => {
  assert.deepStrictEqual(teamBallReceiptCounts(null), []);
  assert.deepStrictEqual(teamBallReceiptCounts(undefined), []);
  assert.deepStrictEqual(teamBallReceiptCounts({}), []);
});

test('does not mutate the input array', () => {
  const events = [
    { team: 'Team X', type: 'Ball Receipt' },
    { team: 'Team Y', type: 'Ball Receipt' }
  ];
  const before = JSON.stringify(events);
  teamBallReceiptCounts(events);
  const after = JSON.stringify(events);
  assert.strictEqual(after, before);
});
