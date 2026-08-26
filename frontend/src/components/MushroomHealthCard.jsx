import React from 'react';
import { Eye, AlertTriangle, ShieldAlert, Sparkles, Info, ShieldCheck } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';

const MushroomHealthCard = ({
  health = 'HEALTHY',
  red = 180,
  green = 175,
  blue = 170,
  isOffline = false
}) => {
  const { t } = useLanguage();

  // Normalize health status
  const normalizedHealth = String(health).toUpperCase();
  const isHealthy = normalizedHealth === 'HEALTHY' || normalizedHealth === 'GOOD' || normalizedHealth === 'NORMAL';
  const isWarning = normalizedHealth === 'WARNING' || normalizedHealth === 'WARN';
  const isDisease = normalizedHealth.includes('DISEASE') || normalizedHealth === 'CRITICAL';

  let statusKey = 'healthy';
  let badgeText = t('common.healthy', 'HEALTHY');
  let badgeClass = 'badge-healthy';
  let HealthIcon = ShieldCheck;
  let statusSummary = t('sensors.healthGoodMsg', 'Color profile matches optimal mycelium and pinhead pigmentation curves. Healthy tissue growth confirmed.');

  if (isOffline) {
    statusKey = 'offline';
    badgeText = t('common.offline', 'DATA OFFLINE');
    badgeClass = 'badge-offline';
    HealthIcon = Info;
    statusSummary = t('sensors.healthOfflineMsg', 'Waiting for spectral sensor packet stream from Arduino...');
  } else if (isDisease) {
    statusKey = 'disease';
    badgeText = t('common.disease', 'DISEASE SUSPECTED');
    badgeClass = 'badge-critical';
    HealthIcon = ShieldAlert;
    statusSummary = t('sensors.healthDiseaseMsg', 'Spectral reflectance deviates significantly from baseline. Possible bacterial blotch or discoloration detected.');
  } else if (isWarning) {
    statusKey = 'warning';
    badgeText = t('common.warning', 'WARNING');
    badgeClass = 'badge-warning';
    HealthIcon = AlertTriangle;
    statusSummary = t('sensors.healthWarnMsg', 'Mild color shift detected on cap surface. May indicate moisture stress or localized discoloration.');
  }

  const rgbColorString = `rgb(${red}, ${green}, ${blue})`;

  return (
    <div className={`glass-card mushroom-health-card health-card-${statusKey} animate-fade-in`}>
      <div className="glass-card-header">
        <div className="glass-card-title">
          <div className="sensor-icon-circle icon-color">
            <Eye size={20} />
          </div>
          <span className="font-heading tracking-wider">{t('sensors.spectralHealth', 'Mushroom Spectral Health Indication')}</span>
        </div>
        <span className={`badge ${badgeClass}`}>
          <HealthIcon size={14} />
          {badgeText}
        </span>
      </div>

      <div className="mushroom-health-body">
        {/* 3D Orb Swatch & Health Status Details */}
        <div className="health-swatch-row">
          <div className="swatch-container">
            <div
              className="color-swatch-ring"
              style={{
                backgroundColor: isOffline ? '#475569' : rgbColorString,
                boxShadow: isOffline
                  ? 'none'
                  : `0 12px 30px ${rgbColorString}66, 0 0 20px ${rgbColorString}44, inset 0 3px 6px rgba(255,255,255,0.4)`
              }}
              title={`Spectral Reading: R:${red} G:${green} B:${blue}`}
            >
              <div className="swatch-reflection" />
              <Sparkles size={16} className="text-white/60" />
            </div>
            <div className="swatch-meta">
              <span className="swatch-label">{t('sensors.measuredColor', 'Measured Color')}</span>
              <span className="swatch-hex font-mono">
                {isOffline ? t('common.offline', 'OFFLINE') : `RGB(${red}, ${green}, ${blue})`}
              </span>
            </div>
          </div>

          <div className="health-status-details">
            <div className="health-primary-badge">
              <span className={`health-title-text text-${statusKey}`}>
                {isOffline ? t('dashboard.linkStandby', 'SENSOR STANDBY') : badgeText}
              </span>
              <span className="health-sublabel flex items-center gap-1 mt-0.5">
                <Sparkles size={12} className="text-emerald" /> {t('sensors.colorHealthIndication', 'Color-based health indication')}
              </span>
            </div>
            <p className="health-summary-text">{statusSummary}</p>
          </div>
        </div>

        {/* RGB Breakdown Meter Bars */}
        <div className="rgb-channels-grid">
          <div className="rgb-channel-box">
            <div className="rgb-channel-header font-mono">
              <span className="text-rose font-bold">{t('sensors.redChannel', 'RED (R)')}</span>
              <span className="text-sm font-extrabold text-white">{isOffline ? '--' : red}</span>
            </div>
            <div className="rgb-meter-track">
              <div
                className="rgb-meter-fill bg-rose"
                style={{ width: `${isOffline ? 0 : (red / 255) * 100}%` }}
              />
            </div>
          </div>

          <div className="rgb-channel-box">
            <div className="rgb-channel-header font-mono">
              <span className="text-emerald font-bold">{t('sensors.greenChannel', 'GREEN (G)')}</span>
              <span className="text-sm font-extrabold text-white">{isOffline ? '--' : green}</span>
            </div>
            <div className="rgb-meter-track">
              <div
                className="rgb-meter-fill bg-emerald"
                style={{ width: `${isOffline ? 0 : (green / 255) * 100}%` }}
              />
            </div>
          </div>

          <div className="rgb-channel-box">
            <div className="rgb-channel-header font-mono">
              <span className="text-cyan font-bold">{t('sensors.blueChannel', 'BLUE (B)')}</span>
              <span className="text-sm font-extrabold text-white">{isOffline ? '--' : blue}</span>
            </div>
            <div className="rgb-meter-track">
              <div
                className="rgb-meter-fill bg-cyan"
                style={{ width: `${isOffline ? 0 : (blue / 255) * 100}%` }}
              />
            </div>
          </div>
        </div>

        {/* Scientific Disclaimer Note */}
        <div className="health-disclaimer-box">
          <Info size={15} className="text-emerald shrink-0 mt-0.5" />
          <p className="text-xs text-muted leading-relaxed">
            <strong>{t('sensors.scientificNoticeTitle', 'Scientific Calibration Notice:')}</strong> {t('sensors.scientificNoticeBody', 'This metric is a color-based health indication derived from TCS3200 photodiode reflection. It serves as an early-warning cultivation indicator and is not a clinical diagnosis.')}
          </p>
        </div>
      </div>

      <div className="sensor-card-footer font-mono text-[11px]">
        <span>{t('sensors.sensorModel', 'Sensor: TCS3200 RGB Spectral Photodiode')}</span>
        <span className="text-emerald">{t('sensors.speciesModel', 'Species: Oyster Mushroom')}</span>
      </div>
    </div>
  );
};

export default MushroomHealthCard;

