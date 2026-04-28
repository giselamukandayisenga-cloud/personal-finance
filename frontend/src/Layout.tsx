import { useState } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'

interface LayoutProps {
  children: React.ReactNode
}

export default function Layout({ children }: LayoutProps) {
  const [navCollapsed, setNavCollapsed] = useState(false)
  const navigate = useNavigate()
  const location = useLocation()

  const handleLogout = () => {
    localStorage.removeItem('isLoggedIn')
    navigate('/login')
  }

  return (
    <div className="app-shell">
      <aside className={navCollapsed ? 'side-nav collapsed' : 'side-nav'}>
        <div className="brand">
          <span className="brand-mark">finance</span>
        </div>
        <nav className="menu">
          {[
            { id: '/', label: 'Overview', icon: '🏠' },
            { id: '/transactions', label: 'Transactions', icon: '↕️' },
            { id: '/budgets', label: 'Budgets', icon: '📊' },
            { id: '/pots', label: 'Pots', icon: '💰' },
            { id: '/bills', label: 'Recurring bills', icon: '📄' },
          ].map((item) => (
            <button
              key={item.id}
              className={location.pathname === item.id ? 'menu-item active' : 'menu-item'}
              onClick={() => navigate(item.id)}
            >
              <span className="menu-icon">{item.icon}</span>
              <span>{item.label}</span>
            </button>
          ))}
        </nav>

        <button className="collapse-button" onClick={() => setNavCollapsed((value) => !value)}>
          {navCollapsed ? 'Expand Menu' : 'Minimize Menu'}
        </button>
        <button className="logout-button" onClick={handleLogout}>
          Logout
        </button>
      </aside>

      <main className="main-content">
        <header className="page-heading">
          <div>
            <h1>
              {location.pathname === '/' ? 'Overview' :
               location.pathname === '/transactions' ? 'Transactions' :
               location.pathname === '/budgets' ? 'Budgets' :
               location.pathname === '/pots' ? 'Pots' :
               'Recurring Bills'}
            </h1>
          </div>
        </header>
        {children}
      </main>
    </div>
  )
}