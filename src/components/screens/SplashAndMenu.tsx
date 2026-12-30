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
import { createRng } from '../../engine/rng';
import type { LegalDocTab } from '../../engine/legalConsent';
import { Language, LicenseMode, ManagerProfile } from '../../engine/types';
import { FootballHeroCanvas } from '../../three/FootballHeroCanvas';
import { ManagerPortraitSvg, ZephyrManagerShieldSvg } from '../BrandArt';
import { Stadium2DBackdrop } from '../Stadium2DBackdrop';
import { ThreeErrorBoundary } from '../ThreeErrorBoundary';
import { UpdateBanner } from '../UpdateBanner';
import { WhatsNewModal } from '../WhatsNewModal';

export const INTRO_SESSION_KEY = 'zm27_intro_seen';

const easeOutCubic = (t: number) => 1 - Math.pow(1 - t, 3);
const easeInCubic = (t: number) => t * t * t;
const clamp01 = (v: number) => Math.max(0, Math.min(1, v));

interface IntroParticle {
  x: number;
  y: number;
  r: number;
  vy: number;
  vx: number;
  alpha: number;
  hue: string;
}

/**
 * Sinematik açılış (intro / splash) ekranı (~3,2 sn, 60 fps).
 * - Projede gerçek video olarak `/intro.mp4` varsa tam ekran (muted/autoPlay/playsInline) oynatır.
 * - Yoksa veya yüklenemezse koyu lacivert gece stadyumu + ışık huzmesi + parçacıklar +
 *   "ZEPHYR STUDIO" (turkuaz ışık süpürmesi) → "ZEPHYR MANAGER 27" + sürüm/yükleme çizgisi sekansını oynatır.
 * - Oturumda yalnızca ilk açılışta (sessionStorage) oynar; "Atla", dokunma/tıklama veya Enter/Space ile geçilir.
 */
