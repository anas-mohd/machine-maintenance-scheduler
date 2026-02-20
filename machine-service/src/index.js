const express = require('express');
const cors = require('cors');
const machineRoutes = require('./routes/machineRoutes');

const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors());
app.use(express.json());

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'healthy', service: 'machine-service', timestamp: new Date().toISOString() });
});

// Routes
app.use('/api/machines', machineRoutes);

app.listen(PORT, () => {
  console.log(`🔧 Machine Service running on port ${PORT}`);
});

module.exports = app;
