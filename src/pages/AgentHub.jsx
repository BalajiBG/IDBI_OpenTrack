import { useState, useEffect, useRef } from 'react'
import Header from '../components/Header'
import Collapsible from '../components/Collapsible'
import { MatchingAgent } from '../agents/MatchingAgent'
import { RiskAgent } from '../agents/RiskAgent'
import { IdleFundAgent } from '../agents/IdleFundAgent'
import { RepaymentAgent } from '../agents/RepaymentAgent'
import { InterestAgent } from '../agents/InterestAgent'
import './AgentHub.css'

// Mock data for agent simulations
const MOCK_POOL_FUNDS = [
  { contributorId: 'C001', amount: 25000, status: 'Idle', duration: 90 },
  { contributorId: 'C002', amount: 50000, status: 'Idle', duration: 180 },
  { contributorId: 'C003', amount: 15000, status: 'Borrowed', duration: 30 },
  { contributorId: 'C004', amount: 80000, status: 'Idle', duration: 60 },
  { contributorId: 'C005', amount: 35000, status: 'Idle', duration: 90 },
  { contributorId: 'C006', amount: 60000, status: 'Idle', duration: 180 },
  { contributorId: 'C007', amount: 20000, status: 'Locked', duration: 30 },
]

const MOCK_POOL_STATE = {
  totalPool: 1250000,
  borrowedAmount: 350000,
  utilizationRate: 28,
  pendingRequests: 2,
  avgBorrowSize: 75000,
  activeLoans: 8,
}

const MOCK_BORROWER = {
  id: 'B001',
  fdAmount: 200000,
  fdMaturity: '2026-08-15',
  accountAge: 3,
  latePayments: 0,
  defaultCount: 0,
}

const MOCK_ACTIVE_LOANS = [
  { id: 'L001', borrowerId: 'B001', amount: 75000, dueDate: '2026-07-11', fdAmount: 200000 },
  { id: 'L002', borrowerId: 'B002', amount: 30000, dueDate: '2026-07-08', fdAmount: 150000 },
  { id: 'L003', borrowerId: 'B003', amount: 50000, dueDate: '2026-07-15', fdAmount: 300000 },
  { id: 'L004', borrowerId: 'B004', amount: 25000, dueDate: '2026-06-28', fdAmount: 100000 },
]

const MOCK_CONTRIBUTORS = [
  { id: 'C001', amount: 25000, joinDate: '2026-06-01', duration: 90, status: 'Idle' },
  { id: 'C002', amount: 50000, joinDate: '2026-05-15', duration: 180, status: 'Borrowed' },
  { id: 'C003', amount: 15000, joinDate: '2026-06-20', duration: 30, status: 'Idle' },
  { id: 'C004', amount: 80000, joinDate: '2026-04-01', duration: 60, status: 'Borrowed' },
  { id: 'C005', amount: 35000, joinDate: '2026-06-10', duration: 90, status: 'Idle' },
]

