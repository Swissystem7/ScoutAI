/**
 * Pure aggregation of fouls committed and won per team from match events.
 *
 * Input: an array of event objects, e.g.
 *   { team: 'Team A', type: 'Foul Committed' }
 *   or { team: { name: 'Team A' }, type: { name: 'Foul Won' } }
 *
 * Rules:
 *   - Only consider non-empty team with type === 'Foul Committed' or type === 'Foul Won'.
 *   - Return [{ team, committed, won, net }] where net = won - committed.
 *   - Sorted by team ascending (lexicographic).
 *   - Non-array input returns [].
 *   - Pure, deterministic, input is not mutated.
 */

function isObject(value) {
  return value !== null && typeof value === 'object';
}

function getTeamName(event) {
  if (!isObject(event)) return null;
  const team = event.team;
  if (typeof team === 'string' && team.trim()) {
    return team.trim();
  }
  if (isObject(team) && typeof team.name === 'string' && team.name.trim()) {
    return team.name.trim();
  }
  return null;
}

function getTypeName(event) {
  if (!isObject(event)) return null;
  const type = event.type;
  if (typeof type === 'string' && type.trim()) {
    return type.trim();
  }
  if (isObject(type) && typeof type.name === 'string' && type.name.trim()) {
    return type.name.trim();
  }
  return null;
}

/**
 * Count fouls committed and won per team.
 * @param {unknown} events
 * @returns {Array<{ team: string, committed: number, won: number, net: number }>}
 */
function teamFoulCounts(events) {
  if (!Array.isArray(events)) {
    return [];
  }

  const map = new Map();

  for (const event of events) {
    if (!isObject(event)) continue;

    const team = getTeamName(event);
    if (!team) continue;

    const type = getTypeName(event);
    if (type !== 'Foul Committed' && type !== 'Foul Won') continue;

    let entry = map.get(team);
    if (!entry) {
      entry = { team, committed: 0, won: 0, net: 0 };
      map.set(team, entry);
    }

    if (type === 'Foul Committed') {
      entry.committed += 1;
    } else if (type === 'Foul Won') {
      entry.won += 1;
    }
  }

  const result = [];
  for (const entry of map.values()) {
    entry.net = entry.won - entry.committed;
    result.push({
      team: entry.team,
      committed: entry.committed,
      won: entry.won,
      net: entry.net
    });
  }

  result.sort((a, b) => a.team.localeCompare(b.team));

  return result;
}

module.exports = {
  teamFoulCounts
};
