const assert = require('node:assert/strict');
const test = require('node:test');

const BB = require('../basketball.js');

function parse(csv, extra) {
  return BB.parseBasketballCsv(csv, Object.assign({ attested: true }, extra || {}));
}

test('DRB-only file warns rebounds are computed from defensive rebounds alone', () => {
  const parsed = parse('Player,Team,MP,DRB,PTS\nA,X,500,200,400\nB,Y,600,250,500\n');
  assert.equal(parsed.ok, true);
  assert.equal(parsed.players.length, 2);
  assert.ok(parsed.warnings.some((w) => w.includes('ולא TRB')));
  assert.ok(parsed.warnings.some((w) => w.includes('מחושב מריבאונד הגנה בלבד')));
});

test('same player name on same team warns and keeps every row', () => {
  const parsed = parse('Player,Team,MP,PTS\nA,X,500,200\nA,X,400,150\nB,Y,600,300\n');
  assert.equal(parsed.ok, true);
  assert.equal(parsed.players.length, 3);
  assert.deepEqual(
    parsed.players.map((p) => p.name),
    ['A', 'A', 'B']
  );
  const dup = parsed.warnings.filter((w) => w.includes('שם שחקן חוזר באותה קבוצה'));
  assert.equal(dup.length, 1);
  assert.ok(dup[0].includes('A'));
});

test('same player name on different teams does not warn about duplicates', () => {
  const parsed = parse('Player,Team,MP,PTS\nA,X,500,200\nA,Y,400,150\n');
  assert.equal(parsed.ok, true);
  assert.equal(
    parsed.warnings.some((w) => w.includes('שם שחקן חוזר באותה קבוצה')),
    false
  );
});

test('three rows for same name and team still warn once', () => {
  const parsed = parse('Player,Team,MP,PTS\nA,X,500,200\nA,X,400,150\nA,X,300,100\nB,Y,600,300\n');
  assert.equal(parsed.ok, true);
  assert.equal(parsed.players.length, 4);
  const dup = parsed.warnings.filter((w) => w.includes('שם שחקן חוזר באותה קבוצה'));
  assert.equal(dup.length, 1);
});

test('per-game rows without G stay per-game while others become totals', () => {
  const csv = 'Player,Team,G,MP,PTS,AST\nA,X,30,32.0,20.0,5.0\nB,Y,,10.0,4.0,1.0\nC,Z,0,12.0,6.0,2.0\n';
  const parsed = parse(csv);
  assert.equal(parsed.ok, true);
  assert.equal(parsed.perGame, true);
  assert.equal(parsed.players[0].minutes, 960);
  assert.equal(parsed.players[0].points, 600);
  assert.equal(parsed.players[1].games, undefined);
  assert.equal(parsed.players[1].minutes, 10);
  assert.equal(parsed.players[1].points, 4);
  assert.equal(parsed.players[2].games, 0);
  assert.equal(parsed.players[2].minutes, 12);
  assert.equal(parsed.players[2].points, 6);
  assert.ok(parsed.warnings.some((w) => w.includes('בלי מספר משחקים (G) ולכן נשארו כממוצע למשחק')));
  assert.ok(parsed.warnings.some((w) => w.includes('B, C')));
});

test('per-game file where every row has G does not warn about missing G', () => {
  const parsed = parse('Player,Team,G,MP,PTS\nA,X,30,32.0,20.0\nB,Y,10,10.0,4.0\n');
  assert.equal(parsed.ok, true);
  assert.equal(parsed.perGame, true);
  assert.equal(parsed.players[1].minutes, 100);
  assert.equal(parsed.players[1].points, 40);
  assert.equal(
    parsed.warnings.some((w) => w.includes('בלי מספר משחקים')),
    false
  );
});

test('aggregateGameLines sums extra columns across games per player', () => {
  const out = BB.aggregateGameLines([
    { name: 'A', team: 'X', round: 1, minutes: 30, points: 10, extra: { Touches: 5, Gestures: 2 } },
    { name: 'A', team: 'X', round: 2, minutes: 32, points: 12, extra: { Touches: 3, Gestures: 1 } },
    { name: 'B', team: 'Y', round: 1, minutes: 28, points: 8 }
  ]);
  assert.deepEqual(out, [
    { name: 'A', games: 2, team: 'X', minutes: 62, points: 22, extra: { Touches: 8, Gestures: 3 }, teamCount: 1 },
    { name: 'B', games: 1, team: 'Y', minutes: 28, points: 8, teamCount: 1 }
  ]);
});

