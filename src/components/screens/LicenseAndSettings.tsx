import React, { useState } from 'react';
import { Capacitor } from '@capacitor/core';
import { CheckCircle2, Mail, MessageSquareWarning, RefreshCw, RotateCcw, ShieldAlert, ShieldCheck } from 'lucide-react';
import { APP_VERSION } from '../../config/changelog';
import { soundEngine } from '../../engine/audio';
import { DEFAULT_APP_SETTINGS } from '../../engine/careerReset';
import { getLeagueLabel } from '../../engine/database';
import { validateLicenseCode } from '../../engine/hardcoreRules';
import { isNewer } from '../../engine/releaseInfo';
import { buildFeedbackMailtoHref, SUPPORT_EMAIL } from '../../engine/soulAndBalanceEngine';
import {
  getConsentStatusLabel,
  type ConsentPreferences,
  type LegalDocTab,
} from '../../engine/legalConsent';
import { AppSettings, CameraAngle, Club, GraphicsQuality, Language, LicenseMode } from '../../engine/types';
import { getInstalledVersion } from '../../native/androidLifecycle';
import { ClubCrest, ClubKitSvg } from '../BrandArt';
import { SaveBackupPanel } from '../SaveBackupPanel';
import { resolveSafeApkDownloadUrl, UpdateModal, type AvailableUpdate } from '../UpdateBanner';
import { fetchLatestRelease } from '../useLatestRelease';

interface LicenseScreenProps {
  sampleClubs: Club[];
  activeClub: Club | null;
  licenseMode: LicenseMode;
  language: Language;
  onActivateLicense: (mode: LicenseMode) => void;
}

