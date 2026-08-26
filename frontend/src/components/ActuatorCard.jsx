import React from 'react';
import { Waves, Wind, Cog, Power } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';

const ActuatorCard = ({
  name = 'Water Sprayer',
  type = 'sprayer', // 'sprayer' | 'fan' | 'motor'
  status = 'OFF',
  reason = 'Optimal parameter maintained',
  pin = 'Relay 1 (D4)',
  isOffline = false
}) => {
  const { t } = useLanguage();
  const isOn = status === 'ON' && !isOffline;

  const iconMap = {
    sprayer: Waves,
    fan: Wind,
    motor: Cog
  };
  const Icon = iconMap[type] || Waves;

  const localizedName = type === 'sprayer'
    ? t('sensors.hydrationSprayer', name)
    : type === 'fan'
    ? t('sensors.circulationFan', name)
    : type === 'motor'
    ? t('sensors.harvestMotor', name)
    : name;

  return (
    <div className={`glass-card actuator-card ${isOn ? 'actuator-active' : 'actuator-standby'} animate-fade-in`}>
      <div className="glass-card-header">
        <div className="glass-card-title">
          <div className={`sensor-icon-circle ${isOn ? 'icon-actuator-on' : 'icon-actuator-off'}`}>
            <Icon size={20} className={isOn && type === 'fan' ? 'animate-spin-slow' : isOn && type === 'motor' ? 'animate-spin' : ''} />
          </div>
          <span className="font-heading tracking-wider">{localizedName}</span>
        </div>
        <span className={`badge ${isOffline ? 'badge-offline' : isOn ? 'badge-on' : 'badge-off'}`}>
          <span className={`status-dot ${isOffline ? 'offline' : isOn ? 'healthy pulse' : 'off'}`} />
          {isOffline ? t('common.offline', 'OFFLINE') : isOn ? `${t('common.active', 'ACTIVE')} (ON)` : `${t('common.standby', 'STANDBY')} (OFF)`}
        </span>
      </div>

      <div className="actuator-body">
        <div className="actuator-status-row">
          <div className="actuator-state-indicator">
            <span className="actuator-state-label">{t('sensors.relayPinCircuit', 'Relay Pin Circuit')}</span>
            <span className={`actuator-state-value font-mono ${isOn ? 'text-emerald' : 'text-dim'}`}>
              {isOffline ? t('common.offline', 'DISCONNECTED') : isOn ? t('sensors.closed5v', 'CLOSED (HIGH 5V)') : t('sensors.open0v', 'OPEN (STANDBY 0V)')}
            </span>
          </div>

          <div className="actuator-power-badge">
            <Power size={13} className={isOn ? 'text-emerald' : 'text-dim'} />
            <span className="text-xs font-bold font-mono">{isOn ? t('sensors.active12v', '12V ACTIVE') : t('sensors.idle0v', '0V IDLE')}</span>
          </div>
        </div>

        {/* Arduino Decision Rationale */}
        <div className="actuator-reason-box">
          <span className="reason-label">{t('sensors.arduinoLogic', 'Arduino Autonomous Logic:')}</span>
          <p className="reason-text">
            {isOffline ? t('sensors.healthOfflineMsg', 'Hardware offline — telemetry stream paused.') : `"${reason}"`}
          </p>
        </div>
      </div>

      <div className="actuator-footer font-mono text-[11px] text-dim">
        <span>{t('sensors.channelPin', 'Channel')}: {pin}</span>
        <span className="text-emerald font-semibold">{t('sensors.autonomousClosedLoop', 'Autonomous Closed-Loop')}</span>
      </div>
    </div>
  );
};

export default ActuatorCard;

