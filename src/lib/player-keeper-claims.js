/**
 * Pure aggregation of goalkeeper claims per player.
 *
 * Input: an array of event objects of the form { playerId, type, keeperType }.
 * Counts events where type === 'Goal Keeper', keeperType === 'Claim', and a
 * valid playerId is present.
 *
 * Output: array of { playerId, claims } sorted by claims descending, then
 * playerId ascending. Non-array input returns [].
 */

const GOAL_KEEPER_TYPE = 'Goal Keeper';
const CLAIM_KEEPER_TYPE = 'Claim';

function isObject(value) {
  return value !== null && typeof value === 'object';
}

function hasPlayerId(playerId) {
  if (playerId === undefined || playerId === null) return false;
  if (typeof playerId === 'string' && playerId.trim() === '') return false;
  if (typeof playerId === 'number' && !Number.isFinite(playerId)) return false;
  return true;
}

function comparePlayerId(a, b) {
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
 * Count goalkeeper claims per player.
 * @param {unknown} events
 * @returns {Array<{ playerId: string | number, claims: number }>}
 */
function playerKeeperClaims(events) {
  if (!Array.isArray(events)) {
    return [];
  }

  const counts = new Map();

  for (const event of events) {
    if (!isObject(event)) continue;
    if (event.type !== GOAL_KEEPER_TYPE) continue;
    if (event.keeperType !== CLAIM_KEEPER_TYPE) continue;
    if (!hasPlayerId(event.playerId)) continue;

    counts.set(event.playerId, (counts.get(event.playerId) || 0) + 1);
  }

  return [...counts.entries()]
    .map(([playerId, claims]) => ({ playerId, claims }))
    .sort((a, b) => b.claims - a.claims || comparePlayerId(a.playerId, b.playerId));
}

module.exports = {
  playerKeeperClaims
};
