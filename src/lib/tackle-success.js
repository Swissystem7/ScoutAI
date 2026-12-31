/**
 * Pure computation of tackle success rate per player from simplified duel events.
 *
 * Input: an array of event objects:
 *   { playerId, type, duelType, outcome }
 *
 * Rules:
 *   - Non-array input returns [].
 *   - Only events with type === 'Duel', duelType === 'Tackle' and a playerId are counted.
 *   - A tackle is successful when outcome is 'Won', 'Success' or 'Success In Play'.
 *   - Returns [{ playerId, tackles, successful, successRate }] with successRate rounded
 *     to 3 decimals, sorted by tackles descending then playerId ascending.
 */

const SUCCESSFUL_OUTCOMES = new Set(['Won', 'Success', 'Success In Play']);

function isObject(value) {
  return value !== null && typeof value === 'object';
}

function hasPlayerId(value) {
  return value !== null && value !== undefined && value !== '';
}

function comparePlayerId(a, b) {
  if (typeof a === 'number' && typeof b === 'number') return a - b;
  return String(a).localeCompare(String(b));
}

function round3(value) {
  return Math.round(value * 1000) / 1000;
}

/**
 * Compute tackle success rate per player.
 * @param {unknown} events
 * @returns {Array<{ playerId: string | number, tackles: number, successful: number, successRate: number }>}
 */
function tackleSuccess(events) {
  if (!Array.isArray(events)) return [];

  const byPlayer = new Map();

  for (const event of events) {
    if (!isObject(event)) continue;
    if (event.type !== 'Duel' || event.duelType !== 'Tackle') continue;
    if (!hasPlayerId(event.playerId)) continue;

    let entry = byPlayer.get(event.playerId);
    if (!entry) {
      entry = { playerId: event.playerId, tackles: 0, successful: 0 };
      byPlayer.set(event.playerId, entry);
    }

    entry.tackles += 1;
    if (SUCCESSFUL_OUTCOMES.has(event.outcome)) {
      entry.successful += 1;
    }
  }

  return [...byPlayer.values()]
    .map((entry) => ({
      playerId: entry.playerId,
      tackles: entry.tackles,
      successful: entry.successful,
      successRate: round3(entry.successful / entry.tackles)
    }))
    .sort((a, b) => b.tackles - a.tackles || comparePlayerId(a.playerId, b.playerId));
}

module.exports = {
  tackleSuccess
};
