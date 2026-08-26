import React, { useState } from 'react';
import {
  Download,
  X,
  Smartphone,
  Monitor,
  Apple,
  CheckCircle2,
  Sparkles,
  Zap,
  WifiOff,
  ShieldCheck,
  Share,
  PlusSquare,
  ArrowRight
} from 'lucide-react';
import { usePwa } from '../context/PwaContext';
import { useLanguage } from '../context/LanguageContext';

const InstallModal = () => {
  const { showInstallModal, setShowInstallModal, installApp, isInstalled, deferredPrompt } = usePwa();
  const { t } = useLanguage();
  const [activeTab, setActiveTab] = useState('chrome');

  if (!showInstallModal) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-fade-in">
      <div className="glass-card max-w-lg w-full p-6 border-emerald/40 shadow-2xl relative animate-scale-up max-h-[90vh] overflow-y-auto">
        {/* Close Button */}
        <button
          onClick={() => setShowInstallModal(false)}
          className="absolute top-4 right-4 text-muted hover:text-white p-1.5 rounded-lg hover:bg-white/10 transition-colors"
          aria-label="Close modal"
        >
          <X size={20} />
        </button>

        {/* Modal Header */}
        <div className="flex items-center gap-3.5 mb-4">
          <div className="w-12 h-12 rounded-2xl bg-emerald-500/20 border border-emerald-500/40 flex items-center justify-center text-emerald shadow-glow-emerald">
            <Download size={26} />
          </div>
          <div>
            <h2 className="text-xl font-extrabold font-heading text-white">
              {t('pwa.downloadApp', 'Download MushroomGuard (PWA)')}
            </h2>
            <p className="text-xs text-muted">
              {t('pwa.installSub', 'Install as a native desktop or mobile app for offline access & faster speed.')}
            </p>
          </div>
        </div>

        {/* Direct Install CTA Button if native prompt available */}
        {deferredPrompt && !isInstalled && (
          <div className="p-4 mb-5 rounded-xl bg-emerald-500/15 border border-emerald-500/40 text-center">
            <p className="text-xs text-emerald mb-3 font-semibold">
              {t('pwa.oneClickReady', 'Your browser supports 1-click automatic installation:')}
            </p>
            <button
              onClick={installApp}
              className="btn btn-primary w-full py-3 text-sm font-bold shadow-glow-emerald flex items-center justify-center gap-2"
            >
              <Download size={18} />
              <span>{t('pwa.installNowBtn', 'Install MushroomGuard App Now')}</span>
            </button>
          </div>
        )}

        {/* Benefits Grid */}
        <div className="grid grid-cols-2 gap-2.5 mb-5 text-xs">
          <div className="p-2.5 rounded-xl bg-surface-elevated border border-subtle flex items-center gap-2">
            <WifiOff size={16} className="text-emerald shrink-0" />
            <span className="text-white font-medium">{t('pwa.offlineReady', 'Works Offline')}</span>
          </div>
          <div className="p-2.5 rounded-xl bg-surface-elevated border border-subtle flex items-center gap-2">
            <Zap size={16} className="text-amber-400 shrink-0" />
            <span className="text-white font-medium">{t('pwa.fastLaunch', 'Instant Launch')}</span>
          </div>
          <div className="p-2.5 rounded-xl bg-surface-elevated border border-subtle flex items-center gap-2">
            <Monitor size={16} className="text-cyan shrink-0" />
            <span className="text-white font-medium">{t('pwa.standaloneWindow', 'Standalone Window')}</span>
          </div>
          <div className="p-2.5 rounded-xl bg-surface-elevated border border-subtle flex items-center gap-2">
            <ShieldCheck size={16} className="text-purple-400 shrink-0" />
            <span className="text-white font-medium">{t('pwa.lowStorage', 'Ultra-Lightweight (<2MB)')}</span>
          </div>
        </div>

        {/* Platform Step-by-Step Tabs */}
        <div className="mb-4">
          <span className="text-xs uppercase font-bold text-dim tracking-wider block mb-2">
            {t('pwa.selectPlatform', 'Select Platform Instructions:')}
          </span>
          <div className="flex gap-2 p-1 bg-surface-elevated rounded-xl border border-subtle">
            <button
              className={`flex-1 py-1.5 px-2 rounded-lg text-xs font-semibold flex items-center justify-center gap-1.5 transition-all ${
                activeTab === 'chrome' ? 'bg-emerald text-black font-bold' : 'text-muted hover:text-white'
              }`}
              onClick={() => setActiveTab('chrome')}
            >
              <Monitor size={14} />
              <span>Desktop / Chrome</span>
            </button>
            <button
              className={`flex-1 py-1.5 px-2 rounded-lg text-xs font-semibold flex items-center justify-center gap-1.5 transition-all ${
                activeTab === 'android' ? 'bg-emerald text-black font-bold' : 'text-muted hover:text-white'
              }`}
              onClick={() => setActiveTab('android')}
            >
              <Smartphone size={14} />
              <span>Android</span>
            </button>
            <button
              className={`flex-1 py-1.5 px-2 rounded-lg text-xs font-semibold flex items-center justify-center gap-1.5 transition-all ${
                activeTab === 'ios' ? 'bg-emerald text-black font-bold' : 'text-muted hover:text-white'
              }`}
              onClick={() => setActiveTab('ios')}
            >
              <Apple size={14} />
              <span>iOS / Safari</span>
            </button>
          </div>
        </div>

        {/* Tab Contents */}
        <div className="p-4 rounded-xl bg-surface-elevated border border-subtle text-xs text-muted leading-relaxed space-y-2.5">
          {activeTab === 'chrome' && (
            <div>
              <p className="font-bold text-white mb-1.5">💻 Chrome, Edge, Brave on Windows / Mac / Linux:</p>
              <ol className="list-decimal list-inside space-y-1.5 text-slate-300">
                <li>Look for the <strong>Install App icon (⊕ or 💻)</strong> on the right side of your browser URL address bar.</li>
                <li>Click <strong>Install</strong> when prompted.</li>
                <li>MushroomGuard will open in its own dedicated, distraction-free app window with a Desktop icon!</li>
              </ol>
            </div>
          )}

          {activeTab === 'android' && (
            <div>
              <p className="font-bold text-white mb-1.5">📱 Android (Chrome / Edge / Samsung Internet):</p>
              <ol className="list-decimal list-inside space-y-1.5 text-slate-300">
                <li>Tap the <strong>three dots menu (⋮)</strong> in the top right corner of Chrome.</li>
                <li>Tap <strong>"Install App"</strong> or <strong>"Add to Home Screen"</strong>.</li>
                <li>Tap <strong>Install</strong> to confirm. The app icon will appear on your home screen!</li>
              </ol>
            </div>
          )}

          {activeTab === 'ios' && (
            <div>
              <p className="font-bold text-white mb-1.5">🍏 iPhone & iPad (Safari):</p>
              <ol className="list-decimal list-inside space-y-1.5 text-slate-300">
                <li>Open this site in <strong>Safari</strong>.</li>
                <li>Tap the <strong>Share button</strong> (the square icon with an upward arrow <Share size={12} className="inline text-cyan" /> at the bottom).</li>
                <li>Scroll down and tap <strong>"Add to Home Screen"</strong> (<PlusSquare size={12} className="inline text-emerald" />).</li>
                <li>Tap <strong>Add</strong> in the top-right corner.</li>
              </ol>
            </div>
          )}
        </div>

        {/* Modal Footer */}
        <div className="mt-5 pt-4 border-t border-subtle flex items-center justify-between">
          <span className="text-[11px] text-dim font-mono">
            PWA Version: 1.0.0 (Service Worker Active)
          </span>
          <button
            onClick={() => setShowInstallModal(false)}
            className="btn btn-secondary btn-sm"
          >
            {t('common.close', 'Got it / Close')}
          </button>
        </div>
      </div>
    </div>
  );
};

export default InstallModal;
