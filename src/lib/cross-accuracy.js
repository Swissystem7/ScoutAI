/**
 * Compute cross pass accuracy per player from StatsBomb style events.
 *
 * Input: an array of event objects, each possibly containing:
 *   { playerId: number|string, type: string, cross: boolean, outcome?: any }
 *
 * Only events where `type === 'Pass'` and `cross === true` and a defined
 * `playerId` are considered. A cross is counted as accurate when the
 * `outcome` property is `undefined` or `null` (StatsBomb only records a
 * failed outcome). The function returns an array of objects:
 *   { playerId, crosses, accurate, accuracy }
 * where `accuracy` is `accurate / crosses` rounded to three decimal places.
 *
 * The result is sorted by `crosses` descending, then `playerId` ascending.
 * Non‑array input yields an empty array. The function is pure and does not
 * mutate its arguments.
 */

function isObject(value) {
  return value !== null && typeof value === 'object';
}

function roundAccuracy(value) {
  return Math.round(value * 1e3) / 1e3;
}

function crossAccuracy(events) {
  if (!Array.isArray(events)) return [];

  const stats = new Map(); // key: playerId, value: { crosses, accurate }

  for (const ev of events) {
    if (!isObject(ev)) continue;
    if (ev.type !== 'Pass') continue;
    if (ev.cross !== true) continue;
    const playerId = ev.playerId;
    if (playerId === undefined || playerId === null) continue;

    const entry = stats.get(playerId) || { crosses: 0, accurate: 0 };
    entry.crosses += 1;
    if (ev.outcome === undefined || ev.outcome === null) {
      entry.accurate += 1;
    }
    stats.set(playerId, entry);
  }

  const result = [];
  for (const [playerId, { crosses, accurate }] of stats.entries()) {
    const accuracy = crosses === 0 ? 0 : roundAccuracy(accurate / crosses);
    result.push({ playerId, crosses, accurate, accuracy });
  }

  result.sort((a, b) => {
    if (b.crosses !== a.crosses) return b.crosses - a.crosses;
    // playerId may be number or string – coerce to string for stable comparison
    const aId = String(a.playerId);
    const bId = String(b.playerId);
    return aId < bId ? -1 : aId > bId ? 1 : 0;
  });

  return result;
}

module.exports = {
  crossAccuracy
};
