/**
 * Client-Side Resilient Packet Parser for Arduino HC-05/HC-06 Serial Data Stream
 * Expected standard packet:
 * TEMP:25.4,HUM:82.5,SPRAY:ON,FAN:OFF,MOTOR:OFF,HEALTH:GOOD,RED:180,GREEN:175,BLUE:170
 */

export const parseRawPacket = (rawString, previousReading = null) => {
  if (!rawString || typeof rawString !== 'string') {
    return null;
  }

  const clean = rawString.trim().replace(/[\r\n]+/g, '');
  if (!clean.includes(':')) {
    return null; // Not a valid key-value packet
  }

  const tokens = clean.split(',');
  const map = {};

  tokens.forEach(token => {
    const parts = token.split(':');
    if (parts.length >= 2) {
      const k = parts[0].trim().toUpperCase();
      const v = parts.slice(1).join(':').trim();
      map[k] = v;
    }
  });

  const safeNum = (val, fallback) => {
    if (val === undefined || val === null || val === '') return fallback;
    const n = parseFloat(val);
    return isNaN(n) ? fallback : n;
  };

  const safeColor = (val, fallback) => {
    const n = safeNum(val, fallback);
    return Math.max(0, Math.min(255, Math.round(n)));
  };

  const safeStatus = (val, fallback = 'OFF') => {
    if (!val) return fallback;
    const u = String(val).toUpperCase();
    if (u === 'ON' || u === '1' || u === 'TRUE' || u === 'ACTIVE') return 'ON';
    if (u === 'OFF' || u === '0' || u === 'FALSE' || u === 'STANDBY') return 'OFF';
    return fallback;
  };

  const normalizeHealth = (val, fallback = 'HEALTHY') => {
    if (!val) return fallback;
    const u = String(val).toUpperCase();
    if (u === 'GOOD' || u === 'HEALTHY' || u === 'NORMAL' || u === 'OPTIMAL') return 'HEALTHY';
    if (u === 'WARNING' || u === 'WARN' || u === 'STRESS') return 'WARNING';
    if (u === 'DISEASE' || u === 'DISEASE SUSPECTED' || u === 'BAD' || u === 'CRITICAL') return 'DISEASE SUSPECTED';
    return fallback;
  };

  const prev = previousReading || {};

  const temperature = Number(safeNum(map.TEMP, prev.temperature ?? 25.4).toFixed(1));
  const humidity = Number(safeNum(map.HUM, prev.humidity ?? 82.5).toFixed(1));
  const sprayerStatus = safeStatus(map.SPRAY, prev.sprayerStatus ?? 'OFF');
  const fanStatus = safeStatus(map.FAN, prev.fanStatus ?? 'OFF');
  const motorStatus = safeStatus(map.MOTOR, prev.motorStatus ?? 'OFF');
  const mushroomHealth = normalizeHealth(map.HEALTH, prev.mushroomHealth ?? 'HEALTHY');

  const red = safeColor(map.RED, prev.red ?? 180);
  const green = safeColor(map.GREEN, prev.green ?? 175);
  const blue = safeColor(map.BLUE, prev.blue ?? 170);

  // Derive actuation reasons for farmer clarity
  let sprayerReason = 'Humidity within optimal range';
  if (sprayerStatus === 'ON') {
    sprayerReason = humidity < 75 ? `Humidity below threshold (${humidity}% < 75%)` : 'Active hydration cycle';
  } else {
    sprayerReason = `Humidity (${humidity}%) within target range`;
  }

  let fanReason = 'Temperature & airflow normal';
  if (fanStatus === 'ON') {
    fanReason = temperature > 27 ? `Temperature high (${temperature}°C > 27°C) — cooling active` : 'Air exchange circulation';
  } else {
    fanReason = `Temperature (${temperature}°C) within target range`;
  }

  let motorReason = 'Collection mechanism standby';
  if (motorStatus === 'ON') {
    motorReason = 'Mushroom harvesting sweep active';
  }

  return {
    temperature,
    humidity,
    sprayerStatus,
    fanStatus,
    motorStatus,
    mushroomHealth,
    red,
    green,
    blue,
    automationStatus: 'AUTOMATIC',
    sprayerReason,
    fanReason,
    motorReason,
    environmentalStatus: (temperature > 28 || humidity < 75) ? 'WARNING' : 'OPTIMAL',
    healthDisclaimer: 'Color-based health indication — not a clinical pathology diagnosis.',
    rawPacket: clean,
    timestamp: new Date().toISOString()
  };
};
