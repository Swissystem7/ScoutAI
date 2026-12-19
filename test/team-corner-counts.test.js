import test from 'node:test';
import assert from 'node:assert/strict';
import { teamCornerCounts } from '../src/lib/team-corner-counts.js';

test('returns empty array for non‑array input', () => {
  assert.deepStrictEqual(teamCornerCounts(null), []);
  assert.deepStrictEqual(teamCornerCounts(undefined), []);
  assert.deepStrictEqual(teamCornerCounts({}), []);
});

test('returns empty array for empty input array', () => {
  assert.deepStrictEqual(teamCornerCounts([]), []);
});

test('counts corners per team correctly', () => {
  const events = [
    { team: 'Team A', type: 'Pass', passType: 'Corner' },
    { team: 'Team B', type: 'Pass', passType: 'Corner' },
    { team: 'Team A', type: 'Pass', passType: 'Corner' }
  ];
  const expected = [
    { team: 'Team A', corners: 2 },
    { team: 'Team B', corners: 1 }
  ];
  assert.deepStrictEqual(teamCornerCounts(events), expected);
});

test('ignores non‑corner passes and non‑Pass events', () => {
  const events = [
    { team: 'Team A', type: 'Pass', passType: 'ThrowIn' },
    { team: 'Team A', type: 'Shot', passType: 'Corner' },
    { team: 'Team B', type: 'Pass', passType: 'Corner' }
  ];
  const expected = [{ team: 'Team B', corners: 1 }];
  assert.deepStrictEqual(teamCornerCounts(events), expected);
});

test('ignores events with missing or empty team', () => {
  const events = [
    { team: '', type: 'Pass', passType: 'Corner' },
    { type: 'Pass', passType: 'Corner' },
    { team: 'Team C', type: 'Pass', passType: 'Corner' }
  ];
  const expected = [{ team: 'Team C', corners: 1 }];
  assert.deepStrictEqual(teamCornerCounts(events), expected);
});

test('sorts by corners descending then team name ascending', () => {
  const events = [
    { team: 'Beta', type: 'Pass', passType: 'Corner' },
    { team: 'Alpha', type: 'Pass', passType: 'Corner' },
    { team: 'Beta', type: 'Pass', passType: 'Corner' },
    { team: 'Gamma', type: 'Pass', passType: 'Corner' }
  ];
  const expected = [
    { team: 'Beta', corners: 2 },
    { team: 'Alpha', corners: 1 },
    { team: 'Gamma', corners: 1 }
  ];
  assert.deepStrictEqual(teamCornerCounts(events), expected);
});

test('does not mutate the original events array', () => {
  const events = [
    { team: 'Team X', type: 'Pass', passType: 'Corner' }
  ];
  const copy = JSON.parse(JSON.stringify(events));
  teamCornerCounts(events);
  assert.deepStrictEqual(events, copy);
});
