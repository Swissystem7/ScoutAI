/**
 * Compute dribble success rate per player.
 *
 * @param {unknown} events
 * @param {{ minDribbles?: number }} [opts]
 * @returns {Array<{playerId: any, dribbles: number, completed: number, successRate: number}>}
 */
function dribbleSuccess(events, opts = {}) {
  if (!Array.isArray(events)) return [];

  const min =
    typeof opts.minDribbles === 'number' && opts.minDribbles > 0
      ? Math.floor(opts.minDribbles)
      : 0;

  const map = new Map(); // playerId -> { dribbles, completed }

  for (const ev of events) {
    if (!ev || typeof ev !== 'object') continue;
    if (ev.type !== 'Dribble') continue;
    const pid = ev.playerId;
    if (pid === undefined) continue;

    const cur = map.get(pid) || { dribbles: 0, completed: 0 };
    cur.dribbles += 1;
    if (ev.outcome === 'Complete') cur.completed += 1;
    map.set(pid, cur);
  }

  const result = [];
  for (const [playerId, { dribbles, completed }] of map) {
    if (dribbles < min) continue;
    const rate = dribbles === 0 ? 0 : Math.round((completed / dribbles) * 1000) / 1000;
    result.push({ playerId, dribbles, completed, successRate: rate });
  }

  result.sort((a, b) => {
    if (b.successRate !== a.successRate) return b.successRate - a.successRate;
    if (b.dribbles !== a.dribbles) return b.dribbles - a.dribbles;
    if (a.playerId < b.playerId) return -1;
    if (a.playerId > b.playerId) return 1;
    return 0;
  });

  return result;
}

module.exports = { dribbleSuccess };
