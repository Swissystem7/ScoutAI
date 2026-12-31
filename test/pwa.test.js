'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');
const vm = require('node:vm');

const root = path.join(__dirname, '..');
const read = (file) => fs.readFileSync(path.join(root, file), 'utf8');

function pngSize(file) {
  const buf = fs.readFileSync(path.join(root, file));
  assert.equal(buf.toString('ascii', 1, 4), 'PNG', file);
  return [buf.readUInt32BE(16), buf.readUInt32BE(20)];
}

// Loads sw.js with a fake worker scope and returns the fetch listener plus what it did with each request.
function loadWorker() {
  const listeners = {};
  const scope = {
    location: { origin: 'https://scoutai.test' },
    addEventListener: (type, fn) => {
      listeners[type] = fn;
    },
    skipWaiting: () => {},
    clients: { claim: () => Promise.resolve() }
  };
  const context = { self: scope, URL, Promise, Response: { error: () => 'error' } };
  context.caches = {
    match: () => Promise.resolve(undefined),
    open: () => Promise.resolve({ put: () => {} }),
    keys: () => Promise.resolve([])
  };
  context.fetch = () => Promise.resolve({ ok: true, type: 'basic', clone: () => ({}) });
  vm.runInNewContext(read('sw.js'), context);
  return function route(url, init = {}) {
    let handled = false;
    const headers = new Map(Object.entries(init.headers || {}));
    listeners.fetch({
      request: { url, method: init.method || 'GET', mode: init.mode || 'no-cors', headers },
      respondWith: () => {
        handled = true;
      }
    });
    return handled;
  };
}

test('the web manifest makes the lab installable as a Hebrew RTL app with utm-tagged launches', () => {
  const manifest = JSON.parse(read('manifest.webmanifest'));
  assert.equal(manifest.short_name, 'ScoutAI');
  assert.equal(manifest.start_url, './?utm_source=pwa&utm_medium=app');
  assert.equal(manifest.scope, './');
  assert.equal(manifest.display, 'standalone');
  assert.equal(manifest.lang, 'he');
  assert.equal(manifest.dir, 'rtl');
  assert.ok(manifest.id);
  assert.match(manifest.description, /לא סקאוטינג, לא AI/);
  const sizes = manifest.icons.map((icon) => [icon.src, icon.sizes, icon.purpose]);
  assert.deepEqual(sizes, [
    ['icons/icon-192.png', '192x192', 'any'],
    ['icons/icon-512.png', '512x512', 'any'],
    ['icons/icon-maskable-512.png', '512x512', 'maskable']
  ]);
  for (const icon of manifest.icons) assert.deepEqual(pngSize(icon.src).join('x'), icon.sizes);
});

test('index.html links the manifest, sets the theme colour and registers the service worker', () => {
  const html = read('index.html');
  const head = html.slice(0, html.indexOf('</head>'));
  assert.ok(head.includes('<link rel="manifest" href="manifest.webmanifest">'));
  assert.ok(
    head.includes(`<meta name="theme-color" content="${JSON.parse(read('manifest.webmanifest')).theme_color}">`)
  );
  assert.match(head, /navigator\.serviceWorker\.register\('sw\.js'\)/);
  assert.match(html, /<a href="privacy\.html">פרטיות<\/a> · <a href="terms\.html">תנאי שימוש<\/a>/);
});

test('the service worker answers only same-origin GETs and leaves analytics and other sites alone', () => {
  const route = loadWorker();
  assert.equal(route('https://scoutai.test/', { mode: 'navigate' }), true);
  assert.equal(route('https://scoutai.test/demo.js'), true);
  assert.equal(route('https://scoutai.test/data/wc2018_event_aggregates.json'), true);
  assert.equal(route('https://scoutai.test/icons/icon-192.png'), true);
  assert.equal(route('https://other.example/demo.js'), false);
  assert.equal(route('https://scoutai.test/_vercel/insights/script.js'), false);
  assert.equal(route('https://scoutai.test/_vercel/insights/view', { method: 'POST' }), false);
  assert.equal(route('https://scoutai.test/demo.js', { headers: { range: 'bytes=0-10' } }), false);
  assert.match(read('sw.js'), /const VERSION = 'scoutai-v\d+';/);
});

test('privacy and terms pages are Hebrew RTL, dated, and keep the non-commercial data terms', () => {
  for (const page of ['privacy.html', 'terms.html']) {
    const html = read(page);
    assert.match(html, /<html lang="he" dir="rtl">/);
    assert.match(html, /21\.12\.2026/);
    assert.match(html, /Swissystem Studio/);
    assert.match(html, /href="https:\/\/github\.com\/Swissystem7\/swissystem7\.github\.io\/issues"/);
    assert.doesNotMatch(html, /mailto:|tel:/);
  }
  assert.match(read('privacy.html'), /אין עוגיות/);
  assert.match(read('terms.html'), /<strong>אסור<\/strong> לנצל מסחרית/);
});
