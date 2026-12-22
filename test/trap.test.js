'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');
const vm = require('node:vm');
const Trap = require('../trap.js');

const root = path.join(__dirname, '..');
const html = fs.readFileSync(path.join(root, 'trap', 'index.html'), 'utf8');
const engine = fs.readFileSync(path.join(root, 'trap.js'), 'utf8');
const home = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const attic = fs.readFileSync(path.join(root, 'attic', 'proof-demo.js'), 'utf8');

test('defaultValues attic mode uses 50 regardless of fill', () => {
  assert.deepEqual(Trap.defaultValues([{ id: 'kante' }], 75, 'attic'), { kante: 50 });
});

test('sandbox ranking follows statScore when invented weight is zero', () => {
  const view = Trap.deriveRanking(Trap.SANDBOX_PLAYERS, { name: 'קסם', weight: 0, values: { flash: 0, hold: 100 } });
  assert.equal(view.rows[0].name, 'כנף מבריקה');
  assert.equal(view.rows[0].score, 86);
  assert.ok(view.rows.every((row) => row.deltaRank === 0));
  assert.equal(view.swings.length, 0);
  assert.match(view.formula, /0\/100/);
});

test('invented feature plus weight flips who leads and reports jumps', () => {
  const values = {
    hold: 95, flash: 10, box: 15, cb: 80,
    am: 20, fb: 25, st2: 90, dm: 85
  };
  const view = Trap.deriveRanking(Trap.SANDBOX_PLAYERS, { name: 'נחישות שהמצאתי', weight: 80, values: values });
  assert.notEqual(view.rows[0].id, 'flash');
  assert.ok(view.rows[0].score > view.rows.find((row) => row.id === 'flash').score);
  const holder = view.rows.find((row) => row.id === 'hold');
  const flashy = view.rows.find((row) => row.id === 'flash');
  assert.ok(holder.deltaRank > 0);
  assert.ok(flashy.deltaRank < 0);
  assert.ok(view.swings.some((row) => row.id === 'hold' && row.deltaRank > 0));
  assert.ok(Math.abs(holder.deltaScore) > 0);
  assert.match(view.formula, /נחישות שהמצאתי/);
});

test('auto-fit manufactures a chosen winner and marks the control down', () => {
  const spec = Trap.autoFitInvented(Trap.SANDBOX_PLAYERS, 'st2', 75);
  const view = Trap.deriveRanking(Trap.SANDBOX_PLAYERS, spec);
  assert.equal(view.rows[0].id, 'st2');
  assert.equal(spec.values.st2, 95);
  assert.ok(Object.keys(spec.values).filter((id) => id !== 'st2').every((id) => spec.values[id] === 18));
  const report = Trap.evaluateFalsification({}, spec, { autoFitted: true, tunedAfterSeeingRank: true });
  assert.ok(report.failed >= 4);
  assert.equal(report.items.find((item) => item.id === 'controlUntouched').pass, false);
});

