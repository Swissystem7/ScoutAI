/**
 * Pure aggregation of yellow and red cards per player.
 *
 * Input: an array of `{ playerId, card }` event objects where `card` is
 * `'Yellow Card'`, `'Second Yellow'`, or `'Red Card'`.
 *
 * Output: `[{ playerId, yellow, red }]` sorted by `red` descending,
 * then `yellow` descending, then `playerId` ascending.
 * `'Second Yellow'` counts toward `red`. Non-array input returns `[]`.
 */

const YELLOW_CARD = 'Yellow Card';
const SECOND_YELLOW = 'Second Yellow';
const RED_CARD = 'Red Card';

function isObject(value) {
  return value !== null && typeof value === 'object';
}

function hasValidPlayerId(value) {
  if (typeof value === 'string') return value.length > 0;
  if (typeof value === 'number') return Number.isFinite(value);
  return false;
}

function comparePlayerId(a, b) {
  if (typeof a === 'number' && typeof b === 'number') return a - b;
  const sa = String(a);
  const sb = String(b);
  return sa < sb ? -1 : sa > sb ? 1 : 0;
}

/**
 * Count yellow and red cards per player.
 * @param {unknown} events
 * @returns {Array<{ playerId: string | number, yellow: number, red: number }>}
 */
function cardCounts(events) {
  if (!Array.isArray(events)) return [];

  const counts = new Map();

  for (const event of events) {
    if (!isObject(event) || !hasValidPlayerId(event.playerId)) continue;

    const { playerId, card } = event;
    const isYellow = card === YELLOW_CARD;
    const isRed = card === SECOND_YELLOW || card === RED_CARD;
    if (!isYellow && !isRed) continue;

    let entry = counts.get(playerId);
    if (!entry) {
      entry = { playerId, yellow: 0, red: 0 };
      counts.set(playerId, entry);
    }

    if (isYellow) entry.yellow += 1;
    if (isRed) entry.red += 1;
  }

  return [...counts.values()].sort(
    (a, b) => b.red - a.red || b.yellow - a.yellow || comparePlayerId(a.playerId, b.playerId)
  );
}

module.exports = {
  YELLOW_CARD,
  SECOND_YELLOW,
  RED_CARD,
  cardCounts
};
