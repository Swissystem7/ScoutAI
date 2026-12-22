/**
 * Pure aggregation of progressive passes per player on a 0..120 pitch.
 *
 * Input: an array of event objects, e.g.
 *   { player: 'A', type: 'pass', startX: 40, endX: 55, completed: true }
 *
 * Output per player (non-empty string), sorted by progressive descending then player ascending:
 *   { player, passes, progressive, share }
 */

const PITCH_MIN_X = 0;
const PITCH_MAX_X = 120;
const DEFAULT_MIN_GAIN = 10;

function isObject(value) {
  return value !== null && typeof value === 'object';
}

function isValidCoord(value) {
  return typeof value === 'number' && Number.isFinite(value) && value >= PITCH_MIN_X && value <= PITCH_MAX_X;
}

function resolveMinGain(opts) {
  if (isObject(opts) && typeof opts.minGain === 'number' && Number.isFinite(opts.minGain)) {
    return opts.minGain;
  }
  return DEFAULT_MIN_GAIN;
}

function round3(value) {
  return Math.round(value * 1e3) / 1e3;
}

/**
 * Count valid passes, progressive passes, and progressive share per player.
 * @param {unknown} events
 * @param {{ minGain?: number }} [opts]
 * @returns {Array<{ player: string, passes: number, progressive: number, share: number }>}
 */
function progressivePasses(events, opts) {
  if (!Array.isArray(events)) return [];

  const minGain = resolveMinGain(opts);
  const byPlayer = new Map();

  for (const event of events) {
    if (!isObject(event) || event.type !== 'pass') continue;
    if (typeof event.player !== 'string' || event.player.trim().length === 0) continue;
    if (!isValidCoord(event.startX) || !isValidCoord(event.endX)) continue;

    let entry = byPlayer.get(event.player);
    if (!entry) {
      entry = { player: event.player, passes: 0, progressive: 0, share: 0 };
      byPlayer.set(event.player, entry);
    }

    entry.passes += 1;
    if (event.completed === true && event.endX - event.startX >= minGain) {
      entry.progressive += 1;
    }
  }

  return [...byPlayer.values()]
    .map((entry) => ({
      player: entry.player,
      passes: entry.passes,
      progressive: entry.progressive,
      share: entry.passes > 0 ? round3(entry.progressive / entry.passes) : 0
    }))
    .sort((a, b) => b.progressive - a.progressive || a.player.localeCompare(b.player));
}

module.exports = {
  PITCH_MIN_X,
  PITCH_MAX_X,
  DEFAULT_MIN_GAIN,
  progressivePasses
};
