import test from 'node:test';
import assert from 'node:assert/strict';
import { teamSwitchCounts } from '../src/lib/team-switch-counts.js';

test('basic counting per team', () => {
  const events = [
    { type: 'Pass', switch: true, team: { name: 'Team A' } },
    { type: 'Pass', switch: true, team: { name: 'Team B' } },
    { type: 'Pass', switch: true, team: { name: 'Team A' } },
    { type: 'Pass', switch: false, team: { name: 'Team A' } },
    { type: 'Shot', switch: true, team: { name: 'Team A' } }
  ];
  const expected = [
    { team: 'Team A', switches: 2 },
    { team: 'Team B', switches: 1 }
  ];
  assert.deepStrictEqual(teamSwitchCounts(events), expected);
});

test('passes without switch are ignored', () => {
  const events = [
    { type: 'Pass', switch: false, team: { name: 'Team A' } },
    { type: 'Pass', switch: null, team: { name: 'Team A' } }
  ];
  assert.deepStrictEqual(teamSwitchCounts(events), []);
});

test('non‑Pass events are ignored', () => {
  const events = [
    { type: 'Shot', switch: true, team: { name: 'Team A' } },
    { type: 'Pressure', switch: true, team: { name: 'Team A' } }
  ];
  assert.deepStrictEqual(teamSwitchCounts(events), []);
});

test('events with missing or empty team are ignored', () => {
  const events = [
    { type: 'Pass', switch: true, team: {} },
    { type: 'Pass', switch: true, team: { name: '' } },
    { type: 'Pass', switch: true }
  ];
  assert.deepStrictEqual(teamSwitchCounts(events), []);
});

test('ordering: descending switches then alphabetical team name', () => {
  const events = [
    { type: 'Pass', switch: true, team: { name: 'Beta' } },
    { type: 'Pass', switch: true, team: { name: 'Alpha' } },
    { type: 'Pass', switch: true, team: { name: 'Beta' } },
    { type: 'Pass', switch: true, team: { name: 'Alpha' } },
    { type: 'Pass', switch: true, team: { name: 'Gamma' } }
  ];
  const expected = [
    { team: 'Alpha', switches: 2 },
    { team: 'Beta', switches: 2 },
    { team: 'Gamma', switches: 1 }
  ];
  assert.deepStrictEqual(teamSwitchCounts(events), expected);
});

test('empty array returns empty result', () => {
  assert.deepStrictEqual(teamSwitchCounts([]), []);
});

test('non‑array input returns empty result', () => {
  assert.deepStrictEqual(teamSwitchCounts(null), []);
  assert.deepStrictEqual(teamSwitchCounts({}), []);
});

test('input array is not mutated', () => {
  const events = [
    { type: 'Pass', switch: true, team: { name: 'Team X' } },
    { type: 'Pass', switch: true, team: { name: 'Team Y' } }
  ];
  const copy = JSON.parse(JSON.stringify(events));
  teamSwitchCounts(events);
  assert.deepStrictEqual(events, copy);
});
