// ScoutAI home screen: the pitch, the ranking, a player's page, the lesson and the tools list.
// Scores come from demo.js. Names, kits and line-up rules come from home-core.js.
(function () {
  'use strict';

  const E = window.ScoutAIDemo;
  const H = window.ScoutAIHome;
  const VIEWS = ['lineup', 'ranking', 'player', 'lesson', 'tools'];
  const TITLES = {
    lineup: 'מי נכנס להרכב שלך?',
    ranking: 'הדירוג שלך',
    lesson: 'מאירוע במגרש למדד משלך',
    tools: 'כל הכלים'
  };
  const COMPONENTS = [
    { key: 'grit', cls: 'g', name: 'מאמץ', hint: 'לחיצות, תיקולים וחטיפות', color: 'var(--grit)', text: '#c42f1b' },
    {
      key: 'involvement',
      cls: 'i',
      name: 'מעורבות',
      hint: 'מסירות שמקדמות ומסירות מפתח',
      color: 'var(--inv)',
      text: 'var(--inv-t)'
    },
    {
      key: 'clutch',
      cls: 'c',
      name: 'הכרעה',
      hint: 'מצבים לגול ובעיטות למסגרת',
      color: 'var(--clu)',
      text: 'var(--clu)'
    }
  ];
  const PRESETS = [
    ['מאוזן', { grit: 40, involvement: 30, clutch: 30 }],
    ['לוחצים', { grit: 80, involvement: 10, clutch: 10 }],
    ['מחזיקים בכדור', { grit: 10, involvement: 80, clutch: 10 }],
    ['הולכים לגול', { grit: 5, involvement: 15, clutch: 80 }]
  ];
  const FACTOR_NAMES = {
    pressures90: 'לחיצות',
    tacklesInt90: 'תיקולים וחטיפות',
    defensive90: 'פעולות הגנה',
    progressive90: 'פעולות שמקדמות את הכדור',
    keyPasses90: 'מסירות מפתח',
    passes90: 'מסירות מדויקות',
    xg90: 'סיכוי לגול (xG)',
    boxTouches90: 'נגיעות ברחבה',
    shotsOnTarget90: 'בעיטות למסגרת'
  };

  let weights = Object.assign({}, keptWeights(history.state) || H.DEFAULT_WEIGHTS);
  let players = [];
  let rows = [];
  let onPitch = [];
  let shown = 20;
  let position = '';
  let query = '';
  const balancedRank = new Map();
  const averages = {};

  const $ = (selector, scope) => (scope || document).querySelector(selector);
  const $$ = (selector, scope) => [...(scope || document).querySelectorAll(selector)];
  const esc = (text) =>
    String(text).replace(
      /[&<>"']/g,
      (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]
    );

  /* ---------- colours and shirts ---------- */

  function luminance(hex) {
    const c = [1, 3, 5]
      .map((i) => parseInt(hex.slice(i, i + 2), 16) / 255)
      .map((v) => (v <= 0.04 ? v / 12.9 : ((v + 0.055) / 1.055) ** 2.4));
    return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
  }
  const inkOn = (hex) => (luminance(hex) > 0.36 ? '#10231a' : '#ffffff');

  const SHIRT =
    'M34 8 Q50 20 66 8 L80 13 Q92 20 98 40 L83 47 L78 38 L79 100 Q50 106 21 100 L22 38 L17 47 L2 40 Q8 20 20 13Z';

  function shirtPattern(pattern, base, trim) {
    if (pattern === 's') {
      return [22, 38, 54, 70].map((x) => `<rect x="${x}" y="0" width="9" height="110" fill="${base}"/>`).join('');
    }
    if (pattern === 'k') {
      return Array.from({ length: 42 }, (_, i) => {
        const x = i % 6;
        const y = Math.floor(i / 6);
        return (x + y) % 2 ? '' : `<rect x="${20 + x * 10}" y="${28 + y * 11}" width="10" height="11" fill="${trim}"/>`;
      }).join('');
    }
    if (pattern === 'd') return `<path d="M20 18 L44 6 L82 96 L60 108Z" fill="${trim}"/>`;
    if (pattern === 'h') {
      return Array.from(
        { length: 7 },
        (_, i) =>
          `<path d="M20 ${26 + i * 12} l10 6 10-6 10 6 10-6 10 6 10-6" fill="none" stroke="${trim}" stroke-width="3" opacity=".55"/>`
      ).join('');
    }
    return '';
  }

  function numberColour(pattern, base, trim) {
    if (pattern === 'k') return '#1b3a7a';
    if (pattern === 's' || pattern === 'd') return '#10231a';
    return Math.abs(luminance(base) - luminance(trim)) > 0.28 ? trim : inkOn(base);
  }

  let shirtId = 0;
  // size: pixels, or 0 for the large shirt that fills its box.
  function shirt(teamName, number, size) {
    const [, base, trim, pattern] = H.team(teamName);
    shirtId += 1;
    const id = 'shirt' + shirtId;
    const box = size ? `width="${size}" height="${size * 1.08}"` : 'width="100%"';
    const plate = pattern === 'k' || pattern === 'd' || pattern === 's';
    return `<svg viewBox="0 0 100 108" ${box} aria-hidden="true"><defs><clipPath id="${id}"><path d="${SHIRT}"/></clipPath>
      <linearGradient id="${id}l" x1="0" x2="1"><stop offset="0" stop-color="#000" stop-opacity=".2"/><stop offset=".3" stop-color="#fff" stop-opacity=".12"/><stop offset=".62" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".22"/></linearGradient></defs>
      <g clip-path="url(#${id})"><rect width="100" height="110" fill="${pattern === 's' ? '#ffffff' : base}"/>${shirtPattern(pattern, base, trim)}
      <path d="M2 40 L17 47 L19 41 L4 34ZM98 40 L83 47 L81 41 L96 34Z" fill="${trim}"/><path d="M31 6 Q50 24 69 6 L64 4 Q50 15 36 4Z" fill="${trim}"/>
      <path d="M22 38 Q30 60 24 100 M78 38 Q70 60 76 100" fill="none" stroke="#000" stroke-opacity=".13" stroke-width="2.5"/>
      <rect width="100" height="110" fill="url(#${id}l)"/></g>
      ${plate && number !== '' ? '<rect x="26" y="37" width="48" height="37" rx="5" fill="#fff"/>' : ''}
      <path d="${SHIRT}" fill="none" stroke="#06170d" stroke-opacity="${size ? 0.4 : 0.18}" stroke-width="1.4"/>
      <text x="50" y="68" text-anchor="middle" font-family="Rubik,Arial" font-weight="800" font-size="33" fill="${numberColour(pattern, base, trim)}">${number}</text></svg>`;
  }

  /* ---------- the pitch: one projection for the lines and the players ---------- */

  let stage = { w: 390, h: 470 };
  const DEPTH = 0.62;

  function project(x, y) {
    const { w, h } = stage;
    const top = h * 0.15;
    const d = 1 + (DEPTH * y) / 105;
    const f = (1 - 1 / d) * (1 + 1 / DEPTH);
    const wide = Math.min(w * 1.16, h * 1.6);
    return [w / 2 + ((x - 34) * wide) / 68 / d, h - (h - top) * f, 1 / d];
  }
  const polyline = (points) =>
    points
      .map((p, i) => {
        const [x, y] = project(p[0], p[1]);
        return (i ? 'L' : 'M') + x.toFixed(1) + ' ' + y.toFixed(1);
      })
      .join('');
  const arc = (cx, cy, r, from, to) =>
    Array.from({ length: 41 }, (_, i) => {
      const a = from + ((to - from) * i) / 40;
      return [cx + r * Math.cos(a), cy + r * Math.sin(a)];
    });
  const chalk = (points, width) =>
    `<path d="${polyline(points)}" fill="none" stroke="#f7fbf4" stroke-opacity=".92" stroke-width="${width || 2}" stroke-linejoin="round"/>`;
  const box = (x0, x1, y0, y1) => [
    [x0, y0],
    [x0, y1],
    [x1, y1],
    [x1, y0]
  ];

  function crowd(w, far) {
    const colours = ['#2c6b47', '#3b8259', '#1f5638', '#d9ebdf', '#e8432e', '#f5b700', '#79b591'];
    let seed = 7; // fixed, so the stand looks the same on every draw
    const next = () => {
      seed = (seed * 16807) % 2147483647;
      return seed / 2147483647;
    };
    let out = '';
    for (let i = Math.round((w * far) / 62); i > 0; i -= 1) {
      const fill = colours[Math.min(6, Math.floor(next() * next() * 9))];
      out += `<circle cx="${(next() * w).toFixed(0)}" cy="${(next() * (far - 16)).toFixed(0)}" r="${(1.4 + next() * 1.2).toFixed(1)}" fill="${fill}" opacity="${(0.35 + next() * 0.5).toFixed(2)}"/>`;
    }
    return out;
  }

  function goal() {
    const [left, y] = project(30.3, 105);
    const [right] = project(37.7, 105);
    const high = 26 * Math.max(1, stage.h / 560);
    let net = '';
    for (let i = 1; i < 8; i += 1) net += `M${(left + ((right - left) * i) / 8).toFixed(1)} ${y - high}V${y}`;
    for (let i = 1; i < 4; i += 1) net += `M${left} ${y - (high * i) / 4}H${right}`;
    return `<path d="${net}" stroke="#fff" stroke-opacity=".5" stroke-width=".8" fill="none"/><path d="M${left} ${y}V${y - high}H${right}V${y}" fill="none" stroke="#fff" stroke-width="3" stroke-linejoin="round"/>`;
  }

  function field() {
    const { w, h } = stage;
    const pi = Math.PI;
    const far = project(0, 105)[1];
    let grass = '';
    for (let i = 0; i < 14; i += 1) {
      const a = -8 + i * 9;
      const stripe = box(-40, 108, a, a + 9.05);
      grass += `<path d="${polyline([stripe[0], stripe[3], stripe[2], stripe[1]])}Z" fill="${i % 2 ? '#1f9a4d' : '#29ad5a'}"/>`;
    }
    const boardHeight = Math.max(15, h * 0.034);
    const boardText = (x, rtl, text) =>
      `<text x="${w * x}" y="${far - boardHeight * 0.32 - 4}" text-anchor="middle"${rtl ? ' direction="rtl"' : ''} font-family="Heebo,Arial" font-weight="800" font-size="${boardHeight * 0.6}" fill="#10231a">${text}</text>`;
    const spot = (y, rx, ry) => {
      const [cx, cy] = project(34, y);
      return `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="#f7fbf4"/>`;
    };
    return `<svg class="field" viewBox="0 0 ${w} ${h}" preserveAspectRatio="none" aria-hidden="true">
      <defs><linearGradient id="light" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#062414" stop-opacity=".5"/><stop offset=".45" stop-color="#062414" stop-opacity="0"/><stop offset="1" stop-color="#fffbd0" stop-opacity=".13"/></linearGradient>
      <radialGradient id="corners" cx=".5" cy=".62" r=".62"><stop offset=".4" stop-color="#041a0d" stop-opacity="0"/><stop offset="1" stop-color="#041a0d" stop-opacity=".42"/></radialGradient>
      <linearGradient id="stand" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0c2a1b"/><stop offset="1" stop-color="#0c2a1b" stop-opacity="0"/></linearGradient></defs>
      <rect width="${w}" height="${far}" fill="#0c2a1b"/>${crowd(w, far)}<rect width="${w}" height="${far * 0.62}" fill="url(#stand)"/>
      ${grass}<rect y="${far - 8}" width="${w}" height="${h - far + 8}" fill="url(#light)"/><rect y="${far}" width="${w}" height="${h - far}" fill="url(#corners)"/>
      <rect y="${far - boardHeight - 4}" width="${w}" height="${boardHeight}" fill="#f7fbf4"/>${boardText(0.17, false, 'StatsBomb Open Data')}${boardText(0.83, true, `64 משחקים, ${players.length} שחקנים`)}
      ${chalk([...box(0, 68, 0, 105), [0, 0]], 2.4)}${chalk(box(0, 68, 52.5, 52.5).slice(1, 3))}${chalk(arc(34, 52.5, 9.15, 0, 2 * pi))}
      ${chalk(box(13.8, 54.2, 105, 88.5), 1.7)}${chalk(box(24.8, 43.2, 105, 99.5), 1.5)}${chalk(arc(34, 94, 9.15, pi * 1.205, pi * 1.795), 1.7)}
      ${chalk(box(13.8, 54.2, 0, 16.5), 2.6)}${chalk(box(24.8, 43.2, 0, 5.5), 2.4)}${chalk(arc(34, 11, 9.15, pi * 0.205, pi * 0.795), 2.6)}
      ${spot(52.5, 4, 2)}${spot(94, 2.4, 1.3)}${goal()}</svg>`;
  }

  function drawPitch() {
    const pitch = $('#pitch');
    const rect = pitch.getBoundingClientRect();
    if (!rect.width) return;
    stage = { w: Math.round(rect.width), h: Math.round(rect.height) };
    $$('.field', pitch).forEach((old) => old.remove());
    pitch.insertAdjacentHTML('afterbegin', field());
    placePlayers(true);
  }

  let boardTimer = 0;
  function showSubstitution(next, before, after) {
    const [into] = next.filter((slot) => slot.row && !before.has(slot.row.player.id));
    const leaving = onPitch.filter((slot) => slot.row && !after.has(slot.row.player.id));
    if (!into || !leaving.length) return;
    const out = leaving.find((slot) => slot.key === into.key) || leaving[0];
    clearTimeout(boardTimer);
    $('#board').innerHTML =
      `<div><span class="inn">נכנס ${esc(H.shortName(into.row.player.name))}</span><span class="outt">יוצא ${esc(H.shortName(out.row.player.name))}</span></div>`;
    boardTimer = setTimeout(() => {
      $('#board').innerHTML = '';
    }, 2600);
  }

  function placePlayers(quiet) {
    const pitch = $('#pitch');
    const next = H.lineup(rows);
    const ids = (slots) => new Set(slots.filter((slot) => slot.row).map((slot) => slot.row.player.id));
    const before = ids(onPitch);
    const size = 76 * Math.min(stage.w / 390, stage.h / 440, 1.5);
    const focused = document.activeElement && document.activeElement.dataset ? document.activeElement.dataset.slot : '';
    $$('.pl', pitch).forEach((node) => node.remove());
    // Far players first, so the near ones are drawn over them.
    [...next.entries()]
      .sort((a, b) => b[1].y - a[1].y)
      .forEach(([index, slot]) => {
        if (!slot.row) return;
        const { player, score } = slot.row;
        const [x, y, scale] = project(slot.x, slot.y);
        const link = document.createElement('a');
        link.className = 'pl' + (before.size && !before.has(player.id) ? ' in' : '');
        link.href = '#p-' + player.index;
        link.dataset.slot = String(index);
        link.style.left = x + 'px';
        link.style.top = y + 14 + 'px';
        link.innerHTML =
          shirt(player.team, Math.round(score), Math.round(size * (0.3 + scale * 0.58))) +
          `<b>${esc(H.shortName(player.name))}</b>`;
        link.setAttribute(
          'aria-label',
          `${H.shortName(player.name)}, ${H.team(player.team)[0]}, ציון ${score.toFixed(1)}`
        );
        pitch.append(link);
        if (focused === link.dataset.slot) link.focus({ preventScroll: true });
      });
    if (!quiet) showSubstitution(next, before, ids(next));
    onPitch = next;
  }

  /* ---------- ranking ---------- */

  function rowHTML(row) {
    const { player } = row;
    const moved = (balancedRank.get(player.id) || row.rank) - row.rank;
    const parts = H.contributions(player.components, weights);
    const mix = COMPONENTS.map((c, i) => `<i class="${c.cls}" style="width:${parts[i]}%"></i>`).join('');
    const change = moved
      ? `<small class="${moved > 0 ? 'up' : 'dn'}"><span aria-hidden="true">${moved > 0 ? '▲' : '▼'}</span><span class="vh">${moved > 0 ? 'עלה' : 'ירד'}</span> ${Math.abs(moved)}</small>`
      : '';
    return `<li><a class="row" href="#p-${player.index}"><span class="r">${row.rank}</span>${shirt(player.team, '', 36)}<span><span class="n"><bdi>${esc(H.shortName(player.name))}</bdi></span><span class="t">${esc(H.team(player.team)[0])}, ${H.POSITIONS[player.positionGroup] || ''}</span><span class="mix">${mix}</span></span><span class="s">${row.score.toFixed(1)}${change}</span></a></li>`;
  }

  function matches(row) {
    if (position && row.player.positionGroup !== position) return false;
    if (!query) return true;
    const { name, team } = row.player;
    return [H.shortName(name), name, H.team(team)[0], team].join(' ').toLowerCase().includes(query);
  }

  function drawRanking() {
    const found = rows.filter(matches);
    const share = H.percents(weights);
    $('#rows').innerHTML = found.slice(0, shown).map(rowHTML).join('');
    $('#moreRows').hidden = found.length <= shown;
    $('#rowsStatus').textContent = !found.length
      ? `אין שחקן כזה מעל ${H.MIN_MINUTES} דקות. נסו שם נבחרת.`
      : query || position
        ? `נמצאו ${found.length} שחקנים`
        : '';
    $('#rankLead').textContent =
      `${rows.length} שחקנים ששיחקו ${H.MIN_MINUTES} דקות ומעלה, לפי מאמץ ${share[0]}%, מעורבות ${share[1]}%, הכרעה ${share[2]}%. החץ מראה כמה מקומות זזו מהמדד המאוזן.`;
  }

  /* ---------- a player's page ---------- */

  function drawPlayer(player) {
    const page = $('#player');
    const row = rows.find((r) => r.player === player);
    const peers = rows.filter((r) => r.player.positionGroup === player.positionGroup);
    const peerRank = peers.findIndex((r) => r.player === player) + 1;
    const score = E.compositeScore(player.components, weights);
    const parts = H.contributions(player.components, weights);
    const [teamName, base, trim] = H.team(player.team);
    const name = H.shortName(player.name);
    const role = H.POSITIONS[player.positionGroup] || '';
    const average = averages[player.positionGroup];
    page.style.setProperty('--kit', base);
    page.style.setProperty('--trim', trim);
    page.style.setProperty('--on', inkOn(base));

    const stack = COMPONENTS.map(
      (c, i) => `<i class="${c.cls}" style="width:${parts[i]}%">${parts[i] >= 6 ? parts[i].toFixed(0) : ''}</i>`
    ).join('');
    const factor = (f) => {
      const value = player.components.raw[f.key];
      const mark = average ? `<u style="inset-inline-start:${Math.min(99, (average[f.key] / f.cap) * 100)}%"></u>` : '';
      return `<div class="stat"><p><span>${FACTOR_NAMES[f.key]}</span><b>${value}</b></p><div class="bar"><i style="width:${Math.min(100, (value / f.cap) * 100)}%"></i>${mark}</div></div>`;
    };
    const sections = COMPONENTS.map(
      (c) =>
        `<section class="part ${c.cls}"><h3>${c.name}<b>${player.components[c.key].toFixed(0)}</b></h3>${E.COMPONENT_RECIPE[c.key].map(factor).join('')}</section>`
    ).join('');
    const lab = (section, text, cls) =>
      `<a class="btn ${cls}" href="${esc(H.labLink(E, section, weights, { selectedId: player.id }))}">${text}</a>`;
    const floor = row
      ? ''
      : `<p class="key">שיחק פחות מ-${H.MIN_MINUTES} דקות, ולכן הוא לא נכנס לדירוג ולהרכב. מדגם קטן מטעה.</p>`;

    page.innerHTML = `<div class="hero"><div class="bands"></div><div class="in"><div class="txt"><a class="back" href="#lineup">→ חזרה להרכב</a><h1${/[a-z]/i.test(name) ? ' lang="en"' : ''}>${esc(name)}</h1><p class="full">${esc(player.name)}</p><p class="meta">${esc(teamName)}, ${role}</p></div><div class="shirt">${shirt(player.team, Math.round(score), 0)}</div></div></div>
      <div class="facts"><div><b>${row ? row.rank : '–'}</b><span>במדד שלך</span></div><div><b>${peerRank || '–'}</b><span>מבין ${peers.length} ב${role}</span></div><div><b>${player.minutes}</b><span>דקות ב-${player.matchesPlayed} משחקים</span></div></div>
      <div class="why">${floor}<h2>מאיפה באו <span>${score.toFixed(1)}</span> הנקודות</h2><div class="stack" role="img" aria-label="${COMPONENTS.map((c, i) => `${c.name} ${parts[i].toFixed(1)}`).join(', ')}">${stack}</div>
      <div class="parts">${sections}</div>
      <p class="key"><u></u>ממוצע השחקנים באותה עמדה. כל המספרים ל-90 דקות משחק, והעמודה מתמלאת בתקרה של הנוסחה. מקור: <span dir="ltr">StatsBomb Open Data</span>.</p>
      <div class="actions">${lab('lesson', 'החישוב צעד אחר צעד', '')}${lab('radar', 'השוואה לשחקן אחר', 'ghost')}${lab('explorer', 'כל הספירות שלו', 'ghost')}</div></div>`;
  }

  /* ---------- lesson ---------- */

  function drawLesson() {
    $('#steps').innerHTML = E.CURRICULUM_LESSONS.map((lesson, i) => {
      const link = H.labLink(E, 'course', weights, { curriculumIndex: i });
      return `<li><span class="no">${i + 1}</span><div><h2>${esc(lesson.title.replace(/^\d+\.\s*/, ''))}</h2><p>${esc(lesson.body)}</p><p class="ex">${esc(lesson.exercise)}<a href="${esc(link)}" aria-label="לענות ולבדוק במעבדה, צעד ${i + 1}">לענות ולבדוק</a></p></div></li>`;
    }).join('');
  }

  /* ---------- state and screens ---------- */

  // The chosen weights wait in this browser history step, so Back from the lab shows the same line-up.
  function keptWeights(state) {
    const kept = state && state.weights;
    const valid = kept && H.KEYS.every((key) => Number.isFinite(kept[key]) && kept[key] >= 0 && kept[key] <= 100);
    return valid ? kept : null;
  }

  function keepWeights(event) {
    if (event.target.closest('a[href]')) history.replaceState({ weights }, '');
  }

  function update() {
    rows = H.rank(E, players, weights);
    const share = H.percents(weights);
    COMPONENTS.forEach((c, i) => {
      const slider = $('#fader-' + c.key);
      if (Number(slider.value) !== weights[c.key]) slider.value = weights[c.key];
      slider.style.setProperty('--p', weights[c.key] + '%');
      slider.setAttribute('aria-valuetext', `${share[i]}% מהציון`);
      $('#share-' + c.key).innerHTML = `${share[i]}<i>%</i>`;
    });
    $$('#presets button').forEach((button, i) => {
      button.setAttribute('aria-pressed', String(H.KEYS.every((key) => PRESETS[i][1][key] === weights[key])));
    });
    $('#formula').textContent =
      `הציון על החולצה = ${share[0]}% מאמץ + ${share[1]}% מעורבות + ${share[2]}% הכרעה. שוער מקבל מעט, כי המדד לא מודד עצירות.`;
    $$('a[data-lab]').forEach((link) => {
      link.href = H.labLink(E, link.dataset.lab, weights);
    });
    if (!players.length) return;
    placePlayers();
    $('#top10').innerHTML = rows.slice(0, 10).map(rowHTML).join('');
  }

  function route(event) {
    if (H.isLabHash(location.hash)) {
      location.replace('lab.html' + location.hash);
      return;
    }
    const hash = location.hash.slice(1);
    if (hash === 'main') return; // the skip link stays on the current screen
    const player = hash.startsWith('p-') ? players[Number(hash.slice(2))] : null;
    const view = player ? 'player' : VIEWS.includes(hash) && hash !== 'player' ? hash : 'lineup';
    VIEWS.forEach((name) => {
      $('#' + name).hidden = name !== view;
    });
    document.body.className = 'on-' + view;
    $$('.top nav a').forEach((link) => {
      if (link.getAttribute('href') === '#' + view) link.setAttribute('aria-current', 'page');
      else link.removeAttribute('aria-current');
    });
    $('.top').style.color = player ? inkOn(H.team(player.team)[1]) : '';
    document.title = 'ScoutAI — ' + (player ? H.shortName(player.name) : TITLES[view]);
    if (view === 'player') drawPlayer(player);
    if (view === 'ranking') drawRanking();
    if (view === 'lineup') drawPitch();
    if (view === 'lesson') drawLesson();
    window.scrollTo(0, 0);
    if (event) $('#main').focus({ preventScroll: true });
  }

  function buildControls() {
    $('#presets').innerHTML = PRESETS.map(([name]) => `<button type="button">${name}</button>`).join('');
    $$('#presets button').forEach((button, i) => {
      button.addEventListener('click', () => {
        weights = Object.assign({}, PRESETS[i][1]);
        update();
      });
    });
    $('#faders').innerHTML = COMPONENTS.map(
      (c) =>
        `<div class="fader" style="--c:${c.color};--c-t:${c.text}"><label for="fader-${c.key}">${c.name}<small>${c.hint}</small></label><output id="share-${c.key}" for="fader-${c.key}"></output><input id="fader-${c.key}" type="range" min="0" max="100" step="5" value="${weights[c.key]}"></div>`
    ).join('');
    COMPONENTS.forEach((c) => {
      $('#fader-' + c.key).addEventListener('input', (event) => {
        weights[c.key] = Number(event.target.value);
        update();
      });
    });
    const filters = [
      ['', 'כולם'],
      ['FW', 'התקפה'],
      ['MF', 'קישור'],
      ['DF', 'הגנה'],
      ['GK', 'שוערים']
    ];
    $('#positions').innerHTML = filters
      .map(
        ([value, name]) => `<button type="button" data-position="${value}" aria-pressed="${!value}">${name}</button>`
      )
      .join('');
    $('#positions').addEventListener('click', (event) => {
      const button = event.target.closest('button');
      if (!button) return;
      position = button.dataset.position;
      shown = 20;
      $$('#positions button').forEach((b) => {
        b.setAttribute('aria-pressed', String(b === button));
      });
      drawRanking();
    });
    $('#search').addEventListener('input', (event) => {
      query = event.target.value.trim().toLowerCase();
      shown = 20;
      drawRanking();
    });
    $('#moreRows').addEventListener('click', () => {
      shown += 40;
      drawRanking();
    });
  }

  function averageByPosition() {
    const ranked = players.filter((player) => player.minutes >= H.MIN_MINUTES);
    Object.keys(H.POSITIONS).forEach((group) => {
      const list = ranked.filter((player) => player.positionGroup === group);
      averages[group] = {};
      Object.keys(FACTOR_NAMES).forEach((key) => {
        averages[group][key] = list.reduce((sum, player) => sum + player.components.raw[key], 0) / (list.length || 1);
      });
    });
  }

  buildControls();
  update();
  route();
  window.addEventListener('hashchange', route);
  document.addEventListener('click', keepWeights);

  E.loadLabSources(window.fetch.bind(window))
    .then((lab) => {
      players = lab.store.players;
      players.forEach((player, i) => {
        player.index = i;
      });
      H.rank(E, players, H.DEFAULT_WEIGHTS).forEach((row) => balancedRank.set(row.player.id, row.rank));
      averageByPosition();
      $('#pitchStatus').textContent = '';
      update();
      route();
      let resizeTimer = 0;
      const redraw = () => {
        if (!$('#lineup').hidden) drawPitch();
      };
      window.addEventListener('resize', () => {
        clearTimeout(resizeTimer);
        resizeTimer = setTimeout(redraw, 120);
      });
    })
    .catch(() => {
      $('#pitchStatus').textContent = 'קובץ הנתונים לא נטען. רעננו את הדף או בדקו את החיבור.';
      $('#rowsStatus').textContent = 'קובץ הנתונים לא נטען. רעננו את הדף או בדקו את החיבור.';
    });
})();
