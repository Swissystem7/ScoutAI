/**
 * Pure aggregation of interception counts per player.
 *
 * Input: an array of event objects:
 *   { playerId, type }
 *
 * Rules:
 *   - An interception is an event with type === 'Interception'
 *     and a present playerId (not undefined, null, or empty string).
 *   - Output is [{ playerId, interceptions }] sorted by
 *     interceptions descending, then playerId ascending.
 *   - Non-array input returns [].
 */

function isObject(value) {
  return value !== null && typeof value === 'object';
}

function hasPlayerId(value) {
  return value !== undefined && value !== null && value !== '';
}

function comparePlayerIds(a, b) {
  if (typeof a === 'number' && typeof b === 'number') {
    return a - b;
  }
  const sa = String(a);
  const sb = String(b);
  if (sa < sb) return -1;
  if (sa > sb) return 1;
  return 0;
}

/**
 * Count interceptions per player.
 * @param {unknown} events
 * @returns {Array<{ playerId: string | number, interceptions: number }>}
 */
function playerInterceptionCounts(events) {
  if (!Array.isArray(events)) {
    return [];
  }

  const byPlayer = new Map();

  for (const event of events) {
    if (!isObject(event)) continue;
    if (event.type !== 'Interception') continue;
    if (!hasPlayerId(event.playerId)) continue;

    let entry = byPlayer.get(event.playerId);
    if (!entry) {
      entry = { playerId: event.playerId, interceptions: 0 };
      byPlayer.set(event.playerId, entry);
    }

    entry.interceptions += 1;
  }

  return [...byPlayer.values()].sort((a, b) => {
    if (b.interceptions !== a.interceptions) {
      return b.interceptions - a.interceptions;
    }
    return comparePlayerIds(a.playerId, b.playerId);
  });
}

module.exports = {
  playerInterceptionCounts
};
