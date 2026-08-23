import Alert from '../models/Alert.js';
import { memoryStore, getDbStatus } from '../config/db.js';

export const getAlerts = async (req, res) => {
  try {
    const { isMockMode } = getDbStatus();
    const { resolved, limit = 50 } = req.query;

    let filter = {};
    if (resolved !== undefined) {
      filter.resolved = resolved === 'true';
    }

    let alerts = [];
    if (!isMockMode) {
      alerts = await Alert.find(filter).sort({ timestamp: -1 }).limit(parseInt(limit, 10));
    } else {
      alerts = memoryStore.Alert
        .filter(a => (resolved === undefined ? true : a.resolved === (resolved === 'true')))
        .slice(0, parseInt(limit, 10));
    }

    const activeCount = alerts.filter(a => !a.resolved).length;

    return res.status(200).json({
      success: true,
      count: alerts.length,
      activeCount,
      data: alerts
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      error: error.message
    });
  }
};

export const createAlert = async (req, res) => {
  try {
    const { type = 'GENERAL', message, severity = 'info' } = req.body;
    if (!message) {
      return res.status(400).json({ success: false, error: 'Alert message is required' });
    }

    const { isMockMode } = getDbStatus();
    const alertData = {
      type,
      message,
      severity,
      timestamp: new Date(),
      resolved: false
    };

    let createdAlert;
    if (!isMockMode) {
      createdAlert = await Alert.create(alertData);
    } else {
      createdAlert = { _id: 'alert_' + Date.now(), ...alertData };
      memoryStore.Alert.unshift(createdAlert);
    }

    const io = req.app.get('io');
    if (io) {
      io.emit('alert:new', createdAlert);
    }

    return res.status(201).json({
      success: true,
      data: createdAlert
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      error: error.message
    });
  }
};

export const resolveAlert = async (req, res) => {
  try {
    const { id } = req.params;
    const { isMockMode } = getDbStatus();

    let updatedAlert;
    if (!isMockMode) {
      updatedAlert = await Alert.findByIdAndUpdate(
        id,
        { resolved: true, resolvedAt: new Date() },
        { new: true }
      );
    } else {
      const idx = memoryStore.Alert.findIndex(a => String(a._id) === String(id));
      if (idx !== -1) {
        memoryStore.Alert[idx].resolved = true;
        memoryStore.Alert[idx].resolvedAt = new Date();
        updatedAlert = memoryStore.Alert[idx];
      }
    }

    if (!updatedAlert) {
      return res.status(404).json({ success: false, error: 'Alert not found' });
    }

    const io = req.app.get('io');
    if (io) {
      io.emit('alert:resolved', updatedAlert);
    }

    return res.status(200).json({
      success: true,
      data: updatedAlert
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      error: error.message
    });
  }
};

export const clearResolvedAlerts = async (req, res) => {
  try {
    const { isMockMode } = getDbStatus();

    if (!isMockMode) {
      await Alert.deleteMany({ resolved: true });
    } else {
      memoryStore.Alert = memoryStore.Alert.filter(a => !a.resolved);
    }

    return res.status(200).json({
      success: true,
      message: 'Resolved alerts cleared'
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      error: error.message
    });
  }
};