test('attic reconstruction uses archived hand-typed numbers, not a face model', () => {
  const kante = Trap.archivedHandFedScore(Trap.ATTIC_ARCHIVED_FEATURES.kante);
  const vardy = Trap.archivedHandFedScore(Trap.ATTIC_ARCHIVED_FEATURES.vardy);
  const flashy = Trap.archivedHandFedScore(Trap.ATTIC_ARCHIVED_FEATURES.flashy);
  assert.equal(kante, Trap.ATTIC_PLAYERS.find((p) => p.id === 'kante').archivedInvented);
  assert.ok(kante > flashy);
  assert.ok(vardy > flashy);
  assert.doesNotMatch(engine, /require\(['"]\.\/lib\/faceEnergyProfile/);
  assert.doesNotMatch(engine, /function faceEnergyProfile/);
  assert.doesNotMatch(engine + '\n' + html, /getUserMedia|face-api|mediapipe|jawScore|chinScore/i);
});

test('stats-only attic ranking keeps the control first; archived mix flips it', () => {
  const baseline = Trap.evaluateAtticWalkthrough({ weight: 0, values: { kante: 50, vardy: 50, flashy: 50 } });
  assert.equal(baseline.holds, false);
  assert.equal(baseline.rows[0].id, 'flashy');
  assert.match(baseline.proofLine, /נכשל/);

  const archived = Trap.evaluateAtticWalkthrough(Trap.archivedAtticSpec({ weight: 80 }));
  assert.equal(archived.holds, true);
  assert.equal(archived.usedArchive, true);
  assert.equal(archived.circular, true);
  assert.ok(archived.rows.find((row) => row.id === 'kante').rank < archived.rows.find((row) => row.id === 'flashy').rank);
  assert.ok(archived.rows.find((row) => row.id === 'vardy').rank < archived.rows.find((row) => row.id === 'flashy').rank);
  assert.match(archived.proofLine, /עבר/);
});

test('attic-style upside rewards low stats so the archived conclusion is almost automatic', () => {
  const spec = Trap.archivedAtticSpec({ weight: 100, mode: 'atticUpside' });
  const view = Trap.evaluateAtticWalkthrough(spec);
  assert.equal(view.holds, true);
  const control = view.rows.find((row) => row.id === 'flashy');
  const grinders = view.rows.filter((row) => row.role === 'grinder');
  assert.ok(grinders.every((row) => row.score > control.score));
  assert.ok(control.score < 40);
});

test('attic-style formula passes the proof for any feature values and says the formula did it', () => {
  const neutral = Trap.evaluateAtticWalkthrough({ weight: 0, values: { kante: 50, vardy: 50, flashy: 50 }, mode: 'atticUpside' });
  assert.equal(neutral.holds, true);
  assert.equal(neutral.usedArchive, false);
  assert.equal(neutral.formulaDriven, true);
  assert.equal(neutral.circular, true);
  assert.match(neutral.proofLine, /בכל ערך/);
  assert.doesNotMatch(neutral.proofLine, /מספרים שכוונו/);

  const rigged = Trap.evaluateAtticWalkthrough({ weight: 0, values: { kante: 0, vardy: 0, flashy: 100 }, mode: 'atticUpside' });
  assert.equal(rigged.holds, true);
  assert.equal(rigged.formulaDriven, true);

  const linear = Trap.evaluateAtticWalkthrough(Trap.archivedAtticSpec({ weight: 80 }));
  assert.equal(linear.holds, true);
  assert.equal(linear.formulaDriven, false);
  assert.match(linear.proofLine, /מספרים שכוונו/);
});

test('walkthrough steps reconstruct the repo history in order', () => {
  assert.equal(Trap.WALKTHROUGH_STEPS.length, 6);
  assert.equal(Trap.WALKTHROUGH_STEPS[0].id, 'conclusion-first');
  assert.equal(Trap.WALKTHROUGH_STEPS[5].id, 'why-nothing');
  assert.match(Trap.WALKTHROUGH_STEPS[2].body, /לא מדדו פנים/);
  assert.match(Trap.WALKTHROUGH_STEPS[4].body, /עבר/);
  assert.match(attic, /jawSquareness: 0\.85/);
  assert.match(attic, /Flashy Winger \(control\)/);
  assert.equal(Trap.ATTIC_ARCHIVED_FEATURES.kante.jawSquareness, 0.85);
  assert.equal(Trap.ATTIC_ARCHIVED_FEATURES.flashy.chinProjection, 0.3);
  assert.match(Trap.ATTIC_SOURCE.path, /attic\/proof-demo\.js/);
});

test('falsification checklist fails a post-hoc sandbox metric and stays honest about next season', () => {
  const spec = Trap.normalizeInventedSpec({
    name: 'ריבוע אופי',
    weight: 60,
    values: { hold: 90, flash: 10, box: 10, cb: 80, am: 15, fb: 20, st2: 85, dm: 80 }
  }, Trap.SANDBOX_PLAYERS);
  const report = Trap.evaluateFalsification({}, spec, {
    tunedAfterSeeingRank: true,
    sameSample: true,
    valuesHandTyped: true
  });
  assert.equal(report.total, 6);
  assert.ok(report.failed >= 4);
  const byId = Object.fromEntries(report.items.map((item) => [item.id, item]));
  assert.equal(byId.outOfSample.pass, false);
  assert.equal(byId.preregistered.pass, false);
  assert.equal(byId.nextSeason.pass, false);
  assert.equal(byId.featureTiming.pass, false);
  assert.equal(byId.independentMeasure.pass, false);
  assert.match(report.summary, /נכשל/);
});

test('learner can override inferred answers; only explicit yes counts as pass', () => {
  const failed = Trap.evaluateFalsification({ outOfSample: 'no' }, { weight: 0 }, {});
  assert.equal(failed.items.find((item) => item.id === 'outOfSample').pass, false);
  const passed = Trap.evaluateFalsification({
    outOfSample: 'yes',
    preregistered: 'yes',
    nextSeason: 'yes',
    featureTiming: 'yes',
    independentMeasure: 'yes',
    controlUntouched: 'yes'
  }, { weight: 0 }, { hasHoldout: true, hasNextSeason: true, valuesHandTyped: false });
  assert.equal(passed.passed, 6);
  assert.equal(passed.failed, 0);
});

test('homepage builder weights are treated as unregistered when they left 40/30/30', () => {
  const moved = Trap.homepageMetricContext({ grit: 70, involvement: 20, clutch: 10 });
  assert.equal(moved.tunedAfterSeeingRank, true);
  const def = Trap.homepageMetricContext({ grit: 40, involvement: 30, clutch: 30 });
  assert.equal(def.tunedAfterSeeingRank, false);
});

test('trap page is Hebrew RTL, linked from the homepage, and never scores faces', () => {
  assert.match(html, /lang="he"/);
  assert.match(html, /dir="rtl"/);
  assert.match(html, /מלכודת הפיצ['׳']רים המשכנעים/);
  assert.match(html, /הוסף פיצ['׳']ר/);
  assert.match(html, /הוכחה מעגלית/);
  assert.match(html, /מבחן ההפרכה/);
  assert.match(html, /attic\/proof-demo\.js/);
  assert.match(html, /לא מנתח פנים/);
  assert.doesNotMatch(html, /<img\b/i);
  assert.doesNotMatch(html, /https?:\/\//i);
  assert.match(home, /href="trap\/"/);
  assert.match(home, /מלכודת הפיצ['׳']רים המשכנעים/);
  assert.match(html, /button:disabled/);
  assert.match(html, /<a class="skip" href="#sandbox">דלגו לארגז הפיצ['׳]ר<\/a>/);
  assert.match(html, /<a class="skip" href="#circular">דלגו להוכחה מעגלית<\/a>/);
  assert.match(html, /<a class="skip" href="#falsify">דלגו למבחן ההפרכה<\/a>/);
  assert.match(html, /<nav class="toc" aria-label="מעבר לחלקי השיעור">/);
  assert.match(html, /<a href="#sandbox">1\. הוסף פיצ['׳]ר<\/a>/);
  assert.match(html, /<a href="#circular">2\. הוכחה מעגלית<\/a>/);
  assert.match(html, /<a href="#falsify">3\. מבחן ההפרכה<\/a>/);
});

test('trap walkthrough navigation exposes step labels, boundary disabled states, and slider valuetext', () => {
  assert.match(html, /aria-label="שלב '\s*\+\s*\(i \+ 1\)/);
  assert.match(html, /data-step="prev"'\s*\+\s*\(walkIndex === 0 \? ' disabled' : ''\)/);
  assert.match(html, /data-step="next"'\s*\+\s*\(walkIndex >= steps\.length - 1 \? ' disabled' : ''\)/);
  assert.match(html, /button\.disabled/);
  assert.match(html, /aria-valuetext="' \+ escapeHtml\(player\.name\) \+ ', ציון מומצא ' \+ val/);
  assert.match(html, /aria-valuetext="' \+ escapeHtml\(player\.name\) \+ ', פיצ\\['׳]ר מוקלד ' \+ val/);
});

test('trap runtime has no network, forms, or submission path', () => {
  const runtime = html + '\n' + engine;
  const forbidden = [
    /XMLHttpRequest/i, /sendBeacon/i, /WebSocket/i,
    /<form\b/i, /type=["']submit/i, /mailto:/i, /https?:\/\//i,
    /fetch\s*\(\s*['"`]https?:/i
  ];
  forbidden.forEach((pattern) => assert.doesNotMatch(runtime, pattern));
  assert.match(html, /ScoutAITrap/);
  assert.match(html, /class="skip"/);
  assert.match(html, /:focus-visible/);
});

test('per-player sliders are built once, then updated in place so a drag or arrow key keeps focus', () => {
  // The input handlers re-render on every step; rebuilding the rows would replace the slider under the pointer.
  const flat = html.replace(/\s+/g, ' ');
  [['valRoot', 'valueSliders', 'v-'], ['atticRoot', 'atticValueSliders', 'a-']].forEach(([name, id, prefix]) => {
    assert.ok(flat.includes('const ' + name + " = document.getElementById('" + id + "');"), name + ' is looked up once');
    assert.ok(flat.includes('if (!' + name + '.childElementCount) { ' + name + '.innerHTML ='), id + ' is built only when empty');
    assert.ok(flat.includes("syncRange('" + prefix + "' + player.id"), id + ' is updated in place');
    assert.ok(!flat.includes("getElementById('" + id + "').innerHTML"), id + ' is never rebuilt wholesale');
  });
  assert.match(html, /aria-valuenow="' \+ val \+ '"/);
});

test('trap UI exposes falsification reset buttons, dynamic button states, and accessible value labels', () => {
  assert.match(html, /<button id="resetLabSliders" class="secondary" type="button" disabled>איפוס משקלות מעבדה \(40\/30\/30\)<\/button>/);
  assert.match(html, /<button id="resetFalsify" class="secondary" type="button" disabled>איפוס תשובות למבחן ההפרכה<\/button>/);
  assert.match(html, /<button id="resetSandbox" class="secondary" type="button" disabled>איפוס ארגז<\/button>/);
  assert.match(html, /<button id="resetAttic" class="secondary" type="button" disabled>החזירו ל־50\/50\/50<\/button>/);
  assert.match(html, /resetLabSliders/);
  assert.match(html, /resetFalsify/);
  assert.match(html, /button:disabled/);
  assert.match(html, /aria-valuetext/);
  assert.match(html, /ארגז.*אופס לברירת המחדל/);
  assert.match(html, /מלכודת חיזוק החלשים הוחלה/);
  assert.match(html, /מספרי הארכיון הוחלו/);
  assert.match(html, /שחזור הארכיון אופס ל־50\/50\/50/);
  assert.match(html, /משקלות המעבדה אופסו ל־40\/30\/30/);
  assert.match(html, /תשובות מבחן ההפרכה אופסו/);
  assert.match(html, /איפוס כל נתוני ארגז/);
  assert.match(html, /boostBtn && boostBtn\.focus/);
  assert.match(html, /labGrit && labGrit\.focus/);
});

test('trap walkthrough step is announced and the no-movement state says what to do next', () => {
  assert.match(html, /id="walkRoot"\s+class="lesson"\s+role="region"\s+aria-live="polite"\s+aria-label="שלב ההוכחה המעגלית"/);
  assert.match(html, /<p class="notice">אין תזוזה בדירוג\. העלו את משקל הפיצ\\'ר או שנו ערכים בסליידרים/);
});

test('clamp returns lo for non-finite input', () => {
  assert.equal(Trap.clamp(NaN, 0, 100), 0);
  assert.equal(Trap.clamp(Infinity, 0, 100), 0);
  assert.equal(Trap.clamp(-Infinity, 0, 100), 0);
  assert.equal(Trap.clamp(undefined, 0, 100), 0);
});

test('clamp bounds values within [lo, hi]', () => {
  assert.equal(Trap.clamp(150, 0, 100), 100);
  assert.equal(Trap.clamp(-50, 0, 100), 0);
  assert.equal(Trap.clamp(50, 0, 100), 50);
  assert.equal(Trap.clamp(0, 0, 100), 0);
  assert.equal(Trap.clamp(100, 0, 100), 100);
});

test('mean returns 0 for empty array', () => {
  assert.equal(Trap.mean([]), 0);
  assert.equal(Trap.mean(null), 0);
  assert.equal(Trap.mean(undefined), 0);
});

test('round1 rounds to 1 decimal place', () => {
  assert.equal(Trap.round1(3.14159), 3.1);
  assert.equal(Trap.round1(2.999), 3.0);
  assert.equal(Trap.round1(0.015), 0.0); // Math.round(0.15) = 0
  assert.equal(Trap.round1(-1.5), -1.5);
});

test('round2 rounds to 2 decimal places', () => {
  assert.equal(Trap.round2(3.14159), 3.14);
  assert.equal(Trap.round2(2.9999), 3.0);
  assert.equal(Trap.round2(0.005), 0.01);
  assert.equal(Trap.round2(-1.512), -1.51);
});

test('defaultValues attic mode always returns 50', () => {
  assert.deepEqual(Trap.defaultValues([{ id: 'kante' }], 75, 'attic'), { kante: 50 });
  assert.deepEqual(Trap.defaultValues([], 75, 'attic'), {});
  assert.deepEqual(Trap.defaultValues([{ id: 'flash' }], 25, 'attic'), { flash: 50 });
});

test('defaultValues sandbox mode uses fill or default 50', () => {
  assert.deepEqual(Trap.defaultValues([{ id: 'kante' }], 75), { kante: 75 });
  assert.deepEqual(Trap.defaultValues([{ id: 'kante' }], 0), { kante: 0 });
  assert.deepEqual(Trap.defaultValues([{ id: 'kante' }], 100), { kante: 100 });
  assert.deepEqual(Trap.defaultValues([], 50), {});
  assert.deepEqual(Trap.defaultValues(null, 50), {});
  assert.deepEqual(Trap.defaultValues(undefined, 50), {});
});

test('normalizeInventedSpec with null spec returns weighted defaults', () => {
  const result = Trap.normalizeInventedSpec(null, Trap.SANDBOX_PLAYERS);
  assert.equal(result.name, 'פיצ\'ר מומצא');
  // When spec is null, weight clamps to 0 (clamp(undefined, 0, 100) → 0)
  assert.equal(result.weight, 0);
  assert.ok(Object.keys(result.values).length > 0);
});

test('normalizeInventedSpec with valid spec overrides defaults', () => {
  const result = Trap.normalizeInventedSpec({ name: 'test', weight: 80 }, Trap.SANDBOX_PLAYERS);
  assert.equal(result.name, 'test');
  assert.equal(result.weight, 80);
  assert.ok(Object.keys(result.values).length > 0);
});

test('normalizeInventedSpec with empty values object', () => {
  const result = Trap.normalizeInventedSpec({ name: 'test', weight: 50, values: {} }, Trap.SANDBOX_PLAYERS);
  assert.equal(result.name, 'test');
  assert.equal(result.weight, 50);
  assert.ok(Object.keys(result.values).length > 0);
});

test('normalizeInventedSpec with specific player values overrides defaults', () => {
  const result = Trap.normalizeInventedSpec({
    name: 'test',
    weight: 80,
    values: { hold: 90, flash: 10 }
  }, Trap.SANDBOX_PLAYERS);
  assert.equal(result.name, 'test');
  assert.equal(result.weight, 80);
  assert.equal(result.values.hold, 90);
  assert.equal(result.values.flash, 10);
  // Other players should have default values
  assert.ok(result.values.flash !== undefined);
});

test('inventedOf-like behavior through normalizeInSpec edge cases', () => {
  const spec = Trap.normalizeInventedSpec({
    name: 'test',
    weight: 100,
    values: { hold: 0, flash: 100, box: 50, cb: 25, am: 75, fb: 60, st2: 30, dm: 40 }
  }, Trap.SANDBOX_PLAYERS);
  const view = Trap.deriveRanking(Trap.SANDBOX_PLAYERS, spec);
  // With weight 100, invented values should dominate
  assert.ok(view.rows.length === 8);
});

test('rankRoster with empty players array', () => {
  const result = Trap.rankRoster([]);
  assert.deepEqual(result, []);
});

test('rankRoster with null players returns empty array', () => {
  const result = Trap.rankRoster(null);
  assert.deepEqual(result, []);
});

test('rankRoster with undefined players returns empty array', () => {
  const result = Trap.rankRoster(undefined);
  assert.deepEqual(result, []);
});

test('attachDeltas with no baseline', () => {
  const result = Trap.attachDeltas([{ id: 'kante' }]);
  assert.equal(result[0].baselineRank, null);
  assert.equal(result[0].baselineScore, null);
  assert.equal(result[0].deltaRank, 0);
  assert.equal(result[0].deltaScore, 0);
});

test('attachDeltas with matching baseline', () => {
  const result = Trap.attachDeltas([{ id: 'kante', rank: 1, score: 88 }],
    [{ id: 'kante', rank: 1, score: 88 }]);
  assert.equal(result[0].deltaRank, 0);
  assert.equal(result[0].deltaScore, 0);
});

test('attachDeltas with no matching baseline', () => {
  const result = Trap.attachDeltas([{ id: 'kante' }], [{ id: 'someone-else' }]);
  assert.equal(result[0].baselineRank, null);
  assert.equal(result[0].baselineScore, null);
  assert.equal(result[0].deltaRank, 0);
  assert.equal(result[0].deltaScore, 0);
});

test('rankingSwings with no swings', () => {
  const result = Trap.rankingSwings([]);
  assert.deepEqual(result, []);
});

test('rankingSwings with some swings', () => {
  const result = Trap.rankingSwings([
    { id: 'a', deltaRank: 1 },
    { id: 'b', deltaRank: -2 },
    { id: 'c', deltaRank: 0 }
  ]);
  assert.ok(result.length > 0);
  assert.ok(result.some((r) => r.deltaRank < 0));
});

test('deriveRanking with null players falls back to SANDBOX_PLAYERS', () => {
  const result = Trap.deriveRanking(null, { name: 'test', weight: 0, values: {} });
  assert.equal(result.rows.length, 8);
});

test('deriveRanking with undefined players falls back to SANDBOX_PLAYERS', () => {
  const result = Trap.deriveRanking(undefined, { name: 'test', weight: 0, values: {} });
  assert.equal(result.rows.length, 8);
});

test('evaluateFalsification with minimal answers object', () => {
  const result = Trap.evaluateFalsification({ outOfSample: 'yes' }, { weight: 0 });
  assert.equal(result.total, 6);
  assert.equal(result.passed, 1);
  assert.equal(result.failed, 5);
});

test('evaluateFalsification with all explicit yes answers and holdout', () => {
  const result = Trap.evaluateFalsification({
    outOfSample: 'yes',
    preregistered: 'yes',
    nextSeason: 'yes',
    featureTiming: 'yes',
    independentMeasure: 'yes',
    controlUntouched: 'yes'
  }, { weight: 0 }, { hasHoldout: true, hasNextSeason: true, valuesHandTyped: false });
  assert.equal(result.passed, 6);
  assert.equal(result.failed, 0);
});

test('evaluateFalsification with all explicit no answers', () => {
  const result = Trap.evaluateFalsification({
    outOfSample: 'no',
    preregistered: 'no',
    nextSeason: 'no',
    featureTiming: 'no',
    independentMeasure: 'no',
    controlUntouched: 'no'
  }, { weight: 0 }, { hasHoldout: true, hasNextSeason: true, valuesHandTyped: true });
  assert.equal(result.passed, 0);
  assert.equal(result.failed, 6);
});

test('autoFitInvented with custom weight', () => {
  const spec = Trap.autoFitInvented(Trap.SANDBOX_PLAYERS, 'flash', 90);
  const view = Trap.deriveRanking(Trap.SANDBOX_PLAYERS, spec);
  assert.equal(view.rows[0].id, 'flash');
  assert.equal(spec.values.flash, 95);
  const otherValues = Object.keys(spec.values).filter((id) => id !== 'flash');
  // autoFitInvented uses 18 for non-target players
  assert.ok(otherValues.every((id) => spec.values[id] === 18));
});

test('homepageMetricContext with all default values (40/30/30)', () => {
  const moved = Trap.homepageMetricContext({ grit: 40, involvement: 30, clutch: 30 });
  assert.equal(moved.tunedAfterSeeingRank, false);
  const notMoved = Trap.homepageMetricContext({ grit: 40, involvement: 30, clutch: 30 });
  assert.equal(notMoved.tunedAfterSeeingRank, false);
});

test('homepageMetricContext with any value changed tunes after seeing rank', () => {
  const moved = Trap.homepageMetricContext({ grit: 41, involvement: 30, clutch: 30 });
  assert.equal(moved.tunedAfterSeeingRank, true);
  const moved2 = Trap.homepageMetricContext({ grit: 40, involvement: 31, clutch: 30 });
  assert.equal(moved2.tunedAfterSeeingRank, true);
  const moved3 = Trap.homepageMetricContext({ grit: 40, involvement: 30, clutch: 31 });
  assert.equal(moved3.tunedAfterSeeingRank, true);
});

test('UMD wrapper assigns ScoutAITrap to the global when CommonJS is absent (trap.js line 4)', () => {
  const source = fs.readFileSync(path.join(root, 'trap.js'), 'utf8');
  const sandbox = {};
  vm.runInNewContext(source, sandbox, { filename: path.join(root, 'trap.js') });
  assert.ok(sandbox.ScoutAITrap);
  assert.equal(typeof sandbox.ScoutAITrap.clamp, 'function');
  assert.equal(sandbox.ScoutAITrap.clamp(150, 0, 100), 100);
  assert.equal(sandbox.ScoutAITrap.DEFAULT_INVENTED_NAME, Trap.DEFAULT_INVENTED_NAME);
  assert.equal(typeof sandbox.ScoutAITrap.normalizeInventedSpec, 'function');
});

test('clamp treats non-numeric, NaN and infinite input as lo', () => {
  assert.equal(Trap.clamp('abc', 0, 100), 0);
  assert.equal(Trap.clamp('12px', 0, 100), 0);
  assert.equal(Trap.clamp(NaN, 10, 20), 10);
  assert.equal(Trap.clamp(Infinity, 10, 20), 10);
  assert.equal(Trap.clamp(-Infinity, 10, 20), 10);
  assert.equal(Trap.clamp('Infinity', 0, 100), 0);
  assert.equal(Trap.clamp('-Infinity', 0, 100), 0);
  assert.equal(Trap.clamp(undefined, -5, 5), -5);
  assert.equal(Trap.clamp({}, 0, 100), 0);
});

test('clamp coerces numeric strings and bounds out-of-range values', () => {
  assert.equal(Trap.clamp('42', 0, 100), 42);
  assert.equal(Trap.clamp(' 75 ', 0, 100), 75);
  assert.equal(Trap.clamp('', 0, 100), 0);
  assert.equal(Trap.clamp(null, 0, 100), 0);
  assert.equal(Trap.clamp(null, 10, 20), 10);
  assert.equal(Trap.clamp([], 0, 100), 0);
  assert.equal(Trap.clamp([50], 0, 100), 50);
  assert.equal(Trap.clamp(true, 0, 100), 1);
  assert.equal(Trap.clamp(false, 0, 100), 0);
  assert.equal(Trap.clamp(5, 10, 20), 10);
  assert.equal(Trap.clamp(25, 10, 20), 20);
  assert.equal(Trap.clamp(15, 10, 20), 15);
  assert.equal(Trap.clamp(1e9, 0, 100), 100);
  assert.equal(Trap.clamp(-1e9, 0, 100), 0);
});

test('round1 and round2 coerce strings and propagate NaN and Infinity', () => {
  assert.equal(Trap.round1(2.25), 2.3);
  assert.equal(Trap.round1('2.25'), 2.3);
  assert.equal(Trap.round2('2.25'), 2.25);
  assert.ok(Number.isNaN(Trap.round1(NaN)));
  assert.ok(Number.isNaN(Trap.round1('abc')));
  assert.ok(Number.isNaN(Trap.round2(undefined)));
  assert.equal(Trap.round1(Infinity), Infinity);
  assert.equal(Trap.round2(-Infinity), -Infinity);
});

test('mean ignores non-finite entries and treats null and empty string as 0', () => {
  assert.equal(Trap.mean([10, 20, 30]), 20);
  assert.equal(Trap.mean(['10', '20']), 15);
  assert.equal(Trap.mean([10, 'x', NaN, Infinity, -Infinity]), 10);
  assert.equal(Trap.mean([null, 10]), 5);
  assert.equal(Trap.mean(['', 10]), 5);
  assert.equal(Trap.mean([undefined, 10]), 10);
  assert.equal(Trap.mean(), 0);
  assert.equal(Trap.mean([NaN, 'abc']), 0);
});

test('archivedHandFedScore handles empty and non-numeric feature maps', () => {
  assert.equal(Trap.archivedHandFedScore({}), 0);
  assert.equal(Trap.archivedHandFedScore(null), 0);
  assert.equal(Trap.archivedHandFedScore(undefined), 0);
  assert.equal(Trap.archivedHandFedScore({ a: 0.5, b: 1 }), 75);
  assert.equal(Trap.archivedHandFedScore({ a: 'x', b: 1 }), 100);
  assert.equal(Trap.archivedHandFedScore({ a: NaN, b: 0.5 }), 50);
});

test('defaultValues clamps non-finite and out-of-range fill values', () => {
  const one = [{ id: 'a' }];
  assert.deepEqual(Trap.defaultValues(one, NaN), { a: 0 });
  assert.deepEqual(Trap.defaultValues(one, Infinity), { a: 0 });
  assert.deepEqual(Trap.defaultValues(one, -Infinity), { a: 0 });
  assert.deepEqual(Trap.defaultValues(one, 'abc'), { a: 0 });
  assert.deepEqual(Trap.defaultValues(one, '75'), { a: 75 });
  assert.deepEqual(Trap.defaultValues(one, 150), { a: 100 });
  assert.deepEqual(Trap.defaultValues(one, -5), { a: 0 });
  assert.deepEqual(Trap.defaultValues(one, null), { a: 50 });
  assert.deepEqual(Trap.defaultValues(one, undefined), { a: 50 });
});

test('defaultValues only the exact attic mode ignores fill', () => {
  const one = [{ id: 'a' }];
  assert.deepEqual(Trap.defaultValues(one, NaN, 'attic'), { a: 50 });
  assert.deepEqual(Trap.defaultValues(one, 75, 'attic'), { a: 50 });
  assert.deepEqual(Trap.defaultValues(one, 75, 'Attic'), { a: 75 });
  assert.deepEqual(Trap.defaultValues(one, 75, 'atticUpside'), { a: 75 });
  assert.deepEqual(Trap.defaultValues(one, 75, 'linear'), { a: 75 });
  assert.deepEqual(Trap.defaultValues(null, NaN), {});
  assert.deepEqual(Trap.defaultValues(undefined, 75, 'attic'), {});
});

test('normalizeInventedSpec clamps weight from non-finite and out-of-range input', () => {
  const one = [{ id: 'a' }];
  assert.equal(Trap.normalizeInventedSpec({ weight: NaN }, one).weight, 0);
  assert.equal(Trap.normalizeInventedSpec({ weight: Infinity }, one).weight, 0);
  assert.equal(Trap.normalizeInventedSpec({ weight: -Infinity }, one).weight, 0);
  assert.equal(Trap.normalizeInventedSpec({ weight: 'abc' }, one).weight, 0);
  assert.equal(Trap.normalizeInventedSpec({ weight: undefined }, one).weight, 0);
  assert.equal(Trap.normalizeInventedSpec({ weight: null }, one).weight, 0);
  assert.equal(Trap.normalizeInventedSpec({}, one).weight, 0);
  assert.equal(Trap.normalizeInventedSpec({ weight: -20 }, one).weight, 0);
  assert.equal(Trap.normalizeInventedSpec({ weight: 150 }, one).weight, 100);
  assert.equal(Trap.normalizeInventedSpec({ weight: '80' }, one).weight, 80);
  assert.equal(Trap.normalizeInventedSpec({ weight: 33.36 }, one).weight, 33.4);
  assert.equal(Trap.normalizeInventedSpec({ weight: 0 }, one).weight, 0);
  assert.equal(Trap.normalizeInventedSpec({ weight: 100 }, one).weight, 100);
});

test('normalizeInventedSpec keeps only the exact atticUpside mode', () => {
  const one = [{ id: 'a' }];
  assert.equal(Trap.normalizeInventedSpec({ mode: 'atticUpside' }, one).mode, 'atticUpside');
  assert.equal(Trap.normalizeInventedSpec({ mode: 'linear' }, one).mode, 'linear');
  assert.equal(Trap.normalizeInventedSpec({ mode: 'attic' }, one).mode, 'linear');
  assert.equal(Trap.normalizeInventedSpec({ mode: 'AtticUpside' }, one).mode, 'linear');
  assert.equal(Trap.normalizeInventedSpec({ mode: 'ATTICUPSIDE' }, one).mode, 'linear');
  assert.equal(Trap.normalizeInventedSpec({ mode: '' }, one).mode, 'linear');
  assert.equal(Trap.normalizeInventedSpec({ mode: ' atticUpside' }, one).mode, 'linear');
  assert.equal(Trap.normalizeInventedSpec({ mode: undefined }, one).mode, 'linear');
  assert.equal(Trap.normalizeInventedSpec({ mode: null }, one).mode, 'linear');
  assert.equal(Trap.normalizeInventedSpec({ mode: 42 }, one).mode, 'linear');
  assert.equal(Trap.normalizeInventedSpec({}, one).mode, 'linear');
  assert.equal(Trap.normalizeInventedSpec(null, one).mode, 'linear');
});

test('normalizeInventedSpec normalizes missing and long names', () => {
  const one = [{ id: 'a' }];
  assert.equal(Trap.normalizeInventedSpec({}, one).name, Trap.DEFAULT_INVENTED_NAME);
  assert.equal(Trap.normalizeInventedSpec({ name: '' }, one).name, Trap.DEFAULT_INVENTED_NAME);
  assert.equal(Trap.normalizeInventedSpec({ name: null }, one).name, Trap.DEFAULT_INVENTED_NAME);
  assert.equal(Trap.normalizeInventedSpec({ name: undefined }, one).name, Trap.DEFAULT_INVENTED_NAME);
  assert.equal(Trap.normalizeInventedSpec(null, one).name, Trap.DEFAULT_INVENTED_NAME);
  assert.equal(Trap.normalizeInventedSpec({ name: 0 }, one).name, '0');
  assert.equal(Trap.normalizeInventedSpec({ name: 123 }, one).name, '123');
  const long = Trap.normalizeInventedSpec({ name: 'x'.repeat(100) }, one);
  assert.equal(long.name.length, 80);
  assert.equal(long.name, 'x'.repeat(80));
});

test('normalizeInventedSpec clamps per-player values and keeps 50 for missing ones', () => {
  const result = Trap.normalizeInventedSpec({
    weight: 50,
    values: { hold: 150, flash: -5, box: NaN, cb: Infinity, am: 'abc', fb: '85.26', st2: null, dm: undefined }
  }, Trap.SANDBOX_PLAYERS);
  assert.equal(result.values.hold, 100);
  assert.equal(result.values.flash, 0);
  assert.equal(result.values.box, 0);
  assert.equal(result.values.cb, 0);
  assert.equal(result.values.am, 0);
  assert.equal(result.values.fb, 85.3);
  assert.equal(result.values.st2, 50);
  assert.equal(result.values.dm, 50);
});

test('normalizeInventedSpec ignores non-object values and falls back to the sandbox roster', () => {
  const fromString = Trap.normalizeInventedSpec({ weight: 10, values: 'nope' }, Trap.SANDBOX_PLAYERS);
  assert.ok(Object.values(fromString.values).every((value) => value === 50));
  const fromNumber = Trap.normalizeInventedSpec({ weight: 10, values: 42 }, Trap.SANDBOX_PLAYERS);
  assert.ok(Object.values(fromNumber.values).every((value) => value === 50));
  const fromNull = Trap.normalizeInventedSpec({ weight: 10, values: null }, Trap.SANDBOX_PLAYERS);
  assert.ok(Object.values(fromNull.values).every((value) => value === 50));
  assert.equal(Object.keys(Trap.normalizeInventedSpec({ weight: 10 }, []).values).length, 8);
  assert.equal(Object.keys(Trap.normalizeInventedSpec({ weight: 10 }, null).values).length, 8);
  assert.equal(Object.keys(Trap.normalizeInventedSpec({ weight: 10 }, undefined).values).length, 8);
  const noSpec = Trap.normalizeInventedSpec(null, null);
  assert.equal(noSpec.weight, 0);
  assert.equal(Object.keys(noSpec.values).length, 8);
  assert.ok(Object.values(noSpec.values).every((value) => value === 50));
});

test('invented lookup prefers the spec value over archivedInvented (via atticStyleUpside)', () => {
  // With statScore 0 and no momentumRaw the attic score is round(sqrt(invented * 100)).
  const player = { id: 'p', statScore: 0, archivedInvented: 64 };
  assert.equal(Trap.atticStyleUpside(player, { values: { p: 81 } }), 90);
  assert.equal(Trap.atticStyleUpside(player, { values: { p: '81' } }), 90);
  assert.equal(Trap.atticStyleUpside(player, { values: { p: 150 } }), 100);
  assert.equal(Trap.atticStyleUpside(player, { values: { p: -20 } }), 0);
});

test('invented lookup falls back to archivedInvented when the spec value is missing or non-finite (trap.js line 214)', () => {
  const player = { id: 'p', statScore: 0, archivedInvented: 64 };
  assert.equal(Trap.atticStyleUpside(player, { values: {} }), 80);
  assert.equal(Trap.atticStyleUpside(player, { values: { other: 100 } }), 80);
  assert.equal(Trap.atticStyleUpside(player, { values: { p: NaN } }), 80);
  assert.equal(Trap.atticStyleUpside(player, { values: { p: 'abc' } }), 80);
  assert.equal(Trap.atticStyleUpside(player, { values: { p: Infinity } }), 80);
  assert.equal(Trap.atticStyleUpside(player, { values: { p: undefined } }), 80);
  const stringArchived = { id: 'p', statScore: 0, archivedInvented: '81' };
  assert.equal(Trap.atticStyleUpside(stringArchived, { values: {} }), 90);
});

test('invented lookup returns the default 50 when spec and archive are both unusable (trap.js line 215)', () => {
  assert.equal(Trap.atticStyleUpside({ id: 'p', statScore: 0 }, { values: {} }), 71);
  assert.equal(Trap.atticStyleUpside({ id: 'p', statScore: 0, archivedInvented: NaN }, { values: { p: 'abc' } }), 71);
  assert.equal(Trap.atticStyleUpside({ id: 'p', statScore: 0, archivedInvented: 'abc' }, { values: {} }), 71);
  assert.equal(Trap.atticStyleUpside({ id: 'p', statScore: 0, archivedInvented: Infinity }, { values: { p: Infinity } }), 71);
});

test('invented lookup treats null spec and archive values as 0 and a missing spec as 0', () => {
  const player = { id: 'p', statScore: 0, archivedInvented: 81 };
  assert.equal(Trap.atticStyleUpside(player, { values: { p: null } }), 0);
  assert.equal(Trap.atticStyleUpside(player, null), 0);
  assert.equal(Trap.atticStyleUpside(player, undefined), 0);
  assert.equal(Trap.atticStyleUpside(player, {}), 0);
  const nullArchived = { id: 'p', statScore: 0, archivedInvented: null };
  assert.equal(Trap.atticStyleUpside(nullArchived, { values: {} }), 0);
});

test('atticStyleUpside uses momentumRaw when finite and falls back to invented otherwise', () => {
  const base = { id: 'p', statScore: 0 };
  assert.equal(Trap.atticStyleUpside({ id: 'p', statScore: 0, momentumRaw: 0 }, { values: { p: 100 } }), 74);
  assert.equal(Trap.atticStyleUpside({ id: 'p', statScore: 0, momentumRaw: 'abc' }, { values: { p: 100 } }), 100);
  assert.equal(Trap.atticStyleUpside(base, { values: { p: 100 } }), 100);
  assert.equal(Trap.atticStyleUpside({ id: 'p', statScore: 0, momentumRaw: '100' }, { values: { p: 0 } }), 67);
  assert.equal(Trap.atticStyleUpside({ id: 'p', statScore: 100, momentumRaw: 100 }, { values: { p: 100 } }), 0);
  assert.equal(Trap.atticStyleUpside({ id: 'p', statScore: 75 }, { values: { p: 64 } }), 40);
});

test('linearScore follows the clamped weight for non-finite and out-of-range weights', () => {
  const player = { id: 'a', statScore: 80 };
  assert.equal(Trap.linearScore(player, { weight: 0, values: { a: 0 } }), 80);
  assert.equal(Trap.linearScore(player, { weight: NaN, values: { a: 0 } }), 80);
  assert.equal(Trap.linearScore(player, { weight: Infinity, values: { a: 0 } }), 80);
  assert.equal(Trap.linearScore(player, { weight: -50, values: { a: 0 } }), 80);
  assert.equal(Trap.linearScore(player, { weight: 150, values: { a: 30 } }), 30);
  assert.equal(Trap.linearScore(player, { weight: 25, values: { a: 40 } }), 70);
  assert.equal(Trap.linearScore({ id: 'a', statScore: '80' }, { weight: 100, values: { a: '40' } }), 40);
});

test('playerScore dispatches on the normalized mode and ignores weight in attic mode', () => {
  const player = { id: 'a', statScore: 50, momentumRaw: 100 };
  assert.equal(Trap.playerScore(player, { weight: 0, values: { a: 100 }, mode: 'linear' }), 50);
  assert.equal(Trap.playerScore(player, { weight: 0, values: { a: 100 }, mode: 'atticUpside' }), 71);
  assert.equal(Trap.playerScore(player, { weight: 100, values: { a: 100 }, mode: 'atticUpside' }), 71);
  assert.equal(Trap.playerScore(player, { weight: 0, values: { a: 100 }, mode: 'anything-else' }), 50);
  assert.equal(Trap.playerScore(player, { weight: 0, values: { a: 100 } }), 50);
  assert.equal(Trap.playerScore({ id: 'a', statScore: 72 }, undefined), 72);
  assert.equal(Trap.playerScore({ id: 'a', statScore: 72 }, null), 72);
  assert.equal(Trap.playerScore({ id: 'a', statScore: 72 }, {}), 72);
});

test('rankRoster and deriveRanking handle missing specs and empty rosters', () => {
  assert.deepEqual(Trap.rankRoster([], null), []);
  assert.deepEqual(Trap.rankRoster(null, null), []);
  const byStat = Trap.rankRoster(Trap.SANDBOX_PLAYERS, undefined);
  assert.equal(byStat[0].id, 'flash');
  assert.equal(byStat[byStat.length - 1].id, 'st2');
  const empty = Trap.deriveRanking([], { weight: 50 });
  assert.deepEqual(empty.rows, []);
  assert.deepEqual(empty.baseline, []);
  assert.deepEqual(empty.swings, []);
  assert.equal(empty.leader, null);
  assert.equal(empty.baselineLeader, null);
  assert.equal(Trap.deriveRanking().rows.length, 8);
  assert.equal(Trap.deriveRanking().leader.id, 'flash');
});

test('attachDeltas, rankingSwings and atticConclusionHolds handle empty and missing input', () => {
  assert.deepEqual(Trap.attachDeltas(null, null), []);
  assert.deepEqual(Trap.attachDeltas(undefined, undefined), []);
  assert.deepEqual(Trap.attachDeltas([], [{ id: 'x', rank: 1, score: 1 }]), []);
  assert.deepEqual(Trap.rankingSwings(null), []);
  assert.deepEqual(Trap.rankingSwings(undefined), []);
  assert.deepEqual(Trap.rankingSwings([{ deltaRank: 0 }, { deltaRank: 0 }]), []);
  assert.equal(Trap.atticConclusionHolds(null), false);
  assert.equal(Trap.atticConclusionHolds([]), false);
  assert.equal(Trap.atticConclusionHolds([{ role: 'control', score: 10 }]), false);
  assert.equal(Trap.atticConclusionHolds([{ role: 'control', score: 10 }, { role: 'grinder', score: 20 }]), false);
});

test('atticConclusionHolds needs every grinder strictly above the control', () => {
  const holds = [
    { role: 'control', score: 50 },
    { role: 'grinder', score: 60 },
    { role: 'grinder', score: 70 }
  ];
  assert.equal(Trap.atticConclusionHolds(holds), true);
  const tied = [
    { role: 'control', score: 50 },
    { role: 'grinder', score: 50 },
    { role: 'grinder', score: 70 }
  ];
  assert.equal(Trap.atticConclusionHolds(tied), false);
  const byName = [
    { name: 'Flashy Winger (control)', score: 10 },
    { role: 'grinder', score: 20 },
    { role: 'grinder', score: 30 }
  ];
  assert.equal(Trap.atticConclusionHolds(byName), true);
});

test('rankRoster breaks score ties by Hebrew name order with sequential ranks', () => {
  const roster = [
    { id: 'b', name: 'בית', statScore: 60 },
    { id: 'a', name: 'אלף', statScore: 60 },
    { id: 'g', name: 'גימל', statScore: 60 }
  ];
  const rows = Trap.rankRoster(roster, { weight: 0 });
  assert.deepEqual(rows.map((row) => row.name), ['אלף', 'בית', 'גימל']);
  assert.deepEqual(rows.map((row) => row.rank), [1, 2, 3]);
  assert.ok(rows.every((row) => row.score === 60));
  assert.equal(Trap.deriveRanking(roster, { weight: 0 }).leader.name, 'אלף');
});

test('rankRoster breaks blended-score ties by name and rankingSwings orders by absolute swing', () => {
  const roster = [
    { id: 'hi', name: 'בית', statScore: 80 },
    { id: 'lo', name: 'אלף', statScore: 0 }
  ];
  const rows = Trap.rankRoster(roster, { weight: 50, values: { hi: 0, lo: 80 } });
  assert.equal(rows[0].id, 'lo');
  assert.equal(rows[1].id, 'hi');
  assert.ok(rows.every((row) => row.score === 40));
  const swings = Trap.rankingSwings([
    { id: 'a', deltaRank: 2 },
    { id: 'b', deltaRank: -2 },
    { id: 'c', deltaRank: 1 }
  ]);
  assert.deepEqual(swings.map((row) => row.id), ['a', 'b', 'c']);
});

test('formula, archived spec, auto-fit and falsification helpers handle missing input', () => {
  assert.match(Trap.formatInventedFormula(null), /0\/100/);
  assert.match(Trap.formatInventedFormula({ mode: 'atticUpside' }), /√/);
  assert.match(Trap.formatInventedFormula({ mode: 'nope', weight: 20, name: 'בדיקה' }), /20\/100/);
  assert.equal(Trap.archivedAtticSpec().weight, 80);
  assert.equal(Trap.archivedAtticSpec({ weight: null }).weight, 80);
  assert.equal(Trap.archivedAtticSpec({ weight: NaN }).weight, 0);
  assert.equal(Trap.archivedAtticSpec({ weight: 150 }).weight, 100);
  assert.equal(Trap.archivedAtticSpec({ mode: 'atticUpside' }).mode, 'atticUpside');
  assert.equal(Trap.archivedAtticSpec({ mode: '' }).mode, 'linear');
  const fitted = Trap.autoFitInvented(null, 'hold');
  assert.equal(fitted.values.hold, 95);
  assert.equal(fitted.weight, 70);
  assert.ok(Object.keys(fitted.values).filter((id) => id !== 'hold').every((id) => fitted.values[id] === 18));
  assert.ok(Object.values(Trap.autoFitInvented(Trap.SANDBOX_PLAYERS, 'missing').values).every((value) => value === 18));
  assert.equal(Trap.autoFitInvented(Trap.SANDBOX_PLAYERS, 'hold', NaN).weight, 0);
  const untouched = Trap.evaluateAtticWalkthrough();
  assert.equal(untouched.holds, false);
  assert.equal(untouched.rows[0].id, 'flashy');
});

test('builder context, falsification answers and homepage context handle missing input', () => {
  const context = Trap.inferBuilderContext(null, null);
  assert.equal(context.featureName, Trap.DEFAULT_INVENTED_NAME);
  assert.equal(context.weight, 0);
  assert.equal(context.differentiated, false);
  assert.equal(context.tunedAfterSeeingRank, false);
  assert.equal(context.sameSample, true);
  assert.equal(context.valuesHandTyped, true);
  assert.equal(Trap.inferBuilderContext({ weight: 0, values: { hold: 90 } }, {}).tunedAfterSeeingRank, false);
  assert.equal(Trap.inferBuilderContext({ weight: 10, values: { hold: 90 } }, {}).tunedAfterSeeingRank, true);
  const inferred = Trap.inferFalsificationAnswers(null);
  assert.equal(inferred.outOfSample, 'no');
  assert.equal(inferred.preregistered, 'unknown');
  assert.equal(inferred.nextSeason, 'no');
  assert.equal(inferred.independentMeasure, 'no');
  assert.equal(Trap.evaluateFalsification(null, null, null).total, 6);
  assert.equal(Trap.evaluateFalsification(null, null, null).failed, 6);
  assert.equal(Trap.homepageMetricContext(null).tunedAfterSeeingRank, true);
  assert.equal(Trap.homepageMetricContext({}).tunedAfterSeeingRank, true);
  assert.equal(Trap.homepageMetricContext({ grit: '40', involvement: '30', clutch: '30' }).tunedAfterSeeingRank, false);
});
