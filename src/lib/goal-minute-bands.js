/**
 * Group goal events into fifteen‑minute bands.
 *
 * Input: an array of event objects, each possibly containing:
 *   { type: 'Shot', outcome: 'Goal', minute: <number> }
 *
 * Output: an array of six objects, each with:
 *   { band: '<label>', goals: <count> }
 * where the labels are:
 *   '0-14', '15-29', '30-44', '45-59', '60-74', '75+'
 *
 * Behaviour:
 *   - Non‑array input is treated as an empty match (all counts zero).
 *   - Only events with type === 'Shot' and outcome === 'Goal' are counted.
 *   - The minute must be a finite, non‑negative number; otherwise the event is ignored.
 *   - The function is pure – it never mutates its arguments.
 */

const PITCH_LENGTH = 120; // retained for consistency with other lib files (unused here)

function finiteNumber(value) {
  return typeof value === 'number' && Number.isFinite(value) ? value : null;
}

/** Return the band label for a given minute (0‑14, 15‑29, …, 75+). */
function bandLabel(minute) {
  if (minute < 15) return '0-14';
  if (minute < 30) return '15-29';
  if (minute < 45) return '30-44';
  if (minute < 60) return '45-59';
  if (minute < 75) return '60-74';
  return '75+';
}

/** Create the empty result array – six bands in the required order. */
function emptyBands() {
  return [
    { band: '0-14', goals: 0 },
    { band: '15-29', goals: 0 },
    { band: '30-44', goals: 0 },
    { band: '45-59', goals: 0 },
    { band: '60-74', goals: 0 },
    { band: '75+', goals: 0 }
  ];
}

/**
 * Group goal events into fifteen‑minute bands.
 *
 * @param {unknown} events
 * @returns {{ band: string, goals: number }[]}
 */
function goalMinuteBands(events) {
  const result = emptyBands();

  // Guard against non‑array input.
  if (!Array.isArray(events)) {
    return result;
  }

  for (const ev of events) {
    // Basic shape checks.
    if (!ev || typeof ev !== 'object') continue;
    if (ev.type !== 'Shot' || ev.outcome !== 'Goal') continue;

    const minute = finiteNumber(ev.minute);
    if (minute === null || minute < 0) continue;

    const label = bandLabel(minute);
    // Find the matching band object (there are only six, linear search is fine).
    const bandObj = result.find((b) => b.band === label);
    if (bandObj) {
      bandObj.goals += 1;
    }
  }

  return result;
}

module.exports = {
  goalMinuteBands
};
