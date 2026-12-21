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

test('every page loads Vercel Web Analytics in its head, with beforeSend keeping only utm_* and dropping the hash', () => {
  for (const page of PAGES) {
    const h = head(page);
    assert.ok(h.includes('<script defer src="/_vercel/insights/script.js"></script>'), page);
    assert.ok(h.includes("window.va('beforeSend'"), page);
    assert.ok(h.includes("if(k.indexOf('utm_')!==0)u.searchParams.delete(k)"), page);
    assert.ok(h.includes("u.hash=''"), page);
  }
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
