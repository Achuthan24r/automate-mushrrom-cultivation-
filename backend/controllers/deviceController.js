import Device from '../models/Device.js';
import { memoryStore, getDbStatus } from '../config/db.js';
import { watchdog } from '../services/staleDataWatchdog.js';

export const getDeviceStatus = async (req, res) => {
  try {
    const { isMockMode } = getDbStatus();
    let device;

    if (!isMockMode) {
      device = await Device.findOne().sort({ createdAt: -1 });
      if (!device) {
        device = await Device.create({
          deviceName: 'HC-05 (Arduino Uno Bridge)',
          bluetoothStatus: watchdog.isOffline ? 'DISCONNECTED' : 'CONNECTED',
          arduinoStatus: watchdog.isOffline ? 'OFFLINE' : 'ONLINE',
          lastSeen: watchdog.lastPacketTime || new Date()
        });
      }
    } else {
      device = memoryStore.Device[0];
      device.bluetoothStatus = watchdog.isOffline ? 'DISCONNECTED' : 'CONNECTED';
      device.arduinoStatus = watchdog.isOffline ? 'OFFLINE' : 'ONLINE';
      device.lastSeen = watchdog.lastPacketTime || device.lastSeen;
    }

    const watchdogStatus = watchdog.getStatus();

    return res.status(200).json({
      success: true,
      data: {
        ...device.toObject ? device.toObject() : device,
        watchdog: watchdogStatus,
        hardwareComponents: {
          arduino: { name: 'Arduino Uno / Nano ATmega328P', status: watchdog.isOffline ? 'OFFLINE' : 'ONLINE', role: 'Automation Microcontroller' },
          bluetooth: { name: 'HC-05 / HC-06 Bluetooth SPP', status: watchdog.isOffline ? 'DISCONNECTED' : 'CONNECTED', baudRate: 9600 },
          temperatureSensor: { name: 'DHT11 / DHT22 Sensor', status: watchdog.isOffline ? 'OFFLINE' : 'ONLINE', pin: 'D2' },
          humiditySensor: { name: 'DHT Capacitive RH Sensor', status: watchdog.isOffline ? 'OFFLINE' : 'ONLINE', pin: 'D2' },
          colorSensor: { name: 'TCS3200 / TCS34725 RGB Sensor', status: watchdog.isOffline ? 'OFFLINE' : 'ONLINE', pin: 'S0-S3, OUT:D8' },
          sprayerRelay: { name: 'Relay 1 (Ultrasonic / Solenoid Pump)', status: 'READY', pin: 'D4' },
          fanRelay: { name: 'Relay 2 (Exhaust / Air Exchange Fan)', status: 'READY', pin: 'D5' },
          collectionMotor: { name: 'Relay 3 / Motor Driver (Harvest Sweep)', status: 'READY', pin: 'D6' }
        }
      }
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      error: error.message
    });
  }
};

export const connectDevice = async (req, res) => {
  try {
    const { deviceName = 'HC-05', connectionType = 'BLUETOOTH_HC05' } = req.body;
    watchdog.recordPacket();

    const io = req.app.get('io');
    if (io) {
      io.emit('device:status', {
        bluetoothStatus: 'CONNECTED',
        arduinoStatus: 'ONLINE',
        dataStatus: 'LIVE',
        deviceName,
        connectionType,
        lastSeen: new Date()
      });
    }

    return res.status(200).json({
      success: true,
      message: `Successfully registered connection to ${deviceName}`,
      data: {
        bluetoothStatus: 'CONNECTED',
        arduinoStatus: 'ONLINE',
        deviceName,
        connectionType,
        connectedAt: new Date()
      }
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      error: error.message
    });
  }
};

export const disconnectDevice = async (req, res) => {
  try {
    watchdog.setExplicitDisconnect();

    return res.status(200).json({
      success: true,
      message: 'Device disconnected successfully',
      data: {
        bluetoothStatus: 'DISCONNECTED',
        arduinoStatus: 'OFFLINE',
        dataStatus: 'DATA OFFLINE'
      }
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      error: error.message
    });
  }
};
