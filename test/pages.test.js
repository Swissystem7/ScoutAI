'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');

const root = path.join(__dirname, '..');
const base = 'https://scoutai.test/';
const PAGES = {
  'index.html': base,
  'lab.html': base + 'lab.html',
  'offer.html': base + 'offer.html',
  'licence.html': base + 'licence.html',
  'trap/index.html': base + 'trap/',
  'basketball/index.html': base + 'basketball/',
};

// Resolve every href on a page to the site page it opens, so ../ and trap/ and index.html all compare equal.
function linkedPages(file) {
  const html = fs.readFileSync(path.join(root, file), 'utf8');
  const from = new URL(file, base);
  const seen = new Set();
  for (const match of html.matchAll(/href="([^"#]*)(?:#[^"]*)?"/g)) {
    if (!match[1]) continue;
    const url = new URL(match[1], from);
    if (url.origin !== new URL(base).origin) continue;
    seen.add(url.href.replace(/index\.html$/, ''));
  }
  return seen;
}

for (const [file, self] of Object.entries(PAGES)) {
  test(`${file} links to every other page of the site`, () => {
    const seen = linkedPages(file);
    const missing = Object.entries(PAGES)
      .filter(([, url]) => url !== self && !seen.has(url))
      .map(([other]) => other);
    assert.deepEqual(missing, [], `${file} has no link to ${missing.join(', ')}`);
  });
}

test('licence.html exposes accessible section landmarks, table of contents, and skip links', () => {
  const html = fs.readFileSync(path.join(root, 'licence.html'), 'utf8');
  assert.match(html, /<a class="skip" href="#licence-overview">דלגו לסקירת הרישיון<\/a>/);
  assert.match(html, /<a class="skip" href="#quotes">דלגו לציטוטים מההסכם<\/a>/);
  assert.match(html, /<a class="skip" href="#allowed">דלגו למה מותר<\/a>/);
  assert.match(html, /<a class="skip" href="#prohibited">דלגו למה אסור<\/a>/);
  assert.match(html, /<a class="skip" href="#layers">דלגו לשכבות הרישיון<\/a>/);
  assert.match(html, /<a class="skip" href="#enforcement">דלגו לאכיפה בדמו<\/a>/);
  assert.match(html, /<nav class="toc" aria-label="מעבר לחלקי הרישיון">/);
  assert.match(html, /<a href="#licence-overview">סקירת הרישיון<\/a>/);
  assert.match(html, /<a href="#quotes">ציטוטים מההסכם<\/a>/);
  assert.match(html, /<a href="#allowed">מה מותר<\/a>/);
  assert.match(html, /<a href="#prohibited">מה אסור<\/a>/);
  assert.match(html, /<a href="#layers">שכבות רישיון<\/a>/);
  assert.match(html, /<a href="#enforcement">אכיפה בדמו<\/a>/);
  assert.match(html, /<section class="card" id="licence-overview">/);
  assert.match(html, /<section class="card" id="quotes">/);
  assert.match(html, /<section class="card" id="allowed">/);
  assert.match(html, /<section class="card" id="prohibited">/);
  assert.match(html, /<section class="card" id="layers">/);
  assert.match(html, /<section class="card" id="enforcement">/);
  assert.match(html, /min-height:\s*44px/);
});

test('offer.html exposes accessible section landmarks, table of contents, and skip links', () => {
  const html = fs.readFileSync(path.join(root, 'offer.html'), 'utf8');
  assert.match(html, /<a class="skip" href="#offer">דלגו להצעה<\/a>/);
  assert.match(html, /<a class="skip" href="#scope">דלגו למה נמכר<\/a>/);
  assert.match(html, /<a class="skip" href="#pricing">דלגו למחיר המוצע<\/a>/);
  assert.match(html, /<a class="skip" href="#deliverables">דלגו למה מקבלים<\/a>/);
  assert.match(html, /<a class="skip" href="#contact">דלגו לאיך פונים<\/a>/);
  assert.match(html, /<nav class="toc" aria-label="מעבר לחלקי ההצעה">/);
  assert.match(html, /<a href="#offer">הסדנה<\/a>/);
  assert.match(html, /<a href="#scope">מה נמכר<\/a>/);
  assert.match(html, /<a href="#pricing">מחיר מוצע<\/a>/);
  assert.match(html, /<a href="#deliverables">מה מקבלים<\/a>/);
  assert.match(html, /<a href="#contact">איך פונים<\/a>/);
  assert.match(html, /<a href="#disclosure">גילוי נאות<\/a>/);
  assert.match(html, /<section class="card" id="scope">/);
  assert.match(html, /<section class="card" id="pricing">/);
  assert.match(html, /<section class="card" id="deliverables">/);
  assert.match(html, /<section class="card" id="contact">/);
  assert.match(html, /<section class="card" id="disclosure">/);
  assert.match(html, /min-height:\s*44px/);
});
