const assert = require('node:assert/strict');
const test = require('node:test');
const { playerCounterpressCounts } = require('../src/lib/player-counterpress-counts.js');

test('counts counterpressures per player', () => {
  const events = [
    { playerId: 'p1', counterpress: true },
    { playerId: 'p2', counterpress: true },
    { playerId: 'p1', counterpress: true },
    { playerId: 'p1', counterpress: true },
    { playerId: 'p2', counterpress: true }
  ];

  assert.deepEqual(playerCounterpressCounts(events), [
    { playerId: 'p1', counterpresses: 3 },
    { playerId: 'p2', counterpresses: 2 }
  ]);
});

test('ignores events without counterpress true', () => {
  const events = [
    { playerId: 'p1', counterpress: true },
    { playerId: 'p1', counterpress: false },
    { playerId: 'p2', counterpress: false },
    { playerId: 'p2' },
    { playerId: 'p3', counterpress: 1 },
    { playerId: 'p3', counterpress: 'true' },
    { playerId: 'p3', counterpress: null }
  ];

  assert.deepEqual(playerCounterpressCounts(events), [{ playerId: 'p1', counterpresses: 1 }]);
});

test('ignores events with missing playerId', () => {
  const events = [
    { playerId: 'p1', counterpress: true },
    { counterpress: true },
    { playerId: undefined, counterpress: true },
    { playerId: null, counterpress: true },
    { playerId: '', counterpress: true },
    null,
    undefined,
    'not-an-event'
  ];

  assert.deepEqual(playerCounterpressCounts(events), [{ playerId: 'p1', counterpresses: 1 }]);
});

test('orders by counterpresses descending and breaks ties by playerId ascending', () => {
  const events = [
    { playerId: 'valencia', counterpress: true },
    { playerId: 'arsenal', counterpress: true },
    { playerId: 'milan', counterpress: true },
    { playerId: 'valencia', counterpress: true },
    { playerId: 'arsenal', counterpress: true },
    { playerId: 'milan', counterpress: true },
    { playerId: 'milan', counterpress: true }
  ];

  assert.deepEqual(playerCounterpressCounts(events), [
    { playerId: 'milan', counterpresses: 3 },
    { playerId: 'arsenal', counterpresses: 2 },
    { playerId: 'valencia', counterpresses: 2 }
  ]);
});

test('sorts numeric playerIds numerically on ties', () => {
  const events = [
    { playerId: 10, counterpress: true },
    { playerId: 2, counterpress: true },
    { playerId: 1, counterpress: true }
  ];

  assert.deepEqual(playerCounterpressCounts(events), [
    { playerId: 1, counterpresses: 1 },
    { playerId: 2, counterpresses: 1 },
    { playerId: 10, counterpresses: 1 }
  ]);
});

test('counts a single player', () => {
  const events = [
    { playerId: 'solo', counterpress: true },
    { playerId: 'solo', counterpress: true },
    { playerId: 'solo', counterpress: false }
  ];

  assert.deepEqual(playerCounterpressCounts(events), [{ playerId: 'solo', counterpresses: 2 }]);
});

test('returns an empty array for empty input', () => {
  assert.deepEqual(playerCounterpressCounts([]), []);
});

test('returns an empty array for non-array input', () => {
  for (const input of [undefined, null, {}, 'events', 42, true]) {
    assert.deepEqual(playerCounterpressCounts(input), []);
  }
});

test('does not mutate input array or event objects', () => {
  const events = [
    Object.freeze({ playerId: 'p2', counterpress: true }),
    Object.freeze({ playerId: 'p1', counterpress: true }),
    Object.freeze({ playerId: 'p1', counterpress: true })
  ];
  const snapshot = events.map((event) => ({ ...event }));
  Object.freeze(events);

  const result = playerCounterpressCounts(events);

  assert.deepEqual(events, snapshot);
  assert.deepEqual(result, [
    { playerId: 'p1', counterpresses: 2 },
    { playerId: 'p2', counterpresses: 1 }
  ]);
});
