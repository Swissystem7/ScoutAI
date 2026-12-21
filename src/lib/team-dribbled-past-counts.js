'use strict';

/**
 * Pure aggregation of times dribbled past per team from match events.
 *
 * Input: an array of event objects, e.g.
 *   { team: 'Blue FC', type: 'Dribbled Past' }
 *
 * A dribbled past event is an event with:
 *   - team: non-empty string
 *   - type: string equal to "dribbled-past" (case-insensitive, handles hyphens/spaces or exact matching)
 *
 * Output: array of { team, dribbledPast } sorted by dribbledPast descending, then team ascending.
 * Non-array input returns []. Malformed events are ignored without throwing.
 */

function isObject(value) {
  return value !== null && typeof value === 'object';
}

function isTeamDribbledPast(event) {
  if (!isObject(event)) return false;
  if (typeof event.team !== 'string' || event.team.trim() === '') return false;
  if (typeof event.type !== 'string') return false;

  const typeLower = event.type.toLowerCase().replace(/[\s_-]+/g, '');
  // Supports "dribbled-past", "dribbled past", "dribbledpast" case-insensitively
  return typeLower === 'dribbledpast';
}

/**
 * Count times dribbled past per team.
 * @param {unknown} events
 * @returns {{ team: string, dribbledPast: number }[]}
 */
function teamDribbledPastCounts(events) {
  if (!Array.isArray(events)) return [];

  const counts = new Map();
  for (const event of events) {
    if (!isTeamDribbledPast(event)) continue;
    counts.set(event.team, (counts.get(event.team) || 0) + 1);
  }

  return [...counts.entries()]
    .map(([team, dribbledPast]) => ({ team, dribbledPast }))
    .sort((a, b) => b.dribbledPast - a.dribbledPast || a.team.localeCompare(b.team));
}

module.exports = {
  teamDribbledPastCounts
};
