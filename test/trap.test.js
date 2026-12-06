'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');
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
