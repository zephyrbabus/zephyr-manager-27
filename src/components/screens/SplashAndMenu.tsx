import React, { memo, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  BookOpen,
  CheckCircle2,
  ChevronRight,
  Cookie,
  FileText,
  HardDrive,
  Mail,
  MessageSquareWarning,
  Mouse,
  Music,
  Play,
  Power,
  Settings,
  Shield,
  ShieldCheck,
  Sparkles,
  UserPlus,
  Users,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { APP_VERSION } from '../../config/changelog';
import { soundEngine } from '../../engine/audio';
import type { LegalDocTab } from '../../engine/legalConsent';
import { Language, LicenseMode, ManagerProfile } from '../../engine/types';
import { FootballHeroCanvas } from '../../three/FootballHeroCanvas';
import { ManagerPortraitSvg, ZephyrManagerShieldSvg } from '../BrandArt';
import { Stadium2DBackdrop } from '../Stadium2DBackdrop';
import { ThreeErrorBoundary } from '../ThreeErrorBoundary';
import { UpdateBanner } from '../UpdateBanner';
import { WhatsNewModal } from '../WhatsNewModal';
import { frameAt, introSteps, type IntroFrame } from '../introTimeline';

/**
 * Açılış: Zephyr Studio logosu → Zephyr Manager logosu, yumuşak belirip kaybolur.
 * Dokunma / tıklama veya klavyeden herhangi bir tuşla beklemeden anında geçilir.
 */
export const SplashScreen: React.FC<{ onDone: () => void }> = ({ onDone }) => {
  const reduced = useMemo(
    () => typeof window !== 'undefined' && !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches,
    []
  );
  const steps = useMemo(() => introSteps(reduced), [reduced]);
  const [frame, setFrame] = useState<IntroFrame>(() => frameAt(0, steps, reduced));
  const [showHint, setShowHint] = useState(true);
  const doneRef = useRef(false);
  const finish = useCallback(() => {
    if (doneRef.current) return;
    doneRef.current = true;
    onDone();
  }, [onDone]);

  useEffect(() => {
    let raf = 0;
    let cancelled = false;
    let start = 0;
    // Görselleri önceden yükle (en fazla 1,5 sn bekle)
    const loads = steps.map(
      (st) =>
        new Promise<void>((res) => {
          const img = new Image();
          img.onload = img.onerror = () => res();
          img.src = st.src;
        })
    );
    const timeout = new Promise<void>((res) => window.setTimeout(res, 1500));
    void Promise.race([Promise.all(loads).then(() => undefined), timeout]).then(() => {
      if (cancelled || doneRef.current) return;
      start = performance.now();
      const tick = () => {
        if (cancelled || doneRef.current) return;
        const now = performance.now();
        const latest = frameAt(now - start, steps, reduced);
        setFrame(latest);
        if (latest.done) return finish();
        raf = requestAnimationFrame(tick);
      };
      raf = requestAnimationFrame(tick);
    });
    const hint = window.setTimeout(() => setShowHint(true), 200);
    const onKey = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      if (e.key === 'Shift' || e.key === 'Control' || e.key === 'Alt' || e.key === 'Meta') return;
      e.preventDefault();
      finish();
    };
    window.addEventListener('keydown', onKey);
    return () => {
      cancelled = true;
      cancelAnimationFrame(raf);
      clearTimeout(hint);
      window.removeEventListener('keydown', onKey);
    };
  }, [steps, reduced, finish]);

  const step = steps[frame.index];
  return (
    <div
      data-testid="splash-screen"
      onPointerDown={finish}
      onClick={finish}
      role="button"
      tabIndex={0}
      aria-label={`${step.alt} — geçmek için dokun`}
      className="fixed inset-0 z-50 flex cursor-pointer select-none items-center justify-center overflow-hidden"
      style={{ background: frame.bg }}
    >
      <img
        key={step.id}
        src={step.src}
        alt={step.alt}
        draggable={false}
        style={{
          width: 'min(82vmin, 680px)',
          height: 'min(82vmin, 680px)',
          objectFit: 'contain',
          opacity: frame.opacity,
          transform: `scale(${frame.scale})`,
          willChange: 'opacity, transform',
          // Görselin vinyet kenarları zeminle kaynaşsın
          WebkitMaskImage: 'radial-gradient(closest-side, #000 80%, transparent 100%)',
          maskImage: 'radial-gradient(closest-side, #000 80%, transparent 100%)',
        }}
      />
      <div
        aria-hidden
        style={{
          position: 'absolute', left: '18%', right: '18%', bottom: 'max(28px, env(safe-area-inset-bottom))',
          height: 2, borderRadius: 2, background: 'rgba(255,255,255,0.10)', overflow: 'hidden',
        }}
      >
        <div style={{ width: `${frame.progress * 100}%`, height: '100%', background: 'rgba(0,229,255,0.65)' }} />
      </div>
      <p
        aria-hidden
        style={{
          position: 'absolute', bottom: 'max(44px, calc(env(safe-area-inset-bottom) + 16px))', fontSize: 11,
          letterSpacing: '0.22em', color: 'rgba(226,232,240,0.72)', opacity: showHint ? 1 : 0,
          transition: 'opacity 250ms',
        }}
      >
        GEÇMEK İÇİN DOKUN
      </p>
    </div>
  );
};

