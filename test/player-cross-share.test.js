'use strict';

const assert = require('node:assert/strict');
const test = require('node:test');
const { playerCrossShare } = require('../src/lib/player-cross-share.js');

test('playerCrossShare: computes cross share per player rounded to 3 decimals', () => {
  const events = [
    { player: 'Alice', type: 'pass', cross: true },
    { player: 'Alice', type: 'pass', cross: false },
    { player: 'Alice', type: 'pass', cross: false },
    { player: 'Bob', type: 'pass', cross: true },
    { player: 'Bob', type: 'pass', cross: true },
    { player: 'Bob', type: 'pass', cross: false },
    { player: 'Cara', type: 'pass', cross: false }
  ];

  assert.deepStrictEqual(playerCrossShare(events), [
    { player: 'Bob', passes: 3, crosses: 2, crossShare: 0.667 },
    { player: 'Alice', passes: 3, crosses: 1, crossShare: 0.333 },
    { player: 'Cara', passes: 1, crosses: 0, crossShare: 0 }
  ]);
});

test('playerCrossShare: non-boolean cross values are counted as not a cross', () => {
  const events = [
    { player: 'Alice', type: 'pass', cross: 1 },
    { player: 'Alice', type: 'pass', cross: 'true' },
    { player: 'Alice', type: 'pass', cross: {} },
    { player: 'Alice', type: 'pass', cross: null },
    { player: 'Alice', type: 'pass' },
    { player: 'Alice', type: 'pass', cross: true }
  ];

  assert.deepStrictEqual(playerCrossShare(events), [{ player: 'Alice', passes: 6, crosses: 1, crossShare: 0.167 }]);
});

test('playerCrossShare: ignores non-pass types and matches pass case-insensitively', () => {
  const events = [
    { player: 'Alice', type: 'Pass', cross: true },
    { player: 'Alice', type: 'PASS', cross: false },
    { player: 'Alice', type: 'shot', cross: true },
    { player: 'Alice', type: 'carry', cross: true },
    { player: 'Alice', type: null, cross: true },
    { player: 'Alice', type: 123, cross: true },
    { player: 'Bob', type: 'shot', cross: true }
  ];

  assert.deepStrictEqual(playerCrossShare(events), [{ player: 'Alice', passes: 2, crosses: 1, crossShare: 0.5 }]);
});

test('playerCrossShare: normalises finite numeric players and ignores non-finite numbers', () => {
  const events = [
    { player: 10, type: 'pass', cross: true },
    { player: ' 10 ', type: 'pass', cross: false },
    { player: 0, type: 'pass', cross: true },
    { player: Number.NaN, type: 'pass', cross: true },
    { player: Number.POSITIVE_INFINITY, type: 'pass', cross: true },
    { player: Number.NEGATIVE_INFINITY, type: 'pass', cross: true }
  ];

  assert.deepStrictEqual(playerCrossShare(events), [
    { player: '0', passes: 1, crosses: 1, crossShare: 1 },
    { player: '10', passes: 2, crosses: 1, crossShare: 0.5 }
  ]);
});

test('playerCrossShare: ignores null and non-object records', () => {
  const events = [null, undefined, 42, 'pass', true, { player: 'Alice', type: 'pass', cross: true }];

  assert.deepStrictEqual(playerCrossShare(events), [{ player: 'Alice', passes: 1, crosses: 1, crossShare: 1 }]);
});

test('playerCrossShare: ignores records whose player is empty after trim or invalid type', () => {
  const events = [
    { player: '', type: 'pass', cross: true },
    { player: '   ', type: 'pass', cross: true },
    { player: '\t\n', type: 'pass', cross: true },
    { player: null, type: 'pass', cross: true },
    { player: undefined, type: 'pass', cross: true },
    { player: {}, type: 'pass', cross: true },
    { player: '  Dana  ', type: 'pass', cross: true }
  ];

  assert.deepStrictEqual(playerCrossShare(events), [{ player: 'Dana', passes: 1, crosses: 1, crossShare: 1 }]);
});

test('playerCrossShare: sorts by crossShare descending then player ascending on ties', () => {
  const events = [
    { player: 'Zara', type: 'pass', cross: true },
    { player: 'Zara', type: 'pass', cross: false },
    { player: 'Maya', type: 'pass', cross: true },
    { player: 'Maya', type: 'pass', cross: false },
    { player: 'Liam', type: 'pass', cross: true },
    { player: 'Noah', type: 'pass', cross: false }
  ];

  assert.deepStrictEqual(playerCrossShare(events), [
    { player: 'Liam', passes: 1, crosses: 1, crossShare: 1 },
    { player: 'Maya', passes: 2, crosses: 1, crossShare: 0.5 },
    { player: 'Zara', passes: 2, crosses: 1, crossShare: 0.5 },
    { player: 'Noah', passes: 1, crosses: 0, crossShare: 0 }
  ]);
});

test('playerCrossShare: returns empty array for empty input', () => {
  assert.deepStrictEqual(playerCrossShare([]), []);
});

test('playerCrossShare: returns empty array for non-array input', () => {
  assert.deepStrictEqual(playerCrossShare(null), []);
  assert.deepStrictEqual(playerCrossShare(undefined), []);
  assert.deepStrictEqual(playerCrossShare('events'), []);
  assert.deepStrictEqual(playerCrossShare(123), []);
  assert.deepStrictEqual(playerCrossShare({ player: 'Alice', type: 'pass', cross: true }), []);
});

test('playerCrossShare: does not mutate input array or event objects', () => {
  const events = [
    { player: '  Alice ', type: 'Pass', cross: true },
    { player: 7, type: 'PASS', cross: false }
  ];
  const snapshot = structuredClone(events);

  playerCrossShare(events);

  assert.deepStrictEqual(events, snapshot);
});
