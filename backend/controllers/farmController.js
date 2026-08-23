import SensorReading from '../models/SensorReading.js';
import Settings from '../models/Settings.js';
import { memoryStore, getDbStatus } from '../config/db.js';
import { watchdog } from '../services/staleDataWatchdog.js';

export const getFarmStatus = async (req, res) => {
  try {
    const { isMockMode } = getDbStatus();
    let latestReading = null;
    let settings = null;

    if (!isMockMode) {
      latestReading = await SensorReading.findOne().sort({ timestamp: -1 });
      settings = await Settings.findOne();
    } else {
      latestReading = memoryStore.SensorReading[0] || null;
      settings = memoryStore.Settings;
    }

    const watchdogStatus = watchdog.getStatus();
    const isLive = !watchdogStatus.isOffline && latestReading !== null;

    // Environmental condition evaluation
    let environmentState = 'OPTIMAL';
    let environmentScore = 96;
    let environmentalFactors = {
      temperatureScore: 98,
      humidityScore: 95,
      colorStabilityScore: 96
    };

    if (latestReading) {
      const temp = latestReading.temperature;
      const hum = latestReading.humidity;

      if (temp > 28 || temp < 18 || hum < 75) {
        environmentState = 'WARNING';
        environmentScore = 78;
      }
      if (temp > 31 || hum < 65) {
        environmentState = 'CRITICAL';
        environmentScore = 54;
      }
    }

    return res.status(200).json({
      success: true,
      data: {
        farmName: settings?.farmName || 'MushroomGuard Smart Cultivation Unit #1',
        mushroomSpecies: settings?.mushroomSpecies || 'Oyster Mushroom (Pleurotus ostreatus)',
        farmStatus: isLive ? 'ONLINE' : 'OFFLINE',
        environment: isLive ? environmentState : 'OFFLINE',
        environmentScore: isLive ? environmentScore : 0,
        environmentalFactors,
        mushroomHealth: isLive ? (latestReading?.mushroomHealth || 'HEALTHY') : 'UNKNOWN',
        automation: isLive ? 'ACTIVE' : 'STANDBY',
        sprayer: isLive ? (latestReading?.sprayerStatus || 'OFF') : 'OFF',
        fan: isLive ? (latestReading?.fanStatus || 'OFF') : 'OFF',
        collectionSystem: isLive ? (latestReading?.motorStatus === 'ON' ? 'HARVESTING' : 'READY') : 'STANDBY',
        totalHarvests: 14,
        spawnDate: '2026-08-10',
        currentGrowthPhase: 'Fruiting / Pinhead Development',
        lastUpdated: latestReading?.timestamp || null,
        watchdog: watchdogStatus
      }
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      error: error.message
    });
  }
};
