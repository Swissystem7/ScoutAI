'use strict';

/**
 * Short pass share per team.
 *
 * Input: an array of event objects, each with at least:
 *   { team: <non-empty string | finite number>, type: 'pass', length: <number> }
 *
 * Only events whose type is 'pass' (case-insensitive) and whose length
 * is a finite number >= 0 are considered. A pass is short when
 * length <= 15.
 *
 * Records that are null or not objects, or whose team is empty after
 * String(team).trim() normalisation, are ignored.
 *
 * Returns an array of objects, one per team, sorted by shortShare
 * descending, then team ascending:
 *   { team, passes, shortPasses, shortShare }
 * where shortShare is shortPasses / passes rounded to 3 decimals.
 *
 * If `events` is not an array, an empty array is returned.
 * The function is pure – it does not modify its input.
 */

function isObject(value) {
  return value !== null && typeof value === 'object';
}

function teamShortPassShare(events) {
  if (!Array.isArray(events)) return [];

  const stats = new Map();

  for (const event of events) {
    if (!isObject(event)) continue;

    const rawTeam = event.team;
    const isValidTeam =
      (typeof rawTeam === 'string' && rawTeam.trim() !== '') ||
      (typeof rawTeam === 'number' && Number.isFinite(rawTeam));
    if (!isValidTeam) continue;
    const team = String(rawTeam).trim();
    if (team === '') continue;

    if (typeof event.type !== 'string' || event.type.toLowerCase() !== 'pass') continue;
    if (typeof event.length !== 'number' || !Number.isFinite(event.length) || event.length < 0) continue;

    if (!stats.has(team)) {
      stats.set(team, { team, passes: 0, shortPasses: 0 });
    }
    const record = stats.get(team);
    record.passes += 1;
    if (event.length <= 15) record.shortPasses += 1;
  }

  const result = [...stats.values()].map((record) => ({
    team: record.team,
    passes: record.passes,
    shortPasses: record.shortPasses,
    shortShare: Math.round((record.shortPasses / record.passes) * 1000) / 1000
  }));

  result.sort((a, b) => {
    if (b.shortShare !== a.shortShare) return b.shortShare - a.shortShare;
    return a.team.localeCompare(b.team);
  });

  return result;
}

module.exports = {
  teamShortPassShare
};
