import mongoose from 'mongoose';

const alertSchema = new mongoose.Schema({
  type: {
    type: String,
    enum: ['HIGH_TEMP', 'LOW_HUMIDITY', 'COLOR_ABNORMAL', 'DISCONNECTED', 'SENSOR_FAILURE', 'SYSTEM', 'GENERAL'],
    default: 'GENERAL'
  },
  message: {
    type: String,
    required: true
  },
  severity: {
    type: String,
    enum: ['info', 'warning', 'critical'],
    default: 'info'
  },
  timestamp: {
    type: Date,
    default: Date.now,
    index: true
  },
  resolved: {
    type: Boolean,
    default: false
  },
  resolvedAt: {
    type: Date
  }
});

const Alert = mongoose.models.Alert || mongoose.model('Alert', alertSchema);
export default Alert;
