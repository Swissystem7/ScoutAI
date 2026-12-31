'use strict';

// The lab writes the metric into the address. These run its own code from lab.html on a small stand-in page.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');
const vm = require('node:vm');

const root = path.join(__dirname, '..');
const html = fs.readFileSync(path.join(root, 'lab.html'), 'utf8');
const demo = require('../demo.js');

function between(from, to) {
  const start = html.indexOf(from);
  assert.notEqual(start, -1, from);
  return html.slice(start, html.indexOf(to, start));
}

function lab(t) {
  t.mock.timers.enable({ apis: ['setTimeout'] });
  const entries = ['https://scoutai.test/#tools', 'https://scoutai.test/lab.html'];
  const page = { read: [], recomputed: 0 };
  const location = {
    get hash() {
      return new URL(entries.at(-1)).hash;
    }
  };
  const context = {
    location,
    history: {
      replaceState(state, title, url) {
        entries[entries.length - 1] = new URL(url, entries.at(-1)).href;
      }
    },
    window: {
      addEventListener(type, fn) {
        page[type] = fn;
      }
    },
    setTimeout,
    clearTimeout,
    ScoutAIDemo: demo,
    writeSpecToControls(spec) {
      page.read.push(spec);
    },
    recompute() {
      page.recomputed += 1;
    }
  };
  vm.runInNewContext(
    between("  let metricHash = '';", '  function renderTable') +
      between("  window.addEventListener('hashchange'", "  document.getElementById('copyHash')"),
    context
  );
  const follow = (hash) => {
    entries.push('https://scoutai.test/lab.html' + hash);
    page.hashchange();
  };
  return { context, entries, page, follow };
}

const metric = (grit) => Object.assign({}, demo.DEFAULT_METRIC, { grit });

test('moving a slider rewrites the address in place, so Back leaves the lab', (t) => {
  const { context, entries } = lab(t);
  for (const grit of [45, 50, 55, 60]) context.persistHash(metric(grit));
  assert.equal(entries.length, 2);
  assert.doesNotMatch(entries.at(-1), /g=/, 'not on every step of the slider');
  t.mock.timers.tick(150);
  assert.equal(entries.length, 2);
  assert.match(entries.at(-1), /lab\.html#g=60&/);
  assert.equal(entries[0], 'https://scoutai.test/#tools');
});

test('a link to a section keeps the metric that was built', (t) => {
  const { context, entries, page, follow } = lab(t);
  context.persistHash(metric(70));
  t.mock.timers.tick(150);
  follow('#explorer');
  assert.deepEqual(page.read, [], 'the sliders are not set back to 40/30/30');
  assert.match(entries.at(-1), /#g=70&/, 'the address can still be shared');
});

test('a shared metric link opened on the page is read', (t) => {
  const { page, follow } = lab(t);
  follow('#g=10&i=80&c=10');
  assert.equal(page.read[0].involvement, 80);
  assert.equal(page.recomputed, 1);
});

test('the copied link carries the metric on the screen, also right after a slider moved', () => {
  assert.match(between("getElementById('copyHash')", 'clipboard'), /writeHash\(\);[\s\S]*location\.href/);
});
