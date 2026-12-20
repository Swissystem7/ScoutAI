/**
 * Count block events per player.
 *
 * playerBlockCounts(events) expects an array of event objects that contain
 * a `type` field and a `playerId` field. It counts only events where
 * `type === 'Block'` and `playerId` is defined (number or string). The
 * function returns a new array of objects `{ playerId, blocks }` sorted by
 * descending block count and then ascending playerId. The input array is
 * never mutated. Non‑array input yields an empty array.
 */

function playerBlockCounts(events) {
  if (!Array.isArray(events)) return [];

  const counts = new Map(); // key: playerId, value: block count

  for (const ev of events) {
    if (ev == null || typeof ev !== 'object') continue;
    const { playerId, type } = ev;
    if (type !== 'Block') continue;
    // Accept numeric or string IDs; ignore other types or missing IDs
    if (typeof playerId !== 'number' && typeof playerId !== 'string') continue;
    const prev = counts.get(playerId) ?? 0;
    counts.set(playerId, prev + 1);
  }

  const result = Array.from(counts.entries()).map(([playerId, blocks]) => ({
    playerId,
    blocks
  }));

  result.sort((a, b) => {
    if (b.blocks !== a.blocks) return b.blocks - a.blocks; // descending blocks
    // tie‑break: ascending playerId (numeric before string, then lexical)
    if (a.playerId < b.playerId) return -1;
    if (a.playerId > b.playerId) return 1;
    return 0;
  });

  return result;
}

module.exports = {
  playerBlockCounts
};