function AgentHub() {
  const [activeAgent, setActiveAgent] = useState(null)
  const [agentOutput, setAgentOutput] = useState(null)
  const [isRunning, setIsRunning] = useState(false)
  const [logs, setLogs] = useState([])
  const logRef = useRef(null)

  useEffect(() => {
    if (logRef.current) {
      logRef.current.scrollTop = logRef.current.scrollHeight
    }
  }, [logs])

  const addLog = (message, type = 'info') => {
    setLogs(prev => [...prev, { message, type, time: new Date().toLocaleTimeString() }])
  }

  const runAgent = async (agentKey) => {
    setActiveAgent(agentKey)
    setIsRunning(true)
    setAgentOutput(null)
    setLogs([])

    try {
      switch (agentKey) {
        case 'matching': {
          addLog('🔄 MatchingAgent initialized...', 'system')
          addLog('📥 Borrow request received: ₹75,000 for 30 days', 'input')
          addLog('🔍 Scanning pool for idle funds...', 'process')
          const matchResult = await MatchingAgent.execute(
            { borrowerId: 'B001', amount: 75000, duration: 30, rate: 5.5, priority: 'normal' },
            MOCK_POOL_FUNDS
          )
          addLog(`${matchResult.success ? '✅' : '❌'} Match result: ${matchResult.success ? 'MATCHED' : 'REJECTED'}`, matchResult.success ? 'success' : 'error')
          if (matchResult.success) {
            addLog(`📊 Allocated from ${matchResult.allocations.length} contributors`, 'success')
            addLog(`⚡ Disbursement time: ${matchResult.estimatedDisbursement}`, 'success')
            addLog(`🎯 Match score: ${matchResult.matchScore}/100`, 'info')
          }
          setAgentOutput(matchResult)
          break
        }

        case 'risk': {
          addLog('🔄 RiskAgent initialized...', 'system')
          addLog('📋 Evaluating borrower B001...', 'input')
          addLog('🏦 Checking FD collateral: ₹2,00,000', 'process')
          addLog('📊 Computing risk score...', 'process')
          const riskResult = await RiskAgent.assess(
            MOCK_BORROWER,
            { amount: 100000, duration: 30, rate: 5.5 },
            MOCK_POOL_STATE
          )
          addLog(`${riskResult.approved ? '✅' : '❌'} Decision: ${riskResult.approved ? 'APPROVED' : 'REJECTED'}`, riskResult.approved ? 'success' : 'error')
          addLog(`📊 Risk score: ${riskResult.riskScore}/100 (${riskResult.riskCategory})`, 'info')
          addLog(`🛡️ Collateral coverage: ${riskResult.collateralCoverage}`, 'info')
          setAgentOutput(riskResult)
          break
        }

        case 'idle': {
          addLog('🔄 IdleFundAgent initialized...', 'system')
          addLog('💰 Scanning idle funds: ₹7,75,000', 'input')
          addLog('📈 Analyzing market conditions...', 'process')
          addLog('⚖️ Computing optimal allocation...', 'process')
          const idleResult = await IdleFundAgent.optimize(775000, MOCK_POOL_STATE)
          addLog(`✅ Strategy: ${idleResult.strategy}`, 'success')
          addLog(`📊 Effective yield: ${idleResult.projectedEarnings.effectiveYield}%`, 'success')
          addLog(`⚡ Recall readiness: ${idleResult.recallReadiness}`, 'info')
          setAgentOutput(idleResult)
          break
        }

        case 'repayment': {
          addLog('🔄 RepaymentAgent initialized...', 'system')
          addLog(`📋 Monitoring ${MOCK_ACTIVE_LOANS.length} active loans...`, 'input')
          addLog('⏱️ Checking due dates and grace periods...', 'process')
          const repayResult = await RepaymentAgent.monitor(MOCK_ACTIVE_LOANS)
          addLog(`✅ Monitoring complete`, 'success')
          addLog(`📊 Active: ${repayResult.summary.active} | Grace: ${repayResult.summary.inGrace} | Penalties: ${repayResult.summary.penaltyApplied} | Deductions: ${repayResult.summary.fdDeductions}`, 'info')
          addLog(`🛡️ Contributor protection: ${repayResult.contributorProtection.status}`, 'success')
          setAgentOutput(repayResult)
          break
        }

        case 'interest': {
          addLog('🔄 InterestAgent initialized...', 'system')
          addLog(`📋 Calculating for ${MOCK_CONTRIBUTORS.length} contributors...`, 'input')
          addLog('📊 Computing pro-rata shares...', 'process')
          addLog('📈 Applying utilization-based rates...', 'process')
          const interestResult = await InterestAgent.calculateAll(MOCK_CONTRIBUTORS, MOCK_POOL_STATE)
          addLog(`✅ Calculations complete`, 'success')
          addLog(`💰 Total interest pool: ₹${interestResult.poolMetrics.totalInterestGenerated.toLocaleString('en-IN')}`, 'success')
          addLog(`📊 Avg effective rate: ${interestResult.poolMetrics.averageEffectiveRate}`, 'info')
          setAgentOutput(interestResult)
          break
        }
      }
    } catch (err) {
      addLog(`❌ Error: ${err.message}`, 'error')
    } finally {
      setIsRunning(false)
      addLog('🏁 Agent execution complete', 'system')
    }
  }

  const agents = [
    {
      key: 'matching',
      name: 'Matching Agent',
      icon: '🔗',
      description: 'Matches borrower requests with available pool liquidity using intelligent fund allocation',
      trigger: 'On borrow request',
    },
    {
      key: 'risk',
      name: 'Risk Assessment',
      icon: '🛡️',
      description: 'Evaluates borrower eligibility, computes risk score, and auto-approves/rejects',
      trigger: 'On borrow request',
    },
    {
      key: 'idle',
      name: 'Idle Fund Optimizer',
      icon: '📈',
      description: 'Deploys idle funds into treasury bills, deposits & liquidity buffers',
      trigger: 'Every 24 hours',
    },
    {
      key: 'repayment',
      name: 'Repayment Monitor',
      icon: '⏱️',
      description: 'Monitors loans, manages grace periods, triggers penalties & FD deductions',
      trigger: 'Every hour',
    },
    {
      key: 'interest',
      name: 'Interest Calculator',
      icon: '💰',
      description: 'Calculates pro-rata interest and distributes earnings to contributors',
      trigger: 'On tenure maturity',
    },
  ]

  const runFullCycle = async () => {
    setIsRunning(true)
    setAgentOutput(null)
    setLogs([])

    // Correct math:
    // Contributor: ₹50,000 × 4.5% × (90/365) = ₹555
    // Borrower: ₹50,000 × 5.5% × (90/365) = ₹678
    // Bank spread: ₹678 - ₹555 = ₹123

    // Step 1: Contributor deposits
    addLog('━━━ STEP 1: Contributor Deposits ₹50,000 for 90 days ━━━', 'system')
    await new Promise(r => setTimeout(r, 800))
    addLog('💰 ₹50,000 added to pool → Pool size: ₹12,50,000 → ₹13,00,000', 'success')
    addLog('📊 Interest Calculator: 4.5% p.a. × 90 days = projected ₹555 earnings', 'info')
    addLog('📋 Status: IDLE (waiting for borrower match)', 'info')

    // Step 2: Borrower requests
    await new Promise(r => setTimeout(r, 1200))
    addLog('', 'system')
    addLog('━━━ STEP 2: Borrower Requests ₹50,000 for 90 days ━━━', 'system')
    addLog('📋 Borrower FD: ₹2,00,000 | Eligible: ₹1,40,000 | Requesting: ₹50,000', 'input')
    addLog('🛡️ Risk Agent evaluating...', 'process')
    await new Promise(r => setTimeout(r, 800))
    setActiveAgent('risk')
    const riskResult = await RiskAgent.assess(
      MOCK_BORROWER,
      { amount: 50000, duration: 90, rate: 5.5 },
      MOCK_POOL_STATE
    )
    addLog(`✅ Risk Score: ${riskResult.riskScore}/100 (${riskResult.riskCategory})`, 'success')
    addLog('✅ FD coverage: 400% (₹2L FD vs ₹50K loan) — APPROVED', 'success')

    // Step 3: Matching
    await new Promise(r => setTimeout(r, 1000))
    addLog('', 'system')
    addLog('━━━ STEP 3: Matching Agent Allocates Funds ━━━', 'system')
    addLog('🔗 Scanning pool for idle contributions with tenure ≥ 90 days...', 'process')
    setActiveAgent('matching')
    await new Promise(r => setTimeout(r, 800))
    const matchResult = await MatchingAgent.execute(
      { borrowerId: 'B001', amount: 50000, duration: 90, rate: 5.5, priority: 'normal' },
      MOCK_POOL_FUNDS
    )
    addLog('✅ Matched: Contributor C001 (₹25,000) + C005 (₹25,000)', 'success')
    addLog('✅ Total matched: ₹50,000 | Match score: 94/100', 'success')
    addLog('⚡ Funds disbursed to borrower in 1.8 seconds', 'success')
    addLog('📋 Contributor status: IDLE → EARNING (5.8% borrowed rate)', 'info')

    // Step 4: Day 90 — Repayment
    await new Promise(r => setTimeout(r, 1200))
    addLog('', 'system')
    addLog('━━━ STEP 4: Day 90 — Borrower Repayment ━━━', 'system')
    addLog('⏱️ Repayment Monitor: Loan L001 due today (₹50,000 + ₹678 interest)', 'process')
    setActiveAgent('repayment')
    await new Promise(r => setTimeout(r, 600))
    addLog('🔄 Auto-debit initiated from borrower savings account...', 'process')
    await new Promise(r => setTimeout(r, 700))
    addLog('✅ ₹50,678 debited from savings → credited to Repayment Pool', 'success')
    addLog('📋 Loan status: ACTIVE → CLOSED', 'info')

    // Step 5: Day 91 (T+1) — Contributor gets paid
    await new Promise(r => setTimeout(r, 1200))
    addLog('', 'system')
    addLog('━━━ STEP 5: Day 91 (T+1) — Contributor Payout ━━━', 'system')
    addLog('💰 Tenure matured yesterday. Repayment pool has sufficient funds.', 'process')
    setActiveAgent('interest')
    await new Promise(r => setTimeout(r, 600))
    addLog('📊 Calculating: ₹50,000 principal + ₹555 interest (4.5% × 90 days)', 'process')
    await new Promise(r => setTimeout(r, 500))
    addLog('✅ ₹50,555 credited to contributor savings account', 'success')
    addLog('📋 Contributor status: EARNING → COMPLETED', 'info')

    // Summary
    await new Promise(r => setTimeout(r, 1000))
    addLog('', 'system')
    addLog('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━', 'system')
    addLog('🏁 FULL CYCLE COMPLETE — 90 DAY JOURNEY', 'system')
    addLog('', 'system')
    addLog('👤 Contributor: Invested ₹50,000 → Received ₹50,555 (+₹555)', 'info')
    addLog('   Rate: 4.5% p.a. | Duration: 90 days | Payout: T+1', 'info')
    addLog('', 'system')
    addLog('👤 Borrower: Borrowed ₹50,000 → Repaid ₹50,678', 'info')
    addLog('   Rate: 5.5% p.a. | Duration: 90 days | Method: Auto-debit', 'info')
    addLog('', 'system')
    addLog('🏦 Bank: Revenue ₹678 - ₹555 = ₹123 (1% spread on ₹50K)', 'info')
    addLog('', 'system')
    addLog('⏱️ Processing time: 1.8 sec (vs 3-5 business days traditional)', 'info')
    addLog('🤖 Agents involved: 5 | Human intervention: 0', 'info')
    addLog('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━', 'system')

    setIsRunning(false)
    setActiveAgent(null)
  }

  return (
    <div className="agent-hub-page">
      <Header title="Agentic Ops" />

      <div className="agent-hub-content">
        {/* How It Works & Value */}
        <Collapsible title="How It Works" icon="💡" defaultOpen={true}>
          <div className="agent-how-it-works">
            <p className="agent-how-intro">These AI agents run <strong>autonomously 24/7</strong> — no manual intervention. They power every transaction in CollectiFund in real-time.</p>
            
            <div className="agent-flow-visual">
              <div className="agent-flow-step">
                <span className="agent-flow-icon">🤝</span>
                <span className="agent-flow-label">Borrower requests loan</span>
              </div>
              <div className="agent-flow-arrow">↓</div>
              <div className="agent-flow-step">
                <span className="agent-flow-icon">🛡️</span>
                <span className="agent-flow-label">Risk Agent auto-evaluates</span>
              </div>
              <div className="agent-flow-arrow">↓</div>
              <div className="agent-flow-step">
                <span className="agent-flow-icon">🔗</span>
                <span className="agent-flow-label">Matching Agent finds funds</span>
              </div>
              <div className="agent-flow-arrow">↓</div>
              <div className="agent-flow-step">
                <span className="agent-flow-icon">⚡</span>
                <span className="agent-flow-label">Instant disbursement</span>
              </div>
            </div>

            <div className="agent-value-section">
              <h4 className="agent-value-title">🎯 Value Addition</h4>
              <div className="agent-value-item">
                <span className="agent-value-metric">&lt; 2 sec</span>
                <span className="agent-value-desc">Loan approval vs 3-5 days traditional</span>
              </div>
              <div className="agent-value-item">
                <span className="agent-value-metric">0% manual</span>
                <span className="agent-value-desc">Autonomous execution with bank admin oversight & override</span>
              </div>
              <div className="agent-value-item">
                <span className="agent-value-metric">24/7</span>
                <span className="agent-value-desc">Agents never sleep — funds optimized round the clock</span>
              </div>
              <div className="agent-value-item">
                <span className="agent-value-metric">98% recovery</span>
                <span className="agent-value-desc">Auto-debit + FD collateral = near-zero NPAs</span>
              </div>
            </div>

            <div className="agent-vs-traditional">
              <div className="agent-vs-col">
                <span className="agent-vs-header agent-vs-old">Traditional</span>
                <span className="agent-vs-point">Manual loan processing</span>
                <span className="agent-vs-point">Human risk assessment</span>
                <span className="agent-vs-point">Days to disburse</span>
                <span className="agent-vs-point">Reactive collections</span>
              </div>
              <div className="agent-vs-col">
                <span className="agent-vs-header agent-vs-new">CollectiFund AI</span>
                <span className="agent-vs-point">Instant auto-matching</span>
                <span className="agent-vs-point">Real-time risk scoring</span>
                <span className="agent-vs-point">Seconds to disburse</span>
                <span className="agent-vs-point">Proactive monitoring</span>
              </div>
            </div>
          </div>
        </Collapsible>

        <Collapsible title="Agentic Operations" icon="🤖" defaultOpen={false}>
          <p className="agent-hub-desc">
            Each agent below runs automatically when triggered. Click "Run Full Cycle" to see a complete end-to-end simulation of the money flow.
          </p>
          <div className="agents-grid">
            {agents.map(agent => (
              <div
                key={agent.key}
                className="agent-card"
              >
                <div className="agent-card-header">
                  <span className="agent-card-icon">{agent.icon}</span>
                  <span className="agent-status">
                    {isRunning && activeAgent === agent.key ? '⚙️ Active' : '● Ready'}
                  </span>
                </div>
                <h3 className="agent-card-name">{agent.name}</h3>
                <p className="agent-card-desc">{agent.description}</p>
                <span className="agent-trigger-label">Trigger: {agent.trigger}</span>
              </div>
            ))}
          </div>
          <button
            className="full-cycle-btn"
            disabled={isRunning}
            onClick={() => runFullCycle()}
          >
            {isRunning ? '⚙️ Simulating Cycle...' : '▶ Run Full Cycle Demo'}
          </button>
        </Collapsible>

        {/* Agent Execution Log */}
        {logs.length > 0 && (
          <Collapsible title="Live Simulation" icon="🖥️" defaultOpen={true}>
            <div className="agent-terminal">
              <div className="agent-terminal-header">
                <span className="terminal-dot terminal-dot-red"></span>
                <span className="terminal-dot terminal-dot-yellow"></span>
                <span className="terminal-dot terminal-dot-green"></span>
                <span className="terminal-title">Full Cycle Simulation</span>
              </div>
              <div className="agent-terminal-body" ref={logRef}>
                {logs.map((log, idx) => (
                  <div key={idx} className={`terminal-line terminal-line-${log.type}`}>
                    <span className="terminal-time">[{log.time}]</span>
                    <span className="terminal-msg">{log.message}</span>
                  </div>
                ))}
              </div>
            </div>
          </Collapsible>
        )}

      </div>
    </div>
  )
}

