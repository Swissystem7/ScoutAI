'use strict';

/**
 * Count passes into the penalty box per team.
 *
 * A pass ends in the box when endX >= 102 and 18 <= endY <= 62
 * (StatsBomb pitch coordinates, 120 x 80).
 */

function isObject(value) {
  return value !== null && typeof value === 'object';
}

function teamKey(team) {
  if (typeof team === 'string') {
    const trimmed = team.trim();
    return trimmed ? trimmed : null;
  }
  if (typeof team === 'number' && Number.isFinite(team)) {
    return String(team).trim();
  }
  return null;
}

function isFiniteNumber(value) {
  return typeof value === 'number' && Number.isFinite(value);
}

function teamPassesIntoBox(events) {
  if (!Array.isArray(events)) return [];
  const counts = new Map();
  for (const event of events) {
    if (!isObject(event)) continue;
    const team = teamKey(event.team);
    if (team === null || team === '') continue;
    if (typeof event.type !== 'string' || event.type.toLowerCase() !== 'pass') continue;
    if (!isFiniteNumber(event.endX) || !isFiniteNumber(event.endY)) continue;
    if (event.endX < 102 || event.endY < 18 || event.endY > 62) continue;
    counts.set(team, (counts.get(team) || 0) + 1);
  }
  return [...counts.entries()]
    .map(([team, passesIntoBox]) => ({ team, passesIntoBox }))
    .sort((a, b) => {
      if (b.passesIntoBox !== a.passesIntoBox) return b.passesIntoBox - a.passesIntoBox;
      if (a.team < b.team) return -1;
      if (a.team > b.team) return 1;
      return 0;
    });
}

module.exports = {
  teamPassesIntoBox
};
