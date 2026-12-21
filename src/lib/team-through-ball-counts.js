'use strict';

/**
 * Pure counting of through balls per team from match events.
 *
 * Input: an array of event objects, e.g.
 *   { team: 'Blue FC', type: 'through-ball' }
 *
 * Rules:
 *   - Events with non-empty string team and string type are considered.
 *   - Count events whose type is "through-ball" (case-insensitive) per team.
 *   - Return [{ team, throughBalls }] sorted by throughBalls descending, then team ascending.
 *   - Non-array input returns [].
 *   - Pure, deterministic, no randomness or network.
 */

function isObject(value) {
  return value !== null && typeof value === 'object';
}

function isValidTeam(value) {
  return typeof value === 'string' && value !== '';
}

function isValidType(value) {
  return typeof value === 'string' && value.toLowerCase() === 'through-ball';
}

/**
 * Count through balls per team.
 * @param {unknown} events
 * @returns {Array<{ team: string, throughBalls: number }>}
 */
function teamThroughBallCounts(events) {
  if (!Array.isArray(events)) {
    return [];
  }

  const counts = new Map();

  for (const event of events) {
    if (!isObject(event)) continue;
    if (!isValidTeam(event.team)) continue;
    if (!isValidType(event.type)) continue;

    const team = event.team;
    counts.set(team, (counts.get(team) || 0) + 1);
  }

  const result = [];
  for (const [team, throughBalls] of counts.entries()) {
    result.push({ team, throughBalls });
  }

  result.sort((a, b) => {
    if (b.throughBalls !== a.throughBalls) {
      return b.throughBalls - a.throughBalls;
    }
    return a.team.localeCompare(b.team);
  });

  return result;
}

module.exports = {
  teamThroughBallCounts
};
