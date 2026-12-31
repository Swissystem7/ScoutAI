/**
 * Pure aggregation of offside events per player.
 *
 * Input: an array of `{ playerId, type }` event objects.
 * Only events with `type === 'Offside'` and a valid `playerId`
 * (non-empty string or finite number) are counted.
 *
 * Output: `[{ playerId, offsides }]` sorted by `offsides` descending,
 * then `playerId` ascending. Non-array input returns `[]`.
 */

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
 * Count offside events per player.
 * @param {unknown} events
 * @returns {Array<{ playerId: string | number, offsides: number }>}
 */
function playerOffsideCounts(events) {
  if (!Array.isArray(events)) return [];

  const counts = new Map();

  for (const event of events) {
    if (!isObject(event) || event.type !== 'Offside' || !hasValidPlayerId(event.playerId)) continue;

    const { playerId } = event;
    const entry = counts.get(playerId);
    if (entry) {
      entry.offsides += 1;
    } else {
      counts.set(playerId, { playerId, offsides: 1 });
    }
  }

  return [...counts.values()].sort((a, b) => b.offsides - a.offsides || comparePlayerId(a.playerId, b.playerId));
}

module.exports = {
  playerOffsideCounts
};
