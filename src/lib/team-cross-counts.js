/**
 * Pure counting of cross events per team.
 *
 * Input: an array of event objects, e.g.
 *   { team: 'Blue FC', type: 'Pass', cross: true }
 *
 * A cross is an event with:
 *   - type === 'Pass'
 *   - cross === true
 *   - a non-empty string team
 *
 * Output: array of { team, crosses } sorted by crosses descending, then team ascending.
 * Non-array input returns [].
 */

function isObject(value) {
  return value !== null && typeof value === 'object';
}

function validTeam(value) {
  return typeof value === 'string' && value.trim().length > 0;
}

/**
 * Count crosses per team from an array of event objects.
 * @param {unknown} events
 * @returns {{ team: string, crosses: number }[]}
 */
function teamCrossCounts(events) {
  if (!Array.isArray(events)) return [];

  const counts = new Map();

  for (const event of events) {
    if (!isObject(event)) continue;
    if (event.type !== 'Pass' || event.cross !== true) continue;
    if (!validTeam(event.team)) continue;

    counts.set(event.team, (counts.get(event.team) || 0) + 1);
  }

  return [...counts.entries()]
    .map(([team, crosses]) => ({ team, crosses }))
    .sort((a, b) => b.crosses - a.crosses || a.team.localeCompare(b.team));
}

module.exports = {
  teamCrossCounts
};
