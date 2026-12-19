/**
 * Pure aggregation of expected goals and shots per player.
 *
 * Input: an array of event objects { playerId, type, xg }.
 * Considers only type === 'Shot' with a valid playerId and finite xg >= 0.
 *
 * Output: [{ playerId, shots, totalXg }]
 *   - totalXg rounded to 3 decimals
 *   - sorted by totalXg descending, then playerId ascending
 *   - non-array input returns []
 */

function isObject(value) {
  return value !== null && typeof value === 'object';
}

function hasValidPlayerId(value) {
  if (value === undefined || value === null) return false;
  if (typeof value === 'number') return Number.isFinite(value);
  if (typeof value === 'string') return value.trim().length > 0;
  return false;
}

function comparePlayerId(a, b) {
  if (typeof a === 'number' && typeof b === 'number') return a - b;
  const sa = String(a);
  const sb = String(b);
  return sa < sb ? -1 : sa > sb ? 1 : 0;
}

function roundTo3(value) {
  return Math.round(value * 1000) / 1000;
}

/**
 * Sum expected goals and shots per player.
 * @param {unknown} events
 * @returns {Array<{ playerId: string | number, shots: number, totalXg: number }>}
 */
function playerShotXgTotal(events) {
  if (!Array.isArray(events)) return [];

  const map = new Map();

  for (const event of events) {
    if (!isObject(event)) continue;
    if (event.type !== 'Shot') continue;
    if (!hasValidPlayerId(event.playerId)) continue;

    const xg = event.xg;
    if (typeof xg !== 'number' || !Number.isFinite(xg) || xg < 0) continue;

    const playerId = event.playerId;
    let entry = map.get(playerId);
    if (!entry) {
      entry = { playerId, shots: 0, totalXg: 0 };
      map.set(playerId, entry);
    }

    entry.shots += 1;
    entry.totalXg += xg;
  }

  const results = [];
  for (const entry of map.values()) {
    results.push({
      playerId: entry.playerId,
      shots: entry.shots,
      totalXg: roundTo3(entry.totalXg)
    });
  }

  results.sort((a, b) => b.totalXg - a.totalXg || comparePlayerId(a.playerId, b.playerId));

  return results;
}

module.exports = {
  playerShotXgTotal
};
