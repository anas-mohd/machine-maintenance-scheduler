const fs = require('fs');
const path = require('path');

function parseCSV(filePath) {
  const content = fs.readFileSync(filePath, 'utf-8');
  const lines = content.trim().split('\n');
  const headers = lines[0].split(',');
  const records = [];

  for (let i = 1; i < lines.length; i++) {
    const values = lines[i].split(',');
    const record = {};
    headers.forEach((header, idx) => {
      record[header.trim()] = values[idx] ? values[idx].trim() : '';
    });
    records.push(record);
  }
  return records;
}

function seed() {
  console.log('🌱 Seeding data from CSV files...\n');

  // Parse CSV files
  const machines = parseCSV(path.join(__dirname, 'machines.csv'));
  const tasks = parseCSV(path.join(__dirname, 'machine_tasks.csv'));

  console.log(`  ✅ Parsed ${machines.length} machines`);
  console.log(`  ✅ Parsed ${tasks.length} maintenance tasks`);

  // Write to Machine Service data directory
  const machineDataDir = path.join(__dirname, '..', 'machine-service', 'data');
  fs.mkdirSync(machineDataDir, { recursive: true });
  fs.writeFileSync(
    path.join(machineDataDir, 'machines.json'),
    JSON.stringify(machines, null, 2)
  );
  console.log(`\n  📁 Written machines.json → machine-service/data/`);

  // Write to Task Service data directory
  const taskDataDir = path.join(__dirname, '..', 'task-service', 'data');
  fs.mkdirSync(taskDataDir, { recursive: true });
  fs.writeFileSync(
    path.join(taskDataDir, 'tasks.json'),
    JSON.stringify(tasks, null, 2)
  );
  console.log(`  📁 Written tasks.json → task-service/data/`);

  // Write to Notification Service data directory
  const notifDataDir = path.join(__dirname, '..', 'notification-service', 'data');
  fs.mkdirSync(notifDataDir, { recursive: true });
  fs.writeFileSync(
    path.join(notifDataDir, 'notifications.json'),
    JSON.stringify([], null, 2)
  );
  console.log(`  📁 Written notifications.json → notification-service/data/`);

  console.log('\n🎉 Seeding complete!\n');
}

seed();
