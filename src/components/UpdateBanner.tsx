import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Capacitor, type PluginListenerHandle } from '@capacitor/core';
import {
  AlertTriangle,
  Check,
  Copy,
  Download,
  ExternalLink,
  RefreshCw,
  ShieldAlert,
  Sparkles,
  X,
} from 'lucide-react';
import { DOWNLOAD_CONFIG, latestApkUrl } from '../config/downloads';
import { isNewer, noteLines } from '../engine/releaseInfo';
import { appStorage } from '../engine/appStorage';
import { getInstalledVersion } from '../native/androidLifecycle';
import {
  ApkUpdater,
  clampDownloadPercent,
  formatDownloadBytes,
  isApkUpdaterAvailable,
  sanitizeApkFileName,
} from '../native/apkUpdater';
import { fetchLatestRelease } from './useLatestRelease';

const DISMISS_KEY = 'zm27_update_dismissed';
const LAST_CHECK_KEY = 'zm27_update_last_checked_at';
const CHECK_INTERVAL_MS = 24 * 60 * 60 * 1000; // 24 saat

export interface AvailableUpdate {
  version: string;
  installedVersion: string | null;
  notes: string;
  url: string;
}

type UpdateFlowState =
  | 'idle'
  | 'downloading'
  | 'installing'
  | 'permission_required'
  | 'web_updating'
  | 'error';

/** Yalnızca güvenilir GitHub HTTPS indirme bağlantılarına izin verir. */
export function resolveSafeApkDownloadUrl(candidate?: string | null): string {
  const fallback = latestApkUrl(DOWNLOAD_CONFIG.githubRepo, DOWNLOAD_CONFIG.apkName);
  if (!candidate) return fallback;
  try {
    const parsed = new URL(candidate);
    if (parsed.protocol === 'https:' && parsed.hostname === 'github.com') {
      return candidate;
    }
  } catch {
    /* geçersiz URL: varsayılan sabit GitHub release linkine düş */
  }
  return fallback;
}

/**
 * Yeni sürüm bilgisini uygulama içi güncelleme akışıyla şık Türkçe/İngilizce modal olarak gösterir.
 * - Android APK içinde: dış tarayıcıya atmadan indirir, %0→%100 ilerleme ve iptal butonu gösterir, bitince kurulumu tetikler.
 * - Web/PWA ortamında: aktif Service Worker'ı günceller ve "Yeni sürüm yükleniyor..." durumuyla sayfayı yeniler.
 */
