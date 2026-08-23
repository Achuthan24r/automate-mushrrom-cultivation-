import React from 'react';
import { Eye, AlertTriangle, CheckCircle2, ShieldAlert, Sparkles, Info } from 'lucide-react';

const MushroomHealthCard = ({
  health = 'HEALTHY',
  red = 180,
  green = 175,
  blue = 170,
  isOffline = false
}) => {
  // Normalize health status
  const normalizedHealth = String(health).toUpperCase();
  const isHealthy = normalizedHealth === 'HEALTHY' || normalizedHealth === 'GOOD' || normalizedHealth === 'NORMAL';
  const isWarning = normalizedHealth === 'WARNING' || normalizedHealth === 'WARN';
  const isDisease = normalizedHealth.includes('DISEASE') || normalizedHealth === 'CRITICAL';

  let statusKey = 'healthy';
  let badgeText = 'HEALTHY';
  let badgeClass = 'badge-healthy';
  let HealthIcon = CheckCircle2;
  let statusSummary = 'Color profile is within normal baseline parameters. Mycelium & cap tissue show healthy pigmentation.';

  if (isOffline) {
    statusKey = 'offline';
    badgeText = 'DATA OFFLINE';
    badgeClass = 'badge-offline';
    HealthIcon = Info;
    statusSummary = 'Waiting for color sensor stream from Arduino...';
  } else if (isDisease) {
    statusKey = 'disease';
    badgeText = 'DISEASE SUSPECTED';
    badgeClass = 'badge-critical';
    HealthIcon = ShieldAlert;
    statusSummary = 'Color values significantly deviate from calibrated normal profile. Possible bacterial blotch, mold or discoloration detected.';
  } else if (isWarning) {
    statusKey = 'warning';
    badgeText = 'WARNING';
    badgeClass = 'badge-warning';
    HealthIcon = AlertTriangle;
    statusSummary = 'Color shift detected. Indicates possible environmental stress, cap drying, or abnormal growth dynamics.';
  }

  const rgbColorString = `rgb(${red}, ${green}, ${blue})`;

  return (
    <div className={`glass-card mushroom-health-card health-card-${statusKey} animate-fade-in`}>
      <div className="glass-card-header">
        <div className="glass-card-title">
          <div className="sensor-icon-circle icon-color">
            <Eye size={18} />
          </div>
          <span>Mushroom Health Indication</span>
        </div>
        <span className={`badge ${badgeClass}`}>
          <HealthIcon size={14} />
          {badgeText}
        </span>
      </div>

      <div className="mushroom-health-body">
        {/* Main Swatch & Health Status Row */}
        <div className="health-swatch-row">
          <div className="swatch-container">
            <div
              className="color-swatch-ring"
              style={{
                backgroundColor: isOffline ? '#475569' : rgbColorString,
                boxShadow: isOffline ? 'none' : `0 0 25px ${rgbColorString}55`
              }}
              title={`Live Color Sensor Swatch: R:${red} G:${green} B:${blue}`}
            >
              <div className="swatch-reflection" />
            </div>
            <div className="swatch-meta">
              <span className="swatch-label">Measured Color</span>
              <span className="swatch-hex font-mono">
                {isOffline ? 'OFFLINE' : `RGB(${red}, ${green}, ${blue})`}
              </span>
            </div>
          </div>

          <div className="health-status-details">
            <div className="health-primary-badge">
              <span className={`health-title-text text-${statusKey}`}>
                {isOffline ? 'SENSOR STANDBY' : badgeText}
              </span>
              <span className="health-sublabel">
                Color-based health indication
              </span>
            </div>
            <p className="health-summary-text">{statusSummary}</p>
          </div>
        </div>

        {/* Color Sensor Breakdown (RGB Channels) */}
        <div className="rgb-channels-grid">
          <div className="rgb-channel-box">
            <div className="rgb-channel-header">
              <span className="text-rose font-bold">RED</span>
              <span className="font-mono text-sm">{isOffline ? '--' : red}</span>
            </div>
            <div className="rgb-meter-track">
              <div
                className="rgb-meter-fill bg-rose"
                style={{ width: `${isOffline ? 0 : (red / 255) * 100}%` }}
              />
            </div>
          </div>

          <div className="rgb-channel-box">
            <div className="rgb-channel-header">
              <span className="text-emerald font-bold">GREEN</span>
              <span className="font-mono text-sm">{isOffline ? '--' : green}</span>
            </div>
            <div className="rgb-meter-track">
              <div
                className="rgb-meter-fill bg-emerald"
                style={{ width: `${isOffline ? 0 : (green / 255) * 100}%` }}
              />
            </div>
          </div>

          <div className="rgb-channel-box">
            <div className="rgb-channel-header">
              <span className="text-cyan font-bold">BLUE</span>
              <span className="font-mono text-sm">{isOffline ? '--' : blue}</span>
            </div>
            <div className="rgb-meter-track">
              <div
                className="rgb-meter-fill bg-cyan"
                style={{ width: `${isOffline ? 0 : (blue / 255) * 100}%` }}
              />
            </div>
          </div>
        </div>

        {/* Scientific Disclaimer Note (Mandatory requirement) */}
        <div className="health-disclaimer-box">
          <Info size={14} className="text-emerald shrink-0" />
          <p className="text-xs text-muted leading-relaxed">
            <strong>Scientific Notice:</strong> This reading is a <em>color-based health indication</em> derived from TCS3200 spectral reflection. It provides early warning of surface shifts and is not a clinical pathology diagnosis. Calibrate thresholds in Settings.
          </p>
        </div>
      </div>

      <div className="sensor-card-footer">
        <span className="footer-sensor-model">
          Sensor: TCS3200 RGB Spectral Photodiode
        </span>
        <span className="footer-telemetry-rate">Baseline: Oyster Mushroom</span>
      </div>
    </div>
  );
};

export default MushroomHealthCard;