interface MenuActionButtonProps {
  label: string;
  icon: React.ReactNode;
  highlighted?: boolean;
  onClick: () => void;
  dataStart?: boolean;
  delayMs?: number;
}

const MenuActionButton = memo<MenuActionButtonProps>(
  ({ label, icon, highlighted = false, onClick, dataStart, delayMs = 0 }) => {
    return (
      <div
        className={`zm-menu-enter group relative transition-transform duration-150 active:scale-[0.985] ${
          highlighted ? 'drop-shadow-[0_0_14px_rgba(0,229,255,0.34)]' : ''
        }`}
        style={{ animationDelay: `${delayMs}ms` }}
      >
        <div
          className={`zm-chamfer-btn p-[1.5px] transition-colors duration-150 ${
            highlighted
              ? 'bg-gradient-to-r from-[#38bdf8] via-[#00e5ff] to-[#38bdf8]/70'
              : 'bg-gradient-to-r from-cyan-400/35 via-slate-600/30 to-cyan-400/20 group-hover:from-[#00e5ff]/85 group-hover:via-sky-400/60 group-hover:to-[#00e5ff]/55'
          }`}
        >
          <button
            type="button"
            data-start={dataStart ? 'true' : undefined}
            onClick={onClick}
            className={`zm-chamfer-btn w-full min-h-[38px] sm:min-h-[41px] px-3.5 py-1.5 sm:py-2 flex items-center justify-between gap-2.5 text-left cursor-pointer transition-colors duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#00e5ff] ${
              highlighted
                ? 'bg-[linear-gradient(90deg,rgba(0,175,215,0.34)_0%,rgba(11,36,58,0.92)_58%,rgba(6,18,32,0.95)_100%)] text-white'
                : 'bg-[linear-gradient(90deg,rgba(9,20,34,0.92)_0%,rgba(6,14,24,0.88)_100%)] hover:bg-[linear-gradient(90deg,rgba(13,34,54,0.94)_0%,rgba(8,20,35,0.92)_100%)] text-slate-200 hover:text-white'
            }`}
          >
            <span className="flex items-center gap-2.5 min-w-0">
              <span
                className={`shrink-0 transition-transform duration-150 group-hover:scale-105 ${
                  highlighted ? 'text-[#7ef4ff]' : 'text-slate-300 group-hover:text-[#00e5ff]'
                }`}
              >
                {icon}
              </span>
              <span
                className={`truncate font-sans text-[13px] tracking-wide ${
                  highlighted ? 'font-semibold text-white' : 'font-medium'
                }`}
              >
                {label}
              </span>
            </span>
            <ChevronRight
              className={`w-4 h-4 shrink-0 transition-transform duration-150 group-hover:translate-x-0.5 ${
                highlighted ? 'text-[#00e5ff]' : 'text-slate-400 group-hover:text-[#00e5ff]'
              }`}
            />
          </button>
        </div>
      </div>
    );
  }
);
MenuActionButton.displayName = 'MenuActionButton';

