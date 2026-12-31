'use strict';

/**
 * Pure counterpress event counter per team.
 *
 * Input: an array of event objects of the form { team, counterpress }.
 * Counts events where counterpress === true and team is a non-empty string.
 * Returns [{ team, counterpresses }] sorted by counterpresses descending,
 * then team ascending. Non-array input returns [].
 */

function isObject(value) {
  return value !== null && typeof value === 'object';
}

/**
 * Count counterpress actions per team.
 * @param {unknown} events
 * @returns {{ team: string, counterpresses: number }[]}
 */
function counterpressCounts(events) {
  if (!Array.isArray(events)) return [];

  const counts = new Map();

  for (const event of events) {
    if (!isObject(event)) continue;
    if (event.counterpress !== true) continue;
    if (typeof event.team !== 'string') continue;

    const team = event.team.trim();
    if (!team) continue;

    counts.set(team, (counts.get(team) || 0) + 1);
  }

  return [...counts.entries()]
    .map(([team, counterpresses]) => ({ team, counterpresses }))
    .sort((a, b) => b.counterpresses - a.counterpresses || a.team.localeCompare(b.team));
}

module.exports = {
  counterpressCounts
};
