/**
 * Pure aggregation counting total duels and ground duels per player.
 *
 * Input: an array of event objects `{ playerId, type, duelType }`.
 *   - Only events with `type === 'Duel'` and a valid `playerId` are counted.
 *   - Count aerial when `duelType === 'Aerial Lost'` or `duelType === 'Aerial Won'`, otherwise ground (including missing duelType).
 *   - Non-array input returns `[]`.
 *   - Malformed entries (non-objects, missing/invalid `playerId`, other types) are ignored.
 *
 * Output: `[{ playerId, ground, aerial, total }]` sorted by `total` descending,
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
 * Count total duels, ground duels, and aerial duels per player.
 * @param {unknown} events
 * @returns {Array<{ playerId: string | number, ground: number, aerial: number, total: number }>}
 */
function playerDuelCounts(events) {
  if (!Array.isArray(events)) {
    return [];
  }

  const counts = new Map();

  for (const event of events) {
    if (!isObject(event) || event.type !== 'Duel') {
      continue;
    }
    if (!isValidPlayerId(event.playerId)) {
      continue;
    }

    const { playerId, duelType } = event;
    const isAerial = duelType === 'Aerial Lost' || duelType === 'Aerial Won';

    let entry = counts.get(playerId);
    if (!entry) {
      entry = { playerId, ground: 0, aerial: 0, total: 0 };
      counts.set(playerId, entry);
    }

    if (isAerial) {
      entry.aerial += 1;
    } else {
      entry.ground += 1;
    }
    entry.total += 1;
  }

  const result = [...counts.values()];

  result.sort((a, b) => {
    if (b.total !== a.total) {
      return b.total - a.total;
    }
    return comparePlayerId(a.playerId, b.playerId);
  });

  return result;
}

module.exports = {
  playerDuelCounts
};
