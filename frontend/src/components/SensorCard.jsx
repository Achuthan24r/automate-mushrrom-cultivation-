import React from 'react';
import { Thermometer, Droplets, ArrowUpRight, ArrowDownRight, Minus, AlertCircle, Sparkles } from 'lucide-react';

const SensorCard = ({ type = 'temperature', value, unit = '°C', minTarget = 18, maxTarget = 26, isOffline = false }) => {
  const isTemp = type === 'temperature';
  const Icon = isTemp ? Thermometer : Droplets;
  const title = isTemp ? 'Temperature' : 'Humidity';

  // Evaluate status
  let status = 'normal';
  let statusLabel = 'OPTIMAL';

  if (isOffline) {
    status = 'offline';
    statusLabel = 'DATA OFFLINE';
  } else if (isTemp) {
    if (value > 28.5) {
      status = 'critical';
      statusLabel = 'CRITICAL HIGH';
    } else if (value > 26.0 || value < 18.0) {
      status = 'warning';
      statusLabel = value > 26.0 ? 'ELEVATED' : 'LOW';
    } else {
      status = 'healthy';
      statusLabel = 'OPTIMAL';
    }
  } else {
    // Humidity
    if (value < 70.0) {
      status = 'critical';
      statusLabel = 'CRITICAL LOW';
    } else if (value < 80.0 || value > 96.0) {
      status = 'warning';
      statusLabel = value < 80.0 ? 'LOW' : 'HIGH';
    } else {
      status = 'healthy';
      statusLabel = 'OPTIMAL';
    }
  }

  // Progress Bar percentage within safe range
  const safeRangePercent = Math.min(100, Math.max(0, ((value - (minTarget - 5)) / ((maxTarget + 5) - (minTarget - 5))) * 100));

  return (
    <div className={`glass-card sensor-card sensor-card-${status} animate-fade-in`}>
      <div className="glass-card-header">
        <div className="glass-card-title">
          <div className={`sensor-icon-circle ${isTemp ? 'icon-temp' : 'icon-hum'}`}>
            <Icon size={20} />
          </div>
          <span className="font-heading tracking-wider">{title}</span>
        </div>
        <span className={`badge badge-${status}`}>
          <span className={`status-dot ${status} ${status === 'healthy' || status === 'critical' ? 'pulse' : ''}`} />
          {statusLabel}
        </span>
      </div>

      <div className="sensor-card-body">
        {isOffline ? (
          <div className="sensor-offline-placeholder py-3">
            <div className="sensor-value-large text-dim">--.- <span className="sensor-unit">{unit}</span></div>
            <span className="text-xs text-rose font-semibold flex items-center gap-1.5 mt-1">
              <AlertCircle size={14} /> Hardware Link Standby
            </span>
          </div>
        ) : (
          <>
            <div className="sensor-value-large">
              <span>{value !== undefined && value !== null ? Number(value).toFixed(1) : '--.-'}</span>
              <span className="sensor-unit">{unit}</span>
            </div>

            {/* Target Range Progress Indicator */}
            <div className="sensor-range-container">
              <div className="sensor-range-track">
                <div
                  className={`sensor-range-fill fill-${status}`}
                  style={{ width: `${safeRangePercent}%` }}
                />
              </div>
              <div className="sensor-range-labels font-mono">
                <span>Target: {minTarget}{unit} – {maxTarget}{unit}</span>
                <span className="text-emerald font-semibold">{safeRangePercent.toFixed(0)}% in-band</span>
              </div>
            </div>
          </>
        )}
      </div>

      <div className="sensor-card-footer">
        <span className="footer-sensor-model font-mono text-[11px]">
          {isTemp ? 'DHT22 Digital Probe' : 'DHT22 Capacitive RH'}
        </span>
        <span className="footer-telemetry-rate flex items-center gap-1 text-[11px] font-semibold text-emerald">
          <Sparkles size={11} /> 2s Real-Time
        </span>
      </div>
    </div>
  );
};

export default SensorCard;
