import React, { useEffect, useRef, useState } from 'react';

interface TappableStatBadgeProps {
  text: string;
  label: string;
  className?: string;
  borderClassName?: string;
}

/**
 * Masaüstünde hover tooltip (`title`) gösterir; dokunmatik/mobil cihazlarda
 * dokununca aynı bilgiyi kısa bir popover olarak açar. Satır tıklamasını engeller.
 */
export const TappableStatBadge: React.FC<TappableStatBadgeProps> = ({
  text,
  label,
  className = '',
  borderClassName = 'border-slate-500/60',
}) => {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    if (!open) return;
    const timer = window.setTimeout(() => setOpen(false), 2600);
    const onOutside = (e: PointerEvent) => {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener('pointerdown', onOutside);
    return () => {
      window.clearTimeout(timer);
      document.removeEventListener('pointerdown', onOutside);
    };
  }, [open]);

  return (
    <span ref={rootRef} className="relative inline-flex items-center">
      <button
        type="button"
        title={label}
        aria-label={label}
        aria-expanded={open}
        onClick={(e) => {
          e.stopPropagation();
          setOpen((v) => !v);
        }}
        className={`inline-flex items-center cursor-help border-b border-dotted ${borderClassName} bg-transparent p-0 font-inherit text-inherit leading-inherit touch-manipulation focus:outline-none focus-visible:ring-1 focus-visible:ring-[#00e5ff] rounded-xs ${className}`}
      >
        {text}
      </button>
      {open && (
        <span
          role="tooltip"
          className="absolute bottom-full left-0 sm:left-1/2 sm:-translate-x-1/2 z-[120] mb-1.5 whitespace-nowrap rounded-lg border border-[#00e5ff]/45 bg-[#091522]/98 px-2.5 py-1 text-[11px] font-medium text-slate-100 shadow-[0_8px_24px_rgba(0,0,0,0.65)] pointer-events-none"
        >
          {label}
        </span>
      )}
    </span>
  );
};
