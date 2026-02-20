const taskStore = require('../models/taskStore');

const taskController = {
  // GET /api/tasks
  getAll(req, res) {
    try {
      const filters = {
        machineId: req.query.machineId,
        status: req.query.status,
        priority: req.query.priority,
        taskType: req.query.taskType,
        assignedTo: req.query.assignedTo,
        fromDate: req.query.fromDate,
        toDate: req.query.toDate,
        search: req.query.search
      };
      const tasks = taskStore.getAll(filters);
      res.json({ success: true, count: tasks.length, data: tasks });
    } catch (error) {
      res.status(500).json({ success: false, error: error.message });
    }
  },

  // GET /api/tasks/stats
  getStats(req, res) {
    try {
      const stats = taskStore.getStats();
      res.json({ success: true, data: stats });
    } catch (error) {
      res.status(500).json({ success: false, error: error.message });
    }
  },

  // GET /api/tasks/upcoming
  getUpcoming(req, res) {
    try {
      const days = parseInt(req.query.days) || 7;
      const tasks = taskStore.getUpcoming(days);
      res.json({ success: true, count: tasks.length, data: tasks });
    } catch (error) {
      res.status(500).json({ success: false, error: error.message });
    }
  },

  // GET /api/tasks/overdue
  getOverdue(req, res) {
    try {
      const tasks = taskStore.getOverdue();
      res.json({ success: true, count: tasks.length, data: tasks });
    } catch (error) {
      res.status(500).json({ success: false, error: error.message });
    }
  },

  // GET /api/tasks/:id
  getById(req, res) {
    try {
      const task = taskStore.getById(req.params.id);
      if (!task) {
        return res.status(404).json({ success: false, error: 'Task not found' });
      }
      res.json({ success: true, data: task });
    } catch (error) {
      res.status(500).json({ success: false, error: error.message });
    }
  },

  // POST /api/tasks
  create(req, res) {
    try {
      const { machineId, taskType, description, priority, scheduledDate, assignedTo, estimatedDuration } = req.body;
      if (!machineId || !taskType || !description || !scheduledDate) {
        return res.status(400).json({
          success: false,
          error: 'machineId, taskType, description, and scheduledDate are required'
        });
      }

      const task = {
        id: `T${String(Date.now()).slice(-3)}`,
        machineId,
        taskType,
        description,
        priority: priority || 'medium',
        scheduledDate,
        status: 'pending',
        assignedTo: assignedTo || 'Unassigned',
        estimatedDuration: estimatedDuration || '1h',
        completedDate: '',
        notes: req.body.notes || ''
      };

      const created = taskStore.create(task);
      res.status(201).json({ success: true, data: created });
    } catch (error) {
      res.status(500).json({ success: false, error: error.message });
    }
  },

  // PUT /api/tasks/:id
  update(req, res) {
    try {
      const updated = taskStore.update(req.params.id, req.body);
      if (!updated) {
        return res.status(404).json({ success: false, error: 'Task not found' });
      }
      res.json({ success: true, data: updated });
    } catch (error) {
      res.status(500).json({ success: false, error: error.message });
    }
  },

  // PATCH /api/tasks/:id/complete
  complete(req, res) {
    try {
      const completed = taskStore.complete(req.params.id);
      if (!completed) {
        return res.status(404).json({ success: false, error: 'Task not found' });
      }
      res.json({ success: true, data: completed });
    } catch (error) {
      res.status(500).json({ success: false, error: error.message });
    }
  },

  // DELETE /api/tasks/:id
  delete(req, res) {
    try {
      const deleted = taskStore.delete(req.params.id);
      if (!deleted) {
        return res.status(404).json({ success: false, error: 'Task not found' });
      }
      res.json({ success: true, message: 'Task deleted successfully' });
    } catch (error) {
      res.status(500).json({ success: false, error: error.message });
    }
  }
};

module.exports = taskController;
