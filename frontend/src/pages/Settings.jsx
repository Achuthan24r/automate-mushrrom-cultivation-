import React, { useState, useMemo } from 'react';
import { useTelemetry } from '../context/TelemetryContext';
import { useLanguage } from '../context/LanguageContext';
import { usePwa } from '../context/PwaContext';
import { updateSettings } from '../services/api';
import { MUSHROOM_SPECIES, MUSHROOM_SPECIES_CATEGORIES } from '../data/mushroomSpecies';
import {
  Settings as SettingsIcon,
  Save,
  Cpu,
  Sliders,
  Thermometer,
  Bell,
  CheckCircle2,
  Info,
  Check,
  Palette,
  Search,
  Clock,
  FlaskConical,
  Languages,
  Download,
  Smartphone,
  Wifi,
  WifiOff
} from 'lucide-react';

const Settings = () => {
  const { settings, setSettings } = useTelemetry();
  const { t, language, setLanguage, languages } = useLanguage();
  const { installApp, isInstalled, setShowInstallModal, isOffline } = usePwa();
  const [formData, setFormData] = useState({ ...settings });
  const [savedSuccess, setSavedSuccess] = useState(false);
  const [saving, setSaving] = useState(false);
  const [selectedPresetKey, setSelectedPresetKey] = useState('oyster_pearl');
  const [speciesCategory, setSpeciesCategory] = useState('ALL');
  const [searchQuery, setSearchQuery] = useState('');

  const filteredSpecies = useMemo(() => {
    return Object.values(MUSHROOM_SPECIES).filter(item => {
      const matchesCategory = speciesCategory === 'ALL' || item.category === speciesCategory;
      const matchesSearch = !searchQuery ||
        item.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.short.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.description.toLowerCase().includes(searchQuery.toLowerCase());
      return matchesCategory && matchesSearch;
    });
  }, [speciesCategory, searchQuery]);

  const applyPreset = (item) => {
    setSelectedPresetKey(item.id);
    setFormData(prev => ({
      ...prev,
      mushroomSpecies: item.name,
      tempMin: item.tempMin,
      tempMax: item.tempMax,
      humidityMin: item.humidityMin,
      humidityMax: item.humidityMax,
      targetRed: item.targetRed,
      targetGreen: item.targetGreen,
      targetBlue: item.targetBlue
    }));
  };

  const activeSpeciesDetails = MUSHROOM_SPECIES[selectedPresetKey] || Object.values(MUSHROOM_SPECIES)[0];

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setSavedSuccess(false);

    try {
      const res = await updateSettings(formData);
      if (res?.data) {
        setSettings(res.data);
      }
      setSavedSuccess(true);
      setTimeout(() => setSavedSuccess(false), 3500);
    } catch (err) {
      console.error('Failed to save settings:', err);
    } finally {
      setSaving(false);
    }
  };

  const currentRgbString = `rgb(${formData.targetRed ?? 180}, ${formData.targetGreen ?? 175}, ${formData.targetBlue ?? 170})`;

  return (
    <div className="page-wrapper animate-fade-in">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
        <div>
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-emerald-500/20 border border-emerald-500/40 flex items-center justify-center text-emerald">
              <SettingsIcon size={20} />
            </div>
            <div>
              <h1 className="text-2xl md:text-3xl font-extrabold font-heading text-white">{t('settings.title', 'System Settings & Calibration')}</h1>
              <p className="text-muted text-sm mt-0.5">
                {t('settings.subtitle', 'Customize threshold bounds, TCS3200 spectral baselines, cultivation species profiles, and language localization.')}
              </p>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleSubmit}
            className="btn btn-primary btn-sm"
            disabled={saving}
          >
            <Save size={15} />
            <span>{saving ? t('settings.saving', 'Saving...') : t('settings.saveConfig', 'Save Configuration')}</span>
          </button>
        </div>
      </div>

      {savedSuccess && (
        <div className="glass-card mb-6 p-4 border-emerald flex items-center gap-2.5 text-emerald shadow-glow-emerald animate-fade-in">
          <CheckCircle2 size={20} />
          <span className="text-sm font-bold">{t('settings.saveSuccess', 'Cultivation parameters and sensor calibration successfully updated!')}</span>
        </div>
      )}

      {/* Indian Languages Selection Section */}
      <div className="glass-card mb-6 p-6 border-card">
        <div className="flex items-center justify-between mb-2">
          <h3 className="text-base font-bold text-white flex items-center gap-2">
            <Languages size={18} className="text-emerald" />
            <span>{t('settings.appLanguage', 'Application Language / भाषा निवडा / மொழியை தேர்வு செய்யவும்')}</span>
          </h3>
          <span className="badge badge-healthy btn-sm font-mono font-bold">11 Indian Languages</span>
        </div>
        <p className="text-xs text-muted mb-4">
          {t('settings.chooseLanguage', 'Choose your preferred native language for real-time sensor dashboards, hardware status, and historical logs:')}
        </p>

        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3">
          {languages.map((l) => {
            const isCurrent = language === l.code;
            return (
              <button
                key={l.code}
                type="button"
                className={`p-3.5 rounded-xl border flex flex-col items-start gap-1 text-left transition-all ${
                  isCurrent
                    ? 'bg-emerald-500/20 border-emerald shadow-glow-emerald'
                    : 'bg-surface-elevated/70 border-subtle hover:border-emerald/40 hover:bg-surface-elevated'
                }`}
                onClick={() => setLanguage(l.code)}
              >
                <div className="flex items-center justify-between w-full">
                  <span className="text-xl">{l.flag}</span>
                  {isCurrent && (
                    <span className="w-5 h-5 rounded-full bg-emerald text-black flex items-center justify-center text-xs font-bold">
                      ✓
                    </span>
                  )}
                </div>
                <strong className="text-sm font-bold text-white block mt-1">{l.nativeName}</strong>
                <span className="text-xs text-muted block">{l.name}</span>
                <span className="text-[10px] text-emerald font-mono bg-emerald-500/10 px-1.5 py-0.5 rounded border border-emerald-500/20 mt-1">
                  {l.region}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* PWA Progressive Web App / Download Section */}
      <div className="glass-card mb-6 p-6 border-card">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h3 className="text-base font-bold text-white flex items-center gap-2">
              <Download size={18} className="text-emerald" />
              <span>Progressive Web App (PWA) & Offline Installation</span>
            </h3>
            <p className="text-xs text-muted mt-1">
              Download and install MushroomGuard onto your Windows, Mac, Android, or iOS home screen as a standalone application.
            </p>
          </div>

          <button
            type="button"
            onClick={() => setShowInstallModal(true)}
            className="btn btn-primary btn-sm flex items-center gap-2 shrink-0"
          >
            <Download size={15} />
            <span>{isInstalled ? 'Installed App Guide' : 'Download / Install App'}</span>
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5 mt-4 text-xs">
          <div className="p-3 rounded-xl bg-surface-elevated border border-subtle flex items-center justify-between">
            <span className="text-muted">Installation Status</span>
            <span className={`badge ${isInstalled ? 'badge-healthy' : 'badge-warning'} btn-sm`}>
              {isInstalled ? 'STANDALONE APP' : 'BROWSER WEB APP'}
            </span>
          </div>

          <div className="p-3 rounded-xl bg-surface-elevated border border-subtle flex items-center justify-between">
            <span className="text-muted">Network & Cache</span>
            <span className="badge badge-healthy btn-sm flex items-center gap-1">
              {isOffline ? <WifiOff size={12} /> : <Wifi size={12} />}
              {isOffline ? 'OFFLINE READY' : 'SERVICE WORKER ACTIVE'}
            </span>
          </div>

          <div className="p-3 rounded-xl bg-surface-elevated border border-subtle flex items-center justify-between">
            <span className="text-muted">Web Bluetooth / Serial</span>
            <span className="badge badge-healthy btn-sm">SUPPORTED</span>
          </div>
        </div>
      </div>

      {/* Architecture Separation Notice */}
      <div className="glass-card mb-6 p-5 border-amber-500/30 bg-amber-500/5">
        <div className="flex items-start gap-3">
          <Info size={20} className="text-amber shrink-0 mt-0.5" />
          <div className="text-xs text-muted leading-relaxed">
            <strong className="text-amber block text-sm font-bold mb-0.5">{t('settings.separationNotice', 'Physical Separation Notice:')}</strong>
            {t('settings.separationNoticeBody', 'These form controls calibrate the MushroomGuard Real-Time Monitoring & Telemetry Engine. The Arduino microcontroller executes the physical closed-loop relay automation independently based on its flashed code.')}
          </div>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* 1. Interactive Species Preset Catalog */}
        <div className="glass-card p-6 border-card">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 mb-4">
            <div>
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                <Sliders size={18} className="text-emerald" />
                <span>{t('settings.speciesCatalog', 'Cultivation Mushroom Species Catalog')} ({Object.keys(MUSHROOM_SPECIES).length} Varieties)</span>
              </h3>
              <p className="text-xs text-muted mt-0.5">
                {t('settings.speciesCatalogDesc', 'Select any species to auto-configure optimal temperature setpoints, humidity thresholds, and TCS3200 spectral cap calibration.')}
              </p>
            </div>

            {/* Search Input */}
            <div className="relative w-full lg:w-64">
              <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-dim" />
              <input
                type="text"
                className="input-field text-xs pl-8 py-1.5"
                placeholder={t('settings.searchSpecies', 'Search species / genus...')}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-dim hover:text-white text-xs"
                >
                  ✕
                </button>
              )}
            </div>
          </div>

          {/* Category Filter Tabs */}
          <div className="flex flex-wrap gap-2 mb-4 pb-3 border-b border-subtle">
            {MUSHROOM_SPECIES_CATEGORIES.map(cat => (
              <button
                key={cat.id}
                type="button"
                className={`btn btn-sm ${speciesCategory === cat.id ? 'btn-primary' : 'btn-secondary'} text-xs`}
                onClick={() => setSpeciesCategory(cat.id)}
              >
                {cat.label}
              </button>
            ))}
          </div>

          {/* Species Cards Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3 max-h-[360px] overflow-y-auto pr-1">
            {filteredSpecies.length === 0 ? (
              <div className="col-span-full py-8 text-center text-muted text-xs">
                No mushroom species found matching "{searchQuery}".
              </div>
            ) : (
              filteredSpecies.map((item) => {
                const isSelected = selectedPresetKey === item.id;
                const rgbPreview = `rgb(${item.targetRed}, ${item.targetGreen}, ${item.targetBlue})`;
                return (
                  <div
                    key={item.id}
                    className={`species-preset-card p-3.5 rounded-xl border cursor-pointer transition-all ${
                      isSelected
                        ? 'bg-emerald-500/15 border-emerald shadow-glow-emerald'
                        : 'bg-surface-elevated/70 border-subtle hover:border-emerald/40'
                    }`}
                    onClick={() => applyPreset(item)}
                  >
                    <div className="flex items-center justify-between mb-1.5">
                      <span className="text-2xl">{item.icon}</span>
                      <div className="flex items-center gap-1.5">
                        <div
                          className="w-3.5 h-3.5 rounded-full border border-white/20"
                          style={{ backgroundColor: rgbPreview }}
                          title={`Spectral RGB: ${item.targetRed}, ${item.targetGreen}, ${item.targetBlue}`}
                        />
                        {isSelected && (
                          <span className="badge badge-healthy btn-sm font-bold text-[10px] py-0.5 px-1.5 flex items-center gap-1">
                            <Check size={10} /> Active
                          </span>
                        )}
                      </div>
                    </div>
                    <strong className="text-xs font-bold text-white block truncate mb-0.5">{item.short}</strong>
                    <span className="text-[10px] text-muted italic block truncate mb-1.5">{item.name}</span>
                    <div className="flex items-center justify-between text-[10px] font-mono text-emerald bg-black/30 px-2 py-1 rounded">
                      <span>{item.tempMin}–{item.tempMax}°C</span>
                      <span>{item.humidityMin}–{item.humidityMax}% RH</span>
                    </div>
                  </div>
                );
              })
            )}
          </div>

          {/* Active Species Detail Card */}
          {activeSpeciesDetails && (
            <div className="mt-4 p-4 rounded-xl bg-surface-elevated border border-emerald-500/30 flex flex-col md:flex-row items-start md:items-center justify-between gap-4 animate-fade-in">
              <div className="flex items-start gap-3">
                <div className="text-3xl p-2 bg-emerald-500/10 rounded-xl border border-emerald-500/20">
                  {activeSpeciesDetails.icon}
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h4 className="text-sm font-bold text-white">{activeSpeciesDetails.name}</h4>
                    <span className="badge badge-healthy text-[10px]">{t('settings.presetApplied', 'PRESET APPLIED')}</span>
                  </div>
                  <p className="text-xs text-muted mt-0.5 max-w-2xl">{activeSpeciesDetails.description}</p>
                  <div className="flex flex-wrap items-center gap-4 mt-2 text-[11px] text-dim">
                    <span className="flex items-center gap-1">
                      <FlaskConical size={12} className="text-emerald" />
                      <strong>{t('farmOverview.substrateMedium', 'Substrate')}:</strong> {activeSpeciesDetails.substrate}
                    </span>
                    <span className="flex items-center gap-1">
                      <Clock size={12} className="text-cyan" />
                      <strong>{t('farmOverview.flushDuration', 'Flush Cycle')}:</strong> ~{activeSpeciesDetails.fruitingDays} {t('farmOverview.daysPerFlush', 'days')}
                    </span>
                  </div>
                </div>
              </div>

              <div className="flex md:flex-col items-center md:items-end gap-2 shrink-0 self-stretch justify-between md:justify-center border-t md:border-t-0 md:border-l border-subtle pt-2 md:pt-0 md:pl-4">
                <div className="text-right">
                  <span className="text-[10px] uppercase tracking-wider text-muted block font-semibold">{t('sensors.idealRange', 'Ideal Setpoints')}</span>
                  <span className="text-xs font-mono font-bold text-white">
                    {activeSpeciesDetails.tempIdeal}°C • {activeSpeciesDetails.humidityIdeal}% RH
                  </span>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* 2. Farm & Hardware Identity Form */}
        <div className="glass-card p-6 border-card">
          <h3 className="text-base font-bold text-white mb-4 flex items-center gap-2">
            <Cpu size={18} className="text-emerald" />
            <span>{t('settings.farmProfile', 'Farm & Unit Profile Information')}</span>
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="form-group">
              <label className="form-label">{t('settings.farmUnitName', 'Farm / Cultivation Unit Name')}</label>
              <input
                type="text"
                className="input-field"
                value={formData.farmName || ''}
                onChange={(e) => setFormData({ ...formData, farmName: e.target.value })}
                placeholder="e.g. BioSpore Smart Cultivation Unit #1"
              />
            </div>

            <div className="form-group">
              <label className="form-label">{t('settings.activeSpecies', 'Active Mushroom Species')}</label>
              <input
                type="text"
                className="input-field"
                value={formData.mushroomSpecies || ''}
                onChange={(e) => setFormData({ ...formData, mushroomSpecies: e.target.value })}
                placeholder="e.g. Oyster Mushroom (Pleurotus ostreatus)"
              />
            </div>
          </div>
        </div>

        {/* 3. Temperature & Humidity Thresholds Form */}
        <div className="glass-card p-6 border-card">
          <h3 className="text-base font-bold text-white mb-4 flex items-center gap-2">
            <Thermometer size={18} className="text-amber" />
            <span>{t('settings.envThresholds', 'Environmental Telemetry Threshold Bounds')}</span>
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
            <div className="form-group">
              <label className="form-label">{t('settings.tempMin', 'Temp Target Min (°C)')}</label>
              <input
                type="number"
                step="0.5"
                className="input-field font-mono"
                value={formData.tempMin ?? 18}
                onChange={(e) => setFormData({ ...formData, tempMin: parseFloat(e.target.value) })}
              />
            </div>

            <div className="form-group">
              <label className="form-label">{t('settings.tempMax', 'Temp Target Max (°C)')}</label>
              <input
                type="number"
                step="0.5"
                className="input-field font-mono"
                value={formData.tempMax ?? 26}
                onChange={(e) => setFormData({ ...formData, tempMax: parseFloat(e.target.value) })}
              />
            </div>

            <div className="form-group">
              <label className="form-label">{t('settings.humMin', 'Humidity Min Target (%)')}</label>
              <input
                type="number"
                step="1"
                className="input-field font-mono"
                value={formData.humidityMin ?? 80}
                onChange={(e) => setFormData({ ...formData, humidityMin: parseFloat(e.target.value) })}
              />
            </div>

            <div className="form-group">
              <label className="form-label">{t('settings.humMax', 'Humidity Max Target (%)')}</label>
              <input
                type="number"
                step="1"
                className="input-field font-mono"
                value={formData.humidityMax ?? 95}
                onChange={(e) => setFormData({ ...formData, humidityMax: parseFloat(e.target.value) })}
              />
            </div>
          </div>
        </div>

        {/* 4. TCS3200 Color Sensor Baseline Calibration Form with Visual Swatch */}
        <div className="glass-card p-6 border-card">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
            <h3 className="text-base font-bold text-white flex items-center gap-2">
              <Palette size={18} className="text-cyan" />
              <span>{t('settings.spectralBaseline', 'TCS3200 Spectral Color Sensor Baseline Calibration')}</span>
            </h3>
            <div className="flex items-center gap-2">
              <span className="text-xs text-muted">{t('settings.baselineSwatch', 'Baseline Color Swatch:')}</span>
              <div
                className="w-7 h-7 rounded-lg border border-white/20 shadow-md"
                style={{ backgroundColor: currentRgbString }}
              />
              <span className="text-xs font-mono text-white font-bold">{currentRgbString}</span>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="form-group">
              <label className="form-label text-rose">{t('settings.baselineRed', 'Baseline RED Channel (0–255)')}</label>
              <input
                type="number"
                min="0"
                max="255"
                className="input-field font-mono"
                value={formData.targetRed ?? 180}
                onChange={(e) => setFormData({ ...formData, targetRed: parseInt(e.target.value, 10) })}
              />
            </div>

            <div className="form-group">
              <label className="form-label text-emerald">{t('settings.baselineGreen', 'Baseline GREEN Channel (0–255)')}</label>
              <input
                type="number"
                min="0"
                max="255"
                className="input-field font-mono"
                value={formData.targetGreen ?? 175}
                onChange={(e) => setFormData({ ...formData, targetGreen: parseInt(e.target.value, 10) })}
              />
            </div>

            <div className="form-group">
              <label className="form-label text-cyan">{t('settings.baselineBlue', 'Baseline BLUE Channel (0–255)')}</label>
              <input
                type="number"
                min="0"
                max="255"
                className="input-field font-mono"
                value={formData.targetBlue ?? 170}
                onChange={(e) => setFormData({ ...formData, targetBlue: parseInt(e.target.value, 10) })}
              />
            </div>
          </div>
        </div>

        {/* 5. Watchdog & Alert Preferences */}
        <div className="glass-card p-6 border-card">
          <h3 className="text-base font-bold text-white mb-4 flex items-center gap-2">
            <Bell size={18} className="text-emerald" />
            <span>{t('settings.reliabilityAlerts', 'Reliability & Alarm Preferences')}</span>
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-center">
            <div className="form-group mb-0">
              <label className="form-label">{t('settings.watchdogTimeout', 'Stale Telemetry Watchdog Timeout (Seconds)')}</label>
              <input
                type="number"
                min="3"
                max="60"
                className="input-field font-mono"
                value={formData.staleTimeoutSec ?? 8}
                onChange={(e) => setFormData({ ...formData, staleTimeoutSec: parseInt(e.target.value, 10) })}
              />
              <span className="text-[11px] text-dim block mt-1">
                {t('settings.watchdogDesc', 'Marks telemetry as DATA OFFLINE if no packet arrives in this time.')}
              </span>
            </div>

            <div className="glass-card p-4 flex items-center justify-between border-subtle">
              <div>
                <span className="font-bold text-sm text-white block">{t('settings.acousticAlarm', 'Acoustic Alarm Tone')}</span>
                <span className="text-xs text-muted">{t('settings.acousticAlarmDesc', 'Play soothing chime on warning/critical telemetry')}</span>
              </div>
              <input
                type="checkbox"
                checked={formData.audioAlertsEnabled ?? true}
                onChange={(e) => setFormData({ ...formData, audioAlertsEnabled: e.target.checked })}
                className="w-5 h-5 accent-emerald cursor-pointer"
              />
            </div>
          </div>
        </div>

        {/* Save Changes Button */}
        <div className="flex justify-end pt-2">
          <button type="submit" className="btn btn-primary btn-lg" disabled={saving}>
            <Save size={18} />
            <span>{saving ? t('settings.saving', 'Saving Changes...') : t('settings.saveConfig', 'Save Configuration Form')}</span>
          </button>
        </div>
      </form>
    </div>
  );
};

export default Settings;


