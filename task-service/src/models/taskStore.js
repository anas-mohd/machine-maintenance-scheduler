const fs = require('fs');
const path = require('path');

const DATA_FILE = path.join(__dirname, '..', '..', 'data', 'tasks.json');

class TaskStore {
  constructor() {
    this._ensureDataFile();
  }

  _ensureDataFile() {
    const dir = path.dirname(DATA_FILE);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
    if (!fs.existsSync(DATA_FILE)) {
      fs.writeFileSync(DATA_FILE, JSON.stringify([], null, 2));
    }
  }

  _read() {
    const data = fs.readFileSync(DATA_FILE, 'utf-8');
    return JSON.parse(data);
  }

  _write(data) {
    fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2));
  }

  getAll(filters = {}) {
    let tasks = this._read();

    if (filters.machineId) {
      tasks = tasks.filter(t => t.machineId === filters.machineId);
    }
    if (filters.status) {
      tasks = tasks.filter(t => t.status === filters.status);
    }
    if (filters.priority) {
      tasks = tasks.filter(t => t.priority === filters.priority);
    }
    if (filters.taskType) {
      tasks = tasks.filter(t => t.taskType === filters.taskType);
    }
    if (filters.assignedTo) {
      tasks = tasks.filter(t => t.assignedTo.toLowerCase().includes(filters.assignedTo.toLowerCase()));
    }
    if (filters.fromDate) {
      tasks = tasks.filter(t => t.scheduledDate >= filters.fromDate);
    }
    if (filters.toDate) {
      tasks = tasks.filter(t => t.scheduledDate <= filters.toDate);
    }
    if (filters.search) {
      const q = filters.search.toLowerCase();
      tasks = tasks.filter(t =>
        t.description.toLowerCase().includes(q) ||
        t.assignedTo.toLowerCase().includes(q) ||
        t.taskType.toLowerCase().includes(q) ||
        t.id.toLowerCase().includes(q)
      );
    }

    return tasks;
  }

  getById(id) {
    const tasks = this._read();
    return tasks.find(t => t.id === id) || null;
  }

  getUpcoming(days = 7) {
    const tasks = this._read();
    const today = new Date();
    const futureDate = new Date();
    futureDate.setDate(today.getDate() + days);

    const todayStr = today.toISOString().split('T')[0];
    const futureStr = futureDate.toISOString().split('T')[0];

    return tasks.filter(t =>
      t.status === 'pending' &&
      t.scheduledDate >= todayStr &&
      t.scheduledDate <= futureStr
    ).sort((a, b) => a.scheduledDate.localeCompare(b.scheduledDate));
  }

  getOverdue() {
    const tasks = this._read();
    const today = new Date().toISOString().split('T')[0];

    return tasks.filter(t =>
      (t.status === 'pending' || t.status === 'overdue' || t.status === 'in-progress') &&
      t.scheduledDate < today
    ).sort((a, b) => a.scheduledDate.localeCompare(b.scheduledDate));
  }

  create(task) {
    const tasks = this._read();
    tasks.push(task);
    this._write(tasks);
    return task;
  }

  update(id, updates) {
    const tasks = this._read();
    const index = tasks.findIndex(t => t.id === id);
    if (index === -1) return null;

    tasks[index] = { ...tasks[index], ...updates, id };
    this._write(tasks);
    return tasks[index];
  }

  complete(id) {
    const tasks = this._read();
    const index = tasks.findIndex(t => t.id === id);
    if (index === -1) return null;

    tasks[index].status = 'completed';
    tasks[index].completedDate = new Date().toISOString().split('T')[0];
    this._write(tasks);
    return tasks[index];
  }

  delete(id) {
    const tasks = this._read();
    const index = tasks.findIndex(t => t.id === id);
    if (index === -1) return false;

    tasks.splice(index, 1);
    this._write(tasks);
    return true;
  }

  getStats() {
    const tasks = this._read();
    const today = new Date().toISOString().split('T')[0];

    return {
      total: tasks.length,
      pending: tasks.filter(t => t.status === 'pending').length,
      inProgress: tasks.filter(t => t.status === 'in-progress').length,
      completed: tasks.filter(t => t.status === 'completed').length,
      overdue: tasks.filter(t => (t.status === 'pending' || t.status === 'overdue') && t.scheduledDate < today).length,
      byPriority: {
        critical: tasks.filter(t => t.priority === 'critical').length,
        high: tasks.filter(t => t.priority === 'high').length,
        medium: tasks.filter(t => t.priority === 'medium').length,
        low: tasks.filter(t => t.priority === 'low').length
      },
      byType: tasks.reduce((acc, t) => {
        acc[t.taskType] = (acc[t.taskType] || 0) + 1;
        return acc;
      }, {}),
      byMachine: tasks.reduce((acc, t) => {
        acc[t.machineId] = (acc[t.machineId] || 0) + 1;
        return acc;
      }, {})
    };
  }
}

module.exports = new TaskStore();
