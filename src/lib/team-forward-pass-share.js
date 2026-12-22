'use strict';

/**
 * Forward pass share per team.
 *
 * A pass is forward when endX > startX. Only events whose type is
 * "pass" (case-insensitive) and whose startX and endX are finite
 * numbers are considered.
 */

function teamForwardPassShare(events) {
  if (!Array.isArray(events)) return [];
  const byTeam = new Map();
  for (const event of events) {
    if (event === null || typeof event !== 'object') continue;
    const { team, type, startX, endX } = event;
    if (typeof team !== 'string' && !(typeof team === 'number' && Number.isFinite(team))) continue;
    const teamName = String(team).trim();
    if (teamName === '') continue;
    if (typeof type !== 'string' || type.toLowerCase() !== 'pass') continue;
    if (typeof startX !== 'number' || !Number.isFinite(startX)) continue;
    if (typeof endX !== 'number' || !Number.isFinite(endX)) continue;
    if (!byTeam.has(teamName)) byTeam.set(teamName, { team: teamName, passes: 0, forwardPasses: 0 });
    const entry = byTeam.get(teamName);
    entry.passes += 1;
    if (endX > startX) entry.forwardPasses += 1;
  }
  return [...byTeam.values()]
    .map((entry) => ({
      team: entry.team,
      passes: entry.passes,
      forwardPasses: entry.forwardPasses,
      forwardShare: Math.round((entry.forwardPasses / entry.passes) * 1000) / 1000
    }))
    .sort((a, b) => b.forwardShare - a.forwardShare || a.team.localeCompare(b.team));
}

module.exports = {
  teamForwardPassShare
};
