import test from 'node:test';
import assert from 'node:assert/strict';
import { teamFreeKickCounts } from '../src/lib/team-free-kick-counts.js';

test('basic counting and sorting', () => {
  const events = [
    { type: { name: 'Pass' }, passType: 'Free Kick', team: { name: 'Alpha' } },
    { type: { name: 'Pass' }, passType: 'Free Kick', team: { name: 'Alpha' } },
    { type: { name: 'Pass' }, passType: 'Free Kick', team: { name: 'Beta' } }
  ];
  const expected = [
    { team: 'Alpha', freeKicks: 2 },
    { team: 'Beta', freeKicks: 1 }
  ];
  assert.deepStrictEqual(teamFreeKickCounts(events), expected);
});

test('ignores non‑free‑kick pass types', () => {
  const events = [
    { type: { name: 'Pass' }, passType: 'Cross', team: { name: 'Alpha' } },
    { type: { name: 'Pass' }, passType: 'Free Kick', team: { name: 'Alpha' } }
  ];
  const expected = [{ team: 'Alpha', freeKicks: 1 }];
  assert.deepStrictEqual(teamFreeKickCounts(events), expected);
});

test('ignores events that are not Pass', () => {
  const events = [
    { type: { name: 'Shot' }, passType: 'Free Kick', team: { name: 'Alpha' } },
    { type: { name: 'Pass' }, passType: 'Free Kick', team: { name: 'Alpha' } }
  ];
  const expected = [{ team: 'Alpha', freeKicks: 1 }];
  assert.deepStrictEqual(teamFreeKickCounts(events), expected);
});

test('ignores events with missing or empty team name', () => {
  const events = [
    { type: { name: 'Pass' }, passType: 'Free Kick', team: {} },
    { type: { name: 'Pass' }, passType: 'Free Kick', team: { name: '' } },
    { type: { name: 'Pass' }, passType: 'Free Kick', team: { name: 'Gamma' } }
  ];
  const expected = [{ team: 'Gamma', freeKicks: 1 }];
  assert.deepStrictEqual(teamFreeKickCounts(events), expected);
});

test('alphabetical order when freeKicks tie', () => {
  const events = [
    { type: { name: 'Pass' }, passType: 'Free Kick', team: { name: 'Beta' } },
    { type: { name: 'Pass' }, passType: 'Free Kick', team: { name: 'Alpha' } }
  ];
  const expected = [
    { team: 'Alpha', freeKicks: 1 },
    { team: 'Beta', freeKicks: 1 }
  ];
  assert.deepStrictEqual(teamFreeKickCounts(events), expected);
});

test('empty array returns empty result', () => {
  assert.deepStrictEqual(teamFreeKickCounts([]), []);
});

test('non‑array input returns empty result', () => {
  assert.deepStrictEqual(teamFreeKickCounts(null), []);
  assert.deepStrictEqual(teamFreeKickCounts({}), []);
});

test('does not mutate the input array', () => {
  const events = [
    { type: { name: 'Pass' }, passType: 'Free Kick', team: { name: 'Delta' } }
  ];
  const copy = JSON.parse(JSON.stringify(events));
  teamFreeKickCounts(events);
  assert.deepStrictEqual(events, copy);
});
