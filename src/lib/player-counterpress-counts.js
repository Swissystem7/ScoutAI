/**
 * Pure per-player counterpress counting over simplified match events.
 *
 * Input: an array of event objects, e.g.
 *   { playerId: 'p1', counterpress: true }
 *
 * Rules:
 *   - Non-array input returns [].
 *   - Only object events with counterpress === true and a present playerId are counted.
 *   - Output: [{ playerId, counterpresses }] sorted by counterpresses descending,
 *     then playerId ascending.
 */

function isObject(value) {
  return value !== null && typeof value === 'object';
}

function hasPlayerId(playerId) {
  if (playerId === undefined || playerId === null || playerId === '') {
    return false;
  }
  if (typeof playerId === 'number' && Number.isNaN(playerId)) {
    return false;
  }
  return true;
}

function comparePlayerId(a, b) {
  if (typeof a === 'number' && typeof b === 'number') {
    return a - b;
  }
  return String(a).localeCompare(String(b));
}

/**
 * Count counterpress actions per player.
 * @param {unknown} events
 * @returns {Array<{ playerId: string | number, counterpresses: number }>}
 */
function playerCounterpressCounts(events) {
  if (!Array.isArray(events)) return [];

  const counts = new Map();

  for (const event of events) {
    if (!isObject(event)) continue;
    if (event.counterpress !== true) continue;
    if (!hasPlayerId(event.playerId)) continue;

    counts.set(event.playerId, (counts.get(event.playerId) || 0) + 1);
  }

  return [...counts.entries()]
    .map(([playerId, counterpresses]) => ({ playerId, counterpresses }))
    .sort((a, b) => b.counterpresses - a.counterpresses || comparePlayerId(a.playerId, b.playerId));
}

module.exports = {
  playerCounterpressCounts
};
