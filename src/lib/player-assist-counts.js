/**
 * Pure per-player assist counting over simplified match events.
 *
 * Input: an array of event objects, e.g.
 *   { playerId: 10, type: 'Pass', assist: true }
 *
 * Rules:
 *   - Non-array input returns [].
 *   - Only object events with type === 'Pass', assist === true and a present playerId are counted.
 *   - Output: [{ playerId, assists }] sorted by assists descending, then playerId ascending.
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
  return String(a).localeCompare(String(b));
}

/**
 * Count assists per player.
 * @param {unknown} events
 * @returns {Array<{ playerId: string | number, assists: number }>}
 */
function playerAssistCounts(events) {
  if (!Array.isArray(events)) return [];

  const counts = new Map();

  for (const event of events) {
    if (!isObject(event) || event.type !== 'Pass' || event.assist !== true || !hasPlayerId(event.playerId)) {
      continue;
    }

    const { playerId } = event;
    let entry = counts.get(playerId);
    if (!entry) {
      entry = { playerId, assists: 0 };
      counts.set(playerId, entry);
    }

    entry.assists += 1;
  }

  return [...counts.values()].sort((a, b) => b.assists - a.assists || comparePlayerIds(a.playerId, b.playerId));
}

module.exports = {
  playerAssistCounts
};
