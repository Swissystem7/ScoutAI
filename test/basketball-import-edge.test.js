'use strict';

const assert = require('node:assert/strict');
const test = require('node:test');

const BB = require('../basketball.js');

function parse(csv, extra) {
  return BB.parseBasketballCsv(csv, Object.assign({ attested: true }, extra || {}));
}

const HEAD = 'name,team,minutes,points,assists,turnovers,fga,rebounds,offRebounds,defRebounds';

function row(name, team, minutes, points) {
  return [name, team, minutes, points, 50, 20, 200, 100, 20, 80].join(',');
}

function names(parsed) {
  return parsed.players.map((p) => p.name);
}

test('empty or whitespace-only input is rejected with one error', () => {
  ['', ' \n\t ', null].forEach((input) => {
    const parsed = parse(input);
    assert.equal(parsed.ok, false);
    assert.equal(parsed.errors.length, 1);
    assert.equal(parsed.warnings.length, 0);
    assert.equal(parsed.players.length, 0);
    assert.match(parsed.errors[0], /ריק/);
  });
});

test('JSON-looking input is rejected as not CSV', () => {
  ['{"name":"A"}', '[1,2,3]', '  {"a":1}'].forEach((input) => {
    const parsed = parse(input);
    assert.equal(parsed.ok, false);
    assert.equal(parsed.errors.length, 1);
    assert.equal(parsed.warnings.length, 0);
    assert.equal(parsed.players.length, 0);
    assert.match(parsed.errors[0], /CSV/);
  });
});

test('semicolon file with decimal commas parses decimal numbers', () => {
  const head = HEAD.split(',').join(';');
  const lines = [
    head,
    'A;X;800,5;300,5;50;20;200;100;20;80',
    'B;Y;700,25;200,25;40;15;150;90;15;75'
  ];
  const parsed = parse(lines.join('\n'));
  assert.equal(parsed.ok, true);
  assert.equal(parsed.errors.length, 0);
  assert.equal(parsed.warnings.length, 0);
  assert.equal(parsed.players[0].minutes, 800.5);
  assert.equal(parsed.players[0].points, 300.5);
  assert.equal(parsed.players[1].minutes, 700.25);
  assert.equal(parsed.players[1].points, 200.25);
  const hinted = parse('sep=;\n' + lines.join('\n'));
  assert.equal(hinted.ok, true);
  assert.equal(hinted.errors.length, 0);
  assert.equal(hinted.players[0].points, 300.5);
});

test('missing player-name column lists the headers that were found', () => {
  const parsed = parse('team,minutes,points\nX,800,300\nY,700,200\n');
  assert.equal(parsed.ok, false);
  assert.equal(parsed.errors.length, 1);
  assert.equal(parsed.warnings.length, 0);
  assert.equal(parsed.players.length, 0);
  assert.match(parsed.errors[0], /Player/);
  assert.ok(parsed.errors[0].includes('team'));
  assert.ok(parsed.errors[0].includes('minutes'));
  assert.ok(parsed.errors[0].includes('points'));
});

test('duplicate column header keeps the first copy and warns once', () => {
  const head = 'name,team,minutes,points,points,assists,turnovers,fga,rebounds,offRebounds,defRebounds';
  const lines = [head, 'A,X,800,300,999,50,20,200,100,20,80', 'B,Y,700,200,888,40,15,150,90,15,75'];
  const parsed = parse(lines.join('\n'));
  assert.equal(parsed.ok, true);
  assert.equal(parsed.errors.length, 0);
  assert.equal(parsed.warnings.length, 1);
  assert.match(parsed.warnings[0], /כפולות/);
  assert.ok(parsed.warnings[0].includes('points'));
  assert.equal(parsed.players[0].points, 300);
  assert.equal(parsed.players[1].points, 200);
  assert.equal(parsed.columns.filter((c) => c === 'points').length, 1);
});

test('row with an empty name is skipped with one error', () => {
  const lines = [
    HEAD,
    row('A', 'X', 800, 300),
    ',Y,700,200,50,20,200,100,20,80',
    row('B', 'Y', 700, 200)
  ];
  const parsed = parse(lines.join('\n'));
  assert.equal(parsed.ok, true);
  assert.equal(parsed.errors.length, 1);
  assert.match(parsed.errors[0], /חסר שם/);
  assert.ok(parsed.errors[0].includes('שורה 3'));
  assert.equal(parsed.warnings.length, 0);
  assert.deepEqual(names(parsed), ['A', 'B']);
});

test('summary and totals rows are skipped, not scored as players', () => {
  const lines = [
    HEAD,
    row('A', 'X', 800, 300),
    'Team Totals,,2100,700,50,20,200,100,20,80',
    'Total,,2100,700,50,20,200,100,20,80',
    row('B', 'Y', 700, 200)
  ];
  const parsed = parse(lines.join('\n'));
  assert.equal(parsed.ok, true);
  assert.equal(parsed.errors.length, 0);
  assert.equal(parsed.warnings.length, 1);
  assert.match(parsed.warnings[0], /סיכום/);
  assert.ok(parsed.warnings[0].includes('Team Totals'));
  assert.ok(parsed.warnings[0].includes('Total'));
  assert.deepEqual(names(parsed), ['A', 'B']);
});

