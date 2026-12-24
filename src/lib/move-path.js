/**
 * Pure module for building attacking move paths and SVG polyline coordinates.
 */

const VALID_TYPES = new Set(['pass', 'carry', 'shot']);

function isObject(value) {
  return value !== null && typeof value === 'object';
}

function isFiniteNumber(value) {
  return typeof value === 'number' && Number.isFinite(value);
}

function hasValidPlayerId(value) {
  if (typeof value === 'string') return value.length > 0;
  if (typeof value === 'number') return Number.isFinite(value);
  return false;
}

function isPitchCoord(value) {
  return isFiniteNumber(value) && value >= 0 && value <= 100;
}

function round1(num) {
  return Math.round(num * 10) / 10 || 0;
}

function round2(num) {
  return Math.round(num * 100) / 100 || 0;
}

/**
 * Build a normalised move path from raw attacking move events.
 * @param {unknown} events
 * @returns {{
 *   points: Array<{ t: number, playerId: string | number, x: number, y: number, type: 'pass' | 'carry' | 'shot' }>,
 *   segments: Array<{ from: number, to: number, kind: 'pass' | 'carry' | 'shot', distance: number }>,
 *   totalDistance: number,
 *   durationSeconds: number
 * }}
 */
function buildMovePath(events) {
  if (!Array.isArray(events)) {
    return { points: [], segments: [], totalDistance: 0, durationSeconds: 0 };
  }

  const indexed = [];
  for (let i = 0; i < events.length; i++) {
    const event = events[i];
    if (!isObject(event)) continue;
    if (!isFiniteNumber(event.t)) continue;
    if (!hasValidPlayerId(event.playerId)) continue;
    if (!isPitchCoord(event.x) || !isPitchCoord(event.y)) continue;
    if (typeof event.type !== 'string' || !VALID_TYPES.has(event.type)) continue;

    indexed.push({
      index: i,
      point: {
        t: event.t,
        playerId: event.playerId,
        x: event.x,
        y: event.y,
        type: event.type
      }
    });
  }

  indexed.sort((a, b) => a.point.t - b.point.t || a.index - b.index);
  const points = indexed.map((entry) => entry.point);

  const segments = [];
  let distanceSum = 0;

  for (let i = 0; i < points.length - 1; i++) {
    const a = points[i];
    const b = points[i + 1];
    const distance = round2(Math.hypot(b.x - a.x, b.y - a.y));
    distanceSum += distance;
    segments.push({
      from: i,
      to: i + 1,
      kind: a.type,
      distance
    });
  }

  const totalDistance = round2(distanceSum);
  const durationSeconds = points.length < 2 ? 0 : points[points.length - 1].t - points[0].t;

  return {
    points,
    segments,
    totalDistance,
    durationSeconds
  };
}

/**
 * Convert a move path into an SVG polyline `points` attribute string.
 * @param {unknown} path
 * @param {unknown} width
 * @param {unknown} height
 * @returns {string}
 */
function movePathToSvgPoints(path, width, height) {
  if (!isObject(path) || !Array.isArray(path.points) || path.points.length === 0) {
    return '';
  }
  if (!isFiniteNumber(width) || !isFiniteNumber(height) || width <= 0 || height <= 0) {
    return '';
  }

  const pairs = [];
  for (const pt of path.points) {
    if (!isObject(pt) || !isFiniteNumber(pt.x) || !isFiniteNumber(pt.y)) continue;
    const sx = round1((pt.x * width) / 100);
    const sy = round1((pt.y * height) / 100);
    pairs.push(`${sx},${sy}`);
  }

  return pairs.join(' ');
}

module.exports = {
  buildMovePath,
  movePathToSvgPoints
};
