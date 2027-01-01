import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Activity, ArrowLeftRight, Check, Shield, Tag, X } from 'lucide-react';
import { soundEngine } from '../../engine/audio';
import {
  formatGoalAssistLabel,
  formatNationalityLabel,
  formatRoleLabel,
} from '../../engine/displayFormat';
import { TappableStatBadge } from '../TappableStatBadge';
import { formatMoney, getPlayerDisplayName } from '../../engine/hardcoreRules';
import { getPlayerTrainingFocusOptions, TRAINING_FOCUS_META } from '../../engine/trainingSystem';
import {
  createLoanListing,
  createTransferListing,
  LOAN_PLAYING_TIME_LABELS,
  SQUAD_STATUS_EFFECT_META,
  SQUAD_STATUS_META,
} from '../../engine/transferMarketSystem';
import {
  Club,
  Language,
  LicenseMode,
  LoanPlayingTime,
  Player,
  PlayerLoanListing,
  PlayerSquadStatus,
  PlayerTransferListing,
  PositionGroup,
} from '../../engine/types';
import { PlayerAvatarSvg } from '../BrandArt';

interface SquadScreenProps {
  club: Club;
  licenseMode: LicenseMode;
  language: Language;
  currentWeek?: number;
  recoveryUsedThisWeek: boolean;
  onUpdateTraining: (playerId: string, focus: Player['trainingFocus']) => void;
  onTeamRecoverySession: () => void;
  onUpdatePlayerMarketStatus?: (
    playerId: string,
    status: PlayerSquadStatus,
    transferListing?: PlayerTransferListing | null,
    loanListing?: PlayerLoanListing | null
  ) => void;
}

type BuyClauseMode = 'NONE' | 'OPTIONAL' | 'MANDATORY';
type SquadSortKey = 'shirtNumber' | 'age' | 'ovr' | 'condition' | 'marketValue' | 'weeklyWage';
type SortDir = 'asc' | 'desc';

