/**
 * Profile pass lengths into short, medium and long buckets per player.
 *
 * Input: an array of event objects, each with at least:
 *   { playerId: <any>, type: 'Pass', length: <number> }
 *
 * Only events where `type === 'Pass'` and `length` is a finite,
 * non‑negative number are considered.
 *
 * Buckets:
 *   short   – length < 15
 *   medium  – 15 ≤ length < 30
 *   long    – length ≥ 30
 *
 * Returns an array of objects, one per player, sorted by `playerId` ascending:
 *   {
 *     playerId,
 *     short:   count of short passes,
 *     medium:  count of medium passes,
 *     long:    count of long passes,
 *     total:   total passes counted for the player,
 *     averageLength: average length of those passes, rounded to 2 decimals
 *   }
 *
 * If `events` is not an array, an empty array is returned.
 * The function is pure – it does not modify its input.
 */

function isObject(value) {
  return value !== null && typeof value === 'object';
}

function finiteNonNegativeNumber(value) {
  return typeof value === 'number' && Number.isFinite(value) && value >= 0 ? value : null;
}

function passLengthProfile(events) {
  if (!Array.isArray(events)) return [];

  const stats = new Map(); // key: playerId, value: { short, medium, long, total, sum }

  for (const ev of events) {
    if (!isObject(ev)) continue;
    if (ev.type !== 'Pass') continue;
    const length = finiteNonNegativeNumber(ev.length);
    if (length === null) continue;

    const pid = ev.playerId;
    if (!stats.has(pid)) {
      stats.set(pid, { short: 0, medium: 0, long: 0, total: 0, sum: 0 });
    }
    const rec = stats.get(pid);
    if (length < 15) {
      rec.short += 1;
    } else if (length < 30) {
      rec.medium += 1;
    } else {
      rec.long += 1;
    }
    rec.total += 1;
    rec.sum += length;
  }

  const result = [];
  for (const [playerId, rec] of stats.entries()) {
    const avg = rec.total ? Math.round((rec.sum / rec.total) * 100) / 100 : 0;
    result.push({
      playerId,
      short: rec.short,
      medium: rec.medium,
      long: rec.long,
      total: rec.total,
      averageLength: avg
    });
  }

  // sort by playerId ascending (numeric if possible, otherwise lexical)
  result.sort((a, b) => {
    if (typeof a.playerId === 'number' && typeof b.playerId === 'number') {
      return a.playerId - b.playerId;
    }
    return String(a.playerId).localeCompare(String(b.playerId));
  });

  return result;
}

module.exports = {
  passLengthProfile
};
