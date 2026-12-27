const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');
const SB = require('../src/lib/statsbomb-events.js');

const fixture = JSON.parse(fs.readFileSync(path.join(__dirname, 'fixtures', 'statsbomb-events-sample.json'), 'utf8'));

function zones(defensive, middle, attacking, unknown = 0) {
  return { defensive, middle, attacking, unknown };
}

test('fixture: per-team xG, key passes, through balls and pressure zones', () => {
  const { teams, skipped } = SB.summarizeEvents(fixture);
  assert.equal(skipped, 0);
  assert.deepEqual(teams, [
    { team: 'Blue FC', xg: 0.35, shots: 2, keyPasses: 1, throughBalls: 1, pressures: zones(0, 1, 1) },
    { team: 'Red United', xg: 0.45, shots: 1, keyPasses: 1, throughBalls: 0, pressures: zones(1, 0, 0) }
  ]);
});

test('fixture: per-player breakdown is sorted by team then player name', () => {
  const { players } = SB.summarizeEvents(fixture);
  assert.deepEqual(
    players.map((p) => [p.team, p.player, p.playerId, p.xg, p.shots, p.keyPasses, p.throughBalls, p.pressures]),
    [
      ['Blue FC', 'Avi Cohen', 10, 0.04, 1, 1, 1, zones(0, 1, 0)],
      ['Blue FC', 'Dana Levi', 9, 0.31, 1, 0, 0, zones(0, 0, 1)],
      ['Red United', 'Noa Bar', 21, 0, 0, 1, 0, zones(0, 0, 0)],
      ['Red United', 'Omer Katz', 22, 0.45, 1, 0, 0, zones(1, 0, 0)]
    ]
  );
});

test('zoneForX uses thirds of the 120-long pitch with inclusive lower bounds', () => {
  assert.equal(SB.zoneForX(0), 'defensive');
  assert.equal(SB.zoneForX(39.9), 'defensive');
  assert.equal(SB.zoneForX(40), 'middle');
  assert.equal(SB.zoneForX(79.9), 'middle');
  assert.equal(SB.zoneForX(80), 'attacking');
  assert.equal(SB.zoneForX(120), 'attacking');
});

test('zoneForX mirrors x for a team attacking towards x = 0', () => {
  assert.equal(SB.zoneForX(10, true), 'attacking');
  assert.equal(SB.zoneForX(60, true), 'middle');
  assert.equal(SB.zoneForX(100, true), 'defensive');
});

test('zoneForX returns unknown for missing, non-numeric or off-pitch x', () => {
  for (const x of [undefined, null, '50', Number.NaN, Number.POSITIVE_INFINITY, -1, 120.5]) {
    assert.equal(SB.zoneForX(x), 'unknown', String(x));
  }
});

test('shotXg treats missing, non-numeric and negative xG as 0', () => {
  assert.equal(SB.shotXg({ shot: { statsbomb_xg: 0.2 } }), 0.2);
  assert.equal(SB.shotXg({}), 0);
  assert.equal(SB.shotXg({ shot: null }), 0);
  assert.equal(SB.shotXg({ shot: { statsbomb_xg: '0.2' } }), 0);
  assert.equal(SB.shotXg({ shot: { statsbomb_xg: -0.1 } }), 0);
  assert.equal(SB.shotXg({ shot: { statsbomb_xg: Number.NaN } }), 0);
});

test('attacksTowardsZero option flips pressure zones only for the listed teams', () => {
  const events = [
    { type: { name: 'Pressure' }, team: { name: 'A' }, location: [10, 40] },
    { type: { name: 'Pressure' }, team: { name: 'B' }, location: [10, 40] }
  ];
  const { teams } = SB.summarizeEvents(events, { attacksTowardsZero: ['A'] });
  assert.deepEqual(teams[0].pressures, zones(0, 0, 1));
  assert.deepEqual(teams[1].pressures, zones(1, 0, 0));
  // A non-array option is ignored rather than throwing.
  const plain = SB.summarizeEvents(events, { attacksTowardsZero: 'A' });
  assert.deepEqual(plain.teams[0].pressures, zones(1, 0, 0));
});