export const SquadScreen: React.FC<SquadScreenProps> = ({
  club,
  licenseMode,
  language,
  currentWeek = 1,
  recoveryUsedThisWeek,
  onUpdateTraining,
  onTeamRecoverySession,
  onUpdatePlayerMarketStatus,
}) => {
  const tr = language === 'tr';
  const [filter, setFilter] = useState<'ALL' | PositionGroup>('ALL');
  const [sortKey, setSortKey] = useState<SquadSortKey | null>(null);
  const [sortDir, setSortDir] = useState<SortDir>('desc');
  const [selectedPlayerId, setSelectedPlayerId] = useState<string | null>(null);

  // Inline Transfer / Loan configuration state inside modal
  const [expandedPanel, setExpandedPanel] = useState<'TRANSFER' | 'LOAN' | null>(null);
  const [askPrice, setAskPrice] = useState<number>(1_000_000);
  const [negotiable, setNegotiable] = useState<boolean>(true);
  const [tradeable, setTradeable] = useState<boolean>(false);

  const [loanDuration, setLoanDuration] = useState<'HALF_SEASON' | 'FULL_SEASON'>('FULL_SEASON');
  const [loanWageSharePct, setLoanWageSharePct] = useState<number>(70);
  const [loanFee, setLoanFee] = useState<number>(0);
  const [buyClauseMode, setBuyClauseMode] = useState<BuyClauseMode>('NONE');
  const [buyOptionPrice, setBuyOptionPrice] = useState<number>(0);
  const [minPlayingTime, setMinPlayingTime] = useState<LoanPlayingTime>('ROTATION');

  const handleSort = useCallback(
    (key: SquadSortKey) => {
      soundEngine.playClick();
      if (sortKey === key) {
        setSortDir((d) => (d === 'desc' ? 'asc' : 'desc'));
      } else {
        setSortKey(key);
        setSortDir(key === 'shirtNumber' || key === 'age' ? 'asc' : 'desc');
      }
    },
    [sortKey]
  );

  const filtered = useMemo(() => {
    const base = club.players.filter((p) => filter === 'ALL' || p.positionGroup === filter);
    if (!sortKey) return base;
    const dir = sortDir === 'asc' ? 1 : -1;
    const valOf = (p: Player): number => {
      switch (sortKey) {
        case 'shirtNumber':
          return p.rawShirtNumber === null ? Number.POSITIVE_INFINITY : p.shirtNumber;
        case 'age':
          return p.rawAge === null ? Number.POSITIVE_INFINITY : p.age;
        case 'ovr':
          return p.ovr;
        case 'condition':
          return p.condition;
        case 'marketValue':
          return p.marketValue;
        case 'weeklyWage':
          return p.weeklyWage;
      }
    };
    return [...base].sort((a, b) => {
      const av = valOf(a);
      const bv = valOf(b);
      if (av === bv) return b.ovr - a.ovr;
      if (!Number.isFinite(av)) return 1;
      if (!Number.isFinite(bv)) return -1;
      return (av - bv) * dir;
    });
  }, [club.players, filter, sortKey, sortDir]);

  const sortArrow = (key: SquadSortKey) =>
    sortKey === key ? (
      <span className="ml-1 text-[10px] text-[#b7ff4a]" aria-hidden="true">
        {sortDir === 'asc' ? '▲' : '▼'}
      </span>
    ) : null;

  const ariaSortFor = (key: SquadSortKey): 'ascending' | 'descending' | 'none' =>
    sortKey === key ? (sortDir === 'asc' ? 'ascending' : 'descending') : 'none';

  const selectedPlayer = club.players.find((p) => p.id === selectedPlayerId) ?? null;

  // Sync draft form values whenever selected player changes
  useEffect(() => {
    if (!selectedPlayer) {
      setExpandedPanel(null);
      return;
    }
    const baseVal = Math.max(100_000, selectedPlayer.marketValue);
    setAskPrice(selectedPlayer.transferListing?.askingPrice ?? Math.round(baseVal * 1.05));
    setNegotiable(selectedPlayer.transferListing?.negotiable ?? true);
    setTradeable(selectedPlayer.transferListing?.tradeable ?? false);

    setLoanDuration(selectedPlayer.loanListing?.duration ?? 'FULL_SEASON');
    setLoanWageSharePct(selectedPlayer.loanListing?.wageSharePct ?? 70);
    setLoanFee(selectedPlayer.loanListing?.loanFee ?? Math.round(baseVal * 0.08));
    if (selectedPlayer.loanListing?.buyOptionPrice && selectedPlayer.loanListing.buyOptionPrice > 0) {
      setBuyClauseMode(selectedPlayer.loanListing.buyMandatory ? 'MANDATORY' : 'OPTIONAL');
      setBuyOptionPrice(selectedPlayer.loanListing.buyOptionPrice);
    } else {
      setBuyClauseMode('NONE');
      setBuyOptionPrice(Math.round(baseVal * 1.15));
    }
    setMinPlayingTime(selectedPlayer.loanListing?.minPlayingTime ?? 'ROTATION');

    if (selectedPlayer.squadStatus === 'TRANSFER_LISTED') {
      setExpandedPanel('TRANSFER');
    } else if (selectedPlayer.squadStatus === 'LOAN_LISTED') {
      setExpandedPanel('LOAN');
    } else {
      setExpandedPanel(null);
    }
  }, [selectedPlayerId]); // eslint-disable-line react-hooks/exhaustive-deps

  // Close player detail modal on Escape
  useEffect(() => {
    if (!selectedPlayer) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        setSelectedPlayerId(null);
      }
    };
    window.addEventListener('keydown', onKeyDown, true);
    return () => window.removeEventListener('keydown', onKeyDown, true);
  }, [selectedPlayer]);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-display font-bold text-2xl text-white">
            {tr ? 'Kadro & Oyuncu Detayları' : 'Squad & Player Profiles'}
          </h2>
          <p className="text-xs text-slate-400 mt-0.5">
            {tr
              ? 'Her oyuncunun kendine özgü tipi, morali ve antrenman odağı vardır.'
              : 'Every player has distinct appearance, morale, and training focus.'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            disabled={recoveryUsedThisWeek}
            onClick={() => {
              soundEngine.playSuccess();
              onTeamRecoverySession();
            }}
            className="px-3.5 py-2 rounded-lg bg-[#111b21] hover:bg-[#b7ff4a] hover:text-[#080d11] disabled:opacity-45 border border-[#b7ff4a]/40 text-xs font-display font-bold text-[#b7ff4a] flex items-center gap-1.5 cursor-pointer transition-colors"
          >
            <Activity className="w-3.5 h-3.5" />
            <span>
              {recoveryUsedThisWeek
                ? tr
                  ? 'Bu Hafta Yenilenme Yapıldı'
                  : 'Recovery Completed'
                : tr
                ? 'Haftalık Kondisyon & Moral Kampı (+6)'
                : 'Team Recovery Session (+6)'}
            </span>
          </button>

          <div className="flex items-center gap-1 p-1 rounded-lg bg-[#111b21] border border-white/10">
            {(['ALL', 'GK', 'DEF', 'MID', 'FWD'] as const).map((pos) => (
              <button
                key={pos}
                type="button"
                onClick={() => setFilter(pos)}
                className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors cursor-pointer ${
                  filter === pos ? 'bg-[#b7ff4a] text-[#080d11] font-bold' : 'text-slate-300 hover:text-white'
                }`}
              >
                {pos === 'ALL'
                  ? tr ? 'Tümü' : 'All'
                  : tr
                  ? pos === 'GK' ? 'KL' : pos === 'DEF' ? 'DEF' : pos === 'MID' ? 'ORT' : 'FOR'
                  : pos}
              </button>
            ))}
          </div>
        </div>
      </div>

      {(licenseMode === 'FULL_LICENSE' &&
        (club.coachStatus === 'VACANT' || club.coachStatus === 'INTERIM' || club.clubNote || club.clubStatus === 'WITHDRAWN_RELEGATED' || club.clubStatus === 'RELEGATED_AMATEUR' || club.squadDataLimited)) && (
        <div className="rounded-xl bg-[#111b21] border border-amber-500/30 px-4 py-3 text-xs space-y-1.5">
          <div className="flex flex-wrap items-center gap-2">
            {club.clubStatus === 'WITHDRAWN_RELEGATED' && (
              <span className="px-2 py-0.5 rounded bg-red-500/15 border border-red-500/40 text-[10px] font-bold text-red-300">
                {tr ? 'Ligden Çekildi / Düşürüldü' : 'Withdrawn / Relegated'}
              </span>
            )}
            {club.clubStatus === 'RELEGATED_AMATEUR' && (
              <span className="px-2 py-0.5 rounded bg-red-500/15 border border-red-500/40 text-[10px] font-bold text-red-300">
                {tr ? 'Amatör Lige Düşürüldü' : 'Relegated to Amateur'}
              </span>
            )}
            {club.squadDataLimited && (
              <span className="px-2 py-0.5 rounded bg-amber-500/15 border border-amber-500/40 text-[10px] font-bold text-amber-300">
                {tr
                  ? `Kadro verisi sınırlı (${club.players.length} oyuncu)`
                  : `Limited squad data (${club.players.length})`}
              </span>
            )}
            {club.coachStatus === 'VACANT' && (
              <span className="text-amber-300 font-semibold">
                {tr ? 'Teknik Direktör: ' : 'Head Coach: '}
                {club.caretaker
                  ? tr
                    ? `Boşta (Geçici: ${club.caretaker})`
                    : `Vacant (Caretaker: ${club.caretaker})`
                  : tr
                  ? 'Boşta'
                  : 'Vacant'}
              </span>
            )}
            {club.coachStatus === 'INTERIM' && club.realCoach && (
              <span className="inline-flex items-center gap-1.5 text-slate-200 font-semibold">
                <span>
                  <span className="text-slate-400 font-normal">{tr ? 'Teknik Direktör: ' : 'Head Coach: '}</span>
                  {club.realCoach}
                </span>
                <span className="px-1.5 py-0.5 rounded bg-amber-500/15 border border-amber-500/40 text-[10px] font-bold text-amber-300 leading-none">
                  {tr ? 'Geçici' : 'Interim'}
                </span>
              </span>
            )}
          </div>
          {club.clubNote && <p className="text-slate-300 leading-relaxed">{club.clubNote}</p>}
        </div>
      )}

      <div className="rounded-xl bg-[#111b21] border border-white/10 overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="border-b border-white/10 text-xs text-slate-400">
              <th className="py-3 px-4" aria-sort={ariaSortFor('shirtNumber')}>
                <button
                  type="button"
                  onClick={() => handleSort('shirtNumber')}
                  className={`inline-flex items-center cursor-pointer transition-colors hover:text-white ${
                    sortKey === 'shirtNumber' ? 'text-[#b7ff4a] font-bold' : ''
                  }`}
                >
                  <span>#</span>
                  {sortArrow('shirtNumber')}
                </button>
              </th>
              <th className="py-3 px-3">{tr ? 'Mevki' : 'Pos'}</th>
              <th className="py-3 px-4">{tr ? 'Oyuncu' : 'Player'}</th>
              <th className="py-3 px-3 text-right font-mono-num" aria-sort={ariaSortFor('age')}>
                <button
                  type="button"
                  onClick={() => handleSort('age')}
                  className={`inline-flex items-center justify-end cursor-pointer transition-colors hover:text-white ${
                    sortKey === 'age' ? 'text-[#b7ff4a] font-bold' : ''
                  }`}
                >
                  <span>{tr ? 'Yaş' : 'Age'}</span>
                  {sortArrow('age')}
                </button>
              </th>
              <th
                className="py-3 px-3 text-right font-mono-num"
                title={tr ? 'Güncel Güç / Potansiyel (Gelişim Tavanı)' : 'Current Rating / Potential Ceiling'}
                aria-label={tr ? 'Güç ve Potansiyel' : 'Rating and Potential'}
                aria-sort={ariaSortFor('ovr')}
              >
                <button
                  type="button"
                  onClick={() => handleSort('ovr')}
                  className={`inline-flex items-center justify-end cursor-pointer transition-colors hover:text-white ${
                    sortKey === 'ovr' ? 'text-[#b7ff4a] font-bold' : ''
                  }`}
                >
                  <span>{tr ? 'GÜÇ / POT' : 'OVR / POT'}</span>
                  {sortArrow('ovr')}
                </button>
              </th>
              <th className="py-3 px-4" aria-sort={ariaSortFor('condition')}>
                <button
                  type="button"
                  onClick={() => handleSort('condition')}
                  className={`inline-flex items-center cursor-pointer transition-colors hover:text-white ${
                    sortKey === 'condition' ? 'text-[#b7ff4a] font-bold' : ''
                  }`}
                >
                  <span>{tr ? 'Kondisyon / Moral' : 'Cond / Morale'}</span>
                  {sortArrow('condition')}
                </button>
              </th>
              <th className="py-3 px-3 text-right font-mono-num" aria-sort={ariaSortFor('marketValue')}>
                <button
                  type="button"
                  onClick={() => handleSort('marketValue')}
                  className={`inline-flex items-center justify-end cursor-pointer transition-colors hover:text-white ${
                    sortKey === 'marketValue' ? 'text-[#b7ff4a] font-bold' : ''
                  }`}
                >
                  <span>{tr ? 'Değer' : 'Value'}</span>
                  {sortArrow('marketValue')}
                </button>
              </th>
              <th className="py-3 px-4 text-right font-mono-num" aria-sort={ariaSortFor('weeklyWage')}>
                <button
                  type="button"
                  onClick={() => handleSort('weeklyWage')}
                  className={`inline-flex items-center justify-end cursor-pointer transition-colors hover:text-white ${
                    sortKey === 'weeklyWage' ? 'text-[#b7ff4a] font-bold' : ''
                  }`}
                >
                  <span>{tr ? 'Maaş' : 'Wage'}</span>
                  {sortArrow('weeklyWage')}
                </button>
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/5">
            {filtered.length === 0 && (
              <tr>
                <td colSpan={8} className="py-8 px-4 text-center text-xs text-slate-400">
                  {club.squadDataLimited
                    ? tr
                      ? 'Kadro verisi sınırlı — bu filtrede kayıtlı oyuncu bulunmuyor.'
                      : 'Limited squad data — no players found for this filter.'
                    : tr
                    ? 'Bu filtrede oyuncu bulunmuyor.'
                    : 'No players match this filter.'}
                </td>
              </tr>
            )}
            {filtered.map((p) => (
              <tr
                key={p.id}
                onClick={() => setSelectedPlayerId(p.id)}
                className="hover:bg-white/[0.04] cursor-pointer transition-colors"
              >
                <td className="py-3 px-4 font-mono-num text-slate-400">
                  {p.rawShirtNumber === null ? '-' : p.shirtNumber}
                </td>
                <td className="py-3 px-3 font-mono-num font-bold text-[#00e5ff]">
                  {p.rawPos === null ? '-' : formatRoleLabel(p.naturalRole, tr)}
                </td>
                <td className="py-3 px-4">
                  <div className="flex items-center gap-3">
                    <PlayerAvatarSvg
                      appearance={p.appearance}
                      shirtColor={club.primaryColor}
                      accentColor={club.accentColor}
                      size={36}
                    />
                    <div>
                      <div className="font-medium text-white flex flex-wrap items-center gap-1.5">
                        <span>{getPlayerDisplayName(p, licenseMode)}</span>
                        {p.isOnLoan && (
                          <span className="text-[10px] font-bold text-[#00e5ff]">[KİRALIK]</span>
                        )}
                        {p.squadStatus && p.squadStatus !== 'AVAILABLE' && (
                          <span
                            className={`px-1.5 py-0.5 rounded border text-[9px] font-bold ${SQUAD_STATUS_META[p.squadStatus].className}`}
                          >
                            {tr ? SQUAD_STATUS_META[p.squadStatus].labelTr : SQUAD_STATUS_META[p.squadStatus].labelEn}
                          </span>
                        )}
                      </div>
                      {p.injuredWeeks > 0 ? (
                        <div className="text-xs text-red-400">
                          {p.injuryName} ({p.injuredWeeks} {tr ? 'hafta' : 'wks'})
                        </div>
                      ) : (
                        <div className="text-[11px] text-slate-400">
                          {formatNationalityLabel(p.nationality, p.realName, tr)} ·{' '}
                          <TappableStatBadge
                            text={`${p.goals}G ${p.assists}A`}
                            label={formatGoalAssistLabel(p.goals, p.assists, tr)}
                          />
                        </div>
                      )}
                    </div>
                  </div>
                </td>
                <td className="py-3 px-3 text-right font-mono-num text-slate-300">
                  {p.rawAge === null ? '-' : p.age}
                </td>
                <td className="py-3 px-3 text-right font-mono-num">
                  <span className="font-bold text-[#b7ff4a]">{p.ovr}</span>
                  <span className="text-slate-500"> / {p.potential}</span>
                </td>
                <td className="py-3 px-4">
                  <div className="flex items-center gap-2">
                    <div className="w-16 h-1.5 rounded bg-[#080d11] overflow-hidden">
                      <div
                        className={`h-full ${
                          p.condition < 60
                            ? 'bg-red-500'
                            : p.condition < 78
                            ? 'bg-amber-400'
                            : 'bg-[#b7ff4a]'
                        }`}
                        style={{ width: `${p.condition}%` }}
                      />
                    </div>
                    <span className="font-mono-num text-xs text-slate-300">%{p.condition}</span>
                    <span className="font-mono-num text-[11px] text-[#00e5ff]">M:{p.morale}</span>
                  </div>
                </td>
                <td className="py-3 px-3 text-right font-mono-num text-slate-200">
                  {p.rawValueEUR === null ? '-' : formatMoney(p.marketValue)}
                </td>
                <td className="py-3 px-4 text-right font-mono-num text-slate-400">{formatMoney(p.weeklyWage)}/hf</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Player Detail Modal — Responsive Fixed Header + Scrollable Body */}
      {selectedPlayer && (() => {
        const focusOptions = getPlayerTrainingFocusOptions(selectedPlayer.positionGroup);
        const currentFocus = selectedPlayer.trainingFocus ?? 'BALANCED';
        const activeFocusMeta = TRAINING_FOCUS_META[currentFocus] ?? TRAINING_FOCUS_META.BALANCED;
        const currentStatus: PlayerSquadStatus = selectedPlayer.squadStatus ?? 'AVAILABLE';
        const statusEffect = SQUAD_STATUS_EFFECT_META[currentStatus];
        const minAsk = Math.max(50_000, Math.round(selectedPlayer.marketValue * 0.5));
        const maxAsk = Math.max(500_000, Math.round(selectedPlayer.marketValue * 2.5));
        const sliderStep = Math.max(25_000, Math.round((maxAsk - minAsk) / 100));

        return (
          <div
            data-testid="player-detail-overlay"
            onClick={(e) => {
              if (e.target === e.currentTarget) setSelectedPlayerId(null);
            }}
            className="fixed inset-0 z-50 bg-black/75 flex items-center justify-center pt-[max(0.75rem,env(safe-area-inset-top))] pb-[max(0.75rem,env(safe-area-inset-bottom))] pl-[max(0.75rem,env(safe-area-inset-left))] pr-[max(0.75rem,env(safe-area-inset-right))] sm:p-4 overflow-y-auto"
          >
            <div
              data-testid="player-detail-modal"
              role="dialog"
              aria-modal="true"
              aria-label={getPlayerDisplayName(selectedPlayer, licenseMode)}
              className="w-full max-w-3xl max-h-[calc(100dvh-2rem)] rounded-xl bg-[#111b21] border border-white/15 shadow-2xl flex flex-col overflow-hidden"
            >
              {/* Fixed Header (always visible on desktop, tablet & short screens) */}
              <div
                data-testid="player-modal-header"
                className="shrink-0 p-4 sm:p-5 border-b border-white/10 bg-[#111b21] flex items-start justify-between gap-3"
              >
                <div className="flex items-center gap-3.5 min-w-0">
                  <div className="shrink-0">
                    <PlayerAvatarSvg
                      appearance={selectedPlayer.appearance}
                      shirtColor={club.primaryColor}
                      accentColor={club.accentColor}
                      size={58}
                    />
                  </div>
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-1.5 text-xs font-mono-num text-[#00e5ff]">
                      <span>
                        #{selectedPlayer.rawShirtNumber === null ? '-' : selectedPlayer.shirtNumber} ·{' '}
                        {selectedPlayer.rawPos === null ? '-' : formatRoleLabel(selectedPlayer.naturalRole, tr)} ·{' '}
                        {formatNationalityLabel(selectedPlayer.nationality, selectedPlayer.realName, tr)}
                      </span>
                      {currentStatus !== 'AVAILABLE' && (
                        <span
                          className={`px-1.5 py-0.5 rounded border text-[10px] font-bold ${SQUAD_STATUS_META[currentStatus].className}`}
                        >
                          {tr ? SQUAD_STATUS_META[currentStatus].labelTr : SQUAD_STATUS_META[currentStatus].labelEn}
                        </span>
                      )}
                    </div>
                    <h3 className="font-display font-bold text-xl sm:text-2xl text-white mt-0.5 truncate">
                      {getPlayerDisplayName(selectedPlayer, licenseMode)}
                    </h3>
                    <p className="text-xs text-slate-300 mt-0.5 font-mono-num">
                      {tr ? 'Yaş' : 'Age'} {selectedPlayer.rawAge === null ? '-' : selectedPlayer.age} · {tr ? 'GÜÇ' : 'OVR'}{' '}
                      <span className="text-[#b7ff4a] font-bold">{selectedPlayer.ovr}</span> / POT {selectedPlayer.potential} ·{' '}
                      {tr ? 'Moral' : 'Morale'} %{selectedPlayer.morale} · {tr ? 'Gelişim' : 'Growth'} %
                      {Math.round(selectedPlayer.growthProgress * 100)}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  data-testid="player-modal-close"
                  data-zm-close="true"
                  onClick={() => setSelectedPlayerId(null)}
                  aria-label={tr ? 'Kapat' : 'Close'}
                  className="zm-touch-close shrink-0 rounded-lg bg-[#080d11] border border-white/10 text-slate-300 hover:text-white hover:border-[#b7ff4a]/50 cursor-pointer transition-colors"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Scrollable Body with Thin Dark Custom Scrollbar & Safe Bottom Padding */}
              <div
                data-testid="player-modal-body"
                className="flex-1 min-h-0 overflow-y-auto overscroll-contain p-4 sm:p-5 pb-6 space-y-4 custom-dark-scroll"
              >
                {selectedPlayer.story && (
                  <div className="p-3 rounded-xl bg-[#080d11] border border-[#b7ff4a]/30 text-xs text-slate-200 leading-relaxed">
                    <div className="font-display font-bold text-[#b7ff4a] mb-1">
                      {tr ? 'Altyapı & Kariyer Hikayesi' : 'Academy Story'}
                    </div>
                    <p>{selectedPlayer.story}</p>
                  </div>
                )}

                {/* Compact 8-Attribute Grid */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
                  {(
                    [
                      ['Hız', 'Pace', selectedPlayer.attributes.pace],
                      ['Şut', 'Shot', selectedPlayer.attributes.shooting],
                      ['Pas', 'Pass', selectedPlayer.attributes.passing],
                      ['Dribling', 'Drib', selectedPlayer.attributes.dribbling],
                      ['Defans', 'Def', selectedPlayer.attributes.defending],
                      ['Fizik', 'Phys', selectedPlayer.attributes.physical],
                      ['Dayanıklılık', 'Stam', selectedPlayer.attributes.stamina],
                      ['Kalecilik', 'GK', selectedPlayer.attributes.goalkeeping],
                    ] as const
                  ).map(([trLabel, enLabel, val]) => (
                    <div
                      key={enLabel}
                      className="px-3 py-2 rounded-lg bg-[#080d11] border border-white/5 flex items-center justify-between gap-2"
                    >
                      <span className="text-slate-400 truncate">{tr ? trLabel : enLabel}</span>
                      <span className="font-mono-num text-base font-bold text-white">{val}</span>
                    </div>
                  ))}
                </div>

                {/* Market & Contract Quick Summary */}
                <div className="grid grid-cols-3 gap-2 text-xs">
                  <div className="px-3 py-2 rounded-lg bg-[#080d11]/80 border border-white/5">
                    <div className="text-[11px] text-slate-400">{tr ? 'Piyasa Değeri' : 'Market Value'}</div>
                    <div className="font-mono-num font-bold text-white mt-0.5">
                      {selectedPlayer.rawValueEUR === null ? '-' : formatMoney(selectedPlayer.marketValue)}
                    </div>
                  </div>
                  <div className="px-3 py-2 rounded-lg bg-[#080d11]/80 border border-white/5">
                    <div className="text-[11px] text-slate-400">{tr ? 'Haftalık Maaş' : 'Weekly Wage'}</div>
                    <div className="font-mono-num font-bold text-slate-200 mt-0.5">
                      {formatMoney(selectedPlayer.weeklyWage)}/hf
                    </div>
                  </div>
                  <div className="px-3 py-2 rounded-lg bg-[#080d11]/80 border border-white/5">
                    <div className="text-[11px] text-slate-400">{tr ? 'Sözleşme / Kondisyon' : 'Contract / Cond'}</div>
                    <div className="font-mono-num font-bold text-[#00e5ff] mt-0.5">
                      {selectedPlayer.contractYears} {tr ? 'yıl' : 'yr'} · %{selectedPlayer.condition}
                    </div>
                  </div>
                </div>

                {/* Localized Training Focus Section */}
                <div className="pt-3.5 border-t border-white/10 space-y-2.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="text-xs font-semibold text-slate-200">
                      {tr ? 'Antrenman Odağı (Zorlu Yavaş Gelişim)' : 'Training Focus (Hardcore Slow Growth)'}
                    </div>
                    {selectedPlayer.positionGroup === 'GK' && (
                      <span className="text-[11px] font-mono-num text-[#00e5ff]">
                        {tr ? 'Kaleciye özel odak aktif' : 'GK focus available'}
                      </span>
                    )}
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
                    {focusOptions.map((f) => {
                      const meta = TRAINING_FOCUS_META[f];
                      const active = currentFocus === f;
                      return (
                        <button
                          key={f}
                          type="button"
                          data-testid={`training-focus-${f}`}
                          onClick={() => {
                            soundEngine.playClick();
                            onUpdateTraining(selectedPlayer.id, f);
                          }}
                          className={`px-2.5 py-2 rounded-lg text-xs font-bold cursor-pointer border transition-colors text-center ${
                            active
                              ? 'bg-[#b7ff4a] text-[#080d11] border-[#b7ff4a]'
                              : 'bg-[#080d11] text-slate-300 hover:text-white border-white/10 hover:border-white/25'
                          }`}
                        >
                          {tr ? meta.labelTr : meta.labelEn}
                        </button>
                      );
                    })}
                  </div>

                  {/* Single-line focus impact description + Turkish % metrics */}
                  <div className="rounded-lg bg-[#080d11] border border-white/10 px-3 py-2 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 text-[11px]">
                    <span className="text-slate-300">
                      {tr ? activeFocusMeta.descTr : activeFocusMeta.descEn}
                    </span>
                    <div className="flex flex-wrap items-center gap-2.5 shrink-0 font-mono-num">
                      <span className="text-[#b7ff4a]">
                        {tr ? `Gelişim: +%${activeFocusMeta.devSpeedPct}` : `Growth: +${activeFocusMeta.devSpeedPct}%`}
                      </span>
                      <span className={activeFocusMeta.fatigueImpactPct < 0 ? 'text-emerald-300' : 'text-amber-300'}>
                        {activeFocusMeta.fatigueImpactPct < 0
                          ? tr
                            ? `Yenilenme: +%${Math.abs(activeFocusMeta.fatigueImpactPct)}`
                            : `Recovery: +${Math.abs(activeFocusMeta.fatigueImpactPct)}%`
                          : tr
                          ? `Yorgunluk: %${activeFocusMeta.fatigueImpactPct}`
                          : `Fatigue: ${activeFocusMeta.fatigueImpactPct}%`}
                      </span>
                      <span className={activeFocusMeta.injuryRiskPct >= 12 ? 'text-rose-400' : 'text-[#00e5ff]'}>
                        {tr ? `Sakatlık Riski: %${activeFocusMeta.injuryRiskPct}` : `Injury Risk: ${activeFocusMeta.injuryRiskPct}%`}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Transfer / Loan & Squad Status Section */}
                {onUpdatePlayerMarketStatus && (
                  <div className="pt-3.5 border-t border-white/10 space-y-2.5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="text-xs font-semibold text-slate-200 flex items-center gap-1.5">
                        <Tag className="w-3.5 h-3.5 text-[#00e5ff]" />
                        <span>{tr ? 'Transfer / Kiralık & Kadro Statüsü' : 'Transfer / Loan & Squad Status'}</span>
                      </div>
                      <span className="text-[11px] font-mono-num text-slate-400">
                        {tr ? `Teklif ihtimali: %${statusEffect.offerLikelihoodPct}` : `Bid rate: ${statusEffect.offerLikelihoodPct}%`}
                      </span>
                    </div>

                    {/* Balanced 5-button grid — no orphan button on desktop */}
                    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2">
                      {(
                        [
                          ['AVAILABLE', tr ? 'Müsait' : 'Available'],
                          ['TRANSFER_LISTED', tr ? 'Transfer Listesine Koy' : 'Transfer List'],
                          ['LOAN_LISTED', tr ? 'Kiralık Listesine Koy' : 'Loan List'],
                          ['NOT_FOR_SALE', tr ? 'Satılamaz İlan Et' : 'Not For Sale'],
                          ['FROZEN', tr ? 'Kadro Dışı Bırak' : 'Freeze Out'],
                        ] as Array<[PlayerSquadStatus, string]>
                      ).map(([st, lbl]) => {
                        const isEditingThis =
                          (st === 'TRANSFER_LISTED' && expandedPanel === 'TRANSFER') ||
                          (st === 'LOAN_LISTED' && expandedPanel === 'LOAN');
                        const isSavedStatus = currentStatus === st;
                        const isActive = expandedPanel ? isEditingThis : isSavedStatus;
                        return (
                          <button
                            key={st}
                            type="button"
                            data-testid={`squad-status-${st}`}
                            onClick={() => {
                              soundEngine.playClick();
                              if (st === 'TRANSFER_LISTED') {
                                setExpandedPanel('TRANSFER');
                                return;
                              }
                              if (st === 'LOAN_LISTED') {
                                setExpandedPanel('LOAN');
                                return;
                              }
                              setExpandedPanel(null);
                              onUpdatePlayerMarketStatus(selectedPlayer.id, st, null, null);
                            }}
                            className={`px-2 py-2 rounded-lg text-[11px] font-bold cursor-pointer border transition-colors text-center leading-tight min-h-[38px] flex items-center justify-center ${
                              isActive
                                ? st === 'FROZEN'
                                  ? 'bg-amber-400 text-[#080d11] border-amber-400'
                                  : st === 'NOT_FOR_SALE'
                                  ? 'bg-[#b7ff4a] text-[#080d11] border-[#b7ff4a]'
                                  : 'bg-[#00e5ff] text-[#080d11] border-[#00e5ff]'
                                : isSavedStatus
                                ? 'bg-[#080d11] text-[#00e5ff] border-[#00e5ff]/60'
                                : 'bg-[#080d11] text-slate-300 border-white/10 hover:text-white hover:border-white/25'
                            }`}
                          >
                            {lbl}
                          </button>
                        );
                      })}
                    </div>

                    {/* Status effect note */}
                    <div className="rounded-lg bg-[#080d11]/80 border border-white/5 px-3 py-2 text-[11px] text-slate-300 flex flex-wrap items-center justify-between gap-2">
                      <span>{tr ? statusEffect.noteTr : statusEffect.noteEn}</span>
                      {currentStatus !== 'AVAILABLE' && (
                        <span className="font-mono-num text-[#00e5ff]">
                          {statusEffect.moraleDelta >= 0
                            ? tr
                              ? `Moral Etkisi: +${statusEffect.moraleDelta}`
                              : `Morale: +${statusEffect.moraleDelta}`
                            : tr
                            ? `Moral Etkisi: ${statusEffect.moraleDelta}`
                            : `Morale: ${statusEffect.moraleDelta}`}
                        </span>
                      )}
                    </div>

                    {/* Expandable Inline Transfer Listing Sub-Panel */}
                    {expandedPanel === 'TRANSFER' && (
                      <div
                        data-testid="inline-transfer-panel"
                        className="rounded-xl bg-[#080d11] border border-[#00e5ff]/40 p-3.5 space-y-3"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <div className="text-xs font-display font-bold text-[#00e5ff] flex items-center gap-1.5">
                            <Tag className="w-3.5 h-3.5" />
                            <span>{tr ? 'Transfer Listesi Ayarları' : 'Transfer Listing Settings'}</span>
                          </div>
                          <span className="text-[11px] font-mono-num text-slate-400">
                            {tr ? `Piyasa: ${formatMoney(selectedPlayer.marketValue)}` : `Value: ${formatMoney(selectedPlayer.marketValue)}`}
                          </span>
                        </div>

                        <div className="space-y-1.5">
                          <div className="flex items-center justify-between text-xs">
                            <span className="text-slate-300">{tr ? 'İstenen Bonservis Bedeli' : 'Asking Price'}</span>
                            <span className="font-mono-num font-bold text-[#b7ff4a]">{formatMoney(askPrice)}</span>
                          </div>
                          <div className="flex items-center gap-3">
                            <input
                              type="range"
                              min={minAsk}
                              max={maxAsk}
                              step={sliderStep}
                              value={Math.min(maxAsk, Math.max(minAsk, askPrice))}
                              onChange={(e) => setAskPrice(Number(e.target.value))}
                              className="flex-1 accent-[#b7ff4a]"
                              aria-label={tr ? 'İstenen bonservis kaydırıcısı' : 'Asking price slider'}
                            />
                            <input
                              type="number"
                              min={50000}
                              step={50000}
                              value={askPrice}
                              onChange={(e) => setAskPrice(Math.max(50_000, Number(e.target.value) || 0))}
                              className="w-32 rounded-lg bg-[#111b21] border border-white/10 px-2.5 py-1.5 text-xs font-mono-num text-white"
                              aria-label={tr ? 'İstenen bonservis tutarı' : 'Asking price input'}
                            />
                          </div>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                          <div className="space-y-1.5">
                            <div className="text-slate-400">{tr ? 'Fiyat Tipi' : 'Price Type'}</div>
                            <div className="grid grid-cols-2 gap-1.5">
                              <button
                                type="button"
                                onClick={() => setNegotiable(false)}
                                className={`px-2.5 py-1.5 rounded-lg font-bold border cursor-pointer transition-colors ${
                                  !negotiable
                                    ? 'bg-[#00e5ff] text-[#080d11] border-[#00e5ff]'
                                    : 'bg-[#111b21] text-slate-300 border-white/10'
                                }`}
                              >
                                {tr ? 'Kesin Fiyat' : 'Fixed Price'}
                              </button>
                              <button
                                type="button"
                                onClick={() => setNegotiable(true)}
                                className={`px-2.5 py-1.5 rounded-lg font-bold border cursor-pointer transition-colors ${
                                  negotiable
                                    ? 'bg-[#00e5ff] text-[#080d11] border-[#00e5ff]'
                                    : 'bg-[#111b21] text-slate-300 border-white/10'
                                }`}
                              >
                                {tr ? 'Pazarlığa Açık' : 'Negotiable'}
                              </button>
                            </div>
                          </div>

                          <div className="space-y-1.5">
                            <div className="text-slate-400">{tr ? 'Takasta Kullanılabilir' : 'Available in Swaps'}</div>
                            <div className="grid grid-cols-2 gap-1.5">
                              <button
                                type="button"
                                onClick={() => setTradeable(true)}
                                className={`px-2.5 py-1.5 rounded-lg font-bold border cursor-pointer transition-colors ${
                                  tradeable
                                    ? 'bg-[#b7ff4a] text-[#080d11] border-[#b7ff4a]'
                                    : 'bg-[#111b21] text-slate-300 border-white/10'
                                }`}
                              >
                                {tr ? 'Açık' : 'On'}
                              </button>
                              <button
                                type="button"
                                onClick={() => setTradeable(false)}
                                className={`px-2.5 py-1.5 rounded-lg font-bold border cursor-pointer transition-colors ${
                                  !tradeable
                                    ? 'bg-slate-600 text-white border-slate-500'
                                    : 'bg-[#111b21] text-slate-300 border-white/10'
                                }`}
                              >
                                {tr ? 'Kapalı' : 'Off'}
                              </button>
                            </div>
                          </div>
                        </div>

                        <div className="flex items-center justify-end gap-2 pt-1">
                          <button
                            type="button"
                            onClick={() => setExpandedPanel(null)}
                            className="px-3 py-1.5 rounded-lg bg-[#111b21] border border-white/10 text-xs text-slate-300 hover:text-white cursor-pointer"
                          >
                            {tr ? 'Vazgeç' : 'Cancel'}
                          </button>
                          <button
                            type="button"
                            data-testid="save-transfer-listing"
                            onClick={() => {
                              soundEngine.playSuccess();
                              const listing = createTransferListing(askPrice, negotiable, tradeable, currentWeek);
                              onUpdatePlayerMarketStatus(selectedPlayer.id, 'TRANSFER_LISTED', listing, null);
                            }}
                            className="px-4 py-1.5 rounded-lg bg-[#b7ff4a] hover:bg-[#c8ff70] text-[#080d11] text-xs font-display font-bold flex items-center gap-1.5 cursor-pointer"
                          >
                            <Check className="w-3.5 h-3.5" />
                            <span>{tr ? 'Transfer Listesine Kaydet' : 'Save Transfer Listing'}</span>
                          </button>
                        </div>
                      </div>
                    )}

                    {/* Expandable Inline Loan Listing Sub-Panel */}
                    {expandedPanel === 'LOAN' && (
                      <div
                        data-testid="inline-loan-panel"
                        className="rounded-xl bg-[#080d11] border border-[#00e5ff]/40 p-3.5 space-y-3"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <div className="text-xs font-display font-bold text-[#00e5ff] flex items-center gap-1.5">
                            <ArrowLeftRight className="w-3.5 h-3.5" />
                            <span>{tr ? 'Kiralık Listesi Ayarları' : 'Loan Listing Settings'}</span>
                          </div>
                          <span className="text-[11px] font-mono-num text-slate-400">
                            {tr ? `Maaş: ${formatMoney(selectedPlayer.weeklyWage)}/hf` : `Wage: ${formatMoney(selectedPlayer.weeklyWage)}/wk`}
                          </span>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                          <div className="space-y-1.5">
                            <div className="text-slate-400">{tr ? 'Kiralama Süresi' : 'Loan Duration'}</div>
                            <div className="grid grid-cols-2 gap-1.5">
                              <button
                                type="button"
                                onClick={() => setLoanDuration('HALF_SEASON')}
                                className={`px-2.5 py-1.5 rounded-lg font-bold border cursor-pointer ${
                                  loanDuration === 'HALF_SEASON'
                                    ? 'bg-[#00e5ff] text-[#080d11] border-[#00e5ff]'
                                    : 'bg-[#111b21] text-slate-300 border-white/10'
                                }`}
                              >
                                {tr ? 'Yarım Sezon' : 'Half Season'}
                              </button>
                              <button
                                type="button"
                                onClick={() => setLoanDuration('FULL_SEASON')}
                                className={`px-2.5 py-1.5 rounded-lg font-bold border cursor-pointer ${
                                  loanDuration === 'FULL_SEASON'
                                    ? 'bg-[#00e5ff] text-[#080d11] border-[#00e5ff]'
                                    : 'bg-[#111b21] text-slate-300 border-white/10'
                                }`}
                              >
                                {tr ? 'Tam Sezon' : 'Full Season'}
                              </button>
                            </div>
                          </div>

                          <div className="space-y-1.5">
                            <div className="flex items-center justify-between text-slate-400">
                              <span>{tr ? 'Maaş Paylaşım Oranı' : 'Wage Share'}</span>
                              <span className="font-mono-num font-bold text-[#b7ff4a]">%{loanWageSharePct}</span>
                            </div>
                            <input
                              type="range"
                              min={0}
                              max={100}
                              step={5}
                              value={loanWageSharePct}
                              onChange={(e) => setLoanWageSharePct(Number(e.target.value))}
                              className="w-full accent-[#b7ff4a] mt-1"
                              aria-label={tr ? 'Maaş paylaşım oranı' : 'Wage share percentage'}
                            />
                          </div>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                          <label className="space-y-1.5 block">
                            <span className="text-slate-400">{tr ? 'Kiralama Ücreti (İsteğe Bağlı)' : 'Loan Fee (Optional)'}</span>
                            <input
                              type="number"
                              min={0}
                              step={25000}
                              value={loanFee}
                              onChange={(e) => setLoanFee(Math.max(0, Number(e.target.value) || 0))}
                              className="w-full rounded-lg bg-[#111b21] border border-white/10 px-2.5 py-1.5 text-xs font-mono-num text-white"
                            />
                          </label>

                          <div className="space-y-1.5">
                            <div className="text-slate-400">{tr ? 'Minimum Oyun Süresi Beklentisi' : 'Min Playing Time'}</div>
                            <div className="grid grid-cols-3 gap-1.5">
                              {(['STARTER', 'ROTATION', 'BACKUP'] as LoanPlayingTime[]).map((pt) => (
                                <button
                                  key={pt}
                                  type="button"
                                  onClick={() => setMinPlayingTime(pt)}
                                  className={`px-2 py-1.5 rounded-lg text-[11px] font-bold border cursor-pointer ${
                                    minPlayingTime === pt
                                      ? 'bg-[#b7ff4a] text-[#080d11] border-[#b7ff4a]'
                                      : 'bg-[#111b21] text-slate-300 border-white/10'
                                  }`}
                                >
                                  {tr ? LOAN_PLAYING_TIME_LABELS[pt].tr : LOAN_PLAYING_TIME_LABELS[pt].en}
                                </button>
                              ))}
                            </div>
                          </div>
                        </div>

                        <div className="space-y-2 text-xs">
                          <div className="text-slate-400 flex items-center gap-1.5">
                            <Shield className="w-3.5 h-3.5 text-[#00e5ff]" />
                            <span>{tr ? 'Satın Alma Maddesi' : 'Buy Clause'}</span>
                          </div>
                          <div className="flex flex-wrap items-center gap-2">
                            {(
                              [
                                ['NONE', tr ? 'Yok' : 'None'],
                                ['OPTIONAL', tr ? 'Opsiyonlu' : 'Optional'],
                                ['MANDATORY', tr ? 'Zorunlu' : 'Mandatory'],
                              ] as Array<[BuyClauseMode, string]>
                            ).map(([mode, lbl]) => (
                              <button
                                key={mode}
                                type="button"
                                onClick={() => setBuyClauseMode(mode)}
                                className={`px-3 py-1.5 rounded-lg font-bold border cursor-pointer ${
                                  buyClauseMode === mode
                                    ? 'bg-[#00e5ff] text-[#080d11] border-[#00e5ff]'
                                    : 'bg-[#111b21] text-slate-300 border-white/10'
                                }`}
                              >
                                {lbl}
                              </button>
                            ))}

                            {buyClauseMode !== 'NONE' && (
                              <input
                                type="number"
                                min={50000}
                                step={50000}
                                value={buyOptionPrice}
                                onChange={(e) => setBuyOptionPrice(Math.max(50_000, Number(e.target.value) || 0))}
                                className="flex-1 min-w-[140px] rounded-lg bg-[#111b21] border border-white/10 px-2.5 py-1.5 text-xs font-mono-num text-white"
                                aria-label={tr ? 'Satın alma maddesi bedeli' : 'Buy clause fee'}
                              />
                            )}
                          </div>
                        </div>

                        <div className="flex items-center justify-end gap-2 pt-1">
                          <button
                            type="button"
                            onClick={() => setExpandedPanel(null)}
                            className="px-3 py-1.5 rounded-lg bg-[#111b21] border border-white/10 text-xs text-slate-300 hover:text-white cursor-pointer"
                          >
                            {tr ? 'Vazgeç' : 'Cancel'}
                          </button>
                          <button
                            type="button"
                            data-testid="save-loan-listing"
                            onClick={() => {
                              soundEngine.playSuccess();
                              const listing = createLoanListing(
                                loanDuration,
                                loanWageSharePct,
                                loanFee,
                                buyClauseMode === 'NONE' ? null : buyOptionPrice,
                                buyClauseMode === 'MANDATORY',
                                minPlayingTime,
                                currentWeek
                              );
                              onUpdatePlayerMarketStatus(selectedPlayer.id, 'LOAN_LISTED', null, listing);
                            }}
                            className="px-4 py-1.5 rounded-lg bg-[#b7ff4a] hover:bg-[#c8ff70] text-[#080d11] text-xs font-display font-bold flex items-center gap-1.5 cursor-pointer"
                          >
                            <Check className="w-3.5 h-3.5" />
                            <span>{tr ? 'Kiralık Listesine Kaydet' : 'Save Loan Listing'}</span>
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>
        );
      })()}
    </div>
  );
};
