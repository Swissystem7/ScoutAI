/**
 * Count goalkeeper claim events per team.
 *
 * Input: an array of event objects, e.g.
 *   { type: 'Goal Keeper', keeperType: 'Claim', team: { name: 'Team A' } }
 *
 * Output: array of { team, claims } sorted by claims descending,
 * then team name ascending. Non‑array input returns [].
 *
 * Pure, deterministic, does not mutate its arguments.
 */
function teamKeeperClaims(events) {
  if (!Array.isArray(events)) return [];

  const counts = new Map();

  for (const ev of events) {
    if (
      ev &&
      typeof ev === 'object' &&
      ev.type === 'Goal Keeper' &&
      ev.keeperType === 'Claim' &&
      ev.team &&
      typeof ev.team.name === 'string' &&
      ev.team.name
    ) {
      const name = ev.team.name;
      counts.set(name, (counts.get(name) ?? 0) + 1);
    }
  }

  const result = Array.from(counts, ([team, claims]) => ({ team, claims }));
  result.sort((a, b) => {
    if (b.claims !== a.claims) return b.claims - a.claims;
    return a.team.localeCompare(b.team);
  });
  return result;
}

module.exports = {
  teamKeeperClaims
};
