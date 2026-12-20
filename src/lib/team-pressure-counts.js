/**
 * Pure aggregation of team pressure counts.
 *
 * Input: an array of event objects:
 *   { team, type }
 *
 * Rules:
 *   - A pressure event is an event with type === 'Pressure'
 *     and a non-empty team name/identifier (not undefined, null, or empty string).
 *   - Output is [{ team, pressures }] sorted by
 *     pressures descending, then team ascending.
 *   - Non-array input returns [].
 */

function isObject(value) {
  return value !== null && typeof value === 'object';
}

function hasTeam(value) {
  return value !== undefined && value !== null && value !== '';
}

function compareTeams(a, b) {
  if (typeof a === 'number' && typeof b === 'number') {
    return a - b;
  }
  const sa = String(a);
  const sb = String(b);
  if (sa < sb) return -1;
  if (sa > sb) return 1;
  return 0;
}

/**
 * Count pressure events per team.
 * @param {unknown} events
 * @returns {Array<{ team: string | number, pressures: number }>}
 */
function teamPressureCounts(events) {
  if (!Array.isArray(events)) {
    return [];
  }

  const byTeam = new Map();

  for (const event of events) {
    if (!isObject(event)) continue;
    if (event.type !== 'Pressure') continue;
    if (!hasTeam(event.team)) continue;

    let entry = byTeam.get(event.team);
    if (!entry) {
      entry = { team: event.team, pressures: 0 };
      byTeam.set(event.team, entry);
    }

    entry.pressures += 1;
  }

  return [...byTeam.values()].sort((a, b) => {
    if (b.pressures !== a.pressures) {
      return b.pressures - a.pressures;
    }
    return compareTeams(a.team, b.team);
  });
}

module.exports = {
  teamPressureCounts
};
