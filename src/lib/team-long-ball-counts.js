'use strict';

/**
 * Count long-ball events per team.
 *
 * @param {unknown} events - array of event objects with `team` and `type`.
 * @returns {Array<{team: string, longBalls: number}>}
 */
function teamLongBallCounts(events) {
  if (!Array.isArray(events)) return [];

  const counts = new Map();

  for (const ev of events) {
    if (
      ev === null ||
      typeof ev !== 'object' ||
      typeof ev.team !== 'string' ||
      ev.team === '' ||
      typeof ev.type !== 'string'
    ) {
      continue;
    }

    if (ev.type.toLowerCase() === 'long-ball') {
      const team = ev.team;
      const prev = counts.get(team) || 0;
      counts.set(team, prev + 1);
    }
  }

  const result = Array.from(counts, ([team, longBalls]) => ({ team, longBalls }));

  result.sort((a, b) => {
    if (b.longBalls !== a.longBalls) {
      return b.longBalls - a.longBalls;
    }
    return a.team.localeCompare(b.team);
  });

  return result;
}

module.exports = {
  teamLongBallCounts
};
