/**
 * Count yellow and red cards per player from StatsBomb events.
 *
 * Input: an array of event objects that may contain:
 *   { playerId: <id>, card: 'Yellow Card' | 'Second Yellow' | 'Red Card' }
 *
 * Output: an array of objects:
 *   [{ playerId, yellow: <count>, red: <count> }, ...]
 *
 * Rules:
 *   • Only events with a defined `playerId` are considered.
 *   • 'Yellow Card' increments the yellow count.
 *   • 'Second Yellow' and 'Red Card' increment the red count
 *     (a second yellow is treated as a red card).
 *   • Events with other `card` values are ignored.
 *   • Players with no cards are omitted from the result.
 *   • The result is sorted by `playerId` in ascending order.
 *   • Non‑array input returns an empty array.
 *   • The function is pure – it never mutates its arguments.
 *
 * @param {unknown} events
 * @returns {{playerId: any, yellow: number, red: number}[]}
 */
function playerCardCounts(events) {
  if (!Array.isArray(events)) return [];

  const isObject = (value) => value !== null && typeof value === 'object';
  const counts = new Map(); // playerId -> { yellow, red }

  for (const ev of events) {
    if (!isObject(ev) || ev.playerId == null) continue;
    const card = ev.card;
    if (card !== 'Yellow Card' && card !== 'Second Yellow' && card !== 'Red Card') continue;

    const key = ev.playerId;
    if (!counts.has(key)) counts.set(key, { yellow: 0, red: 0 });
    const entry = counts.get(key);

    if (card === 'Yellow Card') {
      entry.yellow += 1;
    } else {
      // 'Second Yellow' or 'Red Card'
      entry.red += 1;
    }
  }

  const result = [];
  for (const [playerId, { yellow, red }] of counts.entries()) {
    if (yellow + red > 0) {
      result.push({ playerId, yellow, red });
    }
  }

  result.sort((a, b) => (a.playerId < b.playerId ? -1 : a.playerId > b.playerId ? 1 : 0));
  return result;
}

module.exports = {
  playerCardCounts
};
