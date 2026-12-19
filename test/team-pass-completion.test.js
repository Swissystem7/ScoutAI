const test = require('node:test');
const assert = require('node:assert/strict');

const { teamPassCompletion } = require('../src/lib/team-pass-completion');

// Helper to create a pass event
function pass(team, outcome) {
  return { type: 'Pass', team, outcome };
}

test('basic per‑team calculation', () => {
  const events = [
    pass('A', 'Complete'),
    pass('A', 'Incomplete'),
    pass('B', 'Complete'),
    pass('B', 'Complete')
  ];
  const res = teamPassCompletion(events);
  assert.deepStrictEqual(res, [
    { team: 'B', passes: 2, completed: 2, completionRate: 1 },
    { team: 'A', passes: 2, completed: 1, completionRate: 0.5 }
  ]);
});

test('null, undefined and empty string outcomes are treated as complete', () => {
  const events = [
    pass('X', null),
    pass('X', undefined),
    pass('X', ''),
    pass('X', 'Complete')
  ];
  const res = teamPassCompletion(events);
  assert.deepStrictEqual(res, [
    { team: 'X', passes: 4, completed: 4, completionRate: 1 }
  ]);
});

test('non‑complete outcomes are counted as incomplete', () => {
  const events = [
    pass('Y', 'Failed'),
    pass('Y', 'Incomplete'),
    pass('Y', 'Complete')
  ];
  const res = teamPassCompletion(events);
  assert.deepStrictEqual(res, [
    { team: 'Y', passes: 3, completed: 1, completionRate: 0.333 }
  ]);
});

test('rounds completion rate to three decimals', () => {
  const events = [
    pass('Z', 'Complete'),
    pass('Z', 'Incomplete')
  ];
  const res = teamPassCompletion(events);
  // 1 / 2 = 0.5 -> 0.5 (already three‑decimal friendly)
  assert.deepStrictEqual(res, [
    { team: 'Z', passes: 2, completed: 1, completionRate: 0.5 }
  ]);
});

test('ignores non‑Pass events', () => {
  const events = [
    { type: 'Shot', team: 'A' },
    pass('A', 'Complete')
  ];
  const res = teamPassCompletion(events);
  assert.deepStrictEqual(res, [
    { team: 'A', passes: 1, completed: 1, completionRate: 1 }
  ]);
});

test('ignores events with missing or empty team', () => {
  const events = [
    pass('', 'Complete'),
    pass(null, 'Complete'),
    pass(undefined, 'Complete'),
    pass('Valid', 'Complete')
  ];
  const res = teamPassCompletion(events);
  assert.deepStrictEqual(res, [
    { team: 'Valid', passes: 1, completed: 1, completionRate: 1 }
  ]);
});

test('sorting by completionRate descending then team ascending', () => {
  const events = [
    pass('B', 'Complete'),
    pass('B', 'Incomplete'),
    pass('A', 'Complete'),
    pass('A', 'Complete')
  ];
  const res = teamPassCompletion(events);
  // A: 2/2 = 1, B: 1/2 = 0.5
  assert.deepStrictEqual(res, [
    { team: 'A', passes: 2, completed: 2, completionRate: 1 },
    { team: 'B', passes: 2, completed: 1, completionRate: 0.5 }
  ]);
});

test('handles non‑array input gracefully', () => {
  assert.deepStrictEqual(teamPassCompletion(null), []);
  assert.deepStrictEqual(teamPassCompletion(undefined), []);
  assert.deepStrictEqual(teamPassCompletion({}), []);
});
