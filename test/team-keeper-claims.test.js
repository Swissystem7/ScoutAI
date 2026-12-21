const test = require('node:test');
const assert = require('node:assert/strict');
const { teamKeeperClaims } = require('../src/lib/team-keeper-claims');

test('basic counting per team', () => {
  const events = [
    { type: 'Goal Keeper', keeperType: 'Claim', team: { name: 'A' } },
    { type: 'Goal Keeper', keeperType: 'Claim', team: { name: 'A' } },
    { type: 'Goal Keeper', keeperType: 'Claim', team: { name: 'B' } },
    { type: 'Goal Keeper', keeperType: 'Punch', team: { name: 'A' } },
    { type: 'Pass', keeperType: 'Claim', team: { name: 'A' } }
  ];
  const result = teamKeeperClaims(events);
  assert.deepStrictEqual(result, [
    { team: 'A', claims: 2 },
    { team: 'B', claims: 1 }
  ]);
});

test('ignores events with other keeper types', () => {
  const events = [
    { type: 'Goal Keeper', keeperType: 'Punch', team: { name: 'A' } },
    { type: 'Goal Keeper', keeperType: 'Save', team: { name: 'A' } }
  ];
  assert.deepStrictEqual(teamKeeperClaims(events), []);
});

test('ignores non‑goalkeeper events', () => {
  const events = [
    { type: 'Shot', keeperType: 'Claim', team: { name: 'A' } },
    { type: 'Pass', keeperType: 'Claim', team: { name: 'A' } }
  ];
  assert.deepStrictEqual(teamKeeperClaims(events), []);
});

test('ignores events with missing or empty team name', () => {
  const events = [
    { type: 'Goal Keeper', keeperType: 'Claim', team: {} },
    { type: 'Goal Keeper', keeperType: 'Claim', team: { name: '' } },
    { type: 'Goal Keeper', keeperType: 'Claim' }
  ];
  assert.deepStrictEqual(teamKeeperClaims(events), []);
});

test('sorting by claims descending then team name ascending', () => {
  const events = [
    { type: 'Goal Keeper', keeperType: 'Claim', team: { name: 'B' } },
    { type: 'Goal Keeper', keeperType: 'Claim', team: { name: 'A' } },
    { type: 'Goal Keeper', keeperType: 'Claim', team: { name: 'A' } },
    { type: 'Goal Keeper', keeperType: 'Claim', team: { name: 'C' } },
    { type: 'Goal Keeper', keeperType: 'Claim', team: { name: 'C' } }
  ];
  const result = teamKeeperClaims(events);
  assert.deepStrictEqual(result, [
    { team: 'A', claims: 2 },
    { team: 'C', claims: 2 },
    { team: 'B', claims: 1 }
  ]);
});

test('empty array returns empty result', () => {
  assert.deepStrictEqual(teamKeeperClaims([]), []);
});

test('non‑array input returns empty result', () => {
  assert.deepStrictEqual(teamKeeperClaims(null), []);
  assert.deepStrictEqual(teamKeeperClaims({}), []);
});

test('does not mutate input array', () => {
  const events = [
    { type: 'Goal Keeper', keeperType: 'Claim', team: { name: 'A' } }
  ];
  const copy = JSON.parse(JSON.stringify(events));
  teamKeeperClaims(events);
  assert.deepStrictEqual(events, copy);
});
