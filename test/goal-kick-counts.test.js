const assert = require('node:assert/strict');
const test = require('node:test');
const { goalKickCounts } = require('../src/lib/goal-kick-counts.js');

test('counts goal kicks per team', () => {
  const events = [
    { team: 'Blue FC', type: 'Pass', passType: 'Goal Kick' },
    { team: 'Red United', type: 'Pass', passType: 'Goal Kick' },
    { team: 'Blue FC', type: 'Pass', passType: 'Goal Kick' }
  ];

  assert.deepEqual(goalKickCounts(events), [
    { team: 'Blue FC', goalKicks: 2 },
    { team: 'Red United', goalKicks: 1 }
  ]);
});

test('ignores other pass types', () => {
  const events = [
    { team: 'Blue FC', type: 'Pass', passType: 'Goal Kick' },
    { team: 'Blue FC', type: 'Pass', passType: 'Corner' },
    { team: 'Blue FC', type: 'Pass', passType: 'Free Kick' },
    { team: 'Red United', type: 'Pass', passType: 'Throw-in' },
    { team: 'Red United', type: 'Pass', passType: '' },
    { team: 'Red United', type: 'Pass' }
  ];

  assert.deepEqual(goalKickCounts(events), [{ team: 'Blue FC', goalKicks: 1 }]);
});

test('ignores non-pass events even when passType is Goal Kick', () => {
  const events = [
    { team: 'Blue FC', type: 'Shot', passType: 'Goal Kick' },
    { team: 'Blue FC', type: 'Clearance', passType: 'Goal Kick' },
    { team: 'Red United', type: 'Pressure', passType: 'Goal Kick' },
    { team: 'Red United', type: 'Pass', passType: 'Goal Kick' }
  ];

  assert.deepEqual(goalKickCounts(events), [{ team: 'Red United', goalKicks: 1 }]);
});

test('ignores events with missing, empty or non-string team', () => {
  const events = [
    { type: 'Pass', passType: 'Goal Kick' },
    { team: '', type: 'Pass', passType: 'Goal Kick' },
    { team: '   ', type: 'Pass', passType: 'Goal Kick' },
    { team: null, type: 'Pass', passType: 'Goal Kick' },
    { team: 42, type: 'Pass', passType: 'Goal Kick' },
    { team: 'Green Athletic', type: 'Pass', passType: 'Goal Kick' }
  ];

  assert.deepEqual(goalKickCounts(events), [{ team: 'Green Athletic', goalKicks: 1 }]);
});

test('orders results by goalKicks descending', () => {
  const events = [
    { team: 'Alpha', type: 'Pass', passType: 'Goal Kick' },
    { team: 'Gamma', type: 'Pass', passType: 'Goal Kick' },
    { team: 'Gamma', type: 'Pass', passType: 'Goal Kick' },
    { team: 'Gamma', type: 'Pass', passType: 'Goal Kick' },
    { team: 'Beta', type: 'Pass', passType: 'Goal Kick' },
    { team: 'Beta', type: 'Pass', passType: 'Goal Kick' }
  ];

  assert.deepEqual(goalKickCounts(events), [
    { team: 'Gamma', goalKicks: 3 },
    { team: 'Beta', goalKicks: 2 },
    { team: 'Alpha', goalKicks: 1 }
  ]);
});

test('breaks goalKicks ties by team ascending', () => {
  const events = [
    { team: 'Zebra FC', type: 'Pass', passType: 'Goal Kick' },
    { team: 'Alpha FC', type: 'Pass', passType: 'Goal Kick' },
    { team: 'Middle FC', type: 'Pass', passType: 'Goal Kick' },
    { team: 'Zebra FC', type: 'Pass', passType: 'Goal Kick' },
    { team: 'Alpha FC', type: 'Pass', passType: 'Goal Kick' },
    { team: 'Middle FC', type: 'Pass', passType: 'Goal Kick' }
  ];

  assert.deepEqual(goalKickCounts(events), [
    { team: 'Alpha FC', goalKicks: 2 },
    { team: 'Middle FC', goalKicks: 2 },
    { team: 'Zebra FC', goalKicks: 2 }
  ]);
});

test('returns empty array for non-array input', () => {
  for (const input of [null, undefined, {}, 'Pass', 123, true, false]) {
    assert.deepEqual(goalKickCounts(input), []);
  }
});

test('does not mutate input array or event objects', () => {
  const events = [
    { team: 'Red United', type: 'Pass', passType: 'Goal Kick' },
    { team: 'Blue FC', type: 'Pass', passType: 'Goal Kick' },
    { team: 'Blue FC', type: 'Pass', passType: 'Goal Kick' }
  ];
  const snapshot = structuredClone(events);

  const result = goalKickCounts(events);

  assert.deepEqual(events, snapshot);
  assert.deepEqual(result, [
    { team: 'Blue FC', goalKicks: 2 },
    { team: 'Red United', goalKicks: 1 }
  ]);
});

test('returns empty array for empty input and skips malformed entries', () => {
  assert.deepEqual(goalKickCounts([]), []);
  assert.deepEqual(
    goalKickCounts([null, undefined, 'bad', 7, { team: 'Blue FC', type: 'Pass', passType: 'Goal Kick' }]),
    [{ team: 'Blue FC', goalKicks: 1 }]
  );
});
