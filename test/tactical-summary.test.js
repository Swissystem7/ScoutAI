'use strict';

const assert = require('node:assert/strict');
const test = require('node:test');
const {
  DEFAULT_METRIC,
  buildInsights,
  buildLesson,
  createStore,
  loadLabSources,
  normalizeInsightsContent
} = require('../demo.js');

const CONTENT = {
  version: 1,
  templates: [
    { id: 'mid', title: 'דוח קשר', applies_to: ['MF'], body: '{name} ({team}) צבר {grit} ב-Grit. {insights}' },
    { id: 'all', title: 'דוח כללי', body: '{name}: {insights}' }
  ],
  rules: [
    { id: 'press', text: 'לוחץ הרבה יחסית לעמדה שלו.', when: [{ field: 'components.grit', op: '>=', value: 70 }] },
    {
      id: 'raw',
      text: 'הרבה לחיצות ל-90.',
      when: [{ field: 'components.raw.pressures90', op: '>', value: 10 }],
      applies_to: ['MF']
    },
    { id: 'fw-only', text: 'חוק לחלוץ בלבד.', when: [{ field: 'minutes', op: '>=', value: 0 }], applies_to: ['FW'] },
    { id: 'minutes', text: 'שיחק הרבה.', when: [{ field: 'minutes', op: '>=', value: 100 }] },
    { id: 'fourth', text: 'חוק רביעי.', when: [{ field: 'score', op: '>=', value: 0 }] }
  ]
};

const ROW = {
  name: 'Kante',
  team: 'France',
  position: 'CM',
  positionGroup: 'MF',
  minutes: 500,
  score: 60,
  rank: 3,
  deltaRank: null,
  components: { grit: 80, involvement: 40, clutch: 10, raw: { pressures90: 15 } }
};

test('buildInsights picks the first template for the position group and at most 3 rules in file order', () => {
  const result = buildInsights(ROW, CONTENT);
  assert.equal(result.template.id, 'mid');
  assert.deepEqual(
    result.insights.map((i) => i.id),
    ['press', 'raw', 'minutes']
  );
  assert.equal(result.body, 'Kante (France) צבר 80 ב-Grit. לוחץ הרבה יחסית לעמדה שלו. הרבה לחיצות ל-90. שיחק הרבה.');
});

test('buildInsights falls back to a template with no applies_to and skips rules for other groups', () => {
  const result = buildInsights(Object.assign({}, ROW, { positionGroup: 'DF' }), CONTENT);
  assert.equal(result.template.id, 'all');
  assert.ok(!result.insights.some((i) => i.id === 'raw' || i.id === 'fw-only'));
});

test('buildInsights returns null when no rule holds, the row is missing or the content is unusable', () => {
  const low = Object.assign({}, ROW, { minutes: 10, score: -1, components: { grit: 1, raw: { pressures90: 0 } } });
  assert.equal(buildInsights(low, CONTENT), null);
  assert.equal(buildInsights(null, CONTENT), null);
  assert.equal(buildInsights(ROW, null), null);
  assert.equal(buildInsights(ROW, { templates: [], rules: CONTENT.rules }), null);
});

test('normalizeInsightsContent drops malformed rules and templates instead of running them', () => {
  const bad = {
    templates: [
      { id: 'x', title: 'ok', body: '{name} {evil}' },
      { id: 'y', title: '<b>t</b>', body: '{name}' },
      { id: 'z', title: 'good', body: '{name}: {insights}', applies_to: ['XX'] },
      { id: 'ok', title: 'good', body: '{name}: {insights}' }
    ],
    rules: [
      { id: 'a', text: 'ok', when: [{ field: 'constructor', op: '>=', value: 1 }] },
      { id: 'b', text: 'ok', when: [{ field: 'score', op: '=>', value: 1 }] },
      { id: 'c', text: 'ok', when: [{ field: 'score', op: '>=', value: '1' }] },
      { id: 'd', text: 'ok', when: [] },
      { id: 'e', text: '<script>', when: [{ field: 'score', op: '>=', value: 1 }] },
      { id: 'f', text: 'good', when: [{ field: 'score', op: '>=', value: 1 }] },
      { id: 'f', text: 'duplicate id', when: [{ field: 'score', op: '>=', value: 1 }] }
    ]
  };
  const clean = normalizeInsightsContent(bad);
  assert.deepEqual(
    clean.templates.map((t) => t.id),
    ['ok']
  );
  assert.deepEqual(
    clean.rules.map((r) => r.id),
    ['f']
  );
  assert.equal(normalizeInsightsContent({ templates: bad.templates.slice(0, 1), rules: [] }), null);
  assert.equal(normalizeInsightsContent('nope'), null);
});

