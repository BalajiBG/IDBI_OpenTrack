/**
 * IdleFundAgent — Autonomous Idle Fund Optimization
 * 
 * This agent continuously monitors idle funds in the pool and
 * automatically deploys them into optimal short-term instruments:
 * - Treasury Bills (safest, lower yield)
 * - Short-term Deposits (moderate yield)
 * - Liquidity Buffer (instant access, lowest yield)
 * 
 * It also handles instant recall when a borrower request arrives.
 */

const AGENT_NAME = 'IdleFundAgent'
const OPTIMIZATION_DELAY_MS = 1800

/**
 * Instrument profiles
 */
const INSTRUMENTS = {
  treasuryBills: {
    name: 'Treasury Bills',
    yield: 3.8,
    riskLevel: 'Very Low',
    liquidity: 'T+1',
    minAmount: 100000,
    recallTime: '1 day',
  },
  shortTermDeposits: {
    name: 'Short-term Deposits',
    yield: 4.2,
    riskLevel: 'Low',
    liquidity: 'T+0 to T+1',
    minAmount: 50000,
    recallTime: 'Instant to 1 day',
  },
  liquidityBuffer: {
    name: 'Liquidity Buffer',
    yield: 2.5,
    riskLevel: 'None',
    liquidity: 'Instant',
    minAmount: 10000,
    recallTime: 'Instant',
  },
}

/**
 * Optimal allocation strategy based on pool state
 */
function computeOptimalAllocation(idleAmount, poolState) {
  const { utilizationRate, pendingRequests, avgBorrowSize } = poolState

  // High utilization: keep more in liquidity buffer for instant recall
  if (utilizationRate > 70) {
    return {
      treasuryBills: 0.2,
      shortTermDeposits: 0.3,
      liquidityBuffer: 0.5,
      strategy: 'HIGH_LIQUIDITY',
      reason: 'High pool utilization — prioritizing instant access',
    }
  }

  // Medium utilization: balanced allocation
  if (utilizationRate > 40) {
    return {
      treasuryBills: 0.35,
      shortTermDeposits: 0.35,
      liquidityBuffer: 0.3,
      strategy: 'BALANCED',
      reason: 'Moderate utilization — balanced yield and liquidity',
    }
  }

  // Low utilization: maximize yield
  return {
    treasuryBills: 0.45,
    shortTermDeposits: 0.35,
    liquidityBuffer: 0.2,
    strategy: 'YIELD_MAXIMIZED',
    reason: 'Low utilization — maximizing returns on idle funds',
  }
}

/**
 * Calculate projected earnings from deployment
 */
function projectEarnings(allocation, idleAmount, daysProjection = 30) {
  const tbEarning = (idleAmount * allocation.treasuryBills * INSTRUMENTS.treasuryBills.yield / 100) * (daysProjection / 365)
  const sdEarning = (idleAmount * allocation.shortTermDeposits * INSTRUMENTS.shortTermDeposits.yield / 100) * (daysProjection / 365)
  const lbEarning = (idleAmount * allocation.liquidityBuffer * INSTRUMENTS.liquidityBuffer.yield / 100) * (daysProjection / 365)

  return {
    treasuryBillsEarning: Math.round(tbEarning),
    shortTermDepositsEarning: Math.round(sdEarning),
    liquidityBufferEarning: Math.round(lbEarning),
    totalProjectedEarning: Math.round(tbEarning + sdEarning + lbEarning),
    effectiveYield: ((tbEarning + sdEarning + lbEarning) / idleAmount * 365 / daysProjection * 100).toFixed(2),
    projectionDays: daysProjection,
  }
}

