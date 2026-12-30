import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  Award,
  Briefcase,
  Camera,
  CheckCircle2,
  ChevronRight,
  LogOut,
  Save,
  Search,
  ShieldCheck,
  Trash2,
  Trophy,
  Upload,
  XCircle,
} from 'lucide-react';
import { soundEngine } from '../../engine/audio';
import stadiumNightBackdrop from '../../assets/images/stadium_night_backdrop_1796653154748.jpg';
import { getLeagueLabel, getLeagueMeta } from '../../engine/database';
import { formatGoalAssistLabel, formatRoleLabel } from '../../engine/displayFormat';
import { TappableStatBadge } from '../TappableStatBadge';
import {
  formatMoney,
  getClubDisplayName,
  getClubInterviewEligibility,
  getInterviewCooldownRemaining,
} from '../../engine/hardcoreRules';
import {
  AchievementDef,
  Club,
  Language,
  LeagueId,
  LicenseMode,
  ManagerProfile,
  MatchMemory,
  SaveSlotSummary,
  SeasonHistoryEntry,
  StandingRow,
} from '../../engine/types';
import { ClubCrest, ClubKitSvg } from '../BrandArt';
import { BoardInterviewModal, ResignModal } from '../CareerModals';

interface JobMarketScreenProps {
  clubs: Club[];
  myClub?: Club | null;
  myClubId: string | null;
  leagueId: LeagueId;
  activeLeagues?: LeagueId[];
  onSwitchLeague?: (leagueId: LeagueId) => void;
  standings: StandingRow[];
  manager: ManagerProfile;
  currentWeek?: number;
  seasonNumber?: number;
  interviewCooldowns?: Record<string, number>;
  licenseMode: LicenseMode;
  language: Language;
  onApplyForClub: (clubId: string, targetLeagueId?: LeagueId) => void;
  onInterviewRejected?: (clubId: string) => void;
  onResignCurrentClub: (reasonLabel?: string, customNote?: string, repImpact?: number) => void;
}

