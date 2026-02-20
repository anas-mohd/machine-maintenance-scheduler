import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { machineAPI, taskAPI } from '../services/api.js'

function MachineDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [machine, setMachine] = useState(null)
  const [tasks, setTasks] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => { loadData() }, [id])

  async function loadData() {
    try {
      setLoading(true)
      const [machineRes, tasksRes] = await Promise.all([
        machineAPI.getById(id),
        taskAPI.getAll({ machineId: id })
      ])
      setMachine(machineRes.data)
      setTasks(tasksRes.data || [])
    } catch (err) {
      console.error('Error:', err)
    } finally {
      setLoading(false)
    }
  }

  async function handleStatusChange(status) {
    try {
      await machineAPI.updateStatus(id, status)
      loadData()
    } catch (err) {
      alert('Error updating status: ' + err.message)
    }
  }

  if (loading) return <div className="loading"><div className="spinner" /></div>
  if (!machine) return <div className="empty-state"><div className="icon">❌</div><h3>Machine not found</h3></div>

  const completedTasks = tasks.filter(t => t.status === 'completed')
  const pendingTasks = tasks.filter(t => t.status === 'pending' || t.status === 'in-progress')
  const overdueTasks = tasks.filter(t => t.status === 'overdue' || (t.status === 'pending' && t.scheduledDate < new Date().toISOString().split('T')[0]))

  return (
    <div>
      <div className="page-header">
        <div>
          <button className="btn btn-secondary btn-sm" onClick={() => navigate('/machines')} style={{ marginBottom: '12px' }}>
            ← Back to Machines
          </button>
          <h2>{machine.name}</h2>
          <p>{machine.type} · {machine.location}</p>
        </div>
        <div className="action-bar">
          <select className="form-control" style={{ width: 'auto' }} value={machine.status} onChange={e => handleStatusChange(e.target.value)}>
            <option value="operational">✅ Operational</option>
            <option value="needs-maintenance">🔧 Needs Maintenance</option>
            <option value="down">🚨 Down</option>
          </select>
        </div>
      </div>

      {/* Status Banner */}
      <div className="glass-card" style={{ marginBottom: '24px', display: 'flex', alignItems: 'center', gap: '16px' }}>
        <span className={`status-badge ${machine.status}`} style={{ fontSize: '14px', padding: '8px 20px' }}>
          <span className="status-dot" />
          {machine.status.replace('-', ' ')}
        </span>
        <span style={{ color: 'var(--text-muted)', fontSize: '13px' }}>
          Last maintenance: <strong style={{ color: 'var(--text-primary)' }}>{machine.lastMaintenanceDate || 'N/A'}</strong>
        </span>
        <span style={{ color: 'var(--text-muted)', fontSize: '13px', marginLeft: 'auto' }}>
          Serial: <strong style={{ color: 'var(--text-primary)', fontFamily: 'monospace' }}>{machine.serialNumber}</strong>
        </span>
      </div>

      {/* Machine Info Grid */}
      <div className="detail-info">
        <div className="detail-info-item">
          <div className="label">Machine ID</div>
          <div className="value" style={{ fontFamily: 'monospace' }}>{machine.id}</div>
        </div>
        <div className="detail-info-item">
          <div className="label">Type</div>
          <div className="value">{machine.type}</div>
        </div>
        <div className="detail-info-item">
          <div className="label">Location</div>
          <div className="value">{machine.location}</div>
        </div>
        <div className="detail-info-item">
          <div className="label">Manufacturer</div>
          <div className="value">{machine.manufacturer || 'N/A'}</div>
        </div>
        <div className="detail-info-item">
          <div className="label">Model</div>
          <div className="value">{machine.model || 'N/A'}</div>
        </div>
        <div className="detail-info-item">
          <div className="label">Install Date</div>
          <div className="value">{machine.installDate || 'N/A'}</div>
        </div>
      </div>

      {/* Task Summary Cards */}
      <div className="kpi-grid" style={{ marginBottom: '24px' }}>
        <div className="kpi-card blue">
          <div className="kpi-icon">📋</div>
          <div className="kpi-value">{tasks.length}</div>
          <div className="kpi-label">Total Tasks</div>
        </div>
        <div className="kpi-card amber">
          <div className="kpi-icon">⏳</div>
          <div className="kpi-value">{pendingTasks.length}</div>
          <div className="kpi-label">Pending Tasks</div>
        </div>
        <div className="kpi-card red">
          <div className="kpi-icon">⚠️</div>
          <div className="kpi-value">{overdueTasks.length}</div>
          <div className="kpi-label">Overdue</div>
        </div>
        <div className="kpi-card green">
          <div className="kpi-icon">✅</div>
          <div className="kpi-value">{completedTasks.length}</div>
          <div className="kpi-label">Completed</div>
        </div>
      </div>

      {/* Maintenance History Timeline */}
      <div className="glass-card">
        <h3 style={{ marginBottom: '24px' }}>📜 Maintenance History & Scheduled Tasks</h3>
        {tasks.length === 0 ? (
          <div className="empty-state" style={{ padding: '30px' }}>
            <div className="icon">📭</div>
            <h3>No tasks found</h3>
            <p>Schedule a maintenance task for this machine</p>
          </div>
        ) : (
          <div className="timeline">
            {tasks.sort((a, b) => b.scheduledDate.localeCompare(a.scheduledDate)).map(task => (
              <div key={task.id} className={`timeline-item ${task.status}`}>
                <h4>
                  {task.description}
                  <span className={`priority-badge ${task.priority}`} style={{ marginLeft: '8px' }}>{task.priority}</span>
                  <span className={`status-badge ${task.status}`} style={{ marginLeft: '8px' }}>
                    <span className="status-dot" />{task.status}
                  </span>
                </h4>
                <div className="meta">
                  {task.taskType} · Scheduled: {task.scheduledDate} · Assigned: {task.assignedTo} · Duration: {task.estimatedDuration}
                  {task.completedDate && ` · Completed: ${task.completedDate}`}
                </div>
                {task.notes && <div className="meta" style={{ marginTop: '4px', fontStyle: 'italic' }}>📝 {task.notes}</div>}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

export default MachineDetail