test('aggregateGameLines creates extra on a later game when first game has none', () => {
  const out = BB.aggregateGameLines([
    { name: 'A', team: 'X', round: 1, minutes: 30, points: 10 },
    { name: 'A', team: 'X', round: 2, minutes: 30, points: 10, extra: { Touches: 7 } }
  ]);
  assert.deepEqual(out, [
    { name: 'A', games: 2, team: 'X', minutes: 60, points: 20, extra: { Touches: 7 }, teamCount: 1 }
  ]);
});

test('aggregateGameLines handles empty input, zero minutes and null extra', () => {
  assert.deepEqual(BB.aggregateGameLines([]), []);
  const out = BB.aggregateGameLines([{ name: 'A', team: 'X', round: 1, minutes: 0, points: 0, extra: { Touches: 4 } }]);
  assert.deepEqual(out, [
    { name: 'A', games: 0, team: 'X', minutes: 0, points: 0, extra: { Touches: 4 }, teamCount: 1 }
  ]);
  const noExtra = BB.aggregateGameLines([{ name: 'A', team: 'X', round: 1, minutes: 10, extra: null }]);
  assert.equal('extra' in noExtra[0], false);
  assert.equal(noExtra[0].games, 1);
});

test('positionGroup falls back to word matching when no code token matches', () => {
  assert.equal(BB.positionGroup('pg'), 'G');
  assert.equal(BB.positionGroup('guards'), 'G');
  assert.equal(BB.positionGroup('centres'), 'C');
  assert.equal(BB.positionGroup('forwards'), 'F');
  assert.equal(BB.positionGroup('wingman'), 'F');
  assert.equal(BB.positionGroup('קלע'), 'G');
  assert.equal(BB.positionGroup('פיבוט'), 'C');
  assert.equal(BB.positionGroup('כנף'), 'F');
});

test('positionGroup returns the fallback group for unmatched, empty and null inputs', () => {
  assert.equal(BB.positionGroup('Unknown'), 'OT');
  assert.equal(BB.positionGroup('MVP'), 'OT');
  assert.equal(BB.positionGroup('123'), 'OT');
  assert.equal(BB.positionGroup(''), 'OT');
  assert.equal(BB.positionGroup('   '), 'OT');
  assert.equal(BB.positionGroup(null), 'OT');
  assert.equal(BB.positionGroup(undefined), 'OT');
});

test('assignFolds splits by player under four teams deterministically by id', () => {
  const split = BB.assignFolds([
    { team: 'X', id: 'A|X' },
    { team: 'Y', id: 'B|Y' }
  ]);
  assert.equal(split.by, 'player');
  assert.equal(split.fold({ id: 'A' }), 'train');
  assert.equal(split.fold({ id: 'B' }), 'test');
  assert.equal(split.fold({ id: 'a' }), 'train');
  assert.equal(split.fold({ id: 'A' }), 'train');
});

test('assignFolds player fold handles empty and missing ids', () => {
  const split = BB.assignFolds([]);
  assert.equal(split.by, 'player');
  assert.equal(split.fold({}), 'test');
  assert.equal(split.fold({ id: '' }), 'test');
  assert.equal(split.fold({ id: null }), 'test');
  assert.equal(split.fold({ id: undefined }), 'test');
});

test('assignFolds uses team folds at four teams and falls back for unknown teams', () => {
  const rows = [
    { team: 'Alpha', id: 'A|Alpha' },
    { team: 'Beta', id: 'B|Beta' },
    { team: 'Gamma', id: 'C|Gamma' },
    { team: 'Delta', id: 'D|Delta' }
  ];
  const split = BB.assignFolds(rows);
  assert.equal(split.by, 'team');
  const folds = rows.map((r) => split.fold(r));
  assert.equal(folds.filter((f) => f === 'train').length, 2);
  assert.equal(folds.filter((f) => f === 'test').length, 2);
  assert.equal(split.fold({ team: 'Alpha', id: 'whatever' }), split.fold({ team: 'Alpha', id: 'other' }));
  assert.equal(split.fold({ team: 'Unknown', id: 'A' }), 'train');
  assert.equal(split.fold({ team: 'TOT', id: 'B' }), 'test');
  assert.equal(split.fold({ team: '', id: 'a' }), 'train');
});

test('assignFolds stays in player mode at exactly three teams including TOT rows', () => {
  const split = BB.assignFolds([
    { team: 'Alpha', id: 'A' },
    { team: 'Beta', id: 'B' },
    { team: 'Gamma', id: 'C' },
    { team: 'TOT', id: 'D' },
    { team: 'Alpha', id: 'E' }
  ]);
  assert.equal(split.by, 'player');
});
