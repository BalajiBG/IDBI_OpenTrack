/**
 * RiskAgent — AI-powered Risk Assessment & Eligibility
 * 
 * This agent evaluates borrower risk before approving a loan.
 * It considers:
 * - FD collateral adequacy
 * - Borrower's repayment history
 * - Current pool health
 * - Regulatory compliance (RBI norms)
 * - Concentration risk (single borrower exposure)
 */

const AGENT_NAME = 'RiskAgent'
const PROCESSING_DELAY_MS = 2000

/**
 * Risk scoring model
 * Factors: FD coverage, history, amount ratio, duration
 */
function computeRiskScore(borrower, loanRequest, poolState) {
  let score = 100 // Start perfect, deduct for risks

  // FD Coverage Factor (0-30 points deduction)
  const coverageRatio = borrower.fdAmount / loanRequest.amount
  if (coverageRatio < 1.3) score -= 30
  else if (coverageRatio < 1.5) score -= 15
  else if (coverageRatio < 2.0) score -= 5

  // Repayment History Factor (0-25 points deduction)
  if (borrower.defaultCount > 0) score -= 25
  else if (borrower.latePayments > 2) score -= 15
  else if (borrower.latePayments > 0) score -= 5

  // Pool Concentration Factor (0-20 points deduction)
  const concentrationRatio = loanRequest.amount / poolState.totalPool
  if (concentrationRatio > 0.3) score -= 20
  else if (concentrationRatio > 0.15) score -= 10

  // Duration Factor (0-15 points deduction)
  if (loanRequest.duration > 90) score -= 15
  else if (loanRequest.duration > 60) score -= 8
  else if (loanRequest.duration > 30) score -= 3

  // Amount relative to FD limit (0-10 points deduction)
  const limitRatio = loanRequest.amount / (borrower.fdAmount * 0.7)
  if (limitRatio > 0.95) score -= 10
  else if (limitRatio > 0.8) score -= 5

  return Math.max(score, 0)
}

function getRiskCategory(score) {
  if (score >= 80) return { level: 'LOW', color: 'green', approved: true }
  if (score >= 60) return { level: 'MEDIUM', color: 'orange', approved: true }
  if (score >= 40) return { level: 'HIGH', color: 'red', approved: false }
  return { level: 'CRITICAL', color: 'red', approved: false }
}

function generateRecommendations(score, borrower, loanRequest) {
  const recommendations = []

  if (score < 80) {
    if (loanRequest.amount > borrower.fdAmount * 0.5) {
      recommendations.push({
        type: 'REDUCE_AMOUNT',
        message: `Consider reducing loan to ₹${Math.floor(borrower.fdAmount * 0.5).toLocaleString('en-IN')} (50% of FD)`,
        impact: '+10 risk score',
      })
    }
    if (loanRequest.duration > 30) {
      recommendations.push({
        type: 'REDUCE_DURATION',
        message: 'Shorter duration (≤30 days) reduces risk exposure',
        impact: '+8 risk score',
      })
    }
    if (borrower.latePayments > 0) {
      recommendations.push({
        type: 'HISTORY_WARNING',
        message: `${borrower.latePayments} late payment(s) on record — maintain timely repayment`,
        impact: 'Improves future scores',
      })
    }
  }

  return recommendations
}

export const RiskAgent = {
  name: AGENT_NAME,
  description: 'Evaluates borrower eligibility, computes risk score, and approves/rejects loan requests',

  /**
   * Assess risk for a loan request
   * @param {Object} borrower - { id, fdAmount, fdMaturity, accountAge, latePayments, defaultCount }
   * @param {Object} loanRequest - { amount, duration, rate }
   * @param {Object} poolState - { totalPool, utilization, activeLoans }
   * @returns {Promise<Object>} Risk assessment result
   */
  async assess(borrower, loanRequest, poolState) {
    console.log(`[${AGENT_NAME}] Assessing risk for borrower ${borrower.id}: ₹${loanRequest.amount.toLocaleString('en-IN')}`)

    await new Promise(resolve => setTimeout(resolve, PROCESSING_DELAY_MS))

    // Step 1: Eligibility check
    const eligibility = this.checkEligibility(borrower, loanRequest)
    if (!eligibility.eligible) {
      return {
        approved: false,
        reason: eligibility.reason,
        riskScore: 0,
        riskCategory: 'INELIGIBLE',
        agentName: AGENT_NAME,
        timestamp: new Date().toISOString(),
      }
    }

    // Step 2: Compute risk score
    const riskScore = computeRiskScore(borrower, loanRequest, poolState)
    const riskCategory = getRiskCategory(riskScore)

    // Step 3: Generate recommendations
    const recommendations = generateRecommendations(riskScore, borrower, loanRequest)

    // Step 4: Determine approval with conditions
    const conditions = []
    if (riskCategory.level === 'MEDIUM') {
      conditions.push('Auto-repayment from FD must be enabled')
      conditions.push('Maximum grace period: 1 day (reduced)')
    }

    console.log(`[${AGENT_NAME}] Score: ${riskScore}/100 | Category: ${riskCategory.level} | Approved: ${riskCategory.approved}`)

    return {
      approved: riskCategory.approved,
      riskScore,
      riskCategory: riskCategory.level,
      riskColor: riskCategory.color,
      collateralCoverage: `${((borrower.fdAmount / loanRequest.amount) * 100).toFixed(0)}%`,
      maxApprovedAmount: Math.floor(borrower.fdAmount * 0.7),
      conditions,
      recommendations,
      factors: {
        fdCoverage: borrower.fdAmount > loanRequest.amount * 1.5 ? 'Strong' : 'Adequate',
        repaymentHistory: borrower.defaultCount === 0 ? 'Clean' : 'Concerns',
        poolConcentration: (loanRequest.amount / poolState.totalPool * 100).toFixed(1) + '%',
        durationRisk: loanRequest.duration <= 30 ? 'Low' : 'Moderate',
      },
      agentName: AGENT_NAME,
      timestamp: new Date().toISOString(),
    }
  },

  /**
   * Basic eligibility check (hard rules)
   */
  checkEligibility(borrower, loanRequest) {
    if (!borrower.fdAmount || borrower.fdAmount <= 0) {
      return { eligible: false, reason: 'No active Fixed Deposit found' }
    }
    if (loanRequest.amount > borrower.fdAmount * 0.7) {
      return { eligible: false, reason: `Amount exceeds 70% FD limit (max: ₹${Math.floor(borrower.fdAmount * 0.7).toLocaleString('en-IN')})` }
    }
    if (borrower.defaultCount > 2) {
      return { eligible: false, reason: 'Multiple defaults on record — borrowing suspended' }
    }
    if (loanRequest.duration > 180) {
      return { eligible: false, reason: 'Duration exceeds maximum 180 days' }
    }
    return { eligible: true }
  },
}
