const express = require('express');
const router = express.Router();
const alertChecker = require('../services/alertChecker');

let cachedAlerts = [];
let dismissedAlertIds = new Set();

// GET /api/notifications - Get all active alerts
router.get('/', async (req, res) => {
  try {
    if (cachedAlerts.length === 0) {
      cachedAlerts = await alertChecker.generateAlerts();
    }
    const activeAlerts = cachedAlerts.filter(a => !dismissedAlertIds.has(a.id));
    res.json({ success: true, count: activeAlerts.length, data: activeAlerts });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// GET /api/notifications/overdue - Get overdue alerts
router.get('/overdue', async (req, res) => {
  try {
    const alerts = await alertChecker.generateAlerts();
    const overdueAlerts = alerts.filter(a => a.type === 'overdue');
    res.json({ success: true, count: overdueAlerts.length, data: overdueAlerts });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// GET /api/notifications/upcoming - Get upcoming reminders
router.get('/upcoming', async (req, res) => {
  try {
    const alerts = await alertChecker.generateAlerts();
    const upcomingAlerts = alerts.filter(a => a.type === 'reminder');
    res.json({ success: true, count: upcomingAlerts.length, data: upcomingAlerts });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// POST /api/notifications/check - Trigger alert check refresh
router.post('/check', async (req, res) => {
  try {
    cachedAlerts = await alertChecker.generateAlerts();
    const activeAlerts = cachedAlerts.filter(a => !dismissedAlertIds.has(a.id));
    res.json({ success: true, count: activeAlerts.length, data: activeAlerts });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// PATCH /api/notifications/:id/dismiss - Dismiss an alert
router.patch('/:id/dismiss', (req, res) => {
  try {
    dismissedAlertIds.add(req.params.id);
    res.json({ success: true, message: 'Alert dismissed' });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

module.exports = router;
