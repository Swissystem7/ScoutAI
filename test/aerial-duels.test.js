import test from 'node:test';
import assert from 'node:assert/strict';
import { aerialDuels } from '../src/lib/aerial-duels.js';

test('counts wins and losses correctly', () => {
  const events = [
    { playerId: 1, type: 'Duel', aerialWon: true },
    { playerId: 1, type: 'Duel', aerialWon: false },
    { playerId: 2, type: 'Clearance', aerialWon: true }
  ];
  const res = aerialDuels(events);
  const p1 = res.find((r) => r.playerId === 1);
  const p2 = res.find((r) => r.playerId === 2);
  assert.deepEqual(p1, { playerId: 1, duels: 2, won: 1, winRate: 0.5 });
  assert.deepEqual(p2, { playerId: 2, duels: 1, won: 1, winRate: 1 });
});

test('ignores non‑boolean aerialWon values', () => {
  const events = [
    { playerId: 3, type: 'Duel', aerialWon: 'yes' },
    { playerId: 3, type: 'Duel', aerialWon: null },
    { playerId: 3, type: 'Duel', aerialWon: true }
  ];
  const res = aerialDuels(events);
  const p = res.find((r) => r.playerId === 3);
  assert.deepEqual(p, { playerId: 3, duels: 1, won: 1, winRate: 1 });
});

test('ignores events of other types', () => {
  const events = [
    { playerId: 4, type: 'Pass', aerialWon: true },
    { playerId: 4, type: 'Shot', aerialWon: false },
    { playerId: 4, type: 'Duel', aerialWon: false }
  ];
  const res = aerialDuels(events);
  const p = res.find((r) => r.playerId === 4);
  assert.deepEqual(p, { playerId: 4, duels: 1, won: 0, winRate: 0 });
});

test('rounds winRate to three decimals', () => {
  const events = [
    { playerId: 5, type: 'Duel', aerialWon: true },
    { playerId: 5, type: 'Duel', aerialWon: true },
    { playerId: 5, type: 'Duel', aerialWon: false }
  ];
  const res = aerialDuels(events);
  const p = res.find((r) => r.playerId === 5);
  // 2/3 = 0.666666..., rounded to 0.667
  assert.deepEqual(p, { playerId: 5, duels: 3, won: 2, winRate: 0.667 });
});

test('sorts by won descending then playerId ascending', () => {
  const events = [
    { playerId: 10, type: 'Duel', aerialWon: true },
    { playerId: 2, type: 'Duel', aerialWon: true },
    { playerId: 2, type: 'Duel', aerialWon: true },
    { playerId: 10, type: 'Duel', aerialWon: false }
  ];
  const res = aerialDuels(events);
  // player 2 has 2 wins, player 10 has 1 win
  assert.equal(res[0].playerId, 2);
  assert.equal(res[0].won, 2);
  assert.equal(res[1].playerId, 10);
  assert.equal(res[1].won, 1);
});

test('returns empty array for non‑array input', () => {
  assert.deepEqual(aerialDuels(null), []);
  assert.deepEqual(aerialDuels(undefined), []);
  assert.deepEqual(aerialDuels({}), []);
});

test('does not mutate the input array', () => {
  const events = [{ playerId: 7, type: 'Duel', aerialWon: true }];
  const copy = JSON.parse(JSON.stringify(events));
  aerialDuels(events);
  assert.deepEqual(events, copy);
});
