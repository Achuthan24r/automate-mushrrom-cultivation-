import React from 'react';
import { Thermometer, Droplets, ArrowUpRight, ArrowDownRight, AlertCircle, Sparkles, Compass } from 'lucide-react';

const SensorCard = ({ type = 'temperature', value, unit = '°C', minTarget = 18, maxTarget = 26, isOffline = false }) => {
  const isTemp = type === 'temperature';
  const Icon = isTemp ? Thermometer : Droplets;
  const title = isTemp ? 'Temperature' : 'Relative Humidity';

  // Evaluate status
  let status = 'healthy';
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

  // Safe percentage within the target bounds (0% to 100%)
  const minVal = isTemp ? 10 : 40;
  const maxVal = isTemp ? 40 : 100;
  const numVal = value !== undefined && value !== null ? Number(value) : minVal;
  const normalizedPercent = Math.min(100, Math.max(0, ((numVal - minVal) / (maxVal - minVal)) * 100));

  // Circular gauge math (radius 22, circumference = 2 * PI * 22 ~= 138.23)
  const radius = 22;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = isOffline ? circumference : circumference - (normalizedPercent / 100) * circumference;

  return (
    <div className={`glass-card sensor-card sensor-card-${status} animate-fade-in`}>
      <div className="glass-card-header">
        <div className="glass-card-title">
          <div className={`sensor-icon-circle ${isTemp ? 'icon-temp' : 'icon-hum'}`}>
            <Icon size={20} />
          </div>
          <span className="font-heading tracking-wider text-sm">{title}</span>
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
            <div className="sensor-metric-wrapper">
              <div className="sensor-value-large">
                <span>{value !== undefined && value !== null ? Number(value).toFixed(1) : '--.-'}</span>
                <span className="sensor-unit">{unit}</span>
              </div>

              {/* Radial Arc Mini Gauge */}
              <svg className="radial-arc-svg" viewBox="0 0 54 54">
                <circle
                  className="radial-track"
                  cx="27"
                  cy="27"
                  r={radius}
                />
                <circle
                  className={`radial-fill ${status}`}
                  cx="27"
                  cy="27"
                  r={radius}
                  strokeDasharray={circumference}
                  strokeDashoffset={strokeDashoffset}
                />
              </svg>
            </div>

            {/* Target Range Progress Track */}
            <div className="sensor-range-track">
              <div
                className={`sensor-range-fill fill-${status}`}
                style={{ width: `${normalizedPercent}%` }}
              />
            </div>

            <div className="sensor-range-labels font-mono">
              <span>Ideal: {minTarget}{unit} – {maxTarget}{unit}</span>
              <span className="text-emerald font-semibold">{normalizedPercent.toFixed(0)}% gauge</span>
            </div>
          </>
        )}
      </div>

      <div className="sensor-card-footer font-mono text-[11px]">
        <span className="text-muted">
          {isTemp ? 'DHT22 Thermal Probe' : 'DHT22 Capacitive RH'}
        </span>
        <span className="text-emerald flex items-center gap-1 font-bold">
          <Sparkles size={11} /> 2.0s Live
        </span>
      </div>
    </div>
  );
};

export default SensorCard;
