/**
 * Pure aggregation of goals scored per team from match events.
 *
 * Input: an array of event objects, e.g.
 *   { team: 'Blue FC', type: 'Shot', outcome: 'Goal' }
 *
 * A goal is an event with:
 *   - type === 'Shot'
 *   - outcome === 'Goal'
 *   - team: non-empty string
 *
 * Output: array of { team, goals } sorted by goals descending, then team ascending.
 * Non-array input returns []. Malformed events are ignored without throwing.
 */

function isObject(value) {
  return value !== null && typeof value === 'object';
}

function isTeamGoal(event) {
  return (
    isObject(event) &&
    event.type === 'Shot' &&
    event.outcome === 'Goal' &&
    typeof event.team === 'string' &&
    event.team.trim().length > 0
  );
}

/**
 * Count goals scored per team.
 * @param {unknown} events
 * @returns {{ team: string, goals: number }[]}
 */
function teamGoalCounts(events) {
  if (!Array.isArray(events)) return [];

  const counts = new Map();
  for (const event of events) {
    if (!isTeamGoal(event)) continue;
    counts.set(event.team, (counts.get(event.team) || 0) + 1);
  }

  return [...counts.entries()]
    .map(([team, goals]) => ({ team, goals }))
    .sort((a, b) => b.goals - a.goals || a.team.localeCompare(b.team));
}

module.exports = {
  teamGoalCounts
};
