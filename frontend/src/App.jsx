import { useState } from 'react'
import { BrowserRouter as Router, Routes, Route, NavLink } from 'react-router-dom'
import Dashboard from './pages/Dashboard.jsx'
import Machines from './pages/Machines.jsx'
import MachineDetail from './pages/MachineDetail.jsx'
import Tasks from './pages/Tasks.jsx'
import Notifications from './pages/Notifications.jsx'

function App() {
  const [sidebarOpen, setSidebarOpen] = useState(false)

  return (
    <Router>
      <div className="app-layout">
        {/* Sidebar */}
        <aside className={`sidebar ${sidebarOpen ? 'open' : ''}`}>
          <div className="sidebar-brand">
            <div className="sidebar-brand-icon">⚙️</div>
            <div>
              <h1>MaintainX</h1>
              <span>Scheduler Pro</span>
            </div>
          </div>

          <nav className="sidebar-nav">
            <NavLink to="/" end className={({isActive}) => `nav-item ${isActive ? 'active' : ''}`} onClick={() => setSidebarOpen(false)}>
              <span className="icon">📊</span> Dashboard
            </NavLink>
            <NavLink to="/machines" className={({isActive}) => `nav-item ${isActive ? 'active' : ''}`} onClick={() => setSidebarOpen(false)}>
              <span className="icon">🔧</span> Machines
            </NavLink>
            <NavLink to="/tasks" className={({isActive}) => `nav-item ${isActive ? 'active' : ''}`} onClick={() => setSidebarOpen(false)}>
              <span className="icon">📋</span> Tasks
            </NavLink>
            <NavLink to="/notifications" className={({isActive}) => `nav-item ${isActive ? 'active' : ''}`} onClick={() => setSidebarOpen(false)}>
              <span className="icon">🔔</span> Alerts
            </NavLink>
          </nav>

          <div style={{ padding: '16px 8px', borderTop: '1px solid var(--border-glass)', marginTop: 'auto' }}>
            <div style={{ fontSize: '11px', color: 'var(--text-muted)' }}>Microservice Status</div>
            <div style={{ display: 'flex', gap: '8px', marginTop: '8px' }}>
              <span style={{ fontSize: '8px', color: 'var(--status-operational)' }}>● Machine</span>
              <span style={{ fontSize: '8px', color: 'var(--status-operational)' }}>● Task</span>
              <span style={{ fontSize: '8px', color: 'var(--status-operational)' }}>● Notif</span>
            </div>
          </div>
        </aside>

        {/* Main Content */}
        <main className="main-content">
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/machines" element={<Machines />} />
            <Route path="/machines/:id" element={<MachineDetail />} />
            <Route path="/tasks" element={<Tasks />} />
            <Route path="/notifications" element={<Notifications />} />
          </Routes>
        </main>
      </div>
    </Router>
  )
}

export default App
