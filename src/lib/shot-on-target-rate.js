/**
 * Compute shots on target rate per player from StatsBomb-like events.
 *
 * Input: an array of event objects, each possibly containing:
 *   - playerId: identifier of the player (any type, used as map key)
 *   - type: string, e.g. 'Shot'
 *   - outcome: string, e.g. 'Goal', 'Saved', 'Off Target', etc.
 *
 * Output: an array of objects:
 *   { playerId, shots, onTarget, rate }
 * where:
 *   - shots: total number of events with type === 'Shot' and a defined playerId
 *   - onTarget: number of those shots whose outcome is 'Goal' or 'Saved'
 *   - rate: onTarget / shots rounded to three decimal places (0 if shots === 0)
 *
 * The result is sorted by descending shots count, then ascending playerId.
 * Non‑array input yields an empty array. The function is pure and does not
 * mutate its input.
 */

function shotOnTargetRate(events) {
  if (!Array.isArray(events)) return [];

  const stats = new Map(); // key -> { shots, onTarget }

  for (const ev of events) {
    // Guard against malformed entries
    if (!ev || typeof ev !== 'object') continue;
    if (ev.type !== 'Shot') continue;
    if (ev.playerId === undefined || ev.playerId === null) continue;

    const key = ev.playerId;
    if (!stats.has(key)) stats.set(key, { shots: 0, onTarget: 0 });
    const rec = stats.get(key);
    rec.shots += 1;
    if (ev.outcome === 'Goal' || ev.outcome === 'Saved') {
      rec.onTarget += 1;
    }
  }

  const result = [];
  for (const [playerId, { shots, onTarget }] of stats.entries()) {
    const rate = shots ? Math.round((onTarget / shots) * 1000) / 1000 : 0;
    result.push({ playerId, shots, onTarget, rate });
  }

  result.sort((a, b) => {
    if (a.shots !== b.shots) return b.shots - a.shots; // descending shots
    // Ascending playerId – works for numbers and strings
    if (a.playerId < b.playerId) return -1;
    if (a.playerId > b.playerId) return 1;
    return 0;
  });

  return result;
}

module.exports = { shotOnTargetRate };

