import { useState, useEffect } from 'react'
import { notificationAPI } from '../services/api.js'

function Notifications() {
  const [notifications, setNotifications] = useState([])
  const [loading, setLoading] = useState(true)
  const [activeTab, setActiveTab] = useState('all')

  useEffect(() => { loadNotifications() }, [activeTab])

  async function loadNotifications() {
    try {
      setLoading(true)
      let result
      if (activeTab === 'overdue') {
        result = await notificationAPI.getOverdue()
      } else if (activeTab === 'upcoming') {
        result = await notificationAPI.getUpcoming()
      } else {
        result = await notificationAPI.getAll()
      }
      setNotifications(result.data || [])
    } catch (err) {
      console.error('Error loading notifications:', err)
    } finally {
      setLoading(false)
    }
  }

  async function handleRefresh() {
    try {
      setLoading(true)
      const result = await notificationAPI.check()
      setNotifications(result.data || [])
    } catch (err) {
      console.error('Error refreshing:', err)
    } finally {
      setLoading(false)
    }
  }

  async function handleDismiss(id) {
    try {
      await notificationAPI.dismiss(id)
      setNotifications(prev => prev.filter(n => n.id !== id))
    } catch (err) {
      alert('Error dismissing: ' + err.message)
    }
  }

  const criticalCount = notifications.filter(n => n.severity === 'critical').length
  const warningCount = notifications.filter(n => n.severity === 'warning').length

  return (
    <div>
      <div className="page-header">
        <div>
          <h2>Alerts & Notifications</h2>
          <p>System-generated alerts from all microservices</p>
        </div>
        <button className="btn btn-primary" onClick={handleRefresh}>🔄 Refresh Alerts</button>
      </div>

      {/* Summary */}
      <div className="kpi-grid" style={{ marginBottom: '24px' }}>
        <div className="kpi-card red">
          <div className="kpi-icon">🔴</div>
          <div className="kpi-value">{criticalCount}</div>
          <div className="kpi-label">Critical Alerts</div>
        </div>
        <div className="kpi-card amber">
          <div className="kpi-icon">🟡</div>
          <div className="kpi-value">{warningCount}</div>
          <div className="kpi-label">Warnings</div>
        </div>
        <div className="kpi-card blue">
          <div className="kpi-icon">🔔</div>
          <div className="kpi-value">{notifications.length}</div>
          <div className="kpi-label">Total Active</div>
        </div>
      </div>

      {/* Tabs */}
      <div className="tab-bar">
        <button className={`tab-item ${activeTab === 'all' ? 'active' : ''}`} onClick={() => setActiveTab('all')}>All Alerts</button>
        <button className={`tab-item ${activeTab === 'overdue' ? 'active' : ''}`} onClick={() => setActiveTab('overdue')}>🚨 Overdue</button>
        <button className={`tab-item ${activeTab === 'upcoming' ? 'active' : ''}`} onClick={() => setActiveTab('upcoming')}>📅 Reminders</button>
      </div>

      {/* Notifications List */}
      <div className="glass-card">
        {loading ? (
          <div className="loading"><div className="spinner" /></div>
        ) : notifications.length === 0 ? (
          <div className="empty-state">
            <div className="icon">🎉</div>
            <h3>No active alerts</h3>
            <p>Everything looks good! All systems operational.</p>
          </div>
        ) : (
          notifications.map(notif => (
            <div key={notif.id} className={`alert-item ${notif.severity}`} style={{ position: 'relative' }}>
              <div className="alert-icon">
                {notif.type === 'overdue' ? '⚠️' : notif.type === 'machine-down' ? '🔴' : '📋'}
              </div>
              <div className="alert-content">
                <h4 style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  {notif.title}
                  <span className={`priority-badge ${notif.severity === 'critical' ? 'critical' : notif.severity === 'warning' ? 'high' : 'medium'}`} style={{ fontSize: '10px' }}>
                    {notif.severity}
                  </span>
                </h4>
                <p>{notif.message}</p>
                <div style={{ display: 'flex', gap: '16px', marginTop: '8px', fontSize: '12px', color: 'var(--text-muted)' }}>
                  {notif.machineId && <span>Machine: {notif.machineName || notif.machineId}</span>}
                  {notif.taskId && <span>Task: {notif.taskId}</span>}
                  {notif.daysOverdue && <span style={{ color: 'var(--status-down)' }}>{notif.daysOverdue} days overdue</span>}
                  {notif.daysUntil !== undefined && <span>Due in {notif.daysUntil} day(s)</span>}
                </div>
              </div>
              <button
                className="btn btn-secondary btn-sm"
                onClick={() => handleDismiss(notif.id)}
                style={{ position: 'absolute', top: '12px', right: '12px', fontSize: '11px' }}
              >
                Dismiss
              </button>
            </div>
          ))
        )}
      </div>
    </div>
  )
}

export default Notifications
