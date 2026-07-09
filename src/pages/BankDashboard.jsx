import { useState } from 'react'
import Header from '../components/Header'
import Collapsible from '../components/Collapsible'
import { usePool } from '../context/PoolContext'
import './BankDashboard.css'

function BankDashboard() {
  const { pool } = usePool()
  const [contributorRate, setContributorRate] = useState(4.5)
  const [borrowerRate, setBorrowerRate] = useState(5.5)
  const [maxBorrowPct, setMaxBorrowPct] = useState(70)
  const [maxDuration, setMaxDuration] = useState(90)
  const [gracePeriod, setGracePeriod] = useState(2)
  const [penaltyRate, setPenaltyRate] = useState(2.5)
  const [treasuryPct, setTreasuryPct] = useState(40)
  const [shortTermPct, setShortTermPct] = useState(35)
  const [liquidityPct, setLiquidityPct] = useState(25)

  const bankSpread = (borrowerRate - contributorRate).toFixed(1)

  // Pool operations data
  const poolStats = {
    totalPool: 1250000,
    totalContributed: 1850000,
    totalBorrowed: 350000,
    totalRepaid: 1500000,
    repaymentPool: 980000,
    pendingPayouts: 3,
    activeContributors: 24,
    activeBorrowers: 8,
    idleFundsPct: 62,
    utilizationRate: 28,
    totalEarningsDistributed: 42500,
    bankRevenue: 18200,
  }

  const recentRepayments = [
    { id: 'R001', borrower: 'B004', amount: 25000, date: '2026-07-08', status: 'Received', method: 'Savings Auto-Debit' },
    { id: 'R002', borrower: 'B002', amount: 30000, date: '2026-07-07', status: 'Received', method: 'Savings Auto-Debit' },
    { id: 'R003', borrower: 'B005', amount: 50000, date: '2026-07-06', status: 'Received', method: 'FD Deduction' },
    { id: 'R004', borrower: 'B003', amount: 45000, date: '2026-07-05', status: 'Received', method: 'Savings Auto-Debit' },
  ]

  const contributorPayouts = [
    { id: 'P001', contributor: 'C008', principal: 40000, earnings: 540, tenure: '90 days', maturity: '2026-07-08', payout: '2026-07-09', status: 'Paid' },
    { id: 'P002', contributor: 'C003', principal: 15000, earnings: 120, tenure: '30 days', maturity: '2026-07-09', payout: '2026-07-10', status: 'Scheduled' },
    { id: 'P003', contributor: 'C011', principal: 60000, earnings: 1450, tenure: '180 days', maturity: '2026-07-12', payout: '2026-07-13', status: 'Scheduled' },
  ]

  const fundCycle = {
    inflowsThisWeek: 215000,
    outflowsThisWeek: 175000,
    netPosition: 40000,
    repaymentsDueNext7Days: 3,
    payoutsDueNext7Days: 2,
    repaymentPoolHealth: 'Healthy',
  }

  return (
    <div className="bank-page">
      <Header title="Bank Admin" />
      
      <div className="bank-content">
        {/* Pool Overview */}
        <Collapsible title="Pool Overview" icon="🏦" defaultOpen={true}>
          <div className="bank-overview-grid">
            <div className="bank-overview-stat">
              <span className="bank-overview-label">Total Pool</span>
              <span className="bank-overview-value">₹{(pool.totalPool / 100000).toFixed(1)}L</span>
            </div>
            <div className="bank-overview-stat">
              <span className="bank-overview-label">Utilization</span>
              <span className="bank-overview-value bank-overview-value-orange">{pool.utilizationRate}%</span>
            </div>
            <div className="bank-overview-stat">
              <span className="bank-overview-label">Contributors</span>
              <span className="bank-overview-value bank-overview-value-green">{pool.activeContributors}</span>
            </div>
            <div className="bank-overview-stat">
              <span className="bank-overview-label">Borrowers</span>
              <span className="bank-overview-value bank-overview-value-orange">{pool.activeBorrowers}</span>
            </div>
            <div className="bank-overview-stat">
              <span className="bank-overview-label">Idle Funds</span>
              <span className="bank-overview-value">{Math.round((pool.idleFunds / pool.totalPool) * 100)}%</span>
            </div>
            <div className="bank-overview-stat">
              <span className="bank-overview-label">Bank Revenue</span>
              <span className="bank-overview-value bank-overview-value-green">₹{pool.bankRevenue.toLocaleString('en-IN')}</span>
            </div>
          </div>
        </Collapsible>

        {/* Fund Cycle Health */}
        <Collapsible title="Fund Cycle Health" icon="🔄" defaultOpen={true}>
          <div className="fund-cycle">
            <div className="fund-cycle-row">
              <div className="fund-cycle-item fund-cycle-inflow">
                <span className="fund-cycle-label">Inflows (7d)</span>
                <span className="fund-cycle-value">+₹2,15,000</span>
              </div>
              <div className="fund-cycle-item fund-cycle-outflow">
                <span className="fund-cycle-label">Outflows (7d)</span>
                <span className="fund-cycle-value">-₹1,75,000</span>
              </div>
            </div>
            <div className="fund-cycle-net">
              <span className="fund-cycle-net-label">Net Position</span>
              <span className="fund-cycle-net-value">+₹40,000</span>
            </div>
            <div className="fund-cycle-upcoming">
              <div className="fund-cycle-upcoming-item">
                <span className="fund-cycle-upcoming-icon">📥</span>
                <span className="fund-cycle-upcoming-text">Repayments due next 7 days</span>
                <span className="fund-cycle-upcoming-count">{fundCycle.repaymentsDueNext7Days}</span>
              </div>
              <div className="fund-cycle-upcoming-item">
                <span className="fund-cycle-upcoming-icon">📤</span>
                <span className="fund-cycle-upcoming-text">Contributor payouts due</span>
                <span className="fund-cycle-upcoming-count">{fundCycle.payoutsDueNext7Days}</span>
              </div>
            </div>
            <div className="fund-cycle-health">
              <span className="fund-cycle-health-icon">✅</span>
              <span className="fund-cycle-health-text">Repayment pool: <strong>{fundCycle.repaymentPoolHealth}</strong> — sufficient funds to pay all maturing contributors on T+1</span>
            </div>
          </div>
        </Collapsible>

        {/* Repayments Received */}
        <Collapsible title="Repayments Received" icon="📥" badge={recentRepayments.length} defaultOpen={false}>
          <div className="admin-list">
            {recentRepayments.map((r) => (
              <div key={r.id} className="admin-list-item">
                <div className="admin-list-left">
                  <span className="admin-list-primary">₹{r.amount.toLocaleString('en-IN')}</span>
                  <span className="admin-list-secondary">{r.borrower} • {r.date}</span>
                </div>
                <div className="admin-list-right">
                  <span className="admin-list-badge admin-list-badge-green">{r.status}</span>
                  <span className="admin-list-meta">{r.method}</span>
                </div>
              </div>
            ))}
          </div>
          <div className="admin-summary-bar">
            <span>Total Repaid (Lifetime):</span>
            <strong>₹15,00,000</strong>
          </div>
        </Collapsible>

        {/* Contributor Payouts */}
        <Collapsible title="Contributor Payouts" icon="📤" badge={contributorPayouts.length} defaultOpen={false}>
          <div className="payout-explainer">
            <span className="payout-explainer-icon">ℹ️</span>
            <span className="payout-explainer-text">Contributors receive principal + earnings on T+1 (one day after tenure ends), provided the repayment pool has sufficient funds from borrower repayments.</span>
          </div>
          <div className="admin-list">
            {contributorPayouts.map((p) => (
              <div key={p.id} className="admin-list-item">
                <div className="admin-list-left">
                  <span className="admin-list-primary">₹{(p.principal + p.earnings).toLocaleString('en-IN')}</span>
                  <span className="admin-list-secondary">{p.contributor} • {p.tenure} • Matured: {p.maturity}</span>
                </div>
                <div className="admin-list-right">
                  <span className={`admin-list-badge ${p.status === 'Paid' ? 'admin-list-badge-green' : 'admin-list-badge-orange'}`}>{p.status}</span>
                  <span className="admin-list-meta">Payout: {p.payout}</span>
                </div>
              </div>
            ))}
          </div>
          <div className="admin-summary-bar">
            <span>Total Earnings Distributed:</span>
            <strong>₹42,500</strong>
          </div>
        </Collapsible>

        {/* Payout Logic Insights */}
        <Collapsible title="Payout Logic" icon="🧠" defaultOpen={false}>
          <div className="payout-logic">
            <div className="payout-logic-step">
              <div className="payout-logic-num">1</div>
              <div className="payout-logic-content">
                <span className="payout-logic-title">Borrower repays on/before due date</span>
                <span className="payout-logic-desc">Auto-debited from savings. If savings insufficient, deducted from FD collateral.</span>
              </div>
            </div>
            <div className="payout-logic-step">
              <div className="payout-logic-num">2</div>
              <div className="payout-logic-content">
                <span className="payout-logic-title">Funds land in Repayment Pool</span>
                <span className="payout-logic-desc">Repaid amounts are held in a separate repayment pool earmarked for contributor payouts.</span>
              </div>
            </div>
            <div className="payout-logic-step">
              <div className="payout-logic-num">3</div>
              <div className="payout-logic-content">
                <span className="payout-logic-title">Contributor tenure matures</span>
                <span className="payout-logic-desc">On maturity date, system checks repayment pool sufficiency for next-day payout.</span>
              </div>
            </div>
            <div className="payout-logic-step">
              <div className="payout-logic-num">4</div>
              <div className="payout-logic-content">
                <span className="payout-logic-title">T+1 Payout (Principal + Earnings)</span>
                <span className="payout-logic-desc">If repayment pool has sufficient funds, contributor receives full payout next day. If not, payout is queued until next borrower repayment.</span>
              </div>
            </div>
            <div className="payout-logic-note">
              <span className="payout-logic-note-icon">💡</span>
              <span className="payout-logic-note-text">The bank maintains a liquidity buffer (25% of idle funds) to guarantee T+1 payouts even during low repayment periods.</span>
            </div>
          </div>
        </Collapsible>

        {/* Rule Engine */}
        <Collapsible title="Rule Engine" icon="⚙️" defaultOpen={true}>
          <div className="rule-engine">
            <div className="rule-engine-header">
              <span className="rule-engine-status">● All Rules Active</span>
              <span className="rule-engine-count">18 rules enforced</span>
            </div>

            <div className="rule-category">
              <h4 className="rule-category-title">🔒 Liquidity Protection</h4>
              <div className="rule-entry">
                <span className="rule-entry-name">Min Liquidity Buffer</span>
                <span className="rule-entry-value">25% of pool always liquid</span>
              </div>
              <div className="rule-entry">
                <span className="rule-entry-name">Max Pool Utilization</span>
                <span className="rule-entry-value">Never exceed 75% lent out</span>
              </div>
              <div className="rule-entry">
                <span className="rule-entry-name">Payout Reserve</span>
                <span className="rule-entry-value">T+1 payout funds earmarked 24h before maturity</span>
              </div>
              <div className="rule-entry">
                <span className="rule-entry-name">Emergency Freeze</span>
                <span className="rule-entry-value">Halt new loans if liquidity &lt; 15%</span>
              </div>
            </div>

            <div className="rule-category">
              <h4 className="rule-category-title">🤝 Matching Rules</h4>
              <div className="rule-entry">
                <span className="rule-entry-name">Borrow Limit</span>
                <span className="rule-entry-value">Max 70% of borrower's FD</span>
              </div>
              <div className="rule-entry">
                <span className="rule-entry-name">Duration Cap</span>
                <span className="rule-entry-value">Loan ≤ shortest contributor tenure in match</span>
              </div>
              <div className="rule-entry">
                <span className="rule-entry-name">Split Matching</span>
                <span className="rule-entry-value">1 loan can pull from max 5 contributors</span>
              </div>
              <div className="rule-entry">
                <span className="rule-entry-name">No Self-Lending</span>
                <span className="rule-entry-value">Borrower ≠ matched contributor</span>
              </div>
            </div>

            <div className="rule-category">
              <h4 className="rule-category-title">💰 Repayment & Payout</h4>
              <div className="rule-entry">
                <span className="rule-entry-name">Auto-Debit Priority</span>
                <span className="rule-entry-value">Savings → FD Collateral (in order)</span>
              </div>
              <div className="rule-entry">
                <span className="rule-entry-name">Grace Period</span>
                <span className="rule-entry-value">2 days post due date (no penalty)</span>
              </div>
              <div className="rule-entry">
                <span className="rule-entry-name">Penalty Trigger</span>
                <span className="rule-entry-value">Day 3: +2% → Day 7: +3% + FD deduction</span>
              </div>
              <div className="rule-entry">
                <span className="rule-entry-name">Contributor Payout</span>
                <span className="rule-entry-value">T+1 only if repayment pool ≥ payout amount</span>
              </div>
              <div className="rule-entry">
                <span className="rule-entry-name">Queued Payout</span>
                <span className="rule-entry-value">If pool insufficient, pay on next repayment inflow</span>
              </div>
            </div>

            <div className="rule-category">
              <h4 className="rule-category-title">🛡️ Risk Guardrails</h4>
              <div className="rule-entry">
                <span className="rule-entry-name">Max Single Exposure</span>
                <span className="rule-entry-value">No borrower &gt; 10% of total pool</span>
              </div>
              <div className="rule-entry">
                <span className="rule-entry-name">Repeat Borrower Cool-off</span>
                <span className="rule-entry-value">7 days gap between consecutive loans</span>
              </div>
              <div className="rule-entry">
                <span className="rule-entry-name">Default Blacklist</span>
                <span className="rule-entry-value">2+ defaults → blocked for 90 days</span>
              </div>
              <div className="rule-entry">
                <span className="rule-entry-name">FD Maturity Guard</span>
                <span className="rule-entry-value">Loan due date must be &lt; FD maturity date</span>
              </div>
            </div>

            <div className="rule-category">
              <h4 className="rule-category-title">📈 Sustainability & Revenue</h4>
              <div className="rule-entry">
                <span className="rule-entry-name">Min Bank Spread</span>
                <span className="rule-entry-value">Borrower rate - Contributor rate ≥ 0.8%</span>
              </div>
              <div className="rule-entry">
                <span className="rule-entry-name">Idle Fund Deployment</span>
                <span className="rule-entry-value">Idle &gt; 30 days → auto-deploy to T-Bills</span>
              </div>
              <div className="rule-entry">
                <span className="rule-entry-name">Rate Auto-Adjust</span>
                <span className="rule-entry-value">If utilization &gt; 60%, contributor rate +0.3%</span>
              </div>
            </div>
          </div>
        </Collapsible>

        {/* Rate Management */}
        <Collapsible title="Rate Management" icon="📊" defaultOpen={false}>
          <div className="slider-group">
            <div className="slider-header">
              <span className="slider-label">Contributor Rate</span>
              <span className="slider-value">{contributorRate.toFixed(1)}%</span>
            </div>
            <input
              type="range"
              className="slider-input"
              min="3"
              max="5"
              step="0.1"
              value={contributorRate}
              onChange={(e) => setContributorRate(Number(e.target.value))}
            />
          </div>
          <div className="slider-group">
            <div className="slider-header">
              <span className="slider-label">Borrower Rate</span>
              <span className="slider-value slider-value-orange">{borrowerRate.toFixed(1)}%</span>
            </div>
            <input
              type="range"
              className="slider-input slider-input-orange"
              min="5"
              max="7"
              step="0.1"
              value={borrowerRate}
              onChange={(e) => setBorrowerRate(Number(e.target.value))}
            />
          </div>
          <div className="bank-spread">
            <span className="bank-spread-label">Bank Spread:</span>
            <span className="bank-spread-value">{bankSpread}%</span>
          </div>
        </Collapsible>

        {/* Rules Configuration */}
        <Collapsible title="Rules Configuration" icon="⚙️" defaultOpen={false}>
          <div className="slider-group">
            <div className="slider-header">
              <span className="slider-label">Max Borrow % of FD</span>
              <span className="slider-value">{maxBorrowPct}%</span>
            </div>
            <input
              type="range"
              className="slider-input"
              min="50"
              max="70"
              step="5"
              value={maxBorrowPct}
              onChange={(e) => setMaxBorrowPct(Number(e.target.value))}
            />
          </div>
          <div className="slider-group">
            <div className="slider-header">
              <span className="slider-label">Max Duration (days)</span>
              <span className="slider-value">{maxDuration}</span>
            </div>
            <input
              type="range"
              className="slider-input"
              min="7"
              max="180"
              step="1"
              value={maxDuration}
              onChange={(e) => setMaxDuration(Number(e.target.value))}
            />
          </div>
          <div className="slider-group">
            <div className="slider-header">
              <span className="slider-label">Grace Period (days)</span>
              <span className="slider-value">{gracePeriod}</span>
            </div>
            <input
              type="range"
              className="slider-input"
              min="1"
              max="5"
              step="1"
              value={gracePeriod}
              onChange={(e) => setGracePeriod(Number(e.target.value))}
            />
          </div>
          <div className="slider-group">
            <div className="slider-header">
              <span className="slider-label">Penalty Rate</span>
              <span className="slider-value slider-value-orange">{penaltyRate.toFixed(1)}%</span>
            </div>
            <input
              type="range"
              className="slider-input slider-input-orange"
              min="2"
              max="3"
              step="0.1"
              value={penaltyRate}
              onChange={(e) => setPenaltyRate(Number(e.target.value))}
            />
          </div>
        </Collapsible>

        {/* Compliance Panel */}
        <Collapsible title="Compliance" icon="🛡️" defaultOpen={false}>
          <div className="compliance-panel">
            <div className="compliance-item">
              <span className="compliance-icon">✅</span>
              <span className="compliance-text">RBI Guidelines</span>
              <span className="compliance-status compliance-status-pass">Compliant</span>
            </div>
            <div className="compliance-item">
              <span className="compliance-icon">✅</span>
              <span className="compliance-text">KYC Verification</span>
              <span className="compliance-status compliance-status-pass">100%</span>
            </div>
            <div className="compliance-item">
              <span className="compliance-icon">✅</span>
              <span className="compliance-text">AML Screening</span>
              <span className="compliance-status compliance-status-pass">Passed</span>
            </div>
            <div className="compliance-item">
              <span className="compliance-icon">⚠️</span>
              <span className="compliance-text">Risk Score</span>
              <span className="compliance-status compliance-status-warn">Low-Med</span>
            </div>
            <div className="compliance-item">
              <span className="compliance-icon">✅</span>
              <span className="compliance-text">Deposit Insurance (DICGC)</span>
              <span className="compliance-status compliance-status-pass">Covered</span>
            </div>
          </div>
        </Collapsible>

        {/* Idle Fund Deployment */}
        <Collapsible title="Idle Fund Deployment" icon="💰" defaultOpen={false}>
          <div className="idle-funds-section">
            <div className="idle-fund-item">
              <span className="idle-fund-label">Treasury Bills</span>
              <div className="idle-fund-bar">
                <div className="idle-fund-fill idle-fund-fill-green" style={{ width: `${treasuryPct}%` }}></div>
              </div>
              <span className="idle-fund-percentage">{treasuryPct}%</span>
            </div>
            <div className="idle-fund-item">
              <span className="idle-fund-label">Short-term Deposits</span>
              <div className="idle-fund-bar">
                <div className="idle-fund-fill idle-fund-fill-orange" style={{ width: `${shortTermPct}%` }}></div>
              </div>
              <span className="idle-fund-percentage">{shortTermPct}%</span>
            </div>
            <div className="idle-fund-item">
              <span className="idle-fund-label">Liquidity Buffer</span>
              <div className="idle-fund-bar">
                <div className="idle-fund-fill idle-fund-fill-blue" style={{ width: `${liquidityPct}%` }}></div>
              </div>
              <span className="idle-fund-percentage">{liquidityPct}%</span>
            </div>
          </div>
        </Collapsible>
      </div>
    </div>
  )
}

export default BankDashboard
