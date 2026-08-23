import SensorReading from '../models/SensorReading.js';
import Settings from '../models/Settings.js';
import { memoryStore, getDbStatus } from '../config/db.js';
import { parseSensorPacket } from '../services/parserService.js';
import { evaluateTelemetryAlerts } from '../services/healthEvaluationService.js';
import { watchdog } from '../services/staleDataWatchdog.js';

/**
 * Ingest new sensor telemetry from client Bluetooth / gateway / Arduino
 * Supports either parsed JSON body or { rawPacket: "TEMP:25.4,..." }
 */
export const postSensorData = async (req, res) => {
  try {
    const { isMockMode } = getDbStatus();
    let telemetryData;

    // Check if raw packet string is provided
    if (req.body.rawPacket && typeof req.body.rawPacket === 'string') {
      let previous = null;
      if (!isMockMode) {
        previous = await SensorReading.findOne().sort({ timestamp: -1 });
      } else {
        previous = memoryStore.SensorReading[0] || null;
      }
      telemetryData = parseSensorPacket(req.body.rawPacket, previous);
    } else {
      // Body already contains structured JSON
      telemetryData = {
        temperature: Number(parseFloat(req.body.temperature || 24.0).toFixed(1)),
        humidity: Number(parseFloat(req.body.humidity || 80.0).toFixed(1)),
        red: Math.max(0, Math.min(255, Math.round(req.body.red ?? 180))),
        green: Math.max(0, Math.min(255, Math.round(req.body.green ?? 175))),
        blue: Math.max(0, Math.min(255, Math.round(req.body.blue ?? 170))),
        mushroomHealth: req.body.mushroomHealth || 'HEALTHY',
        sprayerStatus: req.body.sprayerStatus === 'ON' ? 'ON' : 'OFF',
        fanStatus: req.body.fanStatus === 'ON' ? 'ON' : 'OFF',
        motorStatus: req.body.motorStatus === 'ON' ? 'ON' : 'OFF',
        automationStatus: 'AUTOMATIC',
        sprayerReason: req.body.sprayerReason || (req.body.sprayerStatus === 'ON' ? 'Humidity below target threshold' : 'Humidity within target range'),
        fanReason: req.body.fanReason || (req.body.fanStatus === 'ON' ? 'Cooling / air circulation active' : 'Temperature within normal limits'),
        motorReason: req.body.motorReason || (req.body.motorStatus === 'ON' ? 'Collection cycle active' : 'Collection mechanism standby'),
        environmentalStatus: (req.body.temperature > 28 || req.body.humidity < 75) ? 'WARNING' : 'OPTIMAL',
        healthDisclaimer: 'Color-based health indication — not a clinical pathology diagnosis.',
        rawPacket: req.body.rawPacket || `TEMP:${req.body.temperature},HUM:${req.body.humidity},SPRAY:${req.body.sprayerStatus},FAN:${req.body.fanStatus},MOTOR:${req.body.motorStatus},HEALTH:${req.body.mushroomHealth},RED:${req.body.red},GREEN:${req.body.green},BLUE:${req.body.blue}`,
        timestamp: new Date()
      };
    }

    // Save to Database / Memory
    let savedReading;
    if (!isMockMode) {
      savedReading = await SensorReading.create(telemetryData);
    } else {
      savedReading = { _id: 'reading_' + Date.now() + '_' + Math.random().toString(36).substr(2, 5), ...telemetryData };
      memoryStore.SensorReading.unshift(savedReading);
      // Keep last 1000 items in memory
      if (memoryStore.SensorReading.length > 1000) memoryStore.SensorReading.pop();
    }

    // Record packet with watchdog
    watchdog.recordPacket();

    // Fetch settings for alert evaluation
    let settings;
    if (!isMockMode) {
      settings = await Settings.findOne() || {};
    } else {
      settings = memoryStore.Settings;
    }

    // Evaluate anomalies and trigger alerts if necessary
    const io = req.app.get('io');
    await evaluateTelemetryAlerts(telemetryData, settings, io);

    // Broadcast live telemetry update to all connected Socket.IO clients
    if (io) {
      io.emit('sensor:update', {
        reading: savedReading,
        watchdog: watchdog.getStatus()
      });
    }

    return res.status(201).json({
      success: true,
      data: savedReading
    });
  } catch (error) {
    console.error('[SensorController] Error processing sensor data:', error.message);
    return res.status(400).json({
      success: false,
      error: error.message
    });
  }
};

/**
 * Get latest single telemetry record
 */
export const getLatestSensorData = async (req, res) => {
  try {
    const { isMockMode } = getDbStatus();
    let latest = null;

    if (!isMockMode) {
      latest = await SensorReading.findOne().sort({ timestamp: -1 });
    } else {
      latest = memoryStore.SensorReading[0] || null;
    }

    const watchdogStatus = watchdog.getStatus();

    return res.status(200).json({
      success: true,
      data: latest,
      watchdog: watchdogStatus
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      error: error.message
    });
  }
};

/**
 * Get historical telemetry with filter ranges
 */
export const getSensorHistory = async (req, res) => {
  try {
    const { isMockMode } = getDbStatus();
    const { range = 'today', limit = 100 } = req.query;

    const now = new Date();
    let startDate = new Date();

    if (range === '1h') {
      startDate = new Date(now.getTime() - 60 * 60 * 1000);
    } else if (range === 'today') {
      startDate = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 0, 0, 0);
    } else if (range === '7d') {
      startDate = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
    } else if (range === '30d') {
      startDate = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
    } else {
      startDate = new Date(now.getTime() - 24 * 60 * 60 * 1000);
    }

    let history = [];

    if (!isMockMode) {
      history = await SensorReading.find({
        timestamp: { $gte: startDate }
      })
      .sort({ timestamp: -1 })
      .limit(parseInt(limit, 10));
    } else {
      history = memoryStore.SensorReading
        .filter(r => new Date(r.timestamp) >= startDate)
        .slice(0, parseInt(limit, 10));
    }

    return res.status(200).json({
      success: true,
      count: history.length,
      range,
      data: history
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      error: error.message
    });
  }
};
