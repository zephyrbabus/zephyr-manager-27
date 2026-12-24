import React, { useEffect } from 'react';
import { X } from 'lucide-react';
import { APP_VERSION, CHANGELOG } from '../config/changelog';
import { appStorage } from '../engine/appStorage';

const SEEN_KEY = 'zm27_last_seen_version';

interface WhatsNewModalProps {
  language: 'tr' | 'en' | string;
  /** Controlled mode: only shown when user explicitly opens the changelog badge/button. */
  open?: boolean;
  onClose?: () => void;
}

/** Sürüm notlarını kullanıcı tıkladığında açar; ana menüde otomatik açılıp tıklamaları engellemez. */
export const WhatsNewModal: React.FC<WhatsNewModalProps> = ({
  language,
  open = false,
  onClose,
}) => {
  const tr = language === 'tr';

  const close = () => {
    try {
      appStorage.setItem(SEEN_KEY, APP_VERSION);
    } catch {
      /* depolama dolu: bu oturum için kapat */
    }
    onClose?.();
  };

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' || e.key === 'Enter') close();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  if (!open) return null;
  const lang = tr ? 'tr' : 'en';

  return (
    <div
      className="fixed inset-0 z-[60] flex items-center justify-center bg-black/75 pt-[max(0.75rem,env(safe-area-inset-top))] pb-[max(0.75rem,env(safe-area-inset-bottom))] pl-[max(0.75rem,env(safe-area-inset-left))] pr-[max(0.75rem,env(safe-area-inset-right))] sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label={tr ? 'Sürüm Notları' : "What's new"}
      onClick={close}
    >
      <div
        className="flex max-h-full min-h-0 w-full max-w-lg flex-col overflow-hidden rounded-2xl border border-white/10 bg-[#0d141b] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="shrink-0 flex items-center justify-between gap-3 border-b border-white/10 px-4 sm:px-5 py-2.5">
          <div className="flex items-baseline gap-2.5 min-w-0">
            <h2 className="font-display text-lg font-bold text-white truncate">
              {tr ? 'Sürüm Notları' : "What's new"}
            </h2>
            <span className="font-mono-num text-xs text-[#b7ff4a] shrink-0">v{APP_VERSION}</span>
          </div>
          <button
            type="button"
            data-zm-close="true"
            onClick={close}
            aria-label={tr ? 'Kapat' : 'Close'}
            className="zm-touch-close shrink-0 rounded-lg bg-[#080d11] border border-white/15 text-slate-300 hover:text-white hover:border-[#b7ff4a]/50 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
        <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain touch-pan-y px-5 py-4 space-y-4">
          {CHANGELOG.map((en) => (
            <section key={en.version} className="pb-3 border-b border-white/5 last:border-b-0 last:pb-0">
              <div className="mb-2 flex items-baseline gap-2">
                <h3 className="text-sm font-semibold text-[#00e5ff]">{en.title[lang]}</h3>
                <span className="font-mono-num text-[10px] text-slate-400">v{en.version}</span>
                {en.date && (
                  <span className="font-mono-num text-[10px] text-slate-500">· {en.date}</span>
                )}
              </div>
              <ul className="list-disc space-y-1.5 pl-4 text-xs leading-relaxed text-slate-300">
                {en.items.map((it) => (
                  <li key={it.tr}>{it[lang]}</li>
                ))}
              </ul>
            </section>
          ))}
        </div>
        <div className="shrink-0 border-t border-white/10 bg-[#0a1016] px-5 py-3.5">
          <button
            type="button"
            onClick={close}
            autoFocus
            className="w-full min-h-[44px] cursor-pointer rounded-xl bg-[#b7ff4a] py-2.5 font-display text-sm font-bold text-[#080d11] hover:bg-[#c8ff70]"
          >
            {tr ? 'Kapat' : 'Close'}
          </button>
        </div>
      </div>
    </div>
  );
};
