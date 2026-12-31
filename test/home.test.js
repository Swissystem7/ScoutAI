'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');

const E = require('../demo.js');
const H = require('../home-core.js');

const root = path.join(__dirname, '..');
const read = (file) => fs.readFileSync(path.join(root, file), 'utf8');
const html = read('index.html');
const lab = read('lab.html');
const homeJs = read('home.js');
const data = JSON.parse(read('data/wc2018_event_aggregates.json'));
const store = E.createStore(data);

const PRESETS = [
  { grit: 40, involvement: 30, clutch: 30 },
  { grit: 80, involvement: 10, clutch: 10 },
  { grit: 10, involvement: 80, clutch: 10 },
  { grit: 5, involvement: 15, clutch: 80 }
];

test('the home ranking is the lab ranking: same players, order and scores for the same weights', () => {
  for (const weights of [
    ...PRESETS,
    { grit: 0, involvement: 65, clutch: 35 },
    { grit: 0, involvement: 0, clutch: 0 }
  ]) {
    const home = H.rank(E, store.players, weights).map((row) => [row.rank, row.player.id, row.score]);
    const spec = Object.assign({ minMinutes: H.MIN_MINUTES }, weights);
    const inLab = E.applyMetric(data, spec).map((row) => [row.rank, row.id, row.score]);
    assert.deepEqual(home, inLab);
  }
});

test('the home screen starts from the lab defaults', () => {
  for (const key of H.KEYS) assert.equal(H.DEFAULT_WEIGHTS[key], E.DEFAULT_METRIC[key]);
  assert.equal(H.MIN_MINUTES, E.DEFAULT_METRIC.minMinutes);
});

test('every preset fills eleven slots with eleven different players, and the presets differ', () => {
  const teams = PRESETS.map((weights) => {
    const slots = H.lineup(H.rank(E, store.players, weights));
    assert.equal(slots.length, 11);
    const ids = slots.map((slot) => slot.row.player.id);
    assert.equal(new Set(ids).size, 11);
    assert.match(slots.find((slot) => slot.key === 'GK').row.player.position, /Goalkeeper/);
    return ids.join();
  });
  assert.equal(new Set(teams).size, PRESETS.length);
});

test('a slot nobody can fill stays empty instead of throwing', () => {
  assert.ok(H.lineup([]).every((slot) => slot.row === undefined));
});

test('contributions add up to the score, and zero weights give zero rather than NaN', () => {
  const player = store.players.find((p) => p.name.startsWith('Neymar'));
  const sum = H.contributions(player.components, PRESETS[0]).reduce((a, b) => a + b, 0);
  assert.ok(Math.abs(sum - E.compositeScore(player.components, PRESETS[0])) < 0.01);
  const none = { grit: 0, involvement: 0, clutch: 0 };
  assert.deepEqual(H.contributions(player.components, none), [0, 0, 0]);
  assert.deepEqual(H.percents(none), [0, 0, 0]);
});

test('every team in the data has a Hebrew name and a kit, and every display name is a player in the data', () => {
  const teams = [...new Set(store.players.map((p) => p.team))];
  assert.deepEqual(
    teams.filter((team) => !H.TEAMS[team]),
    []
  );
  const names = new Set(store.players.map((p) => p.name));
  assert.deepEqual(
    Object.keys(H.NAMES).filter((name) => !names.has(name)),
    []
  );
});

test('saved metric links and lab section links are sent on to the lab, home screens are not', () => {
  const saved = '#' + E.serializeMetricHash({ grit: 70, involvement: 20, clutch: 10, minMinutes: 360 });
  assert.equal(H.isLabHash(saved), true);
  assert.equal(H.isLabHash('#sel=Kane'), true);
  for (const id of H.LAB_SECTIONS) {
    assert.equal(H.isLabHash('#' + id), true);
    assert.ok(lab.includes(`<section class="card" id="${id}">`), `lab.html has no section #${id}`);
  }
  for (const hash of ['', '#', '#lineup', '#ranking', '#lesson', '#tools', '#p-12', '#main', undefined]) {
    assert.equal(H.isLabHash(hash), false, String(hash));
  }
  assert.match(
    html,
    /isLabHash\(location\.hash\)\) location\.replace\('lab\.html' \+ location\.search \+ location\.hash\)/
  );
});

