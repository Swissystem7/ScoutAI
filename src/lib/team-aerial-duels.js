'use strict';

/**
 * Pure computation of per-team aerial duel counts from match event data.
 *
 * Input: an array of event objects of shape { team, type, won }
 *   - type === 'aerial-duel' (case-insensitive) marks an aerial duel event
 *   - won must be a boolean
 *   - team must be a non-empty string
 *
 * Output: an array of { team, won, lost, winRate } objects
 *   - winRate = won / (won + lost), rounded to 3 decimals
 *   - sorted by winRate descending, then team ascending
 *
 * Malformed input handling (never throws):
 *   - non-array events input -> returns []
 *   - non-object events, non-'aerial-duel' events, non-boolean won,
 *     or missing/empty team -> ignored
 */

function isObject(value) {
  return value !== null && typeof value === 'object';
}

function roundTo3(value) {
  return Math.round(value * 1000) / 1000;
}

/**
 * Count aerial duels won and lost for each team.
 * @param {unknown} events
 * @returns {Array<{ team: string, won: number, lost: number, winRate: number }>}
 */
function teamAerialDuels(events) {
  if (!Array.isArray(events)) return [];

  const byTeam = new Map();

  for (const event of events) {
    if (!isObject(event)) continue;
    if (typeof event.team !== 'string' || event.team.trim().length === 0) continue;
    if (typeof event.type !== 'string' || event.type.toLowerCase() !== 'aerial-duel') continue;
    if (typeof event.won !== 'boolean') continue;

    let entry = byTeam.get(event.team);
    if (!entry) {
      entry = { team: event.team, won: 0, lost: 0 };
      byTeam.set(event.team, entry);
    }
    if (event.won) entry.won += 1;
    else entry.lost += 1;
  }

  const results = [];
  for (const entry of byTeam.values()) {
    results.push({
      team: entry.team,
      won: entry.won,
      lost: entry.lost,
      winRate: roundTo3(entry.won / (entry.won + entry.lost))
    });
  }

  results.sort((a, b) => b.winRate - a.winRate || a.team.localeCompare(b.team));

  return results;
}

module.exports = {
  teamAerialDuels
};
