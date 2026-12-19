import test from 'node:test';
import assert from 'node:assert/strict';
import { playerCrossCounts } from '../src/lib/player-cross-counts.js';

test('basic counting of crosses per player', () => {
  const events = [
    { type: 'Pass', cross: true, playerId: 1 },
    { type: 'Pass', cross: true, playerId: 2 },
    { type: 'Pass', cross: true, playerId: 1 }
  ];
  const expected = [
    { playerId: 1, crosses: 2 },
    { playerId: 2, crosses: 1 }
  ];
  assert.deepStrictEqual(playerCrossCounts(events), expected);
});

test('non‑cross passes are ignored', () => {
  const events = [
    { type: 'Pass', cross: false, playerId: 1 },
    { type: 'Pass', cross: true, playerId: 1 }
  ];
  const expected = [{ playerId: 1, crosses: 1 }];
  assert.deepStrictEqual(playerCrossCounts(events), expected);
});

test('non‑Pass events are ignored', () => {
  const events = [
    { type: 'Shot', cross: true, playerId: 1 },
    { type: 'Pass', cross: true, playerId: 1 }
  ];
  const expected = [{ playerId: 1, crosses: 1 }];
  assert.deepStrictEqual(playerCrossCounts(events), expected);
});

test('events missing playerId are ignored', () => {
  const events = [
    { type: 'Pass', cross: true },
    { type: 'Pass', cross: true, playerId: 2 }
  ];
  const expected = [{ playerId: 2, crosses: 1 }];
  assert.deepStrictEqual(playerCrossCounts(events), expected);
});

test('ordering: ties sorted by playerId ascending', () => {
  const events = [
    { type: 'Pass', cross: true, playerId: 2 },
    { type: 'Pass', cross: true, playerId: 1 },
    { type: 'Pass', cross: true, playerId: 2 },
    { type: 'Pass', cross: true, playerId: 1 }
  ];
  const expected = [
    { playerId: 1, crosses: 2 },
    { playerId: 2, crosses: 2 }
  ];
  assert.deepStrictEqual(playerCrossCounts(events), expected);
});

test('empty array returns empty result', () => {
  assert.deepStrictEqual(playerCrossCounts([]), []);
});

test('non‑array input returns empty result', () => {
  assert.deepStrictEqual(playerCrossCounts(null), []);
  assert.deepStrictEqual(playerCrossCounts(undefined), []);
});

test('input array is not mutated', () => {
  const events = [
    { type: 'Pass', cross: true, playerId: 1 },
    { type: 'Pass', cross: true, playerId: 2 }
  ];
  const copy = JSON.parse(JSON.stringify(events));
  playerCrossCounts(events);
  assert.deepStrictEqual(events, copy);
});
