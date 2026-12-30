import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeftRight,
  ArrowUpDown,
  Camera,
  ChevronDown,
  ChevronUp,
  FastForward,
  Flame,
  MessageSquare,
  Pause,
  Play,
  RefreshCw,
  Share2,
  Shield,
  Sliders,
  Sparkles,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { soundEngine } from '../../engine/audio';
import { realignSlotsToFormation } from '../../engine/bestTacticsOptimizer';
import { formatRoleLabel } from '../../engine/displayFormat';
import {
  evaluateTeamTalk,
  formatMoney,
  getClubDisplayName,
  getClubShortName,
  getPlayerDisplayName,
  getStadiumDisplayName,
  getTeamTalkOptions,
  partitionMatchdaySquad,
  sanitizeNameValue,
} from '../../engine/hardcoreRules';
import {
  CameraAngle,
  Club,
  CompetitionId,
  Fixture,
  FormationId,
  GraphicsQuality,
  Language,
  LicenseMode,
  ManagerProfile,
  Mentality,
  PlayerKeyMomentPrompt,
  PressingIntensity,
  TacticsConfig,
  TeamTalkPhase,
  TeamTalkResult,
  TeamTalkTone,
  Tempo,
  ViewDimensionMode,
} from '../../engine/types';
import { getCupTitle } from '../../engine/tournamentEngine';
import { GoalReplay3DCanvas } from '../../three/GoalReplay3DCanvas';
import { Live2DTelemetry, LiveMatchSnapshot, Match3DEngineCanvas } from '../../three/Match3DEngineCanvas';
import type { SavedGoalReplayClip } from '../../three/replayBuffer';
import {
  evaluateLiveSubstitutions,
  suggestSubOut,
  type SubOutReason,
  type SubOutRecommendation,
} from '../../engine/matchEngine';
import type { MatchAnalysis } from '../../engine/matchAnalysis';
import { MatchAnalysisCard } from '../MatchAnalysisCard';
import { appStorage } from '../../engine/appStorage';
import { TACTIC_PRESETS, applyPreset, matchPreset, previewImpact } from '../../engine/tacticPresets';
import { DEFAULT_CAMERA_SETTINGS, sanitizeCameraSettings, type CameraSettings } from '../../three/cameraDirector';
import { isWebGLAvailable } from '../../three/webglUtils';
import { ClubCrest, ManagerPortraitSvg, PlayerAvatarSvg, TournamentEmblemSvg } from '../BrandArt';
import { Match2DPitchCanvas } from '../match/Match2DPitchCanvas';
import { ThreeErrorBoundary } from '../ThreeErrorBoundary';
import { WebGLFallbackBadge } from '../WebGLFallbackBadge';

interface MatchdayScreenProps {
  homeClub: Club;
  awayClub: Club;
  myClubId: string;
  manager: ManagerProfile;
  homeTactics: TacticsConfig;
  awayTactics: TacticsConfig;
  licenseMode: LicenseMode;
  language: Language;
  defaultCamera: CameraAngle;
  defaultViewMode?: ViewDimensionMode;
  crowdDensity: 'HIGH' | 'MEDIUM';
  graphicsQuality?: GraphicsQuality;
  performanceMode?: boolean;
  onTogglePerformanceMode?: () => void;
  showPlayerNamesIn3D: boolean;
  muted: boolean;
  competitionId?: CompetitionId;
  matchSeed?: string;
  stageLabel?: string;
  focusPlayerId?: string | null;
  focusPlayerStartOnBenchMinute?: number | null;
  playerCareerActive?: boolean;
  onToggleMute: () => void;
  onUpdateMyTactics: (next: TacticsConfig) => void;
  onApplyTeamTalkMorale: (delta: number) => void;
  onMatchCompleted: (snap: LiveMatchSnapshot) => void;
}

