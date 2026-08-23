import mongoose from 'mongoose';

const sensorReadingSchema = new mongoose.Schema({
  temperature: {
    type: Number,
    required: true
  },
  humidity: {
    type: Number,
    required: true
  },
  red: {
    type: Number,
    default: 180
  },
  green: {
    type: Number,
    default: 175
  },
  blue: {
    type: Number,
    default: 170
  },
  mushroomHealth: {
    type: String,
    enum: ['HEALTHY', 'GOOD', 'WARNING', 'DISEASE', 'DISEASE SUSPECTED', 'UNKNOWN'],
    default: 'HEALTHY'
  },
  sprayerStatus: {
    type: String,
    enum: ['ON', 'OFF'],
    default: 'OFF'
  },
  fanStatus: {
    type: String,
    enum: ['ON', 'OFF'],
    default: 'OFF'
  },
  motorStatus: {
    type: String,
    enum: ['ON', 'OFF'],
    default: 'OFF'
  },
  automationStatus: {
    type: String,
    enum: ['AUTOMATIC', 'MANUAL'],
    default: 'AUTOMATIC'
  },
  sprayerReason: {
    type: String,
    default: 'Humidity within normal threshold'
  },
  fanReason: {
    type: String,
    default: 'Temperature within normal threshold'
  },
  motorReason: {
    type: String,
    default: 'Mushroom collection cycle standby'
  },
  rawPacket: {
    type: String
  },
  timestamp: {
    type: Date,
    default: Date.now,
    index: true
  }
});

// Avoid OverwriteModelError if reloaded
const SensorReading = mongoose.models.SensorReading || mongoose.model('SensorReading', sensorReadingSchema);
export default SensorReading;
