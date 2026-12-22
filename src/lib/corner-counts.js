/**
 * Pure aggregation of corners taken per team from match events.
 *
 * Input: an array of event objects, e.g.
 *   { team: 'Blue FC', type: 'Pass', passType: 'Corner' }
 *
 * A corner is an event with:
 *   - type === 'Pass'
 *   - passType === 'Corner'
 *   - team: non-empty string
 *
 * Output: array of { team, corners } sorted by corners descending, then team ascending.
 * Non-array input returns []. Malformed events are ignored without throwing.
 */

function isObject(value) {
  return value !== null && typeof value === 'object';
}

function isCorner(event) {
  return (
    isObject(event) &&
    event.type === 'Pass' &&
    event.passType === 'Corner' &&
    typeof event.team === 'string' &&
    event.team.trim().length > 0
  );
}

/**
 * Count corners taken per team.
 * @param {unknown} events
 * @returns {{ team: string, corners: number }[]}
 */
function cornerCounts(events) {
  if (!Array.isArray(events)) return [];

  const counts = new Map();
  for (const event of events) {
    if (!isCorner(event)) continue;
    counts.set(event.team, (counts.get(event.team) || 0) + 1);
  }

  return [...counts.entries()]
    .map(([team, corners]) => ({ team, corners }))
    .sort((a, b) => b.corners - a.corners || a.team.localeCompare(b.team));
}

module.exports = {
  cornerCounts
};
