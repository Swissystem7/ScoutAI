const assert = require('node:assert/strict');
const test = require('node:test');
const { teamAssistCounts } = require('../src/lib/team-assist-counts.js');

test('teamAssistCounts: counts assists per team', () => {
  const events = [
    { team: 'Alpha', type: 'Pass', assist: true },
    { team: 'Alpha', type: 'Pass', assist: true },
    { team: 'Beta', type: 'Pass', assist: true },
    { team: 'Alpha', type: 'Pass', assist: true },
    { team: 'Beta', type: 'Pass', assist: true }
  ];
  assert.deepStrictEqual(teamAssistCounts(events), [
    { team: 'Alpha', assists: 3 },
    { team: 'Beta', assists: 2 }
  ]);
});

test('teamAssistCounts: passes without assist are ignored', () => {
  const events = [
    { team: 'Alpha', type: 'Pass', assist: true },
    { team: 'Alpha', type: 'Pass', assist: false },
    { team: 'Alpha', type: 'Pass' },
    { team: 'Beta', type: 'Pass', assist: false }
  ];
  assert.deepStrictEqual(teamAssistCounts(events), [{ team: 'Alpha', assists: 1 }]);
});

test('teamAssistCounts: non-pass events are ignored', () => {
  const events = [
    { team: 'Alpha', type: 'Shot', assist: true },
    { team: 'Alpha', type: 'Dribble', assist: true },
    { team: 'Beta', type: 'Pass', assist: true },
    { team: 'Beta', type: 'pass', assist: true }
  ];
  assert.deepStrictEqual(teamAssistCounts(events), [{ team: 'Beta', assists: 1 }]);
});

test('teamAssistCounts: missing or empty team is ignored', () => {
  const events = [
    { type: 'Pass', assist: true },
    { team: '', type: 'Pass', assist: true },
    { team: null, type: 'Pass', assist: true },
    { team: undefined, type: 'Pass', assist: true },
    { team: 'Alpha', type: 'Pass', assist: true }
  ];
  assert.deepStrictEqual(teamAssistCounts(events), [{ team: 'Alpha', assists: 1 }]);
});

test('teamAssistCounts: sorts by assists descending then team ascending', () => {
  const events = [
    { team: 'Beta', type: 'Pass', assist: true },
    { team: 'Gamma', type: 'Pass', assist: true },
    { team: 'Gamma', type: 'Pass', assist: true },
    { team: 'Alpha', type: 'Pass', assist: true },
    { team: 'Beta', type: 'Pass', assist: true }
  ];
  assert.deepStrictEqual(teamAssistCounts(events), [
    { team: 'Beta', assists: 2 },
    { team: 'Gamma', assists: 2 },
    { team: 'Alpha', assists: 1 }
  ]);
});

test('teamAssistCounts: empty input returns empty array', () => {
  assert.deepStrictEqual(teamAssistCounts([]), []);
});

test('teamAssistCounts: non-array input returns empty array', () => {
  assert.deepStrictEqual(teamAssistCounts(null), []);
  assert.deepStrictEqual(teamAssistCounts(undefined), []);
  assert.deepStrictEqual(teamAssistCounts('events'), []);
  assert.deepStrictEqual(teamAssistCounts({ team: 'Alpha', type: 'Pass', assist: true }), []);
  assert.deepStrictEqual(teamAssistCounts(42), []);
});

test('teamAssistCounts: does not mutate inputs', () => {
  const events = [
    { team: 'Beta', type: 'Pass', assist: true },
    { team: 'Alpha', type: 'Pass', assist: true },
    { team: 'Beta', type: 'Pass', assist: true }
  ];
  const snapshot = events.map((event) => ({ ...event }));
  const result = teamAssistCounts(events);
  assert.deepStrictEqual(events, snapshot);
  assert.deepStrictEqual(result, [
    { team: 'Beta', assists: 2 },
    { team: 'Alpha', assists: 1 }
  ]);
  assert.notStrictEqual(result, events);
});

test('teamAssistCounts: ignores non-object events and non-true assist values', () => {
  const events = [
    null,
    undefined,
    'Pass',
    42,
    { team: 'Alpha', type: 'Pass', assist: 1 },
    { team: 'Alpha', type: 'Pass', assist: 'true' },
    { team: 'Alpha', type: 'Pass', assist: true }
  ];
  assert.deepStrictEqual(teamAssistCounts(events), [{ team: 'Alpha', assists: 1 }]);
});