export const UpdateModal: React.FC<{
  update: AvailableUpdate | null;
  language: 'tr' | 'en' | string;
  onLater: () => void;
}> = ({ update, language, onLater }) => {
  const tr = language === 'tr';
  const [flowState, setFlowState] = useState<UpdateFlowState>('idle');
  const [percent, setPercent] = useState<number>(0);
  const [receivedBytes, setReceivedBytes] = useState<number>(0);
  const [totalBytes, setTotalBytes] = useState<number>(0);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [copiedUrl, setCopiedUrl] = useState<boolean>(false);
  const progressListenerRef = useRef<PluginListenerHandle | null>(null);
  const mountedRef = useRef<boolean>(true);
  const reloadTimerRef = useRef<number | null>(null);

  const cleanupProgressListener = useCallback(() => {
    const listener = progressListenerRef.current;
    progressListenerRef.current = null;
    if (listener) {
      void listener.remove().catch(() => {});
    }
  }, []);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      cleanupProgressListener();
      if (reloadTimerRef.current !== null) {
        clearTimeout(reloadTimerRef.current);
        reloadTimerRef.current = null;
      }
    };
  }, [cleanupProgressListener]);

  useEffect(() => {
    if (!update) {
      setFlowState('idle');
      setPercent(0);
      setReceivedBytes(0);
      setTotalBytes(0);
      setStatusMessage(null);
      setCopiedUrl(false);
      cleanupProgressListener();
      return;
    }
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && flowState !== 'downloading' && flowState !== 'web_updating') {
        onLater();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [update, flowState, onLater, cleanupProgressListener]);

  if (!update) return null;
  const lines = noteLines(update.notes, 5);
  const safeUrl = resolveSafeApkDownloadUrl(update.url);
  const isNative = Capacitor.isNativePlatform();

  const handleCopyFallbackUrl = async () => {
    try {
      if (!navigator.clipboard?.writeText) throw new Error('clipboard_unavailable');
      await navigator.clipboard.writeText(safeUrl);
      setCopiedUrl(true);
      setTimeout(() => {
        if (mountedRef.current) setCopiedUrl(false);
      }, 2200);
      setStatusMessage(
        tr ? 'İndirme bağlantısı panoya kopyalandı.' : 'Download link copied to clipboard.'
      );
    } catch {
      setStatusMessage(
        tr
          ? 'Bağlantı otomatik kopyalanamadı. Tarayıcıda Aç seçeneğini kullanabilirsiniz.'
          : 'Could not copy automatically. Use Open in Browser instead.'
      );
    }
  };

  const handleCancelDownload = async () => {
    try {
      await ApkUpdater.cancelDownload();
    } catch {
      /* eklenti iptal sırasında kapanmış olabilir */
    }
    cleanupProgressListener();
    if (!mountedRef.current) return;
    setFlowState('idle');
    setPercent(0);
    setReceivedBytes(0);
    setTotalBytes(0);
    setStatusMessage(tr ? 'İndirme iptal edildi.' : 'Download cancelled.');
  };

  const handleOpenPermissionSettings = async () => {
    try {
      await ApkUpdater.openInstallPermissionSettings();
      setStatusMessage(
        tr
          ? 'Ayarlardan "Bu kaynaktan izin ver" seçeneğini açıp geri dönün ve "Tekrar Dene" butonuna basın.'
          : 'Enable "Allow from this source", return here, and tap Retry.'
      );
    } catch {
      setFlowState('error');
      setStatusMessage(
        tr
          ? 'İzin ayarları açılamadı. Bağlantıyı kopyalayıp tarayıcıda açabilirsiniz.'
          : 'Could not open install settings. Use the fallback options below.'
      );
    }
  };

  const startWebUpdate = async () => {
    if (typeof navigator !== 'undefined' && navigator.onLine === false) {
      setFlowState('error');
      setStatusMessage(
        tr
          ? 'İnternet bağlantısı yok. Bağlantıyı kontrol edip tekrar deneyin.'
          : 'No internet connection. Check your connection and try again.'
      );
      return;
    }
    setFlowState('web_updating');
    setPercent(15);
    setStatusMessage(tr ? 'Yeni sürüm yükleniyor...' : 'Loading new version...');

    let reloaded = false;
    const triggerReload = () => {
      if (reloaded || !mountedRef.current) return;
      reloaded = true;
      setPercent(100);
      window.location.reload();
    };

    try {
      if (typeof navigator !== 'undefined' && 'serviceWorker' in navigator) {
        const reg = await navigator.serviceWorker.getRegistration();
        if (reg) {
          const onControllerChange = () => triggerReload();
          navigator.serviceWorker.addEventListener('controllerchange', onControllerChange, {
            once: true,
          });
          setPercent(45);
          await reg.update();
          if (!mountedRef.current) return;
          setPercent(75);

          const candidate = reg.waiting ?? reg.installing;
          if (candidate) {
            if (candidate.state === 'installed' || reg.waiting) {
              (reg.waiting ?? candidate).postMessage({ type: 'SKIP_WAITING' });
            } else {
              candidate.addEventListener('statechange', () => {
                if (candidate.state === 'installed') {
                  candidate.postMessage({ type: 'SKIP_WAITING' });
                }
              });
            }
          }

          reloadTimerRef.current = window.setTimeout(triggerReload, 2500);
          return;
        }
      }

      setPercent(85);
      reloadTimerRef.current = window.setTimeout(triggerReload, 700);
    } catch {
      if (!mountedRef.current) return;
      setFlowState('error');
      setPercent(0);
      setStatusMessage(
        tr
          ? 'Yeni web sürümü otomatik yüklenemedi. Sayfayı yenileyin veya güvenli bağlantıyı kullanın.'
          : 'Could not update automatically. Refresh the page or use the safe link below.'
      );
    }
  };

  const startNativeUpdate = async () => {
    if (typeof navigator !== 'undefined' && navigator.onLine === false) {
      setFlowState('error');
      setStatusMessage(
        tr
          ? 'İnternet bağlantısı yok. Güncellemeyi indirmek için bağlantıyı kontrol edin.'
          : 'No internet connection. Check your connection to download the update.'
      );
      return;
    }
    if (!isApkUpdaterAvailable()) {
      setFlowState('error');
      setStatusMessage(
        tr
          ? 'Bu yüklü APK sürümü uygulama içi kurulumu desteklemiyor. Güncellemeyi güvenli bağlantıdan indirip kurduktan sonra sonraki sürümler doğrudan uygulama içinden yüklenir.'
          : 'This installed APK build does not include the in-app updater yet. Use the safe link below to upgrade once.'
      );
      return;
    }

    setStatusMessage(null);
    try {
      const perm = await ApkUpdater.canInstallPackages();
      if (!mountedRef.current) return;
      if (!perm.granted) {
        setFlowState('permission_required');
        setStatusMessage(
          tr
            ? 'Güncellemeyi uygulama içinde kurabilmek için "Bilinmeyen uygulamaları yükle" iznini açmanız gerekiyor.'
            : 'Enable "Install unknown apps" permission to install updates inside the app.'
        );
        return;
      }

      setFlowState('downloading');
      setPercent(0);
      setReceivedBytes(0);
      setTotalBytes(0);

      cleanupProgressListener();
      progressListenerRef.current = await ApkUpdater.addListener('downloadProgress', (evt) => {
        if (!mountedRef.current) return;
        setReceivedBytes(evt.receivedBytes);
        setTotalBytes(evt.totalBytes);
        setPercent(
          evt.totalBytes > 0
            ? clampDownloadPercent(evt.receivedBytes, evt.totalBytes)
            : Math.max(0, Math.min(100, Math.round(evt.percent)))
        );
      });

      const fileName = sanitizeApkFileName(update.version);
      const res = await ApkUpdater.downloadAndInstall({ url: safeUrl, fileName });
      cleanupProgressListener();
      if (!mountedRef.current) return;

      if (res.status === 'permission_required') {
        setFlowState('permission_required');
        setStatusMessage(
          tr
            ? 'Kurulum için "Bilinmeyen uygulamaları yükle" izni gerekli. Ayarları açıp izin verdikten sonra tekrar deneyin.'
            : 'Permission required to install APK packages.'
        );
      } else if (res.status === 'cancelled') {
        setFlowState('idle');
        setPercent(0);
        setStatusMessage(tr ? 'İndirme iptal edildi.' : 'Download cancelled.');
      } else {
        setFlowState('installing');
        setPercent(100);
        setStatusMessage(
          tr
            ? 'İndirme tamamlandı. Android kurulum ekranı açıldı; onaylayarak güncellemeyi bitirebilirsiniz.'
            : 'Download complete. Confirm installation in the Android prompt.'
        );
      }
    } catch {
      cleanupProgressListener();
      if (!mountedRef.current) return;
      setFlowState('error');
      setStatusMessage(
        tr
          ? 'Güncelleme indirilemedi veya kurulum başlatılamadı. Bağlantıyı kopyalayıp tarayıcıda açabilirsiniz.'
          : 'Failed to download or launch the installer. You can copy or open the link below.'
      );
    }
  };

  const handlePrimaryUpdate = () => {
    if (isNative) {
      void startNativeUpdate();
    } else {
      void startWebUpdate();
    }
  };

  const busy = flowState === 'downloading' || flowState === 'web_updating';

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={tr ? 'Yeni Güncelleme Mevcut' : 'New Update Available'}
      className="fixed inset-0 z-[70] flex items-center justify-center bg-black/75 p-4 pt-[max(1rem,env(safe-area-inset-top))] pb-[max(1rem,env(safe-area-inset-bottom))] pl-[max(1rem,env(safe-area-inset-left))] pr-[max(1rem,env(safe-area-inset-right))]"
      onClick={() => {
        if (!busy) onLater();
      }}
    >
      <div
        className="w-full max-w-md overflow-hidden rounded-2xl border border-[#b7ff4a]/35 bg-[#0d141b]/95 shadow-2xl backdrop-blur-md"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-3 border-b border-white/10 px-5 py-3.5">
          <div className="flex items-center gap-2 min-w-0">
            <Sparkles className="w-4 h-4 text-[#b7ff4a] shrink-0" />
            <h2 className="font-display text-base font-bold text-white truncate">
              {tr ? 'Yeni Güncelleme Mevcut' : 'New Update Available'}
            </h2>
          </div>
          {!busy && (
            <button
              type="button"
              data-zm-close="true"
              onClick={onLater}
              aria-label={tr ? 'Kapat' : 'Close'}
              className="zm-touch-close shrink-0 rounded-lg bg-[#080d11] border border-white/15 text-slate-300 hover:text-white hover:border-[#b7ff4a]/50 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        <div className="px-5 py-4 space-y-3.5 text-xs">
          <div className="flex items-center justify-between rounded-xl bg-[#080d11] border border-white/10 px-3.5 py-2.5">
            <div>
              <div className="text-[10px] uppercase tracking-wider text-slate-400">
                {tr ? 'Yeni Sürüm' : 'Latest Version'}
              </div>
              <div className="font-mono-num text-lg font-bold text-[#b7ff4a]">v{update.version}</div>
            </div>
            {update.installedVersion && (
              <div className="text-right">
                <div className="text-[10px] uppercase tracking-wider text-slate-500">
                  {tr ? 'Yüklü Sürüm' : 'Installed'}
                </div>
                <div className="font-mono-num text-sm text-slate-300">v{update.installedVersion}</div>
              </div>
            )}
          </div>

          <div className="space-y-1.5">
            <div className="text-[11px] font-semibold text-[#00e5ff]">
              {tr ? 'Kısa Sürüm Notu' : 'Release Highlights'}
            </div>
            {lines.length > 0 ? (
              <ul className="list-disc space-y-1 pl-4 text-slate-300 leading-relaxed max-h-40 overflow-y-auto">
                {lines.map((line, i) => (
                  <li key={`${i}-${line.slice(0, 16)}`}>{line}</li>
                ))}
              </ul>
            ) : (
              <p className="text-slate-400">
                {tr
                  ? 'Performans iyileştirmeleri ve hata düzeltmeleri içerir.'
                  : 'Includes performance improvements and bug fixes.'}
              </p>
            )}
          </div>

          {(flowState === 'downloading' || flowState === 'installing' || flowState === 'web_updating') && (
            <div
              role="status"
              aria-live="polite"
              className="rounded-xl border border-[#00e5ff]/35 bg-[#080d11] px-3.5 py-3 space-y-2"
            >
              <div className="flex items-center justify-between gap-2 text-[11px]">
                <span className="font-semibold text-white inline-flex items-center gap-1.5">
                  {busy && <RefreshCw className="w-3.5 h-3.5 text-[#00e5ff] animate-spin shrink-0" />}
                  <span>
                    {flowState === 'web_updating'
                      ? tr
                        ? 'Yeni sürüm yükleniyor...'
                        : 'Loading new version...'
                      : flowState === 'installing'
                      ? tr
                        ? 'Kurulum ekranı açıldı'
                        : 'Installer opened'
                      : tr
                      ? 'Güncelleme indiriliyor...'
                      : 'Downloading update...'}
                  </span>
                </span>
                <span className="font-mono-num font-bold text-[#b7ff4a]">%{percent}</span>
              </div>

              <div className="h-2 w-full overflow-hidden rounded-full bg-white/10">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-[#00e5ff] to-[#b7ff4a] transition-[width] duration-150"
                  style={{ width: `${Math.max(flowState === 'web_updating' ? 12 : 0, Math.min(100, percent))}%` }}
                />
              </div>

              {flowState === 'downloading' && (
                <div className="text-[10px] font-mono-num text-slate-400">
                  {totalBytes > 0
                    ? `${formatDownloadBytes(receivedBytes)} / ${formatDownloadBytes(totalBytes)}`
                    : formatDownloadBytes(receivedBytes)}
                </div>
              )}
            </div>
          )}

          {flowState === 'permission_required' && (
            <div className="rounded-xl border border-amber-400/40 bg-amber-500/10 px-3.5 py-2.5 flex items-start gap-2.5 text-[11px] text-amber-100">
              <ShieldAlert className="w-4 h-4 text-amber-300 shrink-0 mt-0.5" />
              <span>{statusMessage}</span>
            </div>
          )}

          {flowState === 'error' && (
            <div className="rounded-xl border border-rose-400/40 bg-rose-500/10 px-3.5 py-2.5 flex items-start gap-2.5 text-[11px] text-rose-100">
              <AlertTriangle className="w-4 h-4 text-rose-300 shrink-0 mt-0.5" />
              <span>{statusMessage}</span>
            </div>
          )}

          {statusMessage && flowState !== 'permission_required' && flowState !== 'error' && (
            <div role="status" className="text-[11px] text-[#00e5ff] font-medium">
              {statusMessage}
            </div>
          )}

          {flowState === 'error' && (
            <div className="flex flex-wrap gap-2 pt-0.5">
              <button
                type="button"
                onClick={() => void handleCopyFallbackUrl()}
                className="flex-1 min-h-[38px] px-3 py-1.5 rounded-lg border border-[#00e5ff]/40 bg-[#080d11] hover:border-[#00e5ff] text-slate-100 text-[11px] font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer"
              >
                {copiedUrl ? (
                  <Check className="w-3.5 h-3.5 text-[#b7ff4a] shrink-0" />
                ) : (
                  <Copy className="w-3.5 h-3.5 text-[#00e5ff] shrink-0" />
                )}
                <span>{tr ? 'Bağlantıyı Kopyala' : 'Copy Link'}</span>
              </button>
              <a
                href={safeUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex-1 min-h-[38px] px-3 py-1.5 rounded-lg border border-white/20 bg-[#080d11] hover:border-white/40 text-slate-100 text-[11px] font-semibold inline-flex items-center justify-center gap-1.5"
              >
                <ExternalLink className="w-3.5 h-3.5 shrink-0" />
                <span>{tr ? 'Tarayıcıda Aç' : 'Open in Browser'}</span>
              </a>
            </div>
          )}
        </div>

        <div className="flex flex-col sm:flex-row gap-2 border-t border-white/10 bg-[#080d11]/80 px-5 py-3.5">
          {flowState === 'downloading' ? (
            <button
              type="button"
              onClick={() => void handleCancelDownload()}
              className="flex-1 min-h-[44px] inline-flex items-center justify-center gap-2 rounded-xl border border-rose-400/50 bg-rose-500/15 hover:bg-rose-500/25 px-4 py-2.5 font-display text-sm font-bold text-rose-100 cursor-pointer transition-colors"
            >
              <X className="w-4 h-4 shrink-0" />
              <span>{tr ? 'İndirmeyi İptal Et' : 'Cancel Download'}</span>
            </button>
          ) : flowState === 'permission_required' ? (
            <>
              <button
                type="button"
                onClick={() => void handleOpenPermissionSettings()}
                className="flex-1 min-h-[44px] inline-flex items-center justify-center gap-2 rounded-xl bg-[#b7ff4a] px-4 py-2.5 font-display text-sm font-bold text-[#080d11] hover:bg-[#c8ff70] cursor-pointer transition-colors"
              >
                <ShieldAlert className="w-4 h-4 shrink-0" />
                <span>{tr ? 'İzin Ayarlarını Aç' : 'Open Settings'}</span>
              </button>
              <button
                type="button"
                onClick={handlePrimaryUpdate}
                className="min-h-[44px] rounded-xl border border-[#00e5ff]/45 bg-[#081b2d] px-4 py-2.5 font-display text-sm font-semibold text-[#00e5ff] hover:border-[#00e5ff] cursor-pointer transition-colors"
              >
                {tr ? 'Tekrar Dene' : 'Retry'}
              </button>
            </>
          ) : (
            <>
              <button
                type="button"
                disabled={flowState === 'web_updating'}
                onClick={handlePrimaryUpdate}
                className="flex-1 min-h-[44px] inline-flex items-center justify-center gap-2 rounded-xl bg-[#b7ff4a] disabled:opacity-70 px-4 py-2.5 font-display text-sm font-bold text-[#080d11] hover:bg-[#c8ff70] cursor-pointer transition-colors"
              >
                {flowState === 'web_updating' ? (
                  <RefreshCw className="w-4 h-4 shrink-0 animate-spin" />
                ) : (
                  <Download className="w-4 h-4 shrink-0" />
                )}
                <span>
                  {flowState === 'web_updating'
                    ? tr
                      ? 'Yeni sürüm yükleniyor...'
                      : 'Updating...'
                    : flowState === 'installing'
                    ? tr
                      ? 'Kurulumu Tekrar Başlat'
                      : 'Install Again'
                    : tr
                    ? 'Güncellemeyi İndir'
                    : 'Download Update'}
                </span>
              </button>
              <button
                type="button"
                disabled={flowState === 'web_updating'}
                onClick={onLater}
                className="min-h-[44px] rounded-xl border border-white/15 bg-[#111b21] disabled:opacity-50 px-4 py-2.5 font-display text-sm font-semibold text-slate-200 hover:border-white/30 hover:text-white cursor-pointer transition-colors"
              >
                {tr ? 'Daha Sonra' : 'Later'}
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

/**
 * Yalnızca Android APK içinde açılışta en fazla 24 saatte bir sessizce yeni sürüm kontrolü yapar.
 * Çevrimdışıysa, hata olursa veya web sürümündeyse sessizce geçer.
 */
export const UpdateBanner: React.FC<{ language: 'tr' | 'en' | string }> = ({ language }) => {
  const [update, setUpdate] = useState<AvailableUpdate | null>(null);

  useEffect(() => {
    if (!Capacitor.isNativePlatform()) return;
    if (typeof navigator !== 'undefined' && navigator.onLine === false) return;

    const lastChecked = Number(appStorage.getItem(LAST_CHECK_KEY) ?? '0');
    if (Number.isFinite(lastChecked) && lastChecked > 0 && Date.now() - lastChecked < CHECK_INTERVAL_MS) {
      return;
    }

    let alive = true;
    const timer = window.setTimeout(async () => {
      try {
        const [installed, rel] = await Promise.all([getInstalledVersion(), fetchLatestRelease()]);
        if (!alive) return;
        if (rel.status === 'ok' || rel.status === 'none') {
          try {
            appStorage.setItem(LAST_CHECK_KEY, String(Date.now()));
          } catch {
            /* depolama doluysa sessiz geç */
          }
        }
        if (rel.status !== 'ok') return;
        if (!isNewer(rel.info.version, installed)) return;
        if (appStorage.getItem(DISMISS_KEY) === rel.info.version) return;
        setUpdate({
          version: rel.info.version,
          installedVersion: installed,
          notes: rel.info.notes,
          url: resolveSafeApkDownloadUrl(rel.info.apk?.url),
        });
      } catch {
        // Çevrimdışı / ağ hatası: sessizce geç
      }
    }, 2000);

    return () => {
      alive = false;
      clearTimeout(timer);
    };
  }, []);

  const dismiss = () => {
    if (update) {
      try {
        appStorage.setItem(DISMISS_KEY, update.version);
      } catch {
        /* depolama dolu: bu oturum için kapat */
      }
    }
    setUpdate(null);
  };

  return <UpdateModal update={update} language={language} onLater={dismiss} />;
};
