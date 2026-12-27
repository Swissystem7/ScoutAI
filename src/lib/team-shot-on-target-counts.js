'use strict';

/**
 * Pure counting of shots on target per team from match events.
 *
 * Input: an array of event objects, e.g.
 *   { team: 'Blue FC', type: 'shot-on-target' }
 *
 * A shot on target is an event with:
 *   - type: the string 'shot-on-target', matched case-insensitively
 *   - team: non-empty string
 *
 * Output: array of { team, shotOnTargets } sorted by shotOnTargets descending,
 * then team ascending. Non-array input returns []. Malformed events are
 * ignored without throwing, and the input is never mutated.
 */

function isObject(value) {
  return value !== null && typeof value === 'object';
}

function isShotOnTarget(event) {
  return (
    isObject(event) &&
    typeof event.team === 'string' &&
    event.team.trim().length > 0 &&
    typeof event.type === 'string' &&
    event.type.toLowerCase() === 'shot-on-target'
  );
}

/**
 * Count shots on target per team.
 * @param {unknown} events
 * @returns {{ team: string, shotOnTargets: number }[]}
 */
function teamShotOnTargetCounts(events) {
  if (!Array.isArray(events)) return [];

  const counts = new Map();
  for (const event of events) {
    if (!isShotOnTarget(event)) continue;
    counts.set(event.team, (counts.get(event.team) || 0) + 1);
  }

  return [...counts.entries()]
    .map(([team, shotOnTargets]) => ({ team, shotOnTargets }))
    .sort((a, b) => b.shotOnTargets - a.shotOnTargets || a.team.localeCompare(b.team));
}

module.exports = {
  teamShotOnTargetCounts
};
