/**
 * Formats secondary or tertiary metric values based on custom game config format functions.
 * 
 * @param {number} value - Metric value
 * @param {Object} metricConfig - Metric configuration object
 * @returns {string} Formatted metric string
 */
export function formatMetricValue(value, metricConfig) {
  if (value === undefined || value === null || isNaN(value)) {
    return "0";
  }
  if (metricConfig && typeof metricConfig.format === 'function') {
    return metricConfig.format(value);
  }
  return String(value);
}

/**
 * Comparator to sort players on a game-specific leaderboard.
 * Dynamically ranks players:
 * 1. Primary metric (score) descending (higher is better).
 * 2. Secondary metric using game-specific comparator (higher is better, etc.).
 * 3. Tertiary metric using game-specific comparator (higher is better, etc.).
 * 4. Tie-breaker: lower player ID first (ascending).
 * 
 * @param {Object} p1 - First player
 * @param {Object} p2 - Second player
 * @param {Object} gameConfig - Selected game configuration
 * @returns {number} Comparison result (-1, 0, or 1)
 */
export function comparePlayersDynamic(p1, p2, gameConfig) {
  // 1. Primary metric: score (descending, high to low)
  if (p1.score !== p2.score) {
    return p2.score - p1.score;
  }

  // 2. Secondary metric tie-breaker using custom gameConfig comparison
  if (gameConfig && gameConfig.secondaryMetric) {
    const val1 = p1.secondary;
    const val2 = p2.secondary;
    
    if (val1 !== val2) {
      return gameConfig.secondaryMetric.compare(val1, val2);
    }
  }

  // 3. Tertiary metric tie-breaker using custom gameConfig comparison
  if (gameConfig && gameConfig.tertiaryMetric) {
    const val1 = p1.tertiary;
    const val2 = p2.tertiary;
    
    if (val1 !== val2) {
      return gameConfig.tertiaryMetric.compare(val1, val2);
    }
  }

  // 4. Final tie-breaker: lower player ID comes first (ascending order)
  return p1.id - p2.id;
}
