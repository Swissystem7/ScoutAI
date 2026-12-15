'use strict';

const assert = require('node:assert/strict');
const test = require('node:test');
const {
  assignFold,
  parseUserDataset,
  validateMetric
} = require('../demo.js');

const BOM = String.fromCharCode(0xFEFF);
const emptyFile = { ok: false, errors: ['הקובץ ריק'], players: [], provenance: null };
const invalidJson = { ok: false, errors: ['JSON לא תקין'], players: [], provenance: null };
const licenceRefused = {
  ok: false,
  errors: ['סמנו שאישרתם שיש לכם רישיון להריץ את הקובץ מקומית.'],
  players: [],
  provenance: null
};
const noPlayers = { ok: false, errors: ['אין שחקנים עם שדה name'], players: [], provenance: null };

const GRIT_ONLY_GROUPS = {
  grit: 100,
  involvement: 0,
  clutch: 0,
  minMinutes: 0,
  outcomeId: 'assists',
  splitId: 'groups'
};

function preparedRow(id, team, grit, assists) {
  return {
    id: id,
    name: id,
    team: team,
    minutes: 900,
    counts: { assists: assists },
    components: { grit: grit, involvement: 0, clutch: 0 }
  };
}

function alignedRows(prefix, team, count) {
  const rows = [];
  for (let i = 0; i < count; i += 1) {
    rows.push(preparedRow(prefix + (i + 1), team, (i + 1) * 10, i + 1));
  }
  return rows;
}

function reversedRows(prefix, team, count) {
  const rows = [];
  for (let i = 0; i < count; i += 1) {
    rows.push(preparedRow(prefix + (i + 1), team, (count - i) * 10, i + 1));
  }
  return rows;
}

test('assignFold hash split follows the player key hash, not the World Cup group', () => {
  assert.equal(assignFold({ id: 'a' }, 'hash'), 'train');
  assert.equal(assignFold({ id: 'b' }, 'hash'), 'test');
  assert.equal(assignFold({ id: 'abd' }, 'hash'), 'train');
  assert.equal(assignFold({ id: 'abc' }, 'hash'), 'test');
  assert.equal(assignFold({ id: 'a', team: 'Brazil' }, 'hash'), 'train');
  assert.equal(assignFold({ id: 'b', team: 'France' }, 'hash'), 'test');
  assert.equal(assignFold({ name: 'A', team: 'France' }, 'hash'), 'test');
  assert.equal(assignFold({ name: 'A', team: 'France' }, 'groups'), 'train');
  assert.equal(assignFold({ name: 'A', team: 'Brazil' }, 'hash'), 'train');
  assert.equal(assignFold({ name: 'A', team: 'Brazil' }, 'groups'), 'test');
});

test('assignFold hash split never returns unassigned and tolerates nullish players', () => {
  assert.equal(assignFold(null, 'hash'), 'test');
  assert.equal(assignFold(undefined, 'hash'), 'test');
  assert.equal(assignFold({}, 'hash'), 'test');
  assert.equal(assignFold({ name: '', team: '' }, 'hash'), 'test');
  const seen = new Set();
  for (let i = 0; i < 40; i += 1) {
    const fold = assignFold({ id: 'p' + i }, 'hash');
    assert.ok(fold === 'train' || fold === 'test', 'fold for p' + i);
    assert.equal(assignFold({ id: 'p' + i }, 'hash'), fold);
    seen.add(fold);
  }
  assert.deepEqual(Array.from(seen).sort(), ['test', 'train']);
  assert.equal(assignFold({ name: 'X', team: 'Nowhere' }, 'groups'), 'unassigned');
});

test('assignFold groups split throws for a null player while hash split does not', () => {
  assert.throws(() => assignFold(null, 'groups'), TypeError);
  assert.equal(assignFold(null, 'hash'), 'test');
});

test('validateMetric hash split assigns every player and labels the split', () => {
  const rows = [
    preparedRow('a', 'Brazil', 30, 3),
    preparedRow('b', 'France', 10, 1),
    preparedRow('c', 'Nowhere', 20, 2),
    preparedRow('d', 'Nowhere', 40, 4)
  ];
  const byOptions = validateMetric(rows, GRIT_ONLY_GROUPS, { splitId: 'hash', outcomeId: 'assists' });
  assert.equal(byOptions.splitId, 'hash');
  assert.equal(byOptions.splitLabel, 'פיצול דטרמיניסטי לפי שם (לא לפי קבוצה)');
  assert.equal(byOptions.train.n, 2);
  assert.equal(byOptions.test.n, 2);
  assert.equal(byOptions.unassigned, 0);
  const bySpec = validateMetric(rows, {
    grit: 100,
    involvement: 0,
    clutch: 0,
    minMinutes: 0,
    outcomeId: 'assists',
    splitId: 'hash'
  });
  assert.equal(bySpec.splitId, 'hash');
  assert.equal(bySpec.train.n, 2);
  assert.equal(bySpec.test.n, 2);
  assert.equal(bySpec.unassigned, 0);
});

test('validateMetric verdict flags a test sample smaller than 20 players', () => {
  const rows = alignedRows('train-', 'France', 3).concat(alignedRows('test-', 'Brazil', 2));
  const report = validateMetric(rows, GRIT_ONLY_GROUPS);
  assert.equal(report.test.n, 2);
  assert.equal(report.train.rho, 1);
  assert.equal(report.test.rho, 1);
  assert.equal(report.rhoDrop, 0);
  assert.equal(report.splitLabel, 'בתים A–D אימון, E–H מבחן — אותו מונדיאל 2018');
  assert.match(report.verdict, /מדגם המבחן קטן/);
  assert.doesNotMatch(report.verdict, /חשד להתאמת-יתר למדגם/);
});

