// The basketball lab follows design/briefs/scoutai-home-alt-brief.txt,
// Alternative 1 «Clinical Lab»: light + dark palettes, 24px desktop spacing,
// 12px mobile spacing and 44px touch targets.

const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');

const root = path.join(__dirname, '..');
const html = fs.readFileSync(path.join(root, 'basketball', 'index.html'), 'utf8');
const css = html.slice(html.indexOf('<style>'), html.indexOf('</style>'));
const brief = fs.readFileSync(path.join(root, 'design', 'briefs', 'scoutai-home-alt-brief.txt'), 'utf8');

function tokens(block) {
  const out = {};
  for (const m of block.matchAll(/--([a-z-]+):([^;}]+)/g)) out[m[1]] = m[2].trim();
  return out;
}

const darkStart = css.indexOf('@media(prefers-color-scheme:dark)');
const light = tokens(css.slice(0, darkStart));
const dark = tokens(css.slice(darkStart, css.indexOf('}}', darkStart)));

test('page declares both color schemes', () => {
  assert.match(html, /<meta name="color-scheme" content="light dark">/);
  assert.ok(darkStart > 0, 'dark palette media query present');
});

test('light palette uses the Clinical Lab tokens from the brief', () => {
  for (const hex of ['#f3f6f1', '#dbe4dc', '#17211b', '#145c3d']) assert.ok(brief.includes(hex), hex);
  assert.equal(light.bg, '#f3f6f1');
  assert.equal(light.card, '#fff');
  assert.equal(light.border, '#dbe4dc');
  assert.equal(light.text, '#17211b');
  assert.equal(light.accent, '#145c3d');
});

test('dark palette uses the Clinical Lab tokens from the brief', () => {
  for (const hex of ['#0b1410', '#10281d', '#e2ece6', '#4ade80']) assert.ok(brief.includes(hex), hex);
  assert.equal(dark.bg, '#0b1410');
  assert.equal(dark.card, '#10281d');
  assert.equal(dark.text, '#e2ece6');
  assert.equal(dark.accent, '#4ade80');
});

test('every light token is overridden in dark mode', () => {
  const missing = Object.keys(light).filter((k) => !['gap', 'pad'].includes(k) && !(k in dark));
  assert.deepEqual(missing, []);
});

test('rules use tokens, not raw colors', () => {
  const rules = css
    .replace(/:root\{\s*color-scheme[^}]*\}/, '')
    .replace(/@media\(prefers-color-scheme:dark\)\{:root\{[^}]*\}\}/, '');
  assert.deepEqual(rules.match(/#[0-9a-fA-F]{3,6}\b/g) || [], []);
});

test('spacing: 24px on desktop, 12px on phones, 44px touch targets', () => {
  assert.equal(light.gap, '24px');
  assert.equal(light.pad, '24px');
  assert.match(css, /@media\(max-width:650px\)\{:root\{--gap:12px;--pad:12px\}/);
  assert.match(css, /min-height:44px/);
});

function luminance(hex) {
  const h = hex.length === 4 ? hex.replace(/[0-9a-f]/gi, (c) => c + c).slice(1) : hex.slice(1);
  const [r, g, b] = [0, 2, 4].map((i) => {
    const c = Number.parseInt(h.slice(i, i + 2), 16) / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrast(a, b) {
  const [x, y] = [luminance(a), luminance(b)].sort((p, q) => q - p);
  return (x + 0.05) / (y + 0.05);
}

test('text pairs meet WCAG AA (4.5:1) in both themes', () => {
  const pairs = [
    ['text', 'bg'],
    ['text', 'card'],
    ['muted', 'card'],
    ['th', 'card'],
    ['strong', 'card'],
    ['link', 'card'],
    ['accent', 'card'],
    ['on-accent', 'accent'],
    ['on-banner', 'banner'],
    ['chip', 'banner'],
    ['on-chip', 'chip'],
    ['notice-text', 'notice-bg'],
    ['danger-text', 'danger-bg'],
    ['ok-text', 'ok-bg'],
    ['text', 'field']
  ];
  for (const [name, palette] of [
    ['light', light],
    ['dark', dark]
  ]) {
    for (const [fg, bg] of pairs) {
      const ratio = contrast(palette[fg], palette[bg]);
      assert.ok(ratio >= 4.5, `${name}: --${fg} on --${bg} is ${ratio.toFixed(2)}:1`);
    }
  }
});
