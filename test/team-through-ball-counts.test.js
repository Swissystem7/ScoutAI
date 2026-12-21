'use strict';

const assert = require('node:assert/strict');
const test = require('node:test');
const { teamThroughBallCounts } = require('../src/lib/team-through-ball-counts.js');

test('throughBalls per team', () => {
  const events = [
    { team: 'Team A', type: 'through-ball' },
    { team: 'Team A', type: 'through-ball' },
    { team: 'Team B', type: 'through-ball' }
  ];
  assert.deepEqual(teamThroughBallCounts(events), [
    { team: 'Team A', throughBalls: 2 },
    { team: 'Team B', throughBalls: 1 }
  ]);
});

test('case-insensitive type', () => {
  const events = [
    { team: 'Team A', type: 'through-ball' },
    { team: 'Team B', type: 'THROUGH-BALL' },
    { team: 'Team C', type: 'Through-Ball' }
  ];
  assert.deepEqual(teamThroughBallCounts(events), [
    { team: 'Team A', throughBalls: 1 },
    { team: 'Team B', throughBalls: 1 },
    { team: 'Team C', throughBalls: 1 }
  ]);
});

test('other types ignored', () => {
  const events = [
    { team: 'Team A', type: 'pass' },
    { team: 'Team A', type: 'shot' },
    { team: 'Team A', type: 'through-ball' }
  ];
  assert.deepEqual(teamThroughBallCounts(events), [
    { team: 'Team A', throughBalls: 1 }
  ]);
});

test('missing team ignored', () => {
  const events = [
    { team: '', type: 'through-ball' },
    { type: 'through-ball' },
    { team: null, type: 'through-ball' },
    { team: undefined, type: 'through-ball' },
    { team: 'Team A', type: 'through-ball' }
  ];
  assert.deepEqual(teamThroughBallCounts(events), [
    { team: 'Team A', throughBalls: 1 }
  ]);
});

test('ordering and ties', () => {
  const events = [
    { team: 'Zeta', type: 'through-ball' },
    { team: 'Alpha', type: 'through-ball' },
    { team: 'Alpha', type: 'through-ball' },
    { team: 'Beta', type: 'through-ball' },
    { team: 'Beta', type: 'through-ball' }
  ];
  assert.deepEqual(teamThroughBallCounts(events), [
    { team: 'Alpha', throughBalls: 2 },
    { team: 'Beta', throughBalls: 2 },
    { team: 'Zeta', throughBalls: 1 }
  ]);
});

test('empty input', () => {
  assert.deepEqual(teamThroughBallCounts([]), []);
});

test('non-array input', () => {
  for (const input of [undefined, null, {}, 'events', 123, true]) {
    assert.deepEqual(teamThroughBallCounts(input), []);
  }
});

test('inputs not mutated', () => {
  const events = [
    { team: 'Team A', type: 'through-ball' },
    { team: 'Team B', type: 'pass' }
  ];
  const snapshot = structuredClone(events);
  teamThroughBallCounts(events);
  assert.deepEqual(events, snapshot);
});
