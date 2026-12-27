// ScoutAI home screen: names, kits, line-up and ranking logic with no DOM, so node can test it.
// Every score comes from demo.js (createStore / compositeScore), the same engine the lab uses.
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.ScoutAIHome = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  // Display names only. The full name from the data file is always shown on the player's page.
  const NAMES = {
    'Marcelo Vieira da Silva Júnior': 'מרסלו',
    'Jesús Daniel Gallardo Vasconcelos': 'גאיארדו',
    'Nicolás Alejandro Tagliafico': 'טליאפיקו',
    'Jan Vertonghen': 'ורטונגן',
    'Leon Aderemi Balogun': 'בלוגון',
    'Sergio Ramos García': 'סרחיו ראמוס',
    'Gerard Piqué Bernabéu': 'פיקה',
    'Yerry Fernando Mina González': 'ירי מינה',
    'Nicolás Hernán Otamendi': 'אוטמנדי',
    'Joshua Kimmich': 'קימיך',
    'Ahmed Fathy Abdel Meneim Ibrahim': 'אחמד פתחי',
    'Thomas Meunier': 'מונייה',
    'Philippe Coutinho Correia': 'קוטיניו',
    'Eden Hazard': 'אזאר',
    'Toni Kroos': 'קרוס',
    'Salman Mohammed Al Faraj': "אל-פרג'",
    'Lionel Andrés Messi Cuccittini': 'מסי',
    'Neymar da Silva Santos Junior': 'ניימאר',
    'Denis Cheryshev': "צ'רישב",
    'Salem Mohammed Al Dawsari': 'א-דוסרי',
    'Kieran Trippier': 'טריפייר',
    'Xherdan Shaqiri': 'שאקירי',
    'Viktor Claesson': 'קלאסון',
    'Gylfi Þór Sigurðsson': 'סיגורדסון',
    'Antoine Griezmann': 'גריזמן',
    'Edinson Roberto Cavani Gómez': 'קבאני',
    'Mathew Ryan': "מת'יו ראיין",
    'Keylor Navas Gamboa': 'קיילור נבאס',
    'Jordan Pickford': 'פיקפורד',
    'Carlos Alberto Vela Garrido': 'קרלוס ולה',
    'Kevin De Bruyne': 'דה בריינה',
    'Jens Stryger Larsen': 'סטריגר לארסן',
    'Yassine Meriah': 'מריח',
    'Andreas Christensen': 'כריסטנסן',
    'Gabriel Iván Mercado': 'מרקדו',
    'Fabian Lukas Schär': 'שר',
    'Josh Risdon': 'ריסדון',
    'Luis Jan Piers Advíncula Castrillón': 'אדווינקולה',
    "N'Golo Kanté": 'קאנטה',
    'Roman Zobnin': 'זובנין',
    'Carlos Henrique Casimiro': 'קאסמירו',
    'Rodrigo Bentancur Colmán': 'בנטנקור',
    'Oghenekaro Etebo': 'אטבו',
    'Hakim Ziyech': 'זיאש',
    'Hirving Rodrigo Lozano Bahena': 'לוסאנו',
    'Yussuf Yurary Poulsen': 'פולסן',
    'Aleksandr Samedov': 'סמדוב',
    'Gabriel Fernando de Jesus': "גבריאל ז'סוס",
    'Marcus Berg': 'ברג',
    'Thibaut Courtois': 'קורטואה',
    'Nemanja Matić': "מאטיץ'",
    'Blaise Matuidi': 'מאטווידי',
    'Lucas Torreira Di Pascua': 'טוריירה',
    'Valon Behrami': 'בהראמי',
    'Raphaël Adelino José Guerreiro': 'גריירו',
    'Yasir Gharsan Al Shahrani': 'א-שהראני',
    'Mark Milligan': 'מיליגן',
    'Harry Maguire': 'מגווייר',
    'Trent Sainsbury': 'סיינסבורי',
    'Toby Alderweireld': 'אלדרווירלד',
    'Fágner Conserva Lemos': 'פאגנר',
    'Aaron Mooy': 'מוי',
    'Andrés Iniesta Luján': 'אינייסטה',
    'Francisco Román Alarcón Suárez': 'איסקו',
    'Juan Guillermo Cuadrado Bello': 'קוואדרדו',
    'Cristiano Ronaldo dos Santos Aveiro': 'רונאלדו',
    'Kasper Schmeichel': 'שמייכל',
    'Luka Modrić': "מודריץ'",
    'José Martín Cáceres Silva': 'קאסרס',
    'Andreas Granqvist': 'גרנקוויסט',
    'Sergei Ignashevich': "איגנאשביץ'",
    'Thiago Emiliano da Silva': 'טיאגו סילבה',
    'Mário Figueira Fernandes': 'מריו פרננדס',
    'Andrej Kramarić': "קראמריץ'",
    'Heung-Min Son': 'סון',
    'Fakhreddine Ben Youssef': 'בן יוסף',
    'Kylian Mbappé Lottin': 'אמבפה',
    'Mathew Leckie': 'לקי',
    'Diego da Silva Costa': 'דייגו קוסטה',
    'Rui Pedro dos Santos Patrício': 'רוי פטריסיו',
    'Manuel Neuer': 'נוייר',
    'Alireza Safar Beiranvand': 'בייראנוונד',
    'Aleksandar Mitrović': "מיטרוביץ'",
    'Harry Kane': 'קיין',
    'Manuel Obafemi Akanji': "אקנג'י",
    'Miguel Ángel Trauco Saavedra': 'טראוקו',
    'Javier Alejandro Mascherano': "מסצ'ראנו",
    'Ricardo Iván Rodríguez Araya': 'ריקרדו רודריגס',
    'José Paulo Bezzera Maciel Júnior': 'פאוליניו',
    'Romelu Lukaku Menama': 'לוקאקו',
    'Olivier Giroud': "ז'ירו",
    'Paul Pogba': 'פוגבה',
    'Ivan Rakitić': "ראקיטיץ'",
    'Ivan Perišić': "פרישיץ'",
    'Mario Mandžukić': "מנדז'וקיץ'",
    'Raphaël Varane': 'ואראן',
    'Samuel Yves Umtiti': 'אומטיטי',
    'Hugo Lloris': 'יוריס',
    'Luis Alberto Suárez Díaz': 'לואיס סוארס',
    'Mohamed Salah': 'סלאח',
    'Raheem Sterling': 'סטרלינג'
  };

  // Hebrew name, shirt colour, trim colour, pattern (s stripes, k checks, d sash, h chevrons).
  const TEAMS = {
    Argentina: ['ארגנטינה', '#7cc0ec', '#ffffff', 's'],
    Australia: ['אוסטרליה', '#ffcd2e', '#0b5a3c'],
    Belgium: ['בלגיה', '#d8202f', '#171313'],
    Brazil: ['ברזיל', '#ffdc27', '#0a7d43'],
    Colombia: ['קולומביה', '#ffd400', '#12337f'],
    'Costa Rica': ['קוסטה ריקה', '#d5202f', '#1a3f94'],
    Croatia: ['קרואטיה', '#ffffff', '#e0212f', 'k'],
    Denmark: ['דנמרק', '#cf1f33', '#ffffff'],
    Egypt: ['מצרים', '#c8202c', '#151515'],
    England: ['אנגליה', '#ffffff', '#17305f'],
    France: ['צרפת', '#1f3f8f', '#e63946'],
    Germany: ['גרמניה', '#ffffff', '#151515'],
    Iceland: ['איסלנד', '#1457b8', '#e0323c'],
    Iran: ['איראן', '#ffffff', '#d22f34'],
    Japan: ['יפן', '#1d2f78', '#ffffff'],
    Mexico: ['מקסיקו', '#0b7a4b', '#ffffff'],
    Morocco: ['מרוקו', '#c1272d', '#0c6b3f'],
    Nigeria: ['ניגריה', '#1f9d55', '#ffffff', 'h'],
    Panama: ['פנמה', '#d62433', '#ffffff'],
    Peru: ['פרו', '#ffffff', '#d92231', 'd'],
    Poland: ['פולין', '#ffffff', '#d5213a'],
    Portugal: ['פורטוגל', '#c0202f', '#0f6b45'],
    Russia: ['רוסיה', '#c9252f', '#ffffff'],
    'Saudi Arabia': ['ערב הסעודית', '#ffffff', '#0c7a46'],
    Senegal: ['סנגל', '#ffffff', '#118a4c'],
    Serbia: ['סרביה', '#c42032', '#ffffff'],
    'South Korea': ['דרום קוריאה', '#d9202f', '#151515'],
    Spain: ['ספרד', '#c9202c', '#f7c325'],
    Sweden: ['שוודיה', '#ffd21f', '#125ea8'],
    Switzerland: ['שווייץ', '#d52b2b', '#ffffff'],
    Tunisia: ['תוניסיה', '#ffffff', '#d8202f'],
    Uruguay: ['אורוגוואי', '#78b9e6', '#151515']
  };

  const POSITIONS = { GK: 'שוער', DF: 'הגנה', MF: 'קישור', FW: 'התקפה' };
  const KEYS = ['grit', 'involvement', 'clutch'];
  const DEFAULT_WEIGHTS = Object.freeze({ grit: 40, involvement: 30, clutch: 30 });
  const MIN_MINUTES = 270;

  // Attacking up the pitch: x 0-68, y 0-105 metres. The order decides who is picked first.
  const CENTRAL_MIDFIELD = /(Center|Defensive|Attacking) Midfield/;
  const SLOTS = [
    { key: 'ST', x: 34, y: 92, position: /Forward|Striker/ },
    { key: 'LW', x: 9, y: 80, position: /^Left (Wing$|Midfield|Attacking)/ },
    { key: 'RW', x: 59, y: 80, position: /^Right (Wing$|Midfield|Attacking)/ },
    { key: 'CM', x: 34, y: 59, position: CENTRAL_MIDFIELD },
    { key: 'CM', x: 17, y: 46, position: CENTRAL_MIDFIELD },
    { key: 'CM', x: 51, y: 46, position: CENTRAL_MIDFIELD },
    { key: 'LB', x: 7, y: 26, position: /^Left (Back|Wing Back)/ },
    { key: 'RB', x: 61, y: 26, position: /^Right (Back|Wing Back)/ },
    { key: 'LCB', x: 24, y: 17, position: /^(Left Center|Center) Back/ },
    { key: 'RCB', x: 44, y: 17, position: /^Right Center Back/ },
    { key: 'GK', x: 34, y: 5, position: /Goalkeeper/ }
  ];

  // Sections of the lab page. Links to them used to open on the home page, so the home page forwards them.
  // #ranking and #lesson are not here: the home page has its own ranking and lesson screens.
  const LAB_SECTIONS = [
    'hero',
    'course',
    'lab',
    'exercise',
    'radar',
    'explorer',
    'validate',
    'fragility',
    'export',
    'glossary',
    'byod'
  ];

  function shortName(name) {
    if (NAMES[name]) return NAMES[name];
    const parts = String(name).split(' ');
    if (parts.length < 3) return String(name);
    return parts[0] + ' ' + parts[parts.length - (parts.length > 3 ? 2 : 1)];
  }

  function team(name) {
    return TEAMS[name] || [name || '', '#ffffff', '#10231a'];
  }

  function totalWeight(weights) {
    return weights.grit + weights.involvement + weights.clutch;
  }

  // Same score, floor and tie-break as the lab's ranking (scorePrepared in demo.js).
  function rank(engine, players, weights) {
    return players
      .filter(function (player) {
        return player.minutes >= MIN_MINUTES;
      })
      .map(function (player) {
        return { player: player, score: engine.compositeScore(player.components, weights) };
      })
      .sort(function (a, b) {
        return b.score - a.score || String(a.player.name).localeCompare(String(b.player.name));
      })
      .map(function (row, i) {
        row.rank = i + 1;
        return row;
      });
  }

  // The best-ranked free player for each slot. A slot nobody can fill stays empty (row undefined).
  function lineup(rows) {
    const used = new Set();
    return SLOTS.map(function (slot) {
      const row = rows.find(function (candidate) {
        return !used.has(candidate.player.id) && slot.position.test(candidate.player.position);
      });
      if (row) used.add(row.player.id);
      return { key: slot.key, x: slot.x, y: slot.y, row: row };
    });
  }

  // How many of the total points each component gives. Adds up to the score.
  function contributions(components, weights) {
    const total = totalWeight(weights) || 1;
    return KEYS.map(function (key) {
      return (components[key] * weights[key]) / total;
    });
  }

  function percents(weights) {
    const total = totalWeight(weights);
    return KEYS.map(function (key) {
      return Math.round(total ? (weights[key] / total) * 100 : 0);
    });
  }

  // True for a saved metric (#g=40&i=30...) or a lab section (#explorer): both live on the lab page.
  function isLabHash(hash) {
    const text = String(hash || '').replace(/^#/, '');
    return text.indexOf('=') > 0 || LAB_SECTIONS.indexOf(text) >= 0;
  }

  // Opens the lab on one section with the same weights (and player or lesson step) the visitor has here.
  function labLink(engine, section, weights, extra) {
    const spec = Object.assign({ minMinutes: MIN_MINUTES }, weights, extra);
    return 'lab.html' + (section ? '?s=' + section : '') + '#' + engine.serializeMetricHash(spec);
  }

  return {
    NAMES: NAMES,
    TEAMS: TEAMS,
    POSITIONS: POSITIONS,
    KEYS: KEYS,
    DEFAULT_WEIGHTS: DEFAULT_WEIGHTS,
    MIN_MINUTES: MIN_MINUTES,
    SLOTS: SLOTS,
    LAB_SECTIONS: LAB_SECTIONS,
    shortName: shortName,
    team: team,
    rank: rank,
    lineup: lineup,
    contributions: contributions,
    percents: percents,
    isLabHash: isLabHash,
    labLink: labLink
  };
});
