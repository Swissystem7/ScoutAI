'use strict';

/**
 * Pure counting of goalkeeper punches per player.
 *
 * Input: an array of event objects, e.g.
 *   { player: 'A', type: 'goalkeeper', technique: 'punch' }
 *
 * Output: an array of { player, punches } sorted by punches descending,
 * then player ascending. Non-array input returns [].
 */

function isObject(value) {
  return value !== null && typeof value === 'object';
}

function normalizePlayer(player) {
  if (typeof player === 'string') {
    const normalized = String(player).trim();
    return normalized ? normalized : null;
  }
  if (typeof player === 'number' && Number.isFinite(player)) {
    const normalized = String(player).trim();
    return normalized ? normalized : null;
  }
  return null;
}

function matches(value, target) {
  return typeof value === 'string' && value.toLowerCase() === target;
}

/**
 * Count goalkeeper punches per player.
 * @param {unknown} events
 * @returns {Array<{ player: string, punches: number }>}
 */
function goalkeeperPunches(events) {
  if (!Array.isArray(events)) return [];

  const counts = new Map();

  for (const event of events) {
    if (!isObject(event)) continue;

    const player = normalizePlayer(event.player);
    if (player === null) continue;
    if (!matches(event.type, 'goalkeeper')) continue;
    if (!matches(event.technique, 'punch')) continue;

    counts.set(player, (counts.get(player) || 0) + 1);
  }

  return [...counts.entries()]
    .map(([player, punches]) => ({ player, punches }))
    .sort((a, b) => {
      if (b.punches !== a.punches) return b.punches - a.punches;
      if (a.player < b.player) return -1;
      if (a.player > b.player) return 1;
      return 0;
    });
}

module.exports = {
  goalkeeperPunches
};
