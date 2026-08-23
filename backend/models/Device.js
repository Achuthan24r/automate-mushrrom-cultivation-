import mongoose from 'mongoose';

const deviceSchema = new mongoose.Schema({
  deviceName: {
    type: String,
    default: 'HC-05'
  },
  bluetoothStatus: {
    type: String,
    enum: ['CONNECTED', 'DISCONNECTED', 'SCANNING', 'PAIRING', 'OFFLINE'],
    default: 'DISCONNECTED'
  },
  arduinoStatus: {
    type: String,
    enum: ['ONLINE', 'OFFLINE', 'STANDBY', 'DEGRADED'],
    default: 'OFFLINE'
  },
  temperatureSensorStatus: {
    type: String,
    enum: ['ONLINE', 'OFFLINE', 'ERROR'],
    default: 'ONLINE'
  },
  humiditySensorStatus: {
    type: String,
    enum: ['ONLINE', 'OFFLINE', 'ERROR'],
    default: 'ONLINE'
  },
  colorSensorStatus: {
    type: String,
    enum: ['ONLINE', 'OFFLINE', 'CALIBRATING', 'ERROR'],
    default: 'ONLINE'
  },
  sprayerRelayStatus: {
    type: String,
    enum: ['READY', 'ACTIVE', 'ERROR'],
    default: 'READY'
  },
  fanRelayStatus: {
    type: String,
    enum: ['READY', 'ACTIVE', 'ERROR'],
    default: 'READY'
  },
  motorRelayStatus: {
    type: String,
    enum: ['READY', 'ACTIVE', 'ERROR'],
    default: 'READY'
  },
  lastSeen: {
    type: Date,
    default: Date.now
  },
  connectionType: {
    type: String,
    default: 'BLUETOOTH_HC05'
  },
  baudRate: {
    type: Number,
    default: 9600
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

const Device = mongoose.models.Device || mongoose.model('Device', deviceSchema);
export default Device;
