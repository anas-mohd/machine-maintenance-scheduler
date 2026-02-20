const { spawn } = require('child_process');
const path = require('path');

const services = [
  { name: 'Machine Service', dir: 'machine-service', port: 3001 },
  { name: 'Task Service', dir: 'task-service', port: 3002 },
  { name: 'Notification Service', dir: 'notification-service', port: 3003 },
  { name: 'API Gateway', dir: 'api-gateway', port: 3000 }
];

console.log('🚀 Starting all microservices...\n');

const processes = [];

services.forEach(service => {
  const proc = spawn('node', ['src/index.js'], {
    cwd: path.join(__dirname, service.dir),
    env: { ...process.env, PORT: service.port },
    stdio: ['pipe', 'pipe', 'pipe']
  });

  proc.stdout.on('data', (data) => {
    console.log(`[${service.name}] ${data.toString().trim()}`);
  });

  proc.stderr.on('data', (data) => {
    console.error(`[${service.name}] ERROR: ${data.toString().trim()}`);
  });

  proc.on('close', (code) => {
    console.log(`[${service.name}] exited with code ${code}`);
  });

  processes.push(proc);
});

// Handle graceful shutdown
process.on('SIGINT', () => {
  console.log('\n🛑 Shutting down all services...');
  processes.forEach(p => p.kill());
  process.exit();
});

process.on('SIGTERM', () => {
  processes.forEach(p => p.kill());
  process.exit();
});

console.log('\n✅ All services starting up! Press Ctrl+C to stop.\n');
