/**
 * Compute pass completion rate per team.
 *
 * Input: an array of event objects, each possibly containing:
 *   { type: 'Pass', team: 'Team A', outcome: 'Complete' }
 *
 * A pass is considered complete when `outcome` is one of:
 *   null, undefined, empty string, or the string 'Complete'.
 *
 * Returns an array of objects:
 *   [{ team, passes, completed, completionRate }]
 * where `completionRate` = completed / passes rounded to three decimals.
 * The result is sorted by `completionRate` descending, then by `team` ascending.
 * Non‑array input yields an empty array.
 */

function teamPassCompletion(events) {
  if (!Array.isArray(events)) return [];

  const stats = new Map(); // team -> { passes, completed }

  for (const ev of events) {
    // Only consider Pass events with a non‑empty team string
    if (
      ev &&
      ev.type === 'Pass' &&
      typeof ev.team === 'string' &&
      ev.team !== ''
    ) {
      const team = ev.team;
      const outcome = ev.outcome;
      const isComplete =
        outcome === null ||
        outcome === undefined ||
        outcome === '' ||
        outcome === 'Complete';

      if (!stats.has(team)) stats.set(team, { passes: 0, completed: 0 });
      const rec = stats.get(team);
      rec.passes += 1;
      if (isComplete) rec.completed += 1;
    }
  }

  const result = [];
  for (const [team, { passes, completed }] of stats.entries()) {
    const rate = Math.round((completed / passes) * 1000) / 1000;
    result.push({ team, passes, completed, completionRate: rate });
  }

  result.sort((a, b) => {
    if (b.completionRate !== a.completionRate) {
      return b.completionRate - a.completionRate;
    }
    return a.team.localeCompare(b.team);
  });

  return result;
}

module.exports = {
  teamPassCompletion
};
