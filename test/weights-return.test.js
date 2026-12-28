'use strict';

// Going from the pitch to the lab and back keeps the weights that were chosen on the pitch.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');
const vm = require('node:vm');

const root = path.join(__dirname, '..');
const homeJs = fs.readFileSync(path.join(root, 'home.js'), 'utf8');
const lab = fs.readFileSync(path.join(root, 'lab.html'), 'utf8');

function between(text, from, to) {
  const start = text.indexOf(from);
  assert.notEqual(start, -1, from);
  return text.slice(start, text.indexOf(to, start));
}

test('a history step with weights brings them back, and anything else is ignored', () => {
  const code = between(homeJs, '  function keptWeights', '  function keepWeights');
  const context = { H: { KEYS: ['grit', 'involvement', 'clutch'] } };
  vm.runInNewContext(`${code}; this.kept = keptWeights;`, context);
  const weights = { grit: 80, involvement: 10, clutch: 10 };
  assert.deepEqual(context.kept({ weights }), weights);
  for (const state of [
    null,
    {},
    { weights: { grit: 80 } },
    { weights: { ...weights, clutch: 900 } },
    { weights: { ...weights, grit: '<b>' } }
  ]) {
    assert.equal(context.kept(state), null);
  }
  assert.match(homeJs, /keptWeights\(history\.state\) \|\| H\.DEFAULT_WEIGHTS/);
  assert.match(homeJs, /document\.addEventListener\('click', keepWeights\)/);
});

test('the link back to the pitch is a step back only when the visitor came from the pitch', () => {
  const code = between(lab, "  document.querySelector('.home-bar .back')", "  window.addEventListener('hashchange'");
  const press = (referrer, length = 3) => {
    const seen = [];
    const context = {
      URL,
      location: { href: 'https://scoutai.test/app/lab.html#g=80' },
      history: { length, back: () => seen.push('back') },
      document: {
        referrer,
        querySelector: () => ({ addEventListener: (_type, fn) => fn({ preventDefault: () => seen.push('stop') }) })
      }
    };
    vm.runInNewContext(code, context);
    return seen;
  };
  assert.deepEqual(press('https://scoutai.test/app/'), ['stop', 'back']);
  assert.deepEqual(press('https://scoutai.test/app/index.html'), ['stop', 'back']);
  assert.deepEqual(press('https://scoutai.test/app/licence.html'), []);
  assert.deepEqual(press('https://example.com/'), []);
  assert.deepEqual(press(''), []);
  assert.deepEqual(press('https://scoutai.test/app/', 1), []);
});
