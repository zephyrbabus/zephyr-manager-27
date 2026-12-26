import React, { useEffect, useState } from 'react';
import { Capacitor } from '@capacitor/core';
import { Download, Sparkles, X } from 'lucide-react';
import { DOWNLOAD_CONFIG, latestApkUrl } from '../config/downloads';
import { isNewer, noteLines } from '../engine/releaseInfo';
import { appStorage } from '../engine/appStorage';
import { getInstalledVersion } from '../native/androidLifecycle';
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
 * Yeni sürüm bilgisini şık Türkçe/İngilizce modal olarak gösterir.
 * Hem açılıştaki otomatik kontrol hem Ayarlar'daki manuel kontrol tarafından kullanılır.
 */
export const UpdateModal: React.FC<{
  update: AvailableUpdate | null;
  language: 'tr' | 'en' | string;
  onLater: () => void;
}> = ({ update, language, onLater }) => {
  const tr = language === 'tr';

  useEffect(() => {
    if (!update) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onLater();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [update, onLater]);

  if (!update) return null;
  const lines = noteLines(update.notes, 5);
  const safeUrl = resolveSafeApkDownloadUrl(update.url);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={tr ? 'Yeni Güncelleme Mevcut' : 'New Update Available'}
      className="fixed inset-0 z-[70] flex items-center justify-center bg-black/75 p-4 pt-[max(1rem,env(safe-area-inset-top))] pb-[max(1rem,env(safe-area-inset-bottom))] pl-[max(1rem,env(safe-area-inset-left))] pr-[max(1rem,env(safe-area-inset-right))]"
      onClick={onLater}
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
          <button
            type="button"
            data-zm-close="true"
            onClick={onLater}
            aria-label={tr ? 'Kapat' : 'Close'}
            className="zm-touch-close shrink-0 rounded-lg bg-[#080d11] border border-white/15 text-slate-300 hover:text-white hover:border-[#b7ff4a]/50 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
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
        </div>

        <div className="flex flex-col sm:flex-row gap-2 border-t border-white/10 bg-[#080d11]/80 px-5 py-3.5">
          <a
            href={safeUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="flex-1 min-h-[44px] inline-flex items-center justify-center gap-2 rounded-xl bg-[#b7ff4a] px-4 py-2.5 font-display text-sm font-bold text-[#080d11] hover:bg-[#c8ff70] transition-colors"
          >
            <Download className="w-4 h-4 shrink-0" />
            <span>{tr ? 'Güncellemeyi İndir' : 'Download Update'}</span>
          </a>
          <button
            type="button"
            onClick={onLater}
            className="min-h-[44px] rounded-xl border border-white/15 bg-[#111b21] px-4 py-2.5 font-display text-sm font-semibold text-slate-200 hover:border-white/30 hover:text-white cursor-pointer transition-colors"
          >
            {tr ? 'Daha Sonra' : 'Later'}
          </button>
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
