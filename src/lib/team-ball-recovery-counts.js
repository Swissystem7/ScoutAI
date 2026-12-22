/**
 * Pure aggregation of ball recoveries per team from match events.
 *
 * Input: an array of event objects, e.g.
 *   { team: 'Blue FC', type: 'Ball Recovery' }
 *
 * A ball recovery is an event with:
 *   - type === 'Ball Recovery'
 *   - team: non-empty string (or object with name, or handled robustly)
 *
 * Output: array of { team, recoveries } sorted by recoveries descending, then team ascending.
 * Non-array input returns []. Malformed events are ignored without throwing.
 */

function isObject(value) {
  return value !== null && typeof value === 'object';
}

function resolveTeamName(team) {
  if (typeof team === 'string') {
    return team.trim();
  }
  if (isObject(team) && typeof team.name === 'string') {
    return team.name.trim();
  }
  return '';
}

function isBallRecovery(event) {
  if (!isObject(event) || event.type !== 'Ball Recovery') {
    return false;
  }
  const teamName = resolveTeamName(event.team);
  return teamName.length > 0;
}

/**
 * Count ball recoveries per team.
 * @param {unknown} events
 * @returns {{ team: string, recoveries: number }[]}
 */
function teamBallRecoveryCounts(events) {
  if (!Array.isArray(events)) return [];

  const counts = new Map();
  for (const event of events) {
    if (!isBallRecovery(event)) continue;
    const team = resolveTeamName(event.team);
    counts.set(team, (counts.get(team) || 0) + 1);
  }

  return [...counts.entries()]
    .map(([team, recoveries]) => ({ team, recoveries }))
    .sort((a, b) => b.recoveries - a.recoveries || a.team.localeCompare(b.team));
}

module.exports = {
  teamBallRecoveryCounts
};
