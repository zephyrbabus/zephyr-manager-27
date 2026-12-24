import { Capacitor } from '@capacitor/core';

export type InputMode = 'mouse' | 'touch';

export interface InputEnvironment {
  isNativeApp: boolean;
  hoverFine: boolean;
  hasTouchPoints: boolean;
  viewportWidth: number;
}

/**
 * Klavye/fare ipuçlarının yalnızca gerçek masaüstü ekranlarda görünmesi için
 * ortamı değerlendirir (APK, dokunmatik cihaz veya dar ekranda 'touch' döner).
 */
export function resolveInputMode(env: InputEnvironment): InputMode {
  if (env.isNativeApp) return 'touch';
  if (env.viewportWidth < 768) return 'touch';
  if (!env.hoverFine) return 'touch';
  if (env.hasTouchPoints && !env.hoverFine) return 'touch';
  return 'mouse';
}

export function applyInputModeAttributes(): InputMode {
  if (typeof window === 'undefined' || typeof document === 'undefined') {
    return 'mouse';
  }
  const isNativeApp = Capacitor.isNativePlatform();
  const hoverFine =
    typeof window.matchMedia === 'function'
      ? window.matchMedia('(hover: hover) and (pointer: fine)').matches
      : true;
  const hasTouchPoints =
    (typeof navigator !== 'undefined' && navigator.maxTouchPoints > 0) ||
    'ontouchstart' in window;
  const mode = resolveInputMode({
    isNativeApp,
    hoverFine,
    hasTouchPoints,
    viewportWidth: window.innerWidth,
  });

  const root = document.documentElement;
  root.dataset.inputMode = mode;
  root.dataset.nativeApp = isNativeApp ? 'true' : 'false';
  return mode;
}

export function initInputModeObserver(): () => void {
  if (typeof window === 'undefined') return () => {};
  applyInputModeAttributes();

  const onResize = () => {
    applyInputModeAttributes();
  };
  window.addEventListener('resize', onResize, { passive: true });

  const mq =
    typeof window.matchMedia === 'function'
      ? window.matchMedia('(hover: hover) and (pointer: fine)')
      : null;
  const onMqChange = () => {
    applyInputModeAttributes();
  };
  mq?.addEventListener?.('change', onMqChange);

  const onFirstTouch = () => {
    if (!window.matchMedia?.('(hover: hover) and (pointer: fine)').matches) {
      document.documentElement.dataset.inputMode = 'touch';
    }
  };
  window.addEventListener('touchstart', onFirstTouch, { passive: true });

  return () => {
    window.removeEventListener('resize', onResize);
    mq?.removeEventListener?.('change', onMqChange);
    window.removeEventListener('touchstart', onFirstTouch);
  };
}