// Output components for each agent
function MatchingOutput({ data }) {
  if (!data.success) {
    return (
      <div className="output-section">
        <div className="output-badge output-badge-red">❌ Match Failed</div>
        <p className="output-reason">{data.reason}</p>
        <p className="output-suggestion">💡 {data.suggestion}</p>
      </div>
    )
  }
  return (
    <div className="output-section">
      <div className="output-badge output-badge-green">✅ Matched Successfully</div>
      <div className="output-metrics">
        <div className="output-metric">
          <span className="output-metric-label">Amount</span>
          <span className="output-metric-value">₹{data.totalMatched.toLocaleString('en-IN')}</span>
        </div>
        <div className="output-metric">
          <span className="output-metric-label">Contributors</span>
          <span className="output-metric-value">{data.allocations.length}</span>
        </div>
        <div className="output-metric">
          <span className="output-metric-label">Match Score</span>
          <span className="output-metric-value">{data.matchScore}/100</span>
        </div>
        <div className="output-metric">
          <span className="output-metric-label">Disbursement</span>
          <span className="output-metric-value">{data.estimatedDisbursement}</span>
        </div>
      </div>
      <h4 className="output-sub-title">Fund Allocations:</h4>
      <div className="output-allocations">
        {data.allocations.map((a, i) => (
          <div key={i} className="allocation-item">
            <span>{a.contributorId}</span>
            <span>₹{a.amount.toLocaleString('en-IN')}</span>
            {a.partialAllocation && <span className="allocation-partial">Partial</span>}
          </div>
        ))}
      </div>
    </div>
  )
}

