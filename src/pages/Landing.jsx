import { useNavigate } from 'react-router-dom'
import './Landing.css'

function Landing() {
  const navigate = useNavigate()

  return (
    <div className="landing">
      <div className="landing-header">
        <div className="landing-logo">
          <img src="/idbi-logo.svg" alt="IDBI Bank" className="landing-logo-img" />
          <span className="landing-logo-text">IDBI Bank</span>
        </div>
        <h1 className="landing-app-name">CollectiFund</h1>
        <p className="landing-tagline">Deposit-Anchored Collective Finance</p>
        <div className="landing-subtitle">
          <span className="landing-dot"></span>
          Pool your deposits. Earn more. Borrow smart.
          <span className="landing-dot"></span>
        </div>
      </div>

      <div className="landing-cards">
        <div className="role-card role-card-contributor" onClick={() => navigate('/contributor')} role="button" tabIndex={0} onKeyDown={(e) => e.key === 'Enter' && navigate('/contributor')}>
          <div className="role-card-icon" aria-hidden="true">💰</div>
          <div className="role-card-content">
            <h3 className="role-card-title">Contributor</h3>
            <p className="role-card-desc">Contribute funds to earn higher interest than savings</p>
          </div>
          <div className="role-card-arrow" aria-hidden="true">→</div>
        </div>

        <div className="role-card role-card-borrower" onClick={() => navigate('/borrower')} role="button" tabIndex={0} onKeyDown={(e) => e.key === 'Enter' && navigate('/borrower')}>
          <div className="role-card-icon" aria-hidden="true">🤝</div>
          <div className="role-card-content">
            <h3 className="role-card-title">Borrower</h3>
            <p className="role-card-desc">Borrow against your FD at rates lower than personal loans</p>
          </div>
          <div className="role-card-arrow" aria-hidden="true">→</div>
        </div>

        <div className="role-card role-card-admin" onClick={() => navigate('/bank')} role="button" tabIndex={0} onKeyDown={(e) => e.key === 'Enter' && navigate('/bank')}>
          <div className="role-card-icon" aria-hidden="true">🏦</div>
          <div className="role-card-content">
            <h3 className="role-card-title">Bank Admin</h3>
            <p className="role-card-desc">Manage pool rules, rates & compliance</p>
          </div>
          <div className="role-card-arrow" aria-hidden="true">→</div>
        </div>

        <div className="role-card role-card-agents" onClick={() => navigate('/agents')} role="button" tabIndex={0} onKeyDown={(e) => e.key === 'Enter' && navigate('/agents')}>
          <div className="role-card-icon" aria-hidden="true">🤖</div>
          <div className="role-card-content">
            <h3 className="role-card-title">Agentic Ops</h3>
            <p className="role-card-desc">AI agents powering instant matching, risk scoring & fund optimization</p>
          </div>
          <div className="role-card-arrow" aria-hidden="true">→</div>
        </div>
      </div>

      <div className="landing-features">
        <div className="feature-item">
          <span className="feature-icon">🛡️</span>
          <span className="feature-text">RBI Compliant</span>
        </div>
        <div className="feature-divider"></div>
        <div className="feature-item">
          <span className="feature-icon">🔐</span>
          <span className="feature-text">Secure</span>
        </div>
        <div className="feature-divider"></div>
        <div className="feature-item">
          <span className="feature-icon">⚡</span>
          <span className="feature-text">Instant</span>
        </div>
      </div>

      <div className="landing-footer">
        <p>Powered by IDBI Bank Digital Infrastructure and AWS</p>
        <p className="landing-footer-privacy">RBI Compliant • KYC Verified • DICGC Insured • Data Protected under DPDPA</p>
        <p className="landing-footer-sub">OpenTrack Hackathon 2026 × Hack2Skill × AWS</p>
      </div>
    </div>
  )
}

export default Landing
