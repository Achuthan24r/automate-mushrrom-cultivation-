import React from 'react';
import { Cpu } from 'lucide-react';
import { useTelemetry } from '../context/TelemetryContext';
import { useLanguage } from '../context/LanguageContext';

const AutomationStatusBanner = () => {
  const { sensorData, deviceStatus, isDataOffline } = useTelemetry();
  const { t } = useLanguage();

  return (
    <div className="glass-card automation-banner animate-fade-in">
      <div className="automation-banner-content">
        <div className="automation-banner-left">
          <div className="automation-icon-badge">
            <Cpu className="text-emerald" size={24} />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="automation-title">{t('dashboard.overallAutomation', 'Overall Automation:')}</h3>
              <span className="badge badge-healthy text-sm font-bold">
                <span className="status-dot healthy pulse" />
                {sensorData.automationStatus || t('dashboard.automationMode', 'AUTOMATIC')}
              </span>
            </div>
            <p className="automation-description">
              {t('dashboard.automationDesc', 'The Arduino microcontroller is executing autonomous closed-loop humidity, temperature, and harvesting logic.')}
            </p>
          </div>
        </div>

        <div className="automation-banner-stats">
          <div className="auto-stat-item">
            <span className="auto-stat-label">{t('dashboard.hardwareController', 'HARDWARE CONTROLLER')}</span>
            <span className="auto-stat-value font-mono">Arduino Uno ATmega328P</span>
          </div>

          <div className="auto-stat-item">
            <span className="auto-stat-label">{t('dashboard.bluetoothBridge', 'BLUETOOTH BRIDGE')}</span>
            <span className="auto-stat-value font-mono flex items-center gap-1">
              <span className={`status-dot ${deviceStatus.bluetoothStatus === 'CONNECTED' ? 'healthy' : 'offline'}`} />
              {deviceStatus.deviceName}
            </span>
          </div>

          <div className="auto-stat-item">
            <span className="auto-stat-label">{t('dashboard.telemetryLink', 'TELEMETRY LINK')}</span>
            <span className={`badge ${isDataOffline ? 'badge-offline' : 'badge-healthy'}`}>
              {isDataOffline ? t('nav.dataOffline', 'DATA OFFLINE') : t('dashboard.realTimeStream', '2.0s REAL-TIME')}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AutomationStatusBanner;

