/**
 * Count own goal events per team.
 *
 * Input: an array of event objects of the form { team, type }.
 * Counts events where type is 'Own Goal For' or 'Own Goal Against'
 * and team is a non-empty string.
 *
 * Output: an array of { team, ownGoals } sorted by ownGoals descending,
 * then team ascending. Non-array input returns [].
 */

const OWN_GOAL_TYPES = new Set(['Own Goal For', 'Own Goal Against']);

function isObject(value) {
  return value !== null && typeof value === 'object';
}

function isNonEmptyString(value) {
  return typeof value === 'string' && value.trim().length > 0;
}

/**
 * Count own goals per team from an array of match events.
 * @param {unknown} events
 * @returns {{ team: string, ownGoals: number }[]}
 */
function teamOwnGoalCounts(events) {
  if (!Array.isArray(events)) return [];

  const counts = new Map();
  for (const event of events) {
    if (!isObject(event)) continue;
    if (!OWN_GOAL_TYPES.has(event.type)) continue;
    if (!isNonEmptyString(event.team)) continue;

    counts.set(event.team, (counts.get(event.team) || 0) + 1);
  }

  return [...counts.entries()]
    .map(([team, ownGoals]) => ({ team, ownGoals }))
    .sort((a, b) => b.ownGoals - a.ownGoals || a.team.localeCompare(b.team));
}

module.exports = {
  teamOwnGoalCounts
};
