'use strict';

/**
 * Pure computation of team tackle success rate from match events.
 *
 * Input: an array of event objects:
 *   { team, type, won }
 *
 * Rules:
 *   - Non-array input returns [].
 *   - Only events with a non-empty string team, string type equal to 'tackle' (case-insensitive),
 *     and boolean won are counted.
 *   - Returns [{ team, attempted, won, successRate }] per team, with successRate rounded
 *     to 3 decimals, sorted by successRate descending, then team ascending.
 *   - Pure, deterministic, inputs not mutated.
 */

function isObject(value) {
  return value !== null && typeof value === 'object';
}

function validTeam(value) {
  return typeof value === 'string' && value.trim().length > 0;
}

function validTackleEvent(event) {
  if (!isObject(event)) return false;
  if (!validTeam(event.team)) return false;
  if (typeof event.type !== 'string' || event.type.toLowerCase() !== 'tackle') return false;
  if (typeof event.won !== 'boolean') return false;
  return true;
}

function round3(value) {
  return Math.round(value * 1000) / 1000;
}

/**
 * Compute tackle success rate per team.
 * @param {unknown} events
 * @returns {Array<{ team: string, attempted: number, won: number, successRate: number }>}
 */
function teamTackleSuccess(events) {
  if (!Array.isArray(events)) return [];

  const byTeam = new Map();

  for (const event of events) {
    if (!validTackleEvent(event)) continue;

    const team = event.team;
    let entry = byTeam.get(team);
    if (!entry) {
      entry = { team, attempted: 0, won: 0 };
      byTeam.set(team, entry);
    }

    entry.attempted += 1;
    if (event.won) {
      entry.won += 1;
    }
  }

  return [...byTeam.values()]
    .map((entry) => ({
      team: entry.team,
      attempted: entry.attempted,
      won: entry.won,
      successRate: round3(entry.won / entry.attempted)
    }))
    .sort((a, b) => {
      if (b.successRate !== a.successRate) {
        return b.successRate - a.successRate;
      }
      return a.team.localeCompare(b.team);
    });
}

module.exports = {
  teamTackleSuccess
};