export const IdleFundAgent = {
  name: AGENT_NAME,
  description: 'Autonomously optimizes idle fund deployment across treasury bills, deposits, and liquidity buffers',

  /**
   * Optimize idle fund deployment
   * @param {number} idleAmount - Total idle funds in pool
   * @param {Object} poolState - { utilizationRate, pendingRequests, avgBorrowSize }
   * @returns {Promise<Object>} Deployment recommendation
   */
  async optimize(idleAmount, poolState) {
    console.log(`[${AGENT_NAME}] Optimizing deployment for ₹${idleAmount.toLocaleString('en-IN')} idle funds`)

    await new Promise(resolve => setTimeout(resolve, OPTIMIZATION_DELAY_MS))

    if (idleAmount < 10000) {
      return {
        success: false,
        reason: 'Idle amount below minimum deployment threshold (₹10,000)',
        agentName: AGENT_NAME,
      }
    }

    // Step 1: Compute optimal allocation
    const allocation = computeOptimalAllocation(idleAmount, poolState)

    // Step 2: Calculate amounts
    const deployment = {
      treasuryBills: Math.round(idleAmount * allocation.treasuryBills),
      shortTermDeposits: Math.round(idleAmount * allocation.shortTermDeposits),
      liquidityBuffer: Math.round(idleAmount * allocation.liquidityBuffer),
    }

    // Step 3: Project earnings
    const earnings = projectEarnings(allocation, idleAmount, 30)

    // Step 4: Recall readiness assessment
    const instantRecallable = deployment.liquidityBuffer + deployment.shortTermDeposits * 0.5
    const recallReadiness = (instantRecallable / idleAmount * 100).toFixed(0)

    console.log(`[${AGENT_NAME}] Strategy: ${allocation.strategy} | Effective Yield: ${earnings.effectiveYield}%`)

    return {
      success: true,
      strategy: allocation.strategy,
      strategyReason: allocation.reason,
      allocation: {
        treasuryBills: { ...INSTRUMENTS.treasuryBills, allocated: deployment.treasuryBills, percentage: (allocation.treasuryBills * 100).toFixed(0) },
        shortTermDeposits: { ...INSTRUMENTS.shortTermDeposits, allocated: deployment.shortTermDeposits, percentage: (allocation.shortTermDeposits * 100).toFixed(0) },
        liquidityBuffer: { ...INSTRUMENTS.liquidityBuffer, allocated: deployment.liquidityBuffer, percentage: (allocation.liquidityBuffer * 100).toFixed(0) },
      },
      projectedEarnings: earnings,
      recallReadiness: `${recallReadiness}% instantly recallable`,
      baselineInterestForContributors: '3.5%',
      agentName: AGENT_NAME,
      timestamp: new Date().toISOString(),
    }
  },

  /**
   * Handle instant recall when borrower request arrives
   * @param {number} amountNeeded - Amount to recall from deployed funds
   * @param {Object} currentDeployment - Current allocation state
   */
  async recall(amountNeeded, currentDeployment) {
    console.log(`[${AGENT_NAME}] Recall triggered: ₹${amountNeeded.toLocaleString('en-IN')} needed`)

    // Priority: Liquidity Buffer > Short-term > Treasury Bills
    let recalled = 0
    const recallPlan = []

    // 1. Pull from liquidity buffer (instant)
    const fromBuffer = Math.min(amountNeeded, currentDeployment.liquidityBuffer)
    if (fromBuffer > 0) {
      recalled += fromBuffer
      recallPlan.push({ source: 'Liquidity Buffer', amount: fromBuffer, time: 'Instant' })
    }

    // 2. Pull from short-term deposits (instant to T+1)
    if (recalled < amountNeeded) {
      const fromST = Math.min(amountNeeded - recalled, currentDeployment.shortTermDeposits)
      if (fromST > 0) {
        recalled += fromST
        recallPlan.push({ source: 'Short-term Deposits', amount: fromST, time: '< 1 hour' })
      }
    }

    // 3. Pull from treasury bills (T+1)
    if (recalled < amountNeeded) {
      const fromTB = Math.min(amountNeeded - recalled, currentDeployment.treasuryBills)
      if (fromTB > 0) {
        recalled += fromTB
        recallPlan.push({ source: 'Treasury Bills', amount: fromTB, time: '1 business day' })
      }
    }

    return {
      success: recalled >= amountNeeded,
      totalRecalled: recalled,
      shortfall: Math.max(0, amountNeeded - recalled),
      recallPlan,
      estimatedTime: recallPlan.length > 0 ? recallPlan[recallPlan.length - 1].time : 'N/A',
      agentName: AGENT_NAME,
    }
  },
}
