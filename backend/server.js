import express from 'express';
import http from 'http';
import { Server } from 'socket.io';
import cors from 'cors';
import dotenv from 'dotenv';
import { connectDB, getDbStatus, memoryStore } from './config/db.js';
import { watchdog } from './services/staleDataWatchdog.js';
import { setupSocketIO } from './socket/socketHandler.js';

// Routes
import sensorRoutes from './routes/sensorRoutes.js';
import deviceRoutes from './routes/deviceRoutes.js';
import alertRoutes from './routes/alertRoutes.js';
import farmRoutes from './routes/farmRoutes.js';
import settingsRoutes from './routes/settingsRoutes.js';

dotenv.config();

const app = express();
const server = http.createServer(app);

// Initialize Socket.IO
const io = new Server(server, {
  cors: {
    origin: '*',
    methods: ['GET', 'POST', 'PATCH', 'DELETE', 'PUT']
  }
});

app.set('io', io);

// Middleware
app.use(cors());
app.use(express.json());

// API Routes
app.use('/api/sensor-data', sensorRoutes);
app.use('/api/device', deviceRoutes);
app.use('/api/alerts', alertRoutes);
app.use('/api/farm', farmRoutes);
app.use('/api/settings', settingsRoutes);

// Health Check
app.get('/api/health', (req, res) => {
  const dbStatus = getDbStatus();
  const watchdogStatus = watchdog.getStatus();
  res.json({
    status: 'HEALTHY',
    service: 'MushroomGuard Telemetry Engine',
    timestamp: new Date(),
    database: dbStatus,
    watchdog: watchdogStatus
  });
});

// Seed some initial historical points if empty so graphs start with informative context
const seedInitialData = () => {
  const now = Date.now();
  if (memoryStore.SensorReading.length === 0) {
    for (let i = 20; i >= 0; i--) {
      const timeOffset = i * 60 * 1000; // 1 min increments
      const temp = Number((25.0 + Math.sin(i / 3) * 0.8 + (Math.random() * 0.4 - 0.2)).toFixed(1));
      const hum = Number((82.0 + Math.cos(i / 4) * 2.5 + (Math.random() * 1.0 - 0.5)).toFixed(1));
      const r = Math.round(180 + Math.random() * 6 - 3);
      const g = Math.round(175 + Math.random() * 6 - 3);
      const b = Math.round(170 + Math.random() * 6 - 3);

      memoryStore.SensorReading.push({
        _id: 'seed_' + i,
        temperature: temp,
        humidity: hum,
        red: r,
        green: g,
        blue: b,
        mushroomHealth: 'HEALTHY',
        sprayerStatus: hum < 80 ? 'ON' : 'OFF',
        fanStatus: temp > 25.5 ? 'ON' : 'OFF',
        motorStatus: 'OFF',
        automationStatus: 'AUTOMATIC',
        sprayerReason: hum < 80 ? 'Humidity below target threshold' : 'Humidity within optimal range',
        fanReason: temp > 25.5 ? 'Air exchange circulation active' : 'Temperature optimal',
        motorReason: 'Collection cycle standby',
        environmentalStatus: 'OPTIMAL',
        healthDisclaimer: 'Color-based health indication — not a clinical pathology diagnosis.',
        rawPacket: `TEMP:${temp},HUM:${hum},SPRAY:${hum < 80 ? 'ON' : 'OFF'},FAN:${temp > 25.5 ? 'ON' : 'OFF'},MOTOR:OFF,HEALTH:GOOD,RED:${r},GREEN:${g},BLUE:${b}`,
        timestamp: new Date(now - timeOffset)
      });
    }
  }
};

const PORT = process.env.PORT || 5000;

const startServer = async () => {
  await connectDB();
  seedInitialData();

  // Initialize watchdog with 8s default timeout
  watchdog.init(io, 8);

  // Setup socket handlers
  setupSocketIO(io);

  server.listen(PORT, () => {
    console.log(`====================================================`);
    console.log(`🍄 MushroomGuard Backend Telemetry Service Running`);
    console.log(`📡 Port: ${PORT}`);
    console.log(`🔌 REST API: http://localhost:${PORT}/api/sensor-data`);
    console.log(`⚡ Socket.IO Ready on ws://localhost:${PORT}`);
    console.log(`====================================================`);
  });
};

startServer().catch(err => {
  console.error('[Server Error]', err);
});