test('validateMetric small-sample note turns off at exactly 20 test players', () => {
  const nineteen = validateMetric(
    alignedRows('train-', 'France', 3).concat(alignedRows('test-', 'Brazil', 19)),
    GRIT_ONLY_GROUPS
  );
  assert.equal(nineteen.test.n, 19);
  assert.match(nineteen.verdict, /מדגם המבחן קטן/);
  const twenty = validateMetric(
    alignedRows('train-', 'France', 3).concat(alignedRows('test-', 'Brazil', 20)),
    GRIT_ONLY_GROUPS
  );
  assert.equal(twenty.test.n, 20);
  assert.doesNotMatch(twenty.verdict, /מדגם המבחן קטן/);
  assert.match(twenty.verdict, /הוא קשר סטטיסטי/);
  assert.ok(twenty.verdict.startsWith('זו אינה עונה חדשה.'));
});

test('validateMetric verdict flags train rho at least 0.2 above test rho', () => {
  const rows = alignedRows('train-', 'France', 3).concat(reversedRows('test-', 'Brazil', 20));
  const report = validateMetric(rows, GRIT_ONLY_GROUPS);
  assert.equal(report.train.n, 3);
  assert.equal(report.test.n, 20);
  assert.equal(report.train.rho, 1);
  assert.equal(report.test.rho, -1);
  assert.equal(report.rhoDrop, 2);
  assert.match(report.verdict, /חשד להתאמת-יתר למדגם/);
  assert.doesNotMatch(report.verdict, /מדגם המבחן קטן/);
});

test('validateMetric verdict omits the rho-drop note when train and test rho match', () => {
  const rows = alignedRows('train-', 'France', 3).concat(alignedRows('test-', 'Brazil', 20));
  const report = validateMetric(rows, GRIT_ONLY_GROUPS);
  assert.equal(report.train.rho, 1);
  assert.equal(report.test.rho, 1);
  assert.equal(report.rhoDrop, 0);
  assert.doesNotMatch(report.verdict, /חשד להתאמת-יתר למדגם/);
});

test('validateMetric verdict notes missing Spearman when the test fold has under two players', () => {
  const trainOnly = validateMetric(alignedRows('train-', 'France', 3), GRIT_ONLY_GROUPS);
  assert.equal(trainOnly.test.n, 0);
  assert.equal(trainOnly.test.rho, null);
  assert.equal(trainOnly.rhoDrop, null);
  assert.match(trainOnly.verdict, /אין מספיק שחקנים לחישוב Spearman במבחן/);
  assert.doesNotMatch(trainOnly.verdict, /חשד להתאמת-יתר למדגם/);
  const rows = alignedRows('train-', 'France', 3).concat(alignedRows('test-', 'Brazil', 1));
  const oneTest = validateMetric(rows, GRIT_ONLY_GROUPS);
  assert.equal(oneTest.test.n, 1);
  assert.equal(oneTest.test.rho, null);
  assert.equal(oneTest.rhoDrop, null);
  assert.match(oneTest.verdict, /אין מספיק שחקנים לחישוב Spearman במבחן/);
});

test('validateMetric verdict calls a weak test rho weak when both folds agree', () => {
  const rows = reversedRows('train-', 'France', 3).concat(reversedRows('test-', 'Brazil', 20));
  const report = validateMetric(rows, GRIT_ONLY_GROUPS);
  assert.equal(report.train.rho, -1);
  assert.equal(report.test.rho, -1);
  assert.equal(report.rhoDrop, 0);
  assert.match(report.verdict, /ρ במבחן חלש/);
  assert.doesNotMatch(report.verdict, /חשד להתאמת-יתר למדגם/);
  assert.doesNotMatch(report.verdict, /מדגם המבחן קטן/);
});

test('parseUserDataset rejects empty, whitespace, BOM-only and nullish text as an empty file', () => {
  const inputs = ['', '   ', '\n\t\r\n ', BOM, BOM + '  \n', null, undefined];
  inputs.forEach(input => assert.deepEqual(parseUserDataset(input), emptyFile));
  assert.deepEqual(parseUserDataset('', null), emptyFile);
  assert.deepEqual(parseUserDataset(null, {}), emptyFile);
});

test('parseUserDataset rejects malformed JSON text', () => {
  const inputs = ['{', '{invalid', '{"players":', '[1,', '[broken', '{"a":}', '  {bad json', BOM + '{broken'];
  inputs.forEach(input => assert.deepEqual(parseUserDataset(input), invalidJson));
});

test('parseUserDataset reports no named players for JSON datasets without a players array', () => {
  const inputs = ['{"foo":1}', '{"players":"nope"}', '{"players":null}', '{"players":42}', '{"players":{}}'];
  inputs.forEach(input => assert.deepEqual(parseUserDataset(input, { attested: true }), noPlayers));
  assert.deepEqual(parseUserDataset('{"foo":1}'), licenceRefused);
});

test('parseUserDataset reports no named players for empty or nameless player lists', () => {
  const inputs = ['[]', '{"players":[]}', '[{"minutes":90}]', '[null]', '{"players":[{"minutes":90}]}'];
  inputs.forEach(input => assert.deepEqual(parseUserDataset(input, { attested: true }), noPlayers));
  assert.deepEqual(parseUserDataset('[]'), licenceRefused);
});
