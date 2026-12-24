'use strict';

/**
 * Pure per-team nutmeg counting over simplified match events.
 *
 * Input: an array of event objects, e.g.
 *   { team: 'Blue FC', type: 'dribble', nutmeg: true }
 *
 * Rules:
 *   - Non-array input returns [].
 *   - Only object events with a non-empty string team, a string type
 *     equal to 'dribble' (case-insensitive), and nutmeg === true are counted.
 *   - Output: [{ team, nutmegs }] sorted by nutmegs descending,
 *     then team ascending.
 */

function isObject(value) {
  return value !== null && typeof value === 'object';
}

function isNutmeg(event) {
  return (
    isObject(event) &&
    typeof event.team === 'string' &&
    event.team.trim().length > 0 &&
    typeof event.type === 'string' &&
    event.type.toLowerCase() === 'dribble' &&
    event.nutmeg === true
  );
}

/**
 * Count nutmegs per team.
 * @param {unknown} events
 * @returns {{ team: string, nutmegs: number }[]}
 */
function teamNutmegCounts(events) {
  if (!Array.isArray(events)) return [];

  const counts = new Map();
  for (const event of events) {
    if (!isNutmeg(event)) continue;
    counts.set(event.team, (counts.get(event.team) || 0) + 1);
  }

  return [...counts.entries()]
    .map(([team, nutmegs]) => ({ team, nutmegs }))
    .sort((a, b) => b.nutmegs - a.nutmegs || a.team.localeCompare(b.team));
}

module.exports = {
  teamNutmegCounts
};
