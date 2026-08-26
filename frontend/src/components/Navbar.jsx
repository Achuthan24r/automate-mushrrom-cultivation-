import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Sun,
  Moon,
  Bluetooth,
  Wifi,
  WifiOff,
  Bell,
  CheckCircle2,
  AlertTriangle,
  Play,
  Square,
  Sparkles,
  RefreshCw,
  Sprout,
  Languages,
  Check,
  Globe,
  Download
} from 'lucide-react';
import { useTheme } from '../context/ThemeContext';
import { useTelemetry } from '../context/TelemetryContext';
import { useLanguage } from '../context/LanguageContext';
import { usePwa } from '../context/PwaContext';

const Navbar = () => {
  const { theme, toggleTheme, isDark } = useTheme();
  const { t, language, setLanguage, languages, currentLanguageMeta } = useLanguage();
  const { installApp, isInstalled, setShowInstallModal, isOffline } = usePwa();
  const {
    sensorData,
    deviceStatus,
    activeAlerts,
    handleResolveAlert,
    injectSamplePreset,
    toggleContinuousSimulation,
    isSimulating,
    activePreset,
    isDataOffline
  } = useTelemetry();


  const [showAlertDropdown, setShowAlertDropdown] = useState(false);
  const [showPresetsMenu, setShowPresetsMenu] = useState(false);
  const [showLangMenu, setShowLangMenu] = useState(false);

  const isBluetoothConnected = deviceStatus.bluetoothStatus === 'CONNECTED';
  const lastUpdatedFormatted = sensorData.timestamp
    ? new Date(sensorData.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })
    : 'Waiting...';

  return (
    <header className="navbar-header">
      <div className="navbar-container">
        {/* Mobile Brand / Left Info */}
        <div className="navbar-left">
          <Link to="/" className="navbar-mobile-brand">
            <Sprout className="text-emerald-400" size={24} />
            <span className="navbar-brand-name">MushroomGuard</span>
          </Link>
          <div className="farm-name-badge">
            <span className="farm-unit-dot" />
            <span className="farm-unit-text">{t('nav.smartUnit', 'Smart Unit #1')}</span>
          </div>
        </div>

        {/* Center: Live Status Telemetry Indicator */}
        <div className="navbar-center-status">
          <div className={`status-pill ${isDataOffline ? 'status-pill-offline' : 'status-pill-live'}`}>
            <span className={`status-dot ${isDataOffline ? 'offline' : 'healthy pulse'}`} />
            <span className="status-pill-text">
              {isDataOffline ? t('nav.dataOffline', 'DATA OFFLINE') : t('nav.arduinoLive', 'ARDUINO LIVE')}
            </span>
            <span className="status-pill-time">
              {isDataOffline ? t('nav.hardwareDisconnected', 'Hardware disconnected') : `${t('nav.updated', 'Updated')} ${lastUpdatedFormatted}`}
            </span>
          </div>

          <Link to="/bluetooth" className={`bt-pill ${isBluetoothConnected ? 'bt-pill-connected' : 'bt-pill-disconnected'}`}>
            <Bluetooth size={14} className={isBluetoothConnected ? 'animate-pulse' : ''} />
            <span>{isBluetoothConnected ? deviceStatus.deviceName : 'HC-05 Disconnected'}</span>
          </Link>
        </div>

        {/* Right: Language Selector + Quick Testing Presets + Alerts Bell + Theme Switcher */}
        <div className="navbar-right-actions">
          {/* Indian Languages Selector Dropdown */}
          <div className="language-dropdown-wrapper">
            <button
              className="btn btn-secondary btn-sm flex items-center gap-1.5"
              onClick={() => {
                setShowLangMenu(!showLangMenu);
                setShowPresetsMenu(false);
                setShowAlertDropdown(false);
              }}
              title="Select Language / भाषा चुनें / மொழியைத் தேர்வுசெய்க"
            >
              <Languages size={15} className="text-emerald" />
              <span className="font-bold text-xs">{currentLanguageMeta.nativeName}</span>
              <span className="text-[10px] text-muted hidden sm:inline">({currentLanguageMeta.code.toUpperCase()})</span>
            </button>

            {showLangMenu && (
              <div className="language-menu glass-card animate-fade-in">
                <div className="language-menu-header">
                  <div className="flex items-center gap-1.5">
                    <Globe size={14} className="text-emerald" />
                    <span>{t('nav.selectLanguage', 'Select Language')}</span>
                  </div>
                  <button className="text-dim hover:text-white" onClick={() => setShowLangMenu(false)}>✕</button>
                </div>
                <div className="language-grid">
                  {languages.map((l) => {
                    const isSelected = language === l.code;
                    return (
                      <button
                        key={l.code}
                        className={`lang-item-btn ${isSelected ? 'active' : ''}`}
                        onClick={() => {
                          setLanguage(l.code);
                          setShowLangMenu(false);
                        }}
                      >
                        <div className="lang-left">
                          <span className="lang-flag">{l.flag}</span>
                          <div>
                            <span className="lang-native-text">{l.nativeName}</span>
                            <span className="lang-en-name">{l.name}</span>
                          </div>
                        </div>
                        <div className="flex items-center gap-1.5">
                          <span className="lang-region-badge">{l.region.split(' ')[0]}</span>
                          {isSelected && <Check size={14} className="text-emerald font-bold" />}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          {/* Quick Hardware Sample Testing Buttons */}
          <div className="presets-dropdown-wrapper">
            <button
              className="btn btn-secondary btn-sm preset-toggle-btn"
              onClick={() => {
                setShowPresetsMenu(!showPresetsMenu);
                setShowLangMenu(false);
                setShowAlertDropdown(false);
              }}
              title="Test Hardware Presets from Project Specification"
            >
              <Sparkles size={15} className="text-emerald" />
              <span className="preset-btn-label">{t('nav.hardwarePresets', 'Hardware Presets')}</span>
            </button>

            {showPresetsMenu && (
              <div className="presets-menu glass-card animate-fade-in">
                <div className="presets-menu-header">
                  <span>{t('nav.presetsTitle', 'Hardware Telemetry Presets')}</span>
                  <button className="text-dim hover:text-white" onClick={() => setShowPresetsMenu(false)}>✕</button>
                </div>
                <div className="presets-menu-items">
                  <button
                    className={`preset-item ${activePreset === 0 ? 'active' : ''}`}
                    onClick={() => { injectSamplePreset(0); setShowPresetsMenu(false); }}
                  >
                    <span className="preset-badge healthy">Sample 1</span>
                    <div className="preset-item-desc">
                      <strong>{t('dashboard.sample1Label', 'Normal / Healthy')}</strong>
                      <span>{t('dashboard.sample1Desc', '25.4°C • 82.5% • Spray: OFF • Fan: ON')}</span>
                    </div>
                  </button>

                  <button
                    className={`preset-item ${activePreset === 1 ? 'active' : ''}`}
                    onClick={() => { injectSamplePreset(1); setShowPresetsMenu(false); }}
                  >
                    <span className="preset-badge warning">Sample 2</span>
                    <div className="preset-item-desc">
                      <strong>{t('dashboard.sample2Label', 'Warning / High Temp')}</strong>
                      <span>{t('dashboard.sample2Desc', '29.8°C • 68.2% • Spray: ON • Fan: ON')}</span>
                    </div>
                  </button>

                  <button
                    className={`preset-item ${activePreset === 2 ? 'active' : ''}`}
                    onClick={() => { injectSamplePreset(2); setShowPresetsMenu(false); }}
                  >
                    <span className="preset-badge critical">Sample 3</span>
                    <div className="preset-item-desc">
                      <strong>{t('dashboard.sample3Label', 'Disease Suspected')}</strong>
                      <span>{t('dashboard.sample3Desc', '27.1°C • 80.4% • Motor: ON (Harvest)')}</span>
                    </div>
                  </button>

                  <div className="preset-divider" />

                  <button
                    className={`preset-item stream-btn ${isSimulating ? 'active-sim' : ''}`}
                    onClick={() => {
                      toggleContinuousSimulation(!isSimulating);
                      setShowPresetsMenu(false);
                    }}
                  >
                    {isSimulating ? <Square size={14} className="text-rose" /> : <Play size={14} className="text-emerald" />}
                    <div className="preset-item-desc">
                      <strong>{isSimulating ? t('dashboard.stopStream', 'Stop Live Stream') : t('dashboard.startStream', 'Start Continuous Stream')}</strong>
                      <span>{t('dashboard.telemetryLink', 'Emulates live Arduino serial pulses (2s interval)')}</span>
                    </div>
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Alert Notification Bell */}
          <div className="alert-bell-wrapper">
            <button
              className="navbar-icon-btn"
              onClick={() => {
                setShowAlertDropdown(!showAlertDropdown);
                setShowPresetsMenu(false);
                setShowLangMenu(false);
              }}
              title="System Alerts"
            >
              <Bell size={19} />
              {activeAlerts.length > 0 && (
                <span className="bell-badge-count animate-bounce">
                  {activeAlerts.length}
                </span>
              )}
            </button>

            {showAlertDropdown && (
              <div className="alerts-dropdown-menu glass-card animate-fade-in">
                <div className="alerts-dropdown-header">
                  <span className="font-semibold text-sm">{t('nav.activeNotifications', 'Active Notifications')}</span>
                  <span className="badge badge-warning">{activeAlerts.length} {t('nav.activeAlertsCount', 'Active')}</span>
                </div>

                <div className="alerts-dropdown-list">
                  {activeAlerts.length === 0 ? (
                    <div className="alerts-empty-state">
                      <CheckCircle2 size={24} className="text-emerald" />
                      <p>{t('nav.allStable', 'All environmental parameters are stable. No active alerts.')}</p>
                    </div>
                  ) : (
                    activeAlerts.slice(0, 4).map((alert) => (
                      <div key={alert._id} className={`alert-drop-item alert-${alert.severity}`}>
                        <AlertTriangle size={16} className="alert-drop-icon" />
                        <div className="alert-drop-content">
                          <p className="alert-drop-text">{alert.message}</p>
                          <span className="alert-drop-time">
                            {new Date(alert.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                          </span>
                        </div>
                        <button
                          className="btn btn-sm btn-secondary"
                          onClick={() => handleResolveAlert(alert._id)}
                          title="Acknowledge & Resolve"
                        >
                          {t('common.resolve', 'Resolve')}
                        </button>
                      </div>
                    ))
                  )}
                </div>

                <div className="alerts-dropdown-footer">
                  <Link
                    to="/alerts"
                    className="btn btn-outline-emerald btn-sm w-full"
                    onClick={() => setShowAlertDropdown(false)}
                  >
                    {t('nav.viewAllAlerts', 'View All Alerts Center →')}
                  </Link>
                </div>
              </div>
            )}
          </div>

          {/* PWA Download / Install App Button */}
          <button
            className="navbar-icon-btn text-emerald relative"
            onClick={() => setShowInstallModal(true)}
            title={isInstalled ? "MushroomGuard App Installed (PWA)" : "Download MushroomGuard App (PWA)"}
          >
            <Download size={18} />
            {!isInstalled && (
              <span className="absolute -top-1 -right-1 w-2.5 h-2.5 rounded-full bg-emerald animate-pulse" />
            )}
          </button>

          {/* Theme Toggle (Dark / Light) */}
          <button
            className="navbar-icon-btn"
            onClick={toggleTheme}
            title={`${t('nav.themeSwitch', 'Switch to')} ${isDark ? 'Light' : 'Dark'} Mode`}
          >
            {isDark ? <Sun size={19} className="text-amber-400" /> : <Moon size={19} className="text-emerald-700" />}
          </button>
        </div>
      </div>
    </header>
  );
};

export default Navbar;


