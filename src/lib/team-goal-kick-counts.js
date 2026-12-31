/**
 * Pure counting of goal kicks per team from match events.
 *
 * Input: an array of event objects, e.g.
 *   { team: 'Blue FC', type: 'Goal Kick' }
 *
 * A goal kick is an event with:
 *   - type === 'Goal Kick'
 *   - team: non-empty string
 *
 * Output: array of { team, goalKicks } sorted by goalKicks descending, then team ascending.
 * Non-array input returns [].
 */

function isObject(value) {
  return value !== null && typeof value === 'object';
}

function isNonEmptyTeam(value) {
  return typeof value === 'string' && value.trim().length > 0;
}

/**
 * Count goal kicks per team from an array of event objects.
 * @param {unknown} events
 * @returns {{ team: string, goalKicks: number }[]}
 */
function teamGoalKickCounts(events) {
  if (!Array.isArray(events)) return [];

  const counts = new Map();

  for (const event of events) {
    if (!isObject(event)) continue;
    if (event.type !== 'Goal Kick') continue;
    if (!isNonEmptyTeam(event.team)) continue;

    counts.set(event.team, (counts.get(event.team) || 0) + 1);
  }

  return [...counts.entries()]
    .map(([team, goalKicks]) => ({ team, goalKicks }))
    .sort((a, b) => b.goalKicks - a.goalKicks || a.team.localeCompare(b.team));
}

module.exports = {
  teamGoalKickCounts
};
