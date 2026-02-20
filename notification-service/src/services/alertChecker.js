const http = require('http');

const TASK_SERVICE_URL = process.env.TASK_SERVICE_URL || 'http://localhost:3002';
const MACHINE_SERVICE_URL = process.env.MACHINE_SERVICE_URL || 'http://localhost:3001';

function fetchJSON(url) {
  return new Promise((resolve, reject) => {
    http.get(url, (res) => {
      let data = '';
      res.on('data', chunk => { data += chunk; });
      res.on('end', () => {
        try {
          resolve(JSON.parse(data));
        } catch (e) {
          reject(new Error(`Failed to parse response from ${url}`));
        }
      });
    }).on('error', (err) => {
      reject(new Error(`Failed to fetch ${url}: ${err.message}`));
    });
  });
}

class AlertChecker {
  async getOverdueTasks() {
    try {
      const response = await fetchJSON(`${TASK_SERVICE_URL}/api/tasks/overdue`);
      return response.data || [];
    } catch (error) {
      console.error('Error fetching overdue tasks:', error.message);
      return [];
    }
  }

  async getUpcomingTasks(days = 3) {
    try {
      const response = await fetchJSON(`${TASK_SERVICE_URL}/api/tasks/upcoming?days=${days}`);
      return response.data || [];
    } catch (error) {
      console.error('Error fetching upcoming tasks:', error.message);
      return [];
    }
  }

  async getMachines() {
    try {
      const response = await fetchJSON(`${MACHINE_SERVICE_URL}/api/machines`);
      return response.data || [];
    } catch (error) {
      console.error('Error fetching machines:', error.message);
      return [];
    }
  }

  async getMachineById(id) {
    try {
      const response = await fetchJSON(`${MACHINE_SERVICE_URL}/api/machines/${id}`);
      return response.data || null;
    } catch (error) {
      return null;
    }
  }

  async generateAlerts() {
    const alerts = [];
    const now = new Date();

    // Check overdue tasks
    const overdueTasks = await this.getOverdueTasks();
    for (const task of overdueTasks) {
      const machine = await this.getMachineById(task.machineId);
      const daysOverdue = Math.floor((now - new Date(task.scheduledDate)) / (1000 * 60 * 60 * 24));

      alerts.push({
        id: `ALERT-${task.id}`,
        type: 'overdue',
        severity: task.priority === 'critical' ? 'critical' : 'warning',
        title: `Overdue: ${task.description}`,
        message: `Task ${task.id} for ${machine ? machine.name : task.machineId} is ${daysOverdue} days overdue. Priority: ${task.priority}. Assigned to: ${task.assignedTo}`,
        taskId: task.id,
        machineId: task.machineId,
        machineName: machine ? machine.name : task.machineId,
        daysOverdue,
        priority: task.priority,
        createdAt: now.toISOString(),
        dismissed: false
      });
    }

    // Check upcoming tasks (within 3 days)
    const upcomingTasks = await this.getUpcomingTasks(3);
    for (const task of upcomingTasks) {
      const machine = await this.getMachineById(task.machineId);
      const daysUntil = Math.floor((new Date(task.scheduledDate) - now) / (1000 * 60 * 60 * 24));

      alerts.push({
        id: `REMIND-${task.id}`,
        type: 'reminder',
        severity: daysUntil === 0 ? 'warning' : 'info',
        title: `Upcoming: ${task.description}`,
        message: `Task ${task.id} for ${machine ? machine.name : task.machineId} is due in ${daysUntil} day(s). Assigned to: ${task.assignedTo}`,
        taskId: task.id,
        machineId: task.machineId,
        machineName: machine ? machine.name : task.machineId,
        daysUntil,
        priority: task.priority,
        createdAt: now.toISOString(),
        dismissed: false
      });
    }

    // Check machines that are down
    const machines = await this.getMachines();
    const downMachines = machines.filter(m => m.status === 'down');
    for (const machine of downMachines) {
      alerts.push({
        id: `DOWN-${machine.id}`,
        type: 'machine-down',
        severity: 'critical',
        title: `Machine Down: ${machine.name}`,
        message: `${machine.name} (${machine.type}) at ${machine.location} is currently down. Immediate attention required.`,
        machineId: machine.id,
        machineName: machine.name,
        createdAt: now.toISOString(),
        dismissed: false
      });
    }

    // Sort: critical first, then by date
    alerts.sort((a, b) => {
      const severityOrder = { critical: 0, warning: 1, info: 2 };
      return (severityOrder[a.severity] || 3) - (severityOrder[b.severity] || 3);
    });

    return alerts;
  }
}

module.exports = new AlertChecker();
