/**
 * Pure module estimating each team's possession share from event data.
 *
 * StatsBomb event conventions:
 *   - team: { name: '...' }
 *   - type: { name: '...' }
 *   - possession: number
 *   - duration: seconds (optional)
 *   - minute: number (optional)
 */

function isObject(value) {
  return value !== null && typeof value === 'object';
}

function teamName(event) {
  return isObject(event.team) && typeof event.team.name === 'string' && event.team.name ? event.team.name : null;
}

function eventDuration(event) {
  const d = event.duration;
  return typeof d === 'number' && Number.isFinite(d) && d >= 0 ? d : 0;
}

function finiteNumber(value) {
  return typeof value === 'number' && Number.isFinite(value) ? value : null;
}

/**
 * Estimate each team's possession share from event data.
 * @param {unknown} events
 * @returns {{ teams: object, totalSeconds: number }}
 */
function possessionShare(events) {
  const teamSeconds = new Map();
  let totalSeconds = 0;

  for (const event of Array.isArray(events) ? events : []) {
    if (!isObject(event)) continue;
    const team = teamName(event);
    if (!team) continue;

    const duration = eventDuration(event);
    const current = teamSeconds.get(team) || 0;
    teamSeconds.set(team, current + duration);
    totalSeconds += duration;
  }

  const teams = {};
  for (const [team, seconds] of teamSeconds.entries()) {
    const share = totalSeconds > 0 ? Math.round((seconds / totalSeconds) * 1000) / 1000 : 0;
    teams[team] = { seconds, share };
  }

  return { teams, totalSeconds };
}

/**
 * Bucket events by their minute field into consecutive periods of periodMinutes.
 * @param {unknown} events
 * @param {number} [periodMinutes=15]
 * @returns {Array<{ period: number, startMinute: number, shares: object }>}
 */
function possessionByPeriod(events, periodMinutes = 15) {
  const pm = finiteNumber(periodMinutes);
  const validPeriodMinutes = pm !== null && pm > 0 ? pm : 15;

  const validEvents = [];
  for (const event of Array.isArray(events) ? events : []) {
    if (!isObject(event)) continue;
    const team = teamName(event);
    if (!team) continue;

    const duration = eventDuration(event);
    const m = finiteNumber(event.minute);
    const minute = m !== null && m >= 0 ? m : 0;

    validEvents.push({ team, duration, minute });
  }

  if (validEvents.length === 0) {
    return [];
  }

  let minPeriodIndex = Number.POSITIVE_INFINITY;
  let maxPeriodIndex = Number.NEGATIVE_INFINITY;
  const periodMap = new Map();

  for (const event of validEvents) {
    const periodIndex = Math.floor(event.minute / validPeriodMinutes);
    if (periodIndex < minPeriodIndex) minPeriodIndex = periodIndex;
    if (periodIndex > maxPeriodIndex) maxPeriodIndex = periodIndex;

    if (!periodMap.has(periodIndex)) {
      periodMap.set(periodIndex, []);
    }
    periodMap.get(periodIndex).push({
      team: event.team,
      duration: event.duration
    });
  }

  const result = [];
  for (let pIndex = minPeriodIndex; pIndex <= maxPeriodIndex; pIndex++) {
    const periodEvents = periodMap.get(pIndex) || [];
    const shareResult = possessionShare(periodEvents.map((e) => ({ team: { name: e.team }, duration: e.duration })));
    const shares = {};
    for (const [team, data] of Object.entries(shareResult.teams)) {
      shares[team] = data.share;
    }

    result.push({
      period: pIndex + 1,
      startMinute: pIndex * validPeriodMinutes,
      shares
    });
  }

  return result;
}

module.exports = {
  possessionShare,
  possessionByPeriod
};
