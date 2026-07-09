/**
 * CollectiFund API Service Layer
 * 
 * This abstraction layer separates the frontend from the backend.
 * Currently uses local agent logic (Phase 1 - Demo).
 * 
 * For production (Phase 2+), replace implementations with real API calls:
 *   - REST APIs (Spring Boot / Node.js / Python)
 *   - gRPC for inter-service communication
 *   - Event-driven (Kafka/SQS) for async operations
 * 
 * ARCHITECTURE MIGRATION PATH:
 * ┌─────────────────────────────────────────────────────┐
 * │ Phase 1: Monolith (Current)                         │
 * │   Frontend → Local Agent Logic (in-browser)         │
 * ├─────────────────────────────────────────────────────┤
 * │ Phase 2: API Gateway                                │
 * │   Frontend → API Gateway → Backend Services         │
 * │   Swap: BASE_URL + fetch calls                      │
 * ├─────────────────────────────────────────────────────┤
 * │ Phase 3: Microservices                              │
 * │   Frontend → API Gateway → Individual Services      │
 * │   - Pool Service (contributions, pool state)        │
 * │   - Lending Service (loans, repayments)             │
 * │   - Risk Service (scoring, eligibility)             │
 * │   - Matching Service (fund allocation)              │
 * │   - Interest Service (calculations, payouts)        │
 * │   - Notification Service (alerts, SMS)              │
 * ├─────────────────────────────────────────────────────┤
 * │ Phase 4: Event-Driven                               │
 * │   Services communicate via event bus (Kafka)        │
 * │   - ContributionCreated → MatchingService           │
 * │   - LoanRequested → RiskService → MatchingService   │
 * │   - RepaymentReceived → PayoutService               │
 * └─────────────────────────────────────────────────────┘
 * 
 * EXTERNAL INTEGRATIONS (plug-in ready):
 * - CBS (Core Banking System) — account balance, FD details
 * - Payment Gateway — UPI, NEFT for disbursement
 * - KYC/eKYC — Aadhaar, PAN verification
 * - Credit Bureau — CIBIL score fetch
 * - DICGC — insurance coverage verification
 * - RBI Reporting — regulatory compliance feeds
 * - SMS/Email Gateway — notifications
 * - Analytics — transaction monitoring, fraud detection
 */

// Configuration — change this for production deployment
const CONFIG = {
  // Switch to real backend by changing this URL
  BASE_URL: import.meta.env.VITE_API_URL || null, // null = use local agents
  TIMEOUT: 10000,
  RETRY_COUNT: 3,
}

/**
 * Generic API client with retry and error handling
 * Unused in Phase 1 — activates when BASE_URL is set
 */
async function apiCall(endpoint, method = 'GET', body = null) {
  if (!CONFIG.BASE_URL) return null // Fall back to local agents

  const options = {
    method,
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${getAuthToken()}`,
    },
  }
  if (body) options.body = JSON.stringify(body)

  for (let attempt = 1; attempt <= CONFIG.RETRY_COUNT; attempt++) {
    try {
      const response = await fetch(`${CONFIG.BASE_URL}${endpoint}`, options)
      if (!response.ok) throw new Error(`API ${response.status}: ${response.statusText}`)
      return await response.json()
    } catch (err) {
      if (attempt === CONFIG.RETRY_COUNT) throw err
      await new Promise(r => setTimeout(r, 1000 * attempt))
    }
  }
}

function getAuthToken() {
  return localStorage.getItem('collectifund_token') || ''
}

/**
 * Pool Service — manages pool state
 * Production: connects to Pool Microservice
 */
export const PoolService = {
  getState: () => apiCall('/api/pool/state'),
  contribute: (amount, duration) => apiCall('/api/pool/contribute', 'POST', { amount, duration }),
  withdraw: (contributionId) => apiCall('/api/pool/withdraw', 'POST', { contributionId }),
}

/**
 * Lending Service — manages loans and repayments
 * Production: connects to Lending Microservice
 */
export const LendingService = {
  requestLoan: (amount, duration) => apiCall('/api/loans/request', 'POST', { amount, duration }),
  getActiveLoans: () => apiCall('/api/loans/active'),
  getRepaymentSchedule: (loanId) => apiCall(`/api/loans/${loanId}/schedule`),
}

/**
 * Risk Service — AI-powered risk assessment
 * Production: connects to Risk Microservice (Python ML model)
 */
export const RiskService = {
  assessBorrower: (borrowerData, loanRequest) => apiCall('/api/risk/assess', 'POST', { borrowerData, loanRequest }),
  getScoreBreakdown: (assessmentId) => apiCall(`/api/risk/${assessmentId}/breakdown`),
}

/**
 * Matching Service — fund allocation engine
 * Production: connects to Matching Microservice
 */
export const MatchingService = {
  findMatch: (loanRequest) => apiCall('/api/matching/execute', 'POST', loanRequest),
  getPoolLiquidity: () => apiCall('/api/matching/liquidity'),
}

/**
 * Notification Service — alerts and communications
 * Production: connects to SMS/Email gateway
 */
export const NotificationService = {
  sendAlert: (userId, type, message) => apiCall('/api/notifications/send', 'POST', { userId, type, message }),
}

/**
 * Integration Service — external system connectors
 * Production: connects to CBS, Credit Bureau, Payment Gateway
 */
export const IntegrationService = {
  // Core Banking System
  getAccountBalance: (accountId) => apiCall(`/api/integrations/cbs/balance/${accountId}`),
  getFDDetails: (fdId) => apiCall(`/api/integrations/cbs/fd/${fdId}`),
  
  // Credit Bureau
  getCIBILScore: (customerId) => apiCall(`/api/integrations/credit/cibil/${customerId}`),
  
  // Payment Gateway
  initiateDisbursement: (loanId, amount) => apiCall('/api/integrations/payments/disburse', 'POST', { loanId, amount }),
  initiateAutoDebit: (accountId, amount) => apiCall('/api/integrations/payments/auto-debit', 'POST', { accountId, amount }),
  
  // KYC
  verifyAadhaar: (aadhaarNumber) => apiCall('/api/integrations/kyc/aadhaar', 'POST', { aadhaarNumber }),
  verifyPAN: (panNumber) => apiCall('/api/integrations/kyc/pan', 'POST', { panNumber }),
}

export default CONFIG
