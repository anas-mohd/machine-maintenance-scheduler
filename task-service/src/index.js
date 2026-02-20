const express = require('express');
const cors = require('cors');
const taskRoutes = require('./routes/taskRoutes');

const app = express();
const PORT = process.env.PORT || 3002;

app.use(cors());
app.use(express.json());

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'healthy', service: 'task-service', timestamp: new Date().toISOString() });
});

// Routes
app.use('/api/tasks', taskRoutes);

app.listen(PORT, () => {
  console.log(`📋 Task Service running on port ${PORT}`);
});

module.exports = app;