test('every old section of the lab still opens from its old address', () => {
  const sections = [...lab.matchAll(/<section class="card" id="([^"]+)">/g)].map((m) => m[1]);
  assert.ok(sections.length >= 13);
  const homeScreens = ['ranking', 'lesson'];
  assert.deepEqual(
    sections.filter((id) => !H.isLabHash('#' + id) && !homeScreens.includes(id)),
    []
  );
  for (const id of homeScreens) assert.ok(html.includes(`<section id="${id}"`));
});

test('a link into the lab carries the weights, the player and the lesson step', () => {
  const player = store.players[0];
  const href = H.labLink(E, 'radar', PRESETS[1], { selectedId: player.id, curriculumIndex: 4 });
  const [page, hash] = href.split('#');
  assert.equal(page, 'lab.html?s=radar');
  const spec = E.parseMetricHash(hash);
  assert.equal(spec.grit, 80);
  assert.equal(spec.minMinutes, H.MIN_MINUTES);
  assert.equal(spec.selectedId, player.id);
  assert.equal(spec.curriculumIndex, 4);
});

test('the tools screen links to every lab section and every link names a section that exists', () => {
  const listed = [...html.matchAll(/<li><a href="lab\.html#([a-z]+)" data-lab="([a-z]+)">/g)];
  for (const [, anchor, target] of listed) assert.equal(anchor, target);
  const targets = listed.map((m) => m[1]).sort();
  const expected = [...H.LAB_SECTIONS.filter((id) => id !== 'hero'), 'ranking', 'lesson'].sort();
  assert.deepEqual(targets, expected);
  for (const id of targets) assert.ok(lab.includes(`id="${id}"`), id);
});

test('the lab opens on the section a link asked for', () => {
  assert.match(lab, /new URLSearchParams\(location\.search\)\.get\('s'\) \|\| location\.hash\.slice\(1\)/);
  assert.match(lab, /target\.matches\('section\.card'\)\) target\.scrollIntoView/);
});

test('the home screen names the data source and says what the tool is not', () => {
  const body = html.slice(html.indexOf('<body'));
  assert.match(body, /StatsBomb Open Data/);
  assert.match(body, /<strong>לא<\/strong> סקאוטינג, <strong>לא<\/strong> AI, <strong>לא<\/strong> למכירה/);
  assert.match(body, /ללימוד ולמחקר בלבד/);
  assert.match(body, /href="licence\.html"/);
  assert.equal(data.games, 64);
  assert.match(homeJs, /64 משחקים, \$\{players\.length\} שחקנים/);
  assert.doesNotMatch(html + homeJs + read('home-core.js'), /panim|חכמת ה?פנים/i);
});

test('the home screen loads nothing from another site', () => {
  for (const file of ['index.html', 'home.js', 'home-core.js', 'home.css', 'fonts/fonts.css']) {
    assert.doesNotMatch(read(file), /https?:\/\/|url\(\s*['"]?\/\//, file);
  }
  assert.match(homeJs, /loadLabSources\(/);
});

test('every font file named in fonts.css is in the repo, with its licence', () => {
  const files = [...read('fonts/fonts.css').matchAll(/url\('([^']+)'\)/g)].map((m) => m[1]);
  assert.ok(files.length >= 7);
  for (const file of files) {
    assert.ok(fs.existsSync(path.join(root, 'fonts', file)), file);
    assert.ok(fs.existsSync(path.join(root, 'fonts', `OFL-${file.split('-')[0]}.txt`)), file);
  }
});

test('every id home.js looks up exists on the page or is written by home.js', () => {
  const known = new Set([...(html + homeJs).matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]));
  const used = [...homeJs.matchAll(/\$\$?\(\s*'#([A-Za-z]+)(?=[' ])/g)].map((m) => m[1]);
  assert.ok(used.includes('pitch') && used.includes('rows'));
  assert.deepEqual(
    [...new Set(used)].filter((id) => !known.has(id)),
    []
  );
});

test('the lab keeps the app shell and a clear way back to the home screen', () => {
  assert.ok(lab.includes('<link rel="manifest" href="manifest.webmanifest">'));
  assert.match(lab, /navigator\.serviceWorker\.register\('sw\.js'\)/);
  assert.match(lab, /<a class="back" href="index\.html">/);
  assert.match(lab, /href="trap\/"/);
  assert.match(lab, /href="basketball\/"/);
});
