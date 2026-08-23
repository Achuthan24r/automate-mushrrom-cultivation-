import Alert from '../models/Alert.js';
import { memoryStore, getDbStatus } from '../config/db.js';

/**
 * Anomaly and alert detection engine for mushroom cultivation
 */
export const evaluateTelemetryAlerts = async (telemetry, settings, io) => {
  const alertsToCreate = [];
  const now = new Date();

  // 1. High Temperature
  if (telemetry.temperature >= (settings.tempCriticalHigh || 29.0)) {
    alertsToCreate.push({
      type: 'HIGH_TEMP',
      message: `⚠ Critical High Temperature: ${telemetry.temperature}°C (Limit: ${settings.tempCriticalHigh || 29}°C). Ventilation fan initiated by Arduino.`,
      severity: 'critical',
      timestamp: now,
      resolved: false
    });
  } else if (telemetry.temperature > (settings.tempMax || 26.0)) {
    alertsToCreate.push({
      type: 'HIGH_TEMP',
      message: `⚠ Elevated Temperature: ${telemetry.temperature}°C (Ideal: ${settings.tempMin}-${settings.tempMax}°C)`,
      severity: 'warning',
      timestamp: now,
      resolved: false
    });
  }

  // 2. Low Humidity
  if (telemetry.humidity <= (settings.humidityCriticalLow || 70.0)) {
    alertsToCreate.push({
      type: 'LOW_HUMIDITY',
      message: `⚠ Critical Low Humidity: ${telemetry.humidity}% — Sprayer activated by Arduino automation.`,
      severity: 'critical',
      timestamp: now,
      resolved: false
    });
  } else if (telemetry.humidity < (settings.humidityMin || 80.0)) {
    alertsToCreate.push({
      type: 'LOW_HUMIDITY',
      message: `⚠ Low Humidity Detected: ${telemetry.humidity}% (Target: ${settings.humidityMin}%+)`,
      severity: 'warning',
      timestamp: now,
      resolved: false
    });
  }

  // 3. Color Sensor Mushroom Health
  if (telemetry.mushroomHealth === 'DISEASE SUSPECTED' || telemetry.mushroomHealth === 'DISEASE') {
    alertsToCreate.push({
      type: 'COLOR_ABNORMAL',
      message: `⚠ Possible Mushroom Health Issue Detected: Color sensor readings (R:${telemetry.red} G:${telemetry.green} B:${telemetry.blue}) indicate potential discoloration or bacterial blotch.`,
      severity: 'critical',
      timestamp: now,
      resolved: false
    });
  } else if (telemetry.mushroomHealth === 'WARNING') {
    alertsToCreate.push({
      type: 'COLOR_ABNORMAL',
      message: `⚠ Color Shift Warning: Mushroom cap surface color (R:${telemetry.red} G:${telemetry.green} B:${telemetry.blue}) is deviating from baseline.`,
      severity: 'warning',
      timestamp: now,
      resolved: false
    });
  }

  // Persist alerts and broadcast via Socket.IO
  const { isMockMode } = getDbStatus();
  for (const alertData of alertsToCreate) {
    try {
      // Avoid duplicate spam alerts of same type within last 60 seconds
      let recentAlert = null;
      if (!isMockMode) {
        recentAlert = await Alert.findOne({
          type: alertData.type,
          resolved: false,
          timestamp: { $gte: new Date(Date.now() - 60000) }
        });
      } else {
        recentAlert = memoryStore.Alert.find(
          a => a.type === alertData.type && !a.resolved && (Date.now() - new Date(a.timestamp).getTime()) < 60000
        );
      }

      if (!recentAlert) {
        let createdAlert;
        if (!isMockMode) {
          createdAlert = await Alert.create(alertData);
        } else {
          createdAlert = { _id: 'alert_' + Date.now() + '_' + Math.random().toString(36).substr(2, 5), ...alertData };
          memoryStore.Alert.unshift(createdAlert);
          if (memoryStore.Alert.length > 100) memoryStore.Alert.pop();
        }

        if (io) {
          io.emit('alert:new', createdAlert);
        }
      }
    } catch (err) {
      console.error('[HealthEngine] Error creating alert:', err.message);
    }
  }
};
