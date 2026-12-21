/**
 * Pure aggregation of key passes per team.
 *
 * Input: an array of event objects, e.g.
 *   { team: 'Blue FC', type: 'Pass', keyPass: true }
 *
 * Rules:
 *   - Events whose type is "pass" (case-insensitive) and whose keyPass is true.
 *   - team must be a non-empty string; missing/invalid team or event is ignored.
 *   - Output is [{ team, keyPasses }] sorted by keyPasses descending, then team ascending.
 *   - Non-array input returns [].
 *   - Pure, deterministic, no randomness or network.
 */

'use strict';

function isObject(value) {
  return value !== null && typeof value === 'object';
}

function isValidTeam(team) {
  return typeof team === 'string' && team.trim().length > 0;
}

function teamKeyPasses(events) {
  if (!Array.isArray(events)) {
    return [];
  }

  const counts = new Map();

  for (const event of events) {
    if (!isObject(event)) continue;
    if (typeof event.type !== 'string' || event.type.toLowerCase() !== 'pass') continue;
    if (event.keyPass !== true) continue;
    if (!isValidTeam(event.team)) continue;

    const team = event.team;
    counts.set(team, (counts.get(team) || 0) + 1);
  }

  return [...counts.entries()]
    .map(([team, keyPasses]) => ({ team, keyPasses }))
    .sort((a, b) => {
      if (b.keyPasses !== a.keyPasses) {
        return b.keyPasses - a.keyPasses;
      }
      return a.team.localeCompare(b.team);
    });
}

module.exports = {
  teamKeyPasses
};
