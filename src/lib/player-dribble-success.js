/**
 * Compute dribble success statistics per player.
 *
 * playerDribbleSuccess(events) expects an array of event objects with the shape:
 *   { player: string, type: string, completed: boolean }
 *
 * Only events whose `type` equals "dribble" (case‑insensitive) are considered.
 * An event is ignored if:
 *   - `player` is missing, not a string, or an empty string
 *   - `completed` is missing or not a boolean
 *   - `type` is not "dribble"
 *
 * The function returns an array of objects:
 *   { player, attempted, completed, successRate }
 *
 * `attempted` is the number of valid dribble events for the player.
 * `completed` is the number of those events where `completed === true`.
 * `successRate` = completed / attempted, rounded to three decimal places.
 *
 * The result is sorted by descending `successRate`; ties are broken by
 * ascending alphabetical order of `player`.  The input array is never mutated.
 *
 * @param {unknown} events
 * @returns {{player:string, attempted:number, completed:number, successRate:number}[]}
 */
"use strict";

function playerDribbleSuccess(events) {
  if (!Array.isArray(events)) return [];

  const stats = new Map(); // player -> { attempted, completed }

  for (const ev of events) {
    if (
      ev == null ||
      typeof ev !== "object" ||
      typeof ev.type !== "string" ||
      typeof ev.player !== "string" ||
      ev.player.trim() === "" ||
      typeof ev.completed !== "boolean"
    ) {
      continue; // ignore malformed events
    }

    if (ev.type.toLowerCase() !== "dribble") continue;

    const player = ev.player;
    const entry = stats.get(player) || { attempted: 0, completed: 0 };
    entry.attempted += 1;
    if (ev.completed) entry.completed += 1;
    stats.set(player, entry);
  }

  const result = [];
  for (const [player, { attempted, completed }] of stats.entries()) {
    const rate = Math.round((completed / attempted) * 1000) / 1000;
    result.push({ player, attempted, completed, successRate: rate });
  }

  result.sort((a, b) => {
    if (b.successRate !== a.successRate) return b.successRate - a.successRate;
    return a.player < b.player ? -1 : a.player > b.player ? 1 : 0;
  });

  return result;
}

module.exports = { playerDribbleSuccess };
