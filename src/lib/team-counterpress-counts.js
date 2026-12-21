/**
 * Count counterpress events per team.
 *
 * teamCounterpressCounts(events) returns an array of objects:
 *   [{ team: string, counterpresses: number }, ...]
 *
 * Only events where `counterpress === true` and `team` is a non‑empty
 * string are counted. The result is sorted by `counterpresses`
 * descending, then by `team` ascending (lexicographically).
 *
 * Non‑array input yields an empty array. The function is pure and does
 * not mutate its input.
 */

function teamCounterpressCounts(events) {
  if (!Array.isArray(events)) return [];

  const counts = new Map();

  for (const ev of events) {
    if (
      ev != null &&
      typeof ev === 'object' &&
      ev.counterpress === true &&
      typeof ev.team === 'string' &&
      ev.team
    ) {
      const cur = counts.get(ev.team) || 0;
      counts.set(ev.team, cur + 1);
    }
  }

  const result = Array.from(counts, ([team, counterpresses]) => ({
    team,
    counterpresses
  }));

  result.sort((a, b) => b.counterpresses - a.counterpresses || a.team.localeCompare(b.team));

  return result;
}

module.exports = {
  teamCounterpressCounts
};
