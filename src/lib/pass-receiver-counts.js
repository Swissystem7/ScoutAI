/**
 * Pure counter of completed passes received per player.
 *
 * Input: an array of event objects `{ type, recipientId, outcome }`.
 * Only events with `type === 'Pass'`, a present `recipientId`, and
 * `outcome === undefined || outcome === null` are counted as completed passes.
 *
 * Output: `[{ recipientId, received }]` sorted by `received` descending,
 * then `recipientId` ascending. Non-array input returns `[]`.
 */

function compareRecipientId(a, b) {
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
 * Count completed passes received per player.
 * @param {unknown} events
 * @returns {Array<{ recipientId: string | number, received: number }>}
 */
function passReceiverCounts(events) {
  if (!Array.isArray(events)) {
    return [];
  }

  const counts = new Map();
  for (const event of events) {
    if (!event || typeof event !== 'object') continue;
    if (event.type !== 'Pass') continue;
    if (event.outcome !== undefined && event.outcome !== null) continue;
    const { recipientId } = event;
    if (recipientId === undefined || recipientId === null || recipientId === '') continue;
    counts.set(recipientId, (counts.get(recipientId) || 0) + 1);
  }

  return [...counts.entries()]
    .map(([recipientId, received]) => ({ recipientId, received }))
    .sort((a, b) => b.received - a.received || compareRecipientId(a.recipientId, b.recipientId));
}

module.exports = {
  passReceiverCounts
};
