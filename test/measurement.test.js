'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');

const root = path.join(__dirname, '..');
const PAGES = [
  'index.html',
  'offer.html',
  'licence.html',
  'trap/index.html',
  'basketball/index.html',
  'go/scoutai-qr/index.html'
];
const QR_TARGET = '/?utm_source=qr&utm_medium=print&utm_campaign=scoutai-launch&utm_content=qr-sticker';

function read(page) {
  return fs.readFileSync(path.join(root, page), 'utf8');
}

function head(page) {
  const html = read(page);
  return html.slice(0, html.indexOf('</head>'));
}

test('every measured page carries the analytics stub and script tag inline, with the utm-only beforeSend', () => {
  // The pages measurement covers. Each must carry the stub and the tag
  // in its own head — the pattern the QR page and the privacy page
  // already use — so removing either line from a page fails here.
  const MEASURED = [
    'index.html',
    'offer.html',
    'licence.html',
    'trap/index.html',
    'basketball/index.html',
    'lab.html',
    'privacy.html',
    'go/scoutai-qr/index.html'
  ];
  for (const page of MEASURED) {
    const h = head(page);
    assert.ok(h.includes('window.va=window.va||function()'), page + ': va stub');
    assert.ok(h.includes('<script defer src="/_vercel/insights/script.js"></script>'), page + ': insights tag');
    assert.ok(h.includes("window.va('beforeSend'"), page + ': beforeSend');
    assert.ok(h.includes("if(k.indexOf('utm_')!==0)u.searchParams.delete(k)"), page + ': keeps only utm_*');
    assert.ok(h.includes("u.hash=''"), page + ': strips the hash');
    assert.ok(!h.includes('vercel-analytics.js'), page + ': shared loader retired');
  }
});

test('the QR scan page loads Vercel Web Analytics itself and keeps only utm_* parameters', () => {
  const h = head('go/scoutai-qr/index.html');
  assert.ok(h.includes('/_vercel/insights/script.js'));
  assert.ok(h.includes("window.va('beforeSend'"));
  assert.ok(h.includes("if(k.indexOf('utm_')!==0)u.searchParams.delete(k)"));
  assert.ok(h.includes("u.hash=''"));
});

test('the QR page is noindex, redirects to the utm target with a noscript fallback and a visible link', () => {
  const html = read('go/scoutai-qr/index.html');
  assert.match(html, /<meta name="robots" content="noindex">/);
  assert.ok(html.includes(`location.replace(target)`));
  assert.ok(html.includes(`var target = '${QR_TARGET}'`));
  const escaped = QR_TARGET.replace(/&/g, '&amp;');
  assert.ok(html.includes(`<noscript><meta http-equiv="refresh" content="0;url=${escaped}"></noscript>`));
  assert.ok(html.includes(`href="${escaped}"`));
  assert.match(html, /name: 'qr_scan', data: \{ app: 'scoutai' \}/);
});

test('install events are recorded without taking over the install prompt', () => {
  const html = read('index.html');
  assert.match(
    html,
    /addEventListener\('beforeinstallprompt'[^\n]*name: 'pwa_prompt_shown', data: \{ app: 'scoutai' \}/
  );
  assert.match(html, /addEventListener\('appinstalled'[^\n]*name: 'pwa_installed', data: \{ app: 'scoutai' \}/);
  assert.doesNotMatch(html, /preventDefault\(\)[^\n]*beforeinstallprompt|beforeinstallprompt[^\n]*preventDefault/);
});
