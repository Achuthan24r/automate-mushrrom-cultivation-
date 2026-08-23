import Settings from '../models/Settings.js';
import { memoryStore, getDbStatus } from '../config/db.js';
import { watchdog } from '../services/staleDataWatchdog.js';

export const getSettings = async (req, res) => {
  try {
    const { isMockMode } = getDbStatus();
    let settings;

    if (!isMockMode) {
      settings = await Settings.findOne();
      if (!settings) {
        settings = await Settings.create({});
      }
    } else {
      settings = memoryStore.Settings;
    }

    return res.status(200).json({
      success: true,
      data: settings
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      error: error.message
    });
  }
};

export const updateSettings = async (req, res) => {
  try {
    const { isMockMode } = getDbStatus();
    const updateData = { ...req.body, updatedAt: new Date() };

    let updatedSettings;
    if (!isMockMode) {
      updatedSettings = await Settings.findOneAndUpdate(
        {},
        updateData,
        { new: true, upsert: true }
      );
    } else {
      memoryStore.Settings = { ...memoryStore.Settings, ...updateData };
      updatedSettings = memoryStore.Settings;
    }

    if (updateData.staleTimeoutSec) {
      watchdog.updateTimeout(updateData.staleTimeoutSec);
    }

    const io = req.app.get('io');
    if (io) {
      io.emit('settings:updated', updatedSettings);
    }

    return res.status(200).json({
      success: true,
      message: 'Settings updated successfully',
      data: updatedSettings
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      error: error.message
    });
  }
};
