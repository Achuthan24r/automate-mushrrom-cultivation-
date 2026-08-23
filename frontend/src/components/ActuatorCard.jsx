import React from 'react';
import { Waves, Wind, Cog, CheckCircle2, Power, AlertCircle } from 'lucide-react';

const ActuatorCard = ({
  name = 'Water Sprayer',
  type = 'sprayer', // 'sprayer' | 'fan' | 'motor'
  status = 'OFF',
  reason = 'Optimal parameter maintained',
  pin = 'Relay 1 (D4)',
  isOffline = false
}) => {
  const isOn = status === 'ON' && !isOffline;

  const iconMap = {
    sprayer: Waves,
    fan: Wind,
    motor: Cog
  };
  const Icon = iconMap[type] || Waves;

  return (
    <div className={`glass-card actuator-card ${isOn ? 'actuator-active' : 'actuator-standby'} animate-fade-in`}>
      <div className="glass-card-header">
        <div className="glass-card-title">
          <div className={`sensor-icon-circle ${isOn ? 'icon-actuator-on' : 'icon-actuator-off'}`}>
            <Icon size={18} className={isOn && type === 'fan' ? 'animate-spin-slow' : ''} />
          </div>
          <span>{name}</span>
        </div>
        <span className={`badge ${isOffline ? 'badge-offline' : isOn ? 'badge-on' : 'badge-off'}`}>
          <span className={`status-dot ${isOffline ? 'offline' : isOn ? 'healthy pulse' : 'off'}`} />
          {isOffline ? 'OFFLINE' : isOn ? 'ACTIVE (ON)' : 'STANDBY (OFF)'}
        </span>
      </div>

      <div className="actuator-body">
        <div className="actuator-status-row">
          <div className="actuator-state-indicator">
            <span className="actuator-state-label">Relay State</span>
            <span className={`actuator-state-value font-mono ${isOn ? 'text-emerald' : 'text-dim'}`}>
              {isOffline ? 'DISCONNECTED' : isOn ? 'CLOSED (HIGH)' : 'OPEN (LOW)'}
            </span>
          </div>

          <div className="actuator-power-badge">
            <Power size={14} className={isOn ? 'text-emerald' : 'text-dim'} />
            <span className="text-xs font-semibold">{isOn ? '12V ACTIVE' : '0V IDLE'}</span>
          </div>
        </div>

        {/* Arduino Decision Rationale */}
        <div className="actuator-reason-box">
          <span className="reason-label">Arduino Decision Rationale:</span>
          <p className="reason-text">
            {isOffline ? 'Hardware offline — no active telemetry signal.' : `"${reason}"`}
          </p>
        </div>
      </div>

      <div className="actuator-footer">
        <span className="text-xs text-dim">Pin: {pin}</span>
        <span className="text-xs text-dim">Auto-Controlled</span>
      </div>
    </div>
  );
};

export default ActuatorCard;
