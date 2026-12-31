/**
 * Pure aggregation counting passes played under pressure per player.
 *
 * Input: an array of event objects `{ playerId, type, underPressure }`.
 *   - Only events with `type === 'Pass'`, `underPressure === true`, and a valid `playerId` are counted.
 *   - Non-array input returns `[]`.
 *   - Malformed entries (non-objects, missing/empty `playerId`, non-Pass events, non-true `underPressure`) are ignored.
 *
 * Output: `[{ playerId, underPressurePasses }]` sorted by `underPressurePasses` descending,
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
 * Count passes played under pressure per player.
 * @param {unknown} events
 * @returns {Array<{ playerId: string | number, underPressurePasses: number }>}
 */
function playerUnderPressurePasses(events) {
  if (!Array.isArray(events)) {
    return [];
  }

  const counts = new Map();

  for (const event of events) {
    if (!isObject(event) || event.type !== 'Pass' || event.underPressure !== true) {
      continue;
    }
    if (!isValidPlayerId(event.playerId)) {
      continue;
    }
    counts.set(event.playerId, (counts.get(event.playerId) || 0) + 1);
  }

  const result = [];
  for (const [playerId, underPressurePasses] of counts.entries()) {
    result.push({ playerId, underPressurePasses });
  }

  result.sort((a, b) => {
    if (b.underPressurePasses !== a.underPressurePasses) {
      return b.underPressurePasses - a.underPressurePasses;
    }
    return comparePlayerId(a.playerId, b.playerId);
  });

  return result;
}

module.exports = {
  playerUnderPressurePasses
};
