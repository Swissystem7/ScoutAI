/**
 * Pure aggregation of own-goal event counts per player.
 *
 * Input: an array of event objects, e.g.
 *   { playerId: 'p1', type: 'Own Goal For' }
 *
 * Output: an array of { playerId, ownGoals } sorted by ownGoals descending,
 * then playerId ascending.
 *
 * Malformed input handling (never throws):
 *   - non-array input -> returns [].
 *   - non-object events, missing/invalid playerId, or other event types -> ignored.
 */

const OWN_GOAL_TYPES = new Set(['Own Goal For', 'Own Goal Against']);

function isObject(value) {
  return value !== null && typeof value === 'object';
}

function hasPlayerId(playerId) {
  if (typeof playerId === 'string') return playerId.length > 0;
  if (typeof playerId === 'number') return Number.isFinite(playerId);
  return false;
}

function comparePlayerIds(a, b) {
  if (typeof a === 'number' && typeof b === 'number') return a - b;
  return String(a).localeCompare(String(b));
}

/**
 * Count own-goal events per player.
 * @param {unknown} events
 * @returns {Array<{ playerId: string | number, ownGoals: number }>}
 */
function playerOwnGoalCounts(events) {
  if (!Array.isArray(events)) return [];

  const counts = new Map();

  for (const event of events) {
    if (!isObject(event)) continue;
    if (!OWN_GOAL_TYPES.has(event.type)) continue;
    if (!hasPlayerId(event.playerId)) continue;

    counts.set(event.playerId, (counts.get(event.playerId) || 0) + 1);
  }

  return [...counts.entries()]
    .map(([playerId, ownGoals]) => ({ playerId, ownGoals }))
    .sort((a, b) => b.ownGoals - a.ownGoals || comparePlayerIds(a.playerId, b.playerId));
}

module.exports = {
  playerOwnGoalCounts
};