test('non-array input yields an empty summary', () => {
  for (const input of [undefined, null, {}, 'events', 42]) {
    assert.deepEqual(SB.summarizeEvents(input), { teams: [], players: [], skipped: 0 });
  }
});

test('malformed events are skipped or counted as zero, never thrown', () => {
  const events = [
    null,
    'not an event',
    7,
    {},
    { type: null },
    { type: { name: 42 } },
    // Shot with no team, no player and no shot object: counts as a 0-xG shot for the unknown team.
    { type: { name: 'Shot' } },
    // Shot with a string xG under an empty team name.
    { type: { name: 'Shot' }, team: { name: '' }, shot: { statsbomb_xg: 'high' } },
    // Pass with no pass object and one with non-boolean flags.
    { type: { name: 'Pass' }, team: { name: 'A' }, player: { id: 1, name: 'One' } },
    { type: { name: 'Pass' }, team: { name: 'A' }, player: { id: 1 }, pass: { shot_assist: 'yes', through_ball: 1 } },
    // Pressure without location, with a non-array location, and off the pitch.
    { type: { name: 'Pressure' }, team: { name: 'A' }, player: { name: 'Nameless Id' } },
    { type: { name: 'Pressure' }, team: { name: 'A' }, location: 'centre' },
    { type: { name: 'Pressure' }, team: { name: 'A' }, location: [200, 40] },
    // Player objects that cannot be keyed are only counted for the team.
    { type: { name: 'Pressure' }, team: { name: 'A' }, player: {}, location: [50, 40] },
    { type: { name: 'Pressure' }, team: { name: 'A' }, player: { id: null, name: '' }, location: [50, 40] },
    { type: { name: 'Pressure' }, team: { name: 'A' }, player: 'Someone', location: [50, 40] },
    // Unrelated event types are accepted but do not change any metric.
    { type: { name: 'Ball Receipt*' }, team: { name: 'A' }, player: { id: 1, name: 'One' } }
  ];
  const summary = SB.summarizeEvents(events);
  assert.equal(summary.skipped, 6);
  assert.deepEqual(summary.teams, [
    { team: '(unknown team)', xg: 0, shots: 2, keyPasses: 0, throughBalls: 0, pressures: zones(0, 0, 0) },
    { team: 'A', xg: 0, shots: 0, keyPasses: 0, throughBalls: 0, pressures: zones(0, 3, 0, 3) }
  ]);
  assert.deepEqual(
    summary.players.map((p) => [p.team, p.playerId, p.player, p.pressures.unknown]),
    [
      ['A', null, 'Nameless Id', 1],
      ['A', 1, 'One', 0]
    ]
  );
});

test('player name falls back to null when only an id is present', () => {
  const { players } = SB.summarizeEvents([{ type: { name: 'Shot' }, team: { name: 'A' }, player: { id: 5 } }]);
  assert.deepEqual(
    players.map((p) => [p.playerId, p.player, p.shots]),
    [[5, null, 1]]
  );
});

test('xG totals are rounded to 4 decimals to avoid float noise', () => {
  const shots = [0.1, 0.2, 0.0000004].map((xg) => ({
    type: { name: 'Shot' },
    team: { name: 'A' },
    shot: { statsbomb_xg: xg }
  }));
  assert.equal(SB.summarizeEvents(shots).teams[0].xg, 0.3);
});

test('exported constants describe the pitch and zones', () => {
  assert.equal(SB.PITCH_LENGTH, 120);
  assert.equal(SB.UNKNOWN_TEAM, '(unknown team)');
  assert.deepEqual(SB.ZONES, ['defensive', 'middle', 'attacking']);
});
