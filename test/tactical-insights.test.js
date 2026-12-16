const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const test = require('node:test');
const TI = require('../src/lib/tactical-insights.js');

function makeRule(id, priority, conditions, message) {
  return { id, priority, conditions, message: message || `Insight for ${id}: {minutes}` };
}

function writeRulesFile(contents) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'tactical-insights-'));
  const file = path.join(dir, 'rules.json');
  fs.writeFileSync(file, typeof contents === 'string' ? contents : JSON.stringify(contents), 'utf8');
  return file;
}

test('shipped rules file loads and validates with at least 6 rules', () => {
  const rules = TI.loadRules();
  assert.ok(Array.isArray(rules));
  assert.ok(rules.length >= 6);
  const ids = new Set();
  for (const rule of rules) {
    assert.equal(typeof rule.id, 'string');
    assert.ok(rule.id.length > 0);
    assert.equal(typeof rule.priority, 'number');
    assert.ok(Array.isArray(rule.conditions) && rule.conditions.length > 0);
    assert.equal(typeof rule.message, 'string');
    assert.ok(!ids.has(rule.id));
    ids.add(rule.id);
    for (const condition of rule.conditions) {
      assert.ok(TI.ALLOWED_FIELDS.includes(condition.field));
      assert.ok(TI.ALLOWED_OPERATORS.includes(condition.operator));
    }
  }
  const onDisk = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'data', 'tactical_insights.json'), 'utf8'));
  assert.equal(onDisk.version, 1);
  assert.equal(onDisk.rules.length, rules.length);
});

test('shipped rules produce the expected insights for a struggling midfielder', () => {
  const player = {
    position: 'Midfielder',
    minutes: 60,
    goals: 1,
    assists: 0,
    shots: 1,
    passAccuracy: 60,
    turnovers: 4,
    tackles: 0,
    interceptions: 0,
    distanceKm: 11
  };
  const insights = TI.buildInsights(player, TI.loadRules());
  assert.deepEqual(
    insights.map((item) => item.ruleId),
    ['low-pass-accuracy', 'high-turnovers', 'low-defensive-actions']
  );
  assert.ok(insights[0].message.includes('60%'));
  assert.ok(insights[1].message.includes('4'));
});

test('buildInsights returns at most 3 insights', () => {
  const rules = [1, 2, 3, 4, 5].map((n) =>
    makeRule(`rule-${n}`, n, [{ field: 'minutes', operator: 'gte', value: 1 }])
  );
  const insights = TI.buildInsights({ minutes: 90 }, rules);
  assert.equal(insights.length, 3);
  assert.equal(TI.MAX_INSIGHTS, 3);
});

test('insights are ordered by priority, then by rule id for ties', () => {
  const rules = [
    makeRule('b-tie', 10, [{ field: 'minutes', operator: 'gte', value: 1 }]),
    makeRule('last', 30, [{ field: 'minutes', operator: 'gte', value: 1 }]),
    makeRule('first', 1, [{ field: 'minutes', operator: 'gte', value: 1 }]),
    makeRule('a-tie', 10, [{ field: 'minutes', operator: 'gte', value: 1 }])
  ];
  const narrowed = rules.filter((rule) => rule.id !== 'last');
  assert.deepEqual(
    TI.buildInsights({ minutes: 90 }, narrowed).map((item) => item.ruleId),
    ['first', 'a-tie', 'b-tie']
  );
  const single = [rules[1], rules[0], rules[2]];
  assert.deepEqual(
    TI.buildInsights({ minutes: 90 }, single).map((item) => item.ruleId),
    ['first', 'b-tie', 'last']
  );
});

test('a field outside the whitelist is rejected by validation and ignored by buildInsights', () => {
  const bad = makeRule('bad-field', 1, [{ field: 'speed', operator: 'gt', value: 30 }]);
  const good = makeRule('good', 2, [{ field: 'minutes', operator: 'gte', value: 1 }]);
  assert.deepEqual(
    TI.buildInsights({ minutes: 90, speed: 99 }, [bad, good]).map((item) => item.ruleId),
    ['good']
  );
  assert.equal(TI.isValidRule(bad), false);
  const file = writeRulesFile({ version: 1, rules: [bad] });
  assert.throws(() => TI.loadRules(file), /whitelist/);
});

