/**
 * Pure counting of goal kicks per team from match event objects.
 *
 * Input: an array of event objects, e.g.
 *   { team: 'Blue FC', type: 'Pass', passType: 'Goal Kick' }
 *
 * A goal kick is an event with:
 *   - type === 'Pass'
 *   - passType === 'Goal Kick'
 *   - a non-empty string team
 *
 * Output:
 *   Array of { team, goalKicks } sorted by goalKicks descending, then team ascending.
 *   Non-array input returns [].
 */

function isObject(value) {
  return value !== null && typeof value === 'object';
}

function isNonEmptyTeam(team) {
  return typeof team === 'string' && team.trim().length > 0;
}

/**
 * Count goal kicks per team.
 * @param {unknown} events
 * @returns {{ team: string, goalKicks: number }[]}
 */
function goalKickCounts(events) {
  if (!Array.isArray(events)) return [];

  const counts = new Map();

  for (const event of events) {
    if (!isObject(event)) continue;
    if (event.type !== 'Pass' || event.passType !== 'Goal Kick') continue;
    if (!isNonEmptyTeam(event.team)) continue;

    counts.set(event.team, (counts.get(event.team) || 0) + 1);
  }

  return [...counts.entries()]
    .map(([team, goalKicks]) => ({ team, goalKicks }))
    .sort((a, b) => b.goalKicks - a.goalKicks || a.team.localeCompare(b.team));
}

module.exports = {
  goalKickCounts
};
