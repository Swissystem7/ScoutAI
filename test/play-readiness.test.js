'use strict';
// Play readiness for ScoutAI: the TWA manifest must describe
// the app this repo actually serves, and the repo must stay free of
// the things only the owner holds — a keystore, a built bundle.
// The package id in the manifest was approved by the owner on
// 2026-12-31; the release doc must keep recording that approval.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const root = path.join(__dirname, '..');
const read = (p) => fs.readFileSync(path.join(root, p), 'utf8');
const twa = JSON.parse(read('android/twa-manifest.json'));
const web = JSON.parse(read('manifest.webmanifest'));

test('the manifest describes the site this repo serves', () => {
  assert.equal(twa.packageId, 'com.swissystem.scoutai');
  assert.equal(twa.host, 'swissystem7.github.io');
  assert.equal(twa.startUrl, '/ScoutAI/index.html');
  assert.equal(twa.fullScopeUrl, 'https://swissystem7.github.io/ScoutAI/');
  assert.equal(twa.webManifestUrl, 'https://swissystem7.github.io/ScoutAI/manifest.webmanifest');
  assert.equal(twa.name, web.short_name);
  assert.equal(twa.themeColor, web.theme_color, 'theme from the web manifest');
  assert.equal(twa.backgroundColor, web.background_color, 'background from the web manifest');
});

test('the icons the manifest points at exist in the repo, at those paths', () => {
  for (const url of [twa.iconUrl, twa.maskableIconUrl]) {
    const rel = url.replace('https://swissystem7.github.io/ScoutAI/', '');
    assert.ok(fs.existsSync(path.join(root, rel)), rel);
    assert.ok(web.icons.some((i) => i.src === rel), rel + ' is one of the web manifest icons');
  }
});

test('no fingerprint is invented, and no keystore or bundle is in the repo', () => {
  assert.deepEqual(twa.fingerprints, [], 'fingerprints stay empty until Play App Signing exists');
  const walk = (dir) => fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
    if (e.name === 'node_modules' || e.name === '.git') return [];
    const p = path.join(dir, e.name);
    return e.isDirectory() ? walk(p) : [p];
  });
  const bad = walk(root).filter((p) => /\.(keystore|jks|aab|apk)$/.test(p));
  assert.deepEqual(bad, [], 'no signing keys and no built bundles are committed');
  assert.ok(!fs.existsSync(path.join(root, 'android', 'android.keystore')), 'the signing key path in the manifest is a path, not a file in the repo');
});

test('the release doc records the package id as approved by the owner', () => {
  const doc = read('docs/play-release.md');
  assert.match(doc, /com\.swissystem\.scoutai/);
  assert.match(doc, /אושר על ידי אבירן/, 'the doc records the owner approval');
  assert.doesNotMatch(doc, /מוצע/, 'the name is no longer marked as proposed');
  const readme = read('android/README.md');
  assert.match(readme, /אושר על ידי אבירן/, 'the android folder records the approval');
  assert.doesNotMatch(readme, /הצעה/, 'and no longer marks it as a proposal');
});