export const JobMarketScreen: React.FC<JobMarketScreenProps> = ({
  clubs,
  myClub,
  myClubId,
  leagueId,
  activeLeagues,
  onSwitchLeague,
  standings,
  manager,
  currentWeek = 1,
  seasonNumber = 1,
  interviewCooldowns,
  licenseMode,
  language,
  onApplyForClub,
  onInterviewRejected,
  onResignCurrentClub,
}) => {
  const tr = language === 'tr';
  const [feedback, setFeedback] = useState<{ ok: boolean; msg: string } | null>(null);
  const [interviewTarget, setInterviewTarget] = useState<Club | null>(null);
  const [resignOpen, setResignOpen] = useState(false);
  const visibleLeagues = activeLeagues && activeLeagues.length > 0 ? activeLeagues : [leagueId];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-display font-bold text-2xl text-white flex items-center gap-2.5">
            <Briefcase className="w-6 h-6 text-[#00e5ff]" />
            <span>{tr ? 'İş Piyasası & Çoklu Lig Başvuruları' : 'Manager Job Market'}</span>
          </h2>
          <p className="text-xs text-slate-400 mt-0.5">
            {tr
              ? `${getLeagueLabel(leagueId)} · İtibarınız: ${manager.reputation} · Açık çoklu liglerdeki tüm kulüplere başvurun.`
              : `${getLeagueLabel(leagueId)} · Your Reputation: ${manager.reputation}`}
          </p>
        </div>

        {myClubId && myClub && (
          <button
            type="button"
            onClick={() => {
              soundEngine.playClick();
              setResignOpen(true);
            }}
            className="px-4 py-2.5 rounded-lg bg-red-500/15 border border-red-500/40 hover:bg-red-500 hover:text-white text-xs font-display font-bold text-red-300 flex items-center gap-2 cursor-pointer transition-colors"
          >
            <LogOut className="w-4 h-4" />
            <span>{tr ? 'Kulüpten İstifa Et' : 'Resign Current Job'}</span>
          </button>
        )}
      </div>

      {visibleLeagues.length > 1 && onSwitchLeague && (
        <div className="flex items-center gap-2 overflow-x-auto pb-1">
          {visibleLeagues.map((lid) => {
            const lm = getLeagueMeta(lid);
            const selected = lid === leagueId;
            return (
              <button
                key={lid}
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  onSwitchLeague(lid);
                }}
                className={`px-3.5 py-2 rounded-lg text-xs font-medium whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                  selected
                    ? 'bg-[#b7ff4a] text-[#080d11] font-bold'
                    : 'bg-[#111b21] text-slate-300 border border-white/10 hover:text-white'
                }`}
              >
                {lm.shortName} ({lm.teams}T)
              </button>
            );
          })}
        </div>
      )}

      {feedback && (
        <div
          className={`p-4 rounded-xl border text-xs flex items-center gap-2.5 ${
            feedback.ok
              ? 'bg-[#b7ff4a]/10 border-[#b7ff4a]/40 text-[#b7ff4a]'
              : 'bg-red-500/10 border-red-500/40 text-red-300'
          }`}
        >
          {feedback.ok ? <CheckCircle2 className="w-4 h-4 shrink-0" /> : <XCircle className="w-4 h-4 shrink-0" />}
          <span>{feedback.msg}</span>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {clubs.map((c) => {
          const isMine = c.id === myClubId;
          const rank = standings.findIndex((s) => s.clubId === c.id) + 1;
          const cooldownLeft = getInterviewCooldownRemaining(
            interviewCooldowns,
            c.id,
            seasonNumber,
            currentWeek
          );
          const eligibility = getClubInterviewEligibility(c, manager, cooldownLeft);
          const lockedText =
            cooldownLeft > 0
              ? tr
                ? `Görüşme Kapalı (${cooldownLeft} hafta)`
                : `Cooldown (${cooldownLeft}w)`
              : !eligibility.eligible
              ? tr
                ? `Kilitli · İtibar ${eligibility.minRequiredRep}+${
                    eligibility.minRequiredMatches > 0 ? ` · ${eligibility.minRequiredMatches}+ Maç` : ''
                  }`
                : `Locked · Rep ${eligibility.minRequiredRep}+`
              : null;

          return (
            <div
              key={c.id}
              className={`rounded-xl border p-5 flex flex-col justify-between gap-4 ${
                isMine
                  ? 'bg-[#111b21] border-[#b7ff4a]'
                  : eligibility.eligible
                  ? 'bg-[#111b21] border-white/10'
                  : 'bg-[#0c1318] border-white/5'
              }`}
            >
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <ClubCrest club={c} licenseMode={licenseMode} size={46} />
                  <div className="min-w-0">
                    <div className="font-display font-bold text-base text-white truncate">
                      {getClubDisplayName(c, licenseMode)}
                    </div>
                    <div className="text-[11px] text-slate-400">
                      #{rank || '-'} · {tr ? 'Prestij' : 'Rep'} {c.reputation}
                    </div>
                  </div>
                </div>
                <ClubKitSvg club={c} size={38} />
              </div>

              <div className="text-xs space-y-1">
                <div className="flex justify-between">
                  <span className="text-slate-400">{tr ? 'Transfer Bütçesi' : 'Budget'}</span>
                  <span className="font-mono-num font-bold text-[#b7ff4a]">{formatMoney(c.transferBudget)}</span>
                </div>
                <div className="text-[11px] text-slate-400">{c.boardExpectation}</div>
                {!isMine && !eligibility.eligible && (
                  <div className="text-[11px] text-amber-300/90 pt-0.5">
                    {tr ? eligibility.reasonTr : eligibility.reasonEn}
                  </div>
                )}
              </div>

              <button
                type="button"
                disabled={isMine || !eligibility.eligible}
                onClick={() => {
                  soundEngine.playClick();
                  setInterviewTarget(c);
                }}
                className="w-full py-2.5 px-4 rounded-lg bg-[#17242c] hover:bg-[#b7ff4a] hover:text-[#080d11] disabled:bg-[#0b1216] disabled:text-slate-400 disabled:border disabled:border-white/10 disabled:cursor-not-allowed text-xs font-display font-bold text-white cursor-pointer transition-colors"
              >
                {isMine
                  ? tr
                    ? 'Şu Anki Kulübünüz'
                    : 'Current Club'
                  : lockedText ?? (tr ? 'Yönetim Görüşmesine Katıl' : 'Attend Board Interview')}
              </button>
            </div>
          );
        })}
      </div>

      {interviewTarget && (
        <BoardInterviewModal
          club={interviewTarget}
          leagueId={leagueId}
          manager={manager}
          licenseMode={licenseMode}
          language={language}
          currentWeek={currentWeek}
          cooldownWeeksRemaining={getInterviewCooldownRemaining(
            interviewCooldowns,
            interviewTarget.id,
            seasonNumber,
            currentWeek
          )}
          onClose={() => setInterviewTarget(null)}
          onHireSuccess={(cid, lid) => {
            setInterviewTarget(null);
            onApplyForClub(cid, lid);
            setFeedback({
              ok: true,
              msg: tr ? 'Yönetim kurulu görüşmesi olumlu sonuçlandı ve sözleşme imzalandı!' : 'Interview passed and contract signed!',
            });
          }}
          onInterviewRejected={(rejectedClubId) => {
            onInterviewRejected?.(rejectedClubId);
          }}
        />
      )}

      {resignOpen && myClub && (
        <ResignModal
          club={myClub}
          licenseMode={licenseMode}
          language={language}
          onClose={() => setResignOpen(false)}
          onConfirmResign={(reasonLabel, customNote, repImpact) => {
            setResignOpen(false);
            onResignCurrentClub(reasonLabel, customNote, repImpact);
            setFeedback({
              ok: true,
              msg: tr ? `İstifanız (${reasonLabel}) yönetim kurulunca onaylandı.` : 'Resignation confirmed by the board.',
            });
          }}
        />
      )}
    </div>
  );
};

