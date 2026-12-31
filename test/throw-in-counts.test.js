const assert = require('node:assert/strict');
const test = require('node:test');
const { throwInCounts } = require('../src/lib/throw-in-counts.js');

test('counts throw-ins per team', () => {
  const events = [
    { team: 'Blue FC', type: 'Pass', passType: 'Throw-in' },
    { team: 'Red United', type: 'Pass', passType: 'Throw-in' },
    { team: 'Blue FC', type: 'Pass', passType: 'Throw-in' },
    { team: 'Blue FC', type: 'Pass', passType: 'Throw-in' }
  ];

  assert.deepEqual(throwInCounts(events), [
    { team: 'Blue FC', throwIns: 3 },
    { team: 'Red United', throwIns: 1 }
  ]);
});

test('ignores other pass types', () => {
  const events = [
    { team: 'Blue FC', type: 'Pass', passType: 'Corner' },
    { team: 'Blue FC', type: 'Pass', passType: 'Free Kick' },
    { team: 'Blue FC', type: 'Pass', passType: 'Goal Kick' },
    { team: 'Blue FC', type: 'Pass', passType: '' },
    { team: 'Blue FC', type: 'Pass' },
    { team: 'Blue FC', type: 'Pass', passType: 'Throw-in' }
  ];

  assert.deepEqual(throwInCounts(events), [{ team: 'Blue FC', throwIns: 1 }]);
});

test('ignores non-pass events even if passType is Throw-in', () => {
  const events = [
    { team: 'Blue FC', type: 'Shot', passType: 'Throw-in' },
    { team: 'Blue FC', type: 'Pressure', passType: 'Throw-in' },
    { team: 'Blue FC', type: 'Carry' },
    { team: 'Red United', type: 'Pass', passType: 'Throw-in' }
  ];

  assert.deepEqual(throwInCounts(events), [{ team: 'Red United', throwIns: 1 }]);
});

test('ignores events with missing, empty, whitespace-only or non-string team', () => {
  const events = [
    { type: 'Pass', passType: 'Throw-in' },
    { team: undefined, type: 'Pass', passType: 'Throw-in' },
    { team: null, type: 'Pass', passType: 'Throw-in' },
    { team: '', type: 'Pass', passType: 'Throw-in' },
    { team: '   ', type: 'Pass', passType: 'Throw-in' },
    { team: 123, type: 'Pass', passType: 'Throw-in' },
    { team: 'Green Rovers', type: 'Pass', passType: 'Throw-in' }
  ];

  assert.deepEqual(throwInCounts(events), [{ team: 'Green Rovers', throwIns: 1 }]);
});

test('orders results by throwIns descending', () => {
  const events = [
    { team: 'Alpha', type: 'Pass', passType: 'Throw-in' },
    { team: 'Gamma', type: 'Pass', passType: 'Throw-in' },
    { team: 'Gamma', type: 'Pass', passType: 'Throw-in' },
    { team: 'Gamma', type: 'Pass', passType: 'Throw-in' },
    { team: 'Beta', type: 'Pass', passType: 'Throw-in' },
    { team: 'Beta', type: 'Pass', passType: 'Throw-in' }
  ];

  assert.deepEqual(throwInCounts(events), [
    { team: 'Gamma', throwIns: 3 },
    { team: 'Beta', throwIns: 2 },
    { team: 'Alpha', throwIns: 1 }
  ]);
});

test('breaks ties by team name ascending', () => {
  const events = [
    { team: 'Zeta FC', type: 'Pass', passType: 'Throw-in' },
    { team: 'Alpha FC', type: 'Pass', passType: 'Throw-in' },
    { team: 'Middle FC', type: 'Pass', passType: 'Throw-in' },
    { team: 'Zeta FC', type: 'Pass', passType: 'Throw-in' },
    { team: 'Alpha FC', type: 'Pass', passType: 'Throw-in' },
    { team: 'Middle FC', type: 'Pass', passType: 'Throw-in' }
  ];

  assert.deepEqual(throwInCounts(events), [
    { team: 'Alpha FC', throwIns: 2 },
    { team: 'Middle FC', throwIns: 2 },
    { team: 'Zeta FC', throwIns: 2 }
  ]);
});

test('returns empty array for non-array input', () => {
  for (const input of [undefined, null, {}, 'events', 42, true]) {
    assert.deepEqual(throwInCounts(input), []);
  }
});

test('does not mutate the input array or its event objects', () => {
  const events = [
    { team: 'Beta', type: 'Pass', passType: 'Throw-in' },
    { team: 'Alpha', type: 'Pass', passType: 'Throw-in' },
    { team: 'Alpha', type: 'Pass', passType: 'Corner' }
  ];
  const snapshot = structuredClone(events);
  for (const event of events) Object.freeze(event);
  Object.freeze(events);

  const result = throwInCounts(events);

  assert.deepEqual(events, snapshot);
  assert.deepEqual(result, [
    { team: 'Alpha', throwIns: 1 },
    { team: 'Beta', throwIns: 1 }
  ]);
});

test('skips malformed array entries and handles empty array', () => {
  assert.deepEqual(throwInCounts([]), []);
  const events = [null, undefined, 'bad', 7, {}, { team: 'Solo FC', type: 'Pass', passType: 'Throw-in' }];
  assert.deepEqual(throwInCounts(events), [{ team: 'Solo FC', throwIns: 1 }]);
});
