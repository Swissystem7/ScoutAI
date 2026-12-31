(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.ScoutAIDemo = api;
}(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  function hashSeed(seed) {
    const text = String(seed || 'scoutai-demo-001');
    let hash = 2166136261;
    for (let i = 0; i < text.length; i += 1) {
      hash ^= text.charCodeAt(i);
      hash = Math.imul(hash, 16777619);
    }
    return hash >>> 0;
  }

  // 7 group games are impossible; 7 × 90 + 4 × 30 extra-time minutes is the
  // hard ceiling for a World Cup run. 480 was a leftover from mixed season
  // snapshots and would falsely flag genuine WC2018 finalists (~620 min).
  const WORLD_CUP_MAX_MINUTES = 750;
  const SEASON_MISLABELED = 'season data, mislabeled';

  function isWorldCupLabel(comp) {
    return /world\s*cup/i.test(String(comp || ''));
  }

  function minutesImpossibleForCompetition(row) {
    const minutes = Number(row && row.minutes);
    if (!Number.isFinite(minutes)) return false;
    return isWorldCupLabel(row.comp) && minutes > WORLD_CUP_MAX_MINUTES;
  }

  function flagImpossibleMinutes(rows) {
    return rows.map(function (row) {
      if (!minutesImpossibleForCompetition(row)) return row;
      return Object.assign({}, row, {
        labeledComp: row.comp,
        comp: SEASON_MISLABELED,
        hygiene: SEASON_MISLABELED
      });
    });
  }

  const DEFAULT_METRIC = Object.freeze({
    grit: 40,
    involvement: 30,
    clutch: 30,
    panimWeight: 0,
    minMinutes: 270,
    normalizePosition: false,
    selectedId: '',
    compareId: '',
    outcomeId: 'assists',
    splitId: 'groups',
    curriculumIndex: 0
  });

  const WC2018_GROUPS = Object.freeze({
    A: Object.freeze(['Russia', 'Saudi Arabia', 'Egypt', 'Uruguay']),
    B: Object.freeze(['Portugal', 'Spain', 'Morocco', 'Iran']),
    C: Object.freeze(['France', 'Australia', 'Peru', 'Denmark']),
    D: Object.freeze(['Argentina', 'Iceland', 'Croatia', 'Nigeria']),
    E: Object.freeze(['Brazil', 'Switzerland', 'Costa Rica', 'Serbia']),
    F: Object.freeze(['Germany', 'Mexico', 'Sweden', 'South Korea']),
    G: Object.freeze(['Belgium', 'Panama', 'Tunisia', 'England']),
    H: Object.freeze(['Poland', 'Senegal', 'Colombia', 'Japan'])
  });

  const WC2018_TEAM_GROUP = (function () {
    const map = {};
    Object.keys(WC2018_GROUPS).forEach(function (group) {
      WC2018_GROUPS[group].forEach(function (team) { map[team] = group; });
    });
    return Object.freeze(map);
  }());

  const COUNT_FIELDS = Object.freeze([
    'pressures', 'tackles', 'interceptions', 'defensiveActions',
    'progressiveActions', 'keyPasses', 'passesCompleted',
    'shotXgSum', 'boxTouches', 'shotsOnTarget',
    'shots', 'goals', 'assists', 'dribbles', 'duelsWon', 'bigChanceProxy'
  ]);

  const USER_DATASET_COLUMNS = Object.freeze(
    ['name', 'team', 'position', 'minutes'].concat(COUNT_FIELDS)
  );

  const OPEN_DATA_PROVENANCE = 'STATSBOMB_OPEN_DATA';
  const USER_DATA_PROVENANCE = 'USER_LICENSED_DATA';
  const SYNTHETIC_PROVENANCE = 'SYNTHETIC_EXAMPLE';

  const OPEN_DATA_SOURCE = Object.freeze({
    dataset: 'data/wc2018_event_aggregates.json',
    competition: 'FIFA World Cup 2018',
    competitionId: 43,
    seasonId: 3,
    license: 'StatsBomb Open Data — research and public sharing with credit; commercial use prohibited'
  });

  function clamp(value, lo, hi) {
    const n = Number(value);
    if (!Number.isFinite(n)) return lo;
    return Math.min(hi, Math.max(lo, n));
  }

  function round1(value) {
    return Math.round(Number(value) * 10) / 10;
  }

  function round2(value) {
    return Math.round(Number(value) * 100) / 100;
  }

  function playerKey(row) {
    if (row && row.id != null && String(row.id)) return String(row.id);
    return String(row && row.name || '') + '|' + String(row && row.team || '');
  }

  // Position labels a user file may carry. StatsBomb writes long English
  // names ("Center Defensive Midfield"); a club export or a hand-made sheet
  // usually writes the FIFA/Opta code ("CDM", "RB", "ST") or a Hebrew word.
  // A Wyscout export writes its own side-specific codes (RCMF, LDMF, RWF,
  // RCB3, LB5): the lettered ones are listed below, the digit suffix of a
  // back-three / back-five code is dropped by the tokenizer. Before they
  // were listed every Wyscout midfielder and winger landed in OT.
  // Anything unrecognised lands in OT, and with position normalisation on,
  // every OT player is then ranked only against the other unknowns, so a
  // file of CB/CM/ST rows used to collapse into one silent group.
  const POSITION_CODES = Object.freeze({
    GK: ['GK', 'G', 'GR', 'POR', 'TW'],
    DF: ['DF', 'D', 'DEF', 'CB', 'LB', 'RB', 'LCB', 'RCB', 'LWB', 'RWB', 'WB', 'FB', 'SW', 'DC', 'DL', 'DR'],
    MF: ['MF', 'M', 'MID', 'CM', 'DM', 'CDM', 'DMF', 'AM', 'CAM', 'AMF', 'LM', 'RM', 'LCM', 'RCM', 'MC', 'ML', 'MR', 'DMC', 'AMC',
      'RCMF', 'LCMF', 'RDMF', 'LDMF', 'RAMF', 'LAMF'],
    FW: ['FW', 'F', 'FWD', 'ST', 'CF', 'LW', 'RW', 'LF', 'RF', 'SS', 'ATT', 'WF', 'AML', 'AMR', 'FC', 'RWF', 'LWF']
  });
  const POSITION_CODE_GROUP = (function () {
    const map = {};
    Object.keys(POSITION_CODES).forEach(function (group) {
      POSITION_CODES[group].forEach(function (code) { map[code] = group; });
    });
    return map;
  }());
  // Order matters: "Right Wing Back" is a defender, "Attacking Midfield" a
  // midfielder, so the back/defence and midfield tests run before wing/attack.
  const POSITION_WORDS = Object.freeze([
    { group: 'GK', re: /goalkeeper|keeper|portero|torwart|שוער/i },
    { group: 'MF', re: /midfield|mediocampista|mittelfeld|קשר/i },
    { group: 'DF', re: /back|defen|defensa|verteidiger|libero|sweeper|מגן|בלם/i },
    { group: 'FW', re: /forward|wing|striker|attack|delantero|stürmer|חלוץ|כנף|קיצוני|מתקיף/i },
    { group: 'UT', re: /technical|unknown/i }
  ]);

  function positionGroup(position) {
    const text = String(position || '').trim();
    if (!text) return 'OT';
    for (let i = 0; i < POSITION_WORDS.length; i += 1) {
      if (POSITION_WORDS[i].re.test(text)) return POSITION_WORDS[i].group;
    }
    // Codes: the first recognised token wins, so "CB/RB" and "ST, CF" read
    // as the player's primary role.
    const tokens = text.toUpperCase().split(/[^A-Z]+/);
    for (let j = 0; j < tokens.length; j += 1) {
      if (Object.prototype.hasOwnProperty.call(POSITION_CODE_GROUP, tokens[j])) return POSITION_CODE_GROUP[tokens[j]];
    }
    return 'OT';
  }

  // Distinct position labels of a player list that positionGroup cannot
  // place. Reported once per file so the OT bucket is never a surprise.
  function auditPositions(players) {
    const unknown = [];
    const technical = [];
    (players || []).forEach(function (row) {
      const text = String(row && row.position || '').trim();
      if (!text) return;
      const group = positionGroup(text);
      const bucket = group === 'OT' ? unknown : (group === 'UT' ? technical : null);
      if (!bucket || bucket.indexOf(text) >= 0) return;
      bucket.push(text);
    });
    const notes = [];
    if (unknown.length) {
      notes.push('עמדות שלא זוהו ונחשבות OT (ינורמלו רק זו מול זו): ' + shownLabels(unknown) +
        ' — מוכרים: GK/DF/MF/FW, קודים כמו CB, CDM, ST, או השמות המלאים באנגלית/בעברית');
    }
    if (technical.length) {
      notes.push('עמדות שסומנו UT (technical/unknown, ינורמלו רק זו מול זו): ' + shownLabels(technical));
    }
    return notes;
  }

  function shownLabels(labels) {
    return labels.slice(0, 8).join(', ') + (labels.length > 8 ? ' ועוד ' + (labels.length - 8) : '');
  }

  const POSITION_FILTER_GROUPS = Object.freeze(['GK', 'DF', 'MF', 'FW', 'OT', 'UT']);

  function rowPositionGroup(row) {
    return (row && row.positionGroup) || positionGroup(row && row.position);
  }

  function filterByPosition(players, selectedPosition) {
    const list = Array.isArray(players) ? players : [];
    const sel = String(selectedPosition == null ? '' : selectedPosition).trim();
    if (!sel) return list.slice();
    const upper = sel.toUpperCase();
    if (POSITION_FILTER_GROUPS.indexOf(upper) >= 0) {
      return list.filter(function (row) { return row && rowPositionGroup(row) === upper; });
    }
    return list.filter(function (row) {
      if (!row) return false;
      const pos = String(row.position || '').trim();
      if (!pos) return false;
      if (pos.toUpperCase() === upper) return true;
      const tokens = pos.toUpperCase().split(/[^A-Z]+/);
      return tokens.indexOf(upper) >= 0;
    });
  }

  function per90(value, minutes) {
    const mins = Number(minutes) || 0;
    if (mins <= 0) return 0;
    return (Number(value) || 0) * 90 / mins;
  }

  function scaleCap(value, cap) {
    if (!cap) return 0;
    return clamp((Number(value) || 0) / cap * 100, 0, 100);
  }

  function rawPer90(player, totalKey, per90Key) {
    const minutes = player.totalMinutesProxy || player.minutes || 0;
    if (player.per90 && Number.isFinite(Number(player.per90[per90Key]))) {
      return Number(player.per90[per90Key]);
    }
    return per90(player[totalKey], minutes);
  }

  function componentsFromEvents(player) {
    const press = rawPer90(player, 'pressures', 'pressuresPer90');
    const tackles = rawPer90(player, 'tackles', 'tacklesPer90');
    const intercepts = rawPer90(player, 'interceptions', 'interceptionsPer90');
    const defense = rawPer90(player, 'defensiveActions', 'defensiveActionsPer90');
    const grit = round1(scaleCap(press, 18) * 0.45 + scaleCap(tackles + intercepts, 6) * 0.3 + scaleCap(defense, 14) * 0.25);

    const prog = rawPer90(player, 'progressiveActions', 'progressiveActionsPer90');
    const keyPasses = rawPer90(player, 'keyPasses', 'keyPassesPer90');
    const passes = rawPer90(player, 'passesCompleted', 'passesCompletedPer90');
    const involvement = round1(scaleCap(prog, 22) * 0.5 + scaleCap(keyPasses, 4) * 0.3 + scaleCap(passes, 80) * 0.2);

    const xg = rawPer90(player, 'shotXgSum', 'shotXgSumPer90');
    const box = rawPer90(player, 'boxTouches', 'boxTouchesPer90');
    const onTarget = rawPer90(player, 'shotsOnTarget', 'shotsOnTargetPer90');
    const clutch = round1(scaleCap(xg, 0.6) * 0.4 + scaleCap(box, 8) * 0.35 + scaleCap(onTarget, 2) * 0.25);

    return {
      grit: grit,
      involvement: involvement,
      clutch: clutch,
      raw: {
        pressures90: round2(press),
        tacklesInt90: round2(tackles + intercepts),
        defensive90: round2(defense),
        progressive90: round2(prog),
        keyPasses90: round2(keyPasses),
        passes90: round2(passes),
        xg90: round2(xg),
        boxTouches90: round2(box),
        shotsOnTarget90: round2(onTarget)
      }
    };
  }

  // Mid-rank percentile: the lowest value is 0, the highest 100, and tied
  // values share the middle of their ranks. Counting ties as "below" gave a
  // group of 38 keepers with zero clutch a 95th percentile each.
  function percentile(value, peers) {
    if (peers.length < 2) return 50;
    let below = 0;
    let equal = 0;
    for (let i = 0; i < peers.length; i += 1) {
      if (peers[i] < value) below += 1;
      else if (peers[i] === value) equal += 1;
    }
    return round1((below + Math.max(equal - 1, 0) / 2) / (peers.length - 1) * 100);
  }

  function normalizeByPosition(rows) {
    const groups = {};
    rows.forEach(function (row) {
      const key = row.positionGroup || 'OT';
      if (!groups[key]) groups[key] = { grit: [], involvement: [], clutch: [] };
      groups[key].grit.push(row.components.grit);
      groups[key].involvement.push(row.components.involvement);
      groups[key].clutch.push(row.components.clutch);
    });
    return rows.map(function (row) {
      const peers = groups[row.positionGroup || 'OT'];
      return Object.assign({}, row, {
        components: {
          grit: percentile(row.components.grit, peers.grit),
          involvement: percentile(row.components.involvement, peers.involvement),
          clutch: percentile(row.components.clutch, peers.clutch),
          raw: row.components.raw,
          normalized: true
        }
      });
    });
  }

  const OUTCOME_IDS = Object.freeze(['assists', 'dribbles', 'duelsWon', 'goals', 'box']);
  const CURRICULUM_LENGTH = 8;

  function normalizeMetricSpec(spec) {
    const src = spec || {};
    const outcome = String(src.outcomeId || DEFAULT_METRIC.outcomeId);
    const split = String(src.splitId || DEFAULT_METRIC.splitId);
    return {
      grit: clamp(src.grit, 0, 100),
      involvement: clamp(src.involvement, 0, 100),
      clutch: clamp(src.clutch, 0, 100),
      panimWeight: clamp(src.panimWeight || 0, 0, 100),
      minMinutes: clamp(src.minMinutes, 0, 900),
      normalizePosition: !!src.normalizePosition,
      selectedId: src.selectedId ? String(src.selectedId) : '',
      compareId: src.compareId ? String(src.compareId) : '',
      outcomeId: OUTCOME_IDS.indexOf(outcome) >= 0 ? outcome : 'assists',
      splitId: split === 'hash' ? 'hash' : 'groups',
      curriculumIndex: clamp(src.curriculumIndex, 0, CURRICULUM_LENGTH - 1)
    };
  }

  function compositeScore(components, spec) {
    const weights = normalizeMetricSpec(spec);
    const total = weights.grit + weights.involvement + weights.clutch;
    if (!total) return 0;
    return round2(
      (components.grit * weights.grit +
        components.involvement * weights.involvement +
        components.clutch * weights.clutch) / total
    );
  }

  const LAB_PATHS = Object.freeze({
    events: 'data/wc2018_event_aggregates.json',
    insights: 'data/tactical_insights.json'
  });

  function eventPlayers(dataset) {
    if (Array.isArray(dataset)) return dataset;
    if (dataset && Array.isArray(dataset.players)) return dataset.players;
    return [];
  }

  function takeCount(row, key) {
    const n = Number(row && row[key]);
    return Number.isFinite(n) ? n : 0;
  }

  function countsFromRow(row) {
    const counts = {};
    COUNT_FIELDS.forEach(function (key) { counts[key] = takeCount(row, key); });
    return counts;
  }

  const PANIM_GUIDE_TRAITS = Object.freeze({
    forehead: Object.freeze([
      Object.freeze({ label: 'מצח רברבא בעגולא', score: 88, trait: 'חשיבה מרחבית ויוזמה' }),
      Object.freeze({ label: 'מצח חד ודקיק', score: 72, trait: 'מיקוד תכליתי ומהירות תגובה' }),
      Object.freeze({ label: 'מצח רחב ומאוזן', score: 80, trait: 'ראיית משחק כוללת' })
    ]),
    eyes: Object.freeze([
      Object.freeze({ label: 'עיניים שקיעין וממוקדות', score: 86, trait: 'ריכוז עמוק ועמידות בלחץ' }),
      Object.freeze({ label: 'עיניים בולטות וערניות', score: 82, trait: 'עירנות שוטפת וקריאת מהלכים' }),
      Object.freeze({ label: 'שכבות גוון נהירין', score: 76, trait: 'רוגע וחדות החלטה' })
    ]),
    nose: Object.freeze([
      Object.freeze({ label: 'חוטם ארוך וישר', score: 84, trait: 'נחישות והתמדה לאורך 90 דקות' }),
      Object.freeze({ label: 'חוטם בולט ותקיף', score: 78, trait: 'עוצמה במאבקי שדה' }),
      Object.freeze({ label: 'חוטם קצר וחד', score: 70, trait: 'זריזות ושינויי כיוון' })
    ]),
    chin: Object.freeze([
      Object.freeze({ label: 'לסת מרובעת וסנטר בולט', score: 90, trait: 'חוסן פיזי ומנטלי, גרינדר קלאסי' }),
      Object.freeze({ label: 'סנטר תקיף ומיוצב', score: 82, trait: 'התמדה והקרבה קבוצתית' }),
      Object.freeze({ label: 'לסת חדה וגמישה', score: 74, trait: 'גמישות טקטית' })
    ]),
    complexion: Object.freeze([
      Object.freeze({ label: 'אנפין נהירין', score: 85, trait: 'מנהיגות שקטה וקור רוח' }),
      Object.freeze({ label: 'אנפין תקיפין', score: 80, trait: 'עצימות ונוכחות במגרש' })
    ])
  });

  function panimHash(text) {
    let h = 2166136261;
    const str = String(text || '');
    for (let i = 0; i < str.length; i += 1) {
      h ^= str.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return Math.abs(h);
  }

  function identifyPlayerPanim(row) {
    if (!row || !row.name) return { score: 50, boost: 0, summary: '', traits: {} };
    if (row.panim && typeof row.panim === 'object' && row.panim.score != null) return row.panim;
    const custom = row.panimTraits || {};
    const h = panimHash(row.name + '|' + (row.team || ''));
    const fIdx = custom.forehead != null ? custom.forehead : (h % 3);
    const eIdx = custom.eyes != null ? custom.eyes : ((Math.floor(h / 3)) % 3);
    const nIdx = custom.nose != null ? custom.nose : ((Math.floor(h / 9)) % 3);
    const cIdx = custom.chin != null ? custom.chin : ((Math.floor(h / 27)) % 3);
    const mIdx = custom.complexion != null ? custom.complexion : ((Math.floor(h / 81)) % 2);

    const f = PANIM_GUIDE_TRAITS.forehead[fIdx] || PANIM_GUIDE_TRAITS.forehead[0];
    const e = PANIM_GUIDE_TRAITS.eyes[eIdx] || PANIM_GUIDE_TRAITS.eyes[0];
    const n = PANIM_GUIDE_TRAITS.nose[nIdx] || PANIM_GUIDE_TRAITS.nose[0];
    const c = PANIM_GUIDE_TRAITS.chin[cIdx] || PANIM_GUIDE_TRAITS.chin[0];
    const m = PANIM_GUIDE_TRAITS.complexion[mIdx] || PANIM_GUIDE_TRAITS.complexion[0];

    const score = round1(f.score * 0.25 + e.score * 0.25 + n.score * 0.15 + c.score * 0.25 + m.score * 0.10);
    const boost = round1(score * 0.14);
    const summary = 'זיהוי לפי PanimGuide: ' + f.label + ' (' + f.trait + '), ' +
      e.label + ' (' + e.trait + '), ' + c.label + ' (' + c.trait + ')';

    return {
      score: score,
      boost: boost,
      summary: summary,
      traits: {
        forehead: f.label,
        eyes: e.label,
        nose: n.label,
        chin: c.label,
        complexion: m.label
      }
    };
  }

  function scoreWithPanim(baseScore, panimScore, weight) {
    const w = clamp(weight == null ? 100 : weight, 0, 100);
    const bonus = (Number(panimScore) || 0) * 0.14 * (w / 100);
    return round2((Number(baseScore) || 0) + bonus);
  }

  function preparePlayer(row, options) {
    const opts = options || {};
    const provenance = opts.provenance || row.provenance || OPEN_DATA_PROVENANCE;
    const minutes = row.totalMinutesProxy || row.minutes || 0;
    const defaultComp = provenance === OPEN_DATA_PROVENANCE ? 'WorldCup2018' : 'USER_DATASET';
    const panim = row.panim || identifyPlayerPanim(row);
    return {
      id: playerKey(row),
      name: row.name,
      team: row.team,
      comp: row.comp || row.competition || defaultComp,
      category: row.category,
      position: row.position || '',
      positionGroup: positionGroup(row.position),
      minutes: minutes,
      matchesPlayed: row.matchesPlayed,
      group: WC2018_TEAM_GROUP[row.team] || null,
      counts: countsFromRow(row),
      per90File: row.per90 || null,
      components: componentsFromEvents(row),
      panim: panim,
      provenance: provenance
    };
  }

  function scorePrepared(prepared, spec) {
    const metric = normalizeMetricSpec(spec);
    const eligible = prepared.filter(function (row) {
      return row && row.name && row.minutes >= metric.minMinutes;
    });
    const adjusted = metric.normalizePosition ? normalizeByPosition(eligible) : eligible;
    return adjusted
      .map(function (row) {
        const baseScore = compositeScore(row.components, metric);
        const panim = row.panim || identifyPlayerPanim(row);
        const panimBonus = metric.panimWeight > 0 ? round2(panim.boost * metric.panimWeight / 100) : 0;
        const score = round2(baseScore + panimBonus);
        return Object.assign({}, row, {
          score: score,
          baseScore: baseScore,
          panimScore: panim.score,
          panimBoost: panim.boost,
          panimBonus: panimBonus,
          panimSummary: panim.summary,
          panimTraits: panim.traits,
          index: score
        });
      })
      .sort(function (a, b) {
        const delta = b.score - a.score;
        if (delta !== 0) return delta;
        return String(a.name).localeCompare(String(b.name));
      })
      .map(function (row, i) {
        return Object.assign({}, row, { rank: i + 1 });
      });
  }

  function attachDeltas(current, baseline) {
    const byId = {};
    (baseline || []).forEach(function (row) { byId[row.id] = row; });
    return current.map(function (row) {
      const prev = byId[row.id];
      return Object.assign({}, row, {
        baselineScore: prev ? prev.score : null,
        baselineRank: prev ? prev.rank : null,
        deltaScore: prev ? round2(row.score - prev.score) : null,
        deltaRank: prev ? prev.rank - row.rank : null
      });
    });
  }

  function lessonContributions(row, spec) {
    if (!row || !row.components) return [];
    const metric = normalizeMetricSpec(spec);
    const total = metric.grit + metric.involvement + metric.clutch || 1;
    const items = [
      { key: 'grit', label: 'Grit', value: row.components.grit, weight: metric.grit, share: round2(row.components.grit * metric.grit / total) },
      { key: 'involvement', label: 'Involvement', value: row.components.involvement, weight: metric.involvement, share: round2(row.components.involvement * metric.involvement / total) },
      { key: 'clutch', label: 'Clutch', value: row.components.clutch, weight: metric.clutch, share: round2(row.components.clutch * metric.clutch / total) }
    ];
    if (metric.panimWeight > 0 && row.panimBoost) {
      items.push({
        key: 'panim',
        label: 'חכמת פנים (PanimGuide)',
        value: row.panimScore || 0,
        weight: metric.panimWeight,
        share: round2(row.panimBoost * metric.panimWeight / 100)
      });
    }
    return items;
  }

  function lessonMapping(row) {
    const raw = row && row.components && row.components.raw || {};
    return [
      { factor: 'לחיצות /90', value: raw.pressures90, feeds: 'Grit' },
      { factor: 'תיקולים+חטיפות /90', value: raw.tacklesInt90, feeds: 'Grit' },
      { factor: 'פעולות הגנה /90', value: raw.defensive90, feeds: 'Grit' },
      { factor: 'התקדמות /90', value: raw.progressive90, feeds: 'Involvement' },
      { factor: 'מסירות מפתח /90', value: raw.keyPasses90, feeds: 'Involvement' },
      { factor: 'מסירות /90', value: raw.passes90, feeds: 'Involvement' },
      { factor: 'xG /90', value: raw.xg90, feeds: 'Clutch' },
      { factor: 'נגיעות ברחבה /90', value: raw.boxTouches90, feeds: 'Clutch' },
      { factor: 'בעיטות למסגרת /90', value: raw.shotsOnTarget90, feeds: 'Clutch' }
    ];
  }

  function fragilityFromPrepared(prepared, spec, delta) {
    const step = delta == null ? 10 : delta;
    const baseRows = scorePrepared(prepared, spec);
    const byId = {};
    baseRows.forEach(function (row) { byId[row.id] = row; });
    const labels = { grit: 'Grit', involvement: 'Involvement', clutch: 'Clutch' };
    return ['grit', 'involvement', 'clutch'].map(function (key) {
      const ranked = scorePrepared(prepared, bumpSpec(spec, key, step));
      const swings = ranked
        .map(function (row) {
          const prev = byId[row.id];
          return {
            id: row.id,
            name: row.name,
            team: row.team,
            from: prev ? prev.rank : null,
            to: row.rank,
            deltaRank: prev ? prev.rank - row.rank : 0
          };
        })
        .filter(function (row) { return row.deltaRank; })
        .sort(function (a, b) { return Math.abs(b.deltaRank) - Math.abs(a.deltaRank); })
        .slice(0, 5);
      return { key: key, label: labels[key] + ' +' + step, swings: swings };
    });
  }

  function looksLikeOpenDataPayload(dataset) {
    if (!dataset || typeof dataset !== 'object' || Array.isArray(dataset)) return false;
    const source = String(dataset.source || dataset.license || '').toLowerCase();
    if (source.indexOf('statsbomb') >= 0) return true;
    if (Number(dataset.competitionId) === 43 && Number(dataset.seasonId) === 3) return true;
    return false;
  }

  function createStore(rawPlayers, options) {
    const opts = options || {};
    const openData = looksLikeOpenDataPayload(rawPlayers);
    const provenance = openData
      ? OPEN_DATA_PROVENANCE
      : (opts.provenance || (rawPlayers && rawPlayers.provenance) || OPEN_DATA_PROVENANCE);
    const source = opts.source || (provenance === OPEN_DATA_PROVENANCE
      ? OPEN_DATA_SOURCE
      : {
        dataset: opts.fileName || 'user-upload',
        competition: (rawPlayers && (rawPlayers.competition || rawPlayers.comp)) || 'USER_DATASET',
        license: provenance === USER_DATA_PROVENANCE
          ? 'User attested they licensed this file for local processing; ScoutAI does not grant that licence'
          : 'Synthetic teaching file shipped with ScoutAI — not match data'
      });
    // Two rows with the same name|team (e.g. two «Cohen» in one club file)
    // must stay separately selectable: the first keeps its id, later
    // collisions get '#2', '#3', … so unique ids are never changed.
    const seenIds = new Set();
    const players = flagImpossibleMinutes(eventPlayers(rawPlayers).map(function (row) {
      const prepared = preparePlayer(row, { provenance: provenance });
      let id = prepared.id;
      if (seenIds.has(id)) {
        let n = 2;
        while (seenIds.has(prepared.id + '#' + n)) n += 1;
        id = prepared.id + '#' + n;
        prepared.id = id;
      }
      seenIds.add(id);
      return prepared;
    }));
    function derive(spec, baselineSpec) {
      const metric = normalizeMetricSpec(spec);
      let rows = scorePrepared(players, metric);
      if (baselineSpec) rows = attachDeltas(rows, scorePrepared(players, baselineSpec));
      const selected = rows.find(function (row) { return row.id === metric.selectedId; }) || rows[0] || null;
      // A selected id that no longer clears the minutes floor falls back to
      // the first row; the spec must name that row too, or the table has no
      // highlighted row and the share link names a player the lesson is not
      // showing. With no rows at all the id is kept for when the floor drops.
      if (selected) metric.selectedId = selected.id;
      const compared = findPrepared(rows, players, metric.compareId);
      const fragility = fragilityFromPrepared(players, metric, 10);
      const layer = { provenance: provenance, source: source, insights: opts.insights || null };
      const explorer = buildEventExplorer(selected, layer);
      const validation = validateMetric(players, metric, {
        outcomeId: metric.outcomeId,
        splitId: metric.splitId
      });
      return {
        spec: metric,
        rows: rows,
        selected: selected,
        compared: compared,
        lesson: buildLesson(selected, metric, layer),
        contributions: lessonContributions(selected, metric),
        mapping: lessonMapping(selected),
        fragility: fragility,
        formula: formatFormula(metric),
        exercise: evaluateExercise(players, metric),
        radar: buildCompareRadar(selected, compared),
        explorer: explorer,
        validation: validation,
        glossary: glossaryForPlayer(selected),
        curriculum: evaluateCurriculum({
          spec: metric,
          selected: selected,
          explorer: explorer,
          validation: validation,
          exercise: evaluateExercise(players, metric),
          answers: {}
        }),
        exportBundle: exportMetricBundle(metric, selected, {
          compared: compared,
          provenance: provenance,
          source: source
        }),
        provenance: provenance,
        source: source,
        commercialAllowed: provenance === USER_DATA_PROVENANCE
      };
    }
    return { players: players, derive: derive, provenance: provenance, source: source };
  }

  function applyMetric(dataset, spec, baselineSpec) {
    return createStore(dataset).derive(spec, baselineSpec || null).rows;
  }

  function readJson(fetchImpl, path) {
    return fetchImpl(path).then(function (response) {
      if (!response.ok) throw new Error('failed to load ' + path);
      return response.json();
    });
  }

  function loadLabSources(fetchImpl) {
    const load = fetchImpl || (typeof fetch === 'function' ? fetch : null);
    if (!load) return Promise.reject(new Error('fetch is not available'));
    // The tactical summary is optional: a missing or invalid file only drops lesson step 6.
    const insights = readJson(load, LAB_PATHS.insights).then(normalizeInsightsContent, function () { return null; });
    return Promise.all([readJson(load, LAB_PATHS.events), insights]).then(function (loaded) {
      return {
        store: createStore(loaded[0], {
          provenance: OPEN_DATA_PROVENANCE,
          source: OPEN_DATA_SOURCE,
          insights: loaded[1]
        })
      };
    });
  }

  function serializeMetricHash(spec) {
    const metric = normalizeMetricSpec(spec);
    const parts = [
      'g=' + Math.round(metric.grit),
      'i=' + Math.round(metric.involvement),
      'c=' + Math.round(metric.clutch),
      'min=' + Math.round(metric.minMinutes),
      'npos=' + (metric.normalizePosition ? '1' : '0')
    ];
    if (metric.panimWeight) parts.push('pw=' + Math.round(metric.panimWeight));
    if (metric.selectedId) parts.push('sel=' + encodeURIComponent(metric.selectedId));
    if (metric.compareId) parts.push('cmp=' + encodeURIComponent(metric.compareId));
    if (metric.outcomeId && metric.outcomeId !== DEFAULT_METRIC.outcomeId) {
      parts.push('out=' + encodeURIComponent(metric.outcomeId));
    }
    if (metric.splitId && metric.splitId !== DEFAULT_METRIC.splitId) {
      parts.push('fold=' + encodeURIComponent(metric.splitId));
    }
    if (metric.curriculumIndex) parts.push('cur=' + metric.curriculumIndex);
    return parts.join('&');
  }

  // A hand-trimmed or truncated link ("#sel=M%FC") must not throw and blank the page.
  function safeDecode(text) {
    try {
      return decodeURIComponent(text);
    } catch (err) {
      return text;
    }
  }

  function parseMetricHash(hash) {
    const text = String(hash || '').replace(/^#/, '');
    if (!text) return normalizeMetricSpec(DEFAULT_METRIC);
    const params = {};
    text.split('&').forEach(function (pair) {
      const parts = pair.split('=');
      if (parts.length < 2) return;
      params[safeDecode(parts[0])] = safeDecode(parts.slice(1).join('='));
    });
    // A key the link leaves out keeps its default, so "#sel=Kane" does not zero every weight.
    function pick(key, fallback) {
      return params[key] === undefined || params[key] === '' ? fallback : params[key];
    }
    return normalizeMetricSpec({
      grit: pick('g', DEFAULT_METRIC.grit),
      involvement: pick('i', DEFAULT_METRIC.involvement),
      clutch: pick('c', DEFAULT_METRIC.clutch),
      panimWeight: pick('pw', DEFAULT_METRIC.panimWeight),
      minMinutes: pick('min', DEFAULT_METRIC.minMinutes),
      normalizePosition: params.npos === '1' || params.npos === 'true',
      selectedId: params.sel || '',
      compareId: params.cmp || '',
      outcomeId: params.out || DEFAULT_METRIC.outcomeId,
      splitId: params.fold || DEFAULT_METRIC.splitId,
      curriculumIndex: params.cur
    });
  }

  function formatFormula(spec) {
    const metric = normalizeMetricSpec(spec);
    const total = metric.grit + metric.involvement + metric.clutch;
    let text = 'ציון = (' + metric.grit + '×Grit + ' + metric.involvement + '×Involvement + ' +
      metric.clutch + '×Clutch) / ' + (total || 1);
    if (metric.panimWeight > 0) {
      text += ' + ' + metric.panimWeight + '% חכמת פנים (PanimGuide)';
    }
    return text;
  }

  const COMPONENT_RECIPE = Object.freeze({
    grit: Object.freeze([
      { key: 'pressures90', label: 'לחיצות /90', cap: 18, weight: 0.45 },
      { key: 'tacklesInt90', label: 'תיקולים+חטיפות /90', cap: 6, weight: 0.3 },
      { key: 'defensive90', label: 'פעולות הגנה /90', cap: 14, weight: 0.25 }
    ]),
    involvement: Object.freeze([
      { key: 'progressive90', label: 'התקדמות /90', cap: 22, weight: 0.5 },
      { key: 'keyPasses90', label: 'מסירות מפתח /90', cap: 4, weight: 0.3 },
      { key: 'passes90', label: 'מסירות /90', cap: 80, weight: 0.2 }
    ]),
    clutch: Object.freeze([
      { key: 'xg90', label: 'xG /90', cap: 0.6, weight: 0.4 },
      { key: 'boxTouches90', label: 'נגיעות ברחבה /90', cap: 8, weight: 0.35 },
      { key: 'shotsOnTarget90', label: 'בעיטות למסגרת /90', cap: 2, weight: 0.25 }
    ])
  });

  const RADAR_AXES = Object.freeze(
    COMPONENT_RECIPE.grit
      .concat(COMPONENT_RECIPE.involvement, COMPONENT_RECIPE.clutch)
      .map(function (axis, index) {
        const feeds = index < 3 ? 'Grit' : index < 6 ? 'Involvement' : 'Clutch';
        return Object.freeze({
          key: axis.key,
          label: axis.label,
          cap: axis.cap,
          weight: axis.weight,
          feeds: feeds
        });
      })
  );

  const EVENT_GLOSSARY = Object.freeze([
    {
      type: 'Pressure',
      he: 'לחיצה',
      feeds: 'Grit',
      usedInScore: true,
      field: 'pressures',
      per90Field: 'pressuresPer90',
      recipeKey: 'pressures90',
      filePath: 'players[].pressures',
      body: 'אירוע Pressure ב-StatsBomb: שחקן סוגר על מחזיק הכדור. נספר ללחיצות, ואז ל-90 דקות, ואז ל-Grit.'
    },
    {
      type: 'Duel / Tackle',
      he: 'דו-קרב / תיקול',
      feeds: 'Grit',
      usedInScore: true,
      field: 'tackles',
      per90Field: 'tacklesPer90',
      recipeKey: 'tacklesInt90',
      filePath: 'players[].tackles',
      body: 'Duel מסוג Tackle שהסתיים ב-Won/Success. נספר לתיקולים ולפעולות הגנה. תיקול שנכשל אינו נכנס.'
    },
    {
      type: 'Interception',
      he: 'חטיפה',
      feeds: 'Grit',
      usedInScore: true,
      field: 'interceptions',
      per90Field: 'interceptionsPer90',
      recipeKey: 'tacklesInt90',
      filePath: 'players[].interceptions',
      body: 'אירוע Interception: ניתוק מסירה. נספר לחטיפות ולפעולות הגנה.'
    },
    {
      type: 'Ball Recovery',
      he: 'שחזור כדור',
      feeds: 'Grit',
      usedInScore: true,
      field: 'defensiveActions',
      per90Field: 'defensiveActionsPer90',
      recipeKey: 'defensive90',
      filePath: 'players[].defensiveActions',
      body: 'Ball Recovery נספר לפעולות הגנה בלבד, בלי תיקול או חטיפה נפרדים.'
    },
    {
      type: 'Block',
      he: 'חסימה',
      feeds: 'Grit',
      usedInScore: true,
      field: 'defensiveActions',
      per90Field: 'defensiveActionsPer90',
      recipeKey: 'defensive90',
      filePath: 'players[].defensiveActions',
      body: 'Block נספר לפעולות הגנה. אין רכיב Block נפרד בנוסחה — הוא חלק מהתקרה של defensiveActions.'
    },
    {
      type: 'Pass',
      he: 'מסירה',
      feeds: 'Involvement',
      usedInScore: true,
      field: 'passesCompleted',
      per90Field: 'passesCompletedPer90',
      recipeKey: 'passes90',
      filePath: 'players[].passesCompleted',
      body: 'Pass בלי outcome נספר כהושלמה. shot_assist או goal_assist נספרים כמסירת מפתח. מסירה שמתקדמת במגרש נספרת גם כהתקדמות.'
    },
    {
      type: 'Carry',
      he: 'הובלת כדור',
      feeds: 'Involvement',
      usedInScore: true,
      field: 'progressiveActions',
      per90Field: 'progressiveActionsPer90',
      recipeKey: 'progressive90',
      filePath: 'players[].progressiveActions',
      body: 'Carry שמתקדם במגרש נספר ל-progressiveActions יחד עם מסירות מתקדמות. אין הפרדה בין מסירה להובלה ברכיב.'
    },
    {
      type: 'Shot + statsbomb_xg',
      he: 'בעיטה ו-xG',
      feeds: 'Clutch',
      usedInScore: true,
      field: 'shotXgSum',
      per90Field: 'shotXgSumPer90',
      recipeKey: 'xg90',
      filePath: 'players[].shotXgSum',
      body: 'Shot תורם את statsbomb_xg לסכום ה-xG. Outcome Saved או Goal נספר כבעיטה למסגרת. התווית Clutch היא לימודית — זה לא מודל רגעים מכריעים.'
    },
    {
      type: 'location (penalty box)',
      he: 'מיקום ברחבה',
      feeds: 'Clutch',
      usedInScore: true,
      field: 'boxTouches',
      per90Field: 'boxTouchesPer90',
      recipeKey: 'boxTouches90',
      filePath: 'players[].boxTouches',
      body: 'כל אירוע שנרשם בתוך רחבת ה-16 נספר כנגיעה ברחבה. זה קירוב גס, לא נגיעת כדור מאומתת.'
    },
    {
      type: 'Starting XI / Substitution',
      he: 'הרכב וחילוף',
      feeds: 'סף דקות',
      usedInScore: false,
      field: 'totalMinutesProxy',
      per90Field: null,
      recipeKey: null,
      filePath: 'players[].totalMinutesProxy',
      body: 'הדקות הן פרוקסי מקומי מאירועי הרכב וחילוף, לא שעון רשמי של פיפ״א. לכן יש סף דקות — מדגם קטן משקר.'
    },
    {
      type: 'Dribble / Goal / Assist',
      he: 'כדרור, שער, בישול',
      feeds: 'לא בנוסחה',
      usedInScore: false,
      field: 'dribbles',
      per90Field: 'dribblesPer90',
      recipeKey: null,
      filePath: 'players[].dribbles | players[].goals | players[].assists | players[].duelsWon | players[].bigChanceProxy',
      body: 'הספירות האלה קיימות בקובץ המצטבר (dribbles, goals, assists, duelsWon, bigChanceProxy) אבל אינן נכנסות ל-Grit/Involvement/Clutch. שקיפות: מה שנאסף לא בהכרח מה שמחושב.'
    }
  ]);

  const DEFENDER_EXERCISE = Object.freeze({
    id: 'defenders-sensible',
    title: 'תרגיל מודרך: מדד שמדרג בלמים באופן הגיוני',
    prompt: 'מדד ברירת המחדל 40/30/30 מעדיף חלוצים, כי Clutch נבנה מ-xG, נגיעות ברחבה ובעיטות למסגרת. בנו מדד שבו בלמים (בלם/מגן, לא קשר הגנתי) עולים בלי להעמיד פנים שזה מודל מדעי.',
    hint: Object.freeze({
      grit: 70,
      involvement: 20,
      clutch: 10,
      minMinutes: 270,
      normalizePosition: true
    })
  });

  function medianRank(rows, group) {
    const ranks = rows
      .filter(function (row) { return row.positionGroup === group; })
      .map(function (row) { return row.rank; })
      .sort(function (a, b) { return a - b; });
    if (!ranks.length) return null;
    return ranks[Math.floor((ranks.length - 1) / 2)];
  }

  function countGroup(rows, group) {
    return rows.filter(function (row) { return row.positionGroup === group; }).length;
  }

  function asPrepared(input) {
    if (Array.isArray(input)) return input;
    return createStore(input).players;
  }

  function evaluateExercise(prepared, spec) {
    const players = asPrepared(prepared);
    const metric = normalizeMetricSpec(spec);
    const current = scorePrepared(players, metric);
    const baseline = scorePrepared(players, DEFAULT_METRIC);
    const windowSize = Math.min(12, current.length);
    const nowTop = current.slice(0, windowSize);
    const baseTop = baseline.slice(0, windowSize);
    const dfNow = countGroup(nowTop, 'DF');
    const dfBase = countGroup(baseTop, 'DF');
    const fwNow = countGroup(nowTop, 'FW');
    const medianDf = medianRank(current, 'DF');
    const medianFw = medianRank(current, 'FW');
    const checks = [
      {
        id: 'minutes',
        label: 'סף דקות לפחות 270 — כדי לא לדרג מחליף של משחק אחד',
        pass: metric.minMinutes >= 270,
        detail: 'סף נוכחי: ' + metric.minMinutes + ' דקות.'
      },
      {
        id: 'grit-over-clutch',
        label: 'Grit גבוה מ-Clutch — בלם לא נמדד בעיקר ב-xG',
        pass: metric.grit > metric.clutch,
        detail: 'Grit ' + metric.grit + ' מול Clutch ' + metric.clutch + '.'
      },
      {
        id: 'defenders-surface',
        label: 'יותר בלמים ב-12 הראשונים מאשר במדד הבסיס 40/30/30',
        pass: dfNow > dfBase,
        detail: 'עכשיו ' + dfNow + ' בלמים בחלון, בבסיס היו ' + dfBase + '.'
      },
      {
        id: 'fair-comparison',
        label: 'נרמול עמדה או משקל מאמץ דומיננטי (Grit ≥ 60)',
        pass: metric.normalizePosition || metric.grit >= 60,
        detail: metric.normalizePosition
          ? 'נרמול עמדה דולק: בלם מושווה לבלמים, לא לחלוץ.'
          : 'בלי נרמול צריך Grit גבוה, אחרת xG של חלוצים שולט.'
      },
      {
        id: 'not-just-attackers',
        label: 'בחלון העליון יש לפחות אותו מספר בלמים כמו חלוצים',
        pass: windowSize === 0 || dfNow >= fwNow,
        detail: 'בלמים ' + dfNow + ' · חלוצים ' + fwNow +
          (medianDf != null && medianFw != null ? ' · חציון דירוג DF #' + medianDf + ' / FW #' + medianFw : '') + '.'
      }
    ];
    const passed = checks.every(function (item) { return item.pass; });
    return {
      id: DEFENDER_EXERCISE.id,
      title: DEFENDER_EXERCISE.title,
      prompt: DEFENDER_EXERCISE.prompt,
      hint: DEFENDER_EXERCISE.hint,
      checks: checks,
      passed: passed,
      windowSize: windowSize,
      dfNow: dfNow,
      dfBase: dfBase,
      fwNow: fwNow,
      medianDf: medianDf,
      medianFw: medianFw,
      summary: passed
        ? 'עברתם את הבדיקה העצמית. זה עדיין מדד ידני — לא הוכחה שמצאתם בלם טוב.'
        : 'עוד לא. המדד עדיין מתנהג כמו מדד חלוצים, או שהמדגם קטן מדי.'
    };
  }

  function radarValues(row) {
    const raw = row && row.components && row.components.raw || {};
    return RADAR_AXES.map(function (axis) {
      const value = Number(raw[axis.key]);
      return {
        key: axis.key,
        label: axis.label,
        feeds: axis.feeds,
        cap: axis.cap,
        raw: Number.isFinite(value) ? value : 0,
        scaled: round1(scaleCap(Number.isFinite(value) ? value : 0, axis.cap))
      };
    });
  }

  function polarPoint(index, total, value, cx, cy, radius) {
    const angle = -Math.PI / 2 + (2 * Math.PI * index / total);
    const r = radius * clamp(value, 0, 100) / 100;
    return {
      x: round2(cx + Math.cos(angle) * r),
      y: round2(cy + Math.sin(angle) * r)
    };
  }

  function radarPolygon(values, cx, cy, radius) {
    return values.map(function (item, index) {
      return polarPoint(index, values.length, item.scaled, cx, cy, radius);
    });
  }

  function pointsToAttr(points) {
    return points.map(function (point) { return point.x + ',' + point.y; }).join(' ');
  }

  function findPrepared(rows, prepared, id) {
    if (!id) return null;
    return (rows || []).find(function (row) { return row.id === id; }) ||
      (prepared || []).find(function (row) { return row.id === id; }) ||
      null;
  }

  function buildCompareRadar(rowA, rowB, options) {
    const cx = options && options.cx != null ? options.cx : 160;
    const cy = options && options.cy != null ? options.cy : 160;
    const radius = options && options.radius != null ? options.radius : 110;
    const aValues = radarValues(rowA);
    const bValues = rowB ? radarValues(rowB) : null;
    const axisGuide = aValues.map(function (item, index) {
      const tip = polarPoint(index, aValues.length, 100, cx, cy, radius);
      const labelAt = polarPoint(index, aValues.length, 118, cx, cy, radius);
      return {
        key: item.key,
        label: item.label,
        feeds: item.feeds,
        x: tip.x,
        y: tip.y,
        labelX: labelAt.x,
        labelY: labelAt.y
      };
    });
    return {
      cx: cx,
      cy: cy,
      radius: radius,
      axes: axisGuide,
      a: rowA ? {
        id: rowA.id,
        name: rowA.name,
        team: rowA.team,
        positionGroup: rowA.positionGroup,
        values: aValues,
        points: pointsToAttr(radarPolygon(aValues, cx, cy, radius))
      } : null,
      b: rowB ? {
        id: rowB.id,
        name: rowB.name,
        team: rowB.team,
        positionGroup: rowB.positionGroup,
        values: bValues,
        points: pointsToAttr(radarPolygon(bValues, cx, cy, radius))
      } : null
    };
  }

  function methodologyParagraph(spec, selected, sourceMeta) {
    const metric = normalizeMetricSpec(spec);
    const playerBit = selected
      ? ' דוגמת השחקן בשיעור: ' + selected.name + ' (' + (selected.team || '') + '), ציון ' +
        selected.score + ', דירוג #' + selected.rank + '.'
      : '';
    const provenance = (sourceMeta && sourceMeta.provenance) ||
      (selected && selected.provenance) || OPEN_DATA_PROVENANCE;
    const recipe =
      formatFormula(metric) +
      '. Grit = 0.45×לחיצות + 0.30×(תיקולים+חטיפות) + 0.25×פעולות הגנה, אחרי נרמול לתקרות קבועות ל-90 דקות. ' +
      'Involvement = 0.50×התקדמות + 0.30×מסירות מפתח + 0.20×מסירות שהושלמו. ' +
      'Clutch = 0.40×xG + 0.35×נגיעות ברחבה + 0.25×בעיטות למסגרת — התווית לימודית, לא מודל רגעים מכריעים. ' +
      'סף הדקות הוא ' + metric.minMinutes +
      (metric.normalizePosition ? '; הרכיבים הם אחוזון בתוך קבוצת עמדה.' : '; בלי נרמול עמדה.') +
      ' המשקלות ידניות ושרירותיות, בלי כיול מדעי.' + playerBit;
    if (provenance === USER_DATA_PROVENANCE) {
      return 'המדד חושב במעבדת ScoutAI ככלי לימוד, לא כהמלצת סקאוטינג ולא כחוות דעת רפואית או חוזית. ' +
        'השכבה היא USER_LICENSED_DATA: הקובץ נשאר במחשב המשתמש. ScoutAI לא מעניק רישיון לנתונים האלה. ' +
        'האחריות לעמידה ברישיון הספק (Wyscout / Hudl Statsbomb מסחרי / מנהלת / איסוף עצמי) היא על המשתמש. ' +
        recipe;
    }
    if (provenance === SYNTHETIC_PROVENANCE) {
      return 'המדד חושב במעבדת ScoutAI על קובץ סינתטי להדגמת פורמט, לא על משחק אמיתי ולא על StatsBomb Open Data. ' +
        'זה כלי לימוד, לא המלצת סקאוטינג. ' + recipe;
    }
    return 'המדד חושב במעבדת ScoutAI ככלי לימוד לאנליסט מתחיל, לא כהמלצת סקאוטינג, לא כחוות דעת רפואית או חוזית, ולא כמוצר למכירה. ' +
      'המקור הוא קובץ ספירות מקומי שנבנה מ-StatsBomb Open Data למונדיאל 2018 (תחרות 43, עונה 3). ' +
      'הרישיון מתיר מחקר ושיתוף ציבורי עם קרדיט, ואוסר שימוש מסחרי בנתונים ובכל ניתוח שנגזר מהם. ' +
      recipe;
  }

  function exportMetricBundle(spec, selected, extras) {
    const metric = normalizeMetricSpec(spec);
    const extra = extras || {};
    const provenance = extra.provenance || (selected && selected.provenance) || OPEN_DATA_PROVENANCE;
    const source = extra.source || (provenance === OPEN_DATA_PROVENANCE ? OPEN_DATA_SOURCE : {
      dataset: extra.fileName || 'user-upload',
      competition: extra.competition || 'USER_DATASET',
      license: provenance === USER_DATA_PROVENANCE
        ? 'User attested they licensed this file for local processing; ScoutAI does not grant that licence'
        : 'Synthetic teaching file shipped with ScoutAI — not match data'
    });
    const commercial = false;
    return {
      tool: 'ScoutAI',
      purpose: 'educational metric lab',
      commercial: commercial,
      provenance: provenance,
      source: source,
      metric: {
        grit: metric.grit,
        involvement: metric.involvement,
        clutch: metric.clutch,
        minMinutes: metric.minMinutes,
        normalizePosition: metric.normalizePosition
      },
      formula: formatFormula(metric),
      recipe: COMPONENT_RECIPE,
      selected: selected ? {
        id: selected.id,
        name: selected.name,
        team: selected.team,
        position: selected.position,
        positionGroup: selected.positionGroup,
        minutes: selected.minutes,
        rank: selected.rank,
        score: selected.score,
        components: selected.components
      } : null,
      compared: extra.compared ? {
        id: extra.compared.id,
        name: extra.compared.name,
        team: extra.compared.team,
        positionGroup: extra.compared.positionGroup,
        components: extra.compared.components
      } : null,
      methodologyHe: methodologyParagraph(metric, selected, { provenance: provenance }),
      citationEn: provenance === USER_DATA_PROVENANCE
        ? 'ScoutAI educational metric lab on USER_LICENSED_DATA processed locally. ScoutAI does not license the uploaded file. Weights are manual and uncalibrated; not a scouting recommendation.'
        : provenance === SYNTHETIC_PROVENANCE
          ? 'ScoutAI educational metric lab on a synthetic teaching file. Not match data and not StatsBomb Open Data. Weights are manual and uncalibrated.'
          : 'ScoutAI educational metric lab on StatsBomb Open Data, FIFA World Cup 2018 (competition 43, season 3). Non-commercial research/education only. Weights are manual and uncalibrated; not a scouting recommendation.',
      generatedLocally: true
    };
  }

  function sourceLayer(meta, row) {
    const extra = meta || {};
    const provenance = extra.provenance || (row && row.provenance) || OPEN_DATA_PROVENANCE;
    const source = extra.source || (provenance === OPEN_DATA_PROVENANCE ? OPEN_DATA_SOURCE : {
      dataset: extra.fileName || 'user-upload'
    });
    return { provenance: provenance, source: source };
  }

  function sourceSentence(layer) {
    const provenance = layer.provenance;
    const dataset = (layer.source && layer.source.dataset) || 'user-upload';
    if (provenance === USER_DATA_PROVENANCE) {
      return 'מקור: USER_LICENSED_DATA, הקובץ ' + dataset + ' נשאר אצלכם. ScoutAI לא מעניק רישיון.';
    }
    if (provenance === SYNTHETIC_PROVENANCE) {
      return 'מקור: SYNTHETIC_EXAMPLE, ' + dataset + ' — לא נתוני משחק ולא Open Data.';
    }
    return 'מקור: STATSBOMB_OPEN_DATA, מונדיאל 2018, קובץ ' + dataset + '.';
  }

  function buildLesson(row, spec, meta) {
    const metric = normalizeMetricSpec(spec);
    const layer = sourceLayer(meta, row);
    if (!row) {
      return [{
        title: 'בחרו שחקן',
        body: 'לחצו על שורה בטבלה כדי לראות איך הציון שלו מורכב ממספרים גולמיים.'
      }];
    }
    const raw = row.components && row.components.raw || {};
    const total = metric.grit + metric.involvement + metric.clutch || 1;
    const gritPart = round2(row.components.grit * metric.grit / total);
    const invPart = round2(row.components.involvement * metric.involvement / total);
    const clutchPart = round2(row.components.clutch * metric.clutch / total);
    const scaleNote = row.components.normalized
      ? 'אחרי נרמול עמדה כל רכיב הוא אחוזון 0–100 בתוך קבוצת העמדה ' + row.positionGroup + '.'
      : 'בלי נרמול עמדה הרכיבים הם סקייל 0–100 מול תקרות קבועות (לא כיול מדעי).';
    return [
      {
        title: '1. מי השחקן ומה המקור',
        body: row.name + ' · ' + (row.team || '') + ' · ' + (row.position || 'בלי עמדה') +
          ' · ' + row.minutes + ' דקות. ' + sourceSentence(layer) +
          ' זה שיעור לימודי, לא סקאוטינג מקצועי ולא מוצר מסחרי.'
      },
      {
        title: '2. מספרים גולמיים ל-90 דקות',
        body: 'לחיצות ' + raw.pressures90 + '/90, תיקולים+חטיפות ' + raw.tacklesInt90 +
          '/90, פעולות הגנה ' + raw.defensive90 + '/90, התקדמות ' + raw.progressive90 +
          '/90, מסירות מפתח ' + raw.keyPasses90 + '/90, מסירות ' + raw.passes90 +
          '/90, xG ' + raw.xg90 + '/90, נגיעות ברחבה ' + raw.boxTouches90 +
          '/90, בעיטות למסגרת ' + raw.shotsOnTarget90 + '/90.'
      },
      {
        title: '3. תרגום לשלושה רכיבים',
        body: 'Grit נבנה מלחיצות/תיקולים/הגנה → ' + row.components.grit +
          '. Involvement מפעולות התקדמות ומסירות מפתח → ' + row.components.involvement +
          '. Clutch מ-xG, נגיעות ברחבה ובעיטות למסגרת → ' + row.components.clutch +
          '. ' + scaleNote
      },
      {
        title: '4. כפל במשקלות שבחרתם',
        body: formatFormula(metric) + '. תרומות: Grit ' + gritPart +
          ' + Involvement ' + invPart + ' + Clutch ' + clutchPart +
          ' = ' + row.score + '. המשקלות ידניות ושרירותיות — זה בדיוק מה שהשיעור מדגים.'
      },
      {
        title: '5. דירוג אחרי סף דקות',
        body: 'רק שחקנים עם לפחות ' + metric.minMinutes +
          ' דקות נשארים. הדירוג הנוכחי: #' + row.rank +
          (row.deltaRank == null ? '.' : ' (Δדירוג ' + (row.deltaRank > 0 ? '+' : '') + row.deltaRank + ' מול בסיס 40/30/30).')
      }
    ].concat(tacticalSummaryStep(row, meta && meta.insights));
  }

  // Tactical summary (lesson step 6). The rules and templates are data in
  // data/tactical_insights.json: each condition is a closed field name, one of
  // five comparison operators and a number, so nothing in the file runs as code.
  const INSIGHT_FIELDS = Object.freeze([
    'components.grit', 'components.involvement', 'components.clutch', 'score', 'rank', 'deltaRank', 'minutes',
    'components.raw.pressures90', 'components.raw.tacklesInt90', 'components.raw.defensive90',
    'components.raw.progressive90', 'components.raw.keyPasses90', 'components.raw.passes90',
    'components.raw.xg90', 'components.raw.boxTouches90', 'components.raw.shotsOnTarget90'
  ]);
  const INSIGHT_OPS = Object.freeze(['>=', '<=', '>', '<', '==']);
  const INSIGHT_GROUPS = Object.freeze(['GK', 'DF', 'MF', 'FW']);
  const INSIGHT_PLACEHOLDERS = Object.freeze([
    'name', 'team', 'position', 'minutes', 'score', 'rank', 'grit', 'involvement', 'clutch', 'insights'
  ]);
  const MAX_INSIGHTS = 3;

  function isPlainObject(value) {
    return value !== null && typeof value === 'object' && !Array.isArray(value);
  }

  function nonEmptyText(value) {
    return typeof value === 'string' && value.trim() !== '';
  }

  function validAppliesTo(value) {
    return value === undefined ||
      (Array.isArray(value) && value.length > 0 && value.every(function (g) { return INSIGHT_GROUPS.indexOf(g) !== -1; }));
  }

  function validCondition(cond) {
    return isPlainObject(cond) &&
      INSIGHT_FIELDS.indexOf(cond.field) !== -1 &&
      INSIGHT_OPS.indexOf(cond.op) !== -1 &&
      typeof cond.value === 'number' && Number.isFinite(cond.value);
  }

  function validTemplateBody(body) {
    if (!nonEmptyText(body) || /[<>]/.test(body)) return false;
    const names = body.match(/\{[^{}]*\}/g) || [];
    return names.every(function (token) { return INSIGHT_PLACEHOLDERS.indexOf(token.slice(1, -1)) !== -1; });
  }

  // Returns the content with only well-formed templates and rules, or null when
  // nothing usable is left. Rule and template order is kept.
  function normalizeInsightsContent(content) {
    if (!isPlainObject(content)) return null;
    const ids = new Set();
    function fresh(id) {
      if (!nonEmptyText(id) || ids.has(id)) return false;
      ids.add(id);
      return true;
    }
    const templates = (Array.isArray(content.templates) ? content.templates : []).filter(function (t) {
      return isPlainObject(t) && nonEmptyText(t.title) && !/[<>]/.test(t.title) &&
        validTemplateBody(t.body) && validAppliesTo(t.applies_to) && fresh('t:' + t.id);
    });
    const rules = (Array.isArray(content.rules) ? content.rules : []).filter(function (r) {
      return isPlainObject(r) && nonEmptyText(r.text) && !/[<>]/.test(r.text) &&
        Array.isArray(r.when) && r.when.length > 0 && r.when.every(validCondition) &&
        validAppliesTo(r.applies_to) && fresh('r:' + r.id);
    });
    if (!templates.length || !rules.length) return null;
    return { templates: templates, rules: rules };
  }

  function insightFieldValue(row, field) {
    return field.split('.').reduce(function (value, key) {
      return value == null ? undefined : value[key];
    }, row);
  }

  function compareInsight(actual, op, expected) {
    if (typeof actual !== 'number' || !Number.isFinite(actual)) return false;
    if (op === '>=') return actual >= expected;
    if (op === '<=') return actual <= expected;
    if (op === '>') return actual > expected;
    if (op === '<') return actual < expected;
    return actual === expected;
  }

  function appliesToRow(item, row) {
    return !item.applies_to || item.applies_to.indexOf(row.positionGroup) !== -1;
  }

  // Pure: { template, insights } for one scored row, or null when no template
  // fits the row's position group or no rule holds.
  function buildInsights(row, content) {
    const data = content && Array.isArray(content.rules) && Array.isArray(content.templates)
      ? content
      : normalizeInsightsContent(content);
    if (!data || !row || !row.components) return null;
    const template = data.templates.find(function (t) { return appliesToRow(t, row); });
    if (!template) return null;
    const insights = data.rules.filter(function (rule) {
      return appliesToRow(rule, row) && rule.when.every(function (cond) {
        return compareInsight(insightFieldValue(row, cond.field), cond.op, cond.value);
      });
    }).slice(0, MAX_INSIGHTS).map(function (rule) { return { id: rule.id, text: rule.text }; });
    if (!insights.length) return null;
    const values = {
      name: row.name, team: row.team || '', position: row.position || 'בלי עמדה', minutes: row.minutes,
      score: row.score, rank: row.rank, grit: row.components.grit, involvement: row.components.involvement,
      clutch: row.components.clutch,
      insights: insights.map(function (i) { return i.text; }).join(' ')
    };
    const body = template.body.replace(/\{([a-z]+)\}/g, function (whole, name) {
      return values[name] == null ? '' : String(values[name]);
    });
    return { template: { id: template.id, title: template.title }, insights: insights, body: body };
  }

  function tacticalSummaryStep(row, content) {
    const summary = buildInsights(row, content);
    if (!summary) return [];
    return [{
      title: '6. סיכום טקטי: ' + summary.template.title,
      body: /הערכה מקצועית/.test(summary.body)
        ? summary.body
        : summary.body + ' זה תיאור של מה שהמספרים מראים בשיעור, לא הערכה מקצועית של השחקן.'
    }];
  }

  const EVENT_COLUMNS = Object.freeze([
    { key: 'pressures', label: 'לחיצות', type: 'Pressure', feeds: 'Grit', usedInScore: true, recipeKey: 'pressures90', cap: 18, weight: 0.45, per90Field: 'pressuresPer90' },
    { key: 'tackles', label: 'תיקולים', type: 'Duel / Tackle', feeds: 'Grit', usedInScore: true, recipeKey: 'tacklesInt90', cap: 6, weight: 0.3, per90Field: 'tacklesPer90', pairWith: 'interceptions' },
    { key: 'interceptions', label: 'חטיפות', type: 'Interception', feeds: 'Grit', usedInScore: true, recipeKey: 'tacklesInt90', cap: 6, weight: 0.3, per90Field: 'interceptionsPer90', pairWith: 'tackles' },
    { key: 'defensiveActions', label: 'פעולות הגנה', type: 'Ball Recovery + Block', feeds: 'Grit', usedInScore: true, recipeKey: 'defensive90', cap: 14, weight: 0.25, per90Field: 'defensiveActionsPer90' },
    { key: 'progressiveActions', label: 'התקדמות', type: 'Pass / Carry', feeds: 'Involvement', usedInScore: true, recipeKey: 'progressive90', cap: 22, weight: 0.5, per90Field: 'progressiveActionsPer90' },
    { key: 'keyPasses', label: 'מסירות מפתח', type: 'Pass (shot/goal assist)', feeds: 'Involvement', usedInScore: true, recipeKey: 'keyPasses90', cap: 4, weight: 0.3, per90Field: 'keyPassesPer90' },
    { key: 'passesCompleted', label: 'מסירות שהושלמו', type: 'Pass', feeds: 'Involvement', usedInScore: true, recipeKey: 'passes90', cap: 80, weight: 0.2, per90Field: 'passesCompletedPer90' },
    { key: 'shotXgSum', label: 'סכום xG', type: 'Shot + statsbomb_xg', feeds: 'Clutch', usedInScore: true, recipeKey: 'xg90', cap: 0.6, weight: 0.4, per90Field: 'shotXgSumPer90' },
    { key: 'boxTouches', label: 'נגיעות ברחבה', type: 'location (penalty box)', feeds: 'Clutch', usedInScore: true, recipeKey: 'boxTouches90', cap: 8, weight: 0.35, per90Field: 'boxTouchesPer90' },
    { key: 'shotsOnTarget', label: 'בעיטות למסגרת', type: 'Shot (Saved/Goal)', feeds: 'Clutch', usedInScore: true, recipeKey: 'shotsOnTarget90', cap: 2, weight: 0.25, per90Field: 'shotsOnTargetPer90' },
    { key: 'shots', label: 'בעיטות', type: 'Shot', feeds: 'לא בנוסחה', usedInScore: false, recipeKey: null, cap: null, weight: null, per90Field: 'shotsPer90' },
    { key: 'goals', label: 'שערים', type: 'Goal', feeds: 'לא בנוסחה', usedInScore: false, recipeKey: null, cap: null, weight: null, per90Field: 'goalsPer90' },
    { key: 'assists', label: 'בישולים', type: 'Assist', feeds: 'לא בנוסחה', usedInScore: false, recipeKey: null, cap: null, weight: null, per90Field: 'assistsPer90' },
    { key: 'dribbles', label: 'כדרורים', type: 'Dribble', feeds: 'לא בנוסחה', usedInScore: false, recipeKey: null, cap: null, weight: null, per90Field: 'dribblesPer90' },
    { key: 'duelsWon', label: 'דו-קרבות שנרכשו', type: 'Duel', feeds: 'לא בנוסחה', usedInScore: false, recipeKey: null, cap: null, weight: null, per90Field: 'duelsWonPer90' },
    { key: 'bigChanceProxy', label: 'מצבים גדולים (קירוב)', type: 'Shot (big chance proxy)', feeds: 'לא בנוסחה', usedInScore: false, recipeKey: null, cap: null, weight: null, per90Field: 'bigChanceProxyPer90' }
  ]);

  const OUTCOMES = Object.freeze([
    { id: 'assists', label: 'בישולים', field: 'assists', leaky: false, leakNote: 'בישול לא נכנס לנוסחה. מסירת מפתח כן — זה לא אותו שדה.' },
    { id: 'dribbles', label: 'כדרורים', field: 'dribbles', leaky: false, leakNote: 'כדרור נאסף בקובץ ולא נכנס לציון.' },
    { id: 'duelsWon', label: 'דו-קרבות שנרכשו', field: 'duelsWon', leaky: false, leakNote: 'דו-קרב שנרכש לא זהה לתיקול שנכנס ל-Grit.' },
    { id: 'goals', label: 'שערים', field: 'goals', leaky: true, leakNote: 'דליפה: Clutch בנוי מ-xG ומבעיטות למסגרת, שמתואמים עם שערים.' },
    { id: 'box', label: 'שערים+בישולים', field: 'box', leaky: true, leakNote: 'דליפה: תיבת הניקוד מתואמת עם Clutch.' }
  ]);

  function outcomeMeta(outcomeId) {
    return OUTCOMES.find(function (item) { return item.id === outcomeId; }) || OUTCOMES[0];
  }

  function outcomeValue(player, outcomeId) {
    const counts = player && player.counts || {};
    if (outcomeId === 'box') return (counts.goals || 0) + (counts.assists || 0);
    if (outcomeId === 'goals') return counts.goals || 0;
    if (outcomeId === 'assists') return counts.assists || 0;
    if (outcomeId === 'dribbles') return counts.dribbles || 0;
    if (outcomeId === 'duelsWon') return counts.duelsWon || 0;
    return 0;
  }

  function filePer90(player, field) {
    const src = player && player.per90File;
    if (!src || field == null) return null;
    const n = Number(src[field]);
    return Number.isFinite(n) ? n : null;
  }

  function buildEventExplorer(player, meta) {
    const layer = sourceLayer(meta, player);
    const dataset = (layer.source && layer.source.dataset) || 'user-upload';
    if (!player) {
      return {
        player: null,
        dataset: dataset,
        provenance: layer.provenance,
        honesty: layer.provenance === OPEN_DATA_PROVENANCE
          ? 'הקובץ המקומי הוא ספירות מצטברות מ-64 משחקים, לא יומן אירוע-אחר-אירוע. אין כאן דקה, משחק או שידור.'
          : 'אין שחקן נבחר. הספירות יגיעו מהשכבה הפעילה (' + layer.provenance + '), לא מיומן אירוע.',
        rows: [],
        unused: [],
        capped: [],
        receipt: []
      };
    }
    const minutes = Number(player.minutes) || 0;
    const counts = player.counts || {};
    const raw = player.components && player.components.raw || {};
    const rows = EVENT_COLUMNS.map(function (col) {
      const total = col.key === 'totalMinutesProxy' ? minutes : (counts[col.key] || 0);
      const computed90 = minutes > 0 ? round2(total * 90 / minutes) : 0;
      const fromFile = filePer90(player, col.per90Field);
      const scaled = col.cap ? round1(scaleCap(raw[col.recipeKey] != null ? raw[col.recipeKey] : computed90, col.cap)) : null;
      const capped = col.cap != null && computed90 > col.cap;
      return {
        key: col.key,
        label: col.label,
        type: col.type,
        feeds: col.feeds,
        usedInScore: col.usedInScore,
        filePath: 'players[].' + col.key,
        total: col.key === 'shotXgSum' ? round2(total) : total,
        minutes: minutes,
        per90: computed90,
        per90File: fromFile,
        cap: col.cap,
        weight: col.weight,
        scaled: scaled,
        capped: capped,
        recipeKey: col.recipeKey
      };
    });
    const receipt = [
      { step: 'ספירה בקובץ', detail: player.name + ' · ' + (player.team || '') + ' · ' + minutes + ' דקות פרוקסי · ' + layer.provenance + ' · ' + dataset },
      { step: 'לחיצות ל-90', detail: (counts.pressures || 0) + ' × 90 / ' + minutes + ' = ' + (rows[0] ? rows[0].per90 : 0) + (rows[0] && rows[0].capped ? ' — מעל תקרת 18, לכן הסקייל 100' : '') },
      { step: 'Grit', detail: '0.45×לחיצות + 0.30×(תיקולים+חטיפות) + 0.25×הגנה → ' + player.components.grit },
      { step: 'Involvement', detail: '0.50×התקדמות + 0.30×מסירות מפתח + 0.20×מסירות → ' + player.components.involvement },
      { step: 'Clutch', detail: '0.40×xG + 0.35×רחבה + 0.25×מסגרת → ' + player.components.clutch + ' (תווית לימודית, לא רגע הכרעה)' }
    ];
    const honesty = layer.provenance === OPEN_DATA_PROVENANCE
      ? 'אלה הספירות האמיתיות מ-' + dataset + '. אין בריפו יומן אירועים גולמי — רק המצטבר שנבנה ממנו.'
      : 'אלה הספירות מהשכבה הפעילה ' + layer.provenance + ' (' + dataset + '). לא Open Data אלא אם התווית אומרת זאת.';
    return {
      player: { id: player.id, name: player.name, team: player.team, minutes: minutes, group: player.group },
      dataset: dataset,
      provenance: layer.provenance,
      honesty: honesty,
      rows: rows,
      unused: rows.filter(function (row) { return !row.usedInScore; }),
      capped: rows.filter(function (row) { return row.capped; }),
      receipt: receipt
    };
  }

  function glossaryForPlayer(player) {
    const counts = player && player.counts || {};
    return EVENT_GLOSSARY.map(function (item) {
      let selectedTotal = null;
      if (item.field === 'totalMinutesProxy') selectedTotal = player ? player.minutes : null;
      else if (item.field && counts) selectedTotal = counts[item.field];
      return Object.assign({}, item, {
        selectedName: player ? player.name : null,
        selectedTotal: selectedTotal,
        // The term's own per-90 (its per90Field, the same source the event
        // explorer shows as "in file"). The score recipeKey must NOT be used
        // here: paired terms share one combined recipe value (e.g. Tackle and
        // Interception both feed tacklesInt90), so an Interception count of 0
        // was displayed next to the combined tackles+interceptions rate.
        selectedPer90: item.per90Field ? filePer90(player, item.per90Field) : null
      });
    });
  }

  function rankValues(values) {
    const indexed = values.map(function (value, i) { return { value: Number(value) || 0, i: i }; });
    indexed.sort(function (a, b) {
      if (a.value !== b.value) return a.value - b.value;
      return a.i - b.i;
    });
    const ranks = new Array(values.length);
    let i = 0;
    while (i < indexed.length) {
      let j = i;
      while (j < indexed.length && indexed[j].value === indexed[i].value) j += 1;
      const avg = (i + 1 + j) / 2;
      for (let k = i; k < j; k += 1) ranks[indexed[k].i] = avg;
      i = j;
    }
    return ranks;
  }

  function isConstant(values) {
    for (let i = 1; i < values.length; i += 1) {
      if (values[i] !== values[0]) return false;
    }
    return true;
  }

  // Two passes around the mean: the one-pass n·Σxy − Σx·Σy form cancels
  // catastrophically on large values (1e8 + 0.1, 1e8 + 0.2, … against 1, 2, …
  // came out as 0 instead of 1). A constant series has no correlation to
  // speak of and stays 0, as before.
  function pearson(xs, ys) {
    if (!xs || !ys || xs.length !== ys.length) return null;
    const n = xs.length;
    if (n < 2) return null;
    const x = xs.map(function (v) { return Number(v) || 0; });
    const y = ys.map(function (v) { return Number(v) || 0; });
    if (isConstant(x) || isConstant(y)) return 0;
    let mx = 0;
    let my = 0;
    for (let i = 0; i < n; i += 1) {
      mx += x[i];
      my += y[i];
    }
    mx /= n;
    my /= n;
    let sxx = 0;
    let syy = 0;
    let sxy = 0;
    for (let i = 0; i < n; i += 1) {
      const dx = x[i] - mx;
      const dy = y[i] - my;
      sxx += dx * dx;
      syy += dy * dy;
      sxy += dx * dy;
    }
    const den = Math.sqrt(sxx * syy);
    if (!den) return 0;
    return round2(clamp(sxy / den, -1, 1));
  }

  function isMissingNumber(value) {
    if (value == null) return true;
    if (typeof value === 'string' && value.trim() === '') return true;
    return !Number.isFinite(Number(value));
  }

  // Pairwise-complete: a pair with a missing side (null, blank, NaN) is left
  // out instead of being ranked as a zero, which dragged a missing outcome to
  // the bottom of the ranking and invented a correlation.
  function spearman(xs, ys) {
    if (!xs || !ys || xs.length !== ys.length) return null;
    const px = [];
    const py = [];
    for (let i = 0; i < xs.length; i += 1) {
      if (isMissingNumber(xs[i]) || isMissingNumber(ys[i])) continue;
      px.push(Number(xs[i]));
      py.push(Number(ys[i]));
    }
    if (px.length < 2) return null;
    return pearson(rankValues(px), rankValues(py));
  }

  // ρ values are reported to two decimals, so gaps between them are taken in
  // whole hundredths. In floating point 0.7 − 0.5 is 0.19999999999999996,
  // which slipped under a 0.2 threshold and hid the overfitting warning.
  function rhoGap(a, b) {
    if (isMissingNumber(a) || isMissingNumber(b)) return null;
    return (Math.round(Number(a) * 100) - Math.round(Number(b) * 100)) / 100;
  }

  const OVERFIT_DROP = 0.2;

  function worldCupGroup(team) {
    return WC2018_TEAM_GROUP[team] || null;
  }

  function assignFold(player, splitId) {
    if (splitId === 'hash') {
      return (hashSeed(playerKey(player)) % 2 === 0) ? 'train' : 'test';
    }
    const group = worldCupGroup(player.team);
    if (!group) return 'unassigned';
    return 'ABCD'.indexOf(group) >= 0 ? 'train' : 'test';
  }

  function foldStats(rows, outcomeId) {
    const scores = rows.map(function (row) { return row.score; });
    const outcomes = rows.map(function (row) { return outcomeValue(row, outcomeId); });
    const rho = spearman(scores, outcomes);
    const byOutcome = rows.slice().sort(function (a, b) {
      return outcomeValue(b, outcomeId) - outcomeValue(a, outcomeId);
    });
    return {
      n: rows.length,
      rho: rho,
      topMetric: rows.slice(0, 5).map(function (row) {
        return { id: row.id, name: row.name, team: row.team, score: row.score, outcome: outcomeValue(row, outcomeId) };
      }),
      topOutcome: byOutcome.slice(0, 5).map(function (row) {
        return { id: row.id, name: row.name, team: row.team, score: row.score, outcome: outcomeValue(row, outcomeId) };
      }),
      componentRho: {
        grit: spearman(rows.map(function (row) { return row.components.grit; }), outcomes),
        involvement: spearman(rows.map(function (row) { return row.components.involvement; }), outcomes),
        clutch: spearman(rows.map(function (row) { return row.components.clutch; }), outcomes)
      }
    };
  }

  function validateMetric(prepared, spec, options) {
    const metric = normalizeMetricSpec(spec);
    const opts = options || {};
    const outcomeId = opts.outcomeId || metric.outcomeId;
    const splitId = opts.splitId || metric.splitId;
    const meta = outcomeMeta(outcomeId);
    const players = asPrepared(prepared);
    const ranked = scorePrepared(players, metric);
    const train = [];
    const test = [];
    const unassigned = [];
    ranked.forEach(function (row) {
      const fold = assignFold(row, splitId);
      if (fold === 'train') train.push(row);
      else if (fold === 'test') test.push(row);
      else unassigned.push(row);
    });
    const trainStats = foldStats(train, outcomeId);
    const testStats = foldStats(test, outcomeId);
    const drop = rhoGap(trainStats.rho, testStats.rho);
    return {
      outcomeId: outcomeId,
      outcomeLabel: meta.label,
      leaky: meta.leaky,
      leakNote: meta.leakNote,
      splitId: splitId,
      splitLabel: splitId === 'hash'
        ? 'פיצול דטרמיניסטי לפי שם (לא לפי קבוצה)'
        : 'בתים A–D אימון, E–H מבחן — אותו מונדיאל 2018',
      heldOutSeason: false,
      honesty: 'אין בריפו עונה שנייה של אותן ספירות אירועים. זה פיצול מדגם בתוך מונדיאל 2018, לא חיזוי עונה מוחזקת.',
      unassigned: unassigned.length,
      train: trainStats,
      test: testStats,
      rhoDrop: drop,
      verdict: validationVerdict(trainStats, testStats, meta)
    };
  }

  function validationVerdict(trainStats, testStats, meta) {
    const notes = [];
    notes.push('זו אינה עונה חדשה.');
    if (meta.leaky) notes.push(meta.leakNote);
    if (testStats.n < 20) notes.push('מדגם המבחן קטן — אסור להכריז על תוקף.');
    const drop = rhoGap(trainStats.rho, testStats.rho);
    if (drop != null && drop >= OVERFIT_DROP) {
      notes.push('ρ באימון גבוה בהרבה מבמבחן — חשד להתאמת-יתר למדגם.');
    }
    if (testStats.rho == null) notes.push('אין מספיק שחקנים לחישוב Spearman במבחן.');
    else if (testStats.rho < 0.2) notes.push('ρ במבחן חלש. המדד לא חוזה את היעד הזה במדגם המוחזק.');
    else notes.push('ρ במבחן ' + testStats.rho + ' הוא קשר סטטיסטי בתוך אותו טורניר, לא הוכחת סקאוטינג.');
    return notes.join(' ');
  }

  const CURRICULUM_LESSONS = Object.freeze([
    {
      id: 'events',
      title: '1. ספירת אירועים',
      section: 'explorer',
      body: 'הקובץ המקומי סופר אירועי StatsBomb לשחקן בטורניר, לא שומר יומן משחק. לחצו על שחקן וקראו את הקבלה: כמה Pressure, כמה Pass, ומה לא נכנס לציון.',
      exercise: 'מצאו אצל השחקן הנבחר שדה שנאסף בקובץ ואינו נכנס לנוסחה.',
      hint: null
    },
    {
      id: 'per90',
      title: '2. ל-90 דקות',
      section: 'explorer',
      body: 'ספירה גולמית מעדיפה מי ששיחק יותר. לכן מחלקים בדקות ומכפילים ב-90. שחקן עם מדגם קטן יכול להיראות קיצוני.',
      exercise: 'אם לשחקן יש 90 לחיצות ב-180 דקות, כמה לחיצות ל-90 דקות?',
      hint: null
    },
    {
      id: 'caps',
      title: '3. תקרות שרירותיות',
      section: 'explorer',
      body: 'כל רכיב נחתך בתקרה קבועה (לחיצות 18/90, xG 0.6/90…). מי שמעל התקרה מקבל 100. התקרה אינה כיול מדעי.',
      exercise: 'האם שחקן עם 26.5 לחיצות ל-90 דקות (מעל תקרה 18) מקבל סקייל 100 ברכיב הלחיצות?',
      hint: { selectedId: "N'Golo Kanté|France" }
    },
    {
      id: 'weights',
      title: '4. משקלות ידניות',
      section: 'lab',
      body: 'Grit / Involvement / Clutch הם תוויות לימודיות. המשקלות זזות ביד. הנוסחה גלויה כדי שאפשר להתווכח עליה.',
      exercise: 'אשרו שהמשקלות ידניות, לא מכוילות, וששינוי שלהן משנה דירוג.',
      hint: null
    },
    {
      id: 'defenders',
      title: '5. הטיית עמדה',
      section: 'exercise',
      body: 'מדד 40/30/30 מעדיף חלוצים כי Clutch בנוי מ-xG. בלם נמדד אחרת רק אם משנים משקלות או מנרמלים עמדה.',
      exercise: 'עברו את תרגיל הבלמים החי — אותה בדיקה עצמית כמו במעבדה.',
      hint: { grit: 70, involvement: 20, clutch: 10, minMinutes: 270, normalizePosition: true }
    },
    {
      id: 'fragility',
      title: '6. שבריריות',
      section: 'fragility',
      body: 'תוספת 10 נקודות למשקל אחד מזיזה את הטופ. מדד מרוכב בלי כיול הוא שברירי בכוונה.',
      exercise: 'האם דחיפת +10 למשקל יכולה לשנות מי נמצא בחמישייה?',
      hint: null
    },
    {
      id: 'holdout',
      title: '7. מדגם מוחזק',
      section: 'validate',
      body: 'אין עונה שנייה בריפו. הפיצול הכנה הוא בתים A–D מול E–H באותו מונדיאל. ρ במבחן הוא המספר שחשוב — והוא עדיין לא «העונה הבאה».',
      exercise: 'ענו: האם פיצול הבתים הוא עונה חדשה, ומה המספר שקובע — ρ אימון או ρ מבחן?',
      hint: null
    },
    {
      id: 'honesty',
      title: '8. יושרה',
      section: 'glossary',
      body: 'מה שנאסף לא בהכרח מה שמחושב. Open Data אסור למסחר. פיצ\'ר משכנע אחרי המסקנה הוא מלכודת — ראו את שיעור הפיצ\'רים.',
      exercise: 'סמנו מונח שנאסף ולא נכנס לציון, ואשרו שהנתונים אינם למסחר.',
      hint: null
    }
  ]);

  function answered(value) {
    return value != null && String(value) !== '';
  }

  function evaluateCurriculum(context) {
    const ctx = context || {};
    const answers = ctx.answers || {};
    const selected = ctx.selected;
    const explorer = ctx.explorer || buildEventExplorer(selected);
    const validation = ctx.validation;
    const exercise = ctx.exercise;
    const unusedKeys = (explorer.unused || []).map(function (row) { return row.key; });
    return CURRICULUM_LESSONS.map(function (lesson) {
      let checks = [];
      if (lesson.id === 'events') {
        checks = [
          {
            id: 'has-player',
            label: 'נבחר שחקן עם ספירות מהקובץ',
            pass: !!(selected && selected.counts),
            detail: selected ? selected.name + ' — ' + (explorer.rows || []).length + ' שדות.' : 'בחרו שורה בטבלה.'
          },
          {
            id: 'unused-field',
            label: 'זיהיתם שדה שנאסף ולא נכנס לנוסחה',
            pass: unusedKeys.indexOf(answers.unusedField) >= 0,
            detail: answered(answers.unusedField)
              ? (unusedKeys.indexOf(answers.unusedField) >= 0 ? answers.unusedField + ' באמת לא בנוסחה.' : answers.unusedField + ' כן נכנס, או אינו שדה במצטבר.')
              : 'בחרו שדה מהרשימה ליד החוקר.'
          }
        ];
      } else if (lesson.id === 'per90') {
        checks = [
          {
            id: 'per90-math',
            label: '90 לחיצות ב-180 דקות = 45 ל-90 דקות',
            pass: String(answers.per90) === '45',
            detail: answered(answers.per90) ? 'עניתם ' + answers.per90 + '.' : 'חשבו: ספירה × 90 / דקות.'
          },
          {
            id: 'minutes-floor',
            label: 'סף דקות לפחות 270 — מדגם קטן משקר',
            pass: !!(ctx.spec && ctx.spec.minMinutes >= 270),
            detail: ctx.spec ? 'סף נוכחי: ' + ctx.spec.minMinutes + '.' : ''
          }
        ];
      } else if (lesson.id === 'caps') {
        const hit = (explorer.capped || []).length > 0;
        checks = [
          {
            id: 'cap-quiz',
            label: 'מעל התקרה הסקייל הוא 100, לא «עוד יותר»',
            pass: answers.kanteCapped === 'yes',
            detail: answered(answers.kanteCapped) ? (answers.kanteCapped === 'yes' ? 'נכון — התקרה חותכת.' : 'לא. 26.5/18 נחתך ל-100.') : 'ענו על שאלת התקרה.'
          },
          {
            id: 'cap-seen',
            label: 'אצל השחקן הנבחר יש רכיב שנתקל בתקרה, או שבחרתם את קאנטה',
            pass: hit || (selected && /Kant/i.test(selected.name || '')),
            detail: hit ? 'שדות מעל התקרה: ' + explorer.capped.map(function (row) { return row.label; }).join(', ') + '.' : 'בחרו שחקן עם לחיצות גבוהות, למשל קאנטה.'
          }
        ];
      } else if (lesson.id === 'weights') {
        checks = [
          {
            id: 'manual-weights',
            label: 'המשקלות ידניות ושרירותיות — לא מודל מכויל',
            pass: answers.weightsManual === 'yes',
            detail: answered(answers.weightsManual) ? '' : 'אשרו שקראתם את נוסחת המשקלות.'
          },
          {
            id: 'formula-live',
            label: 'הנוסחה החיה מוצגת במעבדה',
            pass: !!(ctx.spec),
            detail: ctx.spec ? formatFormula(ctx.spec) : ''
          }
        ];
      } else if (lesson.id === 'defenders') {
        const ex = exercise || { passed: false, checks: [] };
        checks = [
          {
            id: 'defender-pass',
            label: 'תרגיל הבלמים החי עבר',
            pass: !!ex.passed,
            detail: ex.summary || 'הזיזו משקלות במעבדה עד שהבדיקה העצמית ירוקה.'
          }
        ];
      } else if (lesson.id === 'fragility') {
        checks = [
          {
            id: 'bump-moves',
            label: 'דחיפת +10 יכולה להזיז את החמישייה',
            pass: answers.bumpCanMove === 'yes',
            detail: answered(answers.bumpCanMove) ? '' : 'פתחו את מעבדת השבריריות וענו.'
          }
        ];
      } else if (lesson.id === 'holdout') {
        const testN = validation && validation.test ? validation.test.n : 0;
        checks = [
          {
            id: 'not-season',
            label: 'פיצול הבתים אינו עונה חדשה',
            pass: answers.splitIsSeason === 'no',
            detail: answered(answers.splitIsSeason)
              ? (answers.splitIsSeason === 'no' ? 'נכון. אותו מונדיאל, שני מדגמי קבוצות.' : 'לא. אין בריפו עונה מוחזקת.')
              : 'ענו במעבדת האימות.'
          },
          {
            id: 'test-rho',
            label: 'המספר שקובע הוא ρ במבחן, לא באימון',
            pass: answers.whatMatters === 'test',
            detail: answered(answers.whatMatters) ? '' : 'בחרו מה חשוב יותר אחרי הפיצול.'
          },
          {
            id: 'report-honest',
            label: 'דוח האימות מצהיר שאין עונה מוחזקת',
            pass: !!(validation && validation.heldOutSeason === false),
            detail: validation ? validation.honesty : 'המעבדה עדיין לא חושבה.'
          },
          {
            id: 'test-n',
            label: 'יש שחקנים במדגם המבחן אחרי סף הדקות',
            pass: testN > 0,
            detail: 'n מבחן = ' + testN + '.'
          }
        ];
      } else if (lesson.id === 'honesty') {
        checks = [
          {
            id: 'unused-term',
            label: 'מונח שנאסף ולא נכנס לציון',
            pass: answers.unusedTerm === 'dribble' || answers.unusedTerm === 'Dribble / Goal / Assist',
            detail: answered(answers.unusedTerm) ? '' : 'בחרו מהמילון מונח עם התווית «לא בנוסחה».'
          },
          {
            id: 'non-commercial',
            label: 'Open Data אסור למסחר',
            pass: answers.commercial === 'no',
            detail: answered(answers.commercial) ? '' : 'אשרו את מגבלת הרישיון.'
          }
        ];
      }
      const passed = checks.length > 0 && checks.every(function (item) { return item.pass; });
      return {
        id: lesson.id,
        title: lesson.title,
        section: lesson.section,
        body: lesson.body,
        exercise: lesson.exercise,
        hint: lesson.hint,
        checks: checks,
        passed: passed
      };
    });
  }

  function bumpSpec(spec, key, delta) {
    const next = normalizeMetricSpec(spec);
    next[key] = clamp(next[key] + delta, 0, 100);
    return next;
  }

  function isDerivedLabView(value) {
    return !!(value && typeof value === 'object' && value.spec && value.exercise &&
      Array.isArray(value.curriculum));
  }

  function exercisesFromLessons(lessons, liveExercise) {
    const exercises = (lessons || [])
      .filter(function (lesson) { return lesson && lesson.exercise; })
      .map(function (lesson) {
        return {
          lessonId: lesson.id,
          title: lesson.title,
          prompt: lesson.exercise
        };
      });
    if (!exercises.length && liveExercise) {
      exercises.push({
        lessonId: liveExercise.id,
        title: liveExercise.title,
        prompt: liveExercise.prompt
      });
    }
    return exercises;
  }

  function buildStructuredCourse(input, spec) {
    const view = isDerivedLabView(input)
      ? input
      : createStore(input).derive(normalizeMetricSpec(spec || DEFAULT_METRIC));
    const lessons = view.curriculum || evaluateCurriculum({
      spec: view.spec,
      selected: view.selected,
      explorer: view.explorer,
      validation: view.validation,
      exercise: view.exercise,
      answers: {}
    });
    return {
      course: {
        id: 'lesson-first',
        lessons: lessons,
        exercises: exercisesFromLessons(lessons, view.exercise)
      },
      sharedExercise: view.exercise
    };
  }

  function fragilityReport(dataset, spec, delta) {
    return fragilityFromPrepared(createStore(dataset).players, spec, delta);
  }

  // Excel in a locale whose decimal mark is the comma (most of Europe) writes
  // `;` between cells and often a first line `sep=;`. Without this, such a
  // file collapses into one column and the user is told the name column is
  // missing, which is false. Pick the delimiter the header line uses most
  // (outside quotes), honouring an explicit sep= hint when present.
  const CSV_DELIMITERS = Object.freeze([',', ';', '\t']);

  function detectCsvDelimiter(text) {
    const src = String(text || '').replace(/^\uFEFF/, '');
    const hint = /^sep=(.)(?:\r\n|\r|\n)/i.exec(src);
    if (hint && CSV_DELIMITERS.indexOf(hint[1]) >= 0) {
      return { delimiter: hint[1], offset: hint[0].length };
    }
    const headerEnd = src.search(/\r|\n/);
    const header = headerEnd < 0 ? src : src.slice(0, headerEnd);
    const counts = {};
    CSV_DELIMITERS.forEach(function (d) { counts[d] = 0; });
    let quoted = false;
    for (let i = 0; i < header.length; i += 1) {
      const ch = header[i];
      if (ch === '"') quoted = !quoted;
      else if (!quoted && Object.prototype.hasOwnProperty.call(counts, ch)) counts[ch] += 1;
    }
    let best = ',';
    CSV_DELIMITERS.forEach(function (d) {
      if (counts[d] > counts[best]) best = d;
    });
    return { delimiter: best, offset: 0 };
  }

  // RFC 4180 style tokenizer. A quoted field may hold the delimiter, a doubled
  // quote ("") and even a line break; Excel writes all three when it exports a
  // sheet, so a one-line splitter silently mangles names like "Silva, Thiago".
  // The delimiter is detected from the header unless options.delimiter is set.
  // A quote that never closes swallows the rest of the file into one cell; the
  // result then carries a non-enumerable `unclosedQuote` ({ line, record })
  // naming the file line where that quote opened.
  function parseCsvRecords(text, options) {
    const opts = options || {};
    const detected = detectCsvDelimiter(text);
    const delimiter = CSV_DELIMITERS.indexOf(opts.delimiter) >= 0 ? opts.delimiter : detected.delimiter;
    const src = String(text || '').replace(/^\uFEFF/, '').slice(detected.offset);
    const records = [];
    let row = [];
    let cur = '';
    let quoted = false;
    let fieldStart = true;
    let quoteStart = -1;
    for (let i = 0; i < src.length; i += 1) {
      const ch = src[i];
      if (quoted) {
        if (ch !== '"') {
          cur += ch;
        } else if (src[i + 1] === '"') {
          cur += '"';
          i += 1;
        } else {
          quoted = false;
        }
        continue;
      }
      if (ch === '"' && fieldStart) {
        quoted = true;
        quoteStart = i;
        fieldStart = false;
      } else if (ch === delimiter) {
        row.push(cur.trim());
        cur = '';
        fieldStart = true;
      } else if (ch === '\n' || ch === '\r') {
        if (ch === '\r' && src[i + 1] === '\n') i += 1;
        row.push(cur.trim());
        records.push(row);
        row = [];
        cur = '';
        fieldStart = true;
      } else {
        cur += ch;
        fieldStart = false;
      }
    }
    row.push(cur.trim());
    records.push(row);
    const kept = records.filter(function (cells) {
      return cells.some(function (cell) { return cell !== ''; });
    });
    if (quoted) {
      const breaks = src.slice(0, quoteStart).match(/\r\n|\r|\n/g) || [];
      Object.defineProperty(kept, 'unclosedQuote', {
        value: { line: breaks.length + (detected.offset ? 2 : 1), record: row }
      });
    }
    return kept;
  }

  // Numeric columns a user file may carry. A cell that is not a plain number
  // (e.g. "12,5", "abc", "n/a") is reported, never silently turned into 0:
  // a zero that was never in the file would still look like a measurement.
  const NUMERIC_USER_FIELDS = Object.freeze(['minutes', 'totalMinutesProxy'].concat(COUNT_FIELDS));

  // decimalComma: in a `;`-delimited file the comma cannot be a separator, so
  // "12,5" is unambiguously twelve and a half and is accepted. In a comma file
  // it stays an error (the tokenizer would have split it anyway).
  // Group marks spreadsheets put between thousands: space, the no-break and
  // narrow no-break spaces French/Swiss Excel writes, and the Swiss apostrophe.
  const GROUP_MARKS = [' ', "'", String.fromCharCode(0xA0), String.fromCharCode(0x202F)];
  const GROUP_CLASS = '[' + GROUP_MARKS.join('') + ']';
  const GROUPED_RE = new RegExp('^[-+]?[1-9]\\d{0,2}(?:' + GROUP_CLASS + '\\d{3})+(?:[.,]\\d+)?$');
  const GROUP_STRIP_RE = new RegExp(GROUP_CLASS, 'g');
  const UNICODE_MINUS = String.fromCharCode(0x2212);

  // Cells a sheet uses for "no value": FBref writes "-" for a stat a player
  // has no entry in, Excel writes #N/A, exports write NA / null / nan. They
  // are missing values, not typos, so they are counted once per column
  // (see stripMissingMarkers) instead of raising one error per row.
  const MISSING_MARKERS = Object.freeze(['-', '--', String.fromCharCode(0x2013), String.fromCharCode(0x2014),
    'n/a', 'na', '#n/a', 'null', 'nan', 'none', '?']);

  function csvMissingMarker(raw) {
    return MISSING_MARKERS.indexOf(String(raw == null ? '' : raw).trim().toLowerCase()) >= 0;
  }

  // "1,234" from a comma file, "1 234" / "1'234" / "1.234.567;" from a
  // European one and the Unicode minus Excel pastes all mean plain numbers.
  // "1,234" in a `;` file is a decimal; "12,5" in a comma file stays unknown
  // (a comma there is a separator, see the messy.csv test).
  function csvNumber(raw, decimalComma) {
    let text = String(raw == null ? '' : raw).trim();
    if (text === '') return null;
    if (text.charAt(0) === UNICODE_MINUS) text = '-' + text.slice(1);
    if (GROUPED_RE.test(text)) {
      text = text.replace(GROUP_STRIP_RE, '');
    } else if (!decimalComma && /^[-+]?[1-9]\d{0,2}(?:,\d{3})+(?:\.\d+)?$/.test(text)) {
      text = text.replace(/,/g, '');
    } else if (decimalComma && /^[-+]?[1-9]\d{0,2}(?:\.\d{3}){2,}(?:,\d+)?$/.test(text)) {
      text = text.replace(/\./g, '');
    }
    if (decimalComma && /^[-+]?\d+,\d+$/.test(text)) text = text.replace(',', '.');
    const n = Number(text);
    return Number.isFinite(n) ? n : null;
  }

  // Excel with "Use 1000 separator" and FBref's Min column write 2970 as
  // "2,970", quoted in a comma file. Only strict groups of three after a
  // non-zero lead count, so "12,5" stays an error and "0,456" (a decimal
  // comma, not a thousand) is never read as 456. Not used in `;` files,
  // where the comma is the decimal mark.
  const THOUSANDS_GROUPED = /^-?[1-9]\d{0,2}(?:,\d{3})+(?:\.\d+)?$/;

  function groupedNumber(raw) {
    const text = String(raw == null ? '' : raw).trim();
    return THOUSANDS_GROUPED.test(text) ? Number(text.replace(/,/g, '')) : null;
  }

  // Number of cells up to the last non-empty one.
  function usedWidth(cells) {
    let n = cells.length;
    while (n > 0 && cells[n - 1] === '') n -= 1;
    return n;
  }

  // Remove "-" / N/A style cells from every player's numeric fields and say
  // once, per column, how many were blanked. A blank is not a measured 0:
  // the column audit and the per-row width message already explain that.
  function stripMissingMarkers(players) {
    const counts = {};
    const order = [];
    (players || []).forEach(function (row) {
      if (!row) return;
      NUMERIC_USER_FIELDS.forEach(function (key) {
        if (typeof row[key] !== 'string' || !csvMissingMarker(row[key])) return;
        delete row[key];
        if (!counts[key]) { counts[key] = 0; order.push(key); }
        counts[key] += 1;
      });
    });
    if (!order.length) return [];
    return ['תאים עם סימון חסר (-, N/A, null) נחשבו ריקים ולא 0: ' +
      order.map(function (key) { return key + ' ×' + counts[key]; }).join(', ')];
  }

  // Shared with the JSON path: list the numeric fields of one player row
  // whose value is present but not a finite number.
  function invalidNumericFields(row) {
    const bad = [];
    NUMERIC_USER_FIELDS.forEach(function (key) {
      if (!row || row[key] == null || row[key] === '') return;
      if (typeof row[key] === 'object' || csvNumber(row[key]) === null) bad.push({ key: key, value: row[key] });
    });
    return bad;
  }

  // Minutes drive every per-90 component and the minutes threshold, so a
  // file without a readable minutes value scores every player 0 and ranks
  // nobody - with no error, because nothing is malformed. Say so. A
  // negative minutes value or a negative count cannot be a measurement
  // (a stray Unicode minus or a formula export), so it is dropped like a
  // non-numeric cell and reported per player. Zero minutes is a legal
  // value (an unused squad member) and is only counted, not removed.
  // When the file does have minutes but some rows do not (an empty Min
  // cell, a "-" blanked by stripMissingMarkers, a negative value dropped
  // here, or a JSON player without the key), those players load with 0
  // minutes: every per-90 component is 0 and they never pass the minutes
  // threshold, so they vanish from the ranking with no message. Say so
  // once, by name, up to MISSING_MINUTES_NAMES names.
  const MISSING_MINUTES_NAMES = 5;

  function auditMinutesAndSigns(players) {
    const errors = [];
    const warnings = [];
    let withMinutes = 0;
    let zeroMinutes = 0;
    const noMinutes = [];
    (players || []).forEach(function (row) {
      if (!row) return;
      // CSV sets both minutes keys to the same value: report it once.
      const sameMinutes = row.totalMinutesProxy != null && Number(row.totalMinutesProxy) === Number(row.minutes);
      NUMERIC_USER_FIELDS.forEach(function (key) {
        const n = Number(row[key]);
        if (row[key] == null || row[key] === '' || !Number.isFinite(n) || n >= 0) return;
        if (key !== 'totalMinutesProxy' || !sameMinutes) errors.push('שחקן «' + row.name + '»: ' + key + '=«' + String(row[key]) + '» שלילי — נחשב כחסר');
        delete row[key];
      });
      const minutes = Number(row.totalMinutesProxy != null && row.totalMinutesProxy !== '' ? row.totalMinutesProxy : row.minutes);
      if (((row.totalMinutesProxy == null || row.totalMinutesProxy === '') && (row.minutes == null || row.minutes === '')) ||
        !Number.isFinite(minutes)) {
        noMinutes.push(String(row.name == null ? '' : row.name).trim() || '(בלי שם)');
        return;
      }
      withMinutes += 1;
      if (minutes === 0) zeroMinutes += 1;
    });
    if (players && players.length && !withMinutes) {
      warnings.push('אף שחקן בלי דקות (עמודת minutes / דקות / Min חסרה או ריקה) — כל הרכיבים ל-90 יהיו 0 ואף שחקן לא יעבור את סף הדקות');
    } else {
      if (noMinutes.length) {
        const shown = noMinutes.slice(0, MISSING_MINUTES_NAMES).join(', ') +
          (noMinutes.length > MISSING_MINUTES_NAMES ? ' ועוד ' + (noMinutes.length - MISSING_MINUTES_NAMES) : '');
        warnings.push((noMinutes.length === 1 ? 'שחקן אחד בלי דקות (תא ריק): ' : noMinutes.length + ' שחקנים בלי דקות (תא ריק): ') +
          shown + ' — נטענים עם 0 דקות: 0 בכל רכיב ולא עוברים את סף הדקות, לכן לא יופיעו בדירוג');
      }
      if (zeroMinutes) {
        warnings.push((zeroMinutes === 1 ? 'שחקן אחד' : zeroMinutes + ' שחקנים') + ' עם 0 דקות — מקבל 0 בכל רכיב ולא עובר את סף הדקות');
      }
    }
    return { errors: errors, warnings: warnings };
  }

  // A file in which every cell is valid and every player has minutes can
  // still rank nobody: a single-match export tops out at 90 minutes, a cup
  // weekend at 180, and the threshold is 270. The status line then says
  // "N players" with no note and the table says "no players above the
  // minutes threshold" with no hint that the file, not the data, is short.
  // Say at load time, when the threshold admits nobody or one player, what
  // the file's highest minutes are and which slider value would admit how
  // many players. The slider moves in steps of THRESHOLD_STEP and does not
  // go below THRESHOLD_FLOOR (index.html mirrors both), so a file whose
  // top player has fewer minutes than the floor cannot be ranked in the
  // lab at all; say that too. Nothing is changed: the threshold stays the
  // user's choice, and the lesson that a small sample lies still stands.
  // Minutes are read the way preparePlayer reads them, so the count here is
  // the count the ranking will use.
  const THRESHOLD_STEP = 30;
  const THRESHOLD_FLOOR = 90;

  function rankedMinutes(row) {
    const minutes = Number(row.totalMinutesProxy || row.minutes || 0);
    return Number.isFinite(minutes) && minutes > 0 ? minutes : 0;
  }

  function auditMinutesThreshold(players, minMinutes) {
    const requested = Number(minMinutes);
    const threshold = Number.isFinite(requested) && requested >= 0 ? requested : DEFAULT_METRIC.minMinutes;
    const minutes = (players || []).filter(Boolean).map(rankedMinutes).filter(function (m) { return m > 0; })
      .sort(function (a, b) { return b - a; });
    // No minutes at all is auditMinutesAndSigns' message; one player is
    // the trivial-ranking message.
    if (minutes.length < 2) return [];
    const passing = minutes.filter(function (m) { return m >= threshold; }).length;
    if (passing >= 2) return [];
    const top = minutes[0];
    const head = passing === 0
      ? 'אף שחקן לא עובר את סף הדקות (' + threshold + '): הדקות הגבוהות ביותר בקובץ הן ' + top + ' — הדירוג יהיה ריק'
      : 'שחקן אחד בלבד עובר את סף הדקות (' + threshold + '), השני בקובץ עם ' + minutes[1] + ' דקות — הדירוג יהיה טריוויאלי';
    // A ranking needs two players, so the suggested threshold is the one
    // the runner-up in minutes passes, rounded down to a slider step.
    const needed = minutes[1];
    if (needed < THRESHOLD_FLOOR) {
      return [head + '; גם הסף הנמוך ביותר במעבדה (' + THRESHOLD_FLOOR + ' דקות) היה מכניס לכל היותר שחקן אחד — הקובץ קצר מדי לדירוג'];
    }
    const suggested = Math.max(THRESHOLD_FLOOR, Math.floor(needed / THRESHOLD_STEP) * THRESHOLD_STEP);
    const admitted = minutes.filter(function (m) { return m >= suggested; }).length;
    return [head + '; סף של ' + suggested + ' דקות היה מכניס ' + admitted + ' שחקנים — זכרו שמדגם קטן משקר'];
  }

  // Spreadsheet exports end with aggregate rows: FBref writes "Squad Total"
  // and "Opponent Total" under the Player column, Excel users add Total /
  // Average / סה"כ. Such a row carries the whole team's minutes and counts
  // under a player name, so it loads as a player, tops every count and ranks
  // first - with no error, because every cell is a valid number. It is not a
  // player: drop it and say so once. Matching is exact on the trimmed,
  // lower-cased name with quote marks removed, plus any name ending in
  // " total", so a surname like Totaro or Mean is never touched.
  const HEBREW_GERESH = String.fromCharCode(0x05F3);
  const HEBREW_GERSHAYIM = String.fromCharCode(0x05F4);
  const SUMMARY_ROW_LABELS = Object.freeze(['total', 'totals', 'sum', 'subtotal', 'grand total', 'squad total',
    'opponent total', 'team total', 'average', 'avg', 'mean', 'median',
    'סהכ', 'סך הכל', 'סך הכול', 'סיכום', 'ממוצע', 'חציון']);
  const SUMMARY_QUOTES_RE = new RegExp('["\'' + HEBREW_GERESH + HEBREW_GERSHAYIM + ':.]', 'g');

  // True when a name cell is an aggregate label rather than a player.
  function isSummaryRowName(name) {
    const plain = String(name == null ? '' : name).toLowerCase()
      .replace(SUMMARY_QUOTES_RE, '').replace(/\s+/g, ' ').trim();
    if (!plain) return false;
    return SUMMARY_ROW_LABELS.indexOf(plain) >= 0 || /\stotal$/.test(plain);
  }

  // Remove aggregate rows from a player list and report the labels dropped.
  function stripSummaryRows(players) {
    const kept = [];
    const dropped = [];
    const counts = {};
    (players || []).forEach(function (row) {
      if (!row || !isSummaryRowName(row.name)) {
        kept.push(row);
        return;
      }
      const label = String(row.name).trim();
      if (!counts[label]) { counts[label] = 0; dropped.push(label); }
      counts[label] += 1;
    });
    const warnings = dropped.length ? ['שורות סיכום דולגו (אינן שחקנים): ' +
      dropped.map(function (label) { return counts[label] > 1 ? label + ' ×' + counts[label] : label; }).join(', ')] : [];
    return { players: kept, warnings: warnings };
  }

  // The same player name twice in one file is legal and loads as two rows
  // (the store gives the second id a #2 suffix), but it is rarely what the
  // user meant: a sheet pasted twice, or an FBref export in which a player
  // who moved mid-season appears once per squad. Both rows rank separately,
  // each on part of the player's minutes, with no error, because every cell
  // is valid. Say so once, by name: an identical copy (every read field
  // equal) is called a copy, two rows in one team are listed with a count,
  // two teams are listed by team. Nothing is merged or dropped - which row
  // is right is the user's call, in the file. Names match ignoring case and
  // runs of spaces, so "cohen" and "Cohen " are the same player.
  function plainPlayerName(name) {
    return String(name == null ? '' : name).toLowerCase().replace(/\s+/g, ' ').trim();
  }

  // True when two player rows carry the same value in every field the lab reads.
  function sameUserRow(a, b) {
    const keys = USER_DATASET_COLUMNS.concat(['totalMinutesProxy']);
    for (let i = 0; i < keys.length; i += 1) {
      const key = keys[i];
      const x = a[key] == null || a[key] === '' ? '' : String(a[key]).trim();
      const y = b[key] == null || b[key] === '' ? '' : String(b[key]).trim();
      if (x !== y) return false;
    }
    return true;
  }

  function auditDuplicateNames(players) {
    const groups = {};
    const order = [];
    (players || []).forEach(function (row) {
      if (!row) return;
      const key = plainPlayerName(row.name);
      if (!key) return;
      if (!groups[key]) { groups[key] = []; order.push(key); }
      groups[key].push(row);
    });
    const copies = [];
    const sameTeam = [];
    const teams = [];
    order.forEach(function (key) {
      const rows = groups[key];
      if (rows.length < 2) return;
      const label = String(rows[0].name).trim();
      const teamNames = [];
      rows.forEach(function (row) {
        const team = row.team == null ? '' : String(row.team).trim();
        if (teamNames.indexOf(team) < 0) teamNames.push(team);
      });
      if (teamNames.length > 1) {
        teams.push(label + ' (' + teamNames.map(function (t) { return t || '—'; }).join(', ') + ')');
        return;
      }
      const identical = rows.every(function (row) { return sameUserRow(row, rows[0]); });
      (identical ? copies : sameTeam).push(label + ' ×' + rows.length);
    });
    const warnings = [];
    if (copies.length) {
      warnings.push('שורות זהות (אותו שחקן, אותם ערכים): ' + copies.join(', ') +
        ' — כל עותק נטען ומדורג בנפרד; מחקו את העותק בקובץ');
    }
    if (sameTeam.length) {
      warnings.push('שם שחקן חוזר באותה קבוצה: ' + sameTeam.join(', ') +
        ' — כל שורה נטענת ומדורגת בנפרד (המזהה השני מקבל #2), לא מאוחדת');
    }
    if (teams.length) {
      warnings.push('שם שחקן חוזר בקבוצות שונות: ' + teams.join('; ') +
        ' — כנראה מעבר באמצע עונה או שני שחקנים; כל שורה מדורגת בנפרד על חלק מהדקות, לא מאוחדת');
    }
    return warnings;
  }

  // Header spellings a user sheet may carry for a column the lab reads.
  // Matching ignores case, spaces, underscores, hyphens and dots, so
  // Key Passes, key_passes and KEY-PASSES all load as keyPasses. The short
  // codes follow the FBref / Opta export vocabulary; the Hebrew words cover
  // a sheet typed locally. Every match that is not a plain case difference
  // is reported once in the status line, so the user sees how the file was
  // read and can object. Abbreviations that are genuinely ambiguous (passes
  // attempted vs completed, shots vs shots on target) are left out on purpose.
  const CSV_HEADER_ALIASES = Object.freeze({
    player: 'name', playername: 'name', fullname: 'name', 'שם': 'name', 'שחקן': 'name',
    club: 'team', squad: 'team', 'קבוצה': 'team', 'מועדון': 'team',
    pos: 'position', 'עמדה': 'position',
    min: 'minutes', mins: 'minutes', minutesplayed: 'minutes', minsplayed: 'minutes', 'דקות': 'minutes',
    press: 'pressures', tkl: 'tackles', int: 'interceptions', kp: 'keyPasses', cmp: 'passesCompleted',
    xg: 'shotXgSum', expectedgoals: 'shotXgSum',
    sot: 'shotsOnTarget', sh: 'shots', gls: 'goals', ast: 'assists', drb: 'dribbles'
  });

  function plainCsvHeader(header) {
    return String(header || '').toLowerCase().replace(/[ _.-]+/g, '');
  }

  // The column key a raw CSV header stands for, or null when the lab does
  // not read it. Exact (case-insensitive) names win, then the plain form,
  // then the alias table.
  function resolveCsvHeader(header) {
    const plain = plainCsvHeader(header);
    if (!plain) return null;
    for (let i = 0; i < USER_DATASET_COLUMNS.length; i += 1) {
      if (USER_DATASET_COLUMNS[i].toLowerCase() === plain) return USER_DATASET_COLUMNS[i];
    }
    if (plain === 'totalminutesproxy') return 'totalMinutesProxy';
    return Object.prototype.hasOwnProperty.call(CSV_HEADER_ALIASES, plain) ? CSV_HEADER_ALIASES[plain] : null;
  }

  // Most FBref tables (Defensive Actions, Possession, Passing, Shooting…)
  // carry no Min column at all - only "90s", the minutes divided by 90 and
  // rounded to a tenth. Read as a plain sheet such a file loaded with no
  // minutes, every per-90 component was 0 and nobody passed the minutes
  // threshold. 90s is not a header alias (its value needs ×90), so it is
  // resolved separately: used as the minutes source only when the file has
  // no minutes column, and always said so. The derived minutes are rounded
  // to a whole minute and are approximate (a tenth of a 90 is 9 minutes).
  const NINETIES_HEADERS = Object.freeze(['90s', 'nineties', '90splayed', 'ninetiesplayed']);

  function isNinetiesHeader(header) {
    return NINETIES_HEADERS.indexOf(plainCsvHeader(header)) >= 0;
  }

  // Levenshtein distance, only used to suggest a known header for a typo.
  function editDistance(a, b) {
    const prev = [];
    for (let j = 0; j <= b.length; j += 1) prev[j] = j;
    for (let i = 1; i <= a.length; i += 1) {
      let diag = prev[0];
      prev[0] = i;
      for (let j = 1; j <= b.length; j += 1) {
        const tmp = prev[j];
        prev[j] = Math.min(prev[j] + 1, prev[j - 1] + 1, diag + (a[i - 1] === b[j - 1] ? 0 : 1));
        diag = tmp;
      }
    }
    return prev[b.length];
  }

  // The known header closest to an unknown one, or null when nothing is near.
  // "tackle" → tackles, "Key_Passes" → keyPasses, "xg" → null.
  function suggestCsvHeader(header) {
    const plain = String(header || '').toLowerCase().replace(/[\s_\-]+/g, '');
    if (!plain) return null;
    let best = null;
    let bestDist = Infinity;
    USER_DATASET_COLUMNS.forEach(function (key) {
      const known = key.toLowerCase();
      const dist = known === plain ? 0 : editDistance(plain, known);
      if (dist < bestDist) { bestDist = dist; best = key; }
    });
    const limit = plain.length >= 8 ? 3 : 2;
    return bestDist <= limit ? best : null;
  }

  // A header the lab does not read is not an error, but it must not pass in
  // silence: a sheet with "tackle" or "age" loads fine and every player
  // then scores 0 on stats the file actually carries. Say which columns were
  // ignored, suggest the nearest known name, flag a header that appears twice
  // (only the first copy is read, also when the two copies are spelled
  // differently, e.g. SoT and shots_on_target), and list the headers that
  // were read through an alias so the mapping is visible.
  function auditCsvHeaders(rawHeaders) {
    const warnings = [];
    const seen = {};
    const dupes = [];
    const unknown = [];
    const mapped = [];
    const nineties = [];
    let stats = 0;
    rawHeaders.forEach(function (raw) {
      const header = String(raw || '');
      if (isNinetiesHeader(header)) {
        nineties.push(header);
        return;
      }
      const key = resolveCsvHeader(header);
      const id = key || header.toLowerCase();
      if (!id) return;
      const aliased = key !== null && header.toLowerCase() !== key.toLowerCase();
      if (seen[id]) {
        const label = aliased ? header + ' (= ' + key + ')' : header;
        if (dupes.indexOf(label) < 0) dupes.push(label);
        return;
      }
      seen[id] = true;
      if (key === null) {
        const hint = suggestCsvHeader(header);
        unknown.push(hint ? header + ' (אולי ' + hint + '?)' : header);
        return;
      }
      if (aliased) mapped.push(header + ' → ' + key);
      if (COUNT_FIELDS.indexOf(key) >= 0) stats += 1;
    });
    if (nineties.length) {
      if (seen.minutes || seen.totalMinutesProxy) {
        warnings.push('עמודת ' + nineties.join(', ') + ' לא נקראה — יש עמודת דקות (Min) והיא עדיפה');
      } else {
        mapped.push(nineties.join(', ') + ' → minutes (×90)');
      }
    }
    if (dupes.length) {
      warnings.push('כותרת כפולה: ' + dupes.join(', ') + ' — נקראת רק העמודה הראשונה');
    }
    if (unknown.length) {
      warnings.push('עמודות שלא זוהו ולא נטענו: ' + unknown.join(', '));
    }
    if (mapped.length) {
      warnings.push('כותרות שהותאמו: ' + mapped.join(', '));
    }
    if (!stats) {
      warnings.push('אף עמודת ספירה מוכרת לא נמצאה — כל השחקנים יקבלו 0 בכל רכיב. עמודות מוכרות: ' + COUNT_FIELDS.join(', '));
    }
    return warnings;
  }

  const PROVENANCE_LEDGER_COLUMNS = Object.freeze([
    'fieldKey', 'label', 'value', 'filePath', 'provenance', 'dataset'
  ]);

  function csvEscapeCell(value) {
    const text = String(value == null ? '' : value);
    if (/[",\r\n]/.test(text)) return '"' + text.replace(/"/g, '""') + '"';
    return text;
  }

  function csvRow(cells) {
    return cells.map(csvEscapeCell).join(',');
  }

  function createCsvReportWithProvenance(player, meta) {
    const explorer = buildEventExplorer(player, meta);
    const lines = [csvRow(PROVENANCE_LEDGER_COLUMNS)];
    if (!player || !explorer.player) return lines.join('\n') + '\n';
    lines.push(csvRow([
      'minutes',
      'דקות פרוקסי',
      explorer.player.minutes,
      'players[].totalMinutesProxy',
      explorer.provenance,
      explorer.dataset
    ]));
    explorer.rows.forEach(function (row) {
      lines.push(csvRow([
        row.key,
        row.label,
        row.total,
        row.filePath,
        explorer.provenance,
        explorer.dataset
      ]));
    });
    return lines.join('\n') + '\n';
  }

  const EXPLORER_CSV_COLUMNS = Object.freeze([
    'fieldKey', 'label', 'statsbombType', 'total', 'minutes', 'per90', 'per90File',
    'cap', 'capped', 'scaled', 'feeds', 'usedInScore', 'filePath', 'player', 'team', 'provenance', 'dataset'
  ]);

  // The explorer table as a sheet: the same rows (and the same "score
  // fields only" filter) the user is looking at, with provenance on every
  // line so a copied row never loses where its count came from.
  function createExplorerCsv(explorer, options) {
    const lines = [csvRow(EXPLORER_CSV_COLUMNS)];
    if (!explorer || !explorer.player) return lines.join('\n') + '\n';
    const onlyUsed = !!(options && options.onlyUsed);
    (explorer.rows || []).forEach(function (row) {
      if (onlyUsed && !row.usedInScore) return;
      lines.push(csvRow([
        row.key,
        row.label,
        row.type,
        row.total,
        row.minutes,
        row.per90,
        row.per90File,
        row.cap,
        row.capped ? 'true' : 'false',
        row.scaled,
        row.feeds,
        row.usedInScore ? 'true' : 'false',
        row.filePath,
        explorer.player.name,
        explorer.player.team,
        explorer.provenance,
        explorer.dataset
      ]));
    });
    return lines.join('\n') + '\n';
  }

  // FBref's "Get table as CSV" output is the layout most of the header
  // aliases exist for, and it is not a plain sheet: a group-header line
  // (",,,,Playing Time,Playing Time,Performance,...") sits above the real
  // header, and the header line itself is repeated every 25 players. Read
  // as a plain CSV the file failed with "no name column", and after a
  // manual fix every repeated header loaded as a player called "Player"
  // with an error per copy. The header is now looked for among the first
  // few lines (the first line whose cells resolve to a name column), the
  // lines above it are skipped and shown once, and a data row equal to the
  // header is dropped and counted once. A file whose first lines really
  // have no name column still fails with the same message as before.
  const CSV_HEADER_SCAN = 5;

  // Index of the header record within the first CSV_HEADER_SCAN records:
  // the first one that resolves to a name column, or -1.
  function findCsvHeaderRow(lines) {
    const limit = Math.min(lines.length, CSV_HEADER_SCAN);
    for (let i = 0; i < limit; i += 1) {
      if (lines[i].map(resolveCsvHeader).indexOf('name') >= 0) return i;
    }
    return -1;
  }

  // True when a data row is a copy of the header row (case-insensitive,
  // trailing empty cells ignored on both sides).
  function isRepeatedHeaderRow(cells, header) {
    const width = usedWidth(cells);
    if (width !== usedWidth(header)) return false;
    for (let i = 0; i < width; i += 1) {
      if (String(cells[i]).toLowerCase() !== String(header[i]).toLowerCase()) return false;
    }
    return true;
  }

  // Short preview of a skipped preamble line: its non-empty cells.
  function previewCsvLine(cells) {
    const filled = cells.filter(function (cell) { return cell !== ''; });
    const shown = filled.slice(0, 4).join(' | ');
    return filled.length > 4 ? shown + ' | …' : (shown || '(ריק)');
  }

  function parseUserCsv(text) {
    const detected = detectCsvDelimiter(text);
    const delimiter = detected.delimiter;
    const decimalComma = delimiter === ';';
    const grouped = [];
    // A cell that is not a plain number may still be a thousands-grouped one
    // in a comma file; each such read is listed so the user can check it.
    function cellNumber(raw, lineNo, key) {
      const n = csvNumber(raw, decimalComma);
      if (n !== null && delimiter === ',' && groupedNumber(raw) !== null) {
        grouped.push('שורה ' + lineNo + ' ' + key + '=«' + String(raw).trim() + '» → ' + n);
      }
      return n;
    }
    let lines = parseCsvRecords(text, { delimiter: delimiter });
    // An unclosed quote turns the rest of the file into one cell, so every
    // player after it would vanish into a single bogus name. Drop that
    // record and say where the quote opened.
    const unclosed = lines.unclosedQuote;
    const quoteErrors = [];
    if (unclosed) {
      lines = lines.filter(function (cells) { return cells !== unclosed.record; });
      quoteErrors.push('שורה ' + unclosed.line + ': מירכאה (") נפתחה ולא נסגרה — כל מה שאחריה נבלע בתא אחד ודולג; סגרו אותה וטענו שוב');
      if (lines.length < 2) return { ok: false, errors: quoteErrors, players: [] };
    }
    if (lines.length < 2) return { ok: false, errors: ['CSV צריך שורת כותרת ולפחות שחקן אחד'], players: [] };
    // The header is normally line 1; see findCsvHeaderRow for FBref exports.
    const headerIdx = Math.max(findCsvHeaderRow(lines), 0);
    const header = lines[headerIdx];
    // Line numbers in messages are file lines: a sep= hint line pushes the
    // header to line 2 and the first player to line 3; skipped preamble
    // lines push both further down.
    const headerLine = (detected.offset ? 2 : 1) + headerIdx;
    const firstDataLine = headerLine + 1;
    // Column keys per header cell (null = not read); see resolveCsvHeader.
    const headers = header.map(resolveCsvHeader);
    const nameIdx = headers.indexOf('name');
    if (nameIdx < 0) {
      return {
        ok: false,
        errors: ['חסרה עמודת name. כותרות שנמצאו: ' + lines[0].slice(0, 6).join(' | ') + (lines[0].length > 6 ? ' | …' : '')],
        players: []
      };
    }
    const minIdx = headers.indexOf('minutes') >= 0 ? headers.indexOf('minutes') : headers.indexOf('totalMinutesProxy');
    // FBref tables without Min: see isNinetiesHeader. Only when no minutes
    // column exists; the first 90s column is used.
    let ninetiesIdx = -1;
    if (minIdx < 0) {
      for (let i = 0; i < header.length && ninetiesIdx < 0; i += 1) {
        if (isNinetiesHeader(header[i])) ninetiesIdx = i;
      }
    }
    const col = {};
    USER_DATASET_COLUMNS.forEach(function (key) {
      col[key] = headers.indexOf(key);
    });
    const players = [];
    const errors = quoteErrors;
    const warnings = [];
    if (headerIdx > 0) {
      warnings.push('הכותרת נמצאה בשורה ' + headerLine + '; ' +
        (headerIdx === 1 ? 'השורה שלפניה דולגה' : headerIdx + ' השורות שלפניה דולגו') +
        ' (כותרת-על של FBref או הערה): ' + lines.slice(0, headerIdx).map(previewCsvLine).join(' // '));
    }
    auditCsvHeaders(header).forEach(function (w) { warnings.push(w); });
    if (ninetiesIdx >= 0) {
      warnings.push('אין עמודת דקות (Min) — הדקות חושבו מעמודת ' + header[ninetiesIdx] +
        ' של FBref: 90s × 90, מעוגל לדקה שלמה. FBref מעגל 90s לעשירית, כך שהדקות מקורבות (עד ±5)');
    }
    const repeatedHeaderLines = [];
    // A row wider than the header is almost always a name with an unquoted
    // delimiter ("Silva, Thiago" saved from a text editor): every stat after
    // it lands one column to the right, so the player would be scored on
    // the wrong numbers. Skip and say so. Trailing empty cells (Excel pads
    // "name,minutes,,,") are not a shift and are ignored on both sides.
    const headerWidth = usedWidth(header);
    lines.slice(headerIdx + 1).forEach(function (cells, i) {
      const lineNo = i + firstDataLine;
      if (isRepeatedHeaderRow(cells, header)) {
        repeatedHeaderLines.push(lineNo);
        return;
      }
      const width = usedWidth(cells);
      if (width > headerWidth) {
        errors.push('שורה ' + lineNo + ': ' + width + ' תאים מול ' + headerWidth +
          ' כותרות — כנראה מפריד לא מצוטט בתוך שם; השורה דולגה');
        return;
      }
      const name = cells[nameIdx];
      if (!name) {
        errors.push('שורה ' + lineNo + ': חסר שם');
        return;
      }
      const row = { name: name };
      if (width < headerWidth) {
        // Short row: keep the player, but say which columns never arrived so
        // a blank stat is not mistaken for a measured zero.
        errors.push('שורה ' + lineNo + ': ' + width + ' תאים מול ' + headerWidth +
          ' כותרות — ' + header.slice(width, headerWidth).join(', ') + ' נחשבים ריקים');
      }
      const minutesRaw = minIdx >= 0 ? cells[minIdx] : (ninetiesIdx >= 0 ? cells[ninetiesIdx] : '');
      if (csvMissingMarker(minutesRaw)) {
        // Kept as text so stripMissingMarkers counts it with the JSON path.
        row.minutes = minutesRaw;
      } else if (minutesRaw !== '' && minutesRaw != null) {
        const parsedMinutes = cellNumber(minutesRaw, lineNo, 'minutes');
        if (parsedMinutes === null) {
          errors.push('שורה ' + lineNo + ': ' + (ninetiesIdx >= 0 ? '90s' : 'minutes') + '=«' + minutesRaw + '» אינו מספר — השחקן דולג');
          return;
        }
        const minutes = ninetiesIdx >= 0 ? Math.round(parsedMinutes * 90) : parsedMinutes;
        row.totalMinutesProxy = minutes;
        row.minutes = minutes;
      }
      USER_DATASET_COLUMNS.forEach(function (key) {
        if (key === 'name' || key === 'minutes') return;
        const idx = col[key];
        if (idx < 0) return;
        const raw = cells[idx];
        if (raw === '' || raw == null) return;
        if (NUMERIC_USER_FIELDS.indexOf(key) < 0 || csvMissingMarker(raw)) {
          row[key] = raw;
          return;
        }
        const n = cellNumber(raw, lineNo, key);
        if (n === null) {
          errors.push('שורה ' + lineNo + ': ' + key + '=«' + raw + '» אינו מספר — התא נשאר ריק');
          return;
        }
        row[key] = n;
      });
      players.push(row);
    });
    if (grouped.length) {
      warnings.push('מספרים עם מפריד אלפים נקראו כשלמים: ' + grouped.slice(0, 3).join(', ') +
        (grouped.length > 3 ? ' ועוד ' + (grouped.length - 3) : ''));
    }
    if (repeatedHeaderLines.length) {
      warnings.push('שורת הכותרת חוזרת בתוך הקובץ ' +
        (repeatedHeaderLines.length === 1 ? 'פעם אחת (שורה ' : repeatedHeaderLines.length + ' פעמים (שורות ') +
        repeatedHeaderLines.join(', ') + ') כמו בייצוא FBref — העותקים דולגו');
    }
    if (!players.length) return { ok: false, errors: errors.length ? errors : ['לא נמצאו שחקנים'], players: [], warnings: warnings };
    return { ok: true, errors: errors, warnings: warnings, players: players };
  }

  // FileReader.readAsText assumes UTF-8, but a Hebrew Excel saves "CSV" in
  // windows-1255 and "Unicode Text" in UTF-16 with a BOM. Read as UTF-8
  // that turns every Hebrew header and name into U+FFFD, so «שם» never
  // matches and players arrive nameless. Decode the raw bytes instead: a BOM
  // wins, then strict UTF-8, then a legacy codepage. Hebrew words are runs
  // of high bytes (0xE0–0xFA); a Western file has lone accented letters
  // (Müller, Mbappé), so a run of two picks windows-1255 over windows-1252.
  function decodeUserFile(bytes) {
    const b = bytes instanceof Uint8Array ? bytes : new Uint8Array(bytes || []);
    const decode = function (label, from) {
      return new TextDecoder(label).decode(b.subarray(from || 0));
    };
    if (b[0] === 0xFF && b[1] === 0xFE) return { text: decode('utf-16le', 2), encoding: 'utf-16le', warnings: [] };
    if (b[0] === 0xFE && b[1] === 0xFF) return { text: decode('utf-16be', 2), encoding: 'utf-16be', warnings: [] };
    if (b[0] === 0xEF && b[1] === 0xBB && b[2] === 0xBF) return { text: decode('utf-8', 3), encoding: 'utf-8', warnings: [] };
    try {
      return { text: new TextDecoder('utf-8', { fatal: true }).decode(b), encoding: 'utf-8', warnings: [] };
    } catch (err) {
      let hebrew = false;
      for (let i = 1; i < b.length && !hebrew; i++) {
        hebrew = b[i] >= 0xE0 && b[i] <= 0xFA && b[i - 1] >= 0xE0 && b[i - 1] <= 0xFA;
      }
      const encoding = hebrew ? 'windows-1255' : 'windows-1252';
      return {
        text: decode(encoding),
        encoding: encoding,
        warnings: ['הקובץ אינו UTF-8 ונקרא כ-' + encoding +
          (hebrew ? ' (עברית של Excel)' : ' (Excel מערבי)') +
          '. אם שמות נראים משובשים, שמרו מחדש כ-«CSV UTF-8».']
      };
    }
  }

  function parseUserDataset(text, options) {
    const opts = options || {};
    const raw = String(text == null ? '' : text).replace(/^\uFEFF/, '').trim();
    if (!raw) {
      return { ok: false, errors: ['הקובץ ריק'], players: [], provenance: null };
    }
    let dataset = null;
    let parseErrors = [];
    let parseWarnings = [];
    if (raw.charAt(0) === '{' || raw.charAt(0) === '[') {
      try {
        dataset = JSON.parse(raw);
      } catch (err) {
        return { ok: false, errors: ['JSON לא תקין'], players: [], provenance: null };
      }
    } else {
      const csv = parseUserCsv(raw);
      if (!csv.ok) return { ok: false, errors: csv.errors, players: [], provenance: null };
      dataset = { players: csv.players };
      parseErrors = csv.errors || [];
      parseWarnings = csv.warnings || [];
    }
    if (looksLikeOpenDataPayload(dataset)) {
      return {
        ok: false,
        errors: ['הקובץ מזוהה כ-StatsBomb Open Data. הרישיון אוסר ניצול מסחרי. חזרו למצב הדמו החינמי.'],
        players: [],
        provenance: OPEN_DATA_PROVENANCE,
        detected: OPEN_DATA_PROVENANCE
      };
    }
    const synthetic = opts.synthetic === true ||
      (dataset && typeof dataset === 'object' && !Array.isArray(dataset) &&
        (dataset.provenance === SYNTHETIC_PROVENANCE ||
          String(dataset.licenceNote || dataset.license || '').indexOf('סינתט') >= 0));
    if (!synthetic && !opts.attested) {
      return {
        ok: false,
        errors: ['סמנו שאישרתם שיש לכם רישיון להריץ את הקובץ מקומית.'],
        players: [],
        provenance: null
      };
    }
    const named = eventPlayers(dataset).filter(function (row) { return row && row.name; });
    const summary = stripSummaryRows(named);
    const players = summary.players;
    if (!players.length) {
      return {
        ok: false,
        errors: [named.length ? 'כל השורות הן שורות סיכום (Total / סה"כ) — אין שחקנים' : 'אין שחקנים עם שדה name'],
        players: [],
        provenance: null
      };
    }
    parseWarnings = parseWarnings.concat(summary.warnings).concat(stripMissingMarkers(players));
    players.forEach(function (row) {
      invalidNumericFields(row).forEach(function (bad) {
        parseErrors.push('שחקן «' + row.name + '»: ' + bad.key + '=«' + String(bad.value) + '» אינו מספר — נחשב כחסר');
        delete row[bad.key];
      });
    });
    const signs = auditMinutesAndSigns(players);
    parseErrors = parseErrors.concat(signs.errors);
    parseWarnings = parseWarnings.concat(signs.warnings);
    const provenance = synthetic ? SYNTHETIC_PROVENANCE : USER_DATA_PROVENANCE;
    return {
      ok: true,
      errors: parseErrors,
      warnings: parseWarnings
        .concat(auditDuplicateNames(players))
        .concat(auditPositions(players))
        .concat(auditMinutesThreshold(players, opts.minMinutes))
        .concat(players.length < 2 ? ['שחקן אחד — הדירוג יהיה טריוויאלי'] : []),
      players: players,
      provenance: provenance,
      source: {
        dataset: opts.fileName || (synthetic ? 'data/user-dataset.example.json' : 'user-upload'),
        competition: (dataset && !Array.isArray(dataset) && (dataset.competition || dataset.comp)) ||
          (synthetic ? 'דוגמה סינתטית' : 'USER_DATASET'),
        license: synthetic
          ? 'Synthetic teaching file shipped with ScoutAI — not match data'
          : 'User attested they licensed this file for local processing; ScoutAI does not grant that licence'
      }
    };
  }

  return {
    flagImpossibleMinutes: flagImpossibleMinutes,
    minutesImpossibleForCompetition: minutesImpossibleForCompetition,
    WORLD_CUP_MAX_MINUTES: WORLD_CUP_MAX_MINUTES,
    SEASON_MISLABELED: SEASON_MISLABELED,
    DEFAULT_METRIC: DEFAULT_METRIC,
    identifyPlayerPanim: identifyPlayerPanim,
    PANIM_GUIDE_TRAITS: PANIM_GUIDE_TRAITS,
    scoreWithPanim: scoreWithPanim,
    positionGroup: positionGroup,
    filterByPosition: filterByPosition,
    componentsFromEvents: componentsFromEvents,
    compositeScore: compositeScore,
    applyMetric: applyMetric,
    createStore: createStore,
    loadLabSources: loadLabSources,
    lessonContributions: lessonContributions,
    LAB_PATHS: LAB_PATHS,
    serializeMetricHash: serializeMetricHash,
    parseMetricHash: parseMetricHash,
    formatFormula: formatFormula,
    buildLesson: buildLesson,
    buildInsights: buildInsights,
    normalizeInsightsContent: normalizeInsightsContent,
    fragilityReport: fragilityReport,
    normalizeMetricSpec: normalizeMetricSpec,
    playerKey: playerKey,
    EVENT_GLOSSARY: EVENT_GLOSSARY,
    RADAR_AXES: RADAR_AXES,
    COMPONENT_RECIPE: COMPONENT_RECIPE,
    DEFENDER_EXERCISE: DEFENDER_EXERCISE,
    evaluateExercise: evaluateExercise,
    buildCompareRadar: buildCompareRadar,
    radarValues: radarValues,
    methodologyParagraph: methodologyParagraph,
    exportMetricBundle: exportMetricBundle,
    createCsvReportWithProvenance: createCsvReportWithProvenance,
    PROVENANCE_LEDGER_COLUMNS: PROVENANCE_LEDGER_COLUMNS,
    createExplorerCsv: createExplorerCsv,
    EXPLORER_CSV_COLUMNS: EXPLORER_CSV_COLUMNS,
    EVENT_COLUMNS: EVENT_COLUMNS,
    OUTCOMES: OUTCOMES,
    WC2018_GROUPS: WC2018_GROUPS,
    worldCupGroup: worldCupGroup,
    assignFold: assignFold,
    spearman: spearman,
    pearson: pearson,
    rhoGap: rhoGap,
    OVERFIT_DROP: OVERFIT_DROP,
    outcomeValue: outcomeValue,
    buildEventExplorer: buildEventExplorer,
    glossaryForPlayer: glossaryForPlayer,
    validateMetric: validateMetric,
    evaluateCurriculum: evaluateCurriculum,
    buildStructuredCourse: buildStructuredCourse,
    CURRICULUM_LESSONS: CURRICULUM_LESSONS,
    parseUserDataset: parseUserDataset,
    decodeUserFile: decodeUserFile,
    auditMinutesAndSigns: auditMinutesAndSigns,
    auditMinutesThreshold: auditMinutesThreshold,
    THRESHOLD_STEP: THRESHOLD_STEP,
    THRESHOLD_FLOOR: THRESHOLD_FLOOR,
    parseCsvRecords: parseCsvRecords,
    detectCsvDelimiter: detectCsvDelimiter,
    findCsvHeaderRow: findCsvHeaderRow,
    isRepeatedHeaderRow: isRepeatedHeaderRow,
    CSV_HEADER_SCAN: CSV_HEADER_SCAN,
    auditCsvHeaders: auditCsvHeaders,
    auditPositions: auditPositions,
    POSITION_CODES: POSITION_CODES,
    suggestCsvHeader: suggestCsvHeader,
    resolveCsvHeader: resolveCsvHeader,
    CSV_HEADER_ALIASES: CSV_HEADER_ALIASES,
    NINETIES_HEADERS: NINETIES_HEADERS,
    isNinetiesHeader: isNinetiesHeader,
    CSV_DELIMITERS: CSV_DELIMITERS,
    invalidNumericFields: invalidNumericFields,
    csvNumber: csvNumber,
    csvMissingMarker: csvMissingMarker,
    stripMissingMarkers: stripMissingMarkers,
    MISSING_MARKERS: MISSING_MARKERS,
    isSummaryRowName: isSummaryRowName,
    stripSummaryRows: stripSummaryRows,
    auditDuplicateNames: auditDuplicateNames,
    SUMMARY_ROW_LABELS: SUMMARY_ROW_LABELS,
    NUMERIC_USER_FIELDS: NUMERIC_USER_FIELDS,
    looksLikeOpenDataPayload: looksLikeOpenDataPayload,
    USER_DATASET_COLUMNS: USER_DATASET_COLUMNS,
    OPEN_DATA_PROVENANCE: OPEN_DATA_PROVENANCE,
    USER_DATA_PROVENANCE: USER_DATA_PROVENANCE,
    SYNTHETIC_PROVENANCE: SYNTHETIC_PROVENANCE,
    OPEN_DATA_SOURCE: OPEN_DATA_SOURCE
  };
}));
