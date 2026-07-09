import { useState } from 'react'
import Header from '../components/Header'
import Collapsible from '../components/Collapsible'
import { RiskAgent } from '../agents/RiskAgent'
import { MatchingAgent } from '../agents/MatchingAgent'
import { usePool } from '../context/PoolContext'
import { useCustomer } from '../context/CustomerContext'
import './BorrowerDashboard.css'

function BorrowerDashboard() {
  const { pool, addLoan } = usePool()
  const { customer, insights } = useCustomer()
  const [showForm, setShowForm] = useState(false)
  const [hasFD] = useState(true)
  const [borrowAmount, setBorrowAmount] = useState('')
  const [borrowDuration, setBorrowDuration] = useState('30')
  const [agentProcessing, setAgentProcessing] = useState(false)
  const [agentResult, setAgentResult] = useState(null)
  const [loans, setLoans] = useState([
    {
      id: 1,
      amount: '75,000',
      dueDate: '2026-08-05',
      graceDays: 2,
      penalty: false,
      status: 'Active',
      rate: '5.5%',
    },
    {
      id: 2,
      amount: '30,000',
      dueDate: '2026-07-01',
      graceDays: 0,
      penalty: true,
      status: 'Overdue',
      rate: '7.5%',
    },
  ])

  const fdAmount = customer.fdDetails[0].amount
  const maxBorrow = Math.floor(fdAmount * 0.7)

  const handleBorrow = async (e) => {
    e.preventDefault()
    if (!borrowAmount) return
    
    setAgentProcessing(true)
    setAgentResult(null)

    // Step 1: Risk Assessment Agent
    const riskResult = await RiskAgent.assess(
      { id: 'B001', fdAmount: fdAmount, fdMaturity: '2026-08-15', accountAge: 3, latePayments: 0, defaultCount: 0 },
      { amount: Number(borrowAmount), duration: Number(borrowDuration), rate: 5.5 },
      { totalPool: pool.totalPool, utilization: pool.utilizationRate, activeLoans: loans.length }
    )

    if (!riskResult.approved) {
      setAgentResult({ type: 'risk', success: false, data: riskResult })
      setAgentProcessing(false)
      return
    }

    // Step 2: Matching Agent — find funds from pool
    const poolFunds = [
      { contributorId: 'C001', amount: 25000, status: 'Idle', duration: 90 },
      { contributorId: 'C002', amount: 50000, status: 'Idle', duration: 180 },
      { contributorId: 'C004', amount: 80000, status: 'Idle', duration: 60 },
      { contributorId: 'C005', amount: 35000, status: 'Idle', duration: 90 },
      { contributorId: 'C006', amount: 60000, status: 'Idle', duration: 180 },
    ]
    const matchResult = await MatchingAgent.execute(
      { borrowerId: 'B001', amount: Number(borrowAmount), duration: Number(borrowDuration), rate: 5.5, priority: 'normal' },
      poolFunds
    )

    if (!matchResult.success) {
      setAgentResult({ type: 'matching', success: false, data: matchResult })
      setAgentProcessing(false)
      return
    }

    // Both agents approved — create loan
    const newLoan = {
      id: loans.length + 1,
      amount: Number(borrowAmount).toLocaleString('en-IN'),
      dueDate: new Date(Date.now() + Number(borrowDuration) * 86400000).toISOString().split('T')[0],
      graceDays: 2,
      penalty: false,
      status: 'Active',
      rate: '5.5%',
    }
    setLoans([newLoan, ...loans])
    addLoan(Number(borrowAmount))
    setAgentResult({ type: 'success', success: true, risk: riskResult, match: matchResult })
    setBorrowAmount('')
    setShowForm(false)
    setAgentProcessing(false)
  }

  if (!hasFD) {
    return (
      <div className="borrower-page">
        <Header title="Borrower" />
        <div className="borrower-content">
          <div className="no-fd-card">
            <div className="no-fd-icon">📋</div>
            <h3 className="no-fd-title">FD Required to Borrow</h3>
            <p className="no-fd-text">You need an active Fixed Deposit to borrow from the CollectiFund pool. Create an FD to unlock borrowing.</p>
            <a href="#" className="no-fd-link">Create Fixed Deposit</a>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="borrower-page">
      <Header title="Borrower" />
      
      <div className="borrower-content">
        <Collapsible title="Your Fixed Deposit" icon="📄" defaultOpen={true} badge="Active">
          <div className="fd-details-grid">
            <div className="fd-detail-item">
              <span className="fd-detail-label">FD Amount</span>
              <span className="fd-detail-value">₹{customer.fdDetails[0].amount.toLocaleString('en-IN')}</span>
            </div>
            <div className="fd-detail-item">
              <span className="fd-detail-label">Eligible Borrow</span>
              <span className="fd-detail-value fd-detail-value-orange">₹{maxBorrow.toLocaleString('en-IN')}</span>
            </div>
            <div className="fd-detail-item">
              <span className="fd-detail-label">FD Maturity</span>
              <span className="fd-detail-value">{new Date(customer.fdDetails[0].maturityDate).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}</span>
            </div>
            <div className="fd-detail-item">
              <span className="fd-detail-label">FD Rate</span>
              <span className="fd-detail-value fd-detail-value-green">{customer.fdDetails[0].rate}% p.a.</span>
            </div>
          </div>
          <div className="eligibility-bar">
            <span className="eligibility-icon">💡</span>
            <span className="eligibility-text">CIBIL {customer.cibilScore} ({insights.riskProfile}) • Borrow up to 70% of FD at 5.5% p.a.</span>
          </div>
        </Collapsible>

        {/* Personalized Borrowing Insight */}
        <div className="borrow-insight-card">
          <div className="borrow-insight-row">
            <span className="borrow-insight-label">Your Borrow Capacity</span>
            <span className="borrow-insight-value">₹{insights.totalBorrowCapacity.toLocaleString('en-IN')}</span>
          </div>
          <div className="borrow-insight-row">
            <span className="borrow-insight-label">Currently Utilized</span>
            <span className="borrow-insight-value borrow-insight-orange">{insights.currentBorrowUtilization}%</span>
          </div>
          <div className="borrow-insight-row">
            <span className="borrow-insight-label">Available to Borrow</span>
            <span className="borrow-insight-value borrow-insight-green">₹{(insights.totalBorrowCapacity - customer.totalBorrowed).toLocaleString('en-IN')}</span>
          </div>
          <div className="borrow-insight-tip">
            {insights.currentBorrowUtilization < 30 
              ? `💡 Low utilization. With CIBIL ${customer.cibilScore}, you get instant approval up to ₹${(insights.totalBorrowCapacity - customer.totalBorrowed).toLocaleString('en-IN')}.`
              : insights.currentBorrowUtilization < 70
              ? `💡 Moderate utilization. Consider repaying your active loans (₹${customer.totalBorrowed.toLocaleString('en-IN')} outstanding) to free up more capacity.`
              : `⚠️ High utilization. Clear existing loans first to maintain your excellent repayment score (${customer.repaymentScore}%).`
            }
          </div>
        </div>

        {!showForm ? (
          <button className="borrow-btn" onClick={() => setShowForm(true)}>
            <span>🤝</span>
            Borrow from Pool
          </button>
        ) : (
          <form className="borrow-form" onSubmit={handleBorrow}>
            <h3 className="form-title">New Loan Request</h3>
            
            <div className="borrow-info-banner">
              <div className="borrow-info-item">
                <span className="borrow-info-icon">💰</span>
                <span className="borrow-info-text">Rate: <strong>5.5% p.a.</strong> — lower than personal loans</span>
              </div>
              <div className="borrow-info-item">
                <span className="borrow-info-icon">🔄</span>
                <span className="borrow-info-text">Auto-repay from savings on due date</span>
              </div>
              <div className="borrow-info-item">
                <span className="borrow-info-icon">🛡️</span>
                <span className="borrow-info-text">FD stays intact — deducted only if savings fails</span>
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">Borrow Amount (₹)</label>
              <input
                type="number"
                className="form-input"
                placeholder={`Max ₹${maxBorrow.toLocaleString('en-IN')}`}
                value={borrowAmount}
                onChange={(e) => setBorrowAmount(e.target.value)}
                max={maxBorrow}
                min="1000"
                required
              />
              <span className="form-hint">Maximum: ₹{maxBorrow.toLocaleString('en-IN')} (70% of FD)</span>
            </div>
            <div className="form-group">
              <label className="form-label">Duration</label>
              <select
                className="form-select"
                value={borrowDuration}
                onChange={(e) => setBorrowDuration(e.target.value)}
              >
                <option value="7">7 days</option>
                <option value="14">14 days</option>
                <option value="30">30 days</option>
                <option value="60">60 days</option>
                <option value="90">90 days</option>
              </select>
            </div>

            {borrowAmount && borrowDuration && (
              <div className="cost-disclosure">
                <span className="cost-disclosure-title">💰 Total Cost Summary</span>
                <div className="cost-disclosure-row">
                  <span>Principal</span>
                  <span>₹{Number(borrowAmount).toLocaleString('en-IN')}</span>
                </div>
                <div className="cost-disclosure-row">
                  <span>Interest ({borrowDuration} days @ 5.5% p.a.)</span>
                  <span>₹{Math.round(Number(borrowAmount) * 0.055 * Number(borrowDuration) / 365).toLocaleString('en-IN')}</span>
                </div>
                <div className="cost-disclosure-row cost-disclosure-total">
                  <span>Total Repayment</span>
                  <span>₹{(Number(borrowAmount) + Math.round(Number(borrowAmount) * 0.055 * Number(borrowDuration) / 365)).toLocaleString('en-IN')}</span>
                </div>
              </div>
            )}

            <div className="repay-auto-badge">
              <span className="repay-auto-icon">✅</span>
              <span className="repay-auto-text">Auto-repayment enabled from Savings Account → FD fallback</span>
            </div>

            <div className="form-actions">
              <button type="button" className="btn-cancel" onClick={() => setShowForm(false)}>
                Cancel
              </button>
              <button type="submit" className="btn-submit-orange" disabled={agentProcessing}>
                {agentProcessing ? '🤖 AI Processing...' : 'Confirm Borrow'}
              </button>
            </div>
          </form>
        )}

        {/* Agent Processing Indicator */}
        {agentProcessing && (
          <div className="agent-processing-card">
            <div className="agent-processing-spinner"></div>
            <div className="agent-processing-text">
              <h4>🤖 AI Agents Working</h4>
              <p>Risk assessment & fund matching in progress...</p>
            </div>
          </div>
        )}

        {/* Agent Result Display */}
        {agentResult && !agentProcessing && (
          <div className={`agent-result-card ${agentResult.success ? 'agent-result-success' : 'agent-result-failure'}`}>
            {agentResult.success ? (
              <>
                <div className="agent-result-header">✅ Loan Approved by AI Agents</div>
                <div className="agent-result-details">
                  <div className="agent-result-item">
                    <span>🛡️ Risk Score:</span>
                    <span>{agentResult.risk.riskScore}/100 ({agentResult.risk.riskCategory})</span>
                  </div>
                  <div className="agent-result-item">
                    <span>📋 Why Approved:</span>
                    <span>FD coverage {agentResult.risk.collateralCoverage}, clean history</span>
                  </div>
                  <div className="agent-result-item">
                    <span>🔗 Matched From:</span>
                    <span>{agentResult.match.allocations.length} contributors</span>
                  </div>
                  <div className="agent-result-item">
                    <span>⚡ Disbursement:</span>
                    <span>{agentResult.match.estimatedDisbursement}</span>
                  </div>
                </div>
                <div className="agent-result-appeal">
                  <span>Questions? Contact your branch or call 1800-209-4324</span>
                </div>
              </>
            ) : (
              <>
                <div className="agent-result-header">❌ {agentResult.type === 'risk' ? 'Risk Assessment Failed' : 'Fund Matching Failed'}</div>
                <p className="agent-result-reason">
                  {agentResult.data.reason || agentResult.data.suggestion || 'Request could not be processed'}
                </p>
                {agentResult.data.recommendations?.map((rec, i) => (
                  <div key={i} className="agent-result-recommendation">
                    💡 {rec.message}
                  </div>
                ))}
                <div className="agent-result-appeal">
                  <span>Disagree with this decision? Request manual review at your branch or call 1800-209-4324</span>
                </div>
              </>
            )}
          </div>
        )}

        <Collapsible title="Active Loans" icon="📋" badge={loans.length} defaultOpen={false}>
          <div className="loans-list">
            {loans.map((loan) => (
              <div key={loan.id} className="loan-item">
                <div className="loan-item-header">
                  <span className="loan-amount">₹{loan.amount}</span>
                  <span className={`badge ${loan.penalty ? 'badge-red' : 'badge-green'}`}>
                    <span className={`badge-dot ${loan.penalty ? 'badge-dot-red' : 'badge-dot-green'}`}></span>
                    {loan.status}
                  </span>
                </div>
                <div className="loan-details">
                  <div className="loan-detail">
                    <span className="loan-detail-label">Due Date</span>
                    <span className="loan-detail-value">{loan.dueDate}</span>
                  </div>
                  <div className="loan-detail">
                    <span className="loan-detail-label">Grace</span>
                    <span className={`loan-detail-value ${loan.graceDays === 0 ? 'loan-detail-value-warning' : ''}`}>
                      {loan.graceDays} days
                    </span>
                  </div>
                  <div className="loan-detail">
                    <span className="loan-detail-label">Rate</span>
                    <span className="loan-detail-value">{loan.rate}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </Collapsible>

        <Collapsible title="How Repayment Works" icon="✅" defaultOpen={true}>
          <div className="repay-explainer">
            <p className="repay-headline">Repayment is fully automatic. You don't have to do anything.</p>
            
            <div className="repay-flow">
              <div className="repay-step">
                <div className="repay-step-num">1</div>
                <div className="repay-step-content">
                  <span className="repay-step-title">Auto-debit from Savings</span>
                  <span className="repay-step-desc">On due date, repayment is automatically debited from your savings account. No action needed.</span>
                </div>
              </div>
              <div className="repay-step">
                <div className="repay-step-num">2</div>
                <div className="repay-step-content">
                  <span className="repay-step-title">Fallback: FD Auto-Deduction</span>
                  <span className="repay-step-desc">If savings balance is insufficient, the amount is deducted from your FD. Your FD stays active — only the loan amount is adjusted.</span>
                </div>
              </div>
              <div className="repay-step">
                <div className="repay-step-num">3</div>
                <div className="repay-step-content">
                  <span className="repay-step-title">2-Day Grace Period</span>
                  <span className="repay-step-desc">If auto-debit fails, you get 2 extra days to fund your account. No penalty during grace.</span>
                </div>
              </div>
            </div>

            <div className="repay-assurance">
              <span className="repay-assurance-icon">🛡️</span>
              <span className="repay-assurance-text">Zero manual effort. Zero missed payments. Your FD guarantees full protection for the pool.</span>
            </div>

            <div className="repay-penalty-note">
              <span className="repay-penalty-icon">⚠️</span>
              <div className="repay-penalty-content">
                <span className="repay-penalty-title">What if both fail?</span>
                <span className="repay-penalty-desc">After grace period, a 2-3% penalty applies and FD deduction is enforced. This is rare — 98% of loans repay automatically.</span>
              </div>
            </div>
          </div>
        </Collapsible>
      </div>
    </div>
  )
}

export default BorrowerDashboard
