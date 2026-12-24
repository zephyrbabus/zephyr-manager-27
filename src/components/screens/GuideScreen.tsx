import React, { memo, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  ChevronLeft,
  ChevronRight,
  Cookie,
  FileText,
  Search,
  ShieldCheck,
  Sparkles,
  X,
} from 'lucide-react';
import stadiumNightBackdrop from '../../assets/images/stadium_night_backdrop_1796653154748.jpg';
import { soundEngine } from '../../engine/audio';
import {
  filterGuideSections,
  GUIDE_SECTIONS,
  GuideSectionData,
  GuideWatermarkId,
  stepGuideSelection,
} from '../../engine/guideData';
import type { LegalDocTab } from '../../engine/legalConsent';
import { Language } from '../../engine/types';

export interface GuideScreenProps {
  language: Language;
  onBack?: () => void;
  onOpenLegal?: (tab: LegalDocTab) => void;
  fullScreen?: boolean;
}

/** Orijinal Zephyr Manager kalkanlı Z logosunu açık kitap ikonu içinde sunar */
const GuideHeaderBookLogo: React.FC = () => (
  <div className="relative w-12 h-12 sm:w-14 sm:h-14 shrink-0 flex items-center justify-center">
    <div
      aria-hidden="true"
      className="absolute inset-0 rounded-2xl bg-[#22d3ee]/18 blur-md"
    />
    <svg
      width="54"
      height="54"
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className="relative drop-shadow-[0_0_12px_rgba(34,211,238,0.45)]"
    >
      {/* Açık kitap gövdesi */}
      <path
        d="M10 14C10 11.8 11.8 10 14 10H32V52H15C12.2 52 10 54 10 56V14Z"
        fill="#071B2E"
        stroke="#22D3EE"
        strokeWidth="2.4"
        strokeLinejoin="round"
      />
      <path
        d="M54 14C54 11.8 52.2 10 50 10H32V52H49C51.8 52 54 54 54 56V14Z"
        fill="#061626"
        stroke="#22D3EE"
        strokeWidth="2.4"
        strokeLinejoin="round"
      />
      <path d="M13 55H51" stroke="#38BDF8" strokeWidth="2" strokeLinecap="round" strokeOpacity="0.6" />
      {/* Orijinal Zephyr Z-kalkan silüeti (BrandArt ile birebir uyumlu) */}
      <g transform="translate(18, 13) scale(0.233)">
        <path
          d="M60 8L106 24V64C106 92.5 85.8 115.2 60 126C34.2 115.2 14 92.5 14 64V24L60 8Z"
          fill="#061224"
          stroke="#22D3EE"
          strokeWidth="6.5"
          strokeLinejoin="round"
        />
        <path
          d="M32 42H85L44 82H76C84 82 90 77 90 70.5C90 65 85.5 61 80 61C75.5 61 72 64.2 72 68.2"
          stroke="#00E5FF"
          strokeWidth="7.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path d="M27 54H58" stroke="#00E5FF" strokeWidth="5.5" strokeLinecap="round" />
        <path d="M29 66H49" stroke="#00E5FF" strokeOpacity="0.82" strokeWidth="4.8" strokeLinecap="round" />
      </g>
    </svg>
  </div>
);

