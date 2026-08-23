import mongoose from 'mongoose';

let isConnected = false;
let isMockMode = true; // default to resilient in-memory until connected

export const memoryStore = {
  SensorReading: [],
  Alert: [
    {
      _id: 'alert_init_1',
      type: 'SYSTEM',
      message: 'MushroomGuard monitoring service initialized and ready.',
      severity: 'info',
      timestamp: new Date(),
      resolved: false
    }
  ],
  Device: [
    {
      _id: 'dev_1',
      deviceName: 'Arduino Uno (HC-05)',
      bluetoothStatus: 'DISCONNECTED',
      arduinoStatus: 'ONLINE',
      lastSeen: new Date(),
      connectionType: 'BLUETOOTH_HC05',
      baudRate: 9600
    }
  ],
  Settings: {
    farmName: 'MushroomGuard Smart Cultivation Unit #1',
    mushroomSpecies: 'Oyster Mushroom (Pleurotus ostreatus)',
    tempMin: 18.0,
    tempMax: 26.0,
    tempCriticalHigh: 29.0,
    tempCriticalLow: 15.0,
    humidityMin: 80.0,
    humidityMax: 95.0,
    humidityCriticalLow: 70.0,
    targetRed: 180,
    targetGreen: 175,
    targetBlue: 170,
    colorTolerance: 40,
    staleTimeoutSec: 8,
    autoSprayerThreshold: 75.0,
    autoFanThreshold: 28.0,
    audioAlertsEnabled: true
  }
};

export const connectDB = async () => {
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    console.log('[Database] No MONGODB_URI provided. Running in high-performance in-memory persistence mode.');
    isConnected = false;
    isMockMode = true;
    return;
  }

  try {
    mongoose.set('strictQuery', false);
    await mongoose.connect(uri, {
      serverSelectionTimeoutMS: 2000,
      connectTimeoutMS: 2000
    });
    isConnected = true;
    isMockMode = false;
    console.log(`[Database] MongoDB Connected successfully to ${uri}`);
  } catch (err) {
    console.warn(`[Database] MongoDB connection error (${err.message}). Defaulting to In-Memory Persistence Mode.`);
    isConnected = false;
    isMockMode = true;
  }
};

export const getDbStatus = () => ({
  isConnected,
  isMockMode,
  driver: isMockMode ? 'In-Memory Telemetry Engine' : 'Mongoose / MongoDB'
});
