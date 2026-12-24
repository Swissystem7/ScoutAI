/**
 * Count how many times each player was dribbled past from match events.
 *
 * Input: an array of event objects of the shape { playerId, type }.
 * Events with type === 'Dribbled Past' and a present playerId are counted.
 *
 * Output: an array of { playerId, dribbledPast } sorted by dribbledPast
 * descending, then playerId ascending. Non-array input returns [].
 */

const DRIBBLED_PAST_TYPE = 'Dribbled Past';

function isObject(value) {
  return value !== null && typeof value === 'object';
}

function hasPlayerId(value) {
  return value !== undefined && value !== null && value !== '';
}

function comparePlayerIds(a, b) {
  if (typeof a === 'number' && typeof b === 'number') return a - b;
  return String(a).localeCompare(String(b));
}

/**
 * Count 'Dribbled Past' events per player.
 * @param {unknown} events
 * @returns {Array<{ playerId: string | number, dribbledPast: number }>}
 */
function dribbledPastCounts(events) {
  if (!Array.isArray(events)) return [];

  const counts = new Map();
  for (const event of events) {
    if (!isObject(event)) continue;
    if (event.type !== DRIBBLED_PAST_TYPE) continue;
    if (!hasPlayerId(event.playerId)) continue;
    counts.set(event.playerId, (counts.get(event.playerId) || 0) + 1);
  }

  return [...counts.entries()]
    .map(([playerId, dribbledPast]) => ({ playerId, dribbledPast }))
    .sort((a, b) => b.dribbledPast - a.dribbledPast || comparePlayerIds(a.playerId, b.playerId));
}

module.exports = {
  dribbledPastCounts
};