/** Kart sol ana ikonları (7 kategoriye özel keskin cyan vektörler) */
const GuideCategoryIcon: React.FC<{ id: string }> = memo(({ id }) => {
  const common = 'w-10 h-10 sm:w-11 sm:h-11 text-[#22d3ee] drop-shadow-[0_0_10px_rgba(34,211,238,0.45)] shrink-0';
  switch (id) {
    case 'PITCH':
      return (
        <svg viewBox="0 0 48 48" fill="none" className={common} aria-hidden="true">
          <rect x="9" y="8" width="30" height="34" rx="3" stroke="currentColor" strokeWidth="2.3" fill="#072235" />
          <path d="M18 8V6a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v2" stroke="currentColor" strokeWidth="2.3" />
          <circle cx="17" cy="18" r="2.2" fill="currentColor" />
          <circle cx="31" cy="18" r="2.2" fill="currentColor" />
          <circle cx="24" cy="27" r="2.2" stroke="currentColor" strokeWidth="2" />
          <path d="M17 34l6-6m2 0l6 6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
          <path d="M29 19l2.5-2.5M19 19l-2.5-2.5" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
        </svg>
      );
    case 'MATCH':
      return (
        <svg viewBox="0 0 48 48" fill="none" className={common} aria-hidden="true">
          <path d="M6 17h10M4 24h10M7 31h9" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeOpacity="0.7" />
          <circle cx="28" cy="24" r="13.5" fill="#072235" stroke="currentColor" strokeWidth="2.4" />
          <polygon points="28,17 33.5,21 31.4,27.5 24.6,27.5 22.5,21" fill="currentColor" fillOpacity="0.9" />
          <path d="M28 17v-6M33.5 21l6-2M31.4 27.5l4.2 5.2M24.6 27.5l-4.2 5.2M22.5 21l-6-2" stroke="currentColor" strokeWidth="1.7" />
        </svg>
      );
    case 'TRANSFERS':
      return (
        <svg viewBox="0 0 48 48" fill="none" className={common} aria-hidden="true">
          <rect x="8" y="6" width="22" height="19" rx="2.5" fill="#072235" stroke="currentColor" strokeWidth="2.2" />
          <text x="13" y="19" fill="currentColor" fontSize="11" fontWeight="800" fontFamily="sans-serif">$</text>
          <path d="M21 12h6M21 17h6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
          <path
            d="M11 33l7-6 6 4 6-4 7 6-5 6-4-3-4 4-4-4-4 3-5-6z"
            fill="#072235"
            stroke="currentColor"
            strokeWidth="2.1"
            strokeLinejoin="round"
          />
        </svg>
      );
    case 'CLUB':
      return (
        <svg viewBox="0 0 48 48" fill="none" className={common} aria-hidden="true">
          <rect x="6" y="16" width="26" height="20" rx="3" fill="#072235" stroke="currentColor" strokeWidth="2.3" />
          <path d="M14 16v-3a2 2 0 0 1 2-2h6a2 2 0 0 1 2 2v3" stroke="currentColor" strokeWidth="2.2" />
          <path d="M19 21v10M14 26h10" stroke="currentColor" strokeWidth="2.8" strokeLinecap="round" />
          <circle cx="35" cy="34" r="7" fill="#072235" stroke="currentColor" strokeWidth="2.1" />
          <path d="M35 27v-3h7" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
    case 'CAREER':
      return (
        <svg viewBox="0 0 48 48" fill="none" className={common} aria-hidden="true">
          <path d="M13 10h16v10a8 8 0 0 1-16 0V10z" fill="#072235" stroke="currentColor" strokeWidth="2.3" />
          <path d="M13 13H9a3 3 0 0 0 0 6h4M29 13h4a3 3 0 0 1 0 6h-4" stroke="currentColor" strokeWidth="2" />
          <path d="M21 28v7M15 35h12" stroke="currentColor" strokeWidth="2.3" strokeLinecap="round" />
          <circle cx="34" cy="32" r="8.5" fill="#072235" stroke="currentColor" strokeWidth="2" />
          <ellipse cx="34" cy="32" rx="4" ry="8.5" stroke="currentColor" strokeWidth="1.5" />
          <path d="M25.8 32h16.4" stroke="currentColor" strokeWidth="1.5" />
        </svg>
      );
    case 'STUDIO':
      return (
        <svg viewBox="0 0 48 48" fill="none" className={common} aria-hidden="true">
          <path d="M16 14l3-4h10l3 4h5a3 3 0 0 1 3 3v13a3 3 0 0 1-3 3H11a3 3 0 0 1-3-3V17a3 3 0 0 1 3-3h5z" fill="#072235" stroke="currentColor" strokeWidth="2.2" />
          <circle cx="24" cy="23.5" r="5.5" stroke="currentColor" strokeWidth="2.2" />
          <path d="M24 33v9M19 42l5-9 5 9" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
    case 'LICENSE':
    default:
      return (
        <svg viewBox="0 0 48 48" fill="none" className={common} aria-hidden="true">
          <path
            d="M24 6l15 5.5V23c0 10-6.5 17.5-15 21-8.5-3.5-15-11-15-21V11.5L24 6z"
            fill="#072235"
            stroke="currentColor"
            strokeWidth="2.4"
            strokeLinejoin="round"
          />
          <path d="M17.5 23.5l4.2 4.2 8.8-9.2" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
          <circle cx="37" cy="35" r="4.5" fill="#072235" stroke="currentColor" strokeWidth="2" />
          <path d="M33.5 38.5L27 45m2.5-2.5l2 2" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
        </svg>
      );
  }
});
GuideCategoryIcon.displayName = 'GuideCategoryIcon';

/** Kart sağ tarafındaki kategoriye özel yarı saydam teknik illüstrasyon (filigran) */
const GuideWatermarkIllustration: React.FC<{ watermark: GuideWatermarkId }> = memo(({ watermark }) => {
  switch (watermark) {
    case 'PITCH_2D':
      return (
        <svg viewBox="0 0 120 74" fill="none" className="w-20 sm:w-[88px] h-14 text-[#38bdf8]" aria-hidden="true">
          <rect x="6" y="6" width="108" height="62" rx="2" stroke="currentColor" strokeWidth="1.4" strokeOpacity="0.55" />
          <line x1="60" y1="6" x2="60" y2="68" stroke="currentColor" strokeWidth="1.3" strokeOpacity="0.55" />
          <circle cx="60" cy="37" r="11" stroke="currentColor" strokeWidth="1.3" strokeOpacity="0.55" />
          <circle cx="60" cy="37" r="1.8" fill="currentColor" fillOpacity="0.6" />
          <rect x="6" y="21" width="16" height="32" stroke="currentColor" strokeWidth="1.3" strokeOpacity="0.55" />
          <rect x="98" y="21" width="16" height="32" stroke="currentColor" strokeWidth="1.3" strokeOpacity="0.55" />
          <rect x="6" y="29" width="6" height="16" stroke="currentColor" strokeWidth="1.2" strokeOpacity="0.45" />
          <rect x="108" y="29" width="6" height="16" stroke="currentColor" strokeWidth="1.2" strokeOpacity="0.45" />
          <circle cx="36" cy="22" r="2.2" fill="currentColor" fillOpacity="0.45" />
          <circle cx="36" cy="52" r="2.2" fill="currentColor" fillOpacity="0.45" />
          <circle cx="76" cy="37" r="2.2" fill="currentColor" fillOpacity="0.45" />
        </svg>
      );
    case 'TACTICAL_RADAR':
      return (
        <svg viewBox="0 0 92 92" fill="none" className="w-16 sm:w-[72px] h-16 text-[#22d3ee]" aria-hidden="true">
          <circle cx="46" cy="46" r="38" stroke="currentColor" strokeWidth="1.3" strokeOpacity="0.48" />
          <circle cx="46" cy="46" r="26" stroke="currentColor" strokeWidth="1.2" strokeOpacity="0.42" />
          <circle cx="46" cy="46" r="14" stroke="currentColor" strokeWidth="1.2" strokeOpacity="0.42" />
          <line x1="8" y1="46" x2="84" y2="46" stroke="currentColor" strokeWidth="1.1" strokeOpacity="0.35" />
          <line x1="46" y1="8" x2="46" y2="84" stroke="currentColor" strokeWidth="1.1" strokeOpacity="0.35" />
          <path d="M46 46L76 22A38 38 0 0 1 83 46H46Z" fill="currentColor" fillOpacity="0.16" />
          <circle cx="62" cy="30" r="2.8" fill="currentColor" fillOpacity="0.8" />
          <circle cx="31" cy="57" r="2.2" fill="currentColor" fillOpacity="0.55" />
        </svg>
      );
    case 'TRANSFER_CHART':
      return (
        <svg viewBox="0 0 96 86" fill="none" className="w-16 sm:w-[72px] h-16 text-[#22d3ee]" aria-hidden="true">
          <rect x="20" y="28" width="9" height="16" rx="1.5" fill="currentColor" fillOpacity="0.28" />
          <rect x="33" y="21" width="9" height="23" rx="1.5" fill="currentColor" fillOpacity="0.38" />
          <rect x="46" y="13" width="9" height="31" rx="1.5" fill="currentColor" fillOpacity="0.48" />
          <path d="M16 30L37 16L58 6" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeOpacity="0.72" />
          <path d="M51 6h7v7" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" strokeOpacity="0.72" />
          <path
            d="M17 62l10-9 10 6 10-6 10 9-7 8-6-4-7 6-7-6-6 4-7-8z"
            fill="currentColor"
            fillOpacity="0.25"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeOpacity="0.6"
            strokeLinejoin="round"
          />
        </svg>
      );
    case 'ECG_DISK':
      return (
        <svg viewBox="0 0 92 92" fill="none" className="w-16 sm:w-[72px] h-16 text-[#22d3ee]" aria-hidden="true">
          <path
            d="M10 26h16l5-14 7 24 6-16 4 6h28"
            stroke="currentColor"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeOpacity="0.68"
          />
          <rect x="24" y="48" width="40" height="36" rx="3.5" fill="currentColor" fillOpacity="0.18" stroke="currentColor" strokeWidth="1.8" strokeOpacity="0.65" />
          <rect x="32" y="48" width="22" height="12" fill="currentColor" fillOpacity="0.32" />
          <rect x="32" y="67" width="24" height="17" rx="1.5" fill="currentColor" fillOpacity="0.28" />
        </svg>
      );
    case 'TROPHY_18':
      return (
        <div className="flex flex-col items-center justify-center text-[#22d3ee]/75 select-none" aria-hidden="true">
          <svg viewBox="0 0 76 62" fill="none" className="w-14 sm:w-16 h-12">
            <path d="M22 8h32v18a16 16 0 0 1-32 0V8z" fill="currentColor" fillOpacity="0.22" stroke="currentColor" strokeWidth="2" />
            <path d="M22 13h-7a5 5 0 0 0 0 10h7M54 13h7a5 5 0 0 1 0 10h-7" stroke="currentColor" strokeWidth="2" />
            <path d="M38 42v10M27 52h22" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" />
            <path d="M38 15l2.3 4.8 5.2.7-3.8 3.6.9 5.2-4.6-2.5-4.6 2.5.9-5.2-3.8-3.6 5.2-.7L38 15z" fill="currentColor" fillOpacity="0.55" />
          </svg>
          <span className="font-display font-black text-sm sm:text-[15px] tracking-wider text-[#38bdf8]/85 leading-none mt-0.5 tabular-nums">
            18 LİG
          </span>
        </div>
      );
    case 'WIREFRAME_CAMERA':
      return (
        <svg viewBox="0 0 108 78" fill="none" className="w-20 sm:w-[88px] h-14 text-[#22d3ee]" aria-hidden="true">
          {/* Wireframe kafa */}
          <ellipse cx="74" cy="36" rx="18" ry="23" stroke="currentColor" strokeWidth="1.3" strokeOpacity="0.48" />
          <ellipse cx="74" cy="36" rx="10" ry="23" stroke="currentColor" strokeWidth="1.1" strokeOpacity="0.38" />
          <line x1="56" y1="28" x2="92" y2="28" stroke="currentColor" strokeWidth="1.1" strokeOpacity="0.38" />
          <line x1="56" y1="40" x2="92" y2="40" stroke="currentColor" strokeWidth="1.1" strokeOpacity="0.38" />
          <path d="M58 66c4-8 28-8 32 0" stroke="currentColor" strokeWidth="1.3" strokeOpacity="0.45" />
          {/* Kamera */}
          <rect x="14" y="42" width="38" height="26" rx="4" fill="#06192b" fillOpacity="0.8" stroke="currentColor" strokeWidth="1.8" strokeOpacity="0.72" />
          <path d="M24 42l3-5h12l3 5" stroke="currentColor" strokeWidth="1.6" strokeOpacity="0.7" />
          <circle cx="33" cy="55" r="7.5" stroke="currentColor" strokeWidth="1.8" strokeOpacity="0.75" />
          <circle cx="33" cy="55" r="3" fill="currentColor" fillOpacity="0.4" />
        </svg>
      );
    case 'FULL_SEAL':
    default:
      return (
        <svg viewBox="0 0 112 96" fill="none" className="w-20 sm:w-[88px] h-16 text-[#22d3ee]" aria-hidden="true">
          <circle cx="56" cy="48" r="36" stroke="currentColor" strokeWidth="1.8" strokeOpacity="0.48" strokeDasharray="4 2" />
          <circle cx="56" cy="48" r="28" stroke="currentColor" strokeWidth="1.1" strokeOpacity="0.4" />
          <rect x="10" y="38" width="92" height="20" rx="3" fill="#061B2E" fillOpacity="0.92" stroke="currentColor" strokeWidth="1.7" strokeOpacity="0.72" />
          <text
            x="56"
            y="51.5"
            textAnchor="middle"
            fill="currentColor"
            fillOpacity="0.95"
            fontSize="9.8"
            fontWeight="800"
            letterSpacing="0.7"
            fontFamily="sans-serif"
          >
            ZEPHYR-FULL
          </text>
          <text
            x="56"
            y="29"
            textAnchor="middle"
            fill="currentColor"
            fillOpacity="0.62"
            fontSize="6"
            fontWeight="700"
            letterSpacing="1"
            fontFamily="sans-serif"
          >
            RESMİ LİSANS
          </text>
          <text
            x="56"
            y="71"
            textAnchor="middle"
            fill="currentColor"
            fillOpacity="0.62"
            fontSize="6"
            fontWeight="700"
            letterSpacing="1"
            fontFamily="sans-serif"
          >
            2026-2027
          </text>
        </svg>
      );
  }
});
GuideWatermarkIllustration.displayName = 'GuideWatermarkIllustration';

interface GuideCardProps {
  section: GuideSectionData;
  language: Language;
  selected: boolean;
  onSelect: (id: string) => void;
  onOpenDetail: (section: GuideSectionData) => void;
}

const GuideCard: React.FC<GuideCardProps> = memo(({ section, language, selected, onSelect, onOpenDetail }) => {
  const tr = language === 'tr';
  const title = tr ? section.titleTr : section.titleEn;
  const badge = tr ? section.badgeTr : section.badgeEn;
  const bullets = tr ? section.bulletsTr : section.bulletsEn;

  return (
    <button
      type="button"
      data-testid={`guide-card-${section.id}`}
      aria-pressed={selected}
      onMouseEnter={() => onSelect(section.id)}
      onFocus={() => onSelect(section.id)}
      onClick={() => {
        onSelect(section.id);
        onOpenDetail(section);
        soundEngine.playClick();
      }}
      className={`group relative w-full text-left rounded-xl bg-[rgba(8,24,38,0.75)] backdrop-blur-md border px-3.5 py-2.5 sm:px-4 sm:py-2.5 flex items-center justify-between gap-2.5 sm:gap-3 transition-all duration-150 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#00e5ff] ${
        selected
          ? 'border-[#22d3ee] shadow-[0_0_24px_rgba(34,211,238,0.28),inset_0_0_22px_rgba(34,211,238,0.08)]'
          : 'border-[#22d3ee]/40 hover:border-[#22d3ee] hover:shadow-[0_0_20px_rgba(34,211,238,0.22)]'
      }`}
    >
      {/* Taktiksel köşe vurguları */}
      <span aria-hidden="true" className="pointer-events-none absolute top-0 left-0 w-3 h-3 border-t-2 border-l-2 border-[#22d3ee] rounded-tl-xl opacity-85" />
      <span aria-hidden="true" className="pointer-events-none absolute top-0 right-0 w-3 h-3 border-t-2 border-r-2 border-[#22d3ee] rounded-tr-xl opacity-85" />
      <span aria-hidden="true" className="pointer-events-none absolute bottom-0 left-0 w-3 h-3 border-b-2 border-l-2 border-[#22d3ee] rounded-bl-xl opacity-85" />
      <span aria-hidden="true" className="pointer-events-none absolute bottom-0 right-0 w-3 h-3 border-b-2 border-r-2 border-[#22d3ee] rounded-br-xl opacity-85" />

      {/* Sol: Parlayan Cyan Ana İkon */}
      <div className="self-center flex items-center justify-center w-10 sm:w-11 shrink-0">
        <GuideCategoryIcon id={section.id} />
      </div>

      {/* Orta: Başlık + Rozet + Maddeler */}
      <div className="min-w-0 flex-1 space-y-1">
        <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
          <h3 className="font-display font-extrabold text-[12.5px] sm:text-[13.5px] tracking-wide text-white uppercase leading-tight">
            {title}
          </h3>
          <span className="inline-flex items-center px-1.5 py-0.5 rounded bg-[#0c2d48]/95 border border-[#22d3ee]/55 text-[#38bdf8] font-display font-bold text-[9.5px] tracking-[0.07em] uppercase whitespace-nowrap shrink-0">
            {badge}
          </span>
        </div>

        <ul className="space-y-0.5 text-[10.5px] sm:text-[11px] text-[#cbd5e1] leading-[1.35]">
          {bullets.map((bullet, idx) => (
            <li key={idx} className="flex items-start gap-1.5">
              <span aria-hidden="true" className="text-[#22d3ee] font-bold mt-[0.5px] shrink-0">•</span>
              <span>{bullet}</span>
            </li>
          ))}
        </ul>
      </div>

      {/* Sağ: Kategoriye Özel Yarı Saydam Filigran + Detay Oku */}
      <div className="hidden sm:flex items-center gap-1.5 shrink-0">
        <div className="opacity-75 group-hover:opacity-100 transition-opacity">
          <GuideWatermarkIllustration watermark={section.watermark} />
        </div>
        <ChevronRight
          aria-hidden="true"
          className={`w-4 h-4 transition-transform duration-150 ${
            selected
              ? 'text-[#00e5ff] translate-x-0.5'
              : 'text-[#22d3ee]/70 group-hover:text-[#00e5ff] group-hover:translate-x-0.5'
          }`}
        />
      </div>

      <div className="sm:hidden shrink-0">
        <ChevronRight aria-hidden="true" className="w-4 h-4 text-[#22d3ee]" />
      </div>
    </button>
  );
});
GuideCard.displayName = 'GuideCard';

export const GuideScreen: React.FC<GuideScreenProps> = ({
  language,
  onBack,
  onOpenLegal,
  fullScreen = false,
}) => {
  const tr = language === 'tr';
  const [search, setSearch] = useState('');
  const [selectedId, setSelectedId] = useState<string | null>(GUIDE_SECTIONS[0].id);
  const [detailSection, setDetailSection] = useState<GuideSectionData | null>(null);
  const searchInputRef = useRef<HTMLInputElement | null>(null);

  const filteredSections = useMemo(
    () => filterGuideSections(GUIDE_SECTIONS, search, language),
    [search, language]
  );

  // Masaüstünde arama yokken 01-04 sol, 05-07 sağ; filtrelenmişse iki sütuna dengeli böl
  const { leftColumn, rightColumn } = useMemo(() => {
    if (!search.trim()) {
      return {
        leftColumn: filteredSections.filter((s) => s.column === 'LEFT'),
        rightColumn: filteredSections.filter((s) => s.column === 'RIGHT'),
      };
    }
    const splitAt = Math.ceil(filteredSections.length / 2);
    return {
      leftColumn: filteredSections.slice(0, splitAt),
      rightColumn: filteredSections.slice(splitAt),
    };
  }, [filteredSections, search]);

  const orderedVisibleIds = useMemo(
    () => [...leftColumn, ...rightColumn].map((s) => s.id),
    [leftColumn, rightColumn]
  );

  // Filtre değiştiğinde seçili kartı güncel listede tut
  useEffect(() => {
    if (orderedVisibleIds.length === 0) {
      setSelectedId(null);
      return;
    }
    if (!selectedId || !orderedVisibleIds.includes(selectedId)) {
      setSelectedId(orderedVisibleIds[0]);
    }
  }, [orderedVisibleIds, selectedId]);

  const openAdjacentDetail = useCallback(
    (dir: -1 | 1) => {
      if (!detailSection || orderedVisibleIds.length === 0) return;
      const idx = orderedVisibleIds.indexOf(detailSection.id);
      const nextIdx =
        idx < 0
          ? 0
          : (idx + dir + orderedVisibleIds.length) % orderedVisibleIds.length;
      const nextSec = GUIDE_SECTIONS.find((s) => s.id === orderedVisibleIds[nextIdx]);
      if (nextSec) {
        soundEngine.playClick();
        setSelectedId(nextSec.id);
        setDetailSection(nextSec);
      }
    },
    [detailSection, orderedVisibleIds]
  );

  const stateRef = useRef({
    search,
    selectedId,
    detailSection,
    orderedVisibleIds,
    onBack,
  });
  stateRef.current = { search, selectedId, detailSection, orderedVisibleIds, onBack };

  // Klavye kısayolları: F (arama), Esc (kapat/geri), Ok tuşları (kart gezintisi), Enter (detay modalı)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const {
        search: curSearch,
        selectedId: curSelectedId,
        detailSection: curDetail,
        orderedVisibleIds: curIds,
        onBack: curOnBack,
      } = stateRef.current;

      const target = e.target as HTMLElement | null;
      const isTyping =
        target instanceof HTMLInputElement ||
        target instanceof HTMLTextAreaElement ||
        target instanceof HTMLSelectElement ||
        Boolean(target?.isContentEditable);

      // Harici modallar (Yasal Politika / Geri Bildirim vb.) açıkken GuideScreen kısayolları araya girmesin
      const externalDialogOpen =
        !curDetail && typeof document !== 'undefined' && Boolean(document.querySelector('[role="dialog"]'));
      if (externalDialogOpen) return;

      if (e.key === 'Escape') {
        if (curDetail) {
          e.preventDefault();
          soundEngine.playClick();
          stateRef.current.detailSection = null;
          setDetailSection(null);
          return;
        }
        if (curSearch.trim().length > 0) {
          e.preventDefault();
          stateRef.current.search = '';
          setSearch('');
          return;
        }
        if (curOnBack) {
          e.preventDefault();
          curOnBack();
        }
        return;
      }

      if (curDetail) {
        if (e.key === 'ArrowLeft') {
          e.preventDefault();
          openAdjacentDetail(-1);
        } else if (e.key === 'ArrowRight') {
          e.preventDefault();
          openAdjacentDetail(1);
        }
        return;
      }

      if ((e.key === 'f' || e.key === 'F') && !e.ctrlKey && !e.metaKey && !e.altKey) {
        if (!isTyping) {
          e.preventDefault();
          searchInputRef.current?.focus();
          searchInputRef.current?.select();
        }
        return;
      }

      if (isTyping) return;

      if (
        e.key === 'ArrowUp' ||
        e.key === 'ArrowDown' ||
        e.key === 'ArrowLeft' ||
        e.key === 'ArrowRight'
      ) {
        const nextId = stepGuideSelection(curIds, curSelectedId, e.key);
        if (nextId) {
          e.preventDefault();
          stateRef.current.selectedId = nextId;
          setSelectedId(nextId);
        }
        return;
      }

      if (e.key === 'Enter' && curSelectedId) {
        // Başka bir buton odaklanmışsa (örn. Geri Dön veya Yasal link) onun kendi click'i çalışsın
        if (
          target instanceof HTMLButtonElement &&
          !target.dataset.testid?.startsWith('guide-card-')
        ) {
          return;
        }
        const match = GUIDE_SECTIONS.find((s) => s.id === curSelectedId);
        if (match) {
          e.preventDefault();
          soundEngine.playClick();
          stateRef.current.detailSection = match;
          setDetailSection(match);
        }
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [openAdjacentDetail]);

  const containerRootClass = fullScreen
    ? 'relative min-h-[100dvh] w-full flex flex-col justify-between overflow-x-hidden bg-[#040c14] text-slate-100 select-none'
    : 'relative rounded-2xl overflow-hidden border border-[#22d3ee]/35 bg-[#040c14] text-slate-100 flex flex-col justify-between';

  return (
    <div className={containerRootClass}>
      {/* Arka Plan: Gece Stadyumu, Projektörler, Çim Işıması & Koyu Vignette */}
      <img
        src={stadiumNightBackdrop}
        alt=""
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 w-full h-full object-cover opacity-55"
        style={fullScreen ? undefined : { position: 'absolute' }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#040c14]/90 via-[#0a1d2b]/72 to-[#040c14]/95"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top_left,rgba(34,211,238,0.18),transparent_42%),radial-gradient(ellipse_at_top_right,rgba(56,189,248,0.22),transparent_45%),radial-gradient(ellipse_at_bottom,rgba(34,211,238,0.16),rgba(16,185,129,0.06)_34%,transparent_70%)]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_center,transparent_38%,rgba(2,7,14,0.78)_100%)]"
      />

      {/* İçerik Alanı */}
      <div className="relative z-10 flex-1 w-full max-w-[1440px] mx-auto px-4 sm:px-7 pt-3.5 sm:pt-4 pb-3 flex flex-col justify-between">
        <div>
          {/* Üst Bar (Header) */}
          <header className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 pb-3.5">
            <div className="flex flex-wrap items-center gap-3.5 sm:gap-4">
              {onBack && (
                <button
                  type="button"
                  onClick={onBack}
                  className="min-h-[38px] px-4 py-1.5 rounded-lg bg-[#071a2c]/90 hover:bg-[#0c2740] border border-[#22d3ee]/60 hover:border-[#00e5ff] shadow-[0_0_16px_rgba(34,211,238,0.2)] text-xs sm:text-sm font-display font-bold text-white inline-flex items-center gap-2 transition-all cursor-pointer whitespace-nowrap shrink-0 [clip-path:polygon(10px_0%,100%_0%,100%_calc(100%-10px),calc(100%-10px)_100%,0%_100%,0%_10px)]"
                >
                  <ArrowLeft className="w-4 h-4 text-[#22d3ee] shrink-0" />
                  <span>{tr ? 'Ana Menüye Dön' : 'Back to Main Menu'}</span>
                </button>
              )}

              <div className="flex items-center gap-3 min-w-0">
                <GuideHeaderBookLogo />
                <div className="min-w-0">
                  <h1 className="font-display font-black text-xl sm:text-2xl lg:text-[26px] tracking-wide uppercase leading-tight">
                    <span className="text-white">ZEPHYR MANAGER </span>
                    <span className="text-[#22d3ee] drop-shadow-[0_0_14px_rgba(34,211,238,0.45)]">
                      {tr ? '27 OYUN KILAVUZU' : '27 GAME GUIDE'}
                    </span>
                  </h1>
                  <p className="text-xs text-[#cbd5e1]">
                    {tr
                      ? 'Oyunun tüm özelliklerini ve detaylarını keşfedin.'
                      : 'Explore every system, tactical view, and career rule.'}
                  </p>
                </div>
              </div>
            </div>

            {/* Sağ: Kılavuzda ara... + Dinamik Kategori Rozeti */}
            <div className="relative w-full lg:w-[330px] shrink-0">
              <Search
                aria-hidden="true"
                className="w-4 h-4 text-[#22d3ee]/80 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
              />
              <input
                ref={searchInputRef}
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                aria-label={tr ? 'Kılavuzda ara' : 'Search guide'}
                placeholder={tr ? 'Kılavuzda ara...' : 'Search guide...'}
                className="w-full min-h-[42px] pl-10 pr-28 py-2 rounded-xl bg-[#071828]/85 backdrop-blur-md border border-[#22d3ee]/45 focus:border-[#00e5ff] focus:outline-none focus:shadow-[0_0_18px_rgba(34,211,238,0.24)] text-xs sm:text-sm text-white placeholder:text-slate-400 transition-all"
              />
              <div className="absolute right-2 top-1/2 -translate-y-1/2 flex items-center gap-1.5">
                {search.length > 0 && (
                  <button
                    type="button"
                    onClick={() => setSearch('')}
                    aria-label={tr ? 'Aramayı temizle' : 'Clear search'}
                    className="p-1 rounded-md text-slate-400 hover:text-white cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
                <span
                  data-testid="guide-category-count"
                  className="px-2.5 py-1 rounded-md bg-[#0b273e]/95 border border-[#22d3ee]/45 text-[#7dd3fc] font-display font-bold text-[10px] tracking-[0.08em] uppercase tabular-nums whitespace-nowrap"
                >
                  {filteredSections.length} {tr ? 'KATEGORİ' : 'TOPICS'}
                </span>
              </div>
            </div>
          </header>

          {/* Ana İçerik: 2 Sütunlu 7 Kart Gridi */}
          <main>
            {filteredSections.length === 0 ? (
              <div className="rounded-xl bg-[rgba(8,24,38,0.78)] backdrop-blur-md border border-[#22d3ee]/40 p-10 text-center space-y-3 my-6">
                <Search className="w-8 h-8 text-[#22d3ee] mx-auto" />
                <div className="font-display font-bold text-base text-white">
                  {tr ? 'Eşleşen kılavuz maddesi bulunamadı' : 'No matching guide topics found'}
                </div>
                <p className="text-xs text-[#cbd5e1]">
                  {tr
                    ? 'Arama terimini değiştirebilir veya filtreyi sıfırlayarak 7 kategoriyi yeniden görüntüleyebilirsiniz.'
                    : 'Try another search keyword or clear the filter to restore all 7 categories.'}
                </p>
                <button
                  type="button"
                  onClick={() => setSearch('')}
                  className="px-4 py-2 rounded-lg bg-[#22d3ee] text-[#04101a] font-display font-bold text-xs cursor-pointer"
                >
                  {tr ? 'Aramayı Temizle' : 'Reset Search'}
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-3 items-start">
                {/* Sol Sütun (01–04) */}
                <div className="flex flex-col gap-2.5">
                  {leftColumn.map((sec) => (
                    <GuideCard
                      key={sec.id}
                      section={sec}
                      language={language}
                      selected={selectedId === sec.id}
                      onSelect={setSelectedId}
                      onOpenDetail={setDetailSection}
                    />
                  ))}
                </div>

                {/* Sağ Sütun (05–07) */}
                <div className="flex flex-col gap-2.5">
                  {rightColumn.map((sec) => (
                    <GuideCard
                      key={sec.id}
                      section={sec}
                      language={language}
                      selected={selectedId === sec.id}
                      onSelect={setSelectedId}
                      onOpenDetail={setDetailSection}
                    />
                  ))}
                </div>
              </div>
            )}
          </main>
        </div>
      </div>

      {/* Alt Bar (Footer) */}
      <footer className="relative z-10 w-full border-t border-[#22d3ee]/25 bg-[#040c14]/90 backdrop-blur-md px-4 sm:px-8 py-2.5">
        <div className="max-w-[1400px] mx-auto flex flex-col sm:flex-row items-center justify-between gap-2 text-[11px] text-slate-300">
          {/* Sol: Yasal Bağlantılar */}
          {onOpenLegal ? (
            <nav
              aria-label={tr ? 'Yasal politikalar' : 'Legal policies'}
              className="flex flex-wrap items-center justify-center sm:justify-start gap-x-3 gap-y-1"
            >
              <button
                type="button"
                onClick={() => onOpenLegal('terms')}
                className="inline-flex items-center gap-1.5 hover:text-[#22d3ee] transition-colors cursor-pointer whitespace-nowrap py-0.5"
              >
                <FileText className="w-3.5 h-3.5 text-slate-500" />
                <span>{tr ? 'Kullanım Şartları' : 'Terms of Use'}</span>
              </button>
              <span aria-hidden="true" className="text-slate-600">|</span>
              <button
                type="button"
                onClick={() => onOpenLegal('privacy')}
                className="inline-flex items-center gap-1.5 hover:text-[#22d3ee] transition-colors cursor-pointer whitespace-nowrap py-0.5"
              >
                <ShieldCheck className="w-3.5 h-3.5 text-slate-500" />
                <span>{tr ? 'Gizlilik Politikası' : 'Privacy Policy'}</span>
              </button>
              <span aria-hidden="true" className="text-slate-600">|</span>
              <button
                type="button"
                onClick={() => onOpenLegal('cookies')}
                className="inline-flex items-center gap-1.5 hover:text-[#22d3ee] transition-colors cursor-pointer whitespace-nowrap py-0.5"
              >
                <Cookie className="w-3.5 h-3.5 text-slate-500" />
                <span>{tr ? 'Çerez Politikası' : 'Cookie Policy'}</span>
              </button>
            </nav>
          ) : (
            <div className="text-[11px] text-slate-400">
              {tr ? 'Zephyr Manager 27 · Taktiksel Kılavuz' : 'Zephyr Manager 27 · Tactical Manual'}
            </div>
          )}

          {/* Sağ: Tuş Rozetli Kısayol Göstergesi (yalnızca masaüstü) */}
          <div className="zm-kbd-only items-center gap-3 text-[11px] text-slate-200 whitespace-nowrap">
            <div className="inline-flex items-center gap-1.5">
              <kbd className="px-2 py-0.5 rounded bg-[#081c2e] border border-[#22d3ee]/45 font-mono-num text-[10px] font-bold text-[#7dd3fc]">
                Esc
              </kbd>
              <span>{tr ? 'Ana Menüye Dön' : 'Back to Main Menu'}</span>
            </div>
            <span aria-hidden="true" className="text-slate-600">|</span>
            <div className="inline-flex items-center gap-1.5">
              <kbd className="px-2 py-0.5 rounded bg-[#081c2e] border border-[#22d3ee]/45 font-mono-num text-[10px] font-bold text-[#7dd3fc]">
                Enter
              </kbd>
              <span>{tr ? 'Detay Gör' : 'View Detail'}</span>
            </div>
            <span aria-hidden="true" className="text-slate-600">|</span>
            <div className="inline-flex items-center gap-1.5">
              <kbd className="px-2 py-0.5 rounded bg-[#081c2e] border border-[#22d3ee]/45 font-mono-num text-[10px] font-bold text-[#7dd3fc]">
                F
              </kbd>
              <span>{tr ? 'Kılavuzda Ara' : 'Search Guide'}</span>
            </div>
          </div>
        </div>
      </footer>

      {/* Detay Modalı */}
      {detailSection && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="guide-detail-modal-title"
          className="fixed inset-0 z-[90] bg-black/80 backdrop-blur-sm flex items-center justify-center pt-[max(0.75rem,env(safe-area-inset-top))] pb-[max(0.75rem,env(safe-area-inset-bottom))] pl-[max(0.75rem,env(safe-area-inset-left))] pr-[max(0.75rem,env(safe-area-inset-right))] sm:p-4"
          onClick={(e) => {
            if (e.target === e.currentTarget) {
              soundEngine.playClick();
              setDetailSection(null);
            }
          }}
        >
          <div className="relative w-full max-w-2xl rounded-2xl bg-[#071828]/95 border border-[#22d3ee]/65 shadow-[0_0_45px_rgba(34,211,238,0.24)] p-5 sm:p-7 space-y-5 text-slate-100">
            <span aria-hidden="true" className="pointer-events-none absolute top-0 left-0 w-4 h-4 border-t-2 border-l-2 border-[#00e5ff] rounded-tl-2xl" />
            <span aria-hidden="true" className="pointer-events-none absolute top-0 right-0 w-4 h-4 border-t-2 border-r-2 border-[#00e5ff] rounded-tr-2xl" />
            <span aria-hidden="true" className="pointer-events-none absolute bottom-0 left-0 w-4 h-4 border-b-2 border-l-2 border-[#00e5ff] rounded-bl-2xl" />
            <span aria-hidden="true" className="pointer-events-none absolute bottom-0 right-0 w-4 h-4 border-b-2 border-r-2 border-[#00e5ff] rounded-br-2xl" />

            <div className="flex items-start justify-between gap-4 border-b border-[#22d3ee]/20 pb-4">
              <div className="flex items-center gap-3.5 min-w-0">
                <GuideCategoryIcon id={detailSection.id} />
                <div className="min-w-0">
                  <span className="inline-flex items-center px-2 py-0.5 rounded bg-[#0c2d48] border border-[#22d3ee]/50 text-[#38bdf8] font-display font-bold text-[10px] tracking-[0.08em] uppercase mb-1">
                    {tr ? detailSection.badgeTr : detailSection.badgeEn}
                  </span>
                  <h2
                    id="guide-detail-modal-title"
                    className="font-display font-extrabold text-base sm:text-xl text-white uppercase tracking-wide"
                  >
                    {tr ? detailSection.titleTr : detailSection.titleEn}
                  </h2>
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  setDetailSection(null);
                }}
                data-zm-close="true"
                aria-label={tr ? 'Detayı Kapat' : 'Close Detail'}
                className="zm-touch-close rounded-lg bg-[#04101a] border border-[#22d3ee]/35 hover:border-[#00e5ff] text-slate-300 hover:text-white cursor-pointer shrink-0"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-4 max-h-[60vh] overflow-y-auto pr-1">
              <p className="text-xs sm:text-sm text-[#cbd5e1] leading-relaxed">
                {tr ? detailSection.detailSummaryTr : detailSection.detailSummaryEn}
              </p>

              <div className="rounded-xl bg-[#04101c]/90 border border-[#22d3ee]/25 p-4 space-y-2">
                <div className="font-display font-bold text-xs tracking-wider uppercase text-[#22d3ee]">
                  {tr ? 'Temel Sistem Kuralları' : 'Core System Mechanics'}
                </div>
                <ul className="space-y-2 text-xs sm:text-[13px] text-slate-200 leading-relaxed">
                  {(tr ? detailSection.bulletsTr : detailSection.bulletsEn).map((b, i) => (
                    <li key={i} className="flex items-start gap-2.5">
                      <span aria-hidden="true" className="text-[#22d3ee] font-bold mt-0.5">•</span>
                      <span>{b}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="rounded-xl bg-[#061c2c]/85 border border-[#b7ff4a]/30 p-4 space-y-2">
                <div className="font-display font-bold text-xs tracking-wider uppercase text-[#b7ff4a] flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>{tr ? 'Menajer Taktik İpuçları' : 'Manager Pro Tips'}</span>
                </div>
                <ul className="space-y-1.5 text-xs text-[#cbd5e1] leading-relaxed">
                  {(tr ? detailSection.proTipsTr : detailSection.proTipsEn).map((tip, i) => (
                    <li key={i} className="flex items-start gap-2">
                      <span aria-hidden="true" className="text-[#b7ff4a] font-bold mt-0.5">›</span>
                      <span>{tip}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-[#22d3ee]/20">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => openAdjacentDetail(-1)}
                  className="min-h-[40px] px-3.5 py-2 rounded-lg bg-[#04101a] border border-[#22d3ee]/35 hover:border-[#00e5ff] text-xs font-semibold text-slate-200 inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <ChevronLeft className="w-4 h-4 text-[#22d3ee]" />
                  <span>{tr ? 'Önceki' : 'Previous'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => openAdjacentDetail(1)}
                  className="min-h-[40px] px-3.5 py-2 rounded-lg bg-[#04101a] border border-[#22d3ee]/35 hover:border-[#00e5ff] text-xs font-semibold text-slate-200 inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <span>{tr ? 'Sonraki' : 'Next'}</span>
                  <ChevronRight className="w-4 h-4 text-[#22d3ee]" />
                </button>
              </div>

              <button
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  setDetailSection(null);
                }}
                className="min-h-[40px] px-5 py-2 rounded-lg bg-[#22d3ee] hover:bg-[#38bdf8] text-[#04101a] font-display font-extrabold text-xs cursor-pointer"
              >
                {tr ? 'Kapat (Esc)' : 'Close (Esc)'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
