import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { machineAPI } from '../services/api.js'

function Machines() {
  const [machines, setMachines] = useState([])
  const [loading, setLoading] = useState(true)
  const [filters, setFilters] = useState({ status: '', type: '', search: '' })
  const [showModal, setShowModal] = useState(false)
  const [editMachine, setEditMachine] = useState(null)
  const navigate = useNavigate()

  useEffect(() => { loadMachines() }, [])

  async function loadMachines() {
    try {
      setLoading(true)
      const result = await machineAPI.getAll(filters)
      setMachines(result.data || [])
    } catch (err) {
      console.error('Error loading machines:', err)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    const timer = setTimeout(loadMachines, 300)
    return () => clearTimeout(timer)
  }, [filters])

  async function handleSubmit(e) {
    e.preventDefault()
    const formData = new FormData(e.target)
    const data = Object.fromEntries(formData)
    try {
      if (editMachine) {
        await machineAPI.update(editMachine.id, data)
      } else {
        await machineAPI.create(data)
      }
      setShowModal(false)
      setEditMachine(null)
      loadMachines()
    } catch (err) {
      alert('Error saving machine: ' + err.message)
    }
  }

  async function handleDelete(id) {
    if (!confirm('Are you sure you want to delete this machine?')) return
    try {
      await machineAPI.delete(id)
      loadMachines()
    } catch (err) {
      alert('Error deleting machine: ' + err.message)
    }
  }

  async function handleStatusChange(id, status) {
    try {
      await machineAPI.updateStatus(id, status)
      loadMachines()
    } catch (err) {
      alert('Error updating status: ' + err.message)
    }
  }

  return (
    <div>
      <div className="page-header">
        <div>
          <h2>Machines</h2>
          <p>Manage and monitor all manufacturing equipment</p>
        </div>
        <button className="btn btn-primary" onClick={() => { setEditMachine(null); setShowModal(true) }}>
          ➕ Add Machine
        </button>
      </div>

      {/* Filter Bar */}
      <div className="filter-bar">
        <input
          className="form-control search-input"
          placeholder="🔍 Search machines..."
          value={filters.search}
          onChange={e => setFilters(f => ({ ...f, search: e.target.value }))}
        />
        <select className="form-control" value={filters.status} onChange={e => setFilters(f => ({ ...f, status: e.target.value }))}>
          <option value="">All Status</option>
          <option value="operational">Operational</option>
          <option value="needs-maintenance">Needs Maintenance</option>
          <option value="down">Down</option>
        </select>
      </div>

      {/* Machine Table */}
      <div className="glass-card">
        {loading ? (
          <div className="loading"><div className="spinner" /></div>
        ) : machines.length === 0 ? (
          <div className="empty-state">
            <div className="icon">🏭</div>
            <h3>No machines found</h3>
            <p>Add your first machine or adjust filters</p>
          </div>
        ) : (
          <div className="data-table-container">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Machine</th>
                  <th>ID</th>
                  <th>Type</th>
                  <th>Location</th>
                  <th>Status</th>
                  <th>Last Maintenance</th>
                  <th>Manufacturer</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {machines.map(machine => (
                  <tr key={machine.id}>
                    <td style={{ cursor: 'pointer', color: 'var(--accent-blue)' }} onClick={() => navigate(`/machines/${machine.id}`)}>
                      {machine.name}
                    </td>
                    <td style={{ fontFamily: 'monospace', fontSize: '12px' }}>{machine.id}</td>
                    <td>{machine.type}</td>
                    <td>{machine.location}</td>
                    <td>
                      <span className={`status-badge ${machine.status}`}>
                        <span className="status-dot" />
                        {machine.status.replace('-', ' ')}
                      </span>
                    </td>
                    <td>{machine.lastMaintenanceDate || 'N/A'}</td>
                    <td>{machine.manufacturer}</td>
                    <td>
                      <div className="action-bar">
                        <button className="btn btn-secondary btn-sm" onClick={() => { setEditMachine(machine); setShowModal(true) }}>✏️</button>
                        <select
                          className="form-control"
                          style={{ width: 'auto', padding: '4px 8px', fontSize: '11px' }}
                          value={machine.status}
                          onChange={e => handleStatusChange(machine.id, e.target.value)}
                        >
                          <option value="operational">Operational</option>
                          <option value="needs-maintenance">Needs Maint.</option>
                          <option value="down">Down</option>
                        </select>
                        <button className="btn btn-danger btn-sm" onClick={() => handleDelete(machine.id)}>🗑️</button>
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
            <h3>{editMachine ? 'Edit Machine' : 'Add New Machine'}</h3>
            <form onSubmit={handleSubmit}>
              <div className="grid-2">
                <div className="form-group">
                  <label>Machine Name *</label>
                  <input className="form-control" name="name" required defaultValue={editMachine?.name || ''} placeholder="CNC Lathe Alpha" />
                </div>
                <div className="form-group">
                  <label>Type *</label>
                  <input className="form-control" name="type" required defaultValue={editMachine?.type || ''} placeholder="CNC Lathe" />
                </div>
              </div>
              <div className="form-group">
                <label>Location *</label>
                <input className="form-control" name="location" required defaultValue={editMachine?.location || ''} placeholder="Building A - Floor 1" />
              </div>
              <div className="grid-2">
                <div className="form-group">
                  <label>Manufacturer</label>
                  <input className="form-control" name="manufacturer" defaultValue={editMachine?.manufacturer || ''} placeholder="Haas Automation" />
                </div>
                <div className="form-group">
                  <label>Model</label>
                  <input className="form-control" name="model" defaultValue={editMachine?.model || ''} placeholder="ST-20Y" />
                </div>
              </div>
              <div className="grid-2">
                <div className="form-group">
                  <label>Serial Number</label>
                  <input className="form-control" name="serialNumber" defaultValue={editMachine?.serialNumber || ''} placeholder="HA-ST20Y-4421" />
                </div>
                <div className="form-group">
                  <label>Status</label>
                  <select className="form-control" name="status" defaultValue={editMachine?.status || 'operational'}>
                    <option value="operational">Operational</option>
                    <option value="needs-maintenance">Needs Maintenance</option>
                    <option value="down">Down</option>
                  </select>
                </div>
              </div>
              <div className="modal-actions">
                <button type="button" className="btn btn-secondary" onClick={() => setShowModal(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary">{editMachine ? 'Update' : 'Add'} Machine</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}

export default Machines
