/**
 * Pure aggregation counting how many times each team was dispossessed.
 *
 * Input: an array of event objects `{ team, type }`.
 *   - Only events with `type === 'Dispossessed'` and a non-empty team are counted.
 *   - Non-array input returns `[]`.
 *   - Malformed entries (non-objects, missing/empty team, other types) are ignored.
 *
 * Output: `[{ team, dispossessed }]` sorted by `dispossessed` descending,
 * then `team` ascending.
 */

function isObject(value) {
  return value !== null && typeof value === 'object';
}

function getTeamName(event) {
  const team = event.team;
  if (typeof team === 'string') {
    const trimmed = team.trim();
    return trimmed.length > 0 ? trimmed : null;
  }
  if (isObject(team) && typeof team.name === 'string') {
    const trimmed = team.name.trim();
    return trimmed.length > 0 ? trimmed : null;
  }
  return null;
}

/**
 * Count how many times each team was dispossessed.
 * @param {unknown} events
 * @returns {Array<{ team: string, dispossessed: number }>}
 */
function teamDispossessedCounts(events) {
  if (!Array.isArray(events)) {
    return [];
  }

  const counts = new Map();

  for (const event of events) {
    if (!isObject(event)) {
      continue;
    }
    const type = event.type;
    const isDisp = type === 'Dispossessed' || (isObject(type) && type.name === 'Dispossessed');
    if (!isDisp) {
      continue;
    }
    const team = getTeamName(event);
    if (team === null) {
      continue;
    }
    counts.set(team, (counts.get(team) || 0) + 1);
  }

  const result = [];
  for (const [team, dispossessed] of counts.entries()) {
    result.push({ team, dispossessed });
  }

  result.sort((a, b) => {
    if (b.dispossessed !== a.dispossessed) {
      return b.dispossessed - a.dispossessed;
    }
    return a.team.localeCompare(b.team);
  });

  return result;
}

module.exports = {
  teamDispossessedCounts
};
