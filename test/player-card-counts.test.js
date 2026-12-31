import test from 'node:test';
import assert from 'node:assert/strict';
import { playerCardCounts } from '../src/lib/player-card-counts.js';

test('counts yellow and red cards per player', () => {
  const events = [
    { playerId: 1, card: 'Yellow Card' },
    { playerId: 1, card: 'Red Card' },
    { playerId: 2, card: 'Yellow Card' },
    { playerId: 2, card: 'Yellow Card' },
    { playerId: 3, card: 'Second Yellow' }
  ];
  const expected = [
    { playerId: 1, yellow: 1, red: 1 },
    { playerId: 2, yellow: 2, red: 0 },
    { playerId: 3, yellow: 0, red: 1 }
  ];
  assert.deepStrictEqual(playerCardCounts(events), expected);
});

test('ignores events without a card or with unknown card types', () => {
  const events = [
    { playerId: 1, card: 'Yellow Card' },
    { playerId: 1 }, // no card
    { playerId: 2, card: 'Foul' }, // unknown card
    { playerId: 3, card: 'Red Card' }
  ];
  const expected = [
    { playerId: 1, yellow: 1, red: 0 },
    { playerId: 3, yellow: 0, red: 1 }
  ];
  assert.deepStrictEqual(playerCardCounts(events), expected);
});

test('ignores events missing playerId', () => {
  const events = [
    { card: 'Yellow Card' },
    { playerId: null, card: 'Red Card' },
    { playerId: undefined, card: 'Red Card' },
    { playerId: 5, card: 'Yellow Card' }
  ];
  const expected = [{ playerId: 5, yellow: 1, red: 0 }];
  assert.deepStrictEqual(playerCardCounts(events), expected);
});

test('returns sorted results by playerId', () => {
  const events = [
    { playerId: 10, card: 'Red Card' },
    { playerId: 2, card: 'Yellow Card' },
    { playerId: 5, card: 'Second Yellow' }
  ];
  const result = playerCardCounts(events);
  assert.strictEqual(result[0].playerId, 2);
  assert.strictEqual(result[1].playerId, 5);
  assert.strictEqual(result[2].playerId, 10);
});

test('handles empty array input', () => {
  assert.deepStrictEqual(playerCardCounts([]), []);
});

test('handles non‑array input gracefully', () => {
  assert.deepStrictEqual(playerCardCounts(null), []);
  assert.deepStrictEqual(playerCardCounts(undefined), []);
  assert.deepStrictEqual(playerCardCounts({}), []);
});

test('does not mutate the original events array', () => {
  const events = [
    { playerId: 1, card: 'Yellow Card' },
    { playerId: 2, card: 'Red Card' }
  ];
  const copy = JSON.parse(JSON.stringify(events));
  playerCardCounts(events);
  assert.deepStrictEqual(events, copy);
});
