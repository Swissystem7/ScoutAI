/**
 * Pure computation of dribble success rate per team.
 *
 * Input: an array of event objects:
 *   { team, type, completed }
 *
 * Rules:
 *   - Non-array input returns [].
 *   - Only events with type === 'dribble' (case-insensitive), a non-empty string team,
 *     and a boolean completed are counted.
 *   - Returns [{ team, attempted, completed, successRate }] with successRate rounded
 *     to 3 decimals, sorted by successRate descending, then team ascending.
 *   - Pure, deterministic, no randomness or network; inputs are never mutated.
 */

function isObject(value) {
  return value !== null && typeof value === 'object';
}

function nonEmptyTeam(value) {
  if (typeof value !== 'string') return null;
  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : null;
}

function round3(value) {
  return Math.round(value * 1000) / 1000;
}

function teamDribbleSuccess(events) {
  if (!Array.isArray(events)) {
    return [];
  }

  const byTeam = new Map();

  for (const event of events) {
    if (!isObject(event)) continue;
    if (typeof event.type !== 'string' || event.type.toLowerCase() !== 'dribble') continue;
    const team = nonEmptyTeam(event.team);
    if (team === null) continue;
    if (typeof event.completed !== 'boolean') continue;

    let entry = byTeam.get(team);
    if (!entry) {
      entry = { team, attempted: 0, completed: 0 };
      byTeam.set(team, entry);
    }

    entry.attempted += 1;
    if (event.completed) {
      entry.completed += 1;
    }
  }

  return [...byTeam.values()]
    .map((entry) => ({
      team: entry.team,
      attempted: entry.attempted,
      completed: entry.completed,
      successRate: entry.attempted === 0 ? 0 : round3(entry.completed / entry.attempted)
    }))
    .sort((a, b) => b.successRate - a.successRate || a.team.localeCompare(b.team));
}

module.exports = {
  teamDribbleSuccess
};
