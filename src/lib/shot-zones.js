/**
 * Pure classification and summary of football shot locations and xG by pitch zone.
 * Pitch dimensions: 120 x 80 (StatsBomb coordinate system, attacking towards x = 120).
 */

const PITCH_LENGTH = 120;
const PITCH_WIDTH = 80;
const ZONES = ['six-yard', 'penalty-area', 'central-outside', 'wide', 'long-range', 'unknown'];

function isObject(value) {
  return value !== null && typeof value === 'object';
}

function finiteNumber(value) {
  return typeof value === 'number' && Number.isFinite(value) ? value : null;
}

/**
 * Classify a shot location [x, y] into a pitch zone.
 * @param {unknown} location
 * @returns {'six-yard' | 'penalty-area' | 'central-outside' | 'wide' | 'long-range' | 'unknown'}
 */
function classifyShotZone(location) {
  if (!Array.isArray(location) || location.length !== 2) return 'unknown';
  const x = finiteNumber(location[0]);
  const y = finiteNumber(location[1]);
  if (x === null || y === null || x < 0 || x > PITCH_LENGTH || y < 0 || y > PITCH_WIDTH) {
    return 'unknown';
  }

  if (x >= 114 && x <= 120 && y >= 30 && y <= 50) {
    return 'six-yard';
  }
  if (x >= 102 && x <= 120 && y >= 18 && y <= 62) {
    return 'penalty-area';
  }
  if (x >= 80 && y >= 18 && y <= 62) {
    return 'central-outside';
  }
  if (x >= 80) {
    return 'wide';
  }
  return 'long-range';
}

/** xG of a shot event; missing, non-numeric or negative counts as 0. */
function shotXg(event) {
  const xg = isObject(event.shot) ? finiteNumber(event.shot.statsbomb_xg) : null;
  return xg !== null && xg > 0 ? xg : 0;
}

/**
 * Summarize an array of match events by shot location zones and xG.
 * @param {unknown} events
 * @returns {{ zones: Object, total: number, boxShare: number }}
 */
function summarizeShotZones(events) {
  const zonesMap = {};
  for (const zone of ZONES) {
    zonesMap[zone] = { shots: 0, xg: 0 };
  }

  let total = 0;

  for (const event of Array.isArray(events) ? events : []) {
    if (!isObject(event)) continue;
    const type = isObject(event.type) && typeof event.type.name === 'string' ? event.type.name : null;
    if (type !== 'Shot') continue;

    const zone = classifyShotZone(event.location);
    const xg = shotXg(event);

    zonesMap[zone].shots += 1;
    zonesMap[zone].xg += xg;
    total += 1;
  }

  for (const zone of ZONES) {
    zonesMap[zone].xg = Math.round(zonesMap[zone].xg * 1e3) / 1e3;
  }

  const boxShots = zonesMap['six-yard'].shots + zonesMap['penalty-area'].shots;
  const boxShare = total > 0 ? Math.round((boxShots / total) * 100) / 100 : 0;

  return {
    zones: zonesMap,
    total,
    boxShare
  };
}

module.exports = {
  PITCH_LENGTH,
  PITCH_WIDTH,
  ZONES,
  classifyShotZone,
  shotXg,
  summarizeShotZones
};
