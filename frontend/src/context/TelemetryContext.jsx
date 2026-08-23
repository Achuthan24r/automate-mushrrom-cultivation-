import React, { createContext, useContext, useState, useEffect, useCallback, useRef } from 'react';
import { getSocket, emitHardwarePacket } from '../services/socket.js';
import { bluetoothService } from '../bluetooth/bluetoothService.js';
import {
  fetchLatestSensorData,
  fetchAlerts,
  fetchDeviceStatus,
  fetchSettings,
  postSensorTelemetry,
  resolveAlert,
  registerDeviceConnection,
  registerDeviceDisconnection
} from '../services/api.js';

const TelemetryContext = createContext();

export const TelemetryProvider = ({ children }) => {
  // Core Real-Time Sensor State
  const [sensorData, setSensorData] = useState({
    temperature: 25.4,
    humidity: 82.5,
    sprayerStatus: 'OFF',
    fanStatus: 'ON',
    motorStatus: 'OFF',
    mushroomHealth: 'HEALTHY',
    red: 180,
    green: 175,
    blue: 170,
    automationStatus: 'AUTOMATIC',
    sprayerReason: 'Humidity (82.5%) within target range',
    fanReason: 'Air circulation active',
    motorReason: 'Collection mechanism standby',
    environmentalStatus: 'OPTIMAL',
    healthDisclaimer: 'Color-based health indication — not a clinical pathology diagnosis.',
    rawPacket: 'TEMP:25.4,HUM:82.5,SPRAY:OFF,FAN:ON,MOTOR:OFF,HEALTH:GOOD,RED:180,GREEN:175,BLUE:170',
    timestamp: new Date().toISOString()
  });

  // Rolling Live History for interactive Recharts graphs
  const [liveHistory, setLiveHistory] = useState([]);

  // Hardware Link & Device Status
  const [deviceStatus, setDeviceStatus] = useState({
    deviceName: 'HC-05 (Bluetooth SPP)',
    bluetoothStatus: 'DISCONNECTED',
    arduinoStatus: 'ONLINE',
    dataStatus: 'LIVE', // 'LIVE' | 'DATA OFFLINE' | 'WAITING'
    lastPacketTime: null,
    connectionType: 'BLUETOOTH_HC05',
    baudRate: 9600,
    packetCount: 0,
    latencyMs: 14
  });

  // Alerts
  const [alerts, setAlerts] = useState([]);
  const [activeAlerts, setActiveAlerts] = useState([]);

  // Settings
  const [settings, setSettings] = useState({
    farmName: 'MushroomGuard Smart Cultivation Unit #1',
    mushroomSpecies: 'Oyster Mushroom (Pleurotus ostreatus)',
    tempMin: 18.0,
    tempMax: 26.0,
    tempCriticalHigh: 29.0,
    humidityMin: 80.0,
    humidityMax: 95.0,
    humidityCriticalLow: 70.0,
    targetRed: 180,
    targetGreen: 175,
    targetBlue: 170,
    staleTimeoutSec: 8,
    audioAlertsEnabled: true
  });

  // Raw Serial Monitor Logs
  const [serialLogs, setSerialLogs] = useState([]);
  const [isSimulating, setIsSimulating] = useState(false);
  const [activePreset, setActivePreset] = useState(null);

  // Audio tone generator for alert chime
  const playAlertTone = useCallback((severity = 'warning') => {
    if (!settings.audioAlertsEnabled) return;
    try {
      const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();

      osc.type = severity === 'critical' ? 'sawtooth' : 'sine';
      osc.frequency.setValueAtTime(severity === 'critical' ? 880 : 587.33, audioCtx.currentTime);
      gain.gain.setValueAtTime(0.15, audioCtx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.5);

      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start();
      osc.stop(audioCtx.currentTime + 0.5);
    } catch {
      // Ignore audio autoplay restrictions
    }
  }, [settings.audioAlertsEnabled]);

  // Handle incoming live packet update (from Socket or Bluetooth directly)
  const applySensorUpdate = useCallback((newReading) => {
    if (!newReading) return;

    setSensorData(prev => ({
      ...prev,
      ...newReading
    }));

    setDeviceStatus(prev => ({
      ...prev,
      dataStatus: 'LIVE',
      lastPacketTime: new Date(),
      packetCount: prev.packetCount + 1
    }));

    // Update rolling history (keep last 35 points)
    setLiveHistory(prev => {
      const timeStr = new Date(newReading.timestamp || Date.now()).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
      const point = {
        time: timeStr,
        temperature: newReading.temperature,
        humidity: newReading.humidity,
        red: newReading.red,
        green: newReading.green,
        blue: newReading.blue,
        sprayerStatus: newReading.sprayerStatus,
        fanStatus: newReading.fanStatus,
        motorStatus: newReading.motorStatus,
        timestamp: newReading.timestamp
      };

      const updated = [...prev, point];
      return updated.length > 35 ? updated.slice(updated.length - 35) : updated;
    });

    // Add to serial monitor feed
    setSerialLogs(prev => {
      const entry = {
        id: Date.now() + Math.random(),
        time: new Date().toLocaleTimeString(),
        raw: newReading.rawPacket || `TEMP:${newReading.temperature},HUM:${newReading.humidity},...`,
        parsed: newReading
      };
      return [entry, ...prev.slice(0, 75)];
    });
  }, []);

  // Initial Data Fetch
  useEffect(() => {
    const loadInitialState = async () => {
      try {
        const [latestRes, alertsRes, devRes, setRes] = await Promise.allSettled([
          fetchLatestSensorData(),
          fetchAlerts(),
          fetchDeviceStatus(),
          fetchSettings()
        ]);

        if (latestRes.status === 'fulfilled' && latestRes.value?.data) {
          applySensorUpdate(latestRes.value.data);
          if (latestRes.value.watchdog) {
            setDeviceStatus(prev => ({
              ...prev,
              dataStatus: latestRes.value.watchdog.isOffline ? 'DATA OFFLINE' : 'LIVE'
            }));
          }
        }

        if (alertsRes.status === 'fulfilled' && alertsRes.value?.data) {
          setAlerts(alertsRes.value.data);
          setActiveAlerts(alertsRes.value.data.filter(a => !a.resolved));
        }

        if (devRes.status === 'fulfilled' && devRes.value?.data) {
          setDeviceStatus(prev => ({
            ...prev,
            ...devRes.value.data
          }));
        }

        if (setRes.status === 'fulfilled' && setRes.value?.data) {
          setSettings(prev => ({
            ...prev,
            ...setRes.value.data
          }));
        }
      } catch (err) {
        console.warn('[TelemetryContext] Initial fetch warning:', err);
      }
    };

    loadInitialState();
  }, [applySensorUpdate]);

  // Setup Socket.IO Event Listeners
  useEffect(() => {
    const socket = getSocket();

    const handleSensorUpdate = (payload) => {
      if (payload?.reading) {
        applySensorUpdate(payload.reading);
      }
      if (payload?.watchdog) {
        setDeviceStatus(prev => ({
          ...prev,
          dataStatus: payload.watchdog.isOffline ? 'DATA OFFLINE' : 'LIVE',
          lastPacketTime: payload.watchdog.lastSeen ? new Date(payload.watchdog.lastSeen) : prev.lastPacketTime
        }));
      }
    };

    const handleNewAlert = (alert) => {
      setAlerts(prev => [alert, ...prev]);
      setActiveAlerts(prev => [alert, ...prev]);
      playAlertTone(alert.severity);
    };

    const handleAlertResolved = (resolvedAlert) => {
      setAlerts(prev => prev.map(a => String(a._id) === String(resolvedAlert._id) ? resolvedAlert : a));
      setActiveAlerts(prev => prev.filter(a => String(a._id) !== String(resolvedAlert._id)));
    };

    const handleDeviceStatus = (statusData) => {
      setDeviceStatus(prev => ({
        ...prev,
        ...statusData,
        dataStatus: statusData.dataStatus || (statusData.bluetoothStatus === 'CONNECTED' ? 'LIVE' : 'DATA OFFLINE')
      }));
    };

    const handleSettingsUpdated = (newSettings) => {
      setSettings(prev => ({ ...prev, ...newSettings }));
    };

    socket.on('sensor:update', handleSensorUpdate);
    socket.on('alert:new', handleNewAlert);
    socket.on('alert:resolved', handleAlertResolved);
    socket.on('device:status', handleDeviceStatus);
    socket.on('settings:updated', handleSettingsUpdated);

    return () => {
      socket.off('sensor:update', handleSensorUpdate);
      socket.off('alert:new', handleNewAlert);
      socket.off('alert:resolved', handleAlertResolved);
      socket.off('device:status', handleDeviceStatus);
      socket.off('settings:updated', handleSettingsUpdated);
    };
  }, [applySensorUpdate, playAlertTone]);

  // Subscribe to BluetoothService events
  useEffect(() => {
    const unsubscribe = bluetoothService.subscribe((event, data) => {
      if (event === 'packet_received' && data.parsed) {
        applySensorUpdate(data.parsed);
        // Forward to backend so MongoDB & other connected devices sync in real-time
        emitHardwarePacket(data.raw);
      } else if (event === 'connected') {
        setDeviceStatus(prev => ({
          ...prev,
          bluetoothStatus: 'CONNECTED',
          arduinoStatus: 'ONLINE',
          dataStatus: 'LIVE',
          deviceName: data.device || 'HC-05',
          connectionType: data.type || 'WEB_BLUETOOTH'
        }));
        registerDeviceConnection(data.device, data.type).catch(() => {});
      } else if (event === 'disconnected') {
        setDeviceStatus(prev => ({
          ...prev,
          bluetoothStatus: 'DISCONNECTED',
          arduinoStatus: 'OFFLINE',
          dataStatus: 'DATA OFFLINE'
        }));
        registerDeviceDisconnection().catch(() => {});
      } else if (event === 'status_change') {
        setDeviceStatus(prev => ({
          ...prev,
          bluetoothStatus: data.status
        }));
      }
    });

    return () => unsubscribe();
  }, [applySensorUpdate]);

  // Public Methods for UI Interactivity
  const injectSamplePreset = useCallback(async (presetIndex) => {
    setActivePreset(presetIndex);
    const raw = bluetoothService.simulatePreset(presetIndex);
    // Send to backend as well
    try {
      await postSensorTelemetry({ rawPacket: raw });
    } catch (err) {
      console.warn('Backend ingestion fallback:', err);
    }
  }, []);

  const toggleContinuousSimulation = useCallback((enable, intervalMs = 2000) => {
    if (enable) {
      setIsSimulating(true);
      bluetoothService.startContinuousSimulation(intervalMs);
    } else {
      setIsSimulating(false);
      bluetoothService.stopSimulation();
    }
  }, []);

  const connectBluetooth = useCallback(async () => {
    return await bluetoothService.connectBluetooth();
  }, []);

  const connectSerial = useCallback(async (baudRate = 9600) => {
    return await bluetoothService.connectSerial(baudRate);
  }, []);

  const disconnectDevice = useCallback(async () => {
    setIsSimulating(false);
    setActivePreset(null);
    await bluetoothService.disconnect();
  }, []);

  const injectRawPacket = useCallback(async (rawString) => {
    if (!rawString) return;
    bluetoothService.processPacket(rawString);
    emitHardwarePacket(rawString);
    try {
      await postSensorTelemetry({ rawPacket: rawString });
    } catch (e) {
      console.warn(e);
    }
  }, []);

  const handleResolveAlert = useCallback(async (id) => {
    try {
      await resolveAlert(id);
      setActiveAlerts(prev => prev.filter(a => String(a._id) !== String(id)));
    } catch (err) {
      console.error('Failed to resolve alert:', err);
    }
  }, []);

  const clearSerialLogs = useCallback(() => {
    setSerialLogs([]);
  }, []);

  return (
    <TelemetryContext.Provider
      value={{
        sensorData,
        liveHistory,
        deviceStatus,
        alerts,
        activeAlerts,
        settings,
        setSettings,
        serialLogs,
        isSimulating,
        activePreset,
        injectSamplePreset,
        toggleContinuousSimulation,
        connectBluetooth,
        connectSerial,
        disconnectDevice,
        injectRawPacket,
        handleResolveAlert,
        clearSerialLogs,
        isDataOffline: deviceStatus.dataStatus === 'DATA OFFLINE'
      }}
    >
      {children}
    </TelemetryContext.Provider>
  );
};

export const useTelemetry = () => useContext(TelemetryContext);
