'use strict';

/**
 * Compute cross accuracy per team.
 *
 * @param {unknown} events - Expected to be an array of event objects.
 * @returns {Array<{team:string,crosses:number,completed:number,accuracy:number}>}
 *   An array of per‑team statistics sorted by descending accuracy then ascending team name.
 *   If the input is not an array, an empty array is returned.
 *
 * The function is pure: it never mutates its arguments.
 */
function teamCrossAccuracy(events) {
  if (!Array.isArray(events)) {
    return [];
  }

  // Map from team name to { crosses, completed }
  const stats = new Map();

  for (const ev of events) {
    if (ev == null || typeof ev !== 'object') continue;
    const { team, type, outcome } = ev;
    if (typeof team !== 'string' || team === '' ||
        typeof type !== 'string') {
      continue;
    }

    if (type.toLowerCase() !== 'cross') continue;

    const key = team;
    if (!stats.has(key)) {
      stats.set(key, { crosses: 0, completed: 0 });
    }
    const rec = stats.get(key);
    rec.crosses += 1;
    if (typeof outcome === 'string' && outcome.toLowerCase() === 'complete') {
      rec.completed += 1;
    }
  }

  const result = [];
  for (const [team, { crosses, completed }] of stats.entries()) {
    const accuracy = crosses === 0 ? 0 : Math.round((completed / crosses) * 1000) / 1000;
    result.push({ team, crosses, completed, accuracy });
  }

  result.sort((a, b) => {
    const diff = b.accuracy - a.accuracy;
    if (diff !== 0) return diff;
    return a.team.localeCompare(b.team);
  });

  return result;
}

module.exports = {
  teamCrossAccuracy
};
