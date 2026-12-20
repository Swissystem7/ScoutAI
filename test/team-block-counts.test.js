const test = require('node:test');
const assert = require('node:assert/strict');

const { teamBlockCounts } = require('../src/lib/team-block-counts');

test('basic counting and ordering', () => {
  const events = [
    { type: 'Block', team: 'Alpha' },
    { type: 'Block', team: 'Beta' },
    { type: 'Block', team: 'Alpha' },
    { type: 'Pass', team: 'Alpha' }
  ];
  const result = teamBlockCounts(events);
  assert.deepStrictEqual(result, [
    { team: 'Alpha', blocks: 2 },
    { team: 'Beta', blocks: 1 }
  ]);
});

test('non‑Block events are ignored', () => {
  const events = [
    { type: 'Pass', team: 'Alpha' },
    { type: 'Shot', team: 'Beta' }
  ];
  assert.deepStrictEqual(teamBlockCounts(events), []);
});

test('events with missing or empty team are ignored', () => {
  const events = [
    { type: 'Block', team: '' },
    { type: 'Block' }, // team undefined
    { type: 'Block', team: null },
    { type: 'Block', team: 'Gamma' }
  ];
  assert.deepStrictEqual(teamBlockCounts(events), [
    { team: 'Gamma', blocks: 1 }
  ]);
});

test('ties are ordered alphabetically', () => {
  const events = [
    { type: 'Block', team: 'Beta' },
    { type: 'Block', team: 'Alpha' }
  ];
  const result = teamBlockCounts(events);
  assert.deepStrictEqual(result, [
    { team: 'Alpha', blocks: 1 },
    { team: 'Beta', blocks: 1 }
  ]);
});

test('single team', () => {
  const events = [
    { type: 'Block', team: 'Solo' },
    { type: 'Block', team: 'Solo' }
  ];
  assert.deepStrictEqual(teamBlockCounts(events), [
    { team: 'Solo', blocks: 2 }
  ]);
});

test('empty input returns empty array', () => {
  assert.deepStrictEqual(teamBlockCounts([]), []);
});

test('non‑array input returns empty array', () => {
  assert.deepStrictEqual(teamBlockCounts(null), []);
  assert.deepStrictEqual(teamBlockCounts(undefined), []);
  assert.deepStrictEqual(teamBlockCounts({}), []);
});

test('input array is not mutated', () => {
  const events = [
    { type: 'Block', team: 'Alpha' },
    { type: 'Block', team: 'Beta' }
  ];
  const copy = JSON.parse(JSON.stringify(events));
  teamBlockCounts(events);
  assert.deepStrictEqual(events, copy);
});
