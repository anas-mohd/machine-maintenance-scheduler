# 🏭 Machine Maintenance Scheduler

> **Microservice-based maintenance scheduling platform for manufacturing plants**

A full-stack web application that manages maintenance tasks for industrial machines. Built with a microservices architecture featuring inter-service communication, a modern React frontend, and Docker deployment support.

---

## 📋 Table of Contents

- [Architecture Overview](#architecture-overview)
- [Tech Stack](#tech-stack)
- [Microservices](#microservices)
- [Quick Start](#quick-start)
- [API Documentation](#api-documentation)
- [Project Structure](#project-structure)
- [Features](#features)

---

## 🏗️ Architecture Overview

```
┌─────────────────────────────────────────────────────────┐
│                    React Frontend                       │
│                   (Port 5173)                           │
└──────────────────────┬──────────────────────────────────┘
                       │ HTTP
┌──────────────────────▼──────────────────────────────────┐
│                   API Gateway                           │
│                   (Port 3000)                           │
│    Routes + Proxy + Aggregated Dashboard Endpoint       │
└──────┬───────────────┬──────────────────┬───────────────┘
       │               │                  │
┌──────▼─────┐  ┌──────▼──────┐  ┌────────▼────────┐
│  Machine   │  │    Task     │  │  Notification   │
│  Service   │  │   Service   │  │    Service      │
│ (Port 3001)│  │ (Port 3002) │  │  (Port 3003)    │
│            │  │             │  │                 │
│ machines   │  │   tasks     │  │  Inter-service  │
│ .json      │  │   .json     │  │  HTTP calls to  │
│            │  │             │  │  Task + Machine │
└────────────┘  └─────────────┘  └─────────────────┘
```

### Inter-Service Communication
- **Notification Service** makes HTTP REST calls to both the **Machine Service** and **Task Service** to:
  - Fetch overdue tasks and generate alerts
  - Fetch machine details for enriched notification data
  - Detect machines in "down" status
- **API Gateway** aggregates data from all three services for the `/api/dashboard` endpoint

---

## 🛠️ Tech Stack

| Component | Technology |
|-----------|-----------|
| **Frontend** | React 18, Vite, React Router v6 |
| **Backend** | Node.js, Express.js |
| **API Gateway** | Express + http-proxy-middleware |
| **Data Store** | JSON file-based (portable, no DB setup) |
| **Containerization** | Docker, Docker Compose |
| **Styling** | Custom CSS with glassmorphism design |
| **Font** | Inter (Google Fonts) |

---

## 🔧 Microservices

### 1. Machine Service (Port 3001)
Manages manufacturing equipment — CRUD operations, status tracking, and statistics.

### 2. Task Service (Port 3002)
Handles maintenance task scheduling, upcoming/overdue queries, task completion, and analytics.

### 3. Notification Service (Port 3003)
Generates alerts by communicating with other services. Detects overdue tasks, upcoming deadlines, and machines that are down.

### 4. API Gateway (Port 3000)
Single entry point that routes requests to appropriate microservices and provides aggregated endpoints.

---

## 🚀 Quick Start

### Prerequisites
- **Node.js** v16+ and **npm**
- (Optional) **Docker** and **Docker Compose** for containerized deployment

### Option 1: Local Development

```bash
# 1. Clone the repository
git clone <your-repo-url>
cd machine-maintenance-scheduler

# 2. Install all dependencies
cd machine-service && npm install && cd ..
cd task-service && npm install && cd ..
cd notification-service && npm install && cd ..
cd api-gateway && npm install && cd ..
cd frontend && npm install && cd ..

# 3. Seed sample data from CSV files
node data/seed.js

# 4. Start all backend services (run each in a separate terminal)
cd machine-service && npm start        # Terminal 1 → Port 3001
cd task-service && npm start           # Terminal 2 → Port 3002
cd notification-service && npm start   # Terminal 3 → Port 3003
cd api-gateway && npm start            # Terminal 4 → Port 3000

# OR start all backend services at once:
node start-all.js

# 5. Start the frontend (separate terminal)
cd frontend && npm run dev             # Terminal 5 → Port 5173
```

### Option 2: Docker Compose

```bash
# Seed data first
node data/seed.js

# Build and start all services
docker-compose up --build

# Access the application at http://localhost:5173
```

### Access Points
| Service | URL |
|---------|-----|
| **Frontend** | http://localhost:5173 |
| **API Gateway** | http://localhost:3000 |
| **Machine Service** | http://localhost:3001 |
| **Task Service** | http://localhost:3002 |
| **Notification Service** | http://localhost:3003 |

---

## 📡 API Documentation

### Machine Service (`/api/machines`)

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/api/machines` | List all machines (query: `status`, `type`, `location`, `search`) |
| `GET` | `/api/machines/stats` | Get machine statistics |
| `GET` | `/api/machines/:id` | Get machine by ID |
| `POST` | `/api/machines` | Create a new machine |
| `PUT` | `/api/machines/:id` | Update machine |
| `PATCH` | `/api/machines/:id/status` | Update machine status |
| `DELETE` | `/api/machines/:id` | Delete machine |

### Task Service (`/api/tasks`)

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/api/tasks` | List all tasks (query: `machineId`, `status`, `priority`, `taskType`, `fromDate`, `toDate`, `search`) |
| `GET` | `/api/tasks/stats` | Get task statistics |
| `GET` | `/api/tasks/upcoming` | Get upcoming tasks (query: `days`, default 7) |
| `GET` | `/api/tasks/overdue` | Get overdue tasks |
| `GET` | `/api/tasks/:id` | Get task by ID |
| `POST` | `/api/tasks` | Create/schedule a new task |
| `PUT` | `/api/tasks/:id` | Update task |
| `PATCH` | `/api/tasks/:id/complete` | Mark task as completed |
| `DELETE` | `/api/tasks/:id` | Delete task |

### Notification Service (`/api/notifications`)

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/api/notifications` | Get all active alerts |
| `GET` | `/api/notifications/overdue` | Get overdue task alerts |
| `GET` | `/api/notifications/upcoming` | Get upcoming task reminders |
| `POST` | `/api/notifications/check` | Trigger alert refresh |
| `PATCH` | `/api/notifications/:id/dismiss` | Dismiss an alert |

### API Gateway (`/api/dashboard`)

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/api/dashboard` | Aggregated data from all services |

---

## 📁 Project Structure

```
machine-maintenance-scheduler/
├── api-gateway/
│   ├── src/
│   │   ├── index.js            # Gateway server
│   │   └── proxy.js            # Proxy routing rules
│   ├── Dockerfile
│   └── package.json
├── machine-service/
│   ├── src/
│   │   ├── controllers/        # Business logic
│   │   ├── models/             # Data store (JSON)
│   │   ├── routes/             # Express routes
│   │   └── index.js            # Service entry
│   ├── Dockerfile
│   └── package.json
├── task-service/
│   ├── src/
│   │   ├── controllers/
│   │   ├── models/
│   │   ├── routes/
│   │   └── index.js
│   ├── Dockerfile
│   └── package.json
├── notification-service/
│   ├── src/
│   │   ├── routes/
│   │   ├── services/           # Alert checker (inter-service comm)
│   │   └── index.js
│   ├── Dockerfile
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── pages/              # React page components
│   │   ├── services/           # API service layer
│   │   ├── App.jsx             # Main app with routing
│   │   ├── main.jsx            # Entry point
│   │   └── index.css           # Design system
│   ├── index.html
│   ├── vite.config.js
│   ├── Dockerfile
│   └── package.json
├── data/
│   ├── machines.csv            # Input: Machine data
│   ├── machine_tasks.csv       # Input: Task data
│   └── seed.js                 # CSV → JSON seeder
├── docker-compose.yml
├── start-all.js                # Start all services
├── package.json                # Root scripts
├── .env.example
└── README.md
```

---

## ✨ Features

### Core Requirements
- ✅ Display machine status for any selected machine
- ✅ Schedule new maintenance tasks
- ✅ Query upcoming due tasks
- ✅ Update maintenance records

### Beyond Requirements
- 🎯 **Dashboard Analytics** — Real-time KPIs with priority distribution
- 🔔 **Smart Alert System** — Separate notification microservice with overdue detection
- 📊 **Task Priority System** — Critical/High/Medium/Low with color-coded urgency
- 📜 **Maintenance Timeline** — Visual history per machine
- 🔍 **Advanced Filtering** — Search, filter by status/priority/type/machine
- 🎨 **Premium Dark UI** — Glassmorphism design with smooth animations
- 🐳 **Docker Ready** — One-command deployment via Docker Compose
- 🔗 **Inter-service Communication** — Notification service calls Task & Machine services
- 📄 **CSV Input Support** — Seed data from CSV files
- 📱 **Responsive Design** — Works on mobile and desktop

---

## 📊 Sample Data

The application comes pre-loaded with:
- **15 machines** across 4 buildings (CNC Lathes, Welding Robots, Assembly Lines, etc.)
- **32 maintenance tasks** with various statuses, priorities, and types

---

## 👤 Author

**Aditya Srivastava**

Built for the NTT DATA Smart Service Request Portal Case Study.
