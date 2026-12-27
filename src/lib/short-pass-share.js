/**
 * Pure aggregation of short pass share per player.
 *
 * Input: an array of event objects:
 *   { playerId, type, length }
 *
 * Rules:
 *   - Consider only type === 'Pass' with a valid playerId and finite non-negative length.
 *   - A pass is short when length <= maxLength (default 15).
 *   - Return [{ playerId, passes, shortPasses, shortShare }] with shortShare rounded to 3 decimals,
 *     sorted by passes descending then playerId ascending.
 *   - Non-array input returns [].
 *   - Pure, deterministic, no randomness or network.
 */

function isObject(value) {
  return value !== null && typeof value === 'object';
}

function isValidPlayerId(value) {
  if (value === undefined || value === null) return false;
  if (typeof value === 'number') return Number.isFinite(value);
  if (typeof value === 'string') return value.trim().length > 0;
  return false;
}

function isFiniteNonNegativeNumber(value) {
  return typeof value === 'number' && Number.isFinite(value) && value >= 0;
}

function resolveMaxLength(maxLength) {
  if (typeof maxLength === 'number' && Number.isFinite(maxLength)) {
    return maxLength;
  }
  if (isObject(maxLength) && typeof maxLength.maxLength === 'number' && Number.isFinite(maxLength.maxLength)) {
    return maxLength.maxLength;
  }
  return 15;
}

function round3(value) {
  return Math.round(value * 1000) / 1000;
}

function comparePlayerId(a, b) {
  if (typeof a === 'number' && typeof b === 'number') {
    return a - b;
  }
  return String(a).localeCompare(String(b));
}

/**
 * Compute short pass share per player.
 * @param {unknown} events
 * @param {number | { maxLength?: number }} [maxLength]
 * @returns {Array<{ playerId: string | number, passes: number, shortPasses: number, shortShare: number }>}
 */
function shortPassShare(events, maxLength) {
  if (!Array.isArray(events)) {
    return [];
  }

  const limit = resolveMaxLength(maxLength);
  const byPlayer = new Map();

  for (const event of events) {
    if (!isObject(event)) continue;
    if (event.type !== 'Pass') continue;
    if (!isValidPlayerId(event.playerId)) continue;
    if (!isFiniteNonNegativeNumber(event.length)) continue;

    let entry = byPlayer.get(event.playerId);
    if (!entry) {
      entry = {
        playerId: event.playerId,
        passes: 0,
        shortPasses: 0,
        shortShare: 0
      };
      byPlayer.set(event.playerId, entry);
    }

    entry.passes += 1;
    if (event.length <= limit) {
      entry.shortPasses += 1;
    }
  }

  const result = [];
  for (const entry of byPlayer.values()) {
    result.push({
      playerId: entry.playerId,
      passes: entry.passes,
      shortPasses: entry.shortPasses,
      shortShare: entry.passes > 0 ? round3(entry.shortPasses / entry.passes) : 0
    });
  }

  result.sort((a, b) => {
    if (b.passes !== a.passes) {
      return b.passes - a.passes;
    }
    return comparePlayerId(a.playerId, b.playerId);
  });

  return result;
}

module.exports = {
  shortPassShare
};