interface SaveSlotsScreenProps {
  slots: Array<SaveSlotSummary | null>;
  canSaveActiveCareer: boolean;
  language: Language;
  onSaveToSlot: (slot: number) => void;
  onLoadFromSlot: (slot: number) => void;
  onDeleteSlot: (slot: number) => void;
  onBack?: () => void;
  footer?: React.ReactNode;
  notice?: string | null;
}

export const SaveSlotsScreen: React.FC<SaveSlotsScreenProps> = ({
  slots,
  canSaveActiveCareer,
  language,
  onSaveToSlot,
  onLoadFromSlot,
  onDeleteSlot,
  onBack,
  footer,
  notice,
}) => {
  const tr = language === 'tr';
  const standalone = Boolean(onBack);

  return (
    <div
      data-testid="save-slots-screen"
      className={
        standalone
          ? 'relative min-h-[100dvh] w-full overflow-x-hidden bg-[#020814] text-slate-100'
          : 'relative rounded-2xl overflow-hidden border border-[#00e5ff]/25 bg-[#020814] text-slate-100'
      }
    >
      {/* Full Night Stadium Atmospheric Backdrop */}
      <img
        src={stadiumNightBackdrop}
        alt=""
        aria-hidden="true"
        className={`pointer-events-none select-none object-cover object-center ${
          standalone
            ? 'fixed inset-0 w-full h-full opacity-90'
            : 'absolute inset-0 w-full h-full opacity-45'
        }`}
      />
      <div
        aria-hidden="true"
        className={`${
          standalone ? 'fixed inset-0' : 'absolute inset-0'
        } pointer-events-none`}
        style={{
          backgroundImage:
            'radial-gradient(ellipse at 50% 42%, rgba(2, 10, 24, 0.56) 0%, rgba(2, 8, 20, 0.72) 68%, rgba(2, 6, 14, 0.88) 100%), linear-gradient(125deg, transparent 35%, rgba(0, 229, 255, 0.08) 52%, transparent 66%)',
        }}
      />

      <div
        className={`relative z-10 max-w-5xl mx-auto ${
          standalone ? 'px-4 sm:px-8 py-5 sm:py-8 space-y-5' : 'p-4 sm:p-6 space-y-5'
        }`}
      >
        {/* Top Header */}
        <header className="space-y-3">
          {onBack && (
            <button
              type="button"
              onClick={onBack}
              className="inline-flex items-center gap-2 min-h-[38px] px-3 py-1.5 -ml-2 rounded-lg text-sm font-display font-semibold text-slate-200 hover:text-[#00e5ff] hover:bg-[#051a30]/70 transition-colors cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4 text-[#00e5ff] drop-shadow-[0_0_8px_rgba(0,229,255,0.85)]" />
              <span>{tr ? 'Ana Menüye Dön' : 'Back to Main Menu'}</span>
            </button>
          )}

          <div className="flex items-start sm:items-center gap-3.5 sm:gap-4">
            <div
              aria-hidden="true"
              className="w-12 h-12 sm:w-14 sm:h-14 rounded-xl border border-[#00e5ff]/60 bg-[#051b32]/90 shadow-[inset_0_0_18px_rgba(0,229,255,0.28),0_0_24px_rgba(0,229,255,0.26)] flex items-center justify-center shrink-0"
            >
              <Save className="w-6 h-6 sm:w-7 sm:h-7 text-[#00e5ff]" />
            </div>
            <div className="min-w-0">
              <h1 className="font-display font-bold text-xl sm:text-2xl md:text-[28px] text-white tracking-tight leading-tight">
                {tr ? 'Kayıt Yuvaları (5 Yerel Kayıt Yuvası)' : 'Save Slots (5 Local Slots)'}
              </h1>
              <p className="text-xs sm:text-sm text-slate-300/90 mt-1 leading-relaxed">
                {tr
                  ? 'Farklı lig veya kulüp kariyerlerinizi 5 ayrı kayıt yuvasına kaydedip istediğiniz an geri yükleyebilirsiniz.'
                  : 'Save and restore up to 5 separate careers directly in browser storage.'}
              </p>
            </div>
          </div>
        </header>

        {notice && (
          <div
            role="status"
            className="rounded-xl border border-[#b7ff4a]/55 bg-[#071a26]/90 backdrop-blur-md px-4 py-2.5 text-xs font-medium text-[#b7ff4a] shadow-[0_0_18px_rgba(183,255,74,0.16)]"
          >
            {notice}
          </div>
        )}

        {/* 5 Horizontal Neon-Cyan Glass Save Slot Cards */}
        <div className="space-y-3 sm:space-y-3.5">
          {slots.map((summary, idx) => {
            const slotNum = idx + 1;
            return (
              <div
                key={slotNum}
                data-testid={`save-slot-card-${slotNum}`}
                className="group relative overflow-hidden rounded-2xl border border-[#00e5ff]/55 hover:border-[#00e5ff] bg-[#041224]/78 backdrop-blur-md px-4 sm:px-6 py-4 flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-[0_0_22px_rgba(0,229,255,0.12)] hover:shadow-[0_0_30px_rgba(0,229,255,0.24)] transition-all duration-200"
              >
                {/* Top edge cyan hairline & diagonal holographic beam */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-10 top-0 h-[1px] bg-gradient-to-r from-transparent via-[#00e5ff]/90 to-transparent"
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute right-20 -top-6 bottom-0 w-44 -skew-x-12 bg-gradient-to-b from-[#00e5ff]/10 via-[#00e5ff]/5 to-transparent opacity-80 group-hover:opacity-100 transition-opacity"
                />

                {/* Left: Slot Badge + Neon Divider + Info */}
                <div className="relative z-10 flex items-center gap-3.5 sm:gap-4 min-w-0">
                  <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-xl bg-[#051b32]/95 border border-[#00e5ff]/60 shadow-[inset_0_0_16px_rgba(0,229,255,0.24),0_0_16px_rgba(0,229,255,0.18)] flex items-center justify-center font-display font-extrabold text-lg sm:text-xl text-white tracking-tight tabular-nums shrink-0">
                    #{slotNum}
                  </div>

                  <div
                    aria-hidden="true"
                    className="w-[3px] h-10 sm:h-11 rounded-full bg-[#00e5ff] shadow-[0_0_12px_#00e5ff] shrink-0"
                  />

                  {summary ? (
                    <div className="min-w-0">
                      <div className="font-display font-bold text-base sm:text-lg text-white truncate">
                        {summary.clubName} ·{' '}
                        <span className="text-[#00e5ff]">{summary.managerName}</span>
                      </div>
                      <div className="text-xs sm:text-[13px] text-slate-300/90 mt-0.5 tabular-nums truncate">
                        {getLeagueLabel(summary.leagueId)} ·{' '}
                        {tr ? `Hafta ${summary.week}` : `Week ${summary.week}`} ·{' '}
                        {new Date(summary.savedAt).toLocaleString('tr-TR')}
                      </div>
                    </div>
                  ) : (
                    <div className="min-w-0">
                      <div className="font-display font-bold text-base sm:text-lg text-white leading-snug">
                        {tr ? (
                          <>
                            Boş Kayıt <span className="text-[#00e5ff]">Yuvası {slotNum}</span>
                          </>
                        ) : (
                          <>
                            Empty Save <span className="text-[#00e5ff]">Slot {slotNum}</span>
                          </>
                        )}
                      </div>
                      <div className="text-xs sm:text-[13px] text-slate-300/80 mt-0.5">
                        {tr
                          ? 'Henüz bir kariyer kaydedilmemiş.'
                          : 'No career saved in this slot.'}
                      </div>
                    </div>
                  )}
                </div>

                {/* Right: Action Buttons */}
                <div className="relative z-10 flex flex-wrap items-center gap-2 sm:gap-2.5 shrink-0">
                  {canSaveActiveCareer ? (
                    <button
                      type="button"
                      aria-label={
                        tr
                          ? `Yuva ${slotNum}: ${summary ? 'Üzerine Kaydet' : 'Bu Yuvaya Kaydet'}`
                          : `Slot ${slotNum}: ${summary ? 'Overwrite' : 'Save Here'}`
                      }
                      onClick={() => {
                        soundEngine.playSuccess();
                        onSaveToSlot(slotNum);
                      }}
                      className={
                        summary
                          ? 'min-h-[42px] px-4 py-2 rounded-xl bg-[#b7ff4a] hover:bg-[#c8ff70] text-[#041008] font-display font-extrabold text-xs sm:text-[13px] inline-flex items-center justify-center gap-1.5 shadow-[0_0_16px_rgba(183,255,74,0.28)] cursor-pointer transition-all whitespace-nowrap'
                          : 'min-h-[44px] px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#26ebff] to-[#00cce6] hover:from-[#5ef2ff] hover:to-[#22e8ff] text-[#021220] font-display font-extrabold text-xs sm:text-sm inline-flex items-center justify-center gap-2 shadow-[0_0_24px_rgba(0,229,255,0.42)] cursor-pointer transition-all whitespace-nowrap'
                      }
                    >
                      <Save className="w-4 h-4 shrink-0" />
                      <span>
                        {summary
                          ? tr
                            ? 'Üzerine Kaydet'
                            : 'Overwrite'
                          : tr
                          ? 'Bu Yuvaya Kaydet'
                          : 'Save Here'}
                      </span>
                      {!summary && <ChevronRight className="w-4 h-4 shrink-0" />}
                    </button>
                  ) : !summary ? (
                    <span className="min-h-[40px] px-4 py-2 rounded-xl border border-[#00e5ff]/25 bg-[#051427]/75 text-xs font-display font-semibold text-slate-300/80 inline-flex items-center whitespace-nowrap">
                      {tr ? 'Önce Kariyer Başlat' : 'Start Career First'}
                    </span>
                  ) : null}

                  {summary && (
                    <>
                      <button
                        type="button"
                        aria-label={tr ? `Yuva ${slotNum} Yükle` : `Load Slot ${slotNum}`}
                        onClick={() => {
                          soundEngine.playSuccess();
                          onLoadFromSlot(slotNum);
                        }}
                        className="min-h-[42px] px-4 py-2 rounded-xl bg-gradient-to-r from-[#26ebff] to-[#00cce6] hover:from-[#5ef2ff] hover:to-[#22e8ff] text-[#021220] font-display font-extrabold text-xs sm:text-[13px] inline-flex items-center justify-center gap-1.5 shadow-[0_0_20px_rgba(0,229,255,0.34)] cursor-pointer transition-all whitespace-nowrap"
                      >
                        <Upload className="w-3.5 h-3.5 shrink-0" />
                        <span>{tr ? 'Yükle' : 'Load'}</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => onDeleteSlot(slotNum)}
                        aria-label={tr ? `Yuva ${slotNum} Sil` : `Delete Slot ${slotNum}`}
                        className="min-w-[42px] min-h-[42px] p-2.5 rounded-xl bg-[#051427]/90 border border-[#00e5ff]/25 hover:border-red-400/70 hover:bg-red-950/40 text-slate-300 hover:text-red-300 inline-flex items-center justify-center transition-colors cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {footer}
      </div>
    </div>
  );
};

interface AlbumAchievementsScreenProps {
  memories: MatchMemory[];
  achievements: AchievementDef[];
  seasonHistory?: SeasonHistoryEntry[];
  language: Language;
  onShareSeasonCard?: (entry: SeasonHistoryEntry) => void;
}

export const AlbumAchievementsScreen: React.FC<AlbumAchievementsScreenProps> = ({
  memories,
  achievements,
  seasonHistory = [],
  language,
  onShareSeasonCard,
}) => {
  const tr = language === 'tr';
  const [tab, setTab] = useState<'ACHIEVEMENTS' | 'ALBUM' | 'AWARDS'>('ACHIEVEMENTS');
  const unlockedCount = achievements.filter((a) => a.unlocked).length;
  const awardSeasons = seasonHistory.filter((s) => Boolean(s.awards));

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-display font-bold text-2xl text-white flex items-center gap-2.5">
            <Award className="w-6 h-6 text-[#b7ff4a]" />
            <span>{tr ? "Kariyer Albümü, Başarımlar & Ballon d'Or" : "Career Album, Trophies & Ballon d'Or"}</span>
          </h2>
          <p className="text-xs text-slate-400 mt-0.5">
            {tr
              ? `${unlockedCount} / ${achievements.length} Başarım · ${memories.length} Anı · ${awardSeasons.length} Ödül Sezonu`
              : `${unlockedCount} / ${achievements.length} Unlocked · ${memories.length} Memories · ${awardSeasons.length} Award Seasons`}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-1 p-1 rounded-lg bg-[#111b21] border border-white/10">
          <button
            type="button"
            onClick={() => setTab('ACHIEVEMENTS')}
            className={`px-3.5 py-2 rounded-lg text-xs font-display font-bold cursor-pointer ${
              tab === 'ACHIEVEMENTS' ? 'bg-[#b7ff4a] text-[#080d11]' : 'text-slate-300'
            }`}
          >
            {tr ? `Başarımlar (${unlockedCount}/${achievements.length})` : `Achievements (${unlockedCount}/${achievements.length})`}
          </button>
          <button
            type="button"
            onClick={() => setTab('AWARDS')}
            className={`px-3.5 py-2 rounded-lg text-xs font-display font-bold cursor-pointer ${
              tab === 'AWARDS' ? 'bg-amber-400 text-[#080d11]' : 'text-slate-300'
            }`}
          >
            {tr ? `Ballon d'Or & Ödüller (${awardSeasons.length})` : `Ballon d'Or & Awards (${awardSeasons.length})`}
          </button>
          <button
            type="button"
            onClick={() => setTab('ALBUM')}
            className={`px-3.5 py-2 rounded-lg text-xs font-display font-bold cursor-pointer ${
              tab === 'ALBUM' ? 'bg-[#00e5ff] text-[#080d11]' : 'text-slate-300'
            }`}
          >
            {tr ? `Anılar Albümü (${memories.length})` : `Memories Album (${memories.length})`}
          </button>
        </div>
      </div>

      {tab === 'ACHIEVEMENTS' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {achievements.map((ach) => {
            const pct = Math.min(100, Math.round((ach.progress / Math.max(1, ach.target)) * 100));
            return (
              <div
                key={ach.id}
                className={`rounded-xl border p-5 flex flex-col justify-between gap-3 ${
                  ach.unlocked
                    ? 'bg-[#0a1128] border-[#b7ff4a]/70'
                    : 'bg-[#111b21] border-white/10'
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="text-[10px] font-mono-num uppercase tracking-wider text-[#00e5ff]">
                      {tr
                        ? { MATCH: 'Maç', TRANSFER: 'Transfer', MANAGEMENT: 'Yönetim', HARDCORE: 'Zorlu' }[ach.category]
                        : { MATCH: 'Match', TRANSFER: 'Transfer', MANAGEMENT: 'Management', HARDCORE: 'Hardcore' }[ach.category]}
                    </div>
                    <h3 className="font-display font-bold text-base text-white mt-0.5">{ach.title}</h3>
                    <p className="text-xs text-slate-400 mt-1">{ach.description}</p>
                  </div>
                  <Trophy className={`w-6 h-6 shrink-0 ${ach.unlocked ? 'text-[#b7ff4a]' : 'text-slate-600'}`} />
                </div>

                <div>
                  <div className="flex justify-between text-[11px] font-mono-num text-slate-300 mb-1">
                    <span>{ach.unlocked ? (tr ? `Açıldı (Hafta ${ach.unlockedWeek ?? 1})` : 'Unlocked') : `${ach.progress} / ${ach.target}`}</span>
                    <span>{pct}%</span>
                  </div>
                  <div className="h-1.5 rounded bg-[#080d11] overflow-hidden">
                    <div className={`h-full ${ach.unlocked ? 'bg-[#b7ff4a]' : 'bg-[#00e5ff]'}`} style={{ width: `${pct}%` }} />
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      ) : tab === 'AWARDS' ? (
        <div className="space-y-4">
          {awardSeasons.length === 0 ? (
            <div className="rounded-xl bg-[#111b21] border border-white/10 p-10 text-center space-y-2">
              <Trophy className="w-10 h-10 text-amber-400/60 mx-auto" />
              <div className="font-display font-bold text-base text-white">
                {tr ? "Henüz Sezon Ödülü Açıklanmadı" : "No Season Awards Yet"}
              </div>
              <p className="text-xs text-slate-400">
                {tr
                  ? "İlk sezonunuzu tamamladığınızda Ballon d'Or, Avrupa Altın Ayakkabı, Golden Boy ve Yashin Kupası kazananları Gelen Kutunuza ve buraya kaydedilir."
                  : "Complete a season to archive Ballon d'Or, Golden Boot, Golden Boy, and Yashin Trophy winners here."}
              </p>
            </div>
          ) : (
            [...awardSeasons].reverse().map((sh) => {
              const aw = sh.awards!;
              return (
                <div key={sh.seasonNumber} className="rounded-xl bg-[#111b21] border border-amber-400/35 p-5 sm:p-6 space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-3">
                    <div>
                      <div className="text-[11px] font-mono-num text-amber-300 uppercase">
                        {aw.seasonLabel} SEZON GALASI
                      </div>
                      <h3 className="font-display font-bold text-lg text-white">
                        {tr ? "Ballon d'Or & Küresel Ödüller" : "Ballon d'Or & Global Awards"}
                      </h3>
                    </div>
                    <div className="flex flex-wrap items-center gap-3 text-xs text-slate-300">
                      <span>
                        {tr ? 'Şampiyon:' : 'Champion:'} <strong className="text-[#b7ff4a]">{sh.championName}</strong>
                      </span>
                      {onShareSeasonCard && (
                        <button
                          type="button"
                          onClick={() => onShareSeasonCard(sh)}
                          className="px-3 py-1.5 rounded-lg bg-[#080d11] border border-[#00e5ff]/40 text-[#00e5ff] font-bold text-[11px] hover:bg-[#00e5ff] hover:text-[#080d11] cursor-pointer transition-colors"
                        >
                          {tr ? 'Paylaşım Kartı (PNG)' : 'Share Card'}
                        </button>
                      )}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                    {aw.ballonDorTop3.map((rec, idx) => (
                      <div
                        key={rec.playerId ?? idx}
                        className={`p-3.5 rounded-xl border ${
                          idx === 0
                            ? 'bg-amber-400/10 border-amber-400/50'
                            : 'bg-[#080d11] border-white/10'
                        }`}
                      >
                        <div className="text-[10px] font-mono-num font-bold text-amber-300">
                          {idx === 0 ? "1. BALLON D'OR" : `${idx + 1}. SIRA`} · {rec.leagueName ?? 'EU'}
                        </div>
                        <div className="font-display font-bold text-sm text-white mt-0.5">{rec.name}</div>
                        <div className="text-[11px] text-slate-400">{rec.clubName}</div>
                        <div className="font-mono-num text-xs text-[#b7ff4a] mt-1">
                          {tr ? 'GÜÇ' : 'OVR'} {rec.ovr} ·{' '}
                          <TappableStatBadge
                            text={`${rec.goals ?? 0}G ${rec.assists ?? 0}A`}
                            label={formatGoalAssistLabel(rec.goals ?? 0, rec.assists ?? 0, tr)}
                            borderClassName="border-[#b7ff4a]/60"
                          />
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
                    <div className="p-3 rounded-lg bg-[#080d11] border border-white/10">
                      <div className="text-[10px] text-[#00e5ff] font-mono-num">ALTIN AYAKKABI</div>
                      <div className="font-bold text-white mt-0.5">{aw.goldenBoot.name}</div>
                      <div className="text-[11px] text-slate-400">{aw.goldenBoot.clubName} · {aw.goldenBoot.goals} Gol</div>
                    </div>
                    <div className="p-3 rounded-lg bg-[#080d11] border border-white/10">
                      <div className="text-[10px] text-[#b7ff4a] font-mono-num">LİG GOL KRALI</div>
                      <div className="font-bold text-white mt-0.5">{aw.leagueGoldenBoot.name}</div>
                      <div className="text-[11px] text-slate-400">{aw.leagueGoldenBoot.clubName} · {aw.leagueGoldenBoot.goals} Gol</div>
                    </div>
                    <div className="p-3 rounded-lg bg-[#080d11] border border-white/10">
                      <div className="text-[10px] text-emerald-300 font-mono-num">GOLDEN BOY (U21)</div>
                      <div className="font-bold text-white mt-0.5">{aw.goldenBoy.name}</div>
                      <div className="text-[11px] text-slate-400">
                        {aw.goldenBoy.clubName} · {tr ? 'GÜÇ' : 'OVR'} {aw.goldenBoy.ovr}
                      </div>
                    </div>
                    <div className="p-3 rounded-lg bg-[#080d11] border border-white/10">
                      <div className="text-[10px] text-amber-300 font-mono-num">YASHIN & YILIN HOCASI</div>
                      <div className="font-bold text-white mt-0.5">
                        {aw.yashinTrophy.name} ({formatRoleLabel('GK', tr)})
                      </div>
                      <div className="text-[11px] text-slate-400">{aw.managerOfYear.name}</div>
                    </div>
                  </div>

                  {sh.userMovement && sh.userMovement.status !== 'STAYED' && (
                    <div
                      className={`p-3.5 rounded-lg border text-xs ${
                        sh.userMovement.status === 'PROMOTED'
                          ? 'bg-emerald-500/10 border-emerald-400/40 text-emerald-200'
                          : 'bg-rose-500/10 border-rose-400/40 text-rose-200'
                      }`}
                    >
                      <div className="font-display font-bold text-sm">{sh.userMovement.headline}</div>
                      <p className="text-[11px] opacity-90 mt-0.5">{sh.userMovement.detail}</p>
                    </div>
                  )}

                  {sh.movements && sh.movements.length > 0 && (
                    <div className="pt-3 border-t border-white/10 space-y-2">
                      <div className="text-[11px] font-mono-num uppercase text-[#00e5ff] font-bold">
                        {tr ? 'Sezon Sonu Yükselme & Küme Düşme Hareketleri' : 'Promotion & Relegation Summary'}
                      </div>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5 text-[11px]">
                        {sh.movements.map((mv, mvIdx) => {
                          const fromMeta = getLeagueMeta(mv.fromLeagueId);
                          const toMeta = getLeagueMeta(mv.toLeagueId);
                          return (
                            <div key={`${mv.fromLeagueId}_${mv.toLeagueId}_${mvIdx}`} className="p-3 rounded-lg bg-[#080d11] border border-white/10 space-y-1">
                              <div className="font-bold text-white flex items-center justify-between gap-2">
                                <span>{toMeta.shortName} ↔ {fromMeta.shortName}</span>
                                {mv.playOffWinnerName && (
                                  <span className="text-[10px] font-mono-num text-[#b7ff4a]">
                                    PO: {mv.playOffWinnerName}
                                  </span>
                                )}
                              </div>
                              <div className="text-emerald-300">
                                ▲ {tr ? 'Yükselen:' : 'Up:'} {mv.promotedNames.join(', ')}
                              </div>
                              <div className="text-rose-300">
                                ▼ {tr ? 'Düşen:' : 'Down:'} {mv.relegatedNames.join(', ')}
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>
      ) : (
        <div className="space-y-3">
          {memories.length === 0 ? (
            <div className="rounded-xl bg-[#111b21] border border-white/10 p-10 text-center space-y-2">
              <Camera className="w-10 h-10 text-slate-600 mx-auto" />
              <div className="font-display font-bold text-base text-white">
                {tr ? 'Kariyer Albümünüz Henüz Boş' : 'Album is Empty'}
              </div>
              <p className="text-xs text-slate-400">
                {tr
                  ? 'Derbi galibiyetleri, büyük skorlar, kupa zaferleri ve kritik imzalar otomatik olarak albümünüze eklenir.'
                  : 'Derbies, big wins, and milestone signings are captured here.'}
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {memories.map((mem) => (
                <div key={mem.id} className="rounded-xl bg-[#111b21] border border-white/10 p-5 space-y-2">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-mono-num font-bold text-[#00e5ff]">
                      {tr ? `Hafta ${mem.week}` : `Week ${mem.week}`} · {mem.tag}
                    </span>
                    <span className="font-mono-num text-[#b7ff4a] font-bold">{mem.score}</span>
                  </div>
                  <h3 className="font-display font-bold text-base text-white">{mem.title}</h3>
                  <div className="text-[11px] text-slate-400">{mem.opponentName}</div>
                  <p className="text-xs text-slate-300 leading-relaxed">{mem.highlight}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export { GuideScreen } from './GuideScreen';

