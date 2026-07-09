import './PoolStatus.css'

function PoolStatus({ poolSize, yourShare, status, earnings, contributors, borrowers }) {
  return (
    <div className="pool-status">
      <div className="pool-status-header">
        <span className="pool-status-icon">🏦</span>
        <h3 className="pool-status-title">Pool Status</h3>
        <span className={`badge ${status === 'Active' ? 'badge-green' : status === 'Borrowed' ? 'badge-orange' : 'badge-green'}`}>
          <span className={`badge-dot ${status === 'Active' ? 'badge-dot-green' : status === 'Borrowed' ? 'badge-dot-orange' : 'badge-dot-green'}`}></span>
          {status}
        </span>
      </div>
      <div className="pool-status-grid">
        <div className="pool-stat">
          <span className="pool-stat-label">Total Pool Size</span>
          <span className="pool-stat-value">₹{poolSize}</span>
        </div>
        {yourShare !== undefined && (
          <div className="pool-stat">
            <span className="pool-stat-label">Your Share</span>
            <span className="pool-stat-value">{yourShare}%</span>
          </div>
        )}
        {earnings !== undefined && (
          <div className="pool-stat">
            <span className="pool-stat-label">Earnings</span>
            <span className="pool-stat-value pool-stat-earnings">₹{earnings}</span>
          </div>
        )}
        {contributors !== undefined && (
          <div className="pool-stat">
            <span className="pool-stat-label">Contributors</span>
            <span className="pool-stat-value">{contributors}</span>
          </div>
        )}
        {borrowers !== undefined && (
          <div className="pool-stat">
            <span className="pool-stat-label">Borrowers</span>
            <span className="pool-stat-value">{borrowers}</span>
          </div>
        )}
      </div>
    </div>
  )
}

export default PoolStatus
