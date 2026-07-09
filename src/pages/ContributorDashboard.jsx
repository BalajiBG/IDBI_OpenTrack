import { useState, useEffect } from 'react'
import Header from '../components/Header'
import Collapsible from '../components/Collapsible'
import { InterestAgent } from '../agents/InterestAgent'
import { usePool } from '../context/PoolContext'
import { useCustomer } from '../context/CustomerContext'
import './ContributorDashboard.css'

function ContributorDashboard() {
  const { pool, addContribution } = usePool()
  const { customer, insights } = useCustomer()
  const [amount, setAmount] = useState('')
  const [duration, setDuration] = useState('30')
  const [aiStrategy, setAiStrategy] = useState(null)
  const [loadingStrategy, setLoadingStrategy] = useState(false)
  const [contributions, setContributions] = useState([
    { id: 1, amount: '25,000', rawAmount: 25000, date: '2026-06-10', duration: '90 days', durationDays: 90, status: 'Idle', rate: '4.5%' },
    { id: 2, amount: '50,000', rawAmount: 50000, date: '2026-05-15', duration: '180 days', durationDays: 180, status: 'Earning', rate: '5.8%' },
    { id: 3, amount: '15,000', rawAmount: 15000, date: '2026-06-25', duration: '30 days', durationDays: 30, status: 'Locked', rate: '4.5%' },
  ])

  // Compute days left dynamically from date + duration
  const getDaysLeft = (startDate, durationDays) => {
    const end = new Date(startDate)
    end.setDate(end.getDate() + durationDays)
    const now = new Date()
    const diff = Math.ceil((end - now) / (1000 * 60 * 60 * 24))
    return Math.max(0, diff)
  }

  const totalContributed = contributions.reduce((sum, c) => sum + (c.rawAmount || 0), 0)
  const maxBorrow = Math.floor(customer.totalFDAmount * 0.7)

  const handleUnlock = (id) => {
    if (window.confirm('Withdraw this contribution early? You may forfeit partial earnings.')) {
      setContributions(contributions.filter(c => c.id !== id))
    }
  }

  const handleContribute = (e) => {
    e.preventDefault()
    if (!amount) return
    const numAmount = Number(amount)
    const newContribution = {
      id: contributions.length + 1,
      amount: numAmount.toLocaleString('en-IN'),
      rawAmount: numAmount,
      date: new Date().toISOString().split('T')[0],
      duration: `${duration} days`,
      durationDays: Number(duration),
      status: 'Idle',
      rate: '4.5%',
    }
    setContributions([newContribution, ...contributions])
    addContribution(numAmount)
    setAmount('')
    setDuration('30')
  }

  useEffect(() => {
    const fetchStrategy = async () => {
      setLoadingStrategy(true)
      const result = await InterestAgent.getStrategy(
        { id: 'C001', amount: totalContributed || 25000, duration: 90, joinDate: '2026-06-01' },
        { totalPool: pool.totalPool, borrowedAmount: pool.borrowedAmount, utilizationRate: pool.utilizationRate }
      )
      setAiStrategy(result)
      setLoadingStrategy(false)
    }
    fetchStrategy()
  }, [totalContributed, pool.utilizationRate])

  const getStatusClass = (status) => {
    switch (status) {
      case 'Idle': return 'badge-green'
      case 'Earning': return 'badge-orange'
      case 'Locked': return 'badge-red'
      default: return 'badge-green'
    }
  }

  const getDotClass = (status) => {
    switch (status) {
      case 'Idle': return 'badge-dot-green'
      case 'Earning': return 'badge-dot-orange'
      case 'Locked': return 'badge-dot-red'
      default: return 'badge-dot-green'
    }
  }

  return (
    <div className="contributor-page">
      <Header title="Contributor" />
      
      <div className="contributor-content">
        {/* Wealth Summary - always visible */}
        <div className="wealth-summary">
          <div className="wealth-summary-header">
            <span className="wealth-summary-greeting">Hi {customer.name.split(' ')[0]} 👋</span>
            <span className="wealth-summary-segment">{customer.segment}</span>
          </div>
          <div className="wealth-summary-stats">
            <div className="wealth-stat">
              <span className="wealth-stat-label">Total Invested</span>
              <span className="wealth-stat-value">₹{customer.totalContributed.toLocaleString('en-IN')}</span>
            </div>
            <div className="wealth-stat">
              <span className="wealth-stat-label">Earnings So Far</span>
              <span className="wealth-stat-value wealth-stat-green">+₹{customer.totalEarned.toLocaleString('en-IN')}</span>
            </div>
            <div className="wealth-stat">
              <span className="wealth-stat-label">Current Value</span>
              <span className="wealth-stat-value">{`₹${(customer.totalContributed + customer.totalEarned).toLocaleString('en-IN')}`}</span>
            </div>
          </div>
          <div className="wealth-growth-projection">
            <span className="wealth-growth-label">12-Month Projection (at current rate)</span>
            <div className="wealth-growth-bar">
              <div className="wealth-growth-fill" style={{ width: '45%' }}></div>
              <span className="wealth-growth-target">₹{Math.round((customer.totalContributed) * 1.045).toLocaleString('en-IN')}</span>
            </div>
            <span className="wealth-growth-note">Projected earnings: +₹{Math.round(customer.totalContributed * 0.045).toLocaleString('en-IN')}/year at 4.5%</span>
          </div>
        </div>

        {/* Need Money? - always visible */}
        <div className="need-money-card">
          <div className="need-money-header">
            <span className="need-money-icon">💸</span>
            <span className="need-money-title">Need Money?</span>
          </div>
          <div className="need-money-options">
            <div className="need-money-option">
              <span className="need-money-option-label">Withdraw Idle Funds</span>
              <span className="need-money-option-value">₹{contributions.filter(c => c.status === 'Idle').reduce((sum, c) => sum + (c.rawAmount || 0), 0).toLocaleString('en-IN')} available now</span>
            </div>
            <div className="need-money-option">
              <span className="need-money-option-label">Borrow Against FD</span>
              <span className="need-money-option-value">Up to ₹{maxBorrow.toLocaleString('en-IN')} @ 5.5%</span>
            </div>
          </div>
          <span className="need-money-note">Your contributions work for you AND stay accessible. Idle funds can be withdrawn instantly. Need more? Borrow against your FD in seconds.</span>
        </div>

        {/* Contribute to Pool - collapsible */}
        <Collapsible title="Contribute to Pool" icon="➕" defaultOpen={false}>
          <div className="interest-comparison-inline">
            <div className="interest-inline-item">
              <span className="interest-inline-label">Savings Rate</span>
              <span className="interest-inline-value interest-baseline">2.7%</span>
            </div>
            <span className="interest-inline-arrow">→</span>
            <div className="interest-inline-item interest-inline-highlight">
              <span className="interest-inline-label">CollectiFund Rate</span>
              <span className="interest-inline-value interest-pool">4.5%</span>
            </div>
            <span className="interest-inline-bonus">+67%</span>
          </div>
          <form className="contribute-form-inner" onSubmit={handleContribute}>
            <div className="form-group">
              <label className="form-label">Amount (₹)</label>
              <input
                type="number"
                className="form-input"
                placeholder="Enter amount (min ₹1,000)"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                min="1000"
                required
              />
            </div>
            <div className="form-group">
              <label className="form-label">Duration</label>
              <div className="duration-options">
                {['7', '14', '30', '90', '180'].map((d) => (
                  <button
                    type="button"
                    key={d}
                    className={`duration-chip ${duration === d ? 'duration-chip-active' : ''}`}
                    onClick={() => setDuration(d)}
                  >
                    {d} days
                  </button>
                ))}
              </div>
            </div>
            <div className="risk-disclosure">
              <span className="risk-disclosure-icon">ℹ️</span>
              <span className="risk-disclosure-text">Pool contributions are not Fixed Deposits. Returns depend on borrower demand. Your principal is protected by FD collateral of borrowers. Covered under DICGC up to ₹5L.</span>
            </div>
            <button type="submit" className="btn-submit">
              Confirm Contribution
            </button>
          </form>
        </Collapsible>

        {/* Active Contributions - collapsible */}
        <Collapsible title="Active Contributions" icon="📋" badge={contributions.length} defaultOpen={false}>
          <div className="contributions-list">
            {contributions.map((c) => (
              <div key={c.id} className="contribution-item">
                <div className="contribution-left">
                  <span className="contribution-amount">₹{c.amount}</span>
                  <span className="contribution-meta">{c.duration} • {getDaysLeft(c.date, c.durationDays || 90)} days left</span>
                </div>
                <div className="contribution-right">
                  <span className={`badge ${getStatusClass(c.status)}`}>
                    <span className={`badge-dot ${getDotClass(c.status)}`}></span>
                    {c.status}
                  </span>
                  <span className="contribution-rate">{c.rate} p.a.</span>
                </div>
                {c.status === 'Idle' && (
                  <button className="unlock-btn" onClick={() => handleUnlock(c.id)}>Withdraw Early</button>
                )}
              </div>
            ))}
          </div>
        </Collapsible>

        {/* AI Insights - collapsible */}
        <Collapsible title="AI Insights" icon="💡" defaultOpen={true}>
          {loadingStrategy && (
            <div className="ai-strategy-loading">
              <div className="ai-loading-spinner"></div>
              <span>Analyzing your portfolio...</span>
            </div>
          )}
          {aiStrategy && !loadingStrategy && (
            <div className="ai-insights">
              <div className="ai-insight-summary">
                <div className="ai-insight-stat">
                  <span className="ai-insight-stat-label">Your Earning Rate</span>
                  <span className="ai-insight-stat-value">{aiStrategy.rateBreakdown.currentBlendedRate}</span>
                </div>
                <div className="ai-insight-stat">
                  <span className="ai-insight-stat-label">Monthly Earnings</span>
                  <span className="ai-insight-stat-value ai-insight-stat-orange">₹{insights.poolEarningMonthly.toLocaleString('en-IN')}</span>
                </div>
              </div>

              <div className="ai-insight-section">
                <h4 className="ai-insight-section-title">🔍 Your Idle Money</h4>
                <p className="ai-insight-text">
                  Your savings balance is <strong>₹{customer.savingsBalance.toLocaleString('en-IN')}</strong>. 
                  After keeping 2 months expenses (₹{(customer.monthlyExpenses * 2).toLocaleString('en-IN')}) as buffer, 
                  you have <strong>₹{insights.safeContributionAmount.toLocaleString('en-IN')}</strong> idle — earning just ₹{insights.savingsEarningMonthly}/month in savings.
                </p>
              </div>

              <div className="ai-insight-section">
                <h4 className="ai-insight-section-title">⚡ Personalized Recommendation</h4>
                <p className="ai-insight-text">
                  With your monthly surplus of <strong>₹{insights.monthlySurplus.toLocaleString('en-IN')}</strong> (salary ₹{(customer.monthlySalaryCredit/1000).toFixed(0)}K - expenses ₹{(customer.monthlyExpenses/1000).toFixed(0)}K), 
                  you can safely contribute <strong>₹{Math.min(insights.safeContributionAmount, 75000).toLocaleString('en-IN')}</strong> for {insights.recommendedDuration > 90 ? '90' : '30'} days without impacting your lifestyle.
                </p>
              </div>

              <div className="ai-insight-section">
                <h4 className="ai-insight-section-title">📈 Earnings Comparison</h4>
                <p className="ai-insight-text">
                  Your ₹{customer.totalContributed.toLocaleString('en-IN')} in CollectiFund earns <strong>₹{insights.poolEarningMonthly}/month</strong> vs ₹{insights.savingsEarningMonthly}/month if left in savings. 
                  That's <strong>+₹{(insights.poolEarningMonthly - insights.savingsEarningMonthly).toLocaleString('en-IN')}/month extra</strong> — just by moving idle cash.
                </p>
              </div>

              <div className="ai-recommendations">
                <h4 className="ai-recommendations-title">🎯 Actions For You</h4>
                <div className="ai-rec-item ai-rec-high">
                  <span className="ai-rec-badge">Based on your balance</span>
                  <p className="ai-rec-text">Contribute ₹{Math.min(insights.safeContributionAmount, 50000).toLocaleString('en-IN')} for 90 days → earn ₹{Math.round(Math.min(insights.safeContributionAmount, 50000) * 0.045 * 90 / 365).toLocaleString('en-IN')}</p>
                </div>
                <div className="ai-rec-item ai-rec-medium">
                  <span className="ai-rec-badge">From monthly surplus</span>
                  <p className="ai-rec-text">Auto-contribute ₹{(insights.monthlySurplus * 0.3).toLocaleString('en-IN')}/month (30% of surplus) → build ₹{(insights.monthlySurplus * 0.3 * 6).toLocaleString('en-IN')} in 6 months</p>
                </div>
                {customer.cibilScore >= 700 && (
                  <div className="ai-rec-item ai-rec-low">
                    <span className="ai-rec-badge">Your CIBIL: {customer.cibilScore}</span>
                    <p className="ai-rec-text">Excellent credit history — you qualify for premium 5.8% rate on 180-day locks</p>
                  </div>
                )}
              </div>
            </div>
          )}
        </Collapsible>
      </div>
    </div>
  )
}

export default ContributorDashboard
