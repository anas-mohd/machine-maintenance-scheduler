import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { dashboardAPI } from '../services/api.js'

function Dashboard() {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const navigate = useNavigate()

  useEffect(() => {
    loadDashboard()
  }, [])

  async function loadDashboard() {
    try {
      setLoading(true)
      const result = await dashboardAPI.getData()
      setData(result.data)
    } catch (err) {
      console.error('Dashboard load error:', err)
    } finally {
      setLoading(false)
    }
  }

  if (loading) return <div className="loading"><div className="spinner" /></div>
  if (!data) return <div className="empty-state"><div className="icon">⚠️</div><h3>Unable to load dashboard</h3><p>Make sure all services are running</p></div>

  const { machineStats = {}, taskStats = {}, overdueTasks = [], upcomingTasks = [], notifications = [] } = data

  return (
    <div>
      <div className="page-header">
        <div>
          <h2>Dashboard</h2>
          <p>Real-time overview of your manufacturing maintenance operations</p>
        </div>
        <button className="btn btn-primary" onClick={loadDashboard}>🔄 Refresh</button>
      </div>

      {/* KPI Cards */}
      <div className="kpi-grid">
        <div className="kpi-card blue" onClick={() => navigate('/machines')} style={{cursor:'pointer'}}>
          <div className="kpi-icon">🏭</div>
          <div className="kpi-value">{machineStats.total || 0}</div>
          <div className="kpi-label">Total Machines</div>
        </div>
        <div className="kpi-card green">
          <div className="kpi-icon">✅</div>
          <div className="kpi-value">{machineStats.operational || 0}</div>
          <div className="kpi-label">Operational</div>
        </div>
        <div className="kpi-card amber">
          <div className="kpi-icon">🔧</div>
          <div className="kpi-value">{machineStats.needsMaintenance || 0}</div>
          <div className="kpi-label">Needs Maintenance</div>
        </div>
        <div className="kpi-card red">
          <div className="kpi-icon">🚨</div>
          <div className="kpi-value">{machineStats.down || 0}</div>
          <div className="kpi-label">Machines Down</div>
        </div>
        <div className="kpi-card purple" onClick={() => navigate('/tasks')} style={{cursor:'pointer'}}>
          <div className="kpi-icon">📋</div>
          <div className="kpi-value">{taskStats.total || 0}</div>
          <div className="kpi-label">Total Tasks</div>
        </div>
        <div className="kpi-card cyan">
          <div className="kpi-icon">⏰</div>
          <div className="kpi-value">{taskStats.overdue || 0}</div>
          <div className="kpi-label">Overdue Tasks</div>
        </div>
      </div>

      {/* Content Grid */}
      <div className="grid-2">
        {/* Overdue Tasks */}
        <div className="glass-card">
          <h3 style={{ marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
            🚨 Overdue Tasks
            {overdueTasks.length > 0 && <span className="nav-badge">{overdueTasks.length}</span>}
          </h3>
          {overdueTasks.length === 0 ? (
            <div className="empty-state" style={{ padding: '30px' }}>
              <div className="icon">🎉</div>
              <p>No overdue tasks!</p>
            </div>
          ) : (
            overdueTasks.slice(0, 5).map(task => (
              <div key={task.id} className="alert-item critical" style={{ cursor: 'pointer' }} onClick={() => navigate('/tasks')}>
                <div className="alert-icon">⚠️</div>
                <div className="alert-content">
                  <h4>{task.description}</h4>
                  <p>Machine: {task.machineId} · Due: {task.scheduledDate} · <span className="priority-badge" style={{ display: 'inline' }}>{task.priority}</span></p>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Upcoming Tasks */}
        <div className="glass-card">
          <h3 style={{ marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
            📅 Upcoming Tasks (7 days)
            <span style={{ fontSize: '13px', color: 'var(--text-muted)', fontWeight: 400 }}>{upcomingTasks.length} tasks</span>
          </h3>
          {upcomingTasks.length === 0 ? (
            <div className="empty-state" style={{ padding: '30px' }}>
              <div className="icon">📭</div>
              <p>No upcoming tasks in the next 7 days</p>
            </div>
          ) : (
            upcomingTasks.slice(0, 5).map(task => (
              <div key={task.id} className="alert-item info" style={{ cursor: 'pointer' }} onClick={() => navigate('/tasks')}>
                <div className="alert-icon">📋</div>
                <div className="alert-content">
                  <h4>{task.description}</h4>
                  <p>Machine: {task.machineId} · Scheduled: {task.scheduledDate} · Assigned: {task.assignedTo}</p>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Task Priority Distribution */}
      <div className="glass-card" style={{ marginTop: '20px' }}>
        <h3 style={{ marginBottom: '16px' }}>📊 Task Distribution by Priority</h3>
        <div className="kpi-grid" style={{ marginBottom: 0 }}>
          {Object.entries(taskStats.byPriority || {}).map(([priority, count]) => (
            <div key={priority} style={{
              padding: '16px',
              background: 'var(--bg-glass)',
              borderRadius: 'var(--radius-md)',
              border: '1px solid var(--border-glass)',
              textAlign: 'center'
            }}>
              <div style={{ fontSize: '28px', fontWeight: 800 }}>{count}</div>
              <div className={`priority-badge ${priority}`} style={{ marginTop: '8px' }}>{priority}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Active Notifications */}
      {notifications.length > 0 && (
        <div className="glass-card" style={{ marginTop: '20px' }}>
          <h3 style={{ marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
            🔔 Active Alerts
            <span className="nav-badge">{notifications.length}</span>
          </h3>
          {notifications.slice(0, 3).map(alert => (
            <div key={alert.id} className={`alert-item ${alert.severity}`}>
              <div className="alert-icon">{alert.severity === 'critical' ? '🔴' : alert.severity === 'warning' ? '🟡' : '🔵'}</div>
              <div className="alert-content">
                <h4>{alert.title}</h4>
                <p>{alert.message}</p>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

export default Dashboard
