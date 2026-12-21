'use strict';

/**
 * Pure counting of goalkeeper saves per team.
 *
 * Input: an array of event objects, e.g.
 *   { team: 'Arsenal', type: 'save' }
 *
 * Rules:
 *   - Non-array input returns [].
 *   - Only object events with a non-empty string team and a string type are considered.
 *   - An event counts when its type is 'save' (case-insensitive).
 *   - Output: [{ team, saves }] sorted by saves descending, then team ascending.
 */

function isObject(value) {
  return value !== null && typeof value === 'object';
}

/**
 * Count goalkeeper saves per team.
 * @param {unknown} events
 * @returns {{ team: string, saves: number }[]}
 */
function teamGoalkeeperSaves(events) {
  if (!Array.isArray(events)) return [];

  const counts = new Map();

  for (const event of events) {
    if (!isObject(event)) continue;
    if (typeof event.team !== 'string' || event.team.trim() === '') continue;
    if (typeof event.type !== 'string' || event.type.toLowerCase() !== 'save') continue;

    counts.set(event.team, (counts.get(event.team) || 0) + 1);
  }

  return [...counts.entries()]
    .map(([team, saves]) => ({ team, saves }))
    .sort((a, b) => b.saves - a.saves || a.team.localeCompare(b.team));
}

module.exports = {
  teamGoalkeeperSaves
};
