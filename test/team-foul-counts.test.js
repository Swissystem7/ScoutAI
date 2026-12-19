const assert = require('node:assert/strict');
const test = require('node:test');
const { teamFoulCounts } = require('../src/lib/team-foul-counts.js');

test('committed and won counts per team', () => {
  const events = [
    { team: 'Team A', type: 'Foul Committed' },
    { team: 'Team A', type: 'Foul Committed' },
    { team: 'Team A', type: 'Foul Won' },
    { team: 'Team B', type: 'Foul Committed' },
    { team: 'Team B', type: 'Foul Won' },
    { team: 'Team B', type: 'Foul Won' }
  ];
  const res = teamFoulCounts(events);
  assert.equal(res.length, 2);
  assert.equal(res[0].team, 'Team A');
  assert.equal(res[0].committed, 2);
  assert.equal(res[0].won, 1);
  assert.equal(res[0].net, -1);

  assert.equal(res[1].team, 'Team B');
  assert.equal(res[1].committed, 1);
  assert.equal(res[1].won, 2);
  assert.equal(res[1].net, 1);
});

test('positive and negative net foul counts', () => {
  const events = [
    { team: 'Net Positive', type: 'Foul Won' },
    { team: 'Net Positive', type: 'Foul Won' },
    { team: 'Net Negative', type: 'Foul Committed' },
    { team: 'Net Negative', type: 'Foul Committed' },
    { team: 'Net Negative', type: 'Foul Won' },
    { team: 'Net Zero', type: 'Foul Committed' },
    { team: 'Net Zero', type: 'Foul Won' }
  ];
  const res = teamFoulCounts(events);
  const byTeam = Object.fromEntries(res.map((r) => [r.team, r]));

  assert.equal(byTeam['Net Positive'].net, 2);
  assert.equal(byTeam['Net Negative'].net, -1);
  assert.equal(byTeam['Net Zero'].net, 0);
});

test('other event types are ignored', () => {
  const events = [
    { team: 'Team A', type: 'Shot' },
    { team: 'Team A', type: 'Pass' },
    { team: 'Team A', type: 'Foul Committed' },
    { team: 'Team B', type: 'Card' },
    { team: 'Team B', type: 'Foul Won' }
  ];
  const res = teamFoulCounts(events);
  assert.equal(res.length, 2);
  assert.equal(res[0].committed, 1);
  assert.equal(res[0].won, 0);
  assert.equal(res[1].committed, 0);
  assert.equal(res[1].won, 1);
});

test('missing or empty team is ignored', () => {
  const events = [
    { team: '', type: 'Foul Committed' },
    { team: null, type: 'Foul Won' },
    { team: undefined, type: 'Foul Committed' },
    { type: 'Foul Won' },
    { team: { name: '' }, type: 'Foul Committed' },
    { team: 'Valid Team', type: 'Foul Committed' }
  ];
  const res = teamFoulCounts(events);
  assert.equal(res.length, 1);
  assert.equal(res[0].team, 'Valid Team');
  assert.equal(res[0].committed, 1);
});

test('teams are sorted alphabetically ascending', () => {
  const events = [
    { team: 'Zeta FC', type: 'Foul Committed' },
    { team: 'Alpha FC', type: 'Foul Won' },
    { team: 'Beta FC', type: 'Foul Committed' }
  ];
  const res = teamFoulCounts(events);
  assert.deepEqual(
    res.map((r) => r.team),
    ['Alpha FC', 'Beta FC', 'Zeta FC']
  );
});

test('empty input array returns empty array', () => {
  assert.deepEqual(teamFoulCounts([]), []);
});

test('non-array inputs return empty array', () => {
  for (const input of [undefined, null, {}, 'string', 123, true]) {
    assert.deepEqual(teamFoulCounts(input), []);
  }
});

test('input events array and objects are not mutated', () => {
  const events = [
    { team: 'Team A', type: 'Foul Committed' },
    { team: 'Team B', type: 'Foul Won' }
  ];
  const clone = JSON.parse(JSON.stringify(events));
  teamFoulCounts(events);
  assert.deepEqual(events, clone);
});
