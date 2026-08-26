import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  Sprout,
  Cpu,
  Waves,
  Wind,
  Cog,
  Calendar,
  Layers,
  Activity,
  ShieldCheck,
  TrendingUp,
  Check,
  Sliders
} from 'lucide-react';
import { useTelemetry } from '../context/TelemetryContext';
import { useLanguage } from '../context/LanguageContext';
import { fetchFarmStatus } from '../services/api';
import { MUSHROOM_SPECIES } from '../data/mushroomSpecies';

const FarmOverview = () => {
  const { sensorData, settings, isDataOffline } = useTelemetry();
  const { t } = useLanguage();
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
  const automationStatus = isLive ? t('common.active', 'ACTIVE') : t('common.standby', 'STANDBY');
  const sprayerStatus = isLive ? sensorData.sprayerStatus : 'OFF';
  const fanStatus = isLive ? sensorData.fanStatus : 'OFF';
  const motorStatus = isLive ? (sensorData.motorStatus === 'ON' ? 'HARVESTING' : 'READY') : 'STANDBY';

  // Growth Lifecycle Stages
  const growthStages = [
    { id: 1, title: t('farmOverview.stage1Title', 'Inoculation'), day: t('farmOverview.stage1Day', 'Day 1–3'), desc: t('farmOverview.stage1Desc', 'Substrate sterile spawn introduction'), status: 'completed' },
    { id: 2, title: t('farmOverview.stage2Title', 'Colonization'), day: t('farmOverview.stage2Day', 'Day 4–12'), desc: t('farmOverview.stage2Desc', 'White mycelium web spread'), status: 'completed' },
    { id: 3, title: t('farmOverview.stage3Title', 'Pinhead Formation'), day: t('farmOverview.stage3Day', 'Day 13–16'), desc: t('farmOverview.stage3Desc', 'Primordia formation under 85% RH'), status: 'active' },
    { id: 4, title: t('farmOverview.stage4Title', 'Cap Fruiting'), day: t('farmOverview.stage4Day', 'Day 17–21'), desc: t('farmOverview.stage4Desc', 'Rapid basidiocarp mushroom expansion'), status: 'upcoming' },
    { id: 5, title: t('farmOverview.stage5Title', 'Harvest Sweep'), day: t('farmOverview.stage5Day', 'Day 22'), desc: t('farmOverview.stage5Desc', 'Automated relay harvesting sweep'), status: 'upcoming' }
  ];

  return (
    <div className="page-wrapper animate-fade-in">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
        <div>
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-emerald-500/20 border border-emerald-500/40 flex items-center justify-center text-emerald">
              <Sprout size={22} />
            </div>
            <div>
              <h1 className="text-2xl md:text-3xl font-extrabold font-heading text-white">{t('farmOverview.title', 'Farm Ecosystem Overview')}</h1>
              <p className="text-muted text-sm mt-0.5">
                {t('farmOverview.subtitle', 'Holistic microclimate rating, lifecycle growth stage, and multi-actuator telemetry matrix.')}
              </p>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <div className="glass-card py-2 px-3 flex items-center gap-2 border-card">
            <span className={`status-dot ${isLive ? 'healthy pulse' : 'offline'}`} />
            <span className="text-xs font-mono text-white font-bold">
              {isLive ? t('farmOverview.unitActive', 'UNIT #1 ACTIVE') : t('farmOverview.unitOffline', 'UNIT #1 OFFLINE')}
            </span>
          </div>
        </div>
      </div>

      {/* Main Status Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        {/* Farm Status */}
        <div className="glass-card flex items-center justify-between p-4 border-card">
          <div>
            <span className="text-xs uppercase font-semibold text-muted tracking-wider">{t('farmOverview.farmStatus', 'Farm Status')}</span>
            <div className="text-xl font-bold font-heading mt-1 text-white flex items-center gap-2">
              <span className={`status-dot ${isLive ? 'healthy pulse' : 'offline'}`} />
              {isLive ? t('common.online', 'ONLINE') : t('common.offline', 'OFFLINE')}
            </div>
            <span className="text-[11px] text-dim font-mono mt-0.5 block">{t('nav.smartUnit', 'Smart Cultivation Unit #1')}</span>
          </div>
          <div className="sensor-icon-circle icon-temp">
            <Sprout size={20} />
          </div>
        </div>

        {/* Environment Status */}
        <div className="glass-card flex items-center justify-between p-4 border-card">
          <div>
            <span className="text-xs uppercase font-semibold text-muted tracking-wider">{t('farmOverview.microclimate', 'Microclimate')}</span>
            <div className="text-xl font-bold font-heading mt-1 text-emerald flex items-center gap-2">
              <span className={`status-dot ${envStatus === 'OPTIMAL' ? 'healthy pulse' : 'warning'}`} />
              {envStatus === 'OPTIMAL' ? t('common.optimal', 'OPTIMAL') : envStatus}
            </div>
            <span className="text-[11px] text-dim font-mono mt-0.5 block">{t('farmOverview.boundsSatisfied', 'Target Bounds Satisfied')}</span>
          </div>
          <div className="sensor-icon-circle icon-hum">
            <Activity size={20} />
          </div>
        </div>

        {/* Mushroom Health */}
        <div className="glass-card flex items-center justify-between p-4 border-card">
          <div>
            <span className="text-xs uppercase font-semibold text-muted tracking-wider">{t('farmOverview.spectralHealth', 'Spectral Health')}</span>
            <div className="text-xl font-bold font-heading mt-1 text-white flex items-center gap-2">
              <span className={`status-dot ${healthStatus === 'HEALTHY' ? 'healthy pulse' : 'critical'}`} />
              {healthStatus === 'HEALTHY' ? t('common.healthy', 'HEALTHY') : healthStatus}
            </div>
            <span className="text-[11px] text-dim font-mono mt-0.5 block">{t('farmOverview.reflectanceNormal', 'TCS3200 Reflectance Normal')}</span>
          </div>
          <div className="sensor-icon-circle icon-color">
            <ShieldCheck size={20} />
          </div>
        </div>

        {/* Automation Status */}
        <div className="glass-card flex items-center justify-between p-4 border-card">
          <div>
            <span className="text-xs uppercase font-semibold text-muted tracking-wider">{t('farmOverview.relayAutomation', 'Relay Automation')}</span>
            <div className="text-xl font-bold font-heading mt-1 text-emerald flex items-center gap-2">
              <span className="status-dot on pulse" />
              {automationStatus}
            </div>
            <span className="text-[11px] text-dim font-mono mt-0.5 block">{t('farmOverview.arduinoClosedLoop', 'Arduino Closed-Loop')}</span>
          </div>
          <div className="sensor-icon-circle icon-actuator-on">
            <Cpu size={20} />
          </div>
        </div>
      </div>

      {/* Cultivation Growth Lifecycle Stepper */}
      <div className="glass-card p-6 mb-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-5">
          <div className="flex items-center gap-2">
            <Layers className="text-emerald" size={20} />
            <h3 className="text-base font-bold text-white">{t('farmOverview.lifecycleProgression', 'Active Cultivation Lifecycle Progression')}</h3>
          </div>
          <span className="badge badge-healthy btn-sm font-mono font-bold">
            {t('farmOverview.stage3Title', 'Pinhead Development')}
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-5 gap-3">
          {growthStages.map((stage) => (
            <div
              key={stage.id}
              className={`p-4 rounded-xl border transition-all ${
                stage.status === 'active'
                  ? 'bg-emerald-500/15 border-emerald-500/50 shadow-glow-emerald'
                  : stage.status === 'completed'
                  ? 'bg-slate-900/50 border-emerald-500/20 opacity-90'
                  : 'bg-slate-900/30 border-white/5 opacity-50'
              }`}
            >
              <div className="flex items-center justify-between mb-2">
                <span className="text-[10px] font-mono font-bold uppercase text-dim">Stage {stage.id}</span>
                {stage.status === 'completed' && (
                  <span className="w-5 h-5 rounded-full bg-emerald-500/20 text-emerald flex items-center justify-center">
                    <Check size={12} />
                  </span>
                )}
                {stage.status === 'active' && (
                  <span className="badge badge-healthy btn-sm text-[10px] py-0.5 px-1.5 animate-pulse">
                    {t('farmOverview.currentStage', 'CURRENT')}
                  </span>
                )}
              </div>
              <strong className="text-sm font-bold text-white block mb-0.5">{stage.title}</strong>
              <span className="text-[11px] font-mono text-emerald block mb-1.5">{stage.day}</span>
              <p className="text-[11px] text-muted leading-tight">{stage.desc}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Actuator Status Matrix */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
        {/* Sprayer */}
        <div className={`glass-card p-5 border-card transition-all ${sprayerStatus === 'ON' ? 'bg-emerald-500/10 border-emerald-500/50 shadow-glow-emerald' : ''}`}>
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-semibold text-muted uppercase tracking-wider">{t('sensors.hydrationSprayer', 'Hydration Sprayer')}</span>
            <span className={`badge ${sprayerStatus === 'ON' ? 'badge-on' : 'badge-off'}`}>
              <span className={`status-dot ${sprayerStatus === 'ON' ? 'healthy pulse' : 'off'}`} />
              {sprayerStatus}
            </span>
          </div>
          <div className="flex items-center gap-3.5 mb-2">
            <div className={`w-11 h-11 rounded-xl flex items-center justify-center ${sprayerStatus === 'ON' ? 'bg-emerald-500/20 text-emerald' : 'bg-slate-800 text-dim'}`}>
              <Waves size={24} className={sprayerStatus === 'ON' ? 'animate-pulse' : ''} />
            </div>
            <div>
              <div className="text-base font-bold text-white">{sprayerStatus === 'ON' ? t('sensors.sprayOnDesc', 'Active Spraying (Low RH)') : t('sensors.sprayOffDesc', 'Standby (RH Optimal)')}</div>
              <span className="text-xs text-muted font-mono">{t('sensors.channelPin', 'Relay 1 • Pin D4')}</span>
            </div>
          </div>
          <p className="text-xs text-dim italic mt-2 pt-2 border-t border-subtle">
            {sensorData.sprayerReason || 'Humidity maintained within safe threshold bounds.'}
          </p>
        </div>

        {/* Fan */}
        <div className={`glass-card p-5 border-card transition-all ${fanStatus === 'ON' ? 'bg-emerald-500/10 border-emerald-500/50 shadow-glow-emerald' : ''}`}>
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-semibold text-muted uppercase tracking-wider">{t('sensors.circulationFan', 'Circulation Fan')}</span>
            <span className={`badge ${fanStatus === 'ON' ? 'badge-on' : 'badge-off'}`}>
              <span className={`status-dot ${fanStatus === 'ON' ? 'healthy pulse' : 'off'}`} />
              {fanStatus}
            </span>
          </div>
          <div className="flex items-center gap-3.5 mb-2">
            <div className={`w-11 h-11 rounded-xl flex items-center justify-center ${fanStatus === 'ON' ? 'bg-emerald-500/20 text-emerald' : 'bg-slate-800 text-dim'}`}>
              <Wind size={24} className={fanStatus === 'ON' ? 'animate-spin-slow text-emerald' : ''} />
            </div>
            <div>
              <div className="text-base font-bold text-white">{fanStatus === 'ON' ? t('sensors.fanOnDesc', 'Air Circulation Active') : t('sensors.fanOffDesc', 'Standby (Temp Normal)')}</div>
              <span className="text-xs text-muted font-mono">{t('sensors.channelPin', 'Relay 2 • Pin D5')}</span>
            </div>
          </div>
          <p className="text-xs text-dim italic mt-2 pt-2 border-t border-subtle">
            {sensorData.fanReason || 'Continuous fresh airflow circulation mode.'}
          </p>
        </div>

        {/* Collection Motor */}
        <div className={`glass-card p-5 border-card transition-all ${motorStatus === 'HARVESTING' ? 'bg-rose-500/15 border-rose-500/50 shadow-glow' : ''}`}>
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-semibold text-muted uppercase tracking-wider">{t('sensors.harvestMotor', 'Collection Motor')}</span>
            <span className={`badge ${motorStatus === 'HARVESTING' ? 'badge-critical' : 'badge-healthy'}`}>
              <span className={`status-dot ${motorStatus === 'HARVESTING' ? 'critical pulse' : 'healthy'}`} />
              {motorStatus}
            </span>
          </div>
          <div className="flex items-center gap-3.5 mb-2">
            <div className={`w-11 h-11 rounded-xl flex items-center justify-center ${motorStatus === 'HARVESTING' ? 'bg-rose-500/20 text-rose' : 'bg-slate-800 text-dim'}`}>
              <Cog size={24} className={motorStatus === 'HARVESTING' ? 'animate-spin text-rose' : ''} />
            </div>
            <div>
              <div className="text-base font-bold text-white">{motorStatus === 'HARVESTING' ? t('sensors.motorOnDesc', 'Harvesting Sweeper ON') : t('sensors.motorOffDesc', 'Armed / Standby')}</div>
              <span className="text-xs text-muted font-mono">{t('sensors.channelPin', 'Relay 3 • Pin D6')}</span>
            </div>
          </div>
          <p className="text-xs text-dim italic mt-2 pt-2 border-t border-subtle">
            {sensorData.motorReason || 'Awaiting color anomaly or automated harvest trigger.'}
          </p>
        </div>
      </div>

      {/* Cultivation Batch & Environmental Quality Index */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Cultivation Batch Details */}
        <div className="glass-card p-6 border-card">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-base font-bold text-white flex items-center gap-2">
              <Calendar size={18} className="text-emerald" />
              <span>{t('farmOverview.batchProfile', 'Active Cultivation Batch Profile')}</span>
            </h3>
            <Link to="/settings" className="btn btn-secondary btn-sm text-xs">
              <Sliders size={13} className="text-emerald" />
              <span>{t('farmOverview.switchSpecies', 'Switch Species')}</span>
            </Link>
          </div>

          {(() => {
            const currentSpeciesName = settings.mushroomSpecies || 'Oyster Mushroom (Pleurotus ostreatus)';
            const matchedSpecies = Object.values(MUSHROOM_SPECIES).find(s =>
              currentSpeciesName.toLowerCase().includes(s.short.toLowerCase()) ||
              s.name.toLowerCase().includes(currentSpeciesName.toLowerCase())
            ) || MUSHROOM_SPECIES.oyster_pearl;

            return (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div className="p-3 rounded-xl bg-surface-elevated border border-subtle sm:col-span-2 flex items-center gap-3">
                  <span className="text-3xl p-2 bg-emerald-500/10 rounded-xl border border-emerald-500/20">{matchedSpecies.icon}</span>
                  <div>
                    <span className="text-[11px] uppercase font-bold text-dim block">{t('farmOverview.activeCultivar', 'Active Cultivar Variety')}</span>
                    <strong className="text-sm font-bold text-white block mt-0.5">{matchedSpecies.name}</strong>
                    <span className="text-[11px] text-emerald font-mono">
                      {t('common.target', 'Target')}: {settings.tempMin || matchedSpecies.tempMin}–{settings.tempMax || matchedSpecies.tempMax}°C • {settings.humidityMin || matchedSpecies.humidityMin}–{settings.humidityMax || matchedSpecies.humidityMax}% RH
                    </span>
                  </div>
                </div>

                <div className="p-3 rounded-xl bg-surface-elevated border border-subtle">
                  <span className="text-[11px] uppercase font-bold text-dim block">{t('farmOverview.inoculationDate', 'Inoculation Date')}</span>
                  <strong className="text-sm font-mono text-emerald block mt-0.5">{farmMetrics.spawnDate}</strong>
                </div>

                <div className="p-3 rounded-xl bg-surface-elevated border border-subtle">
                  <span className="text-[11px] uppercase font-bold text-dim block">{t('farmOverview.flushDuration', 'Flush Cycle Duration')}</span>
                  <strong className="text-sm font-mono text-cyan block mt-0.5">~{matchedSpecies.fruitingDays || 4} {t('farmOverview.daysPerFlush', 'Days / Flush')}</strong>
                </div>

                <div className="p-3 rounded-xl bg-surface-elevated border border-subtle sm:col-span-2">
                  <span className="text-[11px] uppercase font-bold text-dim block">{t('farmOverview.substrateMedium', 'Substrate Medium Formulation')}</span>
                  <strong className="text-xs text-white block mt-0.5">{matchedSpecies.substrate}</strong>
                </div>

                <div className="p-3 rounded-xl bg-surface-elevated border border-subtle sm:col-span-2">
                  <span className="text-[11px] uppercase font-bold text-dim block">{t('farmOverview.microcontrollerUnit', 'Physical Microcontroller Closed-Loop Controller')}</span>
                  <div className="flex items-center justify-between mt-1">
                    <span className="text-xs font-mono text-white">Arduino Uno ATmega328P (9600 Baud HC-05)</span>
                    <span className="badge badge-healthy btn-sm font-mono">{t('farmOverview.autonomousBadge', 'AUTONOMOUS')}</span>
                  </div>
                </div>
              </div>
            );
          })()}
        </div>

        {/* Environmental Quality Scoring */}
        <div className="glass-card p-6 border-card">
          <h3 className="text-base font-bold text-white mb-4 flex items-center gap-2">
            <TrendingUp size={18} className="text-emerald" />
            <span>{t('farmOverview.stabilityIndex', 'Environmental Stability Index')}</span>
          </h3>

          <div className="flex items-center gap-6 mb-5">
            <div className="relative flex items-center justify-center">
              <div className="w-24 h-24 rounded-full border-4 border-emerald flex flex-col items-center justify-center shadow-glow-emerald bg-emerald-500/10">
                <span className="text-3xl font-extrabold font-heading text-white">96</span>
                <span className="text-[10px] text-emerald uppercase font-bold">/ 100</span>
              </div>
            </div>

            <div>
              <h4 className="font-bold text-emerald text-base">{t('farmOverview.optimalStability', 'Optimal Microclimate Stability')}</h4>
              <p className="text-xs text-muted mt-1 leading-relaxed">
                {t('farmOverview.stabilityDesc', 'Chamber temperature and relative humidity are perfectly aligned with optimal mushroom yield curves.')}
              </p>
            </div>
          </div>

          <div className="space-y-3">
            <div>
              <div className="flex justify-between text-xs font-semibold mb-1">
                <span className="text-muted">{t('farmOverview.thermalStability', 'Thermal Stability Target')} (18–26°C)</span>
                <span className="text-emerald font-mono font-bold">98%</span>
              </div>
              <div className="h-2.5 bg-slate-800 rounded-full overflow-hidden">
                <div className="h-full bg-gradient-to-r from-emerald-500 to-teal-400 rounded-full transition-all duration-500" style={{ width: '98%' }} />
              </div>
            </div>

            <div>
              <div className="flex justify-between text-xs font-semibold mb-1">
                <span className="text-muted">{t('farmOverview.hydrationSaturation', 'Hydration Saturation Target')} (80–95% RH)</span>
                <span className="text-emerald font-mono font-bold">95%</span>
              </div>
              <div className="h-2.5 bg-slate-800 rounded-full overflow-hidden">
                <div className="h-full bg-gradient-to-r from-emerald-500 to-cyan-400 rounded-full transition-all duration-500" style={{ width: '95%' }} />
              </div>
            </div>

            <div>
              <div className="flex justify-between text-xs font-semibold mb-1">
                <span className="text-muted">{t('farmOverview.pigmentUniformity', 'Cap Spectral Pigment Uniformity')}</span>
                <span className="text-emerald font-mono font-bold">96%</span>
              </div>
              <div className="h-2.5 bg-slate-800 rounded-full overflow-hidden">
                <div className="h-full bg-gradient-to-r from-emerald-500 to-amber-400 rounded-full transition-all duration-500" style={{ width: '96%' }} />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default FarmOverview;

