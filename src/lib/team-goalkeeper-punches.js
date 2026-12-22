'use strict';

function isObject(value) {
  return value !== null && typeof value === 'object';
}

function normalisedTeam(team) {
  if (typeof team === 'string') {
    const trimmed = team.trim();
    return trimmed === '' ? null : trimmed;
  }
  if (typeof team === 'number' && Number.isFinite(team)) {
    return String(team).trim();
  }
  return null;
}

function isMatch(value, expected) {
  return typeof value === 'string' && value.trim().toLowerCase() === expected;
}

function teamGoalkeeperPunches(events) {
  if (!Array.isArray(events)) return [];
  const counts = new Map();
  for (const event of events) {
    if (!isObject(event)) continue;
    const team = normalisedTeam(event.team);
    if (team === null) continue;
    if (!isMatch(event.type, 'goalkeeper')) continue;
    if (!isMatch(event.technique, 'punch')) continue;
    counts.set(team, (counts.get(team) || 0) + 1);
  }
  return [...counts.entries()]
    .map(([team, punches]) => ({ team, punches }))
    .sort((a, b) => b.punches - a.punches || a.team.localeCompare(b.team));
}

module.exports = {
  teamGoalkeeperPunches
};
