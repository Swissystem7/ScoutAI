'use strict';

/**
 * Pure counter-attack possession counter per team.
 *
 * Input: an array of event objects of the form { team, possession, playPattern }.
 * A counter-attack is a possession that has at least one event whose
 * playPattern is "counter" (case-insensitive). Each possession is counted
 * once per team. Team may be a non-empty string or a finite number and is
 * normalised with String(team).trim(). Records that are null, not objects,
 * have an empty team after trim, or have a non-finite possession are ignored.
 * Returns [{ team, counterAttacks }] sorted by counterAttacks descending,
 * then team ascending. Non-array input returns [].
 */

function isObject(value) {
  return value !== null && typeof value === 'object';
}

function normalisedTeam(value) {
  if (typeof value === 'string') {
    const team = value.trim();
    return team ? team : null;
  }
  if (typeof value === 'number' && Number.isFinite(value)) {
    return String(value).trim();
  }
  return null;
}

function isCounterAttack(event) {
  return typeof event.playPattern === 'string' && event.playPattern.trim().toLowerCase() === 'counter';
}

/**
 * Count counter-attack possessions per team.
 * @param {unknown} events
 * @returns {{ team: string, counterAttacks: number }[]}
 */
function teamCounterAttacks(events) {
  if (!Array.isArray(events)) return [];

  const possessionsByTeam = new Map();

  for (const event of events) {
    if (!isObject(event)) continue;

    const team = normalisedTeam(event.team);
    if (!team) continue;

    if (typeof event.possession !== 'number' || !Number.isFinite(event.possession)) continue;
    if (!isCounterAttack(event)) continue;

    if (!possessionsByTeam.has(team)) possessionsByTeam.set(team, new Set());
    possessionsByTeam.get(team).add(event.possession);
  }

  return [...possessionsByTeam.entries()]
    .map(([team, possessions]) => ({ team, counterAttacks: possessions.size }))
    .sort((a, b) => b.counterAttacks - a.counterAttacks || a.team.localeCompare(b.team));
}

module.exports = {
  teamCounterAttacks
};
