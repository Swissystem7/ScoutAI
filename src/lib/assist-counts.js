/**
 * Count goal assists and shot assists per player from StatsBomb events.
 *
 * Input: an array of event objects, each possibly containing:
 *   { type: 'Pass', playerId: number, goalAssist: true|false, shotAssist: true|false }
 *
 * Output: an array of objects:
 *   [{ playerId, assists, shotAssists }]
 *   – only players with at least one assist or shot assist are included.
 *   – sorted by assists (desc), then shotAssists (desc), then playerId (asc).
 *
 * The function is pure: it never mutates its input.
 */

function assistCounts(events) {
  if (!Array.isArray(events)) return [];

  const map = new Map(); // playerId -> { playerId, assists, shotAssists }

  for (const ev of events) {
    // Only consider Pass events with a defined playerId
    if (!ev || ev.type !== 'Pass' || ev.playerId == null) continue;

    const goal = ev.goalAssist === true;
    const shot = ev.shotAssist === true;

    // If neither assist flag is true, this event contributes nothing
    if (!goal && !shot) continue;

    let rec = map.get(ev.playerId);
    if (!rec) {
      rec = { playerId: ev.playerId, assists: 0, shotAssists: 0 };
      map.set(ev.playerId, rec);
    }
    if (goal) rec.assists += 1;
    if (shot) rec.shotAssists += 1;
  }

  const result = Array.from(map.values())
    .filter((p) => p.assists > 0 || p.shotAssists > 0)
    .sort((a, b) => {
      if (b.assists !== a.assists) return b.assists - a.assists;
      if (b.shotAssists !== a.shotAssists) return b.shotAssists - a.shotAssists;
      return a.playerId - b.playerId;
    });

  return result;
}

module.exports = {
  assistCounts
};
