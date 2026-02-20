import { useState, useEffect } from 'react'
import { machineAPI, taskAPI } from '../services/api.js'

function Tasks() {
  const [tasks, setTasks] = useState([])
  const [machines, setMachines] = useState([])
  const [loading, setLoading] = useState(true)
  const [filters, setFilters] = useState({ status: '', priority: '', machineId: '', search: '' })
  const [showModal, setShowModal] = useState(false)
  const [editTask, setEditTask] = useState(null)
  const [activeTab, setActiveTab] = useState('all')

  useEffect(() => {
    machineAPI.getAll().then(r => setMachines(r.data || [])).catch(() => {})
  }, [])

  useEffect(() => {
    const timer = setTimeout(loadTasks, 300)
    return () => clearTimeout(timer)
  }, [filters, activeTab])

  async function loadTasks() {
    try {
      setLoading(true)
      let result
      if (activeTab === 'upcoming') {
        result = await taskAPI.getUpcoming(14)
      } else if (activeTab === 'overdue') {
        result = await taskAPI.getOverdue()
      } else {
        result = await taskAPI.getAll(filters)
      }
      setTasks(result.data || [])
    } catch (err) {
      console.error('Error loading tasks:', err)
    } finally {
      setLoading(false)
    }
  }

  async function handleSubmit(e) {
    e.preventDefault()
    const formData = new FormData(e.target)
    const data = Object.fromEntries(formData)
    try {
      if (editTask) {
        await taskAPI.update(editTask.id, data)
      } else {
        await taskAPI.create(data)
      }
      setShowModal(false)
      setEditTask(null)
      loadTasks()
    } catch (err) {
      alert('Error saving task: ' + err.message)
    }
  }

  async function handleComplete(id) {
    try {
      await taskAPI.complete(id)
      loadTasks()
    } catch (err) {
      alert('Error completing task: ' + err.message)
    }
  }

  async function handleDelete(id) {
    if (!confirm('Are you sure you want to delete this task?')) return
    try {
      await taskAPI.delete(id)
      loadTasks()
    } catch (err) {
      alert('Error deleting task: ' + err.message)
    }
  }

  function getMachineName(machineId) {
    const machine = machines.find(m => m.id === machineId)
    return machine ? machine.name : machineId
  }

  return (
    <div>
      <div className="page-header">
        <div>
          <h2>Maintenance Tasks</h2>
          <p>Schedule, track, and manage maintenance activities</p>
        </div>
        <button className="btn btn-primary" onClick={() => { setEditTask(null); setShowModal(true) }}>
          ➕ Schedule Task
        </button>
      </div>

      {/* Tab Bar */}
      <div className="tab-bar">
        <button className={`tab-item ${activeTab === 'all' ? 'active' : ''}`} onClick={() => setActiveTab('all')}>All Tasks</button>
        <button className={`tab-item ${activeTab === 'upcoming' ? 'active' : ''}`} onClick={() => setActiveTab('upcoming')}>📅 Upcoming</button>
        <button className={`tab-item ${activeTab === 'overdue' ? 'active' : ''}`} onClick={() => setActiveTab('overdue')}>🚨 Overdue</button>
      </div>

      {/* Filters (only for All tab) */}
      {activeTab === 'all' && (
        <div className="filter-bar">
          <input
            className="form-control search-input"
            placeholder="🔍 Search tasks..."
            value={filters.search}
            onChange={e => setFilters(f => ({ ...f, search: e.target.value }))}
          />
          <select className="form-control" value={filters.status} onChange={e => setFilters(f => ({ ...f, status: e.target.value }))}>
            <option value="">All Status</option>
            <option value="pending">Pending</option>
            <option value="in-progress">In Progress</option>
            <option value="completed">Completed</option>
            <option value="overdue">Overdue</option>
          </select>
          <select className="form-control" value={filters.priority} onChange={e => setFilters(f => ({ ...f, priority: e.target.value }))}>
            <option value="">All Priorities</option>
            <option value="critical">Critical</option>
            <option value="high">High</option>
            <option value="medium">Medium</option>
            <option value="low">Low</option>
          </select>
          <select className="form-control" value={filters.machineId} onChange={e => setFilters(f => ({ ...f, machineId: e.target.value }))}>
            <option value="">All Machines</option>
            {machines.map(m => <option key={m.id} value={m.id}>{m.name}</option>)}
          </select>
        </div>
      )}

      {/* Task Table */}
      <div className="glass-card">
        {loading ? (
          <div className="loading"><div className="spinner" /></div>
        ) : tasks.length === 0 ? (
          <div className="empty-state">
            <div className="icon">📋</div>
            <h3>No tasks found</h3>
            <p>{activeTab === 'overdue' ? 'Great! No overdue tasks.' : 'Schedule a new maintenance task'}</p>
          </div>
        ) : (
          <div className="data-table-container">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Description</th>
                  <th>ID</th>
                  <th>Machine</th>
                  <th>Type</th>
                  <th>Priority</th>
                  <th>Scheduled</th>
                  <th>Status</th>
                  <th>Assigned To</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {tasks.map(task => (
                  <tr key={task.id}>
                    <td>{task.description}</td>
                    <td style={{ fontFamily: 'monospace', fontSize: '12px' }}>{task.id}</td>
                    <td>{getMachineName(task.machineId)}</td>
                    <td>{task.taskType}</td>
                    <td><span className={`priority-badge ${task.priority}`}>{task.priority}</span></td>
                    <td>{task.scheduledDate}</td>
                    <td>
                      <span className={`status-badge ${task.status}`}>
                        <span className="status-dot" />{task.status}
                      </span>
                    </td>
                    <td>{task.assignedTo}</td>
                    <td>
                      <div className="action-bar">
                        {task.status !== 'completed' && (
                          <button className="btn btn-success btn-sm" onClick={() => handleComplete(task.id)} title="Complete">✅</button>
                        )}
                        <button className="btn btn-secondary btn-sm" onClick={() => { setEditTask(task); setShowModal(true) }}>✏️</button>
                        <button className="btn btn-danger btn-sm" onClick={() => handleDelete(task.id)}>🗑️</button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Add/Edit Modal */}
      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <h3>{editTask ? 'Edit Task' : 'Schedule New Task'}</h3>
            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label>Machine *</label>
                <select className="form-control" name="machineId" required defaultValue={editTask?.machineId || ''}>
                  <option value="">Select Machine</option>
                  {machines.map(m => <option key={m.id} value={m.id}>{m.name} ({m.id})</option>)}
                </select>
              </div>
              <div className="grid-2">
                <div className="form-group">
                  <label>Task Type *</label>
                  <select className="form-control" name="taskType" required defaultValue={editTask?.taskType || ''}>
                    <option value="">Select Type</option>
                    <option value="Preventive">Preventive</option>
                    <option value="Corrective">Corrective</option>
                    <option value="Inspection">Inspection</option>
                    <option value="Emergency">Emergency</option>
                  </select>
                </div>
                <div className="form-group">
                  <label>Priority *</label>
                  <select className="form-control" name="priority" required defaultValue={editTask?.priority || 'medium'}>
                    <option value="low">Low</option>
                    <option value="medium">Medium</option>
                    <option value="high">High</option>
                    <option value="critical">Critical</option>
                  </select>
                </div>
              </div>
              <div className="form-group">
                <label>Description *</label>
                <input className="form-control" name="description" required defaultValue={editTask?.description || ''} placeholder="Describe the maintenance task" />
              </div>
              <div className="grid-2">
                <div className="form-group">
                  <label>Scheduled Date *</label>
                  <input className="form-control" type="date" name="scheduledDate" required defaultValue={editTask?.scheduledDate || ''} />
                </div>
                <div className="form-group">
                  <label>Estimated Duration</label>
                  <input className="form-control" name="estimatedDuration" defaultValue={editTask?.estimatedDuration || ''} placeholder="2h" />
                </div>
              </div>
              <div className="form-group">
                <label>Assigned To</label>
                <input className="form-control" name="assignedTo" defaultValue={editTask?.assignedTo || ''} placeholder="Technician name" />
              </div>
              <div className="form-group">
                <label>Notes</label>
                <input className="form-control" name="notes" defaultValue={editTask?.notes || ''} placeholder="Additional notes..." />
              </div>
              <div className="modal-actions">
                <button type="button" className="btn btn-secondary" onClick={() => setShowModal(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary">{editTask ? 'Update' : 'Schedule'} Task</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}

export default Tasks
