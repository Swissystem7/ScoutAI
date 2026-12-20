/**
 * Pure aggregation of duels per team from match events.
 *
 * Input: an array of event objects, e.g.
 *   { team: 'Blue FC', type: 'Duel' }
 *
 * A duel event is an event with:
 *   - type === 'Duel'
 *   - team: non-empty string
 *
 * Output: array of { team, duels } sorted by duels descending, then team ascending.
 * Non-array input returns []. Malformed events are ignored without throwing.
 */

function isObject(value) {
  return value !== null && typeof value === 'object';
}

function isDuel(event) {
  return (
    isObject(event) &&
    event.type === 'Duel' &&
    typeof event.team === 'string' &&
    event.team.trim().length > 0
  );
}

/**
 * Count duels per team.
 * @param {unknown} events
 * @returns {{ team: string, duels: number }[]}
 */
function teamDuelCounts(events) {
  if (!Array.isArray(events)) return [];

  const counts = new Map();
  for (const event of events) {
    if (!isDuel(event)) continue;
    counts.set(event.team, (counts.get(event.team) || 0) + 1);
  }

  return [...counts.entries()]
    .map(([team, duels]) => ({ team, duels }))
    .sort((a, b) => b.duels - a.duels || a.team.localeCompare(b.team));
}

module.exports = {
  teamDuelCounts
};
