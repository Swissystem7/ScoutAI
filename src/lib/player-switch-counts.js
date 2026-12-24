/**
 * Pure per-player counting of switches of play over simplified match events.
 *
 * Input: an array of event objects, e.g.
 *   { playerId: 10, type: 'Pass', switch: true }
 *
 * Rules:
 *   - Non-array input returns [].
 *   - Only object events with type === 'Pass', switch === true, and a present
 *     playerId (not undefined, null, or empty string) are counted.
 *   - Output: [{ playerId, switches }] sorted by switches descending,
 *     then playerId ascending.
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
 * Count switches of play per player.
 * @param {unknown} events
 * @returns {Array<{ playerId: string | number, switches: number }>}
 */
function playerSwitchCounts(events) {
  if (!Array.isArray(events)) return [];

  const counts = new Map();

  for (const event of events) {
    if (!isObject(event) || event.type !== 'Pass' || event.switch !== true || !hasPlayerId(event.playerId)) {
      continue;
    }

    let entry = counts.get(event.playerId);
    if (!entry) {
      entry = { playerId: event.playerId, switches: 0 };
      counts.set(event.playerId, entry);
    }

    entry.switches += 1;
  }

  return [...counts.values()].sort((a, b) => b.switches - a.switches || comparePlayerIds(a.playerId, b.playerId));
}

module.exports = {
  playerSwitchCounts
};
