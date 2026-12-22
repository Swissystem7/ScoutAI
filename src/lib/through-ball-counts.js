/**
 * Pure aggregation of through-ball counts per player.
 *
 * Input: an array of event objects:
 *   { playerId, type, throughBall, outcome }
 *
 * Rules:
 *   - A through ball is an event with type === 'Pass', throughBall === true,
 *     and a present playerId (not undefined, null, or empty string).
 *   - A through ball is completed when outcome is undefined or null.
 *   - Output is [{ playerId, throughBalls, completed }] sorted by
 *     throughBalls descending, then playerId ascending.
 *   - Non-array input returns [].
 */

function isObject(value) {
  return value !== null && typeof value === 'object';
}

function hasPlayerId(value) {
  return value !== undefined && value !== null && value !== '';
}

function comparePlayerIds(a, b) {
  if (typeof a === 'number' && typeof b === 'number') {
    return a - b;
  }
  const sa = String(a);
  const sb = String(b);
  if (sa < sb) return -1;
  if (sa > sb) return 1;
  return 0;
}

/**
 * Count through balls and completed through balls per player.
 * @param {unknown} events
 * @returns {Array<{ playerId: string | number, throughBalls: number, completed: number }>}
 */
function throughBallCounts(events) {
  if (!Array.isArray(events)) {
    return [];
  }

  const byPlayer = new Map();

  for (const event of events) {
    if (!isObject(event)) continue;
    if (event.type !== 'Pass' || event.throughBall !== true) continue;
    if (!hasPlayerId(event.playerId)) continue;

    let entry = byPlayer.get(event.playerId);
    if (!entry) {
      entry = { playerId: event.playerId, throughBalls: 0, completed: 0 };
      byPlayer.set(event.playerId, entry);
    }

    entry.throughBalls += 1;
    if (event.outcome === undefined || event.outcome === null) {
      entry.completed += 1;
    }
  }

  return [...byPlayer.values()].sort((a, b) => {
    if (b.throughBalls !== a.throughBalls) {
      return b.throughBalls - a.throughBalls;
    }
    return comparePlayerIds(a.playerId, b.playerId);
  });
}

module.exports = {
  throughBallCounts
};
