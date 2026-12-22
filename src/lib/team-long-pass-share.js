'use strict';

function teamLongPassShare(events) {
  if (!Array.isArray(events)) return [];
  const byTeam = new Map();
  for (const event of events) {
    if (event === null || typeof event !== 'object') continue;
    const rawTeam = event.team;
    if (typeof rawTeam !== 'string' && typeof rawTeam !== 'number') continue;
    if (typeof rawTeam === 'number' && !Number.isFinite(rawTeam)) continue;
    const team = String(rawTeam).trim();
    if (team === '') continue;
    if (typeof event.type !== 'string' || event.type.toLowerCase() !== 'pass') continue;
    if (typeof event.length !== 'number' || !Number.isFinite(event.length) || event.length < 0) continue;
    let entry = byTeam.get(team);
    if (!entry) {
      entry = { team, passes: 0, longPasses: 0, longShare: 0 };
      byTeam.set(team, entry);
    }
    entry.passes += 1;
    if (event.length >= 30) entry.longPasses += 1;
  }
  const result = [...byTeam.values()];
  for (const entry of result) {
    entry.longShare = Math.round((entry.longPasses / entry.passes) * 1000) / 1000;
  }
  result.sort((a, b) => b.longShare - a.longShare || (a.team < b.team ? -1 : a.team > b.team ? 1 : 0));
  return result;
}

module.exports = { teamLongPassShare };