test('unclosed quote drops that record with one error', () => {
  const lines = [
    HEAD,
    row('A', 'X', 800, 300),
    row('B', 'Y', 700, 200),
    '"Bad,Y,700,200,50,20,200,100,20,80'
  ];
  const parsed = parse(lines.join('\n'));
  assert.equal(parsed.ok, true);
  assert.equal(parsed.errors.length, 1);
  assert.match(parsed.errors[0], /מירכאה/);
  assert.ok(parsed.errors[0].includes('שורה 4'));
  assert.equal(parsed.warnings.length, 0);
  assert.deepEqual(names(parsed), ['A', 'B']);
});

test('same player pasted twice in one team warns and keeps both rows', () => {
  const lines = [
    HEAD,
    row('A', 'X', 800, 300),
    row('A', 'X', 700, 200),
    row('B', 'Y', 600, 100)
  ];
  const parsed = parse(lines.join('\n'));
  assert.equal(parsed.ok, true);
  assert.equal(parsed.errors.length, 0);
  assert.equal(parsed.warnings.length, 1);
  assert.match(parsed.warnings[0], /חוזר/);
  assert.ok(parsed.warnings[0].includes('A'));
  assert.deepEqual(names(parsed), ['A', 'A', 'B']);
  assert.deepEqual(parsed.players.map((p) => p.points), [300, 200, 100]);
  const mixed = [
    HEAD,
    row('A', 'X', 800, 300),
    row('A', 'Y', 700, 200),
    row('B', 'Y', 600, 100)
  ];
  const other = parse(mixed.join('\n'));
  assert.equal(other.errors.length, 0);
  assert.equal(other.warnings.length, 0);
  assert.equal(other.players.length, 3);
});

test('extra stat column in a game log is summed across rows per player', () => {
  const head = 'round,name,team,minutes,points,assists,turnovers,fga,rebounds,offRebounds,defRebounds,touches';
  const lines = [
    head,
    '1,A,X,30,20,5,2,15,8,2,6,10',
    '2,A,X,32,10,3,1,9,6,1,5,15',
    '1,B,Y,25,8,2,1,7,4,1,3,5',
    '2,B,Y,25,12,4,2,10,7,2,5,7'
  ];
  const parsed = parse(lines.join('\n'));
  assert.equal(parsed.ok, true);
  assert.equal(parsed.errors.length, 0);
  assert.equal(parsed.warnings.length, 2);
  assert.deepEqual(parsed.lines, ['touches']);
  assert.deepEqual(parsed.gameLog.rounds, [1, 2]);
  assert.equal(parsed.gameLog.lines.length, 4);
  const a = parsed.players.find((p) => p.name === 'A');
  const b = parsed.players.find((p) => p.name === 'B');
  assert.equal(a.minutes, 62);
  assert.equal(a.points, 30);
  assert.equal(a.assists, 8);
  assert.equal(a.games, 2);
  assert.equal(a.extra.touches, 25);
  assert.equal(b.minutes, 50);
  assert.equal(b.points, 20);
  assert.equal(b.extra.touches, 12);
  assert.ok(parsed.warnings.some((w) => w.includes('touches')));
  assert.ok(parsed.warnings.some((w) => /משחק-משחק/.test(w)));
});

test('aggregateGameLines sums standard and extra fields and counts played games', () => {
  const totals = BB.aggregateGameLines([
    { name: 'A', team: 'X', round: 1, minutes: 30, points: 20, extra: { touches: 10, reach: 1.5 } },
    { name: 'A', team: 'Y', round: 2, minutes: 32, points: 10, extra: { touches: 15 } },
    { name: 'B', team: 'Y', round: 1, minutes: 25, points: 8, extra: { touches: 5 } },
    { name: 'C', team: 'Z', round: 1, minutes: 0, points: 0 }
  ]);
  const a = totals.find((p) => p.name === 'A');
  const b = totals.find((p) => p.name === 'B');
  const c = totals.find((p) => p.name === 'C');
  assert.deepEqual(totals.map((p) => p.name), ['A', 'B', 'C']);
  assert.equal(a.team, 'Y');
  assert.equal(a.teamCount, 2);
  assert.equal(a.games, 2);
  assert.equal(a.minutes, 62);
  assert.equal(a.points, 30);
  assert.equal(a.extra.touches, 25);
  assert.equal(a.extra.reach, 1.5);
  assert.equal(b.games, 1);
  assert.equal(b.extra.touches, 5);
  assert.equal(c.games, 0);
  assert.equal(c.minutes, 0);
});

test('player with zero games in a per-game file is left unscaled and named', () => {
  const head = 'name,team,games,minutes,points,assists,turnovers,fga,rebounds,offRebounds,defRebounds';
  const lines = [
    head,
    'A,X,30,32,20,5,2,15,8,2,6',
    'B,Y,0,10,4,1,1,4,3,1,2'
  ];
  const parsed = parse(lines.join('\n'));
  assert.equal(parsed.ok, true);
  assert.equal(parsed.perGame, true);
  assert.equal(parsed.errors.length, 0);
  assert.equal(parsed.warnings.length, 2);
  const a = parsed.players.find((p) => p.name === 'A');
  const b = parsed.players.find((p) => p.name === 'B');
  assert.equal(a.games, 30);
  assert.equal(a.minutes, 960);
  assert.equal(a.points, 600);
  assert.equal(b.games, 0);
  assert.equal(b.minutes, 10);
  assert.equal(b.points, 4);
  assert.ok(parsed.warnings.some((w) => /ממוצעים למשחק/.test(w)));
  assert.ok(parsed.warnings.some((w) => /בלי מספר משחקים/.test(w) && w.includes('B')));
});
