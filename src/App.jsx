import { BrowserRouter as Router, Routes, Route } from 'react-router-dom'
import { PoolProvider } from './context/PoolContext'
import { CustomerProvider } from './context/CustomerContext'
import Landing from './pages/Landing'
import ContributorDashboard from './pages/ContributorDashboard'
import BorrowerDashboard from './pages/BorrowerDashboard'
import BankDashboard from './pages/BankDashboard'
import AgentHub from './pages/AgentHub'

function App() {
  return (
    <CustomerProvider>
      <PoolProvider>
        <Router>
          <div className="app-container">
            <Routes>
              <Route path="/" element={<Landing />} />
              <Route path="/contributor" element={<ContributorDashboard />} />
              <Route path="/borrower" element={<BorrowerDashboard />} />
              <Route path="/bank" element={<BankDashboard />} />
              <Route path="/agents" element={<AgentHub />} />
            </Routes>
          </div>
        </Router>
      </PoolProvider>
    </CustomerProvider>
  )
}

export default App
