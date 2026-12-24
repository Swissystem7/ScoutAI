/**
 * Pure aggregation counting shots attempted per player.
 *
 * Input: an array of event objects `{ playerId, type }`.
 *   - Only events with `type === 'Shot'` and a valid `playerId` are counted.
 *   - Non-array input returns `[]`.
 *   - Malformed entries (non-objects, missing/empty `playerId`, other types) are ignored.
 *
 * Output: `[{ playerId, shots }]` sorted by `shots` descending,
 * then `playerId` ascending.
 */

function isObject(value) {
  return value !== null && typeof value === 'object';
}

function isValidPlayerId(value) {
  if (typeof value === 'number') {
    return Number.isFinite(value);
  }
  if (typeof value === 'string') {
    return value.trim().length > 0;
  }
  return false;
}

function comparePlayerId(a, b) {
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
 * Count shots attempted per player.
 * @param {unknown} events
 * @returns {Array<{ playerId: string | number, shots: number }>}
 */
function playerShotCounts(events) {
  if (!Array.isArray(events)) {
    return [];
  }

  const counts = new Map();

  for (const event of events) {
    if (!isObject(event) || event.type !== 'Shot') {
      continue;
    }
    if (!isValidPlayerId(event.playerId)) {
      continue;
    }
    counts.set(event.playerId, (counts.get(event.playerId) || 0) + 1);
  }

  const result = [];
  for (const [playerId, shots] of counts.entries()) {
    result.push({ playerId, shots });
  }

  result.sort((a, b) => {
    if (b.shots !== a.shots) {
      return b.shots - a.shots;
    }
    return comparePlayerId(a.playerId, b.playerId);
  });

  return result;
}

module.exports = {
  playerShotCounts
};