export const SplashScreen: React.FC<{ onDone: () => void }> = ({ onDone }) => {
  const reduced = useMemo(
    () => typeof window !== 'undefined' && !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches,
    []
  );
  const [videoReady, setVideoReady] = useState<'checking' | 'video' | 'fallback'>('checking');
  const rootRef = useRef<HTMLDivElement | null>(null);
  const studioRef = useRef<HTMLDivElement | null>(null);
  const gameRef = useRef<HTMLDivElement | null>(null);
  const barFillRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const doneRef = useRef(false);

  const finish = useCallback(() => {
    if (doneRef.current) return;
    doneRef.current = true;
    try {
      sessionStorage.setItem(INTRO_SESSION_KEY, '1');
    } catch {
      /* sessionStorage kapalıysa sessiz geç */
    }
    onDone();
  }, [onDone]);

  // İsteğe bağlı public/intro.mp4 kontrolü (SPA HTML fallback'ını elemek için MIME kontrolü)
  useEffect(() => {
    let active = true;
    const ctrl = new AbortController();
    const timer = window.setTimeout(() => ctrl.abort(), 450);

    fetch('/intro.mp4', { method: 'HEAD', signal: ctrl.signal })
      .then((res) => {
        if (!active) return;
        const ct = (res.headers.get('content-type') ?? '').toLowerCase();
        if (res.ok && ct.includes('video/')) {
          setVideoReady('video');
        } else {
          setVideoReady('fallback');
        }
      })
      .catch(() => {
        if (active) setVideoReady('fallback');
      })
      .finally(() => {
        clearTimeout(timer);
      });

    return () => {
      active = false;
      clearTimeout(timer);
      ctrl.abort();
    };
  }, []);

  // Klavye kısayolları (Enter / Space / Escape / tuş basımı ile anında geç)
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      if (e.key === 'Shift' || e.key === 'Control' || e.key === 'Alt' || e.key === 'Meta') return;
      e.preventDefault();
      finish();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [finish]);

  // Video modu: sessiz başlatma koruması + en fazla 12 sn emniyet zaman aşımı
  useEffect(() => {
    if (videoReady !== 'video') return;
    const vid = videoRef.current;
    if (vid) {
      vid.muted = true;
      void vid.play().catch(() => {
        if (!doneRef.current) setVideoReady('fallback');
      });
    }
    const safety = window.setTimeout(finish, 12000);
    return () => clearTimeout(safety);
  }, [videoReady, finish]);

  // HTML/CSS/Canvas animasyonlu logo açılışı (0.0–1.3s Studio, 1.3–2.8s Manager 27, 2.8–3.2s fade-out)
  useEffect(() => {
    if (videoReady === 'video') return;

    let raf = 0;
    let particleRaf = 0;
    let cancelled = false;
    const totalMs = reduced ? 950 : 3200;

    // Hafif canvas parçacıkları (reduced-motion kapalıyken)
    const canvas = canvasRef.current;
    const ctx = !reduced && canvas ? canvas.getContext('2d') : null;
    let particles: IntroParticle[] = [];
    const resizeCanvas = () => {
      if (!canvas || !ctx) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = window.innerWidth;
      const h = window.innerHeight;
      canvas.width = Math.max(1, Math.floor(w * dpr));
      canvas.height = Math.max(1, Math.floor(h * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    if (canvas && ctx) {
      resizeCanvas();
      const rng = createRng('zm27-intro-particles');
      const palette = ['0, 229, 255', '183, 255, 74', '245, 184, 46', '226, 232, 240'];
      const count = window.innerWidth < 640 ? 28 : 44;
      particles = Array.from({ length: count }, (_, i) => ({
        x: rng() * window.innerWidth,
        y: rng() * window.innerHeight,
        r: 0.9 + rng() * 1.9,
        vy: -(0.18 + rng() * 0.42),
        vx: (rng() - 0.5) * 0.22,
        alpha: 0.16 + rng() * 0.45,
        hue: palette[i % palette.length],
      }));
      window.addEventListener('resize', resizeCanvas);
    }

    // Görselleri önceden yükle (en fazla 350ms bekle ki ilk kare boş kalmasın)
    const preload = (src: string) =>
      new Promise<void>((resolve) => {
        const img = new Image();
        img.onload = img.onerror = () => resolve();
        img.src = src;
      });
    const gate = Promise.race([
      Promise.all([preload('/brand/zephyr-studio.jpg'), preload('/brand/zephyr-manager.jpg')]).then(() => undefined),
      new Promise<void>((resolve) => window.setTimeout(resolve, 350)),
    ]);

    void gate.then(() => {
      if (cancelled || doneRef.current) return;
      const start = performance.now();
      const respawnRng = createRng('zm27-intro-respawn');

      const drawParticles = () => {
        if (cancelled || doneRef.current || !ctx || !canvas) return;
        const w = window.innerWidth;
        const h = window.innerHeight;
        ctx.clearRect(0, 0, w, h);
        for (const p of particles) {
          p.x += p.vx;
          p.y += p.vy;
          if (p.y < -8) {
            p.y = h + 8;
            p.x = respawnRng() * w;
          }
          if (p.x < -8) p.x = w + 8;
          else if (p.x > w + 8) p.x = -8;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(${p.hue}, ${p.alpha})`;
          ctx.fill();
        }
        particleRaf = requestAnimationFrame(drawParticles);
      };

      const tick = (now: number) => {
        if (cancelled || doneRef.current) return;
        const t = now - start;

        if (rootRef.current && studioRef.current && gameRef.current && barFillRef.current) {
          if (reduced) {
            // Sade ve kısa fade sekansı
            const p = clamp01(t / totalMs);
            const sOp = t < 380 ? (t < 120 ? easeOutCubic(t / 120) : 1 - easeInCubic((t - 120) / 260)) : 0;
            const gOp = t >= 340 && t < 780 ? (t < 500 ? easeOutCubic((t - 340) / 160) : 1) : t >= 780 ? 1 - easeInCubic((t - 780) / 170) : 0;
            studioRef.current.style.opacity = String(clamp01(sOp));
            studioRef.current.style.transform = 'scale(1)';
            gameRef.current.style.opacity = String(clamp01(gOp));
            gameRef.current.style.transform = 'scale(1)';
            rootRef.current.style.opacity = String(t >= 780 ? 1 - easeInCubic((t - 780) / 170) : 1);
            barFillRef.current.style.transform = `scaleX(${p})`;
          } else {
            // 0.0–1.3s: ZEPHYR STUDIO (scale-in + shine sweep + yumuşak çıkış)
            let sOp = 0;
            let sScale = 0.9;
            if (t < 1300) {
              if (t < 380) {
                const k = easeOutCubic(t / 380);
                sOp = k;
                sScale = 0.88 + 0.12 * k;
              } else if (t < 980) {
                sOp = 1;
                sScale = 1 + 0.03 * ((t - 380) / 600);
              } else {
                const k = easeInCubic((t - 980) / 320);
                sOp = 1 - k;
                sScale = 1.03 + 0.03 * k;
              }
            }
            studioRef.current.style.opacity = String(clamp01(sOp));
            studioRef.current.style.transform = `scale(${sScale.toFixed(4)})`;

            // 1.3–2.8s: ZEPHYR MANAGER 27 (net vurgu + yükleme çubuğu)
            let gOp = 0;
            let gScale = 0.92;
            if (t >= 1220) {
              const local = t - 1220;
              if (local < 360) {
                const k = easeOutCubic(local / 360);
                gOp = k;
                gScale = 0.9 + 0.1 * k;
              } else if (local < 1580) {
                gOp = 1;
                gScale = 1 + 0.025 * ((local - 360) / 1220);
              } else {
                gOp = 1;
                gScale = 1.025;
              }
            }
            gameRef.current.style.opacity = String(clamp01(gOp));
            gameRef.current.style.transform = `scale(${gScale.toFixed(4)})`;

            // Yükleme çizgisi (1.3s -> 2.8s dolum)
            const barProgress = t < 1260 ? (t / 1260) * 0.22 : 0.22 + clamp01((t - 1260) / 1540) * 0.78;
            barFillRef.current.style.transform = `scaleX(${clamp01(barProgress).toFixed(4)})`;

            // 2.8–3.2s: Yumuşak fade-out ile ana menüye geçiş
            const rootOp = t >= 2800 ? 1 - easeInCubic(clamp01((t - 2800) / 400)) : 1;
            rootRef.current.style.opacity = String(clamp01(rootOp));
          }
        }

        if (t >= totalMs) {
          finish();
          return;
        }
        raf = requestAnimationFrame(tick);
      };

      if (ctx) particleRaf = requestAnimationFrame(drawParticles);
      raf = requestAnimationFrame(tick);
    });

    return () => {
      cancelled = true;
      cancelAnimationFrame(raf);
      cancelAnimationFrame(particleRaf);
      window.removeEventListener('resize', resizeCanvas);
    };
  }, [videoReady, reduced, finish]);

  const handleSkipClick = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.stopPropagation();
    finish();
  };

  return (
    <div
      ref={rootRef}
      data-testid="splash-screen"
      onPointerDown={finish}
      onClick={finish}
      role="button"
      tabIndex={0}
      aria-label="Zephyr Manager 27 açılış — geçmek için dokun"
      className="fixed inset-0 z-50 h-[100dvh] w-[100vw] cursor-pointer select-none overflow-hidden"
      style={{
        background:
          'radial-gradient(ellipse 85% 65% at 50% 42%, #0d2440 0%, #071426 52%, #030812 100%)',
      }}
    >
      {videoReady === 'video' ? (
        <video
          ref={videoRef}
          src="/intro.mp4"
          autoPlay
          playsInline
          muted
          onEnded={finish}
          onError={() => setVideoReady('fallback')}
          className="h-full w-full object-cover"
        />
      ) : (
        <>
          {/* Gece stadyumu tribün & ışık huzmesi (spotlight) katmanları */}
          <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
            <div
              className="zm-spotlight-l absolute -top-[20%] left-[8%] h-[130%] w-[36%]"
              style={{
                background:
                  'linear-gradient(180deg, rgba(0,229,255,0.22) 0%, rgba(0,229,255,0.06) 45%, transparent 82%)',
                filter: 'blur(26px)',
                transformOrigin: 'top center',
              }}
            />
            <div
              className="zm-spotlight-r absolute -top-[20%] right-[8%] h-[130%] w-[34%]"
              style={{
                background:
                  'linear-gradient(180deg, rgba(183,255,74,0.16) 0%, rgba(0,229,255,0.05) 45%, transparent 82%)',
                filter: 'blur(28px)',
                transformOrigin: 'top center',
              }}
            />
            {/* Alt stadyum çim ufuk çizgisi parıltısı */}
            <div
              className="absolute inset-x-0 bottom-0 h-[34%]"
              style={{
                background:
                  'radial-gradient(ellipse 75% 100% at 50% 100%, rgba(16,64,62,0.34) 0%, rgba(6,16,32,0.08) 65%, transparent 100%)',
              }}
            />
            <div
              className="absolute inset-0"
              style={{
                boxShadow: 'inset 0 0 120px rgba(2,6,14,0.85)',
              }}
            />
          </div>

          {/* İnce parçacık canvas katmanı */}
          <canvas
            ref={canvasRef}
            aria-hidden
            className="pointer-events-none absolute inset-0 h-full w-full"
          />

          {/* Merkez logo sahnesi */}
          <div className="absolute inset-0 flex items-center justify-center p-6">
            {/* Aşama 1: 0.0–1.3s ZEPHYR STUDIO + turkuaz shine sweep */}
            <div
              ref={studioRef}
              className="pointer-events-none absolute flex flex-col items-center justify-center"
              style={{ opacity: 0, willChange: 'transform, opacity' }}
            >
              <div
                className="relative overflow-hidden"
                style={{
                  WebkitMaskImage: 'radial-gradient(closest-side, #000 70%, transparent 100%)',
                  maskImage: 'radial-gradient(closest-side, #000 70%, transparent 100%)',
                }}
              >
                <img
                  src="/brand/zephyr-studio.jpg"
                  alt="Zephyr Studio"
                  draggable={false}
                  style={{
                    width: 'min(74vw, 56vh, 430px)',
                    height: 'min(74vw, 56vh, 430px)',
                    objectFit: 'contain',
                    mixBlendMode: 'lighten',
                  }}
                />
                {!reduced && (
                  <div
                    aria-hidden
                    className="zm-shine-sweep pointer-events-none absolute inset-y-0 left-0 w-[42%]"
                    style={{
                      background:
                        'linear-gradient(90deg, transparent 0%, rgba(0,229,255,0.48) 50%, transparent 100%)',
                    }}
                  />
                )}
              </div>
              <span className="mt-1 font-display text-[11px] sm:text-xs uppercase tracking-[0.42em] text-[#00e5ff]/80">
                Presents
              </span>
            </div>

            {/* Aşama 2: 1.3–2.8s ZEPHYR MANAGER 27 ana logosu */}
            <div
              ref={gameRef}
              className="pointer-events-none absolute flex flex-col items-center justify-center"
              style={{ opacity: 0, willChange: 'transform, opacity' }}
            >
              <div className="relative flex items-center justify-center">
                <div
                  aria-hidden
                  className="absolute inset-0 rounded-full"
                  style={{
                    background:
                      'radial-gradient(circle, rgba(0,229,255,0.22) 0%, rgba(183,255,74,0.08) 42%, transparent 70%)',
                    filter: 'blur(22px)',
                    transform: 'scale(1.12)',
                  }}
                />
                <img
                  src="/brand/zephyr-manager.jpg"
                  alt="Zephyr Manager 27"
                  draggable={false}
                  className="relative"
                  style={{
                    width: 'min(76vw, 56vh, 450px)',
                    height: 'min(76vw, 56vh, 450px)',
                    objectFit: 'contain',
                    mixBlendMode: 'lighten',
                    WebkitMaskImage: 'radial-gradient(closest-side, #000 72%, transparent 100%)',
                    maskImage: 'radial-gradient(closest-side, #000 72%, transparent 100%)',
                  }}
                />
              </div>

              <div className="-mt-6 sm:-mt-10 flex flex-col items-center gap-2">
                <div className="flex items-center gap-2.5">
                  <span className="h-px w-8 bg-gradient-to-r from-transparent to-[#00e5ff]/70" />
                  <span className="font-display text-lg sm:text-xl font-bold tracking-[0.26em] text-[#b7ff4a]">
                    27
                  </span>
                  <span className="h-px w-8 bg-gradient-to-l from-transparent to-[#00e5ff]/70" />
                </div>
                <span className="font-mono-num text-[11px] sm:text-xs tracking-[0.28em] text-slate-300/85">
                  v{APP_VERSION}
                </span>
              </div>
            </div>
          </div>

          {/* Alt ince yükleme çizgisi */}
          <div
            aria-hidden
            className="pointer-events-none fixed left-1/2 -translate-x-1/2 bottom-[max(76px,calc(env(safe-area-inset-bottom,0px)+66px))] sm:bottom-[max(30px,calc(env(safe-area-inset-bottom,0px)+18px))]"
            style={{
              width: 'min(62vw, 320px)',
            }}
          >
            <div className="h-[3px] w-full overflow-hidden rounded-full bg-white/10">
              <div
                ref={barFillRef}
                className="h-full w-full origin-left rounded-full"
                style={{
                  transform: 'scaleX(0)',
                  background: 'linear-gradient(90deg, #00e5ff 0%, #b7ff4a 100%)',
                  boxShadow: '0 0 10px rgba(0,229,255,0.55)',
                  willChange: 'transform',
                }}
              />
            </div>
          </div>
        </>
      )}

      {/* Sağ altta sade Atla butonu */}
      <button
        type="button"
        data-testid="splash-skip-button"
        onClick={handleSkipClick}
        onPointerDown={(e) => {
          e.stopPropagation();
          finish();
        }}
        className="fixed z-10 min-h-[44px] min-w-[76px] px-4 py-2 rounded-xl border border-white/15 bg-[#081322]/75 backdrop-blur-md text-xs font-display font-semibold tracking-wider text-slate-200 hover:border-[#00e5ff]/60 hover:text-white active:scale-95 transition-all cursor-pointer"
        style={{
          bottom: 'max(18px, calc(env(safe-area-inset-bottom, 0px) + 12px))',
          right: 'max(18px, calc(env(safe-area-inset-right, 0px) + 12px))',
        }}
      >
        Atla
      </button>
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
                    age={manager.age}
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