interface MainMenuScreenProps {
  hasCareer: boolean;
  activeClubName?: string | null;
  unemployed?: boolean;
  manager: ManagerProfile;
  managerConfigured: boolean;
  licenseMode: LicenseMode;
  language: Language;
  muted: boolean;
  menuMusicEnabled: boolean;
  onToggleMute: () => void;
  onToggleMenuMusic: () => void;
  onStartCareer: () => void;
  onOpenManagerSetup: () => void;
  onSelectClub: () => void;
  onOpenSaveSlots: () => void;
  onOpenGuide: () => void;
  onOpenLicense: () => void;
  onOpenSettings: () => void;
  onExitGame?: () => void;
  lowPerf?: boolean;
  legalConsentDone?: boolean;
  onOpenLegal?: (tab: LegalDocTab) => void;
  onOpenFeedback?: () => void;
}

export const MainMenuScreen: React.FC<MainMenuScreenProps> = ({
  hasCareer,
  activeClubName,
  unemployed,
  manager,
  managerConfigured,
  licenseMode,
  language,
  muted,
  menuMusicEnabled,
  onToggleMute,
  onToggleMenuMusic,
  onStartCareer,
  onOpenManagerSetup,
  onSelectClub,
  onOpenSaveSlots,
  onOpenGuide,
  onOpenLicense,
  onOpenSettings,
  onExitGame,
  lowPerf = false,
  legalConsentDone = true,
  onOpenLegal,
  onOpenFeedback,
}) => {
  useEffect(() => {
    const unlockAndPlay = () => {
      soundEngine.unlock();
      if (!muted && menuMusicEnabled) {
        soundEngine.startMenuMusic();
      }
    };
    unlockAndPlay();
    window.addEventListener('pointerdown', unlockAndPlay, { once: true });
    window.addEventListener('keydown', unlockAndPlay, { once: true });

    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Enter' || e.key === ' ') {
        const tag = (e.target as HTMLElement)?.tagName;
        if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'BUTTON') return;
        e.preventDefault();
        if (managerConfigured) onStartCareer();
        else onOpenManagerSetup();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('pointerdown', unlockAndPlay);
      window.removeEventListener('keydown', unlockAndPlay);
      window.removeEventListener('keydown', onKey);
    };
  }, [muted, menuMusicEnabled, managerConfigured, onStartCareer, onOpenManagerSetup]);

  const tr = language === 'tr';
  const isFullLicense = licenseMode === 'FULL_LICENSE';
  const [whatsNewOpen, setWhatsNewOpen] = useState(false);

  const handleExit = useCallback(() => {
    soundEngine.playClick();
    onExitGame?.();
  }, [onExitGame]);

  return (
    <div className="relative w-full h-[100dvh] flex flex-col justify-between overflow-hidden bg-[#030812] select-none">
      {/* Interactive 3D Night Stadium & Branded Football Backdrop (isolated with 2D fallback) */}
      <ThreeErrorBoundary fallback={<Stadium2DBackdrop lowPerf={lowPerf} />}>
        <FootballHeroCanvas lowPerf={lowPerf} />
      </ThreeErrorBoundary>

      {/* Subtle directional vignette scrim preserving right-side 3D stadium visibility */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(circle at 72% 48%, rgba(0,229,255,0.06) 0%, rgba(3,8,18,0.16) 44%, rgba(3,8,18,0.68) 100%), linear-gradient(90deg, rgba(3,8,18,0.88) 0%, rgba(4,10,22,0.7) 38%, rgba(4,10,22,0.12) 66%, rgba(3,8,18,0.34) 100%)',
        }}
      />

      {/* Release notification & on-demand What's New modal (non-blocking) */}
      <UpdateBanner language={language} />
      <WhatsNewModal
        language={language}
        open={whatsNewOpen && legalConsentDone}
        onClose={() => setWhatsNewOpen(false)}
      />

      {/* Top Bar: Compact right-aligned segmented control panel matching reference */}
      <header className="relative z-20 shrink-0 w-full pl-[max(0.75rem,env(safe-area-inset-left))] pr-[max(0.75rem,env(safe-area-inset-right))] sm:px-8 pt-[max(0.5rem,env(safe-area-inset-top))] sm:pt-3.5 flex items-center justify-center sm:justify-end">
        <div className="zm-chamfer-panel p-[1px] bg-gradient-to-r from-cyan-400/40 via-sky-500/30 to-cyan-400/45 max-w-full">
          <div className="zm-chamfer-panel flex flex-nowrap items-center bg-[#06101f]/90 divide-x divide-cyan-400/15">
            {/* Real License Status Indicator */}
            <button
              type="button"
              onClick={onOpenLicense}
              title={tr ? 'Lisans Yönetimi' : 'Manage License'}
              className="min-h-[44px] sm:min-h-[38px] px-2.5 sm:px-4 py-1 flex items-center gap-1.5 sm:gap-2.5 text-left hover:bg-white/[0.04] transition-colors cursor-pointer whitespace-nowrap"
            >
              {isFullLicense ? (
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
              ) : (
                <Shield className="w-4 h-4 text-slate-400 shrink-0" />
              )}
              <div className="leading-tight">
                <div className="hidden sm:block text-[9px] font-semibold uppercase tracking-[0.14em] text-slate-400">
                  {tr ? 'LİSANS DURUMU' : 'LICENSE STATUS'}
                </div>
                <div
                  className={`text-[10px] sm:text-xs font-display font-bold tracking-wider ${
                    isFullLicense ? 'text-white' : 'text-slate-300'
                  }`}
                >
                  {isFullLicense
                    ? tr
                      ? 'FULL LİSANS'
                      : 'FULL LICENSE'
                    : tr
                    ? 'NO LİSANS'
                    : 'NO LICENSE'}
                </div>
              </div>
            </button>

            {/* Menu Music Toggle */}
            <button
              type="button"
              onClick={onToggleMenuMusic}
              aria-label={menuMusicEnabled ? 'Menü Müziğini Kapat' : 'Menü Müziğini Aç'}
              title={tr ? 'Menü Müziği' : 'Menu Music'}
              className={`min-h-[44px] min-w-[44px] sm:min-w-0 sm:min-h-[42px] px-2 sm:px-3.5 py-1.5 flex items-center justify-center gap-2 text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                menuMusicEnabled && !muted
                  ? 'text-[#00e5ff] hover:bg-cyan-400/10'
                  : 'text-slate-400 hover:text-white hover:bg-white/[0.04]'
              }`}
            >
              <Music className="w-4 h-4 shrink-0" />
              <span className="hidden sm:inline">
                {menuMusicEnabled
                  ? tr
                    ? 'Müzik Açık'
                    : 'Music On'
                  : tr
                  ? 'Müzik Kapalı'
                  : 'Music Off'}
              </span>
            </button>

            {/* Master Sound Mute Toggle */}
            <button
              type="button"
              onClick={onToggleMute}
              aria-label={muted ? 'Sesi Aç' : 'Sesi Kapat'}
              title={muted ? (tr ? 'Sesi Aç' : 'Unmute') : tr ? 'Sesi Kapat' : 'Mute'}
              className="min-h-[44px] min-w-[44px] sm:min-h-[42px] w-11 flex items-center justify-center text-slate-200 hover:text-[#00e5ff] hover:bg-cyan-400/10 transition-colors cursor-pointer shrink-0"
            >
              {muted ? <VolumeX className="w-4 h-4 text-slate-400" /> : <Volume2 className="w-4 h-4" />}
            </button>

            {/* Non-blocking Changelog / What's New Badge Button */}
            <button
              type="button"
              data-testid="whats-new-button"
              onClick={() => {
                soundEngine.playClick();
                setWhatsNewOpen(true);
              }}
              aria-label={tr ? `Sürüm Notları v${APP_VERSION}` : `Release Notes v${APP_VERSION}`}
              className="min-h-[44px] sm:min-h-[42px] px-2.5 sm:px-3.5 py-1.5 flex items-center gap-1.5 text-[11px] sm:text-xs font-medium text-[#b7ff4a] hover:bg-[#b7ff4a]/10 transition-colors cursor-pointer whitespace-nowrap"
            >
              <Sparkles className="w-3.5 h-3.5 shrink-0" />
              <span className="font-mono-num">v{APP_VERSION}</span>
            </button>

            {/* Feedback / Bug Report Button */}
            {onOpenFeedback && (
              <button
                type="button"
                onClick={onOpenFeedback}
                aria-label={tr ? 'Hata Bildir / Öneri' : 'Report Bug / Feedback'}
                className="min-h-[44px] min-w-[44px] sm:min-w-0 sm:min-h-[42px] px-2 sm:px-4 py-1.5 flex items-center justify-center gap-2 text-xs font-medium text-slate-200 hover:text-[#00e5ff] hover:bg-cyan-400/10 transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                <MessageSquareWarning className="w-4 h-4 text-[#00e5ff] shrink-0" />
                <span className="hidden sm:inline">
                  {tr ? 'Hata Bildir / Öneri' : 'Feedback'}
                </span>
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Main Content Stage: Left Logo Lockup + 7 Chamfered Action Buttons */}
      <main
        className="relative z-10 flex-1 min-h-0 w-full flex items-center overflow-y-auto no-scrollbar px-4 sm:px-10 lg:px-14 py-1.5 sm:py-2"
      >
        <div className="w-full max-w-[400px] sm:max-w-[420px] flex flex-col my-auto">
          {/* Original Zephyr Manager Shield + Title Lockup */}
          <div className="zm-menu-enter flex flex-col items-center text-center mb-2.5 sm:mb-3">
            <div className="drop-shadow-[0_0_22px_rgba(0,229,255,0.42)]">
              <ZephyrManagerShieldSvg size={54} showWordmark={false} />
            </div>
            <h1 className="mt-1.5 font-display italic font-bold text-[22px] sm:text-[28px] leading-none tracking-[0.04em] text-white uppercase drop-shadow-[0_2px_12px_rgba(0,0,0,0.85)]">
              Zephyr Manager 27 (ZM27)
            </h1>
            <p className="mt-1 text-[11px] sm:text-xs text-slate-300 leading-snug">
              Zephyr Manager serisinin yeni oyunu Zephyr Manager 27 (ZM27) ile takımını yönet.
            </p>
            <div className="mt-1.5 w-full flex items-center justify-center gap-3">
              <span className="h-[1px] flex-1 max-w-[64px] bg-gradient-to-r from-transparent to-[#00e5ff]/75" />
              <p className="font-display text-[10px] font-semibold tracking-[0.26em] text-slate-300 uppercase whitespace-nowrap">
                ULTIMATE HARDCORE 3D EDITION
              </p>
              <span className="h-[1px] flex-1 max-w-[64px] bg-gradient-to-l from-transparent to-[#00e5ff]/75" />
            </div>
          </div>

          {/* Quick Resume Banner only when an active manager/career already exists */}
          {managerConfigured && (
            <div className="zm-menu-enter mb-2 zm-chamfer-panel p-[1px] bg-gradient-to-r from-[#b7ff4a]/60 via-[#00e5ff]/55 to-cyan-500/30">
              <button
                type="button"
                onClick={onStartCareer}
                className="zm-chamfer-panel w-full px-3 py-1.5 bg-[#071525]/92 hover:bg-[#0b1f35]/95 flex items-center justify-between gap-3 text-left transition-colors cursor-pointer"
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <ManagerPortraitSvg
                    appearance={manager.appearance}
                    photoUrl={manager.customPhotoDataUrl}
                    size={32}
                  />
                  <div className="min-w-0">
                    <div className="font-display font-bold text-xs text-white truncate">
                      {manager.firstName} {manager.lastName}
                    </div>
                    <div className="text-[11px] text-[#00e5ff] truncate">
                      {activeClubName
                        ? activeClubName
                        : unemployed
                        ? tr
                          ? 'Kulüpsüz (İş Piyasası)'
                          : 'Unemployed'
                        : tr
                        ? 'Kulüp Seçilmedi'
                        : 'No Club Selected'}
                    </div>
                  </div>
                </div>
                <span className="shrink-0 inline-flex items-center gap-1.5 text-[11px] font-display font-bold uppercase tracking-wider text-[#b7ff4a]">
                  <Play className="w-3.5 h-3.5 fill-current" />
                  <span>{hasCareer ? (tr ? 'Devam Et' : 'Continue') : tr ? 'Başla' : 'Enter'}</span>
                </span>
              </button>
            </div>
          )}

          {/* 7 Exact Left Menu Buttons */}
          <nav aria-label={tr ? 'Ana Menü' : 'Main Menu'} className="flex flex-col gap-1.5 w-full">
            <MenuActionButton
              label={tr ? 'Yeni Menajer & Kariyer Kur' : 'New Manager & Career Setup'}
              icon={<UserPlus className="w-[17px] h-[17px]" />}
              highlighted={true}
              dataStart={!managerConfigured}
              onClick={onOpenManagerSetup}
              delayMs={30}
            />
            <MenuActionButton
              label={tr ? 'Kulüp Seçimi / İşsiz Başla' : 'Club Select / Start Unemployed'}
              icon={<Users className="w-[17px] h-[17px]" />}
              onClick={onSelectClub}
              delayMs={60}
            />
            <MenuActionButton
              label={tr ? 'Kayıt Yuvaları' : 'Save Slots'}
              icon={<HardDrive className="w-[17px] h-[17px]" />}
              onClick={onOpenSaveSlots}
              delayMs={90}
            />
            <MenuActionButton
              label={tr ? 'Kılavuz' : 'Guide'}
              icon={<BookOpen className="w-[17px] h-[17px]" />}
              onClick={onOpenGuide}
              delayMs={120}
            />
            <MenuActionButton
              label={tr ? 'Lisans' : 'License'}
              icon={<ShieldCheck className="w-[17px] h-[17px]" />}
              onClick={onOpenLicense}
              delayMs={150}
            />
            <MenuActionButton
              label={tr ? 'Ayarlar' : 'Settings'}
              icon={<Settings className="w-[17px] h-[17px]" />}
              onClick={onOpenSettings}
              delayMs={180}
            />
            <MenuActionButton
              label={tr ? 'Oyundan Çık' : 'Exit Game'}
              icon={<Power className="w-[17px] h-[17px]" />}
              onClick={handleExit}
              delayMs={210}
            />
          </nav>
        </div>
      </main>

      {/* Bottom Info & Shortcut Panel */}
      <footer className="relative z-20 shrink-0 w-full border-t border-cyan-400/20 bg-[#040a14]/88 px-4 sm:px-8 py-2 flex flex-col sm:flex-row items-center justify-between gap-2 text-[11px] text-slate-400">
        {/* Left Legal Links */}
        {onOpenLegal ? (
          <nav
            aria-label={tr ? 'Yasal politikalar' : 'Legal policies'}
            className="flex flex-wrap items-center justify-center sm:justify-start gap-x-3 gap-y-1"
          >
            <button
              type="button"
              onClick={() => onOpenLegal('terms')}
              className="inline-flex items-center gap-1.5 hover:text-[#00e5ff] transition-colors cursor-pointer whitespace-nowrap py-0.5"
            >
              <FileText className="w-3.5 h-3.5 text-slate-500" />
              <span>{tr ? 'Kullanım Şartları' : 'Terms of Use'}</span>
            </button>
            <span aria-hidden="true" className="text-slate-700">|</span>
            <button
              type="button"
              onClick={() => onOpenLegal('privacy')}
              className="inline-flex items-center gap-1.5 hover:text-[#00e5ff] transition-colors cursor-pointer whitespace-nowrap py-0.5"
            >
              <ShieldCheck className="w-3.5 h-3.5 text-slate-500" />
              <span>{tr ? 'Gizlilik Politikası' : 'Privacy Policy'}</span>
            </button>
            <span aria-hidden="true" className="text-slate-700">|</span>
            <button
              type="button"
              onClick={() => onOpenLegal('cookies')}
              className="inline-flex items-center gap-1.5 hover:text-[#00e5ff] transition-colors cursor-pointer whitespace-nowrap py-0.5"
            >
              <Cookie className="w-3.5 h-3.5 text-slate-500" />
              <span>{tr ? 'Çerez Politikası' : 'Cookie Policy'}</span>
            </button>
            <span aria-hidden="true" className="text-slate-700">|</span>
            <a
              href="https://www.youtube.com/@zephyrmanager"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="YouTube @zephyrmanager"
              className="inline-flex items-center gap-1 hover:text-[#00e5ff] transition-colors whitespace-nowrap py-0.5"
            >
              <svg viewBox="0 0 24 24" className="w-3.5 h-3.5 fill-current text-slate-400" aria-hidden="true">
                <path d="M23.5 6.2a3 3 0 0 0-2.1-2.1C19.5 3.6 12 3.6 12 3.6s-7.5 0-9.4.5A3 3 0 0 0 .5 6.2 31.4 31.4 0 0 0 0 12a31.4 31.4 0 0 0 .5 5.8 3 3 0 0 0 2.1 2.1c1.9.5 9.4.5 9.4.5s7.5 0 9.4-.5a3 3 0 0 0 2.1-2.1A31.4 31.4 0 0 0 24 12a31.4 31.4 0 0 0-.5-5.8ZM9.6 15.6V8.4l6.2 3.6-6.2 3.6Z" />
              </svg>
              <span>YouTube</span>
            </a>
            <a
              href="https://www.tiktok.com/@zephyrgamestr"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="TikTok @zephyrgamestr"
              className="inline-flex items-center gap-1 hover:text-[#00e5ff] transition-colors whitespace-nowrap py-0.5"
            >
              <svg viewBox="0 0 24 24" className="w-3.5 h-3.5 fill-current text-slate-400" aria-hidden="true">
                <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-2.88 2.5 2.89 2.89 0 0 1-2.89-2.89 2.89 2.89 0 0 1 2.89-2.89c.28 0 .54.04.79.1v-3.5a6.37 6.37 0 0 0-.79-.05A6.34 6.34 0 0 0 3.15 15.2a6.34 6.34 0 0 0 6.34 6.34 6.34 6.34 0 0 0 6.34-6.34V8.78a8.24 8.24 0 0 0 4.76 1.52V6.86a4.85 4.85 0 0 1-1-.17Z" />
              </svg>
              <span>TikTok</span>
            </a>
            <a
              href="mailto:zephyrmanager27@gmail.com"
              title="zephyrmanager27@gmail.com"
              aria-label={tr ? 'E-posta: zephyrmanager27@gmail.com' : 'Email: zephyrmanager27@gmail.com'}
              className="inline-flex items-center gap-1 hover:text-[#00e5ff] transition-colors whitespace-nowrap py-0.5"
            >
              <Mail className="w-3.5 h-3.5 text-slate-400" />
              <span className="hidden 2xl:inline">zephyrmanager27@gmail.com</span>
              <span className="2xl:hidden">{tr ? 'E-posta' : 'Email'}</span>
            </a>
          </nav>
        ) : (
          <div />
        )}

        {/* Right Keyboard & Mouse Shortcuts (desktop fine pointer only) */}
        <div className="zm-kbd-only items-center gap-3 text-[10px] tracking-[0.06em] uppercase text-slate-300 whitespace-nowrap shrink-0">
          <div className="flex items-center gap-1.5 whitespace-nowrap">
            <kbd className="px-1.5 py-0.5 rounded bg-[#0c1829] border border-cyan-400/25 font-mono-num text-[10px] text-slate-200">
              ENTER
            </kbd>
            <span className="text-slate-500">/</span>
            <kbd className="px-1.5 py-0.5 rounded bg-[#0c1829] border border-cyan-400/25 font-mono-num text-[10px] text-slate-200">
              SPACE
            </kbd>
            <span className="text-slate-300 font-semibold">{tr ? '— BAŞLAT' : '— START'}</span>
          </div>
          <span aria-hidden="true" className="text-slate-700">|</span>
          <div className="flex items-center gap-1.5 whitespace-nowrap">
            <Mouse className="w-3.5 h-3.5 text-[#00e5ff] shrink-0" />
            <span>{tr ? 'FAREYİ SÜRÜKLE — TOPU DÖNDÜR' : 'DRAG MOUSE — SPIN BALL'}</span>
          </div>
          <span aria-hidden="true" className="text-slate-700">|</span>
          <div className="flex items-center gap-1.5 whitespace-nowrap">
            <kbd className="px-1.5 py-0.5 rounded bg-[#0c1829] border border-cyan-400/25 font-mono-num text-[10px] text-slate-200">
              ESC
            </kbd>
            <span className="text-slate-300 font-semibold">{tr ? '— ANA MENÜ' : '— MAIN MENU'}</span>
          </div>
        </div>
      </footer>
    </div>
  );
};
