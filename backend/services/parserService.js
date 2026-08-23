/**
 * Parser service for Arduino HC-05/HC-06 Bluetooth Telemetry Stream
 * Example format:
 * TEMP:25.4,HUM:82.5,SPRAY:ON,FAN:OFF,MOTOR:OFF,HEALTH:GOOD,RED:180,GREEN:175,BLUE:170
 */

export const parseSensorPacket = (rawString, previousReading = null) => {
  if (!rawString || typeof rawString !== 'string') {
    throw new Error('Invalid raw packet: string expected');
  }

  const cleanString = rawString.trim().replace(/[\r\n]+/g, '');
  const tokens = cleanString.split(',');
  const parsedMap = {};

  for (const token of tokens) {
    const parts = token.split(':');
    if (parts.length >= 2) {
      const key = parts[0].trim().toUpperCase();
      const val = parts.slice(1).join(':').trim();
      parsedMap[key] = val;
    }
  }

  // Safe float extraction
  const safeFloat = (val, fallback) => {
    if (val === undefined || val === null || val === '') return fallback;
    const num = parseFloat(val);
    return isNaN(num) ? fallback : num;
  };

  // Safe integer clamped extraction (0-255 for RGB)
  const safeColor = (val, fallback) => {
    const num = safeFloat(val, fallback);
    return Math.max(0, Math.min(255, Math.round(num)));
  };

  // Safe boolean/status extraction
  const safeStatus = (val, fallback = 'OFF') => {
    if (!val) return fallback;
    const upper = String(val).toUpperCase();
    if (upper === 'ON' || upper === '1' || upper === 'TRUE' || upper === 'ACTIVE') return 'ON';
    if (upper === 'OFF' || upper === '0' || upper === 'FALSE' || upper === 'STANDBY') return 'OFF';
    return fallback;
  };

  // Safe health extraction
  const normalizeHealth = (val, fallback = 'HEALTHY') => {
    if (!val) return fallback;
    const upper = String(val).toUpperCase();
    if (upper === 'GOOD' || upper === 'HEALTHY' || upper === 'NORMAL' || upper === 'OPTIMAL') {
      return 'HEALTHY';
    }
    if (upper === 'WARNING' || upper === 'WARN' || upper === 'STRESS') {
      return 'WARNING';
    }
    if (upper === 'DISEASE' || upper === 'DISEASE SUSPECTED' || upper === 'BAD' || upper === 'CRITICAL') {
      return 'DISEASE SUSPECTED';
    }
    return fallback;
  };

  const prev = previousReading || {};

  const temperature = Number(safeFloat(parsedMap.TEMP, prev.temperature ?? 24.5).toFixed(1));
  const humidity = Number(safeFloat(parsedMap.HUM, prev.humidity ?? 85.0).toFixed(1));
  const sprayerStatus = safeStatus(parsedMap.SPRAY, prev.sprayerStatus ?? 'OFF');
  const fanStatus = safeStatus(parsedMap.FAN, prev.fanStatus ?? 'OFF');
  const motorStatus = safeStatus(parsedMap.MOTOR, prev.motorStatus ?? 'OFF');
  const rawHealth = normalizeHealth(parsedMap.HEALTH, prev.mushroomHealth ?? 'HEALTHY');
  
  const red = safeColor(parsedMap.RED, prev.red ?? 180);
  const green = safeColor(parsedMap.GREEN, prev.green ?? 175);
  const blue = safeColor(parsedMap.BLUE, prev.blue ?? 170);

  // Derive actuation reasons based on telemetry
  let sprayerReason = 'Humidity within target range';
  if (sprayerStatus === 'ON') {
    sprayerReason = humidity < 75 ? `Humidity (${humidity}%) below threshold (75%)` : 'Automated hydration pulse active';
  } else {
    sprayerReason = `Humidity (${humidity}%) optimal — sprayer inactive`;
  }

  let fanReason = 'Temperature & CO2 levels optimal';
  if (fanStatus === 'ON') {
    fanReason = temperature > 27 ? `Temperature (${temperature}°C) elevated — cooling fan active` : 'Scheduled air circulation cycle';
  } else {
    fanReason = `Temperature (${temperature}°C) stable — fan standby`;
  }

  let motorReason = 'Collection mechanism standby';
  if (motorStatus === 'ON') {
    motorReason = 'Automated mushroom harvesting cycle active';
  }

  // Environmental rating calculation
  let environmentalStatus = 'OPTIMAL';
  if (temperature > 28 || temperature < 16 || humidity < 75) {
    environmentalStatus = 'WARNING';
  }
  if (temperature > 31 || humidity < 65) {
    environmentalStatus = 'CRITICAL';
  }

  return {
    temperature,
    humidity,
    sprayerStatus,
    fanStatus,
    motorStatus,
    mushroomHealth: rawHealth,
    red,
    green,
    blue,
    automationStatus: 'AUTOMATIC',
    sprayerReason,
    fanReason,
    motorReason,
    environmentalStatus,
    healthDisclaimer: 'Color-based health indication — not a clinical pathology diagnosis.',
    rawPacket: cleanString,
    timestamp: new Date()
  };
};
