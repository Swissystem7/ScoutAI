const test = require('node:test');
const assert = require('node:assert/strict');
const { teamCrossAccuracy } = require('../src/lib/team-cross-accuracy');

test('basic counting and accuracy', () => {
  const events = [
    { team: 'A', type: 'cross', outcome: 'complete' },
    { team: 'A', type: 'cross', outcome: 'incomplete' },
    { team: 'B', type: 'cross', outcome: 'complete' },
    { team: 'B', type: 'cross', outcome: 'complete' }
  ];
  const res = teamCrossAccuracy(events);
  assert.deepEqual(res, [
    { team: 'B', crosses: 2, completed: 2, accuracy: 1 },
    { team: 'A', crosses: 2, completed: 1, accuracy: 0.5 }
  ]);
});

test('case‑insensitive type and outcome', () => {
  const events = [
    { team: 'X', type: 'CROSS', outcome: 'COMPLETE' },
    { team: 'X', type: 'Cross', outcome: 'Complete' },
    { team: 'X', type: 'cross', outcome: 'incomplete' }
  ];
  const res = teamCrossAccuracy(events);
  assert.deepEqual(res, [
    { team: 'X', crosses: 3, completed: 2, accuracy: 0.667 }
  ]);
});

test('ignore non‑cross types and missing fields', () => {
  const events = [
    { team: 'Y', type: 'pass', outcome: 'complete' },
    { team: '', type: 'cross', outcome: 'complete' },
    { type: 'cross', outcome: 'complete' },
    { team: 'Y', type: 'cross' } // missing outcome
  ];
  const res = teamCrossAccuracy(events);
  assert.deepEqual(res, [
    { team: 'Y', crosses: 1, completed: 0, accuracy: 0 }
  ]);
});

test('accuracy rounding to three decimals', () => {
  const events = [
    { team: 'Z', type: 'cross', outcome: 'complete' },
    { team: 'Z', type: 'cross', outcome: 'incomplete' },
    { team: 'Z', type: 'cross', outcome: 'incomplete' }
  ];
  const res = teamCrossAccuracy(events);
  assert.deepEqual(res, [
    { team: 'Z', crosses: 3, completed: 1, accuracy: 0.333 }
  ]);
});

test('sorting by accuracy descending then team name ascending', () => {
  const events = [
    { team: 'B', type: 'cross', outcome: 'complete' },
    { team: 'A', type: 'cross', outcome: 'complete' },
    { team: 'A', type: 'cross', outcome: 'incomplete' },
    { team: 'C', type: 'cross', outcome: 'complete' },
    { team: 'C', type: 'cross', outcome: 'incomplete' }
  ];
  const res = teamCrossAccuracy(events);
  assert.deepEqual(res, [
    { team: 'B', crosses: 1, completed: 1, accuracy: 1 },
    { team: 'A', crosses: 2, completed: 1, accuracy: 0.5 },
    { team: 'C', crosses: 2, completed: 1, accuracy: 0.5 }
  ]);
});

test('empty array returns empty result', () => {
  assert.deepEqual(teamCrossAccuracy([]), []);
});

test('non‑array input returns empty result', () => {
  assert.deepEqual(teamCrossAccuracy(null), []);
  assert.deepEqual(teamCrossAccuracy({}), []);
});

test('input array is not mutated', () => {
  const events = [
    { team: 'D', type: 'cross', outcome: 'complete' }
  ];
  const copy = JSON.parse(JSON.stringify(events));
  teamCrossAccuracy(events);
  assert.deepEqual(events, copy);
});
