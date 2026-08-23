import React from 'react';
import { Cpu, ShieldCheck, Bluetooth, Activity, AlertCircle } from 'lucide-react';
import { useTelemetry } from '../context/TelemetryContext';

const AutomationStatusBanner = () => {
  const { sensorData, deviceStatus, isDataOffline } = useTelemetry();

  return (
    <div className="glass-card automation-banner animate-fade-in">
      <div className="automation-banner-content">
        <div className="automation-banner-left">
          <div className="automation-icon-badge">
            <Cpu className="text-emerald" size={24} />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="automation-title">Overall Automation:</h3>
              <span className="badge badge-healthy text-sm font-bold">
                <span className="status-dot healthy pulse" />
                {sensorData.automationStatus || 'AUTOMATIC'}
              </span>
            </div>
            <p className="automation-description">
              The Arduino microcontroller is executing autonomous closed-loop humidity, temperature, and harvesting logic.
            </p>
          </div>
        </div>

        <div className="automation-banner-stats">
          <div className="auto-stat-item">
            <span className="auto-stat-label">HARDWARE CONTROLLER</span>
            <span className="auto-stat-value font-mono">Arduino Uno ATmega328P</span>
          </div>

          <div className="auto-stat-item">
            <span className="auto-stat-label">BLUETOOTH BRIDGE</span>
            <span className="auto-stat-value font-mono flex items-center gap-1">
              <span className={`status-dot ${deviceStatus.bluetoothStatus === 'CONNECTED' ? 'healthy' : 'offline'}`} />
              {deviceStatus.deviceName}
            </span>
          </div>

          <div className="auto-stat-item">
            <span className="auto-stat-label">TELEMETRY LINK</span>
            <span className={`badge ${isDataOffline ? 'badge-offline' : 'badge-healthy'}`}>
              {isDataOffline ? 'DATA OFFLINE' : '2.0s REAL-TIME'}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AutomationStatusBanner;
