const assert = require('node:assert/strict');
const test = require('node:test');
const { cornerCounts } = require('../src/lib/corner-counts.js');

test('counts corners taken per team', () => {
  const events = [
    { team: 'Blue FC', type: 'Pass', passType: 'Corner' },
    { team: 'Red United', type: 'Pass', passType: 'Corner' },
    { team: 'Blue FC', type: 'Pass', passType: 'Corner' },
    { team: 'Blue FC', type: 'Pass', passType: 'Corner' }
  ];
  assert.deepEqual(cornerCounts(events), [
    { team: 'Blue FC', corners: 3 },
    { team: 'Red United', corners: 1 }
  ]);
});

test('non-corner passes are ignored', () => {
  const events = [
    { team: 'Blue FC', type: 'Pass', passType: 'Corner' },
    { team: 'Blue FC', type: 'Pass', passType: 'Free Kick' },
    { team: 'Blue FC', type: 'Pass', passType: 'Throw-in' },
    { team: 'Red United', type: 'Pass', passType: 'Goal Kick' },
    { team: 'Red United', type: 'Pass' }
  ];
  assert.deepEqual(cornerCounts(events), [{ team: 'Blue FC', corners: 1 }]);
});

test('non-Pass event types are ignored even with passType Corner', () => {
  const events = [
    { team: 'Blue FC', type: 'Shot', passType: 'Corner' },
    { team: 'Red United', type: 'Pressure', passType: 'Corner' },
    { team: 'Green Athletic', type: 'Clearance', passType: 'Corner' },
    { team: 'Green Athletic', type: 'Pass', passType: 'Corner' }
  ];
  assert.deepEqual(cornerCounts(events), [{ team: 'Green Athletic', corners: 1 }]);
});

test('events with missing, empty or invalid team are ignored', () => {
  const events = [
    null,
    undefined,
    'not an event',
    { type: 'Pass', passType: 'Corner' },
    { team: '', type: 'Pass', passType: 'Corner' },
    { team: '   ', type: 'Pass', passType: 'Corner' },
    { team: null, type: 'Pass', passType: 'Corner' },
    { team: 42, type: 'Pass', passType: 'Corner' },
    { team: 'Blue FC', type: 'Pass', passType: 'Corner' }
  ];
  assert.deepEqual(cornerCounts(events), [{ team: 'Blue FC', corners: 1 }]);
});

test('orders results by corners descending', () => {
  const events = [
    { team: 'Alpha', type: 'Pass', passType: 'Corner' },
    { team: 'Gamma', type: 'Pass', passType: 'Corner' },
    { team: 'Gamma', type: 'Pass', passType: 'Corner' },
    { team: 'Gamma', type: 'Pass', passType: 'Corner' },
    { team: 'Beta', type: 'Pass', passType: 'Corner' },
    { team: 'Beta', type: 'Pass', passType: 'Corner' }
  ];
  assert.deepEqual(cornerCounts(events), [
    { team: 'Gamma', corners: 3 },
    { team: 'Beta', corners: 2 },
    { team: 'Alpha', corners: 1 }
  ]);
});

test('breaks ties by team name ascending', () => {
  const events = [
    { team: 'Valencia', type: 'Pass', passType: 'Corner' },
    { team: 'Arsenal', type: 'Pass', passType: 'Corner' },
    { team: 'Milan', type: 'Pass', passType: 'Corner' },
    { team: 'Valencia', type: 'Pass', passType: 'Corner' },
    { team: 'Arsenal', type: 'Pass', passType: 'Corner' },
    { team: 'Milan', type: 'Pass', passType: 'Corner' }
  ];
  assert.deepEqual(cornerCounts(events), [
    { team: 'Arsenal', corners: 2 },
    { team: 'Milan', corners: 2 },
    { team: 'Valencia', corners: 2 }
  ]);
});

test('non-array input returns an empty array', () => {
  for (const input of [undefined, null, {}, 'events', 123, true]) {
    assert.deepEqual(cornerCounts(input), []);
  }
  assert.deepEqual(cornerCounts([]), []);
});

test('does not mutate input array or event objects', () => {
  const events = [
    Object.freeze({ team: 'Red United', type: 'Pass', passType: 'Corner' }),
    Object.freeze({ team: 'Blue FC', type: 'Pass', passType: 'Corner' }),
    Object.freeze({ team: 'Blue FC', type: 'Pass', passType: 'Corner' })
  ];
  Object.freeze(events);
  const snapshot = JSON.parse(JSON.stringify(events));

  const result = cornerCounts(events);
  assert.deepEqual(result, [
    { team: 'Blue FC', corners: 2 },
    { team: 'Red United', corners: 1 }
  ]);
  assert.deepEqual(events, snapshot);
});
