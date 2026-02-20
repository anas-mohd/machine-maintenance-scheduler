const fs = require('fs');
const path = require('path');

const DATA_FILE = path.join(__dirname, '..', '..', 'data', 'machines.json');

class MachineStore {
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
    let machines = this._read();

    if (filters.status) {
      machines = machines.filter(m => m.status === filters.status);
    }
    if (filters.location) {
      machines = machines.filter(m => m.location.toLowerCase().includes(filters.location.toLowerCase()));
    }
    if (filters.type) {
      machines = machines.filter(m => m.type.toLowerCase().includes(filters.type.toLowerCase()));
    }
    if (filters.search) {
      const q = filters.search.toLowerCase();
      machines = machines.filter(m =>
        m.name.toLowerCase().includes(q) ||
        m.type.toLowerCase().includes(q) ||
        m.manufacturer.toLowerCase().includes(q) ||
        m.id.toLowerCase().includes(q)
      );
    }

    return machines;
  }

  getById(id) {
    const machines = this._read();
    return machines.find(m => m.id === id) || null;
  }

  create(machine) {
    const machines = this._read();
    machines.push(machine);
    this._write(machines);
    return machine;
  }

  update(id, updates) {
    const machines = this._read();
    const index = machines.findIndex(m => m.id === id);
    if (index === -1) return null;

    machines[index] = { ...machines[index], ...updates, id };
    this._write(machines);
    return machines[index];
  }

  updateStatus(id, status) {
    return this.update(id, { status });
  }

  delete(id) {
    const machines = this._read();
    const index = machines.findIndex(m => m.id === id);
    if (index === -1) return false;

    machines.splice(index, 1);
    this._write(machines);
    return true;
  }

  getStats() {
    const machines = this._read();
    return {
      total: machines.length,
      operational: machines.filter(m => m.status === 'operational').length,
      needsMaintenance: machines.filter(m => m.status === 'needs-maintenance').length,
      down: machines.filter(m => m.status === 'down').length,
      byType: machines.reduce((acc, m) => {
        acc[m.type] = (acc[m.type] || 0) + 1;
        return acc;
      }, {}),
      byLocation: machines.reduce((acc, m) => {
        acc[m.location] = (acc[m.location] || 0) + 1;
        return acc;
      }, {})
    };
  }
}

module.exports = new MachineStore();
