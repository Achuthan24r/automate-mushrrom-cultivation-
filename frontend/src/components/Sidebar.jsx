import React from 'react';
import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard,
  Activity,
  History,
  AlertTriangle,
  Settings,
  Cpu,
  Bluetooth,
  Sprout,
  FileCode2,
  Download
} from 'lucide-react';
import { useTelemetry } from '../context/TelemetryContext';
import { useLanguage } from '../context/LanguageContext';
import { usePwa } from '../context/PwaContext';

const Sidebar = () => {
  const { activeAlerts, deviceStatus } = useTelemetry();
  const { t } = useLanguage();
  const { setShowInstallModal, isInstalled } = usePwa();
  const isOnline = deviceStatus.dataStatus === 'LIVE';

  const navItems = [
    { to: '/', label: t('nav.dashboard', 'Dashboard'), icon: LayoutDashboard },
    { to: '/farm-overview', label: t('nav.farmOverview', 'Farm Overview'), icon: Sprout },
    { to: '/monitoring', label: t('nav.monitoring', 'Telemetry & Charts'), icon: Activity },
    { to: '/history', label: t('nav.history', 'Historical Data'), icon: History },
    { to: '/hardware-status', label: t('nav.hardwareStatus', 'Hardware Diagnostics'), icon: Cpu },
    { to: '/bluetooth', label: t('nav.bluetooth', 'Bluetooth Manager'), icon: Bluetooth },
    {
      to: '/alerts',
      label: t('nav.alerts', 'Alerts & Alarms'),
      icon: AlertTriangle,
      badge: activeAlerts.length > 0 ? activeAlerts.length : null
    },
    { to: '/settings', label: t('nav.settings', 'Farm Settings'), icon: Settings },
    { to: '/firmware', label: t('nav.firmware', 'Arduino Firmware'), icon: FileCode2 }
  ];

  return (
    <aside className="sidebar-desktop">
      {/* Brand Header */}
      <div className="sidebar-brand">
        <div className="brand-icon-wrapper">
          <Sprout className="brand-icon" />
        </div>
        <div className="brand-text">
          <span className="brand-title">MushroomGuard</span>
          <span className="brand-subtitle">Smart Cultivation v1.0</span>
        </div>
      </div>

      {/* Hardware Status Widget in Sidebar */}
      <div className="sidebar-status-box">
        <div className="status-box-header">
          <span className="status-box-label">{t('nav.hardwareLink', 'HARDWARE LINK')}</span>
          <span className={`status-dot ${isOnline ? 'healthy pulse' : 'offline'}`} />
        </div>
        <div className="status-box-device">
          <span className="font-mono text-xs text-white font-semibold truncate max-w-[130px]">
            {deviceStatus.deviceName || 'HC-05 Arduino'}
          </span>
          <span className={`badge ${isOnline ? 'badge-healthy' : 'badge-offline'} btn-sm`}>
            {isOnline ? t('nav.liveTelemetry', 'LIVE TELEMETRY') : t('nav.dataOffline', 'OFFLINE')}
          </span>
        </div>
      </div>

      {/* Navigation List */}
      <nav className="sidebar-nav">
        {navItems.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                `sidebar-link ${isActive ? 'active' : ''}`
              }
            >
              <Icon className="sidebar-link-icon" size={19} />
              <span className="sidebar-link-text">{item.label}</span>
              {item.badge && (
                <span className="sidebar-badge">{item.badge}</span>
              )}
            </NavLink>
          );
        })}
      </nav>

      {/* PWA Download Banner */}
      <div className="px-4 mb-3">
        <button
          onClick={() => setShowInstallModal(true)}
          className="w-full p-2.5 rounded-xl bg-emerald-500/10 border border-emerald-500/30 hover:bg-emerald-500/20 text-emerald flex items-center justify-between transition-all group shadow-sm"
        >
          <div className="flex items-center gap-2">
            <Download size={16} className="group-hover:translate-y-0.5 transition-transform" />
            <span className="text-xs font-bold text-white">
              {isInstalled ? 'App Installed (PWA)' : 'Download App (PWA)'}
            </span>
          </div>
          <span className="text-[10px] bg-emerald-500/20 px-1.5 py-0.5 rounded text-emerald font-mono">
            v1.0
          </span>
        </button>
      </div>

      {/* Sidebar Footer */}
      <div className="sidebar-footer">
        <div className="footer-automation-tag">
          <span className="status-dot on pulse" />
          <span>{t('nav.automationActive', 'ARDUINO AUTOMATION ACTIVE')}</span>
        </div>
      </div>
    </aside>
  );
};

export default Sidebar;


