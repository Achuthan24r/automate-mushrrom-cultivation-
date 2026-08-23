import React from 'react';
import { useTelemetry } from '../context/TelemetryContext';
import SensorCard from '../components/SensorCard';
import MushroomHealthCard from '../components/MushroomHealthCard';
import ActuatorCard from '../components/ActuatorCard';
import AutomationStatusBanner from '../components/AutomationStatusBanner';
import AlertBanner from '../components/AlertBanner';
import LiveSensorChart from '../charts/LiveSensorChart';
import { Sparkles, Activity, Bluetooth, ShieldCheck, RefreshCw, Cpu, Layers } from 'lucide-react';
import { Link } from 'react-router-dom';

const Dashboard = () => {
  const {
    sensorData,
    deviceStatus,
    settings,
    injectSamplePreset,
    toggleContinuousSimulation,
    isSimulating,
    activePreset,
    isDataOffline
  } = useTelemetry();

  return (
    <div className="page-wrapper animate-fade-in">
      {/* Top Banner Alert (if abnormal conditions or offline) */}
      <AlertBanner />

      {/* Page Header */}
      <div className="dashboard-header-row mb-6">
        <div>
          <h1 className="text-2xl md:text-3xl font-extrabold flex items-center gap-2">
            <span>{settings.farmName || 'Smart Mushroom Cultivation Dashboard'}</span>
          </h1>
          <p className="text-muted text-sm mt-1">
            Real-time environmental telemetry, spectral disease indication & Arduino actuator state.
          </p>
        </div>

        <div className="dashboard-header-meta">
          <div className="flex items-center gap-2">
            <span className={`status-dot ${isDataOffline ? 'offline' : 'healthy pulse'}`} />
            <span className="text-xs font-mono text-dim">
              {isDataOffline ? 'Hardwire/BT Offline' : 'Protocol: HC-05 SPP 9600 Baud'}
            </span>
          </div>
        </div>
      </div>

      {/* Overall Automation Status Card */}
      <AutomationStatusBanner />

      {/* Main Environmental & Actuation Grid */}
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

        {/* 4. Ventilation Fan Card */}
        <ActuatorCard
          name="Circulation Fan"
          type="fan"
          status={sensorData.fanStatus}
          reason={sensorData.fanReason}
          pin="Relay 2 (D5)"
          isOffline={isDataOffline}
        />
      </div>

      {/* Mushroom Health & Actuator Second Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 mt-6">
        {/* Mushroom Health with Spectral RGB Swatch (Takes 2 cols on desktop) */}
        <div className="lg:col-span-2">
          <MushroomHealthCard
            health={sensorData.mushroomHealth}
            red={sensorData.red}
            green={sensorData.green}
            blue={sensorData.blue}
            isOffline={isDataOffline}
          />
        </div>

        {/* Collection Motor Card */}
        <div className="lg:col-span-1">
          <ActuatorCard
            name="Harvesting Collection Motor"
            type="motor"
            status={sensorData.motorStatus}
            reason={sensorData.motorReason}
            pin="Relay 3 (D6)"
            isOffline={isDataOffline}
          />
        </div>
      </div>

      {/* Real-Time Rolling Graph */}
      <div className="mt-6">
        <LiveSensorChart height={300} />
      </div>

      {/* Hardware Telemetry Interactive Testing Strip */}
      <div className="glass-card mt-6 p-4">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Sparkles size={18} className="text-emerald" />
            <div>
              <h4 className="text-sm font-bold">Hardware Telemetry Verification Strip</h4>
              <p className="text-xs text-muted">Instantly inject test sample streams from prompt specification:</p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              className={`btn btn-sm ${activePreset === 0 ? 'btn-primary' : 'btn-secondary'}`}
              onClick={() => injectSamplePreset(0)}
              title="TEMP:25.4,HUM:82.5,SPRAY:OFF,FAN:ON,MOTOR:OFF,HEALTH:GOOD,RED:180,GREEN:175,BLUE:170"
            >
              Sample 1: Good
            </button>
            <button
              className={`btn btn-sm ${activePreset === 1 ? 'btn-primary' : 'btn-secondary'}`}
              onClick={() => injectSamplePreset(1)}
              title="TEMP:29.8,HUM:68.2,SPRAY:ON,FAN:ON,MOTOR:OFF,HEALTH:WARNING,RED:210,GREEN:160,BLUE:130"
            >
              Sample 2: Warning
            </button>
            <button
              className={`btn btn-sm ${activePreset === 2 ? 'btn-primary' : 'btn-secondary'}`}
              onClick={() => injectSamplePreset(2)}
              title="TEMP:27.1,HUM:80.4,SPRAY:OFF,FAN:OFF,MOTOR:ON,HEALTH:DISEASE,RED:230,GREEN:100,BLUE:70"
            >
              Sample 3: Disease
            </button>
            <button
              className={`btn btn-sm ${isSimulating ? 'btn-danger' : 'btn-outline-emerald'}`}
              onClick={() => toggleContinuousSimulation(!isSimulating)}
            >
              {isSimulating ? 'Stop Stream' : 'Live Stream Emulation'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