test('an unknown operator is rejected by validation and ignored by buildInsights', () => {
  const bad = makeRule('bad-operator', 1, [{ field: 'minutes', operator: 'contains', value: 9 }]);
  const good = makeRule('good', 2, [{ field: 'minutes', operator: 'gte', value: 1 }]);
  assert.deepEqual(
    TI.buildInsights({ minutes: 90 }, [bad, good]).map((item) => item.ruleId),
    ['good']
  );
  assert.equal(TI.isValidRule(bad), false);
  const file = writeRulesFile({ version: 1, rules: [bad] });
  assert.throws(() => TI.loadRules(file), /operator/);
  const malformed = writeRulesFile('{not json');
  assert.throws(() => TI.loadRules(malformed), /not valid JSON/);
  const wrongShape = writeRulesFile({ version: 1, rules: 'nope' });
  assert.throws(() => TI.loadRules(wrongShape), /rules array/);
});

test('the module source contains no dynamic code execution', () => {
  const source = fs.readFileSync(path.join(__dirname, '..', 'src', 'lib', 'tactical-insights.js'), 'utf8');
  assert.equal(source.includes('eval'), false);
  assert.equal(source.includes('Function'), false);
  assert.doesNotMatch(source, /new\s+Function/);
});

test('missing or non-numeric player fields make the condition false, not an error', () => {
  const condition = [{ field: 'passAccuracy', operator: 'lt', value: 75 }];
  const rules = [makeRule('passing', 1, condition, 'Low at {passAccuracy}')];
  assert.deepEqual(TI.buildInsights({ minutes: 60 }, rules), []);
  assert.deepEqual(TI.buildInsights({ passAccuracy: '60' }, rules), []);
  assert.deepEqual(TI.buildInsights({ passAccuracy: Number.NaN }, rules), []);
  assert.deepEqual(TI.buildInsights({ passAccuracy: null }, rules), []);
  assert.deepEqual(TI.buildInsights({ passAccuracy: 60 }, rules), [
    { ruleId: 'passing', message: 'Low at 60' }
  ]);
});

test('invalid player input returns an empty array and never throws', () => {
  const rules = TI.loadRules();
  for (const player of [null, undefined, 42, 'player', true, []]) {
    assert.deepEqual(TI.buildInsights(player, rules), []);
  }
  assert.deepEqual(TI.buildInsights({ minutes: 90 }, null), []);
  assert.deepEqual(TI.buildInsights({ minutes: 90 }, 'rules'), []);
  assert.deepEqual(TI.buildInsights({ minutes: 90 }, [null, 7, {}]), []);
});

test('buildInsights is pure: it mutates neither the player nor the rules', () => {
  const player = { minutes: 90, passAccuracy: 60, turnovers: 5 };
  const rules = [
    makeRule('z-last', 20, [{ field: 'turnovers', operator: 'gte', value: 3 }], 'Turnovers {turnovers}'),
    makeRule('a-first', 10, [{ field: 'passAccuracy', operator: 'lt', value: 75 }], 'Passing {passAccuracy}')
  ];
  const playerBefore = JSON.parse(JSON.stringify(player));
  const rulesBefore = JSON.parse(JSON.stringify(rules));
  const insights = TI.buildInsights(player, rules);
  assert.deepEqual(
    insights.map((item) => item.ruleId),
    ['a-first', 'z-last']
  );
  assert.deepEqual(player, playerBefore);
  assert.deepEqual(rules, rulesBefore);
  assert.deepEqual(
    rules.map((rule) => rule.id),
    ['z-last', 'a-first']
  );
});

test('message placeholders are filled only from whitelisted player fields', () => {
  const sneaky = makeRule('sneaky', 1, [{ field: 'minutes', operator: 'gte', value: 1 }], 'Hello {name}');
  assert.equal(TI.isValidRule(sneaky), false);
  assert.deepEqual(TI.buildInsights({ minutes: 90, name: 'Noa' }, [sneaky]), []);
  const honest = makeRule('honest', 1, [{ field: 'minutes', operator: 'gte', value: 1 }], 'Played {minutes} minutes');
  assert.deepEqual(TI.buildInsights({ minutes: 90 }, [honest]), [
    { ruleId: 'honest', message: 'Played 90 minutes' }
  ]);
});

test('eq, ne and in operators match string fields such as position', () => {
  const rules = [
    makeRule('forward-quiet', 1, [
      { field: 'position', operator: 'in', value: ['Forward', 'Striker'] },
      { field: 'shots', operator: 'eq', value: 0 }
    ]),
    makeRule('not-goalkeeper', 2, [{ field: 'position', operator: 'ne', value: 'Goalkeeper' }], 'Outfield {position}')
  ];
  assert.deepEqual(
    TI.buildInsights({ position: 'Forward', shots: 0 }, rules).map((item) => item.ruleId),
    ['forward-quiet', 'not-goalkeeper']
  );
  assert.deepEqual(TI.buildInsights({ position: 'Goalkeeper', shots: 0 }, rules), []);
  assert.deepEqual(
    TI.buildInsights({ position: 'Forward', shots: '0' }, rules).map((item) => item.ruleId),
    ['not-goalkeeper']
  );
});
