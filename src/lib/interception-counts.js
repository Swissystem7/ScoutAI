/**
 * Pure per-player interception counting over simplified match events.
 *
 * Input: an array of event objects, e.g.
 *   { playerId: 10, type: 'Interception', outcome: 'Won' }
 *
 * Rules:
 *   - Non-array input returns [].
 *   - Only object events with type === 'Interception' and a present playerId are counted.
 *   - An interception is won when outcome is 'Won', 'Success', or 'Success In Play'.
 *   - Output: [{ playerId, interceptions, won }] sorted by interceptions descending,
 *     then playerId ascending.
 */

const WON_OUTCOMES = new Set(['Won', 'Success', 'Success In Play']);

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
  return String(a).localeCompare(String(b));
}

/**
 * Count interceptions and won interceptions per player.
 * @param {unknown} events
 * @returns {Array<{ playerId: string | number, interceptions: number, won: number }>}
 */
function interceptionCounts(events) {
  if (!Array.isArray(events)) return [];

  const counts = new Map();

  for (const event of events) {
    if (!isObject(event) || event.type !== 'Interception' || !hasPlayerId(event.playerId)) {
      continue;
    }

    const { playerId, outcome } = event;
    let entry = counts.get(playerId);
    if (!entry) {
      entry = { playerId, interceptions: 0, won: 0 };
      counts.set(playerId, entry);
    }

    entry.interceptions += 1;
    if (WON_OUTCOMES.has(outcome)) {
      entry.won += 1;
    }
  }

  return [...counts.values()].sort(
    (a, b) => b.interceptions - a.interceptions || comparePlayerIds(a.playerId, b.playerId)
  );
}

module.exports = {
  interceptionCounts
};
