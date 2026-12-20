/**
 * Pure aggregation of clearances per team from match events.
 *
 * Input: an array of event objects, e.g.
 *   { team: 'Blue FC', type: 'Clearance' }
 *
 * A clearance is an event with:
 *   - type === 'Clearance'
 *   - team: non-empty string
 *
 * Output: array of { team, clearances } sorted by clearances descending, then team ascending.
 * Non-array input returns []. Malformed events are ignored without throwing.
 */

function isObject(value) {
  return value !== null && typeof value === 'object';
}

function isClearance(event) {
  return (
    isObject(event) &&
    event.type === 'Clearance' &&
    typeof event.team === 'string' &&
    event.team.trim().length > 0
  );
}

/**
 * Count clearances per team.
 * @param {unknown} events
 * @returns {{ team: string, clearances: number }[]}
 */
function teamClearanceCounts(events) {
  if (!Array.isArray(events)) return [];

  const counts = new Map();
  for (const event of events) {
    if (!isClearance(event)) continue;
    counts.set(event.team, (counts.get(event.team) || 0) + 1);
  }

  return [...counts.entries()]
    .map(([team, clearances]) => ({ team, clearances }))
    .sort((a, b) => b.clearances - a.clearances || a.team.localeCompare(b.team));
}

module.exports = {
  teamClearanceCounts
};
