const test = require('node:test');
const assert = require('node:assert/strict');
const { passHeightProfile } = require('../src/lib/pass-height-profile');

test('returns empty array for non-array input', () => {
  assert.deepStrictEqual(passHeightProfile(null), []);
  assert.deepStrictEqual(passHeightProfile(undefined), []);
  assert.deepStrictEqual(passHeightProfile({}), []);
  assert.deepStrictEqual(passHeightProfile('string'), []);
});

test('counts ground passes correctly', () => {
  const events = [
    { team: 'Team A', type: 'Pass', height: 'Ground Pass' },
    { team: 'Team A', type: 'Pass', height: 'Ground Pass' }
  ];
  const res = passHeightProfile(events);
  assert.strictEqual(res.length, 1);
  assert.deepStrictEqual(res[0], {
    team: 'Team A',
    ground: 2,
    low: 0,
    high: 0,
    other: 0,
    total: 2
  });
});

test('counts low and high passes correctly', () => {
  const events = [
    { team: 'Team B', type: 'Pass', height: 'Low Pass' },
    { team: 'Team B', type: 'Pass', height: 'High Pass' },
    { team: 'Team B', type: 'Pass', height: 'Low Pass' }
  ];
  const res = passHeightProfile(events);
  assert.strictEqual(res.length, 1);
  assert.deepStrictEqual(res[0], {
    team: 'Team B',
    ground: 0,
    low: 2,
    high: 1,
    other: 0,
    total: 3
  });
});

test('counts unknown height as other', () => {
  const events = [
    { team: 'Team C', type: 'Pass', height: 'Unknown' },
    { team: 'Team C', type: 'Pass', height: null },
    { team: 'Team C', type: 'Pass' }
  ];
  const res = passHeightProfile(events);
  assert.strictEqual(res.length, 1);
  assert.deepStrictEqual(res[0], {
    team: 'Team C',
    ground: 0,
    low: 0,
    high: 0,
    other: 3,
    total: 3
  });
});

test('correctly computes total sum of all height categories', () => {
  const events = [
    { team: 'Team D', type: 'Pass', height: 'Ground Pass' },
    { team: 'Team D', type: 'Pass', height: 'Low Pass' },
    { team: 'Team D', type: 'Pass', height: 'High Pass' },
    { team: 'Team D', type: 'Pass', height: 'Other Height' }
  ];
  const res = passHeightProfile(events);
  assert.strictEqual(res.length, 1);
  assert.strictEqual(res[0].total, res[0].ground + res[0].low + res[0].high + res[0].other);
  assert.strictEqual(res[0].total, 4);
});

test('ignores non-pass event types', () => {
  const events = [
    { team: 'Team E', type: 'Shot', height: 'Ground Pass' },
    { team: 'Team E', type: 'Pass', height: 'Ground Pass' },
    { team: 'Team E', type: 'Pressure', height: 'High Pass' }
  ];
  const res = passHeightProfile(events);
  assert.strictEqual(res.length, 1);
  assert.deepStrictEqual(res[0], {
    team: 'Team E',
    ground: 1,
    low: 0,
    high: 0,
    other: 0,
    total: 1
  });
});

test('ignores missing or empty team', () => {
  const events = [
    { type: 'Pass', height: 'Ground Pass' },
    { team: '', type: 'Pass', height: 'Ground Pass' },
    { team: null, type: 'Pass', height: 'Ground Pass' },
    { team: { name: '' }, type: 'Pass', height: 'Ground Pass' },
    { team: 'Team F', type: 'Pass', height: 'Ground Pass' }
  ];
  const res = passHeightProfile(events);
  assert.strictEqual(res.length, 1);
  assert.strictEqual(res[0].team, 'Team F');
  assert.strictEqual(res[0].total, 1);
});

test('sorts teams alphabetically ascending', () => {
  const events = [
    { team: 'Zeta FC', type: 'Pass', height: 'Ground Pass' },
    { team: 'Alpha FC', type: 'Pass', height: 'Ground Pass' },
    { team: 'Beta FC', type: 'Pass', height: 'Ground Pass' }
  ];
  const res = passHeightProfile(events);
  assert.strictEqual(res.length, 3);
  assert.strictEqual(res[0].team, 'Alpha FC');
  assert.strictEqual(res[1].team, 'Beta FC');
  assert.strictEqual(res[2].team, 'Zeta FC');
});

test('does not mutate original events array', () => {
  const original = [
    { team: 'Team G', type: 'Pass', height: 'Ground Pass' }
  ];
  const copy = JSON.parse(JSON.stringify(original));
  passHeightProfile(original);
  assert.deepStrictEqual(original, copy);
});
