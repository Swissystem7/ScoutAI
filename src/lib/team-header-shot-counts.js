'use strict';

/**
 * Count headed shots ("header-shot" events) per team.
 *
 * Invalid events are ignored: an event must be an object with a
 * non-empty string `team` and a string `type`.
 *
 * @param {unknown} events
 * @returns {{ team: string, headerShots: number }[]}
 *   Sorted by headerShots descending, then team ascending.
 */

function isValidEvent(event) {
  return (
    event !== null &&
    typeof event === 'object' &&
    typeof event.team === 'string' &&
    event.team.trim() !== '' &&
    typeof event.type === 'string'
  );
}

function teamHeaderShotCounts(events) {
  if (!Array.isArray(events)) return [];
  const counts = new Map();
  for (const event of events) {
    if (!isValidEvent(event)) continue;
    if (event.type.toLowerCase() !== 'header-shot') continue;
    counts.set(event.team, (counts.get(event.team) || 0) + 1);
  }
  return [...counts.entries()]
    .map(([team, headerShots]) => ({ team, headerShots }))
    .sort((a, b) => b.headerShots - a.headerShots || a.team.localeCompare(b.team));
}

module.exports = {
  teamHeaderShotCounts
};
