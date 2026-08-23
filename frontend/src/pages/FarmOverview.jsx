import React, { useState, useEffect } from 'react';
import {
  Sprout,
  CheckCircle2,
  AlertTriangle,
  Cpu,
  Waves,
  Wind,
  Cog,
  Calendar,
  Layers,
  Thermometer,
  Droplets,
  Activity,
  ShieldCheck,
  TrendingUp,
  Sparkles
} from 'lucide-react';
import { useTelemetry } from '../context/TelemetryContext';
import { fetchFarmStatus } from '../services/api';

const FarmOverview = () => {
  const { sensorData, deviceStatus, isDataOffline } = useTelemetry();
  const [farmMetrics, setFarmMetrics] = useState({
    farmStatus: 'ONLINE',
    environment: 'OPTIMAL',
    environmentScore: 96,
    mushroomHealth: 'HEALTHY',
    automation: 'ACTIVE',
    sprayer: 'OFF',
    fan: 'ON',
    collectionSystem: 'READY',
    totalHarvests: 14,
    spawnDate: '2026-08-10',
    currentGrowthPhase: 'Fruiting / Pinhead Development'
  });

  useEffect(() => {
    fetchFarmStatus().then(res => {
      if (res?.data) {
        setFarmMetrics(prev => ({ ...prev, ...res.data }));
      }
    }).catch(() => {});
  }, []);

  const isLive = !isDataOffline;
  const healthStatus = isLive ? (sensorData.mushroomHealth || 'HEALTHY') : 'OFFLINE';
  const envStatus = isLive ? (sensorData.environmentalStatus || 'OPTIMAL') : 'OFFLINE';
  const automationStatus = isLive ? 'ACTIVE' : 'STANDBY';
  const sprayerStatus = isLive ? sensorData.sprayerStatus : 'OFF';
  const fanStatus = isLive ? sensorData.fanStatus : 'OFF';
  const motorStatus = isLive ? (sensorData.motorStatus === 'ON' ? 'HARVESTING' : 'READY') : 'STANDBY';

  return (
    <div className="page-wrapper animate-fade-in">
      {/* Header */}
      <div className="mb-6">
        <div className="flex items-center gap-2">
          <Sprout className="text-emerald" size={28} />
          <h1 className="text-2xl md:text-3xl font-extrabold">Farm Overview</h1>
        </div>
        <p className="text-muted text-sm mt-1">
          Holistic environmental rating, cultivation lifecycle phase, and multi-actuator telemetry matrix.
        </p>
      </div>

      {/* Main Status Grid required by Section 10 */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        {/* Farm Status */}
        <div className="glass-card flex items-center justify-between p-4">
          <div>
            <span className="text-xs uppercase font-semibold text-muted">Farm Status</span>
            <div className="text-xl font-bold mt-1 text-white flex items-center gap-2">
              <span className={`status-dot ${isLive ? 'online pulse' : 'offline'}`} />
              {isLive ? 'ONLINE' : 'OFFLINE'}
            </div>
          </div>
          <div className="sensor-icon-circle icon-temp">
            <Sprout size={20} />
          </div>
        </div>

        {/* Environment */}
        <div className="glass-card flex items-center justify-between p-4">
          <div>
            <span className="text-xs uppercase font-semibold text-muted">Environment</span>
            <div className="text-xl font-bold mt-1 text-emerald flex items-center gap-2">
              <span className={`status-dot ${envStatus === 'OPTIMAL' ? 'healthy pulse' : 'warning'}`} />
              {envStatus}
            </div>
          </div>
          <div className="sensor-icon-circle icon-hum">
            <Activity size={20} />
          </div>
        </div>

        {/* Mushroom Health */}
        <div className="glass-card flex items-center justify-between p-4">
          <div>
            <span className="text-xs uppercase font-semibold text-muted">Mushroom Health</span>
            <div className="text-xl font-bold mt-1 text-white flex items-center gap-2">
              <span className={`status-dot ${healthStatus === 'HEALTHY' ? 'healthy pulse' : 'critical'}`} />
              {healthStatus}
            </div>
          </div>
          <div className="sensor-icon-circle icon-color">
            <ShieldCheck size={20} />
          </div>
        </div>

        {/* Automation */}
        <div className="glass-card flex items-center justify-between p-4">
          <div>
            <span className="text-xs uppercase font-semibold text-muted">Automation</span>
            <div className="text-xl font-bold mt-1 text-emerald flex items-center gap-2">
              <span className="status-dot on pulse" />
              {automationStatus}
            </div>
          </div>
          <div className="sensor-icon-circle icon-actuator-on">
            <Cpu size={20} />
          </div>
        </div>
      </div>

      {/* Actuator Status Overview Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
        {/* Sprayer */}
        <div className="glass-card p-4">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-semibold text-muted uppercase">Sprayer</span>
            <span className={`badge ${sprayerStatus === 'ON' ? 'badge-on' : 'badge-off'}`}>
              {sprayerStatus}
            </span>
          </div>
          <div className="flex items-center gap-3">
            <Waves size={24} className={sprayerStatus === 'ON' ? 'text-emerald' : 'text-dim'} />
            <div>
              <div className="text-lg font-bold">{sprayerStatus === 'ON' ? 'Active Hydration' : 'Standby (Optimal)'}</div>
              <span className="text-xs text-muted">{sensorData.sprayerReason}</span>
            </div>
          </div>
        </div>

        {/* Fan */}
        <div className="glass-card p-4">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-semibold text-muted uppercase">Fan</span>
            <span className={`badge ${fanStatus === 'ON' ? 'badge-on' : 'badge-off'}`}>
              {fanStatus}
            </span>
          </div>
          <div className="flex items-center gap-3">
            <Wind size={24} className={fanStatus === 'ON' ? 'text-emerald animate-spin-slow' : 'text-dim'} />
            <div>
              <div className="text-lg font-bold">{fanStatus === 'ON' ? 'Circulation Active' : 'Standby (Normal)'}</div>
              <span className="text-xs text-muted">{sensorData.fanReason}</span>
            </div>
          </div>
        </div>

        {/* Collection System */}
        <div className="glass-card p-4">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-semibold text-muted uppercase">Collection System</span>
            <span className={`badge ${motorStatus === 'HARVESTING' ? 'badge-critical' : 'badge-healthy'}`}>
              {motorStatus}
            </span>
          </div>
          <div className="flex items-center gap-3">
            <Cog size={24} className={motorStatus === 'HARVESTING' ? 'text-rose animate-spin' : 'text-dim'} />
            <div>
              <div className="text-lg font-bold">{motorStatus === 'HARVESTING' ? 'Motor Sweeping' : 'Ready / Armed'}</div>
              <span className="text-xs text-muted">{sensorData.motorReason}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Cultivation Batch & Environmental Quality Index */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Cultivation Batch Details */}
        <div className="glass-card p-5">
          <h3 className="text-lg font-bold mb-4 flex items-center gap-2">
            <Calendar size={20} className="text-emerald" />
            <span>Active Cultivation Batch Details</span>
          </h3>

          <div className="space-y-3">
            <div className="flex justify-between py-2 border-b border-subtle">
              <span className="text-muted text-sm">Mushroom Variety</span>
              <span className="font-semibold text-sm">Oyster Mushroom (Pleurotus ostreatus)</span>
            </div>
            <div className="flex justify-between py-2 border-b border-subtle">
              <span className="text-muted text-sm">Spawn Inoculation Date</span>
              <span className="font-mono text-sm font-semibold">{farmMetrics.spawnDate}</span>
            </div>
            <div className="flex justify-between py-2 border-b border-subtle">
              <span className="text-muted text-sm">Current Growth Phase</span>
              <span className="badge badge-healthy">{farmMetrics.currentGrowthPhase}</span>
            </div>
            <div className="flex justify-between py-2 border-b border-subtle">
              <span className="text-muted text-sm">Completed Harvest Sweeps</span>
              <span className="font-mono text-sm font-bold text-emerald">{farmMetrics.totalHarvests} flushes</span>
            </div>
            <div className="flex justify-between py-2">
              <span className="text-muted text-sm">Automated Microcontroller</span>
              <span className="font-mono text-xs">Arduino Uno (HC-05 Link)</span>
            </div>
          </div>
        </div>

        {/* Environmental Quality Scoring */}
        <div className="glass-card p-5">
          <h3 className="text-lg font-bold mb-4 flex items-center gap-2">
            <TrendingUp size={20} className="text-emerald" />
            <span>Environmental Stability Score</span>
          </h3>

          <div className="flex items-center gap-6 mb-6">
            <div className="relative flex items-center justify-center">
              <div className="w-24 h-24 rounded-full border-4 border-emerald flex flex-col items-center justify-center shadow-glow">
                <span className="text-3xl font-extrabold font-heading text-white">96</span>
                <span className="text-[10px] text-muted uppercase font-bold">/ 100</span>
              </div>
            </div>

            <div>
              <h4 className="font-bold text-emerald text-base">Optimal Cultivation Microclimate</h4>
              <p className="text-xs text-muted mt-1 leading-relaxed">
                Temperature (25.4°C) and relative humidity (82.5%) are aligned with optimum fruiting curve for Oyster mushrooms.
              </p>
            </div>
          </div>

          <div className="space-y-2">
            <div>
              <div className="flex justify-between text-xs font-semibold mb-1">
                <span>Thermal Stability (20-26°C target)</span>
                <span className="text-emerald font-mono">98%</span>
              </div>
              <div className="h-2 bg-slate-800 rounded-full overflow-hidden">
                <div className="h-full bg-emerald rounded-full" style={{ width: '98%' }} />
              </div>
            </div>

            <div>
              <div className="flex justify-between text-xs font-semibold mb-1">
                <span>Hydration Saturation (80-95% target)</span>
                <span className="text-emerald font-mono">95%</span>
              </div>
              <div className="h-2 bg-slate-800 rounded-full overflow-hidden">
                <div className="h-full bg-emerald rounded-full" style={{ width: '95%' }} />
              </div>
            </div>

            <div>
              <div className="flex justify-between text-xs font-semibold mb-1">
                <span>Cap Color Spectral Uniformity</span>
                <span className="text-emerald font-mono">96%</span>
              </div>
              <div className="h-2 bg-slate-800 rounded-full overflow-hidden">
                <div className="h-full bg-emerald rounded-full" style={{ width: '96%' }} />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default FarmOverview;
