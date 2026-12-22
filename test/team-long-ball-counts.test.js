'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const { teamLongBallCounts } = require('../src/lib/team-long-ball-counts');

test('basic counting', () => {
  const events = [
    { team: 'A', type: 'long-ball' },
    { team: 'A', type: 'Long-Ball' },
    { team: 'B', type: 'long-ball' },
    { team: 'B', type: 'other' }
  ];
  const result = teamLongBallCounts(events);
  assert.deepStrictEqual(result, [
    { team: 'A', longBalls: 2 },
    { team: 'B', longBalls: 1 }
  ]);
});

test('case-insensitive type', () => {
  const events = [
    { team: 'X', type: 'LONG-BALL' },
    { team: 'X', type: 'Long-Ball' },
    { team: 'X', type: 'long-ball' }
  ];
  const result = teamLongBallCounts(events);
  assert.deepStrictEqual(result, [{ team: 'X', longBalls: 3 }]);
});

test('ignore other types', () => {
  const events = [
    { team: 'C', type: 'pass' },
    { team: 'C', type: 'shot' }
  ];
  const result = teamLongBallCounts(events);
  assert.deepStrictEqual(result, []);
});

test('ignore events with missing or empty team', () => {
  const events = [
    { team: '', type: 'long-ball' },
    { type: 'long-ball' },
    { team: null, type: 'long-ball' },
    { team: 'D', type: 'long-ball' }
  ];
  const result = teamLongBallCounts(events);
  assert.deepStrictEqual(result, [{ team: 'D', longBalls: 1 }]);
});

test('ordering and ties', () => {
  const events = [
    { team: 'Alpha', type: 'long-ball' },
    { team: 'Beta', type: 'long-ball' },
    { team: 'Beta', type: 'long-ball' },
    { team: 'Alpha', type: 'long-ball' },
    { team: 'Gamma', type: 'long-ball' }
  ];
  const result = teamLongBallCounts(events);
  // Alpha and Beta both have 2, Alpha comes before Beta alphabetically
  assert.deepStrictEqual(result, [
    { team: 'Alpha', longBalls: 2 },
    { team: 'Beta', longBalls: 2 },
    { team: 'Gamma', longBalls: 1 }
  ]);
});

test('empty input returns empty array', () => {
  assert.deepStrictEqual(teamLongBallCounts([]), []);
});

test('non-array input returns empty array', () => {
  assert.deepStrictEqual(teamLongBallCounts(null), []);
  assert.deepStrictEqual(teamLongBallCounts({}), []);
});

test('does not mutate input', () => {
  const events = [
    { team: 'Z', type: 'long-ball' },
    { team: 'Z', type: 'other' }
  ];
  const copy = JSON.parse(JSON.stringify(events));
  teamLongBallCounts(events);
  assert.deepStrictEqual(events, copy);
});
