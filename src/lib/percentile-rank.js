/**
 * Percentile ranks for player metrics within a comparison group.
 *
 * percentileRank(value, values) uses the midpoint rule:
 *   (count below + 0.5 * count equal) / n * 100
 * where n is the number of finite numeric entries in values.
 * Non-numeric entries in values are ignored. A non-numeric value
 * or an empty numeric set yields null.
 *
 * addPercentiles(players, metrics) computes that rank per metric,
 * optionally within opts.groupBy groups (for example 'position'),
 * and returns new player objects; inputs are never mutated.
 */

function isFiniteNumber(value) {
  return typeof value === 'number' && Number.isFinite(value);
}

function percentileRank(value, values, opts = {}) {
  const options = opts !== null && typeof opts === 'object' ? opts : {};
  const decimals = isFiniteNumber(options.decimals) ? options.decimals : 1;
  if (!isFiniteNumber(value)) return null;
  if (!Array.isArray(values)) return null;
  const numericValues = values.filter((entry) => isFiniteNumber(entry));
  const n = numericValues.length;
  if (n === 0) return null;
  let below = 0;
  let equal = 0;
  for (const entry of numericValues) {
    if (entry < value) below += 1;
    else if (entry === value) equal += 1;
  }
  let percentile = ((below + 0.5 * equal) / n) * 100;
  if (options.lowerIsBetter) percentile = 100 - percentile;
  const factor = 10 ** decimals;
  return Math.round(percentile * factor) / factor;
}

function addPercentiles(players, metrics, opts = {}) {
  if (!Array.isArray(players) || !Array.isArray(metrics)) return [];
  const options = opts !== null && typeof opts === 'object' ? opts : {};
  const groupBy = typeof options.groupBy === 'string' && options.groupBy ? options.groupBy : null;
  const validMetrics = metrics.filter((metric) => typeof metric?.field === 'string' && metric.field !== '');
  const result = players.map((player) => ({ ...player }));
  const groups = new Map();
  players.forEach((player, index) => {
    const key = groupBy !== null && player !== null && typeof player === 'object' ? player[groupBy] : '__all__';
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push(index);
  });
  for (const metric of validMetrics) {
    const field = metric.field;
    const percentileField = `${field}Percentile`;
    for (const indices of groups.values()) {
      const groupValues = indices.map((index) => {
        const player = players[index];
        return player !== null && typeof player === 'object' ? player[field] : undefined;
      });
      for (const index of indices) {
        const player = players[index];
        const value = player !== null && typeof player === 'object' ? player[field] : undefined;
        const percentileOptions = { lowerIsBetter: Boolean(metric.lowerIsBetter) };
        if (isFiniteNumber(options.decimals)) percentileOptions.decimals = options.decimals;
        result[index][percentileField] = percentileRank(value, groupValues, percentileOptions);
      }
    }
  }
  return result;
}

module.exports = {
  percentileRank,
  addPercentiles
};
