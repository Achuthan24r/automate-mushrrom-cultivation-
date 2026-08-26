import React from 'react';
import { useTelemetry } from '../context/TelemetryContext';
import { useLanguage } from '../context/LanguageContext';
import SensorCard from '../components/SensorCard';
import MushroomHealthCard from '../components/MushroomHealthCard';
import ActuatorCard from '../components/ActuatorCard';
import AutomationStatusBanner from '../components/AutomationStatusBanner';
import AlertBanner from '../components/AlertBanner';
import LiveSensorChart from '../charts/LiveSensorChart';
import { Bluetooth, Sprout, Play, Square, Zap } from 'lucide-react';
import { Link } from 'react-router-dom';

const Dashboard = () => {
  const {
    sensorData,
    settings,
    injectSamplePreset,
    toggleContinuousSimulation,
    isSimulating,
    activePreset,
    isDataOffline
  } = useTelemetry();
  const { t } = useLanguage();

  const isOnline = !isDataOffline;

  return (
    <div className="page-wrapper animate-fade-in">
      {/* Top Banner Alert (if offline or threshold alert) */}
      <AlertBanner />

      {/* Hero Welcome Header */}
      <div className="dashboard-header-row flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
        <div>
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-emerald-500/20 border border-emerald-500/40 flex items-center justify-center text-emerald">
              <Sprout size={22} />
            </div>
            <div>
              <h1 className="text-2xl md:text-3xl font-extrabold font-heading text-white">
                {settings.farmName || t('dashboard.title', 'Smart Mushroom Cultivation Dashboard')}
              </h1>
              <p className="text-muted text-sm mt-0.5">
                {t('dashboard.subtitle', 'Real-time environmental telemetry, spectral disease indication & Arduino autonomous actuators.')}
              </p>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <div className="glass-card py-2 px-3.5 flex items-center gap-2.5 border-card">
            <span className={`status-dot ${isOnline ? 'healthy pulse' : 'offline'}`} />
            <span className="text-xs font-mono text-white font-bold">
              {isOnline ? t('dashboard.linkActive', 'HC-05 LINK ACTIVE') : t('dashboard.linkStandby', 'DATA STANDBY')}
            </span>
          </div>

          <Link to="/bluetooth" className="btn btn-secondary btn-sm">
            <Bluetooth size={15} className="text-cyan" />
            <span>{t('dashboard.manageLink', 'Manage Link')}</span>
          </Link>
        </div>
      </div>

      {/* Overall Automation Status Card */}
      <AutomationStatusBanner />

      {/* Primary Telemetry Grid */}
      <div className="grid-cards grid-cards-4 mt-6">
        {/* 1. Temperature Card */}
        <SensorCard
          type="temperature"
          value={sensorData.temperature}
          unit="°C"
          minTarget={settings.tempMin || 18}
          maxTarget={settings.tempMax || 26}
          isOffline={isDataOffline}
        />

        {/* 2. Humidity Card */}
        <SensorCard
          type="humidity"
          value={sensorData.humidity}
          unit="%"
          minTarget={settings.humidityMin || 80}
          maxTarget={settings.humidityMax || 95}
          isOffline={isDataOffline}
        />

        {/* 3. Water Sprayer Card */}
        <ActuatorCard
          name="Hydration Sprayer"
          type="sprayer"
          status={sensorData.sprayerStatus}
          reason={sensorData.sprayerReason}
          pin="Relay 1 (D4)"
          isOffline={isDataOffline}
        />

        {/* 4. Circulation Fan Card */}
        <ActuatorCard
          name="Circulation Fan"
          type="fan"
          status={sensorData.fanStatus}
          reason={sensorData.fanReason}
          pin="Relay 2 (D5)"
          isOffline={isDataOffline}
        />
      </div>

      {/* Spectral Mushroom Health & Harvesting Motor Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 mt-6">
        <div className="lg:col-span-2">
          <MushroomHealthCard
            health={sensorData.mushroomHealth}
            red={sensorData.red}
            green={sensorData.green}
            blue={sensorData.blue}
            isOffline={isDataOffline}
          />
        </div>

        <div className="lg:col-span-1">
          <ActuatorCard
            name="Harvest Collection Motor"
            type="motor"
            status={sensorData.motorStatus}
            reason={sensorData.motorReason}
            pin="Relay 3 (D6)"
            isOffline={isDataOffline}
          />
        </div>
      </div>

      {/* Live Rolling Graph */}
      <div className="mt-6">
        <LiveSensorChart height={310} />
      </div>

      {/* Hardware Telemetry Interactive Testing Strip */}
      <div className="glass-card mt-6 p-5 border-card">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-emerald-500/20 flex items-center justify-center text-emerald shrink-0">
              <Zap size={20} className="text-amber-400" />
            </div>
            <div>
              <h4 className="text-sm font-bold text-white">{t('dashboard.oneTouchVerification', 'One-Touch Hardware Telemetry Verification')}</h4>
              <p className="text-xs text-muted">{t('dashboard.testSensorConditions', 'Test how MushroomGuard responds to physical sensor conditions:')}</p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              className={`btn btn-sm ${activePreset === 0 ? 'btn-primary' : 'btn-secondary'}`}
              onClick={() => injectSamplePreset(0)}
              title="Sample 1: 25.4°C, 82.5%, Spray: OFF, Fan: ON, Health: GOOD"
            >
              {t('dashboard.sampleHealthy', '🌿 Sample 1: Healthy')}
            </button>
            <button
              className={`btn btn-sm ${activePreset === 1 ? 'btn-primary' : 'btn-secondary'}`}
              onClick={() => injectSamplePreset(1)}
              title="Sample 2: 29.8°C, 68.2%, Spray: ON, Fan: ON, Health: WARNING"
            >
              {t('dashboard.sampleThermal', '⚠️ Sample 2: Thermal Warning')}
            </button>
            <button
              className={`btn btn-sm ${activePreset === 2 ? 'btn-primary' : 'btn-secondary'}`}
              onClick={() => injectSamplePreset(2)}
              title="Sample 3: 27.1°C, 80.4%, Motor: ON, Health: DISEASE"
            >
              {t('dashboard.sampleDisease', '🚨 Sample 3: Disease Alert')}
            </button>
            <button
              className={`btn btn-sm ${isSimulating ? 'btn-danger' : 'btn-outline-emerald'}`}
              onClick={() => toggleContinuousSimulation(!isSimulating)}
            >
              {isSimulating ? <Square size={13} /> : <Play size={13} />}
              <span>{isSimulating ? t('dashboard.stopStream', 'Stop Stream') : t('dashboard.startStream', 'Live Stream Emulation')}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;

