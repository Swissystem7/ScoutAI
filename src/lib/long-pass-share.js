/**
 * Compute the share of long passes per player.
 *
 * longPassShare(events, minLength?) processes an array of event objects.
 * Only events with `type === 'Pass'`, a defined `playerId`, and a finite
 * non‑negative `length` are considered. A pass is classified as *long* when
 * its length is greater than or equal to `minLength` (default 30).
 *
 * The function returns an array of objects:
 *   { playerId, passes, longPasses, longShare }
 * where `longShare` is `longPasses / passes` rounded to three decimal places.
 * The result is sorted by `passes` descending, then `playerId` ascending.
 * The input array is never mutated.
 */

function longPassShare(events, minLength) {
  const threshold = typeof minLength === 'number' && minLength >= 0 ? minLength : 30;
  if (!Array.isArray(events)) return [];

  const stats = new Map(); // playerId -> { playerId, passes, longPasses }

  for (const ev of events) {
    if (!ev || typeof ev !== 'object') continue;
    if (ev.type !== 'Pass') continue;
    const pid = ev.playerId;
    if (pid === undefined || pid === null) continue;
    const len = typeof ev.length === 'number' && Number.isFinite(ev.length) && ev.length >= 0 ? ev.length : null;
    if (len === null) continue;

    const entry = stats.get(pid) || { playerId: pid, passes: 0, longPasses: 0 };
    entry.passes += 1;
    if (len >= threshold) entry.longPasses += 1;
    stats.set(pid, entry);
  }

  const result = Array.from(stats.values()).map((s) => {
    const share = s.passes ? Math.round((s.longPasses / s.passes) * 1000) / 1000 : 0;
    return { playerId: s.playerId, passes: s.passes, longPasses: s.longPasses, longShare: share };
  });

  result.sort((a, b) => {
    if (b.passes !== a.passes) return b.passes - a.passes;
    const aStr = String(a.playerId);
    const bStr = String(b.playerId);
    return aStr < bStr ? -1 : aStr > bStr ? 1 : 0;
  });

  return result;
}

module.exports = {
  longPassShare
};
