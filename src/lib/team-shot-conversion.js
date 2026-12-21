/* eslint-disable strict */
// Team shot conversion utility

/** 
 * Compute shot conversion statistics per team.
 *
 * @param {unknown} events - Expected to be an array of event objects.
 * @returns {Array<{team:string,shots:number,goals:number,conversion:number}>}
 *   An array of objects, one per team, sorted by conversion descending,
 *   then by team name ascending. Conversion is rounded to three decimals.
 *   Invalid input returns an empty array.
 */
function teamShotConversion(events) {
  if (!Array.isArray(events)) return [];

  const stats = new Map(); // team -> {shots, goals}

  for (const ev of events) {
    if (ev == null || typeof ev !== 'object') continue;
    const { team, type, outcome } = ev;
    if (typeof team !== 'string' || team === '' ||
        typeof type !== 'string' ||
        typeof outcome !== 'string') {
      continue;
    }

    if (type.toLowerCase() !== 'shot') continue;

    const lowerTeam = team;
    if (!stats.has(lowerTeam)) stats.set(lowerTeam, { shots: 0, goals: 0 });
    const rec = stats.get(lowerTeam);
    rec.shots += 1;
    if (outcome.toLowerCase() === 'goal') {
      rec.goals += 1;
    }
  }

  const result = [];
  for (const [team, { shots, goals }] of stats.entries()) {
    const conversion = shots ? Number((goals / shots).toFixed(3)) : 0;
    result.push({ team, shots, goals, conversion });
  }

  result.sort((a, b) => {
    if (b.conversion !== a.conversion) return b.conversion - a.conversion;
    return a.team.localeCompare(b.team);
  });

  return result;
}

module.exports = {
  teamShotConversion
};
