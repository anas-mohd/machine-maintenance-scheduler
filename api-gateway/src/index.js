const express = require('express');
const cors = require('cors');
const { createProxyRules } = require('./proxy');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors({
  origin: ['http://localhost:5173', 'http://localhost:3000'],
  credentials: true
}));

app.use(express.json());

// Health check
app.get('/health', (req, res) => {
  res.json({
    status: 'healthy',
    service: 'api-gateway',
    timestamp: new Date().toISOString(),
    services: {
      machineService: process.env.MACHINE_SERVICE_URL || 'http://localhost:3001',
      taskService: process.env.TASK_SERVICE_URL || 'http://localhost:3002',
      notificationService: process.env.NOTIFICATION_SERVICE_URL || 'http://localhost:3003'
    }
  });
});

// Setup proxy rules
createProxyRules(app);

// Aggregated dashboard endpoint
app.get('/api/dashboard', async (req, res) => {
  try {
    const http = require('http');

    const fetchJSON = (url) => new Promise((resolve, reject) => {
      http.get(url, (response) => {
        let data = '';
        response.on('data', chunk => { data += chunk; });
        response.on('end', () => {
          try { resolve(JSON.parse(data)); } catch (e) { reject(e); }
        });
      }).on('error', reject);
    });

    const MACHINE_URL = process.env.MACHINE_SERVICE_URL || 'http://localhost:3001';
    const TASK_URL = process.env.TASK_SERVICE_URL || 'http://localhost:3002';
    const NOTIF_URL = process.env.NOTIFICATION_SERVICE_URL || 'http://localhost:3003';

    const [machineStats, taskStats, machines, overdueTasks, upcomingTasks, notifications] = await Promise.all([
      fetchJSON(`${MACHINE_URL}/api/machines/stats`).catch(() => ({ data: {} })),
      fetchJSON(`${TASK_URL}/api/tasks/stats`).catch(() => ({ data: {} })),
      fetchJSON(`${MACHINE_URL}/api/machines`).catch(() => ({ data: [] })),
      fetchJSON(`${TASK_URL}/api/tasks/overdue`).catch(() => ({ data: [] })),
      fetchJSON(`${TASK_URL}/api/tasks/upcoming?days=7`).catch(() => ({ data: [] })),
      fetchJSON(`${NOTIF_URL}/api/notifications`).catch(() => ({ data: [] }))
    ]);

    res.json({
      success: true,
      data: {
        machineStats: machineStats.data || {},
        taskStats: taskStats.data || {},
        machines: machines.data || [],
        overdueTasks: overdueTasks.data || [],
        upcomingTasks: upcomingTasks.data || [],
        notifications: notifications.data || [],
        lastUpdated: new Date().toISOString()
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

app.listen(PORT, () => {
  console.log(`🚀 API Gateway running on port ${PORT}`);
  console.log(`   → Machine Service:       http://localhost:3001`);
  console.log(`   → Task Service:          http://localhost:3002`);
  console.log(`   → Notification Service:  http://localhost:3003`);
});

module.exports = app;
