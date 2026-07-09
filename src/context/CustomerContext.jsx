import { createContext, useContext, useState } from 'react'

const CustomerContext = createContext()

/**
 * Customer Profile — represents data the bank already has from CBS (Core Banking System)
 * In production, this would be fetched from the CBS/Account Service after login.
 * 
 * This enables:
 * - Personalized contribution nudges based on idle savings balance
 * - Smart borrow limits based on actual FD + account history
 * - Risk scoring using real repayment history
 * - AI insights that reference actual customer financial position
 */
const CUSTOMER_PROFILE = {
  // Identity
  id: 'CUST-10042891',
  name: 'Rajesh Kumar',
  branch: 'Koramangala, Bangalore',
  segment: 'Salaried',
  accountAge: 3.5, // years

  // Savings Account
  savingsBalance: 185000,
  avgMonthlyBalance: 142000,
  monthlySalaryCredit: 95000,
  monthlyExpenses: 62000,
  idleCash: 123000, // savings - (2 months expenses buffer)

  // Fixed Deposits
  fdDetails: [
    { id: 'FD-001', amount: 200000, rate: 6.5, maturityDate: '2026-08-15', status: 'Active' },
    { id: 'FD-002', amount: 100000, rate: 6.0, maturityDate: '2027-01-20', status: 'Active' },
  ],
  totalFDAmount: 300000,

  // Credit History (from CBS records)
  cibilScore: 742,
  latePayments: 0,
  defaultCount: 0,
  existingLoans: 0,

  // CollectiFund Activity
  totalContributed: 90000,
  activeContributions: 3,
  totalEarned: 1240,
  totalBorrowed: 105000,
  activeLoans: 2,
  repaymentScore: 98, // % on-time payments
}

export function CustomerProvider({ children }) {
  const [customer] = useState(CUSTOMER_PROFILE)

  // Derived insights the app can use for personalized guidance
  const insights = {
    // How much can the customer safely contribute without affecting lifestyle
    safeContributionAmount: Math.max(0, customer.idleCash - 50000), // keep ₹50K buffer
    
    // Recommended contribution duration based on FD maturity dates
    recommendedDuration: customer.fdDetails[0] 
      ? Math.min(180, Math.ceil((new Date(customer.fdDetails[0].maturityDate) - new Date()) / (1000 * 60 * 60 * 24)))
      : 90,
    
    // Max borrowing capacity based on pledged FD (primary FD)
    totalBorrowCapacity: Math.floor(customer.fdDetails[0].amount * 0.7),
    currentBorrowUtilization: Math.round((customer.totalBorrowed / (customer.fdDetails[0].amount * 0.7)) * 100),
    
    // Risk level for personalized messaging
    riskProfile: customer.cibilScore >= 750 ? 'Excellent' : customer.cibilScore >= 700 ? 'Good' : 'Fair',
    
    // Monthly surplus available for contribution
    monthlySurplus: customer.monthlySalaryCredit - customer.monthlyExpenses,
    
    // Can afford to contribute?
    canContribute: customer.idleCash > 50000,
    
    // Earnings comparison
    savingsEarningMonthly: Math.round(customer.savingsBalance * 0.027 / 12),
    poolEarningMonthly: Math.round(customer.totalContributed * 0.045 / 12),
  }

  return (
    <CustomerContext.Provider value={{ customer, insights }}>
      {children}
    </CustomerContext.Provider>
  )
}

export function useCustomer() {
  const context = useContext(CustomerContext)
  if (!context) throw new Error('useCustomer must be used within CustomerProvider')
  return context
}
