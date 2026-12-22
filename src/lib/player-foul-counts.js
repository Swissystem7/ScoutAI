/**
 * Pure aggregation counting how many fouls were committed by each player.
 *
 * Input: an array of event objects `{ playerId, type }`.
 *   - Only events with `type === 'Foul Committed'` and a valid `playerId` are counted.
 *   - Non-array input returns `[]`.
 *   - Malformed entries (non-objects, missing/empty `playerId`, other types) are ignored.
 *
 * Output: `[{ playerId, fouls }]` sorted by `fouls` descending,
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
 * Count how many fouls each player committed.
 * @param {unknown} events
 * @returns {Array<{ playerId: string | number, fouls: number }>}
 */
function playerFoulCounts(events) {
  if (!Array.isArray(events)) {
    return [];
  }

  const counts = new Map();

  for (const event of events) {
    if (!isObject(event) || event.type !== 'Foul Committed') {
      continue;
    }
    if (!isValidPlayerId(event.playerId)) {
      continue;
    }
    counts.set(event.playerId, (counts.get(event.playerId) || 0) + 1);
  }

  const result = [];
  for (const [playerId, fouls] of counts.entries()) {
    result.push({ playerId, fouls });
  }

  result.sort((a, b) => {
    if (b.fouls !== a.fouls) {
      return b.fouls - a.fouls;
    }
    return comparePlayerId(a.playerId, b.playerId);
  });

  return result;
}

module.exports = {
  playerFoulCounts
};
