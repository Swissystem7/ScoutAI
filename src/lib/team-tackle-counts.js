/**
 * Pure aggregation of tackles taken per team from match events.
 *
 * Input: an array of event objects, e.g.
 *   { team: 'Blue FC', type: 'Tackle' }
 *
 * A tackle is an event with:
 *   - type === 'Tackle'
 *   - team: non-empty string
 *
 * Output: array of { team, tackles } sorted by tackles descending, then team ascending.
 * Non-array input returns []. Malformed events are ignored without throwing.
 */

function isObject(value) {
  return value !== null && typeof value === 'object';
}

function isTackle(event) {
  return (
    isObject(event) &&
    event.type === 'Tackle' &&
    typeof event.team === 'string' &&
    event.team.trim().length > 0
  );
}

/**
 * Count tackles per team.
 * @param {unknown} events
 * @returns {{ team: string, tackles: number }[]}
 */
function teamTackleCounts(events) {
  if (!Array.isArray(events)) return [];

  const counts = new Map();
  for (const event of events) {
    if (!isTackle(event)) continue;
    counts.set(event.team, (counts.get(event.team) || 0) + 1);
  }

  return [...counts.entries()]
    .map(([team, tackles]) => ({ team, tackles }))
    .sort((a, b) => b.tackles - a.tackles || a.team.localeCompare(b.team));
}

module.exports = {
  teamTackleCounts
};
