'use strict';

const assert = require('node:assert/strict');
const test = require('node:test');
const { teamHeaderShotCounts } = require('../src/lib/team-header-shot-counts.js');

test('teamHeaderShotCounts: counts header shots per team', () => {
  const events = [
    { team: 'Alpha', type: 'header-shot' },
    { team: 'Alpha', type: 'header-shot' },
    { team: 'Beta', type: 'header-shot' }
  ];
  assert.deepStrictEqual(teamHeaderShotCounts(events), [
    { team: 'Alpha', headerShots: 2 },
    { team: 'Beta', headerShots: 1 }
  ]);
});

test('teamHeaderShotCounts: type matching is case-insensitive', () => {
  const events = [
    { team: 'Alpha', type: 'Header-Shot' },
    { team: 'Alpha', type: 'HEADER-SHOT' },
    { team: 'Beta', type: 'header-SHOT' }
  ];
  assert.deepStrictEqual(teamHeaderShotCounts(events), [
    { team: 'Alpha', headerShots: 2 },
    { team: 'Beta', headerShots: 1 }
  ]);
});

test('teamHeaderShotCounts: other types are ignored', () => {
  const events = [
    { team: 'Alpha', type: 'shot' },
    { team: 'Alpha', type: 'pass' },
    { team: 'Beta', type: 'header' },
    { team: 'Beta', type: 'header-shot' }
  ];
  assert.deepStrictEqual(teamHeaderShotCounts(events), [{ team: 'Beta', headerShots: 1 }]);
});

test('teamHeaderShotCounts: missing or invalid team is ignored', () => {
  const events = [
    { type: 'header-shot' },
    { team: '', type: 'header-shot' },
    { team: '   ', type: 'header-shot' },
    { team: 7, type: 'header-shot' },
    { team: null, type: 'header-shot' },
    { team: 'Alpha', type: 'header-shot' }
  ];
  assert.deepStrictEqual(teamHeaderShotCounts(events), [{ team: 'Alpha', headerShots: 1 }]);
});

test('teamHeaderShotCounts: invalid events and invalid types are ignored', () => {
  const events = [
    null,
    undefined,
    'header-shot',
    42,
    { team: 'Alpha' },
    { team: 'Alpha', type: 7 },
    { team: 'Alpha', type: null },
    { team: 'Alpha', type: 'header-shot' }
  ];
  assert.deepStrictEqual(teamHeaderShotCounts(events), [{ team: 'Alpha', headerShots: 1 }]);
});

test('teamHeaderShotCounts: sorts by headerShots descending, then team ascending', () => {
  const events = [
    { team: 'Beta', type: 'header-shot' },
    { team: 'Gamma', type: 'header-shot' },
    { team: 'Gamma', type: 'header-shot' },
    { team: 'Alpha', type: 'header-shot' },
    { team: 'Alpha', type: 'header-shot' },
    { team: 'Alpha', type: 'header-shot' },
    { team: 'Beta', type: 'header-shot' }
  ];
  assert.deepStrictEqual(teamHeaderShotCounts(events), [
    { team: 'Alpha', headerShots: 3 },
    { team: 'Beta', headerShots: 2 },
    { team: 'Gamma', headerShots: 2 }
  ]);
});

test('teamHeaderShotCounts: empty input returns empty array', () => {
  assert.deepStrictEqual(teamHeaderShotCounts([]), []);
});

test('teamHeaderShotCounts: non-array input returns empty array', () => {
  assert.deepStrictEqual(teamHeaderShotCounts(null), []);
  assert.deepStrictEqual(teamHeaderShotCounts(undefined), []);
  assert.deepStrictEqual(teamHeaderShotCounts('header-shot'), []);
  assert.deepStrictEqual(teamHeaderShotCounts({ team: 'Alpha', type: 'header-shot' }), []);
  assert.deepStrictEqual(teamHeaderShotCounts(42), []);
});

test('teamHeaderShotCounts: does not mutate inputs', () => {
  const events = [
    { team: 'Beta', type: 'header-shot' },
    { team: 'Alpha', type: 'HEADER-SHOT' },
    { team: 'Alpha', type: 'pass' }
  ];
  const snapshot = events.map((event) => ({ ...event }));
  const result = teamHeaderShotCounts(events);
  assert.deepStrictEqual(events, snapshot);
  assert.deepStrictEqual(result, [
    { team: 'Alpha', headerShots: 1 },
    { team: 'Beta', headerShots: 1 }
  ]);
  assert.notStrictEqual(result, events);
});

test('teamHeaderShotCounts: teams with no header shots are omitted', () => {
  const events = [
    { team: 'Alpha', type: 'shot' },
    { team: 'Beta', type: 'pass' }
  ];
  assert.deepStrictEqual(teamHeaderShotCounts(events), []);
});