test('buildLesson adds step 6 only when the tactical summary has content', () => {
  assert.equal(buildLesson(ROW, DEFAULT_METRIC).length, 5);
  const lesson = buildLesson(ROW, DEFAULT_METRIC, { insights: normalizeInsightsContent(CONTENT) });
  assert.equal(lesson.length, 6);
  assert.match(lesson[5].title, /^6\. סיכום טקטי: דוח קשר$/);
  assert.match(lesson[5].body, /לא הערכה מקצועית/);
});

test('loadLabSources keeps working when the tactical summary file is missing', async () => {
  const fake = (path) =>
    Promise.resolve(
      path.endsWith('tactical_insights.json')
        ? { ok: false, json: () => Promise.reject(new Error('404')) }
        : { ok: true, json: () => Promise.resolve({ players: [] }) }
    );
  const lab = await loadLabSources(fake);
  assert.ok(lab.store);
});

test('a store built with tactical content adds step 6 to the selected player lesson', () => {
  const players = [
    {
      name: 'Grinder',
      team: 'France',
      position: 'Center Defensive Midfield',
      totalMinutesProxy: 500,
      pressures: 120,
      tackles: 20,
      interceptions: 15,
      defensiveActions: 80,
      progressiveActions: 20,
      keyPasses: 1,
      passesCompleted: 200,
      shotXgSum: 0.1,
      boxTouches: 2,
      shotsOnTarget: 0
    }
  ];
  const content = normalizeInsightsContent({
    templates: [{ id: 'all', title: 'דוח כללי', body: '{name}: {insights}' }],
    rules: [{ id: 'min', text: 'שיחק מספיק דקות.', when: [{ field: 'minutes', op: '>=', value: 90 }] }]
  });
  const view = createStore({ players }, { insights: content }).derive(DEFAULT_METRIC);
  assert.equal(view.lesson.length, 6);
  assert.match(view.lesson[5].body, /^Grinder: שיחק מספיק דקות\./);
  assert.equal(createStore({ players }).derive(DEFAULT_METRIC).lesson.length, 5);
});

test('the shipped tactical summary file is fully valid and shows step 6 on the open data', () => {
  const fs = require('node:fs');
  const path = require('node:path');
  const raw = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'data', 'tactical_insights.json'), 'utf8'));
  const content = normalizeInsightsContent(raw);
  assert.equal(content.templates.length, raw.templates.length);
  assert.equal(content.rules.length, raw.rules.length);
  assert.equal(raw.templates.length, 3);
  assert.equal(raw.rules.length, 8);
  const events = JSON.parse(
    fs.readFileSync(path.join(__dirname, '..', 'data', 'wc2018_event_aggregates.json'), 'utf8')
  );
  const view = createStore(events, { insights: content }).derive(DEFAULT_METRIC, DEFAULT_METRIC);
  const withSummary = view.rows.filter((row) => buildInsights(row, content));
  assert.ok(withSummary.length > 0, 'some players get a tactical summary');
  withSummary.forEach((row) => {
    const step = buildLesson(row, DEFAULT_METRIC, { insights: content })[5];
    assert.doesNotMatch(step.body, /\{[a-z]+\}/, `${row.name}: every placeholder is filled`);
    assert.match(step.body, /לא הערכה מקצועית/);
  });
});
