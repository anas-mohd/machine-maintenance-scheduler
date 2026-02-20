const machineStore = require('../models/machineStore');
const { v4: uuidv4 } = require('uuid');

const machineController = {
  // GET /api/machines
  getAll(req, res) {
    try {
      const filters = {
        status: req.query.status,
        location: req.query.location,
        type: req.query.type,
        search: req.query.search
      };
      const machines = machineStore.getAll(filters);
      res.json({ success: true, count: machines.length, data: machines });
    } catch (error) {
      res.status(500).json({ success: false, error: error.message });
    }
  },

  // GET /api/machines/stats
  getStats(req, res) {
    try {
      const stats = machineStore.getStats();
      res.json({ success: true, data: stats });
    } catch (error) {
      res.status(500).json({ success: false, error: error.message });
    }
  },

  // GET /api/machines/:id
  getById(req, res) {
    try {
      const machine = machineStore.getById(req.params.id);
      if (!machine) {
        return res.status(404).json({ success: false, error: 'Machine not found' });
      }
      res.json({ success: true, data: machine });
    } catch (error) {
      res.status(500).json({ success: false, error: error.message });
    }
  },

  // POST /api/machines
  create(req, res) {
    try {
      const { name, type, location, status, manufacturer, model, serialNumber } = req.body;
      if (!name || !type || !location) {
        return res.status(400).json({ success: false, error: 'Name, type, and location are required' });
      }

      const machine = {
        id: `M${String(Date.now()).slice(-3)}`,
        name,
        type,
        location,
        status: status || 'operational',
        installDate: new Date().toISOString().split('T')[0],
        lastMaintenanceDate: '',
        manufacturer: manufacturer || '',
        model: model || '',
        serialNumber: serialNumber || ''
      };

      const created = machineStore.create(machine);
      res.status(201).json({ success: true, data: created });
    } catch (error) {
      res.status(500).json({ success: false, error: error.message });
    }
  },

  // PUT /api/machines/:id
  update(req, res) {
    try {
      const updated = machineStore.update(req.params.id, req.body);
      if (!updated) {
        return res.status(404).json({ success: false, error: 'Machine not found' });
      }
      res.json({ success: true, data: updated });
    } catch (error) {
      res.status(500).json({ success: false, error: error.message });
    }
  },

  // PATCH /api/machines/:id/status
  updateStatus(req, res) {
    try {
      const { status } = req.body;
      if (!status || !['operational', 'needs-maintenance', 'down'].includes(status)) {
        return res.status(400).json({ success: false, error: 'Valid status required: operational, needs-maintenance, down' });
      }

      const updated = machineStore.updateStatus(req.params.id, status);
      if (!updated) {
        return res.status(404).json({ success: false, error: 'Machine not found' });
      }
      res.json({ success: true, data: updated });
    } catch (error) {
      res.status(500).json({ success: false, error: error.message });
    }
  },

  // DELETE /api/machines/:id
  delete(req, res) {
    try {
      const deleted = machineStore.delete(req.params.id);
      if (!deleted) {
        return res.status(404).json({ success: false, error: 'Machine not found' });
      }
      res.json({ success: true, message: 'Machine deleted successfully' });
    } catch (error) {
      res.status(500).json({ success: false, error: error.message });
    }
  }
};

module.exports = machineController;
