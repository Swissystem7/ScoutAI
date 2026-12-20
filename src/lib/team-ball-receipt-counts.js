/**
 * Count ball receipt events per team.
 *
 * A ball receipt event is any event whose `type` string starts with
 * `'Ball Receipt'`. Only events with a truthy `team` value are counted.
 *
 * @param {unknown} events - Expected to be an array of event objects.
 * @returns {{team:string,receipts:number}[]} Sorted list of teams with receipt counts.
 *   Sorted by receipt count descending, then team name ascending.
 *   Returns an empty array for non‑array input.
 */
function teamBallReceiptCounts(events) {
  if (!Array.isArray(events)) return [];

  const counts = new Map(); // team -> receipt count

  for (const ev of events) {
    // Guard against malformed entries
    if (ev == null || typeof ev !== 'object') continue;
    const { team, type } = ev;
    if (typeof type !== 'string' || !type.startsWith('Ball Receipt')) continue;
    if (typeof team !== 'string' || team === '') continue;

    const prev = counts.get(team) ?? 0;
    counts.set(team, prev + 1);
  }

  const result = Array.from(counts, ([team, receipts]) => ({ team, receipts }));

  // Sort by receipts descending, then team name ascending
  result.sort((a, b) => {
    if (b.receipts !== a.receipts) return b.receipts - a.receipts;
    return a.team.localeCompare(b.team);
  });

  return result;
}

module.exports = {
  teamBallReceiptCounts
};
