/**
 * IDBI CollectiFund — Agentic Workflows
 * 
 * These agents simulate intelligent automation within the banking app.
 * Each agent operates autonomously on specific workflows:
 * 
 * 1. MatchingAgent — Matches borrower requests with pool liquidity
 * 2. RiskAgent — Assesses borrower risk and eligibility
 * 3. IdleFundAgent — Optimizes deployment of idle funds
 * 4. RepaymentAgent — Monitors repayments, triggers penalties/auto-deductions
 * 5. InterestAgent — Calculates pro-rata interest for contributors
 */

export { MatchingAgent } from './MatchingAgent'
export { RiskAgent } from './RiskAgent'
export { IdleFundAgent } from './IdleFundAgent'
export { RepaymentAgent } from './RepaymentAgent'
export { InterestAgent } from './InterestAgent'
