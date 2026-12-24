/**
 * Pure aggregation of shots and goals per match period for each team.
 *
 * Input: an array of event objects, e.g.
 *   { team: 'Team A', type: 'Shot', period: 1, outcome: 'Goal' }
 *
 * Rules:
 *   - Consider only type === 'Shot' with a non-empty team and a positive integer period.
 *   - Return [{ team, period, shots, goals }] where goals counts outcome === 'Goal'.
 *   - Sorted by team ascending, then period ascending.
 *   - Non-array input returns [].
 *   - Malformed events or invalid periods/teams are ignored without throwing.
 *   - Pure, deterministic, no randomness or network.
 */

function isObject(value) {
  return value !== null && typeof value === 'object';
}

function getTeamName(team) {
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

function isShotType(type) {
  if (type === 'Shot') return true;
  if (isObject(type) && type.name === 'Shot') return true;
  return false;
}

function isPositiveInteger(value) {
  return typeof value === 'number' && Number.isInteger(value) && value > 0;
}

function isGoal(outcome) {
  if (outcome === 'Goal') return true;
  if (isObject(outcome) && outcome.name === 'Goal') return true;
  return false;
}

/**
 * Count shots and goals per match period for each team.
 * @param {unknown} events
 * @returns {Array<{ team: string, period: number, shots: number, goals: number }>}
 */
function shotPeriodCounts(events) {
  if (!Array.isArray(events)) {
    return [];
  }

  const counts = new Map();

  for (const event of events) {
    if (!isObject(event)) continue;
    if (!isShotType(event.type)) continue;
    const team = getTeamName(event.team);
    if (team === null) continue;
    if (!isPositiveInteger(event.period)) continue;

    const key = `${team}__${event.period}`;
    let entry = counts.get(key);
    if (!entry) {
      entry = { team, period: event.period, shots: 0, goals: 0 };
      counts.set(key, entry);
    }

    entry.shots += 1;
    if (isGoal(event.outcome)) {
      entry.goals += 1;
    }
  }

  const result = [...counts.values()];
  result.sort((a, b) => a.team.localeCompare(b.team) || a.period - b.period);

  return result;
}

module.exports = {
  shotPeriodCounts
};