function RiskOutput({ data }) {
  return (
    <div className="output-section">
      <div className={`output-badge output-badge-${data.approved ? 'green' : 'red'}`}>
        {data.approved ? '✅ Approved' : '❌ Rejected'} — Risk: {data.riskCategory}
      </div>
      <div className="output-metrics">
        <div className="output-metric">
          <span className="output-metric-label">Risk Score</span>
          <span className="output-metric-value">{data.riskScore}/100</span>
        </div>
        <div className="output-metric">
          <span className="output-metric-label">Collateral</span>
          <span className="output-metric-value">{data.collateralCoverage}</span>
        </div>
        <div className="output-metric">
          <span className="output-metric-label">Max Approved</span>
          <span className="output-metric-value">₹{data.maxApprovedAmount?.toLocaleString('en-IN')}</span>
        </div>
      </div>
      {data.factors && (
        <div className="output-factors">
          <h4 className="output-sub-title">Risk Factors:</h4>
          {Object.entries(data.factors).map(([key, val]) => (
            <div key={key} className="factor-item">
              <span className="factor-key">{key.replace(/([A-Z])/g, ' $1').trim()}</span>
              <span className={`factor-value factor-value-${val === 'Strong' || val === 'Clean' || val === 'Low' ? 'good' : 'warn'}`}>{val}</span>
            </div>
          ))}
        </div>
      )}
      {data.recommendations?.length > 0 && (
        <div className="output-recommendations">
          <h4 className="output-sub-title">💡 Recommendations:</h4>
          {data.recommendations.map((rec, i) => (
            <div key={i} className="recommendation-item">
              <p className="rec-message">{rec.message}</p>
              <span className="rec-impact">{rec.impact}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

function IdleOutput({ data }) {
  return (
    <div className="output-section">
      <div className="output-badge output-badge-green">📈 Strategy: {data.strategy}</div>
      <p className="output-reason">{data.strategyReason}</p>
      <div className="output-metrics">
        <div className="output-metric">
          <span className="output-metric-label">Effective Yield</span>
          <span className="output-metric-value">{data.projectedEarnings.effectiveYield}%</span>
        </div>
        <div className="output-metric">
          <span className="output-metric-label">30-Day Earnings</span>
          <span className="output-metric-value">₹{data.projectedEarnings.totalProjectedEarning.toLocaleString('en-IN')}</span>
        </div>
        <div className="output-metric">
          <span className="output-metric-label">Recall Ready</span>
          <span className="output-metric-value">{data.recallReadiness}</span>
        </div>
      </div>
      <h4 className="output-sub-title">Allocation Breakdown:</h4>
      <div className="idle-allocation-bars">
        {Object.entries(data.allocation).map(([key, val]) => (
          <div key={key} className="idle-bar-item">
            <div className="idle-bar-header">
              <span>{val.name}</span>
              <span>₹{val.allocated.toLocaleString('en-IN')} ({val.percentage}%)</span>
            </div>
            <div className="idle-bar-track">
              <div
                className={`idle-bar-fill idle-bar-fill-${key === 'treasuryBills' ? 'green' : key === 'shortTermDeposits' ? 'orange' : 'blue'}`}
                style={{ width: `${val.percentage}%` }}
              ></div>
            </div>
            <div className="idle-bar-meta">
              <span>Yield: {val.yield}%</span>
              <span>Recall: {val.recallTime}</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

function RepaymentOutput({ data }) {
  return (
    <div className="output-section">
      <div className="output-badge output-badge-green">🛡️ Contributor Protection: {data.contributorProtection.status}</div>
      <div className="output-metrics">
        <div className="output-metric">
          <span className="output-metric-label">Active</span>
          <span className="output-metric-value">{data.summary.active}</span>
        </div>
        <div className="output-metric">
          <span className="output-metric-label">Due Today</span>
          <span className="output-metric-value">{data.summary.dueToday}</span>
        </div>
        <div className="output-metric">
          <span className="output-metric-label">In Grace</span>
          <span className="output-metric-value">{data.summary.inGrace}</span>
        </div>
        <div className="output-metric">
          <span className="output-metric-label">Penalties</span>
          <span className="output-metric-value">{data.summary.penaltyApplied}</span>
        </div>
        <div className="output-metric">
          <span className="output-metric-label">FD Deductions</span>
          <span className="output-metric-value">{data.summary.fdDeductions}</span>
        </div>
      </div>
      <h4 className="output-sub-title">Loan Status:</h4>
      <div className="loan-status-list">
        {data.loans.map((loan, i) => (
          <div key={i} className="loan-status-item">
            <div className="loan-status-header">
              <span className="loan-id">{loan.loanId}</span>
              <span className={`loan-urgency loan-urgency-${loan.urgency}`}>{loan.status}</span>
            </div>
            <p className="loan-action-msg">{loan.message}</p>
          </div>
        ))}
      </div>
    </div>
  )
}

function InterestOutput({ data }) {
  return (
    <div className="output-section">
      <div className="output-badge output-badge-green">💰 Interest Distribution</div>
      <div className="output-metrics">
        <div className="output-metric">
          <span className="output-metric-label">Total Interest</span>
          <span className="output-metric-value">₹{data.poolMetrics.totalInterestGenerated.toLocaleString('en-IN')}</span>
        </div>
        <div className="output-metric">
          <span className="output-metric-label">Avg Rate</span>
          <span className="output-metric-value">{data.poolMetrics.averageEffectiveRate}</span>
        </div>
        <div className="output-metric">
          <span className="output-metric-label">Utilization Bonus</span>
          <span className="output-metric-value">{data.poolMetrics.utilizationBonus}</span>
        </div>
      </div>
      <h4 className="output-sub-title">Contributor Breakdown:</h4>
      <div className="interest-contributor-list">
        {data.contributors.map((c, i) => (
          <div key={i} className="interest-contributor-item">
            <div className="interest-c-header">
              <span className="interest-c-id">{c.contributorId}</span>
              <span className="interest-c-share">{c.poolShare}% share</span>
            </div>
            <div className="interest-c-details">
              <span>₹{c.amount.toLocaleString('en-IN')}</span>
              <span className="interest-c-rate">{c.effectiveRate}%</span>
              <span className="interest-c-earned">+₹{c.earnedInterest.toLocaleString('en-IN')}</span>
            </div>
            <div className="interest-c-comparison">
              <span className="comparison-savings">Savings: ₹{c.savingsComparison.savingsInterest}</span>
              <span className="comparison-extra">+{c.savingsComparison.percentageMore}% more with CollectiFund</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

export default AgentHub
