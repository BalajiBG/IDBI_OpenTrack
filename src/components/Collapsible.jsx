import { useState } from 'react'
import './Collapsible.css'

function Collapsible({ title, icon, defaultOpen = false, children, badge }) {
  const [isOpen, setIsOpen] = useState(defaultOpen)

  return (
    <div className={`collapsible ${isOpen ? 'collapsible-open' : ''}`}>
      <button
        className="collapsible-header"
        onClick={() => setIsOpen(!isOpen)}
        aria-expanded={isOpen}
        aria-label={`${title} section, ${isOpen ? 'expanded' : 'collapsed'}`}
      >
        <div className="collapsible-header-left">
          {icon && <span className="collapsible-icon" aria-hidden="true">{icon}</span>}
          <span className="collapsible-title">{title}</span>
          {badge && <span className="collapsible-badge" aria-label={`${badge} items`}>{badge}</span>}
        </div>
        <span className={`collapsible-arrow ${isOpen ? 'collapsible-arrow-open' : ''}`} aria-hidden="true">▾</span>
      </button>
      <div className={`collapsible-body ${isOpen ? 'collapsible-body-open' : ''}`} role="region" aria-hidden={!isOpen}>
        <div className="collapsible-content">
          {children}
        </div>
      </div>
    </div>
  )
}

export default Collapsible
