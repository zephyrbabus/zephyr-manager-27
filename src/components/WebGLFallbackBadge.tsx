import React from 'react';
import { Language } from '../engine/types';

interface WebGLFallbackBadgeProps {
  language?: Language;
  className?: string;
}

export const WebGLFallbackBadge: React.FC<WebGLFallbackBadgeProps> = ({
  language = 'tr',
  className = 'top-3 right-3',
}) => {
  const isEn = language === 'en';
  return (
    <div
      data-testid="webgl-2d-fallback-badge"
      role="status"
      aria-live="polite"
      className={`pointer-events-none absolute z-30 inline-flex items-center gap-1.5 rounded-full border border-[#00e5ff]/35 bg-[#080d11]/88 px-3 py-1 text-[11px] font-medium text-cyan-100 shadow-[0_0_16px_rgba(0,229,255,0.16)] backdrop-blur-md ${className}`}
    >
      <span className="h-1.5 w-1.5 rounded-full bg-[#00e5ff] animate-pulse shrink-0" />
      <span>
        {isEn
          ? 'Running in 2D mode (WebGL unavailable)'
          : 'WebGL desteklenmediği için 2D modda çalışıyor'}
      </span>
    </div>
  );
};
