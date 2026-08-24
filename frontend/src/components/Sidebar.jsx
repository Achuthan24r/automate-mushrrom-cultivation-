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
  Radio
} from 'lucide-react';
import { useTelemetry } from '../context/TelemetryContext';

const Sidebar = () => {
  const { activeAlerts, deviceStatus } = useTelemetry();
  const isOnline = deviceStatus.dataStatus === 'LIVE';

  const navItems = [
    { to: '/', label: 'Dashboard', icon: LayoutDashboard },
    { to: '/farm-overview', label: 'Farm Overview', icon: Sprout },
    { to: '/monitoring', label: 'Telemetry & Charts', icon: Activity },
    { to: '/history', label: 'Historical Data', icon: History },
    { to: '/hardware-status', label: 'Hardware Diagnostics', icon: Cpu },
    { to: '/bluetooth', label: 'Bluetooth Manager', icon: Bluetooth },
    {
      to: '/alerts',
      label: 'Alerts & Alarms',
      icon: AlertTriangle,
      badge: activeAlerts.length > 0 ? activeAlerts.length : null
    },
    { to: '/settings', label: 'Farm Settings', icon: Settings },
    { to: '/firmware', label: 'Arduino Firmware', icon: FileCode2 }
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
          <span className="status-box-label">HARDWARE LINK</span>
          <span className={`status-dot ${isOnline ? 'healthy pulse' : 'offline'}`} />
        </div>
        <div className="status-box-device">
          <span className="font-mono text-xs text-white font-semibold truncate max-w-[130px]">
            {deviceStatus.deviceName || 'HC-05 Arduino'}
          </span>
          <span className={`badge ${isOnline ? 'badge-healthy' : 'badge-offline'} btn-sm`}>
            {isOnline ? 'LIVE TELEMETRY' : 'OFFLINE'}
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

      {/* Sidebar Footer */}
      <div className="sidebar-footer">
        <div className="footer-automation-tag">
          <span className="status-dot on pulse" />
          <span>ARDUINO AUTOMATION ACTIVE</span>
        </div>
      </div>
    </aside>
  );
};

export default Sidebar;