export const LicenseScreen: React.FC<LicenseScreenProps> = ({
  sampleClubs,
  activeClub,
  licenseMode,
  language,
  onActivateLicense,
}) => {
  const tr = language === 'tr';
  const [code, setCode] = useState('');
  const [feedback, setFeedback] = useState<{ ok: boolean; msg: string } | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (validateLicenseCode(code)) {
      soundEngine.playSuccess();
      onActivateLicense('FULL_LICENSE');
      setFeedback({
        ok: true,
        msg: tr
          ? 'ZEPHYR-FULL doğrulandı! Tüm kulüp/oyuncu isimleri gerçeğe dönüştürüldü ve gerçek arma/forma modülü aktif edildi.'
          : 'ZEPHYR-FULL activated! Real clubs, players, and live crest fetching enabled.',
      });
    } else {
      soundEngine.playReject();
      setFeedback({
        ok: false,
        msg: tr ? 'Geçersiz lisans kodu. Full Lisans için ZEPHYR-FULL girin.' : 'Invalid code. Enter ZEPHYR-FULL.',
      });
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="rounded-xl bg-[#111b21] border border-white/10 p-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="font-display font-bold text-2xl text-white">
              {tr ? 'Lisans & Görsel Paket Yönetimi' : 'License & Visual Pack Management'}
            </h2>
            <p className="text-xs text-slate-400 mt-1">
              {tr
                ? 'Oyun iki modda çalışır: No Data (Kurgusal isimler & kodla çizilmiş vektör kalkanlar) ve Full Lisans (Gerçek isimler & otomatik arma çekme).'
                : 'Switch between No Data (fictional + vector shields) and Full License (real names + auto crest loader).'}
            </p>
          </div>

          <div
            className={`px-3.5 py-1.5 rounded-lg text-xs font-bold flex items-center gap-2 ${
              licenseMode === 'FULL_LICENSE'
                ? 'bg-[#b7ff4a]/15 text-[#b7ff4a] border border-[#b7ff4a]/40'
                : 'bg-[#080d11] text-slate-300 border border-white/10'
            }`}
          >
            {licenseMode === 'FULL_LICENSE' ? (
              <ShieldCheck className="w-4 h-4" />
            ) : (
              <ShieldAlert className="w-4 h-4 text-[#00e5ff]" />
            )}
            <span>{licenseMode === 'FULL_LICENSE' ? 'FULL LİSANS AKTİF' : 'NO DATA MODU'}</span>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="mt-6 flex flex-col sm:flex-row gap-3">
          <div className="flex-1">
            <label htmlFor="license-code-input" className="sr-only">
              {tr ? 'Lisans Kodu' : 'License Code'}
            </label>
            <input
              id="license-code-input"
              type="text"
              value={code}
              onChange={(e) => setCode(e.target.value)}
              placeholder={tr ? 'Örn: ZEPHYR-FULL yazabilirsiniz' : 'e.g. ZEPHYR-FULL'}
              className="w-full px-4 py-3 rounded-lg bg-[#080d11] border border-white/15 text-sm font-mono-num text-white placeholder:text-slate-500 focus:outline-none focus:border-[#b7ff4a]"
            />
          </div>
          <button
            type="submit"
            className="px-6 py-3 rounded-lg bg-[#b7ff4a] hover:bg-[#c8ff70] text-[#080d11] font-display font-bold text-sm cursor-pointer whitespace-nowrap"
          >
            {tr ? 'Kodu Etkinleştir' : 'Activate Code'}
          </button>
          {licenseMode === 'FULL_LICENSE' && (
            <button
              type="button"
              onClick={() => {
                onActivateLicense('NO_DATA');
                setFeedback(null);
              }}
              className="px-4 py-3 rounded-lg bg-[#17242c] text-slate-200 text-xs font-medium cursor-pointer whitespace-nowrap"
            >
              {tr ? 'No Data Moduna Dön' : 'Revert to No Data'}
            </button>
          )}
        </form>

        {feedback && (
          <div
            className={`mt-4 p-3 rounded-lg text-xs flex items-center gap-2 ${
              feedback.ok ? 'bg-[#b7ff4a]/10 text-[#b7ff4a]' : 'bg-red-500/10 text-red-300'
            }`}
          >
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>{feedback.msg}</span>
          </div>
        )}
      </div>

      {/* Live Preview of Current Mode (Never assumes Galatasaray if no club chosen) */}
      <div className="rounded-xl bg-[#111b21] border border-white/10 p-6">
        <div className="text-xs text-slate-400 mb-4">
          {activeClub
            ? tr
              ? 'Seçili Kulübünüz ve 18 Lig Önizlemesi:'
              : 'Your Selected Club & 18-League Preview:'
            : tr
            ? '18 Lig Önizleme Örneği (Henüz bir kulüp seçmediniz):'
            : '18-League Visual Mode Preview (No club selected):'}
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {(activeClub
            ? [activeClub, ...sampleClubs.filter((c) => c.id !== activeClub.id)]
            : sampleClubs
          ).map((c) => (
            <div
              key={c.id}
              className={`p-4 rounded-lg bg-[#080d11] border flex items-center justify-between gap-3 ${
                activeClub?.id === c.id ? 'border-[#b7ff4a]/60' : 'border-white/5'
              }`}
            >
              <div className="flex items-center gap-3 min-w-0">
                <ClubCrest club={c} licenseMode={licenseMode} size={42} />
                <div className="min-w-0">
                  <div className="text-[10px] font-mono-num text-[#00e5ff] truncate">
                    {getLeagueLabel(c.leagueId)}
                  </div>
                  <div className="font-display font-bold text-sm text-white truncate">
                    {licenseMode === 'FULL_LICENSE' ? c.realName : c.fictionalName}
                  </div>
                  <div className="text-[11px] text-slate-400 truncate">
                    {licenseMode === 'FULL_LICENSE' ? c.stadiumReal : c.stadiumFictional}
                  </div>
                </div>
              </div>
              <ClubKitSvg club={c} size={40} />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

interface SettingsScreenProps {
  settings: AppSettings;
  onUpdateSettings: (next: AppSettings) => void;
  legalConsent?: ConsentPreferences | null;
  onOpenLegal?: (tab: LegalDocTab) => void;
  onImportBackup?: (value: unknown) => void;
  onOpenFeedback?: () => void;
}

const ANDROID_FILES_SUMMARY = [
  { path: 'android-project/build.gradle.kts', desc: 'Root Gradle + Compose + KSP plugins' },
  { path: 'android-project/app/build.gradle.kts', desc: 'Compose BOM, Room DB 2.6.1, Coil 2.7.0, OpenGL ES 3.0' },
  { path: 'android-project/app/src/main/AndroidManifest.xml', desc: 'INTERNET + glEsVersion 0x00030000' },
  { path: 'android-project/app/src/main/java/com/zephyr/manager27/ui/components/ZephyrLogos.kt', desc: 'Compose Canvas Cyan Shield + Gold Splash Logo' },
  { path: 'android-project/app/src/main/java/com/zephyr/manager27/engine3d/MatchGLRenderer.kt', desc: 'OpenGL ES 3.0 PBR Turf + Instanced 3D Crowd Shaders' },
  { path: 'android-project/app/src/main/java/com/zephyr/manager27/data/ZephyrDatabase.kt', desc: 'Room DB Entities & DAO' },
  { path: 'android-project/app/src/main/java/com/zephyr/manager27/data/KitImageFetcher.kt', desc: 'Coil Auto Badge Fetcher + Vector Fallback' },
  { path: 'android-project/app/src/main/java/com/zephyr/manager27/domain/HardcoreEngine.kt', desc: 'ZEPHYR-FULL License & Stubborn AI' },
  { path: 'android-project/app/src/main/java/com/zephyr/manager27/MainActivity.kt', desc: 'Compose Navigation + 2s Splash + GLSurfaceView' },
];

export const SettingsScreen: React.FC<SettingsScreenProps> = ({
  settings,
  onUpdateSettings,
  legalConsent = null,
  onOpenLegal,
  onImportBackup,
  onOpenFeedback,
}) => {
  const tr = settings.language === 'tr';
  const [confirmReset, setConfirmReset] = useState(false);
  const [resetNotice, setResetNotice] = useState<string | null>(null);
  const [checkingUpdate, setCheckingUpdate] = useState(false);
  const [updateStatusMsg, setUpdateStatusMsg] = useState<string | null>(null);
  const [availableUpdate, setAvailableUpdate] = useState<AvailableUpdate | null>(null);

  const handleCheckUpdates = async () => {
    if (checkingUpdate) return;
    setCheckingUpdate(true);
    setUpdateStatusMsg(null);
    try {
      if (!Capacitor.isNativePlatform()) {
        setUpdateStatusMsg(
          tr
            ? 'Web sürümü her zaman en güncel sürümü çalıştırır.'
            : 'The web version always runs the latest release.',
        );
        return;
      }
      const [installed, rel] = await Promise.all([
        getInstalledVersion(),
        fetchLatestRelease({ force: true }),
      ]);
      if (rel.status === 'ok' && isNewer(rel.info.version, installed)) {
        setAvailableUpdate({
          version: rel.info.version,
          installedVersion: installed,
          notes: rel.info.notes,
          url: resolveSafeApkDownloadUrl(rel.info.apk?.url),
        });
        setUpdateStatusMsg(
          tr ? `Yeni sürüm mevcut: v${rel.info.version}` : `New version available: v${rel.info.version}`,
        );
      } else if (rel.status === 'ok' || rel.status === 'none') {
        setUpdateStatusMsg(tr ? 'Uygulamanız güncel.' : 'Your app is up to date.');
      } else {
        setUpdateStatusMsg(
          tr
            ? 'Güncelleme sunucusuna ulaşılamadı (çevrimdışı olabilirsiniz).'
            : 'Could not reach update server (you may be offline).',
        );
      }
    } catch {
      setUpdateStatusMsg(
        tr ? 'Güncelleme kontrolü yapılamadı.' : 'Could not check for updates.',
      );
    } finally {
      setCheckingUpdate(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div className="rounded-xl bg-[#111b21] border border-white/10 p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="font-display font-bold text-2xl text-white">
            {tr ? 'Oyun, Ses ve 3D/2D Motor Ayarları' : 'Game, Audio & 3D/2D Engine Settings'}
          </h2>
          {!confirmReset ? (
            <button
              type="button"
              data-testid="settings-reset-btn"
              onClick={() => setConfirmReset(true)}
              className="px-3.5 py-2 rounded-lg bg-[#080d11] border border-amber-400/40 hover:border-amber-300 text-xs font-semibold text-amber-300 flex items-center gap-1.5 cursor-pointer transition-colors"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>{tr ? 'Varsayılanlara Sıfırla' : 'Reset to Defaults'}</span>
            </button>
          ) : (
            <div className="flex items-center gap-2">
              <button
                type="button"
                data-testid="settings-reset-confirm"
                onClick={() => {
                  soundEngine.playSuccess();
                  onUpdateSettings({ ...DEFAULT_APP_SETTINGS, language: settings.language });
                  setConfirmReset(false);
                  setResetNotice(tr ? 'Tüm ayarlar varsayılan değerlere sıfırlandı.' : 'Settings reset to defaults.');
                }}
                className="px-3 py-1.5 rounded-lg bg-amber-400 text-[#080d11] text-xs font-display font-bold cursor-pointer"
              >
                {tr ? 'Onayla' : 'Confirm'}
              </button>
              <button
                type="button"
                onClick={() => setConfirmReset(false)}
                className="px-3 py-1.5 rounded-lg bg-[#080d11] border border-white/15 text-xs text-slate-300 hover:text-white cursor-pointer"
              >
                {tr ? 'İptal' : 'Cancel'}
              </button>
            </div>
          )}
        </div>
        {resetNotice && (
          <div className="p-3 rounded-lg bg-emerald-500/10 border border-emerald-400/35 text-xs text-emerald-300 flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>{resetNotice}</span>
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 text-sm">
          <div>
            <label className="block text-xs text-slate-400 mb-1.5">{tr ? 'Arayüz Dili' : 'Language'}</label>
            <div className="grid grid-cols-2 gap-2">
              {(['tr', 'en'] as Language[]).map((lang) => (
                <button
                  key={lang}
                  type="button"
                  onClick={() => onUpdateSettings({ ...settings, language: lang })}
                  className={`py-2 rounded-lg text-xs font-bold cursor-pointer ${
                    settings.language === lang
                      ? 'bg-[#b7ff4a] text-[#080d11]'
                      : 'bg-[#080d11] text-slate-300 border border-white/10'
                  }`}
                >
                  {lang === 'tr' ? 'Türkçe' : 'English'}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-xs text-slate-400 mb-1.5">
              {tr ? 'Varsayılan 3D Maç Kamerası' : 'Default 3D Match Camera'}
            </label>
            <select
              value={settings.defaultCamera}
              onChange={(e) =>
                onUpdateSettings({ ...settings, defaultCamera: e.target.value as CameraAngle })
              }
              className="w-full rounded-lg bg-[#080d11] border border-white/10 px-3 py-2 text-xs text-white"
            >
              <option value="broadcast">{tr ? 'Yayın (TV)' : 'Broadcast'}</option>
              <option value="tactical">{tr ? 'Taktik Kuşbakışı' : 'Tactical'}</option>
              <option value="behind_goal">{tr ? 'Kale Arkası' : 'Behind Goal'}</option>
              <option value="dynamic">{tr ? 'Dinamik Takip' : 'Dynamic'}</option>
              <option value="follow">{tr ? 'Oyuncu Takibi' : 'Player Follow'}</option>
              <option value="sideline">{tr ? 'Yan Çizgi' : 'Sideline'}</option>
              <option value="orbit">{tr ? 'Drone (Dönen)' : 'Drone Orbit'}</option>
              <option value="auto">{tr ? 'Otomatik Yönetmen' : 'Auto Director'}</option>
            </select>
          </div>

          <div>
            <label className="block text-xs text-slate-400 mb-1.5">
              {tr ? 'Oyun Zorluk Seviyesi' : 'Game Difficulty'}
            </label>
            <div className="grid grid-cols-3 gap-2">
              {(
                [
                  ['EASY', tr ? 'Kolay' : 'Easy'],
                  ['NORMAL', tr ? 'Normal' : 'Normal'],
                  ['HARD', tr ? 'Zor' : 'Hard'],
                ] as const
              ).map(([diff, label]) => (
                <button
                  key={diff}
                  type="button"
                  onClick={() => onUpdateSettings({ ...settings, difficulty: diff })}
                  className={`py-2 rounded-lg text-xs font-bold cursor-pointer ${
                    (settings.difficulty ?? 'NORMAL') === diff
                      ? 'bg-[#b7ff4a] text-[#080d11]'
                      : 'bg-[#080d11] text-slate-300 border border-white/10 hover:border-white/25'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-xs text-slate-400 mb-1.5">
              {tr ? 'Varsayılan Maç Görünümü' : 'Default Match View Mode'}
            </label>
            <div className="grid grid-cols-2 gap-2">
              {(['3D', '2D'] as const).map((mode) => (
                <button
                  key={mode}
                  type="button"
                  onClick={() => onUpdateSettings({ ...settings, matchViewMode: mode })}
                  className={`py-2 rounded-lg text-xs font-bold cursor-pointer ${
                    settings.matchViewMode === mode
                      ? 'bg-[#b7ff4a] text-[#080d11]'
                      : 'bg-[#080d11] text-slate-300 border border-white/10'
                  }`}
                >
                  {mode === '3D' ? (tr ? '3D Stadyum' : '3D Stadium') : tr ? '2D Taktik Radar' : '2D Radar'}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-xs text-slate-400 mb-1.5">
              {tr ? 'Varsayılan Taktik Görünümü' : 'Default Tactics View Mode'}
            </label>
            <div className="grid grid-cols-2 gap-2">
              {(['3D', '2D'] as const).map((mode) => (
                <button
                  key={mode}
                  type="button"
                  onClick={() => onUpdateSettings({ ...settings, tacticsViewMode: mode })}
                  className={`py-2 rounded-lg text-xs font-bold cursor-pointer ${
                    settings.tacticsViewMode === mode
                      ? 'bg-[#00e5ff] text-[#080d11]'
                      : 'bg-[#080d11] text-slate-300 border border-white/10'
                  }`}
                >
                  {mode === '3D' ? (tr ? '3D Saha' : '3D Pitch') : tr ? '2D Tahta' : '2D Board'}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-xs text-slate-400 mb-1.5">
              {tr ? '3D Taraftar Yoğunluğu' : '3D Crowd Density'}
            </label>
            <div className="grid grid-cols-2 gap-2">
              {(['HIGH', 'MEDIUM'] as const).map((d) => (
                <button
                  key={d}
                  type="button"
                  onClick={() => onUpdateSettings({ ...settings, crowdDensity: d })}
                  className={`py-2 rounded-lg text-xs font-bold cursor-pointer ${
                    settings.crowdDensity === d
                      ? 'bg-[#00e5ff] text-[#080d11]'
                      : 'bg-[#080d11] text-slate-300 border border-white/10'
                  }`}
                >
                  {d === 'HIGH' ? (tr ? 'Yüksek' : 'High') : tr ? 'Orta' : 'Medium'}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-xs text-slate-400 mb-1.5">
              {tr ? '3D Grafik Kalitesi' : '3D Graphics Quality'}
            </label>
            <div className="grid grid-cols-3 gap-2">
              {(
                [
                  ['LOW', tr ? 'Düşük' : 'Low'],
                  ['MEDIUM', tr ? 'Orta' : 'Medium'],
                  ['HIGH', tr ? 'Yüksek' : 'High'],
                ] as const
              ).map(([q, label]) => (
                <button
                  key={q}
                  type="button"
                  onClick={() =>
                    onUpdateSettings({
                      ...settings,
                      graphicsQuality: q as GraphicsQuality,
                      performanceMode: q === 'LOW' ? settings.performanceMode : false,
                    })
                  }
                  className={`py-2 rounded-lg text-xs font-bold cursor-pointer ${
                    (settings.graphicsQuality ?? 'MEDIUM') === q
                      ? 'bg-[#00e5ff] text-[#080d11]'
                      : 'bg-[#080d11] text-slate-300 border border-white/10 hover:border-white/25'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-xs text-slate-400 mb-1.5">
              {tr ? '3D Sahada Oyuncu İsimleri' : '3D Player Nameplates'}
            </label>
            <button
              type="button"
              role="switch"
              aria-checked={Boolean(settings.showPlayerNamesIn3D)}
              aria-label={tr ? '3D Sahada Oyuncu İsimleri' : '3D Player Nameplates'}
              onClick={() =>
                onUpdateSettings({ ...settings, showPlayerNamesIn3D: !settings.showPlayerNamesIn3D })
              }
              className={`w-full py-2 px-3 rounded-lg border text-xs font-medium text-left cursor-pointer flex items-center justify-between gap-2 transition-colors ${
                settings.showPlayerNamesIn3D
                  ? 'bg-[#080d11] border-[#b7ff4a]/45 text-white hover:border-[#b7ff4a]'
                  : 'bg-[#080d11] border-white/15 text-slate-300 hover:border-white/30'
              }`}
            >
              <span className="truncate">
                {settings.showPlayerNamesIn3D
                  ? tr
                    ? 'Açık (Top Taşıyan Gösterilir)'
                    : 'Visible'
                  : tr
                  ? 'Gizli'
                  : 'Hidden'}
              </span>
              <span
                aria-hidden="true"
                className={`relative inline-flex h-5 w-9 shrink-0 items-center rounded-full border transition-colors ${
                  settings.showPlayerNamesIn3D
                    ? 'bg-[#b7ff4a] border-[#b7ff4a]'
                    : 'bg-[#17242c] border-white/20'
                }`}
              >
                <span
                  className={`inline-block h-3.5 w-3.5 rounded-full transition-transform ${
                    settings.showPlayerNamesIn3D ? 'translate-x-4 bg-[#080d11]' : 'translate-x-0.5 bg-slate-400'
                  }`}
                />
              </span>
            </button>
          </div>

          <div className="sm:col-span-2 p-3.5 rounded-xl bg-[#080d11] border border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <div className="text-xs font-display font-bold text-[#b7ff4a]">
                {tr
                  ? 'Performans Modu (APK / Düşük Güçlü Cihazlar — 60 FPS)'
                  : 'Performance Mode (Mobile / APK — 60 FPS)'}
              </div>
              <p className="text-[11px] text-slate-400 mt-0.5">
                {tr
                  ? 'Gölgeleri, bulanıklık efektlerini ve ağır animasyonları kapatarak APK ve mobilde batarya/FPS optimizasyonu sağlar.'
                  : 'Disables shadows, blur filters, and heavy transitions to maximize FPS and battery life on mobile.'}
              </p>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={Boolean(settings.performanceMode)}
              aria-label={tr ? 'Performans Modu' : 'Performance Mode'}
              onClick={() => {
                const nextPerf = !settings.performanceMode;
                onUpdateSettings({
                  ...settings,
                  performanceMode: nextPerf,
                  graphicsQuality: nextPerf ? 'LOW' : settings.graphicsQuality === 'LOW' ? 'MEDIUM' : settings.graphicsQuality,
                });
              }}
              className={`px-4 py-2 rounded-lg text-xs font-display font-bold cursor-pointer whitespace-nowrap shrink-0 border transition-colors ${
                settings.performanceMode
                  ? 'bg-[#b7ff4a] text-[#080d11] border-[#b7ff4a]'
                  : 'bg-[#111b21] text-slate-200 border-white/15 hover:border-[#00e5ff]'
              }`}
            >
              {settings.performanceMode
                ? tr
                  ? 'AÇIK · Yüksek FPS'
                  : 'ON · High FPS'
                : tr
                ? 'KAPALI · Standart'
                : 'OFF · Standard'}
            </button>
          </div>

          <div>
            <div className="flex justify-between text-xs text-slate-400 mb-1.5">
              <span>{tr ? 'Menü Müziği Ses Seviyesi' : 'Menu Music Volume'}</span>
              <span className="font-mono-num text-[#b7ff4a] font-bold">
                {tr ? `%${settings.musicVolume}` : `${settings.musicVolume}%`}
              </span>
            </div>
            <input
              type="range"
              min={0}
              max={100}
              value={settings.musicVolume}
              onChange={(e) => onUpdateSettings({ ...settings, musicVolume: Number(e.target.value) })}
              className="w-full accent-[#b7ff4a]"
            />
          </div>

          <div>
            <div className="flex justify-between text-xs text-slate-400 mb-1.5">
              <span>{tr ? 'Stadyum Efekt Sesi' : 'Stadium SFX Volume'}</span>
              <span className="font-mono-num text-[#b7ff4a] font-bold">
                {tr ? `%${settings.sfxVolume}` : `${settings.sfxVolume}%`}
              </span>
            </div>
            <input
              type="range"
              min={0}
              max={100}
              value={settings.sfxVolume}
              onChange={(e) => onUpdateSettings({ ...settings, sfxVolume: Number(e.target.value) })}
              className="w-full accent-[#b7ff4a]"
            />
          </div>

          <div>
            <label className="block text-xs text-slate-400 mb-1.5">
              {tr ? 'Genel Ses' : 'Master Audio'}
            </label>
            <button
              type="button"
              role="switch"
              aria-checked={!settings.muted}
              aria-label={tr ? 'Genel Ses' : 'Master Audio'}
              onClick={() => onUpdateSettings({ ...settings, muted: !settings.muted })}
              className={`w-full py-2 px-3 rounded-lg border text-xs font-medium text-left cursor-pointer flex items-center justify-between gap-2 transition-colors ${
                !settings.muted
                  ? 'bg-[#080d11] border-[#b7ff4a]/45 text-white hover:border-[#b7ff4a]'
                  : 'bg-[#080d11] border-white/15 text-slate-300 hover:border-white/30'
              }`}
            >
              <span className="truncate">
                {settings.muted ? (tr ? 'Sessiz (Kapalı)' : 'Muted') : tr ? 'Açık (Stadyum, Direk & Ağ)' : 'Enabled'}
              </span>
              <span
                aria-hidden="true"
                className={`relative inline-flex h-5 w-9 shrink-0 items-center rounded-full border transition-colors ${
                  !settings.muted
                    ? 'bg-[#b7ff4a] border-[#b7ff4a]'
                    : 'bg-[#17242c] border-white/20'
                }`}
              >
                <span
                  className={`inline-block h-3.5 w-3.5 rounded-full transition-transform ${
                    !settings.muted ? 'translate-x-4 bg-[#080d11]' : 'translate-x-0.5 bg-slate-400'
                  }`}
                />
              </span>
            </button>
          </div>

          <div>
            <label className="block text-xs text-slate-400 mb-1.5">
              {tr ? 'Ana Menü Müziği' : 'Menu Ambient Loop'}
            </label>
            <button
              type="button"
              role="switch"
              aria-checked={Boolean(settings.menuMusicEnabled)}
              aria-label={tr ? 'Ana Menü Müziği' : 'Menu Ambient Loop'}
              onClick={() => onUpdateSettings({ ...settings, menuMusicEnabled: !settings.menuMusicEnabled })}
              className={`w-full py-2 px-3 rounded-lg border text-xs font-medium text-left cursor-pointer flex items-center justify-between gap-2 transition-colors ${
                settings.menuMusicEnabled
                  ? 'bg-[#080d11] border-[#b7ff4a]/45 text-white hover:border-[#b7ff4a]'
                  : 'bg-[#080d11] border-white/15 text-slate-300 hover:border-white/30'
              }`}
            >
              <span className="truncate">
                {settings.menuMusicEnabled
                  ? tr
                    ? 'Açık (Yumuşak Piyano & Ped)'
                    : 'Enabled (Soft Ambient)'
                  : tr
                  ? 'Kapalı'
                  : 'Disabled'}
              </span>
              <span
                aria-hidden="true"
                className={`relative inline-flex h-5 w-9 shrink-0 items-center rounded-full border transition-colors ${
                  settings.menuMusicEnabled
                    ? 'bg-[#b7ff4a] border-[#b7ff4a]'
                    : 'bg-[#17242c] border-white/20'
                }`}
              >
                <span
                  className={`inline-block h-3.5 w-3.5 rounded-full transition-transform ${
                    settings.menuMusicEnabled ? 'translate-x-4 bg-[#080d11]' : 'translate-x-0.5 bg-slate-400'
                  }`}
                />
              </span>
            </button>
          </div>
        </div>
      </div>

      {/* Privacy, Cookie Preferences & Legal Policies */}
      {onOpenLegal && (
        <div className="rounded-xl bg-[#111b21] border border-white/10 p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <ShieldCheck className="w-5 h-5 text-[#b7ff4a]" />
              <div>
                <h3 className="font-display font-bold text-base text-white">
                  {tr ? 'Gizlilik, Çerezler ve Kullanım Şartları' : 'Privacy, Cookies & Terms of Use'}
                </h3>
                <p className="text-xs text-slate-400">
                  {tr ? 'Kayıtlı Onay Durumu:' : 'Saved Consent Status:'}{' '}
                  <span className="text-[#00e5ff] font-medium">
                    {getConsentStatusLabel(legalConsent, settings.language)}
                  </span>
                </p>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => onOpenLegal('terms')}
              className="px-4 py-2 rounded-lg bg-[#080d11] border border-white/15 hover:border-[#00e5ff] text-xs font-medium text-slate-100 cursor-pointer whitespace-nowrap"
            >
              {tr ? 'Kullanım Şartları' : 'Terms of Use'}
            </button>
            <button
              type="button"
              onClick={() => onOpenLegal('privacy')}
              className="px-4 py-2 rounded-lg bg-[#080d11] border border-white/15 hover:border-[#00e5ff] text-xs font-medium text-slate-100 cursor-pointer whitespace-nowrap"
            >
              {tr ? 'Gizlilik Politikası' : 'Privacy Policy'}
            </button>
            <button
              type="button"
              onClick={() => onOpenLegal('cookies')}
              className="px-4 py-2 rounded-lg bg-[#b7ff4a] hover:bg-[#c8ff70] text-[#080d11] font-display font-bold text-xs cursor-pointer whitespace-nowrap"
            >
              {tr ? 'Çerez Tercihlerini Yönet' : 'Manage Cookie Preferences'}
            </button>
          </div>
        </div>
      )}

      {onImportBackup && (
        <SaveBackupPanel language={settings.language} onImport={onImportBackup} />
      )}

      {onOpenFeedback && (
        <div className="rounded-xl bg-[#111b21] border border-white/10 p-6 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <MessageSquareWarning className="w-5 h-5 text-[#00e5ff] shrink-0" />
            <div>
              <h3 className="font-display font-bold text-base text-white">
                {tr ? 'Hata Bildir / Öneri Yaz' : 'Report Bug / Send Feedback'}
              </h3>
              <p className="text-xs text-slate-400">
                {tr
                  ? 'Karşılaştığınız hataları veya oyun geliştirme fikirlerinizi tek tıkla iletin.'
                  : 'Send bug reports or suggestions directly.'}
              </p>
              <div className="mt-1.5 flex flex-wrap items-center gap-3 text-xs">
                <a
                  href={buildFeedbackMailtoHref({ category: 'BUG', language: settings.language }).href}
                  data-testid="settings-feedback-mailto-link"
                  className="inline-flex items-center gap-1.5 font-mono text-[#00e5ff] hover:underline"
                >
                  <Mail className="w-3.5 h-3.5 shrink-0" />
                  <span>{SUPPORT_EMAIL}</span>
                </a>
                <a
                  href="https://www.youtube.com/@zephyrmanager"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-slate-300 hover:text-[#00e5ff] transition-colors"
                >
                  <svg viewBox="0 0 24 24" className="w-3.5 h-3.5 fill-current shrink-0" aria-hidden="true">
                    <path d="M23.5 6.2a3 3 0 0 0-2.1-2.1C19.5 3.6 12 3.6 12 3.6s-7.5 0-9.4.5A3 3 0 0 0 .5 6.2 31.4 31.4 0 0 0 0 12a31.4 31.4 0 0 0 .5 5.8 3 3 0 0 0 2.1 2.1c1.9.5 9.4.5 9.4.5s7.5 0 9.4-.5a3 3 0 0 0 2.1-2.1A31.4 31.4 0 0 0 24 12a31.4 31.4 0 0 0-.5-5.8ZM9.6 15.6V8.4l6.2 3.6-6.2 3.6Z" />
                  </svg>
                  <span>@zephyrmanager</span>
                </a>
                <a
                  href="https://www.tiktok.com/@zephyrgamestr"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-slate-300 hover:text-[#00e5ff] transition-colors"
                >
                  <svg viewBox="0 0 24 24" className="w-3.5 h-3.5 fill-current shrink-0" aria-hidden="true">
                    <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-2.88 2.5 2.89 2.89 0 0 1-2.89-2.89 2.89 2.89 0 0 1 2.89-2.89c.28 0 .54.04.79.1v-3.5a6.37 6.37 0 0 0-.79-.05A6.34 6.34 0 0 0 3.15 15.2a6.34 6.34 0 0 0 6.34 6.34 6.34 6.34 0 0 0 6.34-6.34V8.78a8.24 8.24 0 0 0 4.76 1.52V6.86a4.85 4.85 0 0 1-1-.17Z" />
                  </svg>
                  <span>@zephyrgamestr</span>
                </a>
              </div>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <a
              href={buildFeedbackMailtoHref({ category: 'BUG', language: settings.language }).href}
              className="px-4 py-2.5 rounded-lg bg-[#072238] border border-[#00e5ff]/55 hover:border-[#00e5ff] text-[#00e5ff] font-display font-bold text-xs inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap transition-colors"
            >
              <Mail className="w-3.5 h-3.5 shrink-0" />
              <span>{tr ? 'E-posta Gönder' : 'Email Support'}</span>
            </a>
            <button
              type="button"
              onClick={onOpenFeedback}
              className="px-4 py-2.5 rounded-lg bg-[#00e5ff] text-[#080d11] font-display font-bold text-xs cursor-pointer whitespace-nowrap"
            >
              {tr ? 'Geri Bildirim Kutusu' : 'Open Feedback'}
            </button>
          </div>
        </div>
      )}

      <div className="rounded-xl bg-[#111b21] border border-white/10 p-6 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <RefreshCw className={`w-5 h-5 text-[#b7ff4a] shrink-0 ${checkingUpdate ? 'animate-spin' : ''}`} />
          <div className="min-w-0">
            <h3 className="font-display font-bold text-base text-white">
              {tr ? 'Uygulama Güncellemeleri' : 'App Updates'}
            </h3>
            <p className="text-xs text-slate-400">
              {tr ? 'Mevcut Sürüm:' : 'Current Version:'}{' '}
              <span className="font-mono-num text-[#b7ff4a] font-semibold">v{APP_VERSION}</span>
            </p>
            {updateStatusMsg && (
              <p className="text-xs text-[#00e5ff] mt-1">{updateStatusMsg}</p>
            )}
          </div>
        </div>
        <button
          type="button"
          data-testid="settings-check-update-btn"
          disabled={checkingUpdate}
          onClick={() => void handleCheckUpdates()}
          className="min-h-[44px] px-4 py-2.5 rounded-lg bg-[#080d11] border border-[#b7ff4a]/45 hover:border-[#b7ff4a] text-[#b7ff4a] font-display font-bold text-xs inline-flex items-center gap-2 cursor-pointer whitespace-nowrap disabled:opacity-60 transition-colors"
        >
          <RefreshCw className={`w-3.5 h-3.5 shrink-0 ${checkingUpdate ? 'animate-spin' : ''}`} />
          <span>
            {checkingUpdate
              ? tr
                ? 'Kontrol ediliyor...'
                : 'Checking...'
              : tr
              ? 'Güncellemeleri Kontrol Et'
              : 'Check for Updates'}
          </span>
        </button>
      </div>

      <UpdateModal
        update={availableUpdate}
        language={settings.language}
        onLater={() => setAvailableUpdate(null)}
      />
    </div>
  );
};
