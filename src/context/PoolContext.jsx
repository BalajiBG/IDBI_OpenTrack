import { createContext, useContext, useState } from 'react'

const PoolContext = createContext()

const INITIAL_POOL = {
  totalPool: 1250000,
  borrowedAmount: 350000,
  idleFunds: 900000,
  utilizationRate: 28,
  activeContributors: 24,
  activeBorrowers: 8,
  contributorRate: 4.5,
  borrowerRate: 5.5,
  totalEarningsDistributed: 42500,
  bankRevenue: 18200,
  totalRepaid: 1500000,
}

export function PoolProvider({ children }) {
  const [pool, setPool] = useState(INITIAL_POOL)

  const addContribution = (amount) => {
    setPool(prev => ({
      ...prev,
      totalPool: prev.totalPool + amount,
      idleFunds: prev.idleFunds + amount,
      activeContributors: prev.activeContributors + 1,
      utilizationRate: Math.round((prev.borrowedAmount / (prev.totalPool + amount)) * 100),
    }))
  }

  const addLoan = (amount) => {
    setPool(prev => ({
      ...prev,
      borrowedAmount: prev.borrowedAmount + amount,
      idleFunds: prev.idleFunds - amount,
      activeBorrowers: prev.activeBorrowers + 1,
      utilizationRate: Math.round(((prev.borrowedAmount + amount) / prev.totalPool) * 100),
    }))
  }

  const recordRepayment = (amount, interest) => {
    setPool(prev => ({
      ...prev,
      borrowedAmount: prev.borrowedAmount - amount,
      idleFunds: prev.idleFunds + amount + interest,
      totalRepaid: prev.totalRepaid + amount + interest,
      bankRevenue: prev.bankRevenue + Math.round(interest * 0.18),
      utilizationRate: Math.round(((prev.borrowedAmount - amount) / prev.totalPool) * 100),
    }))
  }

  return (
    <PoolContext.Provider value={{ pool, addContribution, addLoan, recordRepayment }}>
      {children}
    </PoolContext.Provider>
  )
}

export function usePool() {
  const context = useContext(PoolContext)
  if (!context) throw new Error('usePool must be used within PoolProvider')
  return context
}
