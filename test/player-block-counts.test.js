import test from 'node:test';
import assert from 'node:assert/strict';
import { playerBlockCounts } from '../src/lib/player-block-counts.js';

test('basic counting of block events per player', () => {
  const events = [
    { playerId: 1, type: 'Block' },
    { playerId: 2, type: 'Block' },
    { playerId: 1, type: 'Block' },
    { playerId: 3, type: 'Pass' } // ignored
  ];
  const result = playerBlockCounts(events);
  assert.deepStrictEqual(result, [
    { playerId: 1, blocks: 2 },
    { playerId: 2, blocks: 1 }
  ]);
});

test('non‑block types are ignored', () => {
  const events = [
    { playerId: 1, type: 'Pass' },
    { playerId: 2, type: 'Shot' }
  ];
  assert.deepStrictEqual(playerBlockCounts(events), []);
});

test('events missing playerId are ignored', () => {
  const events = [
    { type: 'Block' },
    { playerId: null, type: 'Block' },
    { playerId: undefined, type: 'Block' }
  ];
  assert.deepStrictEqual(playerBlockCounts(events), []);
});

test('ordering: descending blocks then ascending playerId', () => {
  const events = [
    { playerId: 5, type: 'Block' },
    { playerId: 2, type: 'Block' },
    { playerId: 5, type: 'Block' },
    { playerId: 2, type: 'Block' },
    { playerId: 3, type: 'Block' }
  ];
  const result = playerBlockCounts(events);
  assert.deepStrictEqual(result, [
    { playerId: 2, blocks: 2 },
    { playerId: 5, blocks: 2 },
    { playerId: 3, blocks: 1 }
  ]);
});

test('single player with multiple blocks', () => {
  const events = [
    { playerId: 'A', type: 'Block' },
    { playerId: 'A', type: 'Block' },
    { playerId: 'A', type: 'Block' }
  ];
  assert.deepStrictEqual(playerBlockCounts(events), [
    { playerId: 'A', blocks: 3 }
  ]);
});

test('empty input array returns empty array', () => {
  assert.deepStrictEqual(playerBlockCounts([]), []);
});

test('non‑array input returns empty array', () => {
  assert.deepStrictEqual(playerBlockCounts(null), []);
  assert.deepStrictEqual(playerBlockCounts(undefined), []);
  assert.deepStrictEqual(playerBlockCounts({}), []);
});

test('input array is not mutated', () => {
  const events = [
    { playerId: 1, type: 'Block' },
    { playerId: 2, type: 'Block' }
  ];
  const copy = JSON.parse(JSON.stringify(events));
  playerBlockCounts(events);
  assert.deepStrictEqual(events, copy);
});
