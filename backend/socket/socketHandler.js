import { parseSensorPacket } from '../services/parserService.js';
import { watchdog } from '../services/staleDataWatchdog.js';
import SensorReading from '../models/SensorReading.js';
import Settings from '../models/Settings.js';
import { memoryStore, getDbStatus } from '../config/db.js';
import { evaluateTelemetryAlerts } from '../services/healthEvaluationService.js';

export const setupSocketIO = (io) => {
  io.on('connection', (socket) => {
    console.log(`[Socket.IO] Client connected: ${socket.id}`);

    // Send immediate initial status
    socket.emit('device:status', {
      watchdog: watchdog.getStatus()
    });

    // Handle direct hardware packet ingestion from browser Web Bluetooth / Web Serial
    socket.on('hardware:raw_packet', async (data) => {
      try {
        const rawPacket = typeof data === 'string' ? data : data?.rawPacket;
        if (!rawPacket) return;

        const { isMockMode } = getDbStatus();
        let previous = null;
        if (!isMockMode) {
          previous = await SensorReading.findOne().sort({ timestamp: -1 });
        } else {
          previous = memoryStore.SensorReading[0] || null;
        }

        const parsed = parseSensorPacket(rawPacket, previous);

        // Save
        let savedReading;
        if (!isMockMode) {
          savedReading = await SensorReading.create(parsed);
        } else {
          savedReading = { _id: 'reading_' + Date.now(), ...parsed };
          memoryStore.SensorReading.unshift(savedReading);
          if (memoryStore.SensorReading.length > 1000) memoryStore.SensorReading.pop();
        }

        watchdog.recordPacket();

        let settings = isMockMode ? memoryStore.Settings : (await Settings.findOne() || {});
        await evaluateTelemetryAlerts(parsed, settings, io);

        // Broadcast to all clients
        io.emit('sensor:update', {
          reading: savedReading,
          watchdog: watchdog.getStatus()
        });
      } catch (err) {
        console.error('[Socket.IO] Error processing hardware raw packet:', err.message);
      }
    });

    // Heartbeat
    socket.on('ping', () => {
      socket.emit('pong', { time: Date.now() });
    });

    socket.on('disconnect', () => {
      console.log(`[Socket.IO] Client disconnected: ${socket.id}`);
    });
  });
};
