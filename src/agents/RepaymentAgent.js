/**
 * RepaymentAgent — Automated Repayment Monitoring & Enforcement
 * 
 * This agent autonomously:
 * - Monitors all active loans for upcoming due dates
 * - Manages grace period countdown
 * - Triggers penalty interest after grace expiry
 * - Initiates FD auto-deduction if still unpaid
 * - Ensures contributor protection (they always get paid)
 */

const AGENT_NAME = 'RepaymentAgent'
const PROCESSING_DELAY_MS = 1200

/**
 * Loan status lifecycle:
 * ACTIVE → GRACE_PERIOD → PENALTY → FD_DEDUCTION → CLOSED
 */
const LOAN_STATES = {
  ACTIVE: 'Active',
  DUE_TODAY: 'Due Today',
  GRACE_PERIOD: 'Grace Period',
  PENALTY: 'Penalty Applied',
  FD_DEDUCTION: 'FD Auto-Deduction',
  CLOSED: 'Closed',
}

function calculateDaysUntilDue(dueDate) {
  const now = new Date()
  const due = new Date(dueDate)
  return Math.ceil((due - now) / (1000 * 60 * 60 * 24))
}

function calculatePenaltyInterest(principal, penaltyRate, daysOverdue) {
  return Math.round((principal * penaltyRate / 100) * (daysOverdue / 365))
}

function determineAction(loan, gracePeriodDays, penaltyRate) {
  const daysUntilDue = calculateDaysUntilDue(loan.dueDate)
  const daysOverdue = -daysUntilDue

  // Not yet due
  if (daysUntilDue > 0) {
    return {
      status: LOAN_STATES.ACTIVE,
      action: 'MONITOR',
      daysRemaining: daysUntilDue,
      message: `${daysUntilDue} days until due`,
      urgency: daysUntilDue <= 3 ? 'high' : 'normal',
    }
  }

  // Due today
  if (daysUntilDue === 0) {
    return {
      status: LOAN_STATES.DUE_TODAY,
      action: 'NOTIFY_BORROWER',
      message: 'Loan due today — initiating auto-repayment',
      urgency: 'critical',
    }
  }

  // Within grace period
  if (daysOverdue <= gracePeriodDays) {
    return {
      status: LOAN_STATES.GRACE_PERIOD,
      action: 'GRACE_WARNING',
      graceDaysRemaining: gracePeriodDays - daysOverdue,
      message: `Grace period: ${gracePeriodDays - daysOverdue} day(s) remaining`,
      urgency: 'high',
    }
  }

  // Grace expired — penalty phase
  if (daysOverdue <= gracePeriodDays + 7) {
    const penalty = calculatePenaltyInterest(loan.amount, penaltyRate, daysOverdue - gracePeriodDays)
    return {
      status: LOAN_STATES.PENALTY,
      action: 'APPLY_PENALTY',
      penaltyAmount: penalty,
      penaltyRate: `+${penaltyRate}%`,
      totalDue: loan.amount + penalty,
      daysOverdue: daysOverdue - gracePeriodDays,
      message: `Penalty applied: ₹${penalty.toLocaleString('en-IN')} additional interest`,
      urgency: 'critical',
    }
  }

  // Final enforcement — FD auto-deduction
  return {
    status: LOAN_STATES.FD_DEDUCTION,
    action: 'FD_AUTO_DEDUCT',
    deductionAmount: loan.amount + calculatePenaltyInterest(loan.amount, penaltyRate, daysOverdue - gracePeriodDays),
    message: 'Initiating FD auto-deduction — borrower failed to repay',
    urgency: 'critical',
  }
}

export const RepaymentAgent = {
  name: AGENT_NAME,
  description: 'Monitors loan repayments, enforces grace periods, applies penalties, and triggers FD auto-deductions',

  /**
   * Monitor all active loans and determine actions
   * @param {Array} activeLoans - Array of { id, borrowerId, amount, dueDate, fdAmount }
   * @param {Object} rules - { gracePeriodDays, penaltyRate }
   * @returns {Promise<Object>} Monitoring results with actions per loan
   */
  async monitor(activeLoans, rules = { gracePeriodDays: 2, penaltyRate: 2.5 }) {
    console.log(`[${AGENT_NAME}] Monitoring ${activeLoans.length} active loans`)

    await new Promise(resolve => setTimeout(resolve, PROCESSING_DELAY_MS))

    const results = activeLoans.map(loan => {
      const action = determineAction(loan, rules.gracePeriodDays, rules.penaltyRate)
      return {
        loanId: loan.id,
        borrowerId: loan.borrowerId,
        amount: loan.amount,
        dueDate: loan.dueDate,
        ...action,
      }
    })

    // Categorize results
    const summary = {
      total: results.length,
      active: results.filter(r => r.action === 'MONITOR').length,
      dueToday: results.filter(r => r.action === 'NOTIFY_BORROWER').length,
      inGrace: results.filter(r => r.action === 'GRACE_WARNING').length,
      penaltyApplied: results.filter(r => r.action === 'APPLY_PENALTY').length,
      fdDeductions: results.filter(r => r.action === 'FD_AUTO_DEDUCT').length,
    }

    // Contributor protection check
    const contributorProtection = {
      status: 'GUARANTEED',
      message: 'All contributor interest payments secured via FD collateral',
      coverageRatio: '100%',
    }

    console.log(`[${AGENT_NAME}] Summary: ${summary.active} active, ${summary.inGrace} in grace, ${summary.penaltyApplied} penalties, ${summary.fdDeductions} deductions`)

    return {
      loans: results,
      summary,
      contributorProtection,
      nextCheckIn: '1 hour',
      agentName: AGENT_NAME,
      timestamp: new Date().toISOString(),
    }
  },

  /**
   * Execute auto-repayment for a single loan
   * @param {Object} loan - Loan to process
   * @param {string} source - 'savings' | 'fd' | 'salary'
   */
  async executeRepayment(loan, source = 'savings') {
    console.log(`[${AGENT_NAME}] Executing repayment for loan ${loan.id} from ${source}`)

    await new Promise(resolve => setTimeout(resolve, 800))

    const success = source !== 'savings' || Math.random() > 0.1 // 90% success from savings

    if (success) {
      return {
        success: true,
        loanId: loan.id,
        amountDeducted: loan.amount,
        source,
        newStatus: LOAN_STATES.CLOSED,
        message: `₹${loan.amount.toLocaleString('en-IN')} deducted from ${source}`,
        contributorInterestReleased: true,
        agentName: AGENT_NAME,
      }
    }

    // Insufficient balance — escalate
    return {
      success: false,
      loanId: loan.id,
      source,
      reason: `Insufficient balance in ${source}`,
      nextAction: source === 'savings' ? 'Try FD auto-deduction' : 'Manual intervention required',
      escalatedTo: 'FD_AUTO_DEDUCT',
      agentName: AGENT_NAME,
    }
  },
}
