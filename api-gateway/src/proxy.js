const { createProxyMiddleware } = require('http-proxy-middleware');

const MACHINE_SERVICE_URL = process.env.MACHINE_SERVICE_URL || 'http://localhost:3001';
const TASK_SERVICE_URL = process.env.TASK_SERVICE_URL || 'http://localhost:3002';
const NOTIFICATION_SERVICE_URL = process.env.NOTIFICATION_SERVICE_URL || 'http://localhost:3003';

function createProxyRules(app) {
  // Proxy /api/machines/* → Machine Service
  app.use('/api/machines', createProxyMiddleware({
    target: MACHINE_SERVICE_URL,
    changeOrigin: true,
    pathRewrite: { '^/api/machines': '/api/machines' },
    onError: (err, req, res) => {
      console.error(`Machine Service proxy error: ${err.message}`);
      res.status(503).json({ success: false, error: 'Machine Service unavailable' });
    }
  }));

  // Proxy /api/tasks/* → Task Service
  app.use('/api/tasks', createProxyMiddleware({
    target: TASK_SERVICE_URL,
    changeOrigin: true,
    pathRewrite: { '^/api/tasks': '/api/tasks' },
    onError: (err, req, res) => {
      console.error(`Task Service proxy error: ${err.message}`);
      res.status(503).json({ success: false, error: 'Task Service unavailable' });
    }
  }));

  // Proxy /api/notifications/* → Notification Service
  app.use('/api/notifications', createProxyMiddleware({
    target: NOTIFICATION_SERVICE_URL,
    changeOrigin: true,
    pathRewrite: { '^/api/notifications': '/api/notifications' },
    onError: (err, req, res) => {
      console.error(`Notification Service proxy error: ${err.message}`);
      res.status(503).json({ success: false, error: 'Notification Service unavailable' });
    }
  }));
}

module.exports = { createProxyRules };
