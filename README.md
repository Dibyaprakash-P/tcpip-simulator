# 🌐 TCP/IP Network Simulator

A **real-time, interactive TCP/IP protocol stack simulator** that visualizes how data travels through the 5 layers of the TCP/IP model — from Application to Physical and back. Built with React and backed by MongoDB for persistent simulation history.

[![Live Demo](https://img.shields.io/badge/🚀_Live_Demo-tcpip2.vercel.app-000?style=for-the-badge&logo=vercel)](https://tcpip2.vercel.app)
[![Backend API](https://img.shields.io/badge/⚙️_API-Render-46E3B7?style=for-the-badge&logo=render)](https://tcpip-simulator-api.onrender.com/api/health)

---

## ✨ Features

### 🔄 Full Simulation Flow
- **Encapsulation** — Watch data get wrapped with TCP, IP, MAC, and Physical headers layer by layer
- **Transmission** — Animated broadcast signal across the network
- **MAC Address Checking** — Each device checks if the frame is addressed to it (match ✓ / mismatch ✗)
- **De-encapsulation** — Receiver strips headers layer by layer to extract the original data
- **Success Banner** — Animated celebration when data is delivered

### 🖥️ Device Management
- Add, edit, and remove network devices (up to 12)
- Custom device names, IP addresses, and MAC addresses
- Drag-and-drop device positioning on the network canvas
- Visual indicators for sender (TX), receiver (RX), and MAC check results

### 📊 Simulation Timeline
- Step-by-step visual timeline of the entire simulation
- Click any step to review packet state at that point
- Layer transition indicators (DATA → SEGMENT → PACKET → FRAME → BITS)

### 🕐 Persistent History (MongoDB)
- Every completed simulation is **automatically saved** to MongoDB
- History sidebar shows past simulations with:
  - Sender → Receiver route
  - Data transmitted
  - Device count
  - Success/failure status
  - Expandable details (IPs, MACs, all devices)
- Clear individual records or all history

### 🎮 Playback Controls
- **Play/Pause** — Run simulation automatically
- **Step Mode** — Advance one step at a time
- **Speed Control** — Adjust simulation speed (0.5x – 3x)
- **Reset** — Start fresh with current configuration

---

## 🏗️ Architecture

```
┌─────────────────────────────────────────────────────┐
│                    Frontend (React)                  │
│              Deployed on Vercel                      │
│                                                     │
│  ┌─────────┐  ┌──────────┐  ┌───────────────────┐  │
│  │ Network │  │ Control  │  │   Simulation      │  │
│  │ Canvas  │  │ Panel    │  │   History Panel   │  │
│  └─────────┘  └──────────┘  └─────────┬─────────┘  │
│                                       │             │
└───────────────────────────────────────┼─────────────┘
                                        │ REST API
┌───────────────────────────────────────┼─────────────┐
│                Backend (Express.js)   │             │
│              Deployed on Render       │             │
│                                       ▼             │
│  ┌────────────────────────────────────────────────┐ │
│  │  GET  /api/simulations     — Fetch history     │ │
│  │  POST /api/simulations     — Save simulation   │ │
│  │  DELETE /api/simulations/:id — Delete one      │ │
│  │  DELETE /api/simulations     — Clear all       │ │
│  │  GET  /api/health           — Health check     │ │
│  └──────────────────────┬─────────────────────────┘ │
│                         │                           │
└─────────────────────────┼───────────────────────────┘
                          │ Mongoose
┌─────────────────────────┼───────────────────────────┐
│          MongoDB Atlas (Cloud Database)              │
│                                                     │
│  Collection: simulations                            │
│  Fields: sender, receiver, data, devices,           │
│          deviceCount, result, duration, stepCount    │
└─────────────────────────────────────────────────────┘
```

---

## 🛠️ Tech Stack

| Layer | Technology |
|-------|-----------|
| **Frontend** | React 19, Vite 8, Framer Motion, Tailwind CSS, Lucide Icons |
| **Backend** | Node.js, Express.js, Mongoose |
| **Database** | MongoDB (Atlas for production, local for dev) |
| **Deployment** | Vercel (frontend), Render (backend), MongoDB Atlas (database) |

---

## 🚀 Getting Started

### Prerequisites

- [Node.js](https://nodejs.org/) (v18+)
- [MongoDB](https://www.mongodb.com/try/download/community) (local) or a [MongoDB Atlas](https://www.mongodb.com/atlas) connection string

### Installation

```bash
# Clone the repository
git clone https://github.com/Dibyaprakash-P/tcpip-simulator.git
cd tcpip-simulator

# Install frontend dependencies
npm install

# Install backend dependencies
cd server
npm install
cd ..
```

### Running Locally

```bash
# Start both frontend and backend with one command
npm run dev
```

This runs:
- **Frontend** at `http://localhost:5173`
- **Backend** at `http://localhost:3001`

The Vite dev server proxies `/api` requests to the backend automatically.

### Environment Variables

#### Backend (`server/`)
| Variable | Description | Default |
|----------|-------------|---------|
| `PORT` | Server port | `3001` |
| `MONGODB_URI` | MongoDB connection string | `mongodb://localhost:27017/tcpip_simulator` |
| `CORS_ORIGIN` | Allowed frontend origins (comma-separated) | `http://localhost:5173` |

#### Frontend
| Variable | Description | Default |
|----------|-------------|---------|
| `VITE_API_URL` | Backend API base URL | `/api` (proxied in dev) |

---

## 📁 Project Structure

```
tcpip-simulator/
├── server/                    # Backend (Express.js)
│   ├── index.js               # Server entry point
│   ├── models/
│   │   └── Simulation.js      # Mongoose schema
│   ├── routes/
│   │   └── simulations.js     # REST API routes
│   └── package.json
│
├── src/                       # Frontend (React)
│   ├── components/
│   │   ├── ControlPanel.jsx       # Top bar with playback controls
│   │   ├── NetworkCanvas.jsx      # Visual network topology
│   │   ├── DeviceNode.jsx         # Individual device component
│   │   ├── DeviceManager.jsx      # Add/edit/remove devices
│   │   ├── SimulationTimeline.jsx # Step-by-step timeline
│   │   ├── SimulationHistory.jsx  # MongoDB-backed history sidebar
│   │   ├── LayerStack.jsx         # TCP/IP layer visualization
│   │   ├── EncapsulationFlow.jsx  # Encapsulation animation
│   │   └── DeencapsulationFlow.jsx# De-encapsulation animation
│   ├── context/
│   │   └── NetworkContext.jsx # Global state management (useReducer)
│   ├── services/
│   │   └── api.js             # Frontend API service layer
│   ├── simulation/
│   │   └── simulationEngine.js# Protocol constants and helpers
│   ├── App.jsx                # Root layout
│   ├── main.jsx               # Entry point
│   └── index.css              # Global styles & design tokens
│
├── package.json               # Frontend dependencies & scripts
├── vite.config.js             # Vite config with API proxy
└── tailwind.config.js         # Tailwind CSS config
```

---

## 🌍 Deployment

The app is deployed across three services:

| Service | Platform | URL |
|---------|----------|-----|
| Frontend | Vercel | [tcpip2.vercel.app](https://tcpip2.vercel.app) |
| Backend | Render | [tcpip-simulator-api.onrender.com](https://tcpip-simulator-api.onrender.com/api/health) |
| Database | MongoDB Atlas | Cloud cluster (free tier) |

> **Note:** The Render free tier spins down after 15 minutes of inactivity. The first request after idle may take 30–60 seconds to cold start.

---

## 📡 API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/api/simulations` | Fetch all simulations (newest first, max 50) |
| `POST` | `/api/simulations` | Save a new simulation record |
| `DELETE` | `/api/simulations/:id` | Delete a specific simulation |
| `DELETE` | `/api/simulations` | Clear all simulation history |
| `GET` | `/api/health` | Health check (server + DB status) |

---

## 🧠 How TCP/IP Simulation Works

1. **Application Layer** — Raw data is prepared for transmission
2. **Transport Layer** — TCP header added (ports, sequence numbers, flags) → Data becomes a **Segment**
3. **Network Layer** — IP header added (source/destination IPs, TTL) → Segment becomes a **Packet**
4. **Data Link Layer** — MAC header added (source/destination MACs) → Packet becomes a **Frame**
5. **Physical Layer** — Frame converted to **Bits** for transmission

After transmission, each device on the network checks the destination MAC address:
- **Mismatch** → Frame is dropped
- **Match** → Frame is accepted and de-encapsulated back up through all 5 layers

---

## 📄 License

This project is open source and available for educational purposes.

---

<p align="center">
  Built with ❤️ to make networking concepts visual and interactive
</p>
