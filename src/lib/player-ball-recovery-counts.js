/**
 * Pure per-player ball recovery counting over simplified match events.
 *
 * Input: an array of event objects, e.g.
 *   { playerId: 10, type: 'Ball Recovery' }
 *
 * Rules:
 *   - Non-array input returns [].
 *   - Only object events with type === 'Ball Recovery' and a present playerId are counted.
 *   - Output: [{ playerId, recoveries }] sorted by recoveries descending,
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
 * Count ball recoveries per player.
 * @param {unknown} events
 * @returns {Array<{ playerId: string | number, recoveries: number }>}
 */
function playerBallRecoveryCounts(events) {
  if (!Array.isArray(events)) return [];

  const counts = new Map();

  for (const event of events) {
    if (!isObject(event) || event.type !== 'Ball Recovery' || !hasPlayerId(event.playerId)) {
      continue;
    }

    const { playerId } = event;
    let entry = counts.get(playerId);
    if (!entry) {
      entry = { playerId, recoveries: 0 };
      counts.set(playerId, entry);
    }

    entry.recoveries += 1;
  }

  return [...counts.values()].sort(
    (a, b) => b.recoveries - a.recoveries || comparePlayerIds(a.playerId, b.playerId)
  );
}

module.exports = {
  playerBallRecoveryCounts
};
