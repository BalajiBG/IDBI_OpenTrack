import { useNavigate } from 'react-router-dom'
import './Header.css'

function Header({ title, showBack = true }) {
  const navigate = useNavigate()

  return (
    <header className="header">
      <div className="header-content">
        {showBack && (
          <button className="header-back" onClick={() => navigate('/')} aria-label="Go back to home">
            ← 
          </button>
        )}
        <div className="header-brand">
          <span className="header-logo">IDBI</span>
          <span className="header-title">{title}</span>
        </div>
        <button className="header-help" onClick={() => window.open('tel:18002094324')} aria-label="Call helpline">
          📞
        </button>
      </div>
    </header>
  )
}

export default Header
