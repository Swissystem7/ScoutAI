import test from 'node:test';
import assert from 'node:assert/strict';
import { playerLongBallCounts } from '../src/lib/player-long-ball-counts.js';

test('returns empty array for non‑array input', () => {
  assert.deepStrictEqual(playerLongBallCounts(null), []);
  assert.deepStrictEqual(playerLongBallCounts(undefined), []);
  assert.deepStrictEqual(playerLongBallCounts({}), []);
});

test('returns empty array for empty input array', () => {
  assert.deepStrictEqual(playerLongBallCounts([]), []);
});

test('counts long‑ball events per player (case‑insensitive)', () => {
  const events = [
    { player: 'Alice', type: 'Long-Ball' },
    { player: 'Bob', type: 'long-ball' },
    { player: 'Alice', type: 'LONG-BALL' },
    { player: 'Alice', type: 'shot' }
  ];
  const expected = [
    { player: 'Alice', longBalls: 2 },
    { player: 'Bob', longBalls: 1 }
  ];
  assert.deepStrictEqual(playerLongBallCounts(events), expected);
});

test('ignores events with other types', () => {
  const events = [
    { player: 'Charlie', type: 'pass' },
    { player: 'Charlie', type: 'Long-Ball' }
  ];
  const expected = [{ player: 'Charlie', longBalls: 1 }];
  assert.deepStrictEqual(playerLongBallCounts(events), expected);
});

test('ignores events missing a valid player', () => {
  const events = [
    { player: '', type: 'long-ball' },
    { type: 'long-ball' },
    { player: 'Dana', type: 'long-ball' }
  ];
  const expected = [{ player: 'Dana', longBalls: 1 }];
  assert.deepStrictEqual(playerLongBallCounts(events), expected);
});

test('sorts by count descending then player name ascending on ties', () => {
  const events = [
    { player: 'Eve', type: 'long-ball' },
    { player: 'Frank', type: 'long-ball' },
    { player: 'Eve', type: 'long-ball' },
    { player: 'Grace', type: 'long-ball' },
    { player: 'Frank', type: 'long-ball' }
  ];
  // Eve and Frank both have 2, Grace has 1
  const expected = [
    { player: 'Eve', longBalls: 2 },
    { player: 'Frank', longBalls: 2 },
    { player: 'Grace', longBalls: 1 }
  ];
  assert.deepStrictEqual(playerLongBallCounts(events), expected);
});

test('does not mutate the original events array', () => {
  const events = [
    { player: 'Heidi', type: 'long-ball' },
    { player: 'Heidi', type: 'Long-Ball' }
  ];
  const copy = JSON.parse(JSON.stringify(events));
  playerLongBallCounts(events);
  assert.deepStrictEqual(events, copy);
});
