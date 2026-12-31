const assert = require('node:assert/strict');
const test = require('node:test');
const PS = require('../src/lib/possession-share.js');

test('possessionShare: two teams with known durations', () => {
  const events = [
    { team: { name: 'Team A' }, duration: 30 },
    { team: { name: 'Team B' }, duration: 60 }
  ];
  const result = PS.possessionShare(events);
  assert.equal(result.totalSeconds, 90);
  assert.deepEqual(result.teams, {
    'Team A': { seconds: 30, share: 0.333 },
    'Team B': { seconds: 60, share: 0.667 }
  });
});

test('possessionShare: shares sum to about 1', () => {
  const events = [
    { team: { name: 'Team A' }, duration: 40 },
    { team: { name: 'Team B' }, duration: 60 }
  ];
  const result = PS.possessionShare(events);
  const totalShare = Object.values(result.teams).reduce((sum, t) => sum + t.share, 0);
  assert.ok(Math.abs(totalShare - 1) < 1e-3);
});

test('possessionShare: zero and missing duration', () => {
  const events = [
    { team: { name: 'Team A' }, duration: 0 },
    { team: { name: 'Team A' } },
    { team: { name: 'Team A' }, duration: null },
    { team: { name: 'Team B' }, duration: 50 }
  ];
  const result = PS.possessionShare(events);
  assert.equal(result.totalSeconds, 50);
  assert.deepEqual(result.teams['Team A'], { seconds: 0, share: 0 });
  assert.deepEqual(result.teams['Team B'], { seconds: 50, share: 1 });
});

test('possessionShare: negative and non-finite duration', () => {
  const events = [
    { team: { name: 'Team A' }, duration: -10 },
    { team: { name: 'Team A' }, duration: NaN },
    { team: { name: 'Team A' }, duration: Number.POSITIVE_INFINITY },
    { team: { name: 'Team A' }, duration: '30' },
    { team: { name: 'Team B' }, duration: 100 }
  ];
  const result = PS.possessionShare(events);
  assert.equal(result.totalSeconds, 100);
  assert.deepEqual(result.teams['Team A'], { seconds: 0, share: 0 });
  assert.deepEqual(result.teams['Team B'], { seconds: 100, share: 1 });
});

test('possessionShare: missing team skipped', () => {
  const events = [
    { duration: 50 },
    { team: {}, duration: 50 },
    { team: { name: '' }, duration: 50 },
    { team: { name: 'Team A' }, duration: 60 }
  ];
  const result = PS.possessionShare(events);
  assert.equal(result.totalSeconds, 60);
  assert.deepEqual(result.teams, {
    'Team A': { seconds: 60, share: 1 }
  });
});

test('possessionShare: all zero durations', () => {
  const events = [
    { team: { name: 'Team A' }, duration: 0 },
    { team: { name: 'Team B' }, duration: -5 },
    { team: { name: 'Team C' } }
  ];
  const result = PS.possessionShare(events);
  assert.equal(result.totalSeconds, 0);
  assert.deepEqual(result.teams, {
    'Team A': { seconds: 0, share: 0 },
    'Team B': { seconds: 0, share: 0 },
    'Team C': { seconds: 0, share: 0 }
  });
});

test('possessionByPeriod: bucketing at exact period boundaries', () => {
  const events = [
    { team: { name: 'Team A' }, duration: 10, minute: 0 },
    { team: { name: 'Team A' }, duration: 10, minute: 14 },
    { team: { name: 'Team B' }, duration: 20, minute: 15 },
    { team: { name: 'Team B' }, duration: 20, minute: 29 }
  ];
  const periods = PS.possessionByPeriod(events, 15);
  assert.equal(periods.length, 2);
  assert.deepEqual(periods[0], {
    period: 1,
    startMinute: 0,
    shares: { 'Team A': 1 }
  });
  assert.deepEqual(periods[1], {
    period: 2,
    startMinute: 15,
    shares: { 'Team B': 1 }
  });
});

test('possessionByPeriod: gap periods', () => {
  const events = [
    { team: { name: 'Team A' }, duration: 10, minute: 5 },
    { team: { name: 'Team B' }, duration: 10, minute: 35 }
  ];
  const periods = PS.possessionByPeriod(events, 15);
  assert.equal(periods.length, 3);
  assert.deepEqual(periods[0], {
    period: 1,
    startMinute: 0,
    shares: { 'Team A': 1 }
  });
  assert.deepEqual(periods[1], {
    period: 2,
    startMinute: 15,
    shares: {}
  });
  assert.deepEqual(periods[2], {
    period: 3,
    startMinute: 30,
    shares: { 'Team B': 1 }
  });
});

test('possessionByPeriod: invalid periodMinutes', () => {
  const events = [
    { team: { name: 'Team A' }, duration: 10, minute: 5 },
    { team: { name: 'Team A' }, duration: 10, minute: 20 }
  ];
  for (const invalid of [0, -15, '15', null, undefined, Number.NaN]) {
    const periods = PS.possessionByPeriod(events, invalid);
    assert.equal(periods.length, 2);
    assert.equal(periods[0].startMinute, 0);
    assert.equal(periods[1].startMinute, 15);
  }
});

test('non-array input yields empty result', () => {
  for (const input of [undefined, null, {}, 'string', 123]) {
    assert.deepEqual(PS.possessionShare(input), { teams: {}, totalSeconds: 0 });
    assert.deepEqual(PS.possessionByPeriod(input, 15), []);
  }
});
