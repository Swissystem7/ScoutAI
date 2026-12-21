'use strict';

/**
 * Pure aggregation of fouls won per team from match events.
 *
 * Input: an array of event objects `{ team, type }`.
 * Only events with a non-empty string `team` and a type representing "foul-won" (case-insensitive) are counted.
 *
 * Output: array of `{ team, foulsWon }` sorted by `foulsWon` descending,
 * then `team` ascending. Non-array input returns `[]`.
 */

function isObject(value) {
  return value !== null && typeof value === 'object';
}

function nonEmptyTeam(value) {
  if (typeof value !== 'string') return null;
  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : null;
}

function isFoulWon(type) {
  if (typeof type !== 'string') return false;
  const normalized = type.toLowerCase().replace(/[\s-_]+/g, '');
  return normalized === 'foulwon';
}

/**
 * Count fouls won per team from an array of events.
 * @param {unknown} events
 * @returns {Array<{ team: string, foulsWon: number }>}
 */
function teamFoulWonCounts(events) {
  if (!Array.isArray(events)) {
    return [];
  }

  const counts = new Map();

  for (const event of events) {
    if (!isObject(event)) continue;
    const team = nonEmptyTeam(event.team);
    if (team === null) continue;
    if (!isFoulWon(event.type)) continue;

    counts.set(team, (counts.get(team) || 0) + 1);
  }

  const result = [];
  for (const [team, foulsWon] of counts.entries()) {
    result.push({ team, foulsWon });
  }

  result.sort((a, b) => b.foulsWon - a.foulsWon || a.team.localeCompare(b.team));

  return result;
}

module.exports = {
  teamFoulWonCounts
};
