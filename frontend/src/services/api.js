import axios from 'axios';

const api = axios.create({
  baseURL: '/api',
  timeout: 8000,
  headers: {
    'Content-Type': 'application/json'
  }
});

export const fetchLatestSensorData = async () => {
  const res = await api.get('/sensor-data/latest');
  return res.data;
};

export const fetchSensorHistory = async (range = 'today', limit = 100) => {
  const res = await api.get(`/sensor-data/history?range=${range}&limit=${limit}`);
  return res.data;
};

export const postSensorTelemetry = async (payload) => {
  const res = await api.post('/sensor-data', payload);
  return res.data;
};

export const fetchDeviceStatus = async () => {
  const res = await api.get('/device/status');
  return res.data;
};

export const registerDeviceConnection = async (deviceName = 'HC-05', connectionType = 'BLUETOOTH_HC05') => {
  const res = await api.post('/device/connect', { deviceName, connectionType });
  return res.data;
};

export const registerDeviceDisconnection = async () => {
  const res = await api.post('/device/disconnect');
  return res.data;
};

export const fetchAlerts = async (resolved) => {
  const params = resolved !== undefined ? `?resolved=${resolved}` : '';
  const res = await api.get(`/alerts${params}`);
  return res.data;
};

export const resolveAlert = async (alertId) => {
  const res = await api.patch(`/alerts/${alertId}/resolve`);
  return res.data;
};

export const clearResolvedAlerts = async () => {
  const res = await api.delete('/alerts/resolved');
  return res.data;
};

export const createManualAlert = async (alertData) => {
  const res = await api.post('/alerts', alertData);
  return res.data;
};

export const fetchFarmStatus = async () => {
  const res = await api.get('/farm/status');
  return res.data;
};

export const fetchSettings = async () => {
  const res = await api.get('/settings');
  return res.data;
};

export const updateSettings = async (settingsData) => {
  const res = await api.put('/settings', settingsData);
  return res.data;
};

export default api;
