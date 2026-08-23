import mongoose from 'mongoose';

const settingsSchema = new mongoose.Schema({
  farmName: {
    type: String,
    default: 'MushroomGuard Smart Unit #1'
  },
  mushroomSpecies: {
    type: String,
    default: 'Oyster Mushroom (Pleurotus ostreatus)'
  },
  tempMin: {
    type: Number,
    default: 18.0
  },
  tempMax: {
    type: Number,
    default: 26.0
  },
  tempCriticalHigh: {
    type: Number,
    default: 29.0
  },
  tempCriticalLow: {
    type: Number,
    default: 15.0
  },
  humidityMin: {
    type: Number,
    default: 80.0
  },
  humidityMax: {
    type: Number,
    default: 95.0
  },
  humidityCriticalLow: {
    type: Number,
    default: 70.0
  },
  targetRed: {
    type: Number,
    default: 180
  },
  targetGreen: {
    type: Number,
    default: 175
  },
  targetBlue: {
    type: Number,
    default: 170
  },
  colorTolerance: {
    type: Number,
    default: 40
  },
  staleTimeoutSec: {
    type: Number,
    default: 8
  },
  autoSprayerThreshold: {
    type: Number,
    default: 75.0
  },
  autoFanThreshold: {
    type: Number,
    default: 28.0
  },
  audioAlertsEnabled: {
    type: Boolean,
    default: true
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
});

const Settings = mongoose.models.Settings || mongoose.model('Settings', settingsSchema);
export default Settings;
