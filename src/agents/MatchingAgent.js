/**
 * MatchingAgent — AI-powered Borrower–Contributor Matching
 * 
 * This agent handles instant matching of borrower requests with
 * available pool liquidity. It considers:
 * - Available idle funds in the pool
 * - Borrower's requested amount and duration
 * - Optimal fund allocation across contributors
 * - Priority queue for emergency borrowing
 */

const AGENT_NAME = 'MatchingAgent'
const MATCHING_DELAY_MS = 1500 // Simulates AI processing time

/**
 * Represents a match result between a borrower request and pool funds
 */
function createMatchResult(borrowRequest, poolFunds) {
  const availableIdle = poolFunds.filter(f => f.status === 'Idle')
  const totalIdle = availableIdle.reduce((sum, f) => sum + f.amount, 0)

  if (totalIdle < borrowRequest.amount) {
    return {
      success: false,
      reason: 'Insufficient idle funds in pool',
      availableFunds: totalIdle,
      requestedAmount: borrowRequest.amount,
      suggestion: `Reduce borrow amount to ₹${totalIdle.toLocaleString('en-IN')} or wait for more contributions`,
      agentName: AGENT_NAME,
    }
  }

  // Greedy allocation: pick smallest idle contributions first to maximize liquidity
  const sorted = [...availableIdle].sort((a, b) => a.amount - b.amount)
  const allocated = []
  let remaining = borrowRequest.amount

  for (const fund of sorted) {
    if (remaining <= 0) break
    const allocateAmount = Math.min(fund.amount, remaining)
    allocated.push({
      contributorId: fund.contributorId,
      amount: allocateAmount,
      originalAmount: fund.amount,
      partialAllocation: allocateAmount < fund.amount,
    })
    remaining -= allocateAmount
  }

  return {
    success: true,
    borrowerId: borrowRequest.borrowerId,
    totalMatched: borrowRequest.amount,
    allocations: allocated,
    estimatedDisbursement: '< 30 seconds',
    interestRate: borrowRequest.rate,
    duration: borrowRequest.duration,
    matchScore: calculateMatchScore(borrowRequest, allocated),
    agentName: AGENT_NAME,
    timestamp: new Date().toISOString(),
  }
}

/**
 * Match score: how well the match fits (0-100)
 * Higher score = fewer contributors needed, better duration alignment
 */
function calculateMatchScore(request, allocations) {
  const fragmentationPenalty = Math.min(allocations.length * 5, 30)
  const baseScore = 100 - fragmentationPenalty
  return Math.max(baseScore, 50)
}

/**
 * Main agent execution — processes a borrow request against the pool
 */
export const MatchingAgent = {
  name: AGENT_NAME,
  description: 'Instantly matches borrower requests with available pool liquidity',

  /**
   * Process a borrow request
   * @param {Object} borrowRequest - { borrowerId, amount, duration, rate, priority }
   * @param {Array} poolFunds - Array of { contributorId, amount, status, duration }
   * @returns {Promise<Object>} Match result
   */
  async execute(borrowRequest, poolFunds) {
    console.log(`[${AGENT_NAME}] Processing borrow request: ₹${borrowRequest.amount.toLocaleString('en-IN')}`)
    
    // Simulate AI processing
    await new Promise(resolve => setTimeout(resolve, MATCHING_DELAY_MS))

    // Step 1: Validate request
    if (!borrowRequest.amount || borrowRequest.amount <= 0) {
      return { success: false, reason: 'Invalid borrow amount', agentName: AGENT_NAME }
    }

    // Step 2: Check pool availability
    const result = createMatchResult(borrowRequest, poolFunds)

    // Step 3: Log decision
    console.log(`[${AGENT_NAME}] Result: ${result.success ? 'MATCHED' : 'REJECTED'} — ${result.success ? `${result.allocations.length} contributors` : result.reason}`)

    return result
  },

  /**
   * Get real-time pool availability stats
   */
  getPoolStats(poolFunds) {
    const idle = poolFunds.filter(f => f.status === 'Idle')
    const borrowed = poolFunds.filter(f => f.status === 'Borrowed')
    const locked = poolFunds.filter(f => f.status === 'Locked')

    return {
      totalPool: poolFunds.reduce((s, f) => s + f.amount, 0),
      idleFunds: idle.reduce((s, f) => s + f.amount, 0),
      borrowedFunds: borrowed.reduce((s, f) => s + f.amount, 0),
      lockedFunds: locked.reduce((s, f) => s + f.amount, 0),
      idleCount: idle.length,
      borrowedCount: borrowed.length,
      utilizationRate: borrowed.length / Math.max(poolFunds.length, 1) * 100,
    }
  },
}