export const MatchdayScreen: React.FC<MatchdayScreenProps> = ({
  homeClub,
  awayClub,
  myClubId,
  manager,
  homeTactics,
  awayTactics,
  licenseMode,
  language,
  defaultCamera,
  defaultViewMode = '3D',
  crowdDensity,
  graphicsQuality = 'MEDIUM',
  performanceMode = false,
  onTogglePerformanceMode,
  showPlayerNamesIn3D,
  muted,
  competitionId,
  matchSeed,
  stageLabel,
  focusPlayerId = null,
  focusPlayerStartOnBenchMinute = null,
  playerCareerActive = false,
  onToggleMute,
  onUpdateMyTactics,
  onApplyTeamTalkMorale,
  onMatchCompleted,
}) => {
  const tr = language === 'tr';
  const [webglUnsupported, setWebglUnsupported] = useState<boolean>(() => !isWebGLAvailable());
  const [viewMode, setViewMode] = useState<ViewDimensionMode>(() =>
    isWebGLAvailable() ? defaultViewMode : '2D'
  );
  const handleWebGLUnavailable = useCallback(() => {
    setWebglUnsupported(true);
    setViewMode('2D');
  }, []);
  const liveTelemetryRef = useRef<Live2DTelemetry | null>(null);
  const [cameraAngle, setCameraAngle] = useState<CameraAngle>(playerCareerActive ? 'follow' : defaultCamera);
  const [activeKeyMoment, setActiveKeyMoment] = useState<PlayerKeyMomentPrompt | null>(null);
  const [focusSubbedIn, setFocusSubbedIn] = useState<boolean>(focusPlayerStartOnBenchMinute === null);
  const pendingKeyMomentResolutionRef = useRef<{ prompt: PlayerKeyMomentPrompt; optionId: string } | null>(null);
  const [cameraSettings, setCameraSettingsState] = useState<CameraSettings>(() => {
    try {
      return sanitizeCameraSettings(JSON.parse(appStorage.getItem('zm27_camera_settings') ?? 'null'));
    } catch {
      return DEFAULT_CAMERA_SETTINGS;
    }
  });
  const setCameraSettings = (next: CameraSettings) => {
    const clean = sanitizeCameraSettings(next);
    setCameraSettingsState(clean);
    try {
      appStorage.setItem('zm27_camera_settings', JSON.stringify(clean));
    } catch {
      /* depolama dolu: ayar bu maç için geçerli kalır */
    }
  };
  const [camPanelOpen, setCamPanelOpen] = useState(false);
  const [speed, setSpeed] = useState<1 | 2 | 4>(1);
  const [paused, setPaused] = useState(true); // Pause on launch for Pre-Match Team Talk!
  const [dockOpen, setDockOpen] = useState(true);

  const [teamTalkPhase, setTeamTalkPhase] = useState<'PRE_MATCH' | 'HALF_TIME' | null>('PRE_MATCH');
  const [preMatchBoost, setPreMatchBoost] = useState(0);
  const [halfTimeBoost, setHalfTimeBoost] = useState(0);
  const [selectedTalkId, setSelectedTalkId] = useState<string | null>(null);
  const [talkFeedback, setTalkFeedback] = useState<TeamTalkResult | null>(null);
  const teamTalkBodyRef = useRef<HTMLDivElement | null>(null);
  const teamTalkFeedbackRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  useEffect(() => {
    if (!teamTalkPhase || !talkFeedback) return;
    const raf = requestAnimationFrame(() => {
      const body = teamTalkBodyRef.current;
      if (body) {
        body.scrollTo({ top: body.scrollHeight, behavior: 'smooth' });
      }
    });
    return () => cancelAnimationFrame(raf);
  }, [teamTalkPhase, selectedTalkId, talkFeedback]);

  const [subModalOpen, setSubModalOpen] = useState(false);
  const [tacticsPanelOpen, setTacticsPanelOpen] = useState(false);
  const [subsUsed, setSubsUsed] = useState(0);
  const [subOutSlotIndex, setSubOutSlotIndex] = useState<number | null>(null);
  const [subbedOutIds, setSubbedOutIds] = useState<string[]>([]);

  const [snapshot, setSnapshot] = useState<LiveMatchSnapshot>({
    minute: 1,
    homeGoals: 0,
    awayGoals: 0,
    homeXg: 0,
    awayXg: 0,
    homeShots: 0,
    awayShots: 0,
    homePossession: 50,
    phase: 'FIRST_HALF',
    bannerText: null,
    events: [],
    playerConditions: {},
    injuredIds: [],
    yellowCardIds: [],
  });

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'h' || e.key === 'H') setDockOpen((v) => !v);
      if ((e.key === 'p' || e.key === 'P') && !teamTalkPhase && !subModalOpen) {
        setPaused((v) => !v);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [teamTalkPhase, subModalOpen]);

  const myClub = myClubId === homeClub.id ? homeClub : awayClub;
  const myTactics = myClubId === homeClub.id ? homeTactics : awayTactics;
  const myGoals = myClubId === homeClub.id ? snapshot.homeGoals : snapshot.awayGoals;
  const oppGoals = myClubId === homeClub.id ? snapshot.awayGoals : snapshot.homeGoals;

  const squadPartition = partitionMatchdaySquad(myClub, myTactics);
  const subbedOutIdSet = new Set(subbedOutIds);
  const benchPlayers = squadPartition.bench.filter((p) => !subbedOutIdSet.has(p.id));
  const nonSubbedReserves = squadPartition.reserves.filter((p) => !subbedOutIdSet.has(p.id));
  const suggestedOutId = suggestSubOut(
    myTactics.slots.flatMap((slot) => {
      const pl = myClub.players.find((x) => x.id === slot.playerId);
      return pl && !(snapshot.redCardIds ?? []).includes(pl.id)
        ? [{
            id: pl.id,
            positionGroup: pl.positionGroup,
            condition: snapshot.playerConditions[pl.id] ?? pl.condition,
            injured: snapshot.injuredIds.includes(pl.id),
          }]
        : [];
    })
  );

  const liveSubRecs = evaluateLiveSubstitutions({
    slots: myTactics.slots,
    players: myClub.players,
    conditions: snapshot.playerConditions,
    injuredIds: snapshot.injuredIds,
    yellowCardIds: snapshot.yellowCardIds,
    redCardIds: snapshot.redCardIds ?? [],
    benchPlayers,
    playerStats: snapshot.playerStats,
    minute: snapshot.minute,
  });
  const subRecByPlayerId = new Map<string, SubOutRecommendation>(
    liveSubRecs.map((rec) => [rec.playerId, rec])
  );
  const activeOutSlot = myTactics.slots.find((s) => s.slotIndex === subOutSlotIndex) ?? null;
  const activeRecForBench =
    (activeOutSlot?.playerId ? subRecByPlayerId.get(activeOutSlot.playerId) : undefined) ??
    liveSubRecs[0] ??
    null;

  const formatSubReason = (reason: SubOutReason): string => {
    if (reason === 'INJURED') return tr ? 'Sakat' : 'Injured';
    if (reason === 'LOW_CONDITION') return tr ? 'Kondisyon <%60' : 'Cond <60%';
    if (reason === 'YELLOW_RISK') return tr ? 'Sarı Kart Riski' : 'Yellow Risk';
    return tr ? 'Düşük Performans' : 'Low Rating';
  };

  const handleSelectTeamTalk = (optionId: string, tone: TeamTalkTone) => {
    if (!teamTalkPhase) return;
    soundEngine.playClick();
    const res = evaluateTeamTalk(teamTalkPhase, tone, manager.personality, myGoals - oppGoals);
    setSelectedTalkId(optionId);
    setTalkFeedback(res);
    onApplyTeamTalkMorale(res.moraleDelta);
    if (teamTalkPhase === 'PRE_MATCH') {
      setPreMatchBoost(res.tacticalBoost);
    } else {
      setHalfTimeBoost(res.tacticalBoost);
    }
  };

  const handleCloseTeamTalkAndResume = () => {
    soundEngine.playSuccess();
    setSnapshot((s) => ({
      ...s,
      bannerText: teamTalkPhase === 'PRE_MATCH' ? (tr ? 'MAÇ BAŞLADI' : 'KICK OFF') : null,
    }));
    setTeamTalkPhase(null);
    setSelectedTalkId(null);
    setTalkFeedback(null);
    setPaused(false);
  };

  const handleExecuteSub = (benchPlayerId: string) => {
    if (subOutSlotIndex === null || subsUsed >= 5) return;
    const outgoingSlot = myTactics.slots.find((s) => s.slotIndex === subOutSlotIndex);
    if (!outgoingSlot || !outgoingSlot.playerId) return;

    const outgoingId = outgoingSlot.playerId;
    const nextSlots = myTactics.slots.map((s) =>
      s.slotIndex === subOutSlotIndex ? { ...s, playerId: benchPlayerId } : s
    );

    const nextBenchIds = myTactics.benchPlayerIds.filter((id) => id !== benchPlayerId);

    soundEngine.playSubWhistle();
    onUpdateMyTactics({ ...myTactics, slots: nextSlots, benchPlayerIds: nextBenchIds });
    setSubbedOutIds((prev) => [...prev, outgoingId]);
    setSubsUsed((c) => c + 1);
    setSubOutSlotIndex(null);
  };

  const handleExecuteRecommendedSub = (rec: SubOutRecommendation) => {
    if (!rec.recommendedBenchId || subsUsed >= 5) return;
    const outgoingSlot = myTactics.slots.find((s) => s.slotIndex === rec.slotIndex);
    if (!outgoingSlot || !outgoingSlot.playerId) return;

    const outgoingId = outgoingSlot.playerId;
    const nextSlots = myTactics.slots.map((s) =>
      s.slotIndex === rec.slotIndex ? { ...s, playerId: rec.recommendedBenchId! } : s
    );
    const nextBenchIds = myTactics.benchPlayerIds.filter((id) => id !== rec.recommendedBenchId);

    soundEngine.playSubWhistle();
    onUpdateMyTactics({ ...myTactics, slots: nextSlots, benchPlayerIds: nextBenchIds });
    setSubbedOutIds((prev) => [...prev, outgoingId]);
    setSubsUsed((c) => c + 1);
    setSubOutSlotIndex(null);
  };

  return (
    <div className="fixed inset-0 z-40 bg-[#080d11] overflow-hidden select-none">
      {/* Isolated Full-Bleed 3D Match Stadium Canvas (kept mounted so 2D/3D stay 100% synced) */}
      <div className={viewMode === '2D' ? 'absolute inset-0 opacity-0 pointer-events-none' : 'absolute inset-0'}>
        <ThreeErrorBoundary
          onError={handleWebGLUnavailable}
          fallback={<div data-testid="match-3d-error-fallback" className="hidden" />}
        >
          <Match3DEngineCanvas
            homeClub={homeClub}
            awayClub={awayClub}
            myClubId={myClubId}
            homeTactics={homeTactics}
            awayTactics={awayTactics}
            licenseMode={licenseMode}
            cameraAngle={cameraAngle}
            cameraSettings={cameraSettings}
            speedMultiplier={speed}
            paused={paused || Boolean(teamTalkPhase) || subModalOpen || tacticsPanelOpen}
            hidden2D={viewMode === '2D'}
            crowdDensity={crowdDensity}
            graphicsQuality={performanceMode ? 'LOW' : graphicsQuality}
            showPlayerNamesIn3D={showPlayerNamesIn3D}
            preMatchBoost={preMatchBoost}
            halfTimeBoost={halfTimeBoost}
            competitionId={competitionId}
            matchSeed={matchSeed}
            managerProfile={manager}
            liveTelemetryRef={liveTelemetryRef}
            focusPlayerId={focusPlayerId}
            focusPlayerStartOnBenchMinute={focusPlayerStartOnBenchMinute}
            playerCareerActive={playerCareerActive}
            onFocusPlayerSubbedIn={() => setFocusSubbedIn(true)}
            onKeyMomentPrompt={(prompt) => setActiveKeyMoment(prompt)}
            pendingKeyMomentResolutionRef={pendingKeyMomentResolutionRef}
            onWebGLUnavailable={handleWebGLUnavailable}
            onHalfTimeReached={() => {
              setPaused(true);
              setTacticsPanelOpen(false);
              setCamPanelOpen(false);
              setSelectedTalkId(null);
              setTalkFeedback(null);
              setTeamTalkPhase('HALF_TIME');
            }}
            onUpdateSnapshot={setSnapshot}
            onFinishMatch={onMatchCompleted}
          />
        </ThreeErrorBoundary>
      </div>

      {viewMode === '2D' && <Match2DPitchCanvas telemetryRef={liveTelemetryRef} />}
      {webglUnsupported && (
        <WebGLFallbackBadge language={language} className="top-14 right-3 sm:top-16 sm:right-5" />
      )}

      {/* Pointer-transparent HUD Overlay (No backdrop-blur over WebGL!) */}
      <div className="pointer-events-none fixed inset-0 z-20 flex flex-col justify-between p-2.5 sm:p-5">
        {/* Top Area: Broadcast Scoreboard + Utility Controls + Timeline Bar */}
        <div className="flex flex-col gap-1.5 w-full">
        <div className="flex flex-wrap items-start justify-between gap-2 sm:gap-4">
          <div className="pointer-events-auto flex items-center gap-2 sm:gap-3 px-3 sm:px-4 py-1.5 sm:py-2 rounded-lg bg-[#080d11]/92 border border-white/15 shadow-lg">
            {competitionId && competitionId !== 'LEAGUE' && (
              <div className="pr-2 border-r border-white/15 flex items-center gap-1.5">
                <TournamentEmblemSvg cupId={competitionId} size={24} />
              </div>
            )}
            <div className="flex items-center gap-1.5 sm:gap-2">
              <ClubCrest club={homeClub} licenseMode={licenseMode} size={24} />
              <span className="font-display font-bold text-xs sm:text-sm text-white">
                {getClubShortName(homeClub, licenseMode)}
              </span>
            </div>

            <div className="px-2 sm:px-3 py-0.5 sm:py-1 rounded bg-[#111b21] font-mono-num font-bold text-base sm:text-lg text-[#b7ff4a]">
              {snapshot.homeGoals} - {snapshot.awayGoals}
            </div>

            <div className="flex items-center gap-1.5 sm:gap-2">
              <span className="font-display font-bold text-xs sm:text-sm text-white">
                {getClubShortName(awayClub, licenseMode)}
              </span>
              <ClubCrest club={awayClub} licenseMode={licenseMode} size={24} />
            </div>

            <div className="pl-2 sm:pl-3 border-l border-white/15 font-mono-num text-xs sm:text-sm font-bold text-[#00e5ff]">
              {snapshot.minute}&apos;
            </div>

            <div className="hidden md:flex items-center gap-3 pl-3 border-l border-white/15 text-xs text-slate-300 font-mono-num">
              <span>
                xG {snapshot.homeXg.toFixed(2)} - {snapshot.awayXg.toFixed(2)}
              </span>
              <span>
                %{snapshot.homePossession} / %{100 - snapshot.homePossession}
              </span>
            </div>
          </div>

          <div className="pointer-events-auto flex flex-wrap items-center gap-2">
            <div className="flex items-center p-0.5 rounded-lg bg-[#080d11]/92 border border-white/15 h-9">
              <button
                type="button"
                onClick={() => {
                  if (!isWebGLAvailable()) {
                    handleWebGLUnavailable();
                    return;
                  }
                  setWebglUnsupported(false);
                  setViewMode('3D');
                }}
                className={`px-2.5 h-full rounded text-xs font-bold cursor-pointer ${
                  viewMode === '3D' ? 'bg-[#b7ff4a] text-[#080d11]' : 'text-slate-300'
                }`}
              >
                3D
              </button>
              <button
                type="button"
                onClick={() => {
                  setCamPanelOpen(false);
                  setViewMode('2D');
                }}
                className={`px-2.5 h-full rounded text-xs font-bold cursor-pointer ${
                  viewMode === '2D' ? 'bg-[#00e5ff] text-[#080d11]' : 'text-slate-300'
                }`}
              >
                2D Mod
              </button>
            </div>
            <button
              type="button"
              data-testid="live-sub-button"
              onClick={() => setSubModalOpen(true)}
              className={`h-9 px-3 rounded-lg bg-[#080d11]/92 text-xs font-display font-bold flex items-center gap-1.5 cursor-pointer transition-all ${
                liveSubRecs.length > 0 && subsUsed < 5
                  ? 'border border-amber-400 text-amber-300 shadow-[0_0_14px_rgba(245,158,11,0.35)] hover:bg-amber-400 hover:text-[#080d11]'
                  : 'border border-[#00e5ff]/50 text-[#00e5ff] hover:bg-[#00e5ff] hover:text-[#080d11]'
              }`}
            >
              <ArrowLeftRight className="w-3.5 h-3.5" />
              <span>{tr ? `Değişiklik (${5 - subsUsed})` : `Subs (${5 - subsUsed})`}</span>
              {liveSubRecs.length > 0 && subsUsed < 5 && (
                <span className="ml-0.5 px-1.5 py-0.5 rounded bg-amber-500 text-[#080d11] text-[10px] font-black leading-none">
                  {liveSubRecs.length}
                </span>
              )}
            </button>
            <button
              type="button"
              onClick={() => setSpeed((s) => (s === 1 ? 2 : s === 2 ? 4 : 1))}
              className="h-9 px-3 rounded-lg bg-[#080d11]/92 border border-white/15 text-xs font-mono-num font-bold text-white hover:border-[#b7ff4a] flex items-center gap-1.5 cursor-pointer"
            >
              <FastForward className="w-3.5 h-3.5 text-[#b7ff4a]" />
              <span>{speed}x</span>
            </button>
            <button
              type="button"
              onClick={() => setPaused((p) => !p)}
              aria-label={paused ? 'Devam Et' : 'Duraklat'}
              className="w-9 h-9 rounded-lg bg-[#080d11]/92 border border-white/15 text-white hover:border-[#b7ff4a] flex items-center justify-center cursor-pointer"
            >
              {paused ? <Play className="w-4 h-4" /> : <Pause className="w-4 h-4" />}
            </button>
            {onTogglePerformanceMode && (
              <button
                type="button"
                onClick={onTogglePerformanceMode}
                aria-pressed={performanceMode}
                className={`h-9 px-2.5 rounded-lg border text-xs font-display font-bold cursor-pointer ${
                  performanceMode
                    ? 'bg-[#b7ff4a] text-[#080d11] border-[#b7ff4a]'
                    : 'bg-[#080d11]/92 border-white/15 text-slate-300 hover:border-[#00e5ff]'
                }`}
              >
                {performanceMode ? 'PERF: AÇIK' : 'PERF'}
              </button>
            )}
            <button
              type="button"
              onClick={onToggleMute}
              aria-label={muted ? 'Sesi Aç' : 'Sesi Kapat'}
              className="w-9 h-9 rounded-lg bg-[#080d11]/92 border border-white/15 text-white hover:border-[#b7ff4a] flex items-center justify-center cursor-pointer"
            >
              {muted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
            </button>
          </div>
        </div>

        {/* Key-Moment Timeline Dots (0'-90') & Compact Corner Event Toast */}
        <div className="flex items-start justify-between gap-3 w-full">
          <div className="pointer-events-none hidden sm:flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#080d11]/88 border border-white/10 w-64">
            <span className="font-mono-num text-[9px] text-slate-400">0&apos;</span>
            <div className="relative flex-1 h-1.5 rounded-full bg-white/10">
              <div
                className="h-full rounded-full bg-[#00e5ff]/70 transition-all duration-300"
                style={{ width: `${Math.min(100, Math.round((snapshot.minute / 90) * 100))}%` }}
              />
              {snapshot.events
                .filter((ev) => ev.type === 'GOAL' || ev.type === 'RED' || ev.type === 'YELLOW' || ev.type === 'SUB')
                .slice(0, 12)
                .map((ev, idx) => {
                  const pct = Math.min(98, Math.max(2, (ev.minute / 90) * 100));
                  const dotColor =
                    ev.type === 'GOAL'
                      ? 'bg-[#b7ff4a]'
                      : ev.type === 'RED'
                      ? 'bg-red-500'
                      : ev.type === 'YELLOW'
                      ? 'bg-amber-400'
                      : 'bg-sky-400';
                  return (
                    <span
                      key={`${ev.type}_${ev.minute}_${idx}`}
                      title={`${ev.minute}' ${ev.detail}`}
                      className={`absolute top-1/2 -translate-y-1/2 w-2 h-2 rounded-full ${dotColor} ring-1 ring-[#080d11]`}
                      style={{ left: `${pct}%` }}
                    />
                  );
                })}
            </div>
            <span className="font-mono-num text-[9px] text-slate-400">90&apos;</span>
          </div>

          {snapshot.bannerText && !teamTalkPhase && !activeKeyMoment && (
            <div
              data-testid="match-corner-banner"
              className="pointer-events-none ml-auto px-3.5 py-1.5 rounded-lg bg-[#080d11]/94 border border-[#00e5ff]/60 shadow-lg max-w-xs"
            >
              <div className="font-display font-bold text-xs tracking-wide text-[#b7ff4a] truncate">
                {snapshot.bannerText}
              </div>
            </div>
          )}
        </div>
        </div>

        {/* Player Career Bench Wait & Skip Bar */}
        {playerCareerActive && focusPlayerStartOnBenchMinute !== null && !focusSubbedIn && !teamTalkPhase && (
          <div className="pointer-events-auto self-center flex flex-wrap items-center gap-3 px-4 py-2 rounded-lg bg-[#080d11]/95 border border-amber-400/50 text-xs text-amber-100 shadow-lg">
            <span>
              {tr
                ? `Yedek Kulübesindesin · ~${focusPlayerStartOnBenchMinute}' civarı oyuna alınman bekleniyor`
                : `On the Bench · Expected sub-on around ${focusPlayerStartOnBenchMinute}'`}
            </span>
            <button
              type="button"
              onClick={() => {
                setSpeed(4);
                setPaused(false);
              }}
              className="px-3 py-1 rounded bg-[#b7ff4a] text-[#080d11] font-display font-bold cursor-pointer"
            >
              {tr ? 'Sahaya Girene Kadar Atla (4x)' : 'Fast-Forward to Sub (4x)'}
            </button>
          </div>
        )}

        {/* Player Career Hybrid Key Moment Decision HUD (Opaque over WebGL) */}
        {activeKeyMoment && (
          <div
            data-testid="player-key-moment-overlay"
            className="pointer-events-auto self-center w-full max-w-xl rounded-xl bg-[#080d11]/96 border-2 border-[#b7ff4a] p-5 shadow-2xl space-y-3.5"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="px-2.5 py-0.5 rounded bg-[#b7ff4a] text-[#080d11] font-display font-bold text-[11px] uppercase">
                {tr ? 'Kritik An · Karar Ver' : 'Key Moment · Decide'}
              </span>
              <span className="font-mono-num text-xs text-[#00e5ff] font-bold">
                {activeKeyMoment.minute}&apos;
              </span>
            </div>
            <h3 className="font-display text-base font-bold text-white">
              {tr ? activeKeyMoment.titleTr : activeKeyMoment.titleEn}
            </h3>
            <p className="text-xs text-slate-300 leading-relaxed">
              {tr ? activeKeyMoment.situationTr : activeKeyMoment.situationEn}
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              {activeKeyMoment.options.map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => {
                    soundEngine.playClick();
                    pendingKeyMomentResolutionRef.current = {
                      prompt: activeKeyMoment,
                      optionId: opt.id,
                    };
                    setActiveKeyMoment(null);
                  }}
                  className="p-3 rounded-lg bg-[#111b21] border border-white/15 hover:border-[#b7ff4a] text-left cursor-pointer transition-colors space-y-1"
                >
                  <div className="flex items-center justify-between gap-1">
                    <span className="font-display font-bold text-xs text-white">
                      {tr ? opt.labelTr : opt.labelEn}
                    </span>
                    <span className="font-mono-num text-[11px] font-bold text-[#b7ff4a]">
                      %{opt.successChancePct}
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-400">
                    {tr ? opt.hintTr : opt.hintEn}
                  </p>
                </button>
              ))}
            </div>
          </div>
        )}



        {/* Collapsible Bottom Control Dock */}
        <div className="flex flex-col items-center">
          <button
            type="button"
            onClick={() => setDockOpen((v) => !v)}
            className="pointer-events-auto mb-1.5 min-h-[44px] md:min-h-[32px] px-3.5 py-1.5 md:py-1 rounded-t-lg bg-[#111b21]/95 border border-b-0 border-white/15 text-[11px] font-medium text-slate-300 hover:text-white flex items-center gap-1.5 cursor-pointer"
          >
            {dockOpen ? <ChevronDown className="w-3.5 h-3.5" /> : <ChevronUp className="w-3.5 h-3.5" />}
            <span>
              {dockOpen ? (tr ? 'Paneli Gizle' : 'Hide HUD') : tr ? 'Taktik & Kamera' : 'Tactics & Cam'}
              <span className="zm-kbd-only ml-1 opacity-75">(H)</span>
            </span>
          </button>

          {dockOpen && (
            <div className="pointer-events-auto w-full max-w-4xl rounded-xl bg-[#080d11]/92 border border-white/15 p-3.5 shadow-2xl space-y-2.5">
              {viewMode === '3D' && camPanelOpen && (
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 rounded-lg border border-white/10 bg-white/5 p-3 text-[11px] text-slate-300">
                  <label className="block">
                    <span className="flex justify-between"><span>{tr ? 'Görüş açısı' : 'FOV'}</span><b className="font-mono-num text-white">{Math.round(cameraSettings.fov)}°</b></span>
                    <input type="range" min={26} max={56} step={1} value={cameraSettings.fov} onChange={(e) => setCameraSettings({ ...cameraSettings, fov: +e.target.value })} className="w-full accent-[#00e5ff]" />
                  </label>
                  <label className="block">
                    <span className="flex justify-between"><span>{tr ? 'Yumuşaklık' : 'Smoothness'}</span><b className="font-mono-num text-white">{Math.round(cameraSettings.smoothing * 100)}</b></span>
                    <input type="range" min={0} max={100} step={5} value={Math.round(cameraSettings.smoothing * 100)} onChange={(e) => setCameraSettings({ ...cameraSettings, smoothing: +e.target.value / 100 })} className="w-full accent-[#00e5ff]" />
                  </label>
                  <label className="block">
                    <span className="flex justify-between"><span>{tr ? 'Mesafe' : 'Distance'}</span><b className="font-mono-num text-white">%{Math.round(cameraSettings.distance * 100)}</b></span>
                    <input type="range" min={70} max={140} step={5} value={Math.round(cameraSettings.distance * 100)} onChange={(e) => setCameraSettings({ ...cameraSettings, distance: +e.target.value / 100 })} className="w-full accent-[#00e5ff]" />
                  </label>
                  <div className="flex flex-wrap items-end justify-between gap-2">
                    <button type="button" onClick={() => setCameraSettings({ ...cameraSettings, shake: !cameraSettings.shake })} className={`px-2.5 py-1 rounded text-xs font-medium cursor-pointer ${cameraSettings.shake ? 'bg-[#b7ff4a] text-[#080d11] font-bold' : 'bg-[#111b21] text-slate-300'}`}>
                      {tr ? 'Sarsıntı' : 'Shake'}: {cameraSettings.shake ? (tr ? 'Açık' : 'On') : (tr ? 'Kapalı' : 'Off')}
                    </button>
                    <button type="button" onClick={() => setCameraSettings({ ...cameraSettings, replay: !cameraSettings.replay })} className={`px-2.5 py-1 rounded text-xs font-medium cursor-pointer ${cameraSettings.replay ? 'bg-[#b7ff4a] text-[#080d11] font-bold' : 'bg-[#111b21] text-slate-300'}`}>
                      {tr ? 'Gol Tekrarı' : 'Goal Replay'}: {cameraSettings.replay ? (tr ? 'Açık' : 'On') : (tr ? 'Kapalı' : 'Off')}
                    </button>
                    <button type="button" onClick={() => setCameraSettings({ ...cameraSettings, showFps: !cameraSettings.showFps })} className={`px-2.5 py-1 rounded text-xs font-medium cursor-pointer ${cameraSettings.showFps ? 'bg-[#b7ff4a] text-[#080d11] font-bold' : 'bg-[#111b21] text-slate-300'}`}>
                      FPS: {cameraSettings.showFps ? (tr ? 'Açık' : 'On') : (tr ? 'Kapalı' : 'Off')}
                    </button>
                    <button type="button" onClick={() => setCameraSettings(DEFAULT_CAMERA_SETTINGS)} className="px-2.5 py-1 rounded text-xs bg-[#111b21] text-slate-300 hover:text-white cursor-pointer">
                      {tr ? 'Sıfırla' : 'Reset'}
                    </button>
                  </div>
                </div>
              )}
              <div className="flex flex-wrap items-center justify-between gap-2 sm:gap-3">
                {/* Camera Angle Selector (3D Modu için) */}
                {viewMode === '3D' && (
                  <>
                    <div data-testid="match-camera-controls" className="flex flex-wrap items-center gap-1.5">
                      <Camera className="w-3.5 h-3.5 text-[#00e5ff] mr-1" />
                      {(
                        [
                          ['broadcast', tr ? 'Yayın' : 'TV'],
                          ['tactical', tr ? 'Taktik' : 'Tactical'],
                          ['behind_goal', tr ? 'Kale Arkası' : 'Goal'],
                          ['dynamic', tr ? 'Dinamik' : 'Dynamic'],
                          ['follow', tr ? 'Takip' : 'Follow'],
                          ['sideline', tr ? 'Yan Hat' : 'Sideline'],
                          ['orbit', tr ? 'Drone' : 'Drone'],
                          ['auto', tr ? 'Otomatik' : 'Auto'],
                        ] as const
                      ).map(([id, label]) => (
                        <button
                          key={id}
                          type="button"
                          onClick={() => setCameraAngle(id)}
                          className={`px-2.5 py-1 rounded text-xs font-medium cursor-pointer transition-colors ${
                            cameraAngle === id
                              ? 'bg-[#00e5ff] text-[#080d11] font-bold'
                              : 'bg-[#111b21] text-slate-300 hover:text-white'
                          }`}
                        >
                          {label}
                        </button>
                      ))}
                    </div>

                    <button
                      type="button"
                      onClick={() => setCamPanelOpen((v) => !v)}
                      className={`px-2.5 py-1 rounded text-xs font-medium cursor-pointer ${camPanelOpen ? 'bg-[#00e5ff] text-[#080d11] font-bold' : 'bg-[#111b21] text-slate-300 hover:text-white'}`}
                    >
                      {tr ? 'Kamera Ayarı' : 'Cam Settings'}
                    </button>
                  </>
                )}

                {/* Live Tactical Shouts */}
                <div className="flex flex-wrap items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => onUpdateMyTactics({ ...myTactics, mentality: 'ATTACKING', pressing: 'HIGH' })}
                    className={`px-2.5 py-1 rounded text-xs font-medium cursor-pointer ${
                      myTactics.mentality === 'ATTACKING'
                        ? 'bg-[#b7ff4a] text-[#080d11] font-bold'
                        : 'bg-[#111b21] text-slate-200 hover:border-white/30'
                    }`}
                  >
                    {tr ? 'Baskıyı Artır' : 'Push Forward'}
                  </button>
                  <button
                    type="button"
                    onClick={() => onUpdateMyTactics({ ...myTactics, mentality: 'BALANCED', pressing: 'MEDIUM' })}
                    className={`px-2.5 py-1 rounded text-xs font-medium cursor-pointer ${
                      myTactics.mentality === 'BALANCED'
                        ? 'bg-[#b7ff4a] text-[#080d11] font-bold'
                        : 'bg-[#111b21] text-slate-200'
                    }`}
                  >
                    {tr ? 'Dengeli' : 'Balanced'}
                  </button>
                  <button
                    type="button"
                    onClick={() => onUpdateMyTactics({ ...myTactics, mentality: 'DEFENSIVE', pressing: 'LOW' })}
                    className={`px-2.5 py-1 rounded text-xs font-medium cursor-pointer ${
                      myTactics.mentality === 'DEFENSIVE'
                        ? 'bg-[#b7ff4a] text-[#080d11] font-bold'
                        : 'bg-[#111b21] text-slate-200'
                    }`}
                  >
                    {tr ? 'Skoru Koru' : 'Park Bus'}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      soundEngine.playClick();
                      setTacticsPanelOpen(true);
                    }}
                    className="flex items-center gap-1.5 px-3 py-1 rounded text-xs font-bold bg-emerald-500/20 border border-emerald-400/50 text-emerald-300 hover:bg-emerald-500 hover:text-slate-950 cursor-pointer transition-colors"
                  >
                    <Sliders className="w-3.5 h-3.5" />
                    <span>{tr ? 'Taktik Paneli' : 'Tactics Panel'}</span>
                  </button>
                </div>
              </div>

              {/* Live Momentum & Possession Bar + Single-line Commentary Strip */}
              <div className="pt-2 border-t border-white/10 space-y-1.5">
                <div className="flex items-center gap-2 text-[10px] font-mono-num">
                  <span className="font-bold text-[#b7ff4a] w-16 truncate">
                    {getClubShortName(homeClub, licenseMode)} %{snapshot.homePossession}
                  </span>
                  <div className="flex-1 h-2 rounded-full overflow-hidden bg-white/10 flex">
                    <div
                      className="h-full transition-all duration-300"
                      style={{
                        width: `${Math.max(15, Math.min(85, snapshot.homePossession))}%`,
                        backgroundColor: homeClub.primaryColor,
                      }}
                    />
                    <div
                      className="h-full flex-1 transition-all duration-300"
                      style={{ backgroundColor: awayClub.primaryColor }}
                    />
                  </div>
                  <span className="font-bold text-[#00e5ff] w-16 text-right truncate">
                    %{100 - snapshot.homePossession} {getClubShortName(awayClub, licenseMode)}
                  </span>
                  <span className="hidden md:inline text-slate-400 pl-2 border-l border-white/10">
                    {tr ? `Şut ${snapshot.homeShots}-${snapshot.awayShots}` : `Shots ${snapshot.homeShots}-${snapshot.awayShots}`}
                  </span>
                </div>

                <div
                  className="flex items-center justify-between gap-4 px-2.5 py-1 rounded text-xs border-l-2"
                  style={{
                    borderLeftColor:
                      snapshot.events[0]?.teamId === awayClub.id
                        ? awayClub.primaryColor
                        : homeClub.primaryColor,
                    backgroundColor: 'rgba(17,27,33,0.7)',
                  }}
                >
                  <div className="text-slate-100 truncate">
                    {snapshot.events[0] ? (
                      <>
                        <span className="font-mono-num text-[#b7ff4a] font-bold mr-2">
                          {snapshot.events[0].minute}&apos;
                        </span>
                        <span>{snapshot.events[0].detail}</span>
                      </>
                    ) : (
                      <span>{getStadiumDisplayName(homeClub, licenseMode)}</span>
                    )}
                  </div>
                  <div className="flex items-center gap-3 shrink-0 text-[10px] font-mono-num text-slate-400">
                    {snapshot.injuredIds.length > 0 && (
                      <span className="text-red-400 font-bold">
                        {snapshot.injuredIds.length} {tr ? 'Sakatlık' : 'Injury'}
                      </span>
                    )}
                    <span className="hidden sm:inline">
                      xG {snapshot.homeXg.toFixed(2)}-{snapshot.awayXg.toFixed(2)}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Sleek Live In-Match Tactical Panel Slide-Over */}
      {tacticsPanelOpen && !teamTalkPhase && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={tr ? 'Canlı Maç Taktik Paneli' : 'Live Match Tactics'}
          className="fixed inset-0 z-50 bg-black/65 backdrop-blur-xs flex justify-end"
          onClick={() => setTacticsPanelOpen(false)}
        >
          <div
            className="w-full max-w-md h-full bg-[#09111d] border-l border-emerald-400/25 px-4 sm:px-5 pt-[max(1rem,env(safe-area-inset-top))] pb-[max(1rem,env(safe-area-inset-bottom))] overflow-y-auto overscroll-contain touch-pan-y text-slate-100 shadow-2xl flex flex-col justify-between gap-5"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="space-y-5">
              <div className="flex items-center justify-between border-b border-white/10 pb-3.5">
                <div className="flex items-center gap-2.5">
                  <div className="h-9 w-9 rounded-xl bg-emerald-500/15 border border-emerald-400/30 flex items-center justify-center text-emerald-400">
                    <Sliders className="w-4 h-4" />
                  </div>
                  <div>
                    <h3 className="font-display font-bold text-base text-white">
                      {tr ? 'Canlı Maç Taktik Paneli' : 'Live Match Tactics'}
                    </h3>
                    <p className="text-[11px] text-slate-400">
                      {snapshot.minute}&apos; · {myTactics.formation} · {myTactics.mentality}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  data-zm-close="true"
                  aria-label={tr ? 'Kapat' : 'Close'}
                  onClick={() => setTacticsPanelOpen(false)}
                  className="zm-touch-close shrink-0 rounded-lg text-slate-400 hover:bg-white/10 hover:text-white cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Formation */}
              <div>
                <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-2">
                  {tr ? 'Diziliş (Anlık Geçiş)' : 'Formation'}
                </div>
                <div className="grid grid-cols-4 gap-1.5">
                  {(['4-3-3', '4-2-3-1', '3-5-2', '5-4-1', '4-4-2', '3-4-2-1', '4-1-4-1', '4-2-4'] as FormationId[]).map(
                    (form) => (
                      <button
                        key={form}
                        type="button"
                        onClick={() => {
                          const nextSlots = realignSlotsToFormation(myTactics.slots, myClub.players, form);
                          soundEngine.playClick();
                          onUpdateMyTactics({ ...myTactics, formation: form, slots: nextSlots });
                        }}
                        className={`py-2 rounded-lg text-xs font-mono-num font-bold border transition cursor-pointer ${
                          myTactics.formation === form
                            ? 'bg-emerald-500 text-slate-950 border-emerald-400'
                            : 'bg-white/5 text-slate-300 border-white/10 hover:border-white/30'
                        }`}
                      >
                        {form}
                      </button>
                    )
                  )}
                </div>
              </div>

              {/* Taktik Presetleri + Tahmini Etki */}
              <div>
                <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-2">
                  {tr ? 'Taktik Presetleri' : 'Tactic Presets'}
                </div>
                <div className="grid grid-cols-2 gap-2">
                  {TACTIC_PRESETS.map((p) => (
                    <button
                      key={p.id}
                      type="button"
                      title={tr ? p.descTr : p.descEn}
                      onClick={() => {
                        soundEngine.playClick();
                        onUpdateMyTactics(applyPreset(myTactics, p));
                      }}
                      className={`py-2 px-3 rounded-lg text-xs font-semibold border transition cursor-pointer text-left ${
                        matchPreset(myTactics)?.id === p.id
                          ? 'bg-[#b7ff4a] text-[#080d11] border-[#b7ff4a] font-bold'
                          : 'bg-white/5 text-slate-300 border-white/10 hover:bg-white/10'
                      }`}
                    >
                      {tr ? p.tr : p.en}
                    </button>
                  ))}
                </div>
                {matchPreset(myTactics) && (
                  <div className="mt-1.5 text-[11px] text-slate-400">
                    {tr ? matchPreset(myTactics)!.descTr : matchPreset(myTactics)!.descEn}
                  </div>
                )}
                {(() => {
                  const imp = previewImpact(myTactics);
                  const rows: Array<[string, number, boolean]> = [
                    [tr ? 'Hücum gücü' : 'Attack', imp.attack, true],
                    [tr ? 'Savunma gücü' : 'Defence', imp.defense, true],
                    [tr ? 'Orta saha' : 'Midfield', imp.midfield, true],
                    [tr ? 'Yaratılan şans' : 'Chances for', imp.chancesFor, true],
                    [tr ? 'Yenilen şans' : 'Chances against', imp.chancesAgainst, false],
                    [tr ? 'Ek yorgunluk' : 'Extra fatigue', imp.fatigue, false],
                  ];
                  return (
                    <div className="mt-2 grid grid-cols-2 gap-x-3 gap-y-1 rounded-lg border border-white/10 bg-white/5 p-2.5 text-[11px]">
                      <div className="col-span-2 text-[10px] uppercase tracking-wider text-slate-500">
                        {tr ? 'Tahmini etki (dengeli taktiğe göre)' : 'Estimated impact (vs. balanced)'}
                      </div>
                      {rows.map(([label, v, higherIsBetter]) => {
                        const good = v === 0 ? null : higherIsBetter ? v > 0 : v < 0;
                        return (
                          <div key={label} className="flex justify-between">
                            <span className="text-slate-400">{label}</span>
                            <b className={`font-mono-num ${good === null ? 'text-slate-300' : good ? 'text-[#b7ff4a]' : 'text-red-400'}`}>
                              {v > 0 ? '+' : ''}{v}{label === (tr ? 'Hücum gücü' : 'Attack') || label === (tr ? 'Savunma gücü' : 'Defence') || label === (tr ? 'Orta saha' : 'Midfield') ? '' : '%'}
                            </b>
                          </div>
                        );
                      })}
                    </div>
                  );
                })()}
              </div>

              {/* Mentality */}
              <div>
                <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-2">
                  {tr ? 'Oyun Zihniyeti' : 'Mentality'}
                </div>
                <div className="grid grid-cols-2 gap-2">
                  {(
                    [
                      ['DEFENSIVE', tr ? 'Savunma' : 'Defensive'],
                      ['BALANCED', tr ? 'Dengeli' : 'Balanced'],
                      ['ATTACKING', tr ? 'Hücum' : 'Attacking'],
                      ['ALL_OUT', tr ? 'Tam Hücum' : 'All-Out Attack'],
                    ] as Array<[Mentality, string]>
                  ).map(([val, lbl]) => (
                    <button
                      key={val}
                      type="button"
                      onClick={() => onUpdateMyTactics({ ...myTactics, mentality: val })}
                      className={`py-2 px-3 rounded-lg text-xs font-semibold border transition cursor-pointer ${
                        myTactics.mentality === val
                          ? 'bg-[#b7ff4a] text-[#080d11] border-[#b7ff4a] font-bold'
                          : 'bg-white/5 text-slate-300 border-white/10 hover:bg-white/10'
                      }`}
                    >
                      {lbl}
                    </button>
                  ))}
                </div>
              </div>

              {/* Pressing */}
              <div>
                <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-2">
                  {tr ? 'Pres Şiddeti' : 'Pressing Intensity'}
                </div>
                <div className="grid grid-cols-2 gap-2">
                  {(
                    [
                      ['LOW', tr ? 'Düşük Blok' : 'Low Block'],
                      ['MEDIUM', tr ? 'Orta Pres' : 'Medium'],
                      ['HIGH', tr ? 'Yüksek Pres' : 'High Press'],
                      ['GEGENPRESS', 'Gegenpress'],
                    ] as Array<[PressingIntensity, string]>
                  ).map(([val, lbl]) => (
                    <button
                      key={val}
                      type="button"
                      onClick={() => onUpdateMyTactics({ ...myTactics, pressing: val })}
                      className={`py-2 px-3 rounded-lg text-xs font-semibold border transition cursor-pointer ${
                        myTactics.pressing === val
                          ? 'bg-cyan-400 text-slate-950 border-cyan-300 font-bold'
                          : 'bg-white/5 text-slate-300 border-white/10 hover:bg-white/10'
                      }`}
                    >
                      {lbl}
                    </button>
                  ))}
                </div>
              </div>

              {/* Tempo */}
              <div>
                <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-2">
                  {tr ? 'Oyun Temposu' : 'Tempo'}
                </div>
                <div className="grid grid-cols-3 gap-2">
                  {(
                    [
                      ['SLOW', tr ? 'Sabırlı' : 'Slow'],
                      ['NORMAL', tr ? 'Normal' : 'Normal'],
                      ['FAST', tr ? 'Yüksek' : 'Fast'],
                    ] as Array<[Tempo, string]>
                  ).map(([val, lbl]) => (
                    <button
                      key={val}
                      type="button"
                      onClick={() => onUpdateMyTactics({ ...myTactics, tempo: val })}
                      className={`py-2 rounded-lg text-xs font-semibold border transition cursor-pointer ${
                        myTactics.tempo === val
                          ? 'bg-amber-400 text-slate-950 border-amber-300 font-bold'
                          : 'bg-white/5 text-slate-300 border-white/10 hover:bg-white/10'
                      }`}
                    >
                      {lbl}
                    </button>
                  ))}
                </div>
              </div>

              {/* Defensive Line */}
              <div className="rounded-xl bg-white/5 border border-white/10 p-3.5">
                <div className="flex items-center justify-between text-xs mb-2">
                  <span className="font-semibold text-slate-300">
                    {tr ? 'Savunma Çizgisi' : 'Defensive Line'}
                  </span>
                  <span className="font-mono-num font-bold text-emerald-400">{myTactics.defensiveLine}</span>
                </div>
                <input
                  type="range"
                  min={20}
                  max={90}
                  step={5}
                  value={myTactics.defensiveLine}
                  onChange={(e) =>
                    onUpdateMyTactics({ ...myTactics, defensiveLine: Number(e.target.value) })
                  }
                  className="w-full accent-emerald-400"
                />
              </div>
            </div>

            <div className="flex items-center gap-2 pt-3 border-t border-white/10">
              <button
                type="button"
                onClick={() => {
                  setTacticsPanelOpen(false);
                  setSubModalOpen(true);
                }}
                className="flex-1 py-2.5 px-3 rounded-xl bg-white/10 border border-white/15 text-xs font-bold text-white hover:bg-white/15 flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <ArrowLeftRight className="w-4 h-4 text-[#00e5ff]" />
                <span>{tr ? `Değişiklik (${5 - subsUsed})` : `Subs (${5 - subsUsed})`}</span>
              </button>
              <button
                type="button"
                onClick={() => setTacticsPanelOpen(false)}
                className="flex-1 py-2.5 px-4 rounded-xl bg-emerald-500 text-slate-950 text-xs font-black hover:bg-emerald-400 cursor-pointer"
              >
                {tr ? 'Maça Devam Et' : 'Resume Match'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Pre-Match & Half-Time Locker Room Team Talk Modal */}
      {teamTalkPhase && !subModalOpen && (
        <div
          data-testid="team-talk-modal"
          className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center pt-[max(0.5rem,env(safe-area-inset-top))] pb-[max(0.5rem,env(safe-area-inset-bottom))] pl-[max(0.5rem,env(safe-area-inset-left))] pr-[max(0.5rem,env(safe-area-inset-right))] sm:p-4"
        >
          <div className="w-full max-w-2xl h-[min(100%,760px)] max-h-full min-h-0 rounded-2xl bg-[#111b21] border border-white/15 shadow-2xl flex flex-col overflow-hidden">
            {/* Fixed Header */}
            <div className="shrink-0 p-2.5 sm:p-4 border-b border-white/10 space-y-2 sm:space-y-2.5">
              {competitionId && competitionId !== 'LEAGUE' && (
                <div className="flex items-center justify-between gap-2.5 p-2 sm:p-3 rounded-xl bg-[#071124] border border-blue-400/35">
                  <div className="flex items-center gap-2 sm:gap-3 min-w-0">
                    <TournamentEmblemSvg cupId={competitionId} size={36} />
                    <div className="min-w-0">
                      <div className="text-[10px] sm:text-[11px] font-mono-num uppercase tracking-widest text-[#00e5ff] font-bold truncate">
                        {getCupTitle(competitionId, language)}
                      </div>
                      <div className="font-display font-bold text-xs sm:text-base text-white truncate">
                        {stageLabel ?? (tr ? 'Resmi Turnuva Maçı' : 'Official Tournament Night')}
                      </div>
                      <div className="hidden sm:block text-[11px] text-slate-300 mt-0.5 truncate">
                        {getStadiumDisplayName(homeClub, licenseMode)}
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <ClubCrest club={homeClub} licenseMode={licenseMode} size={26} />
                    <span className="font-mono-num text-[11px] text-slate-400">VS</span>
                    <ClubCrest club={awayClub} licenseMode={licenseMode} size={26} />
                  </div>
                </div>
              )}

              <div className="flex items-center justify-between gap-2.5">
                <div className="flex items-center gap-2.5 min-w-0">
                  <div className="shrink-0">
                    <ManagerPortraitSvg appearance={manager.appearance} age={manager.age} photoUrl={manager.customPhotoDataUrl} size={44} />
                  </div>
                  <div className="min-w-0">
                    <div className="text-[11px] sm:text-xs font-mono-num text-[#00e5ff] uppercase tracking-wider truncate">
                      {teamTalkPhase === 'PRE_MATCH'
                        ? tr
                          ? 'Maç Öncesi Takım Konuşması'
                          : 'Pre-Match Dressing Room Talk'
                        : tr
                        ? `Devre Arası Takım Konuşması (${snapshot.homeGoals}-${snapshot.awayGoals})`
                        : `Half-Time Team Talk (${snapshot.homeGoals}-${snapshot.awayGoals})`}
                    </div>
                    <h2 className="font-display font-bold text-sm sm:text-lg text-white mt-0.5 truncate">
                      {sanitizeNameValue(`${manager.firstName ?? ''} ${manager.lastName ?? ''}`, 'Teknik Direktör')}
                    </h2>
                    <p className="text-[11px] sm:text-xs text-slate-400 truncate">
                      {getClubDisplayName(homeClub, licenseMode)} VS {getClubDisplayName(awayClub, licenseMode)}
                    </p>
                  </div>
                </div>

                {teamTalkPhase === 'HALF_TIME' && (
                  <button
                    type="button"
                    data-testid="team-talk-subs-btn"
                    onClick={() => setSubModalOpen(true)}
                    className="shrink-0 whitespace-nowrap min-h-[36px] px-2.5 sm:px-3 py-1.5 sm:py-2 rounded-lg bg-[#080d11] border border-[#00e5ff]/50 text-[11px] sm:text-xs font-bold text-[#00e5ff] hover:bg-[#00e5ff] hover:text-[#080d11] flex items-center gap-1.5 cursor-pointer"
                  >
                    <ArrowLeftRight className="w-3.5 h-3.5" />
                    <span>{tr ? 'Oyuncu Değiştir' : 'Make Subs'}</span>
                  </button>
                )}
              </div>
            </div>

            {/* Scrollable Body (Stats + Options + Squad Reaction) */}
            <div
              ref={teamTalkBodyRef}
              data-testid="team-talk-body"
              className="flex-1 min-h-0 overflow-y-auto overscroll-contain touch-pan-y p-2.5 sm:p-4 space-y-2.5 sm:space-y-3"
            >
              {teamTalkPhase === 'HALF_TIME' && (
                <div className="grid grid-cols-3 gap-1.5 sm:gap-3 p-2 sm:p-3 rounded-lg bg-[#080d11] border border-white/5 text-center text-[11px] sm:text-xs">
                  <div>
                    <div className="text-slate-400">xG</div>
                    <div className="font-mono-num font-bold text-white mt-0.5">
                      {snapshot.homeXg.toFixed(2)} - {snapshot.awayXg.toFixed(2)}
                    </div>
                  </div>
                  <div>
                    <div className="text-slate-400">{tr ? 'Şutlar' : 'Shots'}</div>
                    <div className="font-mono-num font-bold text-white mt-0.5">
                      {snapshot.homeShots} - {snapshot.awayShots}
                    </div>
                  </div>
                  <div>
                    <div className="text-slate-400">{tr ? 'Topla Oynama' : 'Possession'}</div>
                    <div className="font-mono-num font-bold text-[#00e5ff] mt-0.5">
                      {tr
                        ? `%${snapshot.homePossession} - %${100 - snapshot.homePossession}`
                        : `${snapshot.homePossession}% - ${100 - snapshot.homePossession}%`}
                    </div>
                  </div>
                  <div>
                    <div className="text-slate-400">PPDA</div>
                    <div className="font-mono-num font-bold text-white mt-0.5">
                      {(snapshot.homePpda ?? 0).toFixed(1)} - {(snapshot.awayPpda ?? 0).toFixed(1)}
                    </div>
                  </div>
                  <div className="col-span-2">
                    <div className="text-slate-400">Momentum</div>
                    <div className="relative mt-2 h-2 overflow-hidden rounded bg-white/10">
                      <div
                        className="absolute top-0 bottom-0 bg-[#b7ff4a]"
                        style={{
                          left: `${50 + Math.min(0, snapshot.momentum ?? 0) * 50}%`,
                          width: `${Math.abs(snapshot.momentum ?? 0) * 50}%`,
                        }}
                      />
                      <div className="absolute top-0 bottom-0 left-1/2 w-px bg-white/40" />
                    </div>
                  </div>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 sm:gap-2.5">
                {getTeamTalkOptions(teamTalkPhase, myGoals - oppGoals, manager.personality).map((opt) => {
                  const isChosen = selectedTalkId === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      data-testid={`team-talk-option-${opt.id}`}
                      onClick={() => handleSelectTeamTalk(opt.id, opt.tone)}
                      className={`text-left p-2.5 sm:p-3 rounded-xl border transition-colors cursor-pointer ${
                        isChosen
                          ? 'bg-[#0a1128] border-[#b7ff4a]'
                          : 'bg-[#080d11] border-white/10 hover:border-white/30'
                      }`}
                    >
                      <div className="font-display font-bold text-xs text-[#00e5ff]">{opt.labelTr}</div>
                      <p className="text-xs text-slate-200 mt-1 leading-relaxed italic">{opt.speechTr}</p>
                    </button>
                  );
                })}
              </div>

              {talkFeedback && (
                <div
                  ref={teamTalkFeedbackRef}
                  data-testid="team-talk-feedback"
                  className="p-3 sm:p-4 rounded-xl bg-[#0a1128] border border-[#00e5ff]/50 space-y-1.5"
                >
                  <div className="flex items-center gap-1.5 text-xs font-bold text-[#00e5ff]">
                    <Flame className="w-4 h-4 text-[#b7ff4a]" />
                    <span>{tr ? 'Soyunma Odası Tepkisi' : 'Squad Reaction'}</span>
                  </div>
                  <p className="text-xs sm:text-sm text-white">{talkFeedback.reactionText}</p>
                </div>
              )}
            </div>

            {/* Pinned Bottom Action Footer (Always visible on mobile, tablet & desktop) */}
            <div className="shrink-0 px-3 py-2.5 sm:px-5 sm:py-3.5 border-t border-white/10 bg-[#0d141b] flex flex-wrap items-center justify-between gap-2.5">
              {talkFeedback ? (
                <span className="text-[11px] font-medium text-[#00e5ff] truncate">
                  {tr ? 'Konuşma tamamlandı — sahaya çıkabilirsiniz.' : 'Talk delivered — ready to resume.'}
                </span>
              ) : (
                <span className="hidden sm:inline text-[11px] text-slate-400">
                  {tr ? 'Konuşma seçebilir veya doğrudan devam edebilirsiniz.' : 'Pick a speech or continue directly.'}
                </span>
              )}
              <button
                type="button"
                data-testid="team-talk-continue"
                onClick={handleCloseTeamTalkAndResume}
                className="w-full sm:w-auto sm:ml-auto min-h-[44px] px-5 py-2.5 rounded-xl bg-[#b7ff4a] hover:bg-[#c8ff70] text-[#080d11] font-display font-bold text-sm flex items-center justify-center gap-2 cursor-pointer"
              >
                <Play className="w-4 h-4 fill-current" />
                <span>
                  {teamTalkPhase === 'PRE_MATCH'
                    ? talkFeedback
                      ? tr
                        ? 'Sahaya Çık & Maçı Başlat'
                        : 'Kick Off Match'
                      : tr
                      ? 'Konuşma Yapmadan Başla'
                      : 'Skip & Kick Off'
                    : tr
                    ? 'İkinci Yarıyı Başlat'
                    : 'Start Second Half'}
                </span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Live In-Match Substitution Modal */}
      {subModalOpen && (
        <div
          data-testid="sub-modal"
          role="dialog"
          aria-modal="true"
          aria-label={tr ? 'Canlı Oyuncu Değişikliği' : 'Live In-Match Substitutions'}
          className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center pt-[max(0.5rem,env(safe-area-inset-top))] pb-[max(0.5rem,env(safe-area-inset-bottom))] pl-[max(0.5rem,env(safe-area-inset-left))] pr-[max(0.5rem,env(safe-area-inset-right))] sm:p-4"
        >
          <div className="w-full max-w-4xl h-[min(100%,780px)] max-h-full min-h-0 rounded-2xl bg-[#111b21] border border-white/15 shadow-2xl flex flex-col overflow-hidden">
            <div className="shrink-0 flex items-center justify-between gap-4 border-b border-white/10 p-3.5 sm:p-5">
              <div className="min-w-0">
                <h3 className="font-display font-bold text-base sm:text-xl text-white truncate">
                  {tr ? 'Canlı Oyuncu Değişikliği' : 'Live In-Match Substitutions'}
                </h3>
                <p className="text-[11px] sm:text-xs text-slate-400">
                  {tr
                    ? `Önce sahadan çıkacak oyuncuyu seçin, ardından yedek kulübesinden girecek ismi tıklayın. Kalan hak: ${5 - subsUsed}/5`
                    : `Select a player on the pitch, then click a bench substitute. Remaining: ${5 - subsUsed}/5`}
                </p>
              </div>
              <button
                type="button"
                data-zm-close="true"
                aria-label={tr ? 'Kapat' : 'Close'}
                onClick={() => {
                  setSubModalOpen(false);
                  setSubOutSlotIndex(null);
                }}
                className="zm-touch-close shrink-0 rounded-lg bg-[#080d11] border border-white/10 text-slate-300 hover:text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain touch-pan-y p-3.5 sm:p-5 space-y-4">
              {subsUsed < 5 && liveSubRecs.length > 0 && liveSubRecs[0].recommendedBenchId && (() => {
                const topRec = liveSubRecs[0];
                const outPlayer = myClub.players.find((pl) => pl.id === topRec.playerId);
                const inPlayer = benchPlayers.find((pl) => pl.id === topRec.recommendedBenchId);
                if (!outPlayer || !inPlayer) return null;
                return (
                  <div className="rounded-xl border border-amber-400/60 bg-gradient-to-r from-amber-500/15 via-[#0d1822] to-[#b7ff4a]/10 p-3 sm:p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-[0_0_20px_rgba(245,158,11,0.18)]">
                    <div className="min-w-0 space-y-1">
                      <div className="flex items-center gap-1.5 text-[11px] font-display font-bold uppercase tracking-wider text-amber-300">
                        <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                        <span>{tr ? 'Önerilen Acil Değişiklik' : 'Recommended Substitution'}</span>
                        <span className="text-slate-400 font-normal normal-case">
                          ({topRec.reasons.map(formatSubReason).join(' · ')})
                        </span>
                      </div>
                      <div className="text-xs sm:text-sm text-white flex flex-wrap items-center gap-2">
                        <span className="font-semibold text-amber-200 truncate">
                          {getPlayerDisplayName(outPlayer, licenseMode)}
                        </span>
                        <ArrowUpDown className="w-3.5 h-3.5 text-[#00e5ff] shrink-0" />
                        <span className="font-semibold text-[#b7ff4a] truncate">
                          {getPlayerDisplayName(inPlayer, licenseMode)} ({inPlayer.naturalRole} · {inPlayer.ovr})
                        </span>
                      </div>
                    </div>
                    <button
                      type="button"
                      data-testid="quick-recommended-sub-btn"
                      onClick={() => handleExecuteRecommendedSub(topRec)}
                      className="shrink-0 px-3.5 py-2 rounded-lg bg-[#b7ff4a] hover:bg-[#c8ff70] text-[#080d11] font-display font-bold text-xs flex items-center justify-center gap-1.5 cursor-pointer shadow-[0_0_16px_rgba(183,255,74,0.35)]"
                    >
                      <Sparkles className="w-3.5 h-3.5" />
                      <span>{tr ? '1 Tıkla Değiştir' : '1-Click Sub'}</span>
                    </button>
                  </div>
                );
              })()}

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-5">
                {/* On-Pitch 11 */}
                <div className="space-y-2">
                  <div className="text-xs font-semibold text-[#00e5ff] uppercase tracking-wider">
                    {tr ? 'Sahadaki İlk 11 (Çıkacak Oyuncuyu Seç)' : 'On Pitch (Select Outgoing)'}
                  </div>
                  <div className="space-y-1.5 md:max-h-[460px] md:overflow-y-auto md:pr-1">
                    {myTactics.slots.map((slot) => {
                      const p = myClub.players.find((pl) => pl.id === slot.playerId);
                      if (!p) return null;
                      const liveCond = Math.round(snapshot.playerConditions[p.id] ?? p.condition);
                      const isInjured = snapshot.injuredIds.includes(p.id);
                      const hasYellow = snapshot.yellowCardIds.includes(p.id);
                      const isRed = (snapshot.redCardIds ?? []).includes(p.id);
                      const isSelected = subOutSlotIndex === slot.slotIndex;
                      const rec = subRecByPlayerId.get(p.id);
                      const isCritical = rec?.urgency === 'CRITICAL' || isInjured;
                      return (
                        <button
                          key={slot.slotIndex}
                          type="button"
                          disabled={subsUsed >= 5 || isRed}
                          onClick={() => setSubOutSlotIndex(slot.slotIndex)}
                          className={`w-full p-2.5 rounded-lg border flex items-center justify-between text-left text-xs transition-all cursor-pointer ${
                            isSelected
                              ? 'bg-[#0a1128] border-[#b7ff4a] shadow-[0_0_14px_rgba(183,255,74,0.22)]'
                              : rec
                              ? isCritical
                                ? 'bg-red-950/25 border-red-500/80 shadow-[0_0_14px_rgba(239,68,68,0.25)] hover:border-red-400'
                                : 'bg-amber-950/20 border-amber-400/75 shadow-[0_0_14px_rgba(245,158,11,0.22)] hover:border-amber-300'
                              : 'bg-[#080d11] border-white/10 hover:border-white/25'
                          }`}
                        >
                          <div className="flex items-center gap-2.5 min-w-0">
                            <PlayerAvatarSvg
                              appearance={p.appearance}
                              shirtColor={myClub.primaryColor}
                              accentColor={myClub.accentColor}
                              size={34}
                            />
                            <div className="min-w-0 space-y-0.5">
                              <div className="flex items-center gap-1.5 min-w-0">
                                <span className="font-semibold text-white truncate">
                                  {getPlayerDisplayName(p, licenseMode)}
                                </span>
                                {rec && (
                                  <span
                                    className={`shrink-0 inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] font-display font-bold uppercase tracking-wide ${
                                      isCritical
                                        ? 'bg-red-500/25 text-red-300 border border-red-400/60'
                                        : 'bg-amber-500/20 text-amber-300 border border-amber-400/60'
                                    }`}
                                  >
                                    <AlertTriangle className="w-2.5 h-2.5" />
                                    <span>{tr ? 'Değiştir / Önerilen' : 'Sub Recommended'}</span>
                                  </span>
                                )}
                              </div>
                              <div className="text-[11px] text-slate-400 flex flex-wrap items-center gap-x-1.5">
                                <span>{slot.role} ({p.naturalRole}) · OVR {p.ovr}</span>
                                {hasYellow && !isRed && (
                                  <span className="text-amber-300 font-semibold">· {tr ? 'Sarı Kart' : 'YC'}</span>
                                )}
                                {isRed && (
                                  <span className="text-red-500 font-bold">· {tr ? 'KIRMIZI KART (oyundan atıldı)' : 'SENT OFF'}</span>
                                )}
                                {rec && (
                                  <span className={isCritical ? 'text-red-300 font-medium' : 'text-amber-300 font-medium'}>
                                    · {rec.reasons.map(formatSubReason).join(', ')}
                                  </span>
                                )}
                              </div>
                            </div>
                          </div>
                          <div
                            className={`shrink-0 ml-2 font-mono-num font-bold ${
                              liveCond < 55 ? 'text-red-400' : liveCond < 72 ? 'text-amber-300' : 'text-[#b7ff4a]'
                            }`}
                          >
                            {liveCond}%
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Bench */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <div className="text-xs font-semibold text-[#b7ff4a] uppercase tracking-wider">
                      {tr
                        ? `Yedek Kulübesi (${benchPlayers.length}/9)`
                        : `Matchday Bench (${benchPlayers.length}/9)`}
                    </div>
                    {nonSubbedReserves.length > 0 && (
                      <span className="text-[11px] text-slate-400">
                        {tr
                          ? `${nonSubbedReserves.length} kadro dışı`
                          : `${nonSubbedReserves.length} reserves excluded`}
                      </span>
                    )}
                  </div>
                  <div className="space-y-1.5 md:max-h-[460px] md:overflow-y-auto md:pr-1">
                    {benchPlayers.length === 0 && (
                      <div className="p-3 rounded-lg bg-[#080d11] border border-white/10 text-xs text-slate-400">
                        {tr
                          ? 'Maç günü yedek kulübesinde uygun oyuncu kalmadı.'
                          : 'No eligible substitutes remaining on matchday bench.'}
                      </div>
                    )}
                    {benchPlayers.map((p) => {
                      const isPrimaryRec = activeRecForBench?.recommendedBenchId === p.id;
                      const isAnyRec = !isPrimaryRec && liveSubRecs.some((r) => r.recommendedBenchId === p.id);
                      return (
                        <button
                          key={p.id}
                          type="button"
                          disabled={subOutSlotIndex === null || subsUsed >= 5}
                          onClick={() => handleExecuteSub(p.id)}
                          className={`w-full p-2.5 rounded-lg border flex items-center justify-between text-left text-xs cursor-pointer transition-all disabled:opacity-45 ${
                            isPrimaryRec
                              ? 'bg-[#b7ff4a]/10 border-[#b7ff4a] shadow-[0_0_14px_rgba(183,255,74,0.22)] hover:bg-[#b7ff4a]/20'
                              : isAnyRec
                              ? 'bg-[#00e5ff]/8 border-[#00e5ff]/60 hover:border-[#b7ff4a]'
                              : 'bg-[#080d11] border-white/10 hover:border-[#b7ff4a]'
                          }`}
                        >
                          <div className="flex items-center gap-2.5 min-w-0">
                            <PlayerAvatarSvg
                              appearance={p.appearance}
                              shirtColor={myClub.primaryColor}
                              accentColor={myClub.accentColor}
                              size={34}
                            />
                            <div className="min-w-0 space-y-0.5">
                              <div className="flex items-center gap-1.5 min-w-0">
                                <span className="font-semibold text-white truncate">
                                  {getPlayerDisplayName(p, licenseMode)}
                                </span>
                                {(isPrimaryRec || isAnyRec) && (
                                  <span
                                    className={`shrink-0 inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] font-display font-bold uppercase ${
                                      isPrimaryRec
                                        ? 'bg-[#b7ff4a]/20 text-[#b7ff4a] border border-[#b7ff4a]/60'
                                        : 'bg-[#00e5ff]/15 text-[#00e5ff] border border-[#00e5ff]/50'
                                    }`}
                                  >
                                    <Sparkles className="w-2.5 h-2.5" />
                                    <span>{tr ? 'Önerilen Yedek' : 'Recommended Sub'}</span>
                                  </span>
                                )}
                              </div>
                              <div
                                className="text-[11px] text-slate-400"
                                title={tr ? 'Güncel Güç / Potansiyel (Gelişim Tavanı)' : 'Rating / Potential'}
                              >
                                {formatRoleLabel(p.naturalRole, tr)} · {tr ? 'GÜÇ' : 'OVR'} {p.ovr} / POT {p.potential}
                              </div>
                            </div>
                          </div>
                          <span className="shrink-0 ml-2 font-mono-num text-[#b7ff4a] font-bold">{p.condition}%</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>

            <div className="shrink-0 flex justify-end px-3.5 py-2.5 sm:px-5 sm:py-3.5 border-t border-white/10 bg-[#0d141b]">
              <button
                type="button"
                data-testid="sub-modal-close"
                onClick={() => {
                  setSubModalOpen(false);
                  setSubOutSlotIndex(null);
                }}
                className="w-full sm:w-auto min-h-[44px] px-5 py-2.5 rounded-xl bg-[#b7ff4a] text-[#080d11] font-display font-bold text-xs cursor-pointer"
              >
                {tr ? 'Maça Dön' : 'Return to Match'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

interface MatchResultScreenProps {
  fixture: Fixture;
  homeClub: Club;
  awayClub: Club;
  myClubId: string;
  manager: ManagerProfile;
  gateRevenue: number;
  uefaPrizeBonus?: number;
  travelFatigueNote?: string | null;
  newInjuries: string[];
  analysis?: MatchAnalysis | null;
  savedGoalReplays?: SavedGoalReplayClip[];
  focusPlayerId?: string | null;
  playerCareerMode?: boolean;
  licenseMode: LicenseMode;
  language: Language;
  onApplyPostMatchTalk: (result: TeamTalkResult) => void;
  onContinue: () => void;
  onOpenShareCard?: () => void;
}

export const MatchResultScreen: React.FC<MatchResultScreenProps> = ({
  fixture,
  homeClub,
  awayClub,
  myClubId,
  manager,
  gateRevenue,
  uefaPrizeBonus = 0,
  travelFatigueNote = null,
  newInjuries,
  analysis = null,
  savedGoalReplays = [],
  focusPlayerId = null,
  playerCareerMode = false,
  licenseMode,
  language,
  onApplyPostMatchTalk,
  onContinue,
  onOpenShareCard,
}) => {
  const tr = language === 'tr';
  const [postTalkDone, setPostTalkDone] = useState<TeamTalkResult | null>(null);
  const [selectedGoalIdx, setSelectedGoalIdx] = useState(0);
  const [replayPlaying, setReplayPlaying] = useState(false);
  const [replaySpeed, setReplaySpeed] = useState<0.25 | 0.5 | 1>(0.5);
  const [replayCamera, setReplayCamera] = useState<CameraAngle>('behind_goal');
  const [replayNonce, setReplayNonce] = useState(0);
  const activeGoalReplay = savedGoalReplays[selectedGoalIdx] ?? null;

  const isHome = fixture.homeClubId === myClubId;
  const scoreDiff = isHome ? fixture.homeGoals - fixture.awayGoals : fixture.awayGoals - fixture.homeGoals;
  const compId = fixture.competitionId ?? 'LEAGUE';

  const handlePostTalk = (tone: TeamTalkTone) => {
    if (postTalkDone) return;
    soundEngine.playClick();
    const res = evaluateTeamTalk('POST_MATCH' as TeamTalkPhase, tone, manager.personality, scoreDiff);
    setPostTalkDone(res);
    onApplyPostMatchTalk(res);
  };

  return (
    <div className="max-w-3xl mx-auto rounded-xl bg-[#111b21] border border-white/10 p-6 sm:p-8 space-y-6">
      <div className="text-center">
        {compId !== 'LEAGUE' && (
          <div className="flex justify-center mb-3">
            <TournamentEmblemSvg cupId={compId} size={52} />
          </div>
        )}
        <div className="text-xs text-slate-400">
          {compId !== 'LEAGUE'
            ? `${getCupTitle(compId, language)} · ${fixture.dayLabel ?? `Hafta ${fixture.week}`}`
            : tr
              ? `Hafta ${fixture.week} Maç Sonucu`
              : `Week ${fixture.week} Full Time`}{' '}
          · {getStadiumDisplayName(homeClub, licenseMode)}
        </div>

        <div className="mt-5 flex items-center justify-center gap-6 sm:gap-10">
          <div className="flex flex-col items-center gap-2 w-32">
            <ClubCrest club={homeClub} licenseMode={licenseMode} size={60} />
            <div className="font-display font-bold text-base text-white text-center">
              {getClubDisplayName(homeClub, licenseMode)}
            </div>
          </div>

          <div className="font-mono-num font-bold text-4xl sm:text-5xl text-[#b7ff4a]">
            {fixture.homeGoals} - {fixture.awayGoals}
          </div>

          <div className="flex flex-col items-center gap-2 w-32">
            <ClubCrest club={awayClub} licenseMode={licenseMode} size={60} />
            <div className="font-display font-bold text-base text-white text-center">
              {getClubDisplayName(awayClub, licenseMode)}
            </div>
          </div>
        </div>
      </div>

      {/* Match Analytics */}
      <div className="grid grid-cols-3 gap-4 py-4 border-y border-white/10 text-center text-sm">
        <div>
          <div className="text-xs text-slate-400">xG</div>
          <div className="font-mono-num font-bold text-white mt-1">
            {fixture.homeXg.toFixed(2)} — {fixture.awayXg.toFixed(2)}
          </div>
        </div>
        <div>
          <div className="text-xs text-slate-400">{tr ? 'Şutlar' : 'Shots'}</div>
          <div className="font-mono-num font-bold text-white mt-1">
            {fixture.homeShots} — {fixture.awayShots}
          </div>
        </div>
        <div>
          <div className="text-xs text-slate-400">{tr ? 'Topa Sahip Olma' : 'Possession'}</div>
          <div className="font-mono-num font-bold text-[#00e5ff] mt-1">
            {fixture.homePossession}% — {100 - fixture.homePossession}%
          </div>
        </div>
      </div>

      {/* Post-Match Team Talk */}
      <div className="p-4 rounded-xl bg-[#080d11] border border-white/10 space-y-3">
        <div className="flex items-center gap-3">
          <ManagerPortraitSvg appearance={manager.appearance} age={manager.age} photoUrl={manager.customPhotoDataUrl} size={44} />
          <div>
            <div className="text-xs font-semibold text-[#00e5ff] flex items-center gap-1.5">
              <MessageSquare className="w-3.5 h-3.5" />
              <span>{tr ? 'Maç Sonu Takım Konuşması' : 'Post-Match Team Talk'}</span>
            </div>
            <p className="text-xs text-slate-400">
              {tr
                ? 'Soyunma odasına girip oyuncularına maç sonrası tepkini ver:'
                : 'Deliver your full-time reaction to the dressing room:'}
            </p>
          </div>
        </div>

        {!postTalkDone ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {getTeamTalkOptions('POST_MATCH', scoreDiff, manager.personality).map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => handlePostTalk(opt.tone)}
                className="p-3 rounded-lg bg-[#111b21] border border-white/10 hover:border-[#b7ff4a] text-xs text-white text-left cursor-pointer transition-colors space-y-1"
              >
                <div className="font-display font-bold text-[#00e5ff]">{opt.labelTr}</div>
                <p className="text-[11px] text-slate-200 italic leading-relaxed">{opt.speechTr}</p>
              </button>
            ))}
          </div>
        ) : (
          <div className="p-3.5 rounded-lg bg-[#0a1128] border border-[#b7ff4a]/40 text-xs text-slate-100">
            {postTalkDone.reactionText}
          </div>
        )}
      </div>

      {/* Match Events & Economy */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
        <div className="p-4 rounded-lg bg-[#080d11] border border-white/5 space-y-1.5">
          <div className="font-semibold text-slate-300 mb-2 flex items-center gap-1.5">
            <Shield className="w-3.5 h-3.5 text-[#00e5ff]" />
            <span>{tr ? 'Maç Olayları' : 'Key Events'}</span>
          </div>
          {fixture.events.slice(0, 8).map((ev, idx) => (
            <div key={idx} className="text-slate-300">
              <span className="font-mono-num text-[#b7ff4a] mr-1.5">{ev.minute}&apos;</span>
              <span>{ev.detail}</span>
            </div>
          ))}
        </div>

        <div className="p-4 rounded-lg bg-[#080d11] border border-white/5 space-y-2">
          <div className="font-semibold text-slate-300">{tr ? 'Ekonomi & Sağlık Raporu' : 'Finance & Medical'}</div>
          <div className="flex justify-between">
            <span className="text-slate-400">{tr ? 'Gişe Geliri' : 'Gate Receipts'}</span>
            <span className="font-mono-num text-[#b7ff4a]">+{formatMoney(gateRevenue)}</span>
          </div>
          {uefaPrizeBonus > 0 && (
            <div className="flex justify-between">
              <span className="text-slate-400">{tr ? 'UEFA Performans Primi' : 'UEFA Match Bonus'}</span>
              <span className="font-mono-num text-[#00e5ff]">+{formatMoney(uefaPrizeBonus)}</span>
            </div>
          )}
          {travelFatigueNote && (
            <div className="text-amber-300 text-[11px]">{travelFatigueNote}</div>
          )}
          {newInjuries.length > 0 ? (
            <div className="text-red-400 space-y-1 pt-1">
              {newInjuries.map((msg, i) => (
                <div key={i}>{msg}</div>
              ))}
            </div>
          ) : (
            <div className="text-slate-400">{tr ? 'Maçta yeni sakatlık yaşanmadı.' : 'No new injuries reported.'}</div>
          )}
        </div>
      </div>

      {activeGoalReplay && (
        <div
          data-testid="postmatch-3d-goal-replay"
          className="rounded-xl border border-white/10 bg-[#0d141b] p-4 space-y-3"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="font-display text-sm font-bold text-white">
              {tr ? '3D İnteraktif Gol Tekrarı' : '3D Interactive Goal Replay'}
            </h3>
            <div className="flex flex-wrap gap-1.5">
              {savedGoalReplays.map((g, idx) => (
                <button
                  key={g.id}
                  type="button"
                  onClick={() => {
                    setSelectedGoalIdx(idx);
                    setReplayNonce((n) => n + 1);
                    setReplayPlaying(true);
                  }}
                  className={`px-2.5 py-1 rounded text-xs font-medium cursor-pointer ${
                    idx === selectedGoalIdx
                      ? 'bg-[#b7ff4a] text-[#080d11] font-bold'
                      : 'bg-white/5 text-slate-300 hover:text-white'
                  }`}
                >
                  {g.minute}&apos; {g.scorerName}
                </button>
              ))}
            </div>
          </div>

          <div className="relative h-[250px] rounded-lg overflow-hidden border border-white/10 bg-[#080d11]">
            <ThreeErrorBoundary
              fallback={
                <div className="relative w-full h-full flex items-center justify-center text-xs text-slate-300">
                  <WebGLFallbackBadge language={language} className="top-2 right-2" />
                  <span>{tr ? '2D Gol Tekrarı' : '2D Goal Replay'}</span>
                </div>
              }
            >
              <GoalReplay3DCanvas
                goalClip={activeGoalReplay}
                playing={replayPlaying}
                speed={replaySpeed}
                cameraAngle={replayCamera}
                replayNonce={replayNonce}
                language={language}
              />
            </ThreeErrorBoundary>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setReplayPlaying((v) => !v)}
                className="px-3 py-1.5 rounded bg-[#b7ff4a] text-[#080d11] font-display font-bold flex items-center gap-1 cursor-pointer"
              >
                {replayPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                <span>{replayPlaying ? (tr ? 'Duraklat' : 'Pause') : (tr ? 'Oynat' : 'Play')}</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setReplayNonce((n) => n + 1);
                  setReplayPlaying(true);
                }}
                className="px-2.5 py-1.5 rounded bg-white/5 text-slate-200 hover:text-white cursor-pointer"
              >
                {tr ? 'Baştan' : 'Restart'}
              </button>
              {([0.25, 0.5, 1] as const).map((sp) => (
                <button
                  key={sp}
                  type="button"
                  onClick={() => setReplaySpeed(sp)}
                  className={`px-2 py-1.5 rounded font-mono-num cursor-pointer ${
                    replaySpeed === sp ? 'bg-[#00e5ff] text-[#080d11] font-bold' : 'bg-white/5 text-slate-300'
                  }`}
                >
                  {sp}x
                </button>
              ))}
            </div>
            <div className="flex flex-wrap gap-1">
              {(
                [
                  ['behind_goal', tr ? 'Kale Arkası' : 'Behind Goal'],
                  ['broadcast', tr ? 'Yayın' : 'Broadcast'],
                  ['sideline', tr ? 'Yan Çizgi' : 'Sideline'],
                  ['follow', tr ? 'Takip' : 'Follow'],
                ] as const
              ).map(([ang, lbl]) => (
                <button
                  key={ang}
                  type="button"
                  onClick={() => setReplayCamera(ang)}
                  className={`px-2 py-1 rounded cursor-pointer ${
                    replayCamera === ang ? 'bg-[#00e5ff] text-[#080d11] font-bold' : 'bg-white/5 text-slate-300'
                  }`}
                >
                  {lbl}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {analysis && (
        <MatchAnalysisCard
          analysis={analysis}
          homeName={getClubDisplayName(homeClub, licenseMode)}
          awayName={getClubDisplayName(awayClub, licenseMode)}
          mySide={isHome ? 'HOME' : 'AWAY'}
          language={language}
          defaultFocusPlayerId={focusPlayerId}
        />
      )}

      <div className="flex flex-col sm:flex-row gap-3">
        {onOpenShareCard && (
          <button
            type="button"
            onClick={() => {
              soundEngine.playClick();
              onOpenShareCard();
            }}
            className="sm:w-auto py-3.5 px-5 rounded-lg bg-[#080d11] hover:bg-[#17242c] border border-[#00e5ff]/45 text-[#00e5ff] font-display font-bold text-sm flex items-center justify-center gap-2 cursor-pointer"
          >
            <Share2 className="w-4 h-4" />
            <span>{tr ? 'Paylaşım Kartı (PNG)' : 'Share Card (PNG)'}</span>
          </button>
        )}
        <button
          type="button"
          onClick={onContinue}
          className="flex-1 py-3.5 rounded-lg bg-[#b7ff4a] hover:bg-[#c8ff70] text-[#080d11] font-display font-bold text-sm flex items-center justify-center gap-2 cursor-pointer"
        >
          <RefreshCw className="w-4 h-4" />
          <span>
            {playerCareerMode
              ? tr
                ? 'Futbolcu Kariyeri Merkezine Dön'
                : 'Return to Player Career Hub'
              : compId === 'LEAGUE'
              ? tr
                ? 'Haftayı Tamamla & Puan Durumuna Git'
                : 'Advance Week & Standings'
              : tr
                ? 'Turnuva Tablosuna Dön'
                : 'Return to Competition Hub'}
          </span>
        </button>
      </div>
    </div>
  );
};
