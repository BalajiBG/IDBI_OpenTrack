/**
 * InterestAgent — Pro-Rata Interest Calculation & Distribution
 * 
 * This agent handles:
 * - Real-time pro-rata interest calculation for all contributors
 * - Dynamic rate adjustment based on pool utilization
 * - Interest distribution at maturity
 * - Baseline vs. borrowed rate optimization
 * - Contributor earnings projection
 */

const AGENT_NAME = 'InterestAgent'
const CALCULATION_DELAY_MS = 1000

/**
 * Rate tiers based on pool utilization
 */
const RATE_TIERS = {
  idle: { min: 3.0, max: 3.5, label: 'Baseline (Idle)' },
  partiallyBorrowed: { min: 3.5, max: 4.5, label: 'Partial Utilization' },
  fullyBorrowed: { min: 4.5, max: 5.8, label: 'Full Utilization (Borrowed)' },
}

/**
 * Calculate individual contributor's share and earnings
 */
function calculateContributorEarnings(contributor, poolState, daysInPool) {
  const poolShare = contributor.amount / poolState.totalPool
  const utilizationShare = poolState.borrowedAmount / poolState.totalPool

  // Blended rate: weighted average of idle + borrowed portions
  const idleRate = RATE_TIERS.idle.max
  const borrowedRate = RATE_TIERS.fullyBorrowed.max
  const effectiveRate = (idleRate * (1 - utilizationShare)) + (borrowedRate * utilizationShare)

  // Pro-rata interest
  const annualInterest = contributor.amount * effectiveRate / 100
  const earnedInterest = Math.round(annualInterest * daysInPool / 365)

  // Comparison with savings
  const savingsRate = 2.7
  const savingsInterest = Math.round(contributor.amount * savingsRate / 100 * daysInPool / 365)
  const additionalEarning = earnedInterest - savingsInterest

  return {
    contributorId: contributor.id,
    amount: contributor.amount,
    poolShare: (poolShare * 100).toFixed(2),
    effectiveRate: effectiveRate.toFixed(2),
    daysInPool,
    earnedInterest,
    savingsComparison: {
      savingsRate: `${savingsRate}%`,
      savingsInterest,
      collectiFundRate: `${effectiveRate.toFixed(2)}%`,
      collectiFundInterest: earnedInterest,
      additionalEarning,
      percentageMore: ((additionalEarning / Math.max(savingsInterest, 1)) * 100).toFixed(0),
    },
  }
}

/**
 * Calculate optimal contribution strategy
 */
function suggestOptimalStrategy(contributor, poolState) {
  const suggestions = []

  // Duration optimization
  if (contributor.duration < 30) {
    suggestions.push({
      type: 'EXTEND_DURATION',
      message: 'Extending to 30+ days unlocks higher borrowed-rate earnings',
      potentialIncrease: '+0.5% effective rate',
    })
  }

  // Amount optimization
  if (contributor.amount < 50000 && poolState.utilizationRate > 50) {
    suggestions.push({
      type: 'INCREASE_AMOUNT',
      message: 'Pool utilization is high — additional contributions earn premium rates',
      potentialIncrease: `₹${Math.round(contributor.amount * 0.02 / 12).toLocaleString('en-IN')}/month more`,
    })
  }

  // Timing optimization
  if (poolState.utilizationRate > 60) {
    suggestions.push({
      type: 'GOOD_TIMING',
      message: 'Current pool demand is strong — your funds will likely be borrowed quickly',
      potentialIncrease: 'Immediate higher-rate earning',
    })
  }

  return suggestions
}

export const InterestAgent = {
  name: AGENT_NAME,
  description: 'Calculates pro-rata interest, optimizes contributor earnings, and distributes interest at maturity',

  /**
   * Calculate interest for all contributors
   * @param {Array} contributors - Array of { id, amount, joinDate, duration, status }
   * @param {Object} poolState - { totalPool, borrowedAmount, utilizationRate }
   * @returns {Promise<Object>} Interest calculations for all contributors
   */
  async calculateAll(contributors, poolState) {
    console.log(`[${AGENT_NAME}] Calculating interest for ${contributors.length} contributors`)

    await new Promise(resolve => setTimeout(resolve, CALCULATION_DELAY_MS))

    const now = new Date()
    const results = contributors.map(contributor => {
      const joinDate = new Date(contributor.joinDate)
      const daysInPool = Math.max(1, Math.ceil((now - joinDate) / (1000 * 60 * 60 * 24)))
      return calculateContributorEarnings(contributor, poolState, daysInPool)
    })

    const totalInterestPool = results.reduce((sum, r) => sum + r.earnedInterest, 0)
    const avgEffectiveRate = results.reduce((sum, r) => sum + parseFloat(r.effectiveRate), 0) / results.length

    console.log(`[${AGENT_NAME}] Total interest pool: ₹${totalInterestPool.toLocaleString('en-IN')} | Avg rate: ${avgEffectiveRate.toFixed(2)}%`)

    return {
      contributors: results,
      poolMetrics: {
        totalInterestGenerated: totalInterestPool,
        averageEffectiveRate: `${avgEffectiveRate.toFixed(2)}%`,
        highestEarner: results.reduce((max, r) => r.earnedInterest > max.earnedInterest ? r : max, results[0]),
        utilizationBonus: poolState.utilizationRate > 50 ? 'Active' : 'Inactive',
      },
      distributionSchedule: 'On contribution maturity or unlock',
      agentName: AGENT_NAME,
      timestamp: new Date().toISOString(),
    }
  },

  /**
   * Get personalized strategy for a single contributor
   * @param {Object} contributor - { id, amount, duration, joinDate }
   * @param {Object} poolState - Pool state
   */
  async getStrategy(contributor, poolState) {
    console.log(`[${AGENT_NAME}] Generating strategy for contributor ${contributor.id}`)

    await new Promise(resolve => setTimeout(resolve, 600))

    const now = new Date()
    const daysInPool = Math.max(1, Math.ceil((now - new Date(contributor.joinDate)) / (1000 * 60 * 60 * 24)))
    const earnings = calculateContributorEarnings(contributor, poolState, daysInPool)
    const suggestions = suggestOptimalStrategy(contributor, poolState)

    // Project 30-day forward earnings
    const projected30Days = calculateContributorEarnings(contributor, poolState, 30)

    return {
      currentEarnings: earnings,
      projectedNext30Days: projected30Days.earnedInterest,
      suggestions,
      rateBreakdown: {
        baselineRate: `${RATE_TIERS.idle.max}% (when idle)`,
        borrowedRate: `${RATE_TIERS.fullyBorrowed.max}% (when borrowed)`,
        currentBlendedRate: `${earnings.effectiveRate}%`,
      },
      agentName: AGENT_NAME,
      timestamp: new Date().toISOString(),
    }
  },
}
