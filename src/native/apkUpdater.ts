import { Capacitor, registerPlugin, type PluginListenerHandle } from '@capacitor/core';

export interface ApkDownloadProgress {
  percent: number;
  receivedBytes: number;
  totalBytes: number;
}

export type ApkInstallResultStatus =
  | 'install_started'
  | 'permission_required'
  | 'cancelled';

export interface ApkUpdaterPlugin {
  canInstallPackages(): Promise<{ granted: boolean }>;
  openInstallPermissionSettings(): Promise<void>;
  downloadAndInstall(options: {
    url: string;
    fileName: string;
  }): Promise<{ status: ApkInstallResultStatus; path?: string }>;
  cancelDownload(): Promise<void>;
  addListener(
    eventName: 'downloadProgress',
    listenerFunc: (event: ApkDownloadProgress) => void
  ): Promise<PluginListenerHandle>;
}

export const ApkUpdater = registerPlugin<ApkUpdaterPlugin>('ApkUpdater');

/** Native Android APK içinde özel ApkUpdater eklentisi kurulu ve erişilebilir mi? */
export function isApkUpdaterAvailable(): boolean {
  try {
    return (
      Capacitor.isNativePlatform() &&
      Capacitor.getPlatform() === 'android' &&
      Capacitor.isPluginAvailable('ApkUpdater')
    );
  } catch {
    return false;
  }
}

/** Güvenli .apk dosya adı üretir (path traversal ve özel karakterleri temizler). */
export function sanitizeApkFileName(version?: string | null): string {
  const safeVer =
    (version ?? 'latest')
      .replace(/[^a-zA-Z0-9._-]/g, '_')
      .replace(/\.{2,}/g, '_')
      .replace(/^[_.-]+/, '')
      .slice(0, 32) || 'latest';
  return `zm27-${safeVer}.apk`;
}

/** İndirme boyutunu okunabilir MB/KB biçiminde döndürür. */
export function formatDownloadBytes(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes <= 0) return '0 KB';
  if (bytes >= 1024 * 1024) {
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  }
  return `${Math.max(1, Math.round(bytes / 1024))} KB`;
}

/** İlerleme yüzdesini güvenli [0, 100] aralığına sabitler. */
export function clampDownloadPercent(receivedBytes: number, totalBytes: number): number {
  if (!Number.isFinite(receivedBytes) || receivedBytes <= 0) return 0;
  if (!Number.isFinite(totalBytes) || totalBytes <= 0) return 0;
  return Math.max(0, Math.min(100, Math.round((receivedBytes / totalBytes) * 100)));
}
