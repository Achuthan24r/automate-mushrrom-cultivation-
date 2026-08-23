import React from 'react';
import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard,
  Activity,
  History,
  AlertTriangle,
  Settings
} from 'lucide-react';
import { useTelemetry } from '../context/TelemetryContext';

const BottomNav = () => {
  const { activeAlerts } = useTelemetry();

  const navItems = [
    { to: '/', label: 'Home', icon: LayoutDashboard },
    { to: '/monitoring', label: 'Monitoring', icon: Activity },
    { to: '/history', label: 'History', icon: History },
    {
      to: '/alerts',
      label: 'Alerts',
      icon: AlertTriangle,
      badge: activeAlerts.length > 0 ? activeAlerts.length : null
    },
    { to: '/settings', label: 'Settings', icon: Settings }
  ];

  return (
    <nav className="bottom-nav-mobile" aria-label="Mobile Navigation">
      <div className="bottom-nav-container">
        {navItems.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                `bottom-nav-item ${isActive ? 'active' : ''}`
              }
            >
              <div className="bottom-nav-icon-wrapper">
                <Icon size={22} className="bottom-nav-icon" />
                {item.badge && (
                  <span className="bottom-nav-badge">{item.badge}</span>
                )}
              </div>
              <span className="bottom-nav-label">{item.label}</span>
            </NavLink>
          );
        })}
      </div>
    </nav>
  );
};

export default BottomNav;
