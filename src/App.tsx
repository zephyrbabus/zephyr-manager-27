import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Activity,
  ArrowLeftRight,
  Award,
  BarChart3,
  Binoculars,
  BookOpen,
  Briefcase,
  Calendar,
  Compass,
  Dumbbell,
  GraduationCap,
  HardDrive,
  HeartPulse,
  Home,
  LayoutGrid,
  LogOut,
  Mail,
  MessageSquareWarning,
  Mic,
  Palmtree,
  Save,
  Settings,
  ShieldCheck,
  Star,
  Trophy,
  UserCheck,
  Users,
  Volume2,
  VolumeX,
  Wallet,
  X,
} from 'lucide-react';
import { ClubCrest, ManagerPortraitSvg, ZephyrManagerShieldSvg } from './components/BrandArt';
import { BoardSackedModal, FinancialCrisisModal } from './components/CareerModals';
import {
  CareerFinaleModal,
  HolidayModal,
  MobileBottomNav,
  TurkishPressModal,
  TutorialModal,
} from './components/MegaUpdateModals';
import { OfflineIndicator } from './components/PwaControls';
import {
  AlbumAchievementsScreen,
  GuideScreen,
  JobMarketScreen,
  SaveSlotsScreen,
} from './components/screens/CareerMetaScreens';
import {
  DevelopmentCenterScreen,
  MedicalCenterScreen,
  StaffScreen,
  TeamReportScreen,
  TrainingScreen,
} from './components/screens/ClubOperationsScreens';
import { ClubSelectScreen } from './components/screens/ClubSelectScreen';
import {
  DashboardScreen,
  PressConferenceResult,
  StandingsScreen,
} from './components/screens/DashboardAndStandings';
import { InboxScreen } from './components/screens/InboxScreen';
import { LicenseScreen, SettingsScreen } from './components/screens/LicenseAndSettings';
import { ManagerSetupScreen } from './components/screens/ManagerSetupScreen';
import { MatchdayScreen, MatchResultScreen } from './components/screens/MatchdayAndResult';
import { ScoutingScreen, ShortlistScreen } from './components/screens/ScoutingAndShortlistScreens';
import { INTRO_SESSION_KEY, MainMenuScreen, SplashScreen } from './components/screens/SplashAndMenu';
import { SquadScreen } from './components/screens/SquadScreen';
import { TacticsScreen } from './components/screens/TacticsScreen';
import { FinanceScreen, TransfersScreen } from './components/screens/TransfersAndFinance';
import { soundEngine } from './engine/audio';
import {
  ALL_LEAGUE_IDS,
  buildDefaultBenchForClub,
  buildTacticsForClub,
  createAchievementsCatalog,
  createClubsForLeague,
  createDefaultManagerProfile,
  createInitialStaffForClub,
  createInitialTrainingPlan,
  createStaffMarketPool,
  createTransferMarketPool,
  generateAllLeagueScoutPool,
  generateRoundRobinFixtures,
  getLeagueMeta,
  getLeagueTotalWeeks,
  resolveValidFormation,
} from './engine/database';
import {
  applyWeeklyTeamTraining,
  applyYouthDevelopment,
  buildCausalInjuryDescription,
  calculateMatchReputationDelta,
  computeStandings,
  computeUnemployedWeekReputation,
  deleteSaveSlot,
  evaluateAchievements,
  evaluateMedicalIntervention,
  formatMoney,
  generateInitialInbox,
  generateScoutReport,
  generateWeeklyInbox,
  getAbsoluteCareerWeek,
  getClubDisplayName,
  getPlayerDisplayName,
  getStaffDisplayName,
  INTERVIEW_COOLDOWN_WEEKS,
  isDerbyFixture,
  listSaveSlots,
  MAX_SQUAD_INJURIES_HARD,
  pickWeightedInjuryEntry,
  readSaveSlot,
  sanitizeNameValue,
  stepPlayerFatigueAndInjury,
  writeSaveSlot,
} from './engine/hardcoreRules';
import {
  AchievementDef,
  AppScreen,
  AppSettings,
  Club,
  FinanceRecord,
  Fixture,
  InboxMessage,
  LeagueId,
  LicenseMode,
  ManagerProfile,
  MarketListing,
  MatchMemory,
  MentoringPair,
  NewsItem,
  Player,
  SaveSlotSummary,
  ScoutReport,
  StaffMember,
  TacticsConfig,
  TrainingFocus,
  TrainingPlan,
} from './engine/types';
import {
  DynamicPressQuestion,
  HolidayConfig,
  HolidaySummaryReport,
  IndividualTrainingConfig,
  MAX_CAREER_SEASONS,
  PlayerLoanListing,
  PlayerSquadStatus,
  PlayerTransferListing,
  PreMatchScenarioChoice,
  PressAnswerImpact,
  SeasonHistoryEntry,
  SocialFeedPost,
} from './engine/types';
import {
  applyPlayerMarketAction,
  buildGlobalTransferMarket,
  SQUAD_STATUS_EFFECT_META,
} from './engine/transferMarketSystem';
import {
  advanceSeasonRollover,
  evaluatePressAnswer,
  formatSeasonLabel,
  generateDynamicPressConference,
  getAssistantStaff,
  isSeasonFixturesComplete,
  getAssistantTacticalKnowledge,
  runHolidaySimulation,
} from './engine/megaCareerEngine';
import {
  evaluateBoardAndFinanceStatus,
  reallocateClubBudget,
  resolveFinancialCrisisChoice,
  type FinancialCrisisChoice,
} from './engine/boardAndFinanceRules';
import { LiveMatchSnapshot } from './three/Match3DEngineCanvas';
import { careerStore, type SaveErrorKind, type SaveLoadResult } from './engine/saveStore';
import { appStorage } from './engine/appStorage';
import { createRng } from './engine/rng';
import { analyzeMatch, type MatchAnalysis } from './engine/matchAnalysis';
import { simulateAiFixture } from './engine/aiMatch';
import { Capacitor } from '@capacitor/core';
import { exitAndroidApp, initAndroidLifecycle } from './native/androidLifecycle';
import {
  findTopOpenDomModalCloseButton,
  hasAnyOpenDomModal,
  resolveBackAction,
} from './native/backNavigation';
import { initInputModeObserver } from './native/inputMode';
import { SaveBackupPanel } from './components/SaveBackupPanel';
import { FeedbackModal } from './components/FeedbackModal';
import { ShareCardModal, type ShareCardPayload } from './components/ShareCardModal';
import {
  computeExpectationConfidenceDelta,
  computeWeeklyClubFinances,
  generatePostMatchMediaFeed,
  generatePreMatchScenario,
  resolvePreMatchScenario,
} from './engine/soulAndBalanceEngine';
import { LegalConsentBanner, LegalPoliciesModal } from './components/LegalConsentOverlay';
import {
  createAcceptAllConsent,
  createRejectOptionalConsent,
  detectLegalTabFromLocation,
  loadLegalConsent,
  saveLegalConsent,
  type ConsentPreferences,
  type LegalDocTab,
} from './engine/legalConsent';
import {
  buildCleanNewCareer,
  createFreshCareerState,
  DEFAULT_APP_SETTINGS,
  DEFAULT_CAREER_STATS,
  getLeagueNewsCopy,
  isValidLeagueId,
  syncWorldLeagues,
  type CareerStats,
  type SavedCareer,
  type WorldLeagueState,
} from './engine/careerReset';
import {
  pickBestLineupAndFormation,
  pickBestLineupForCurrentFormation,
} from './engine/bestTacticsOptimizer';

// Açılışta okunan kayıt durumu (toast için). Bkz. loadSavedState ve kayıt bildirim efekti.
let lastCareerLoad: SaveLoadResult | null = null;

const DEFAULT_STATS = DEFAULT_CAREER_STATS;
const DEFAULT_SETTINGS = DEFAULT_APP_SETTINGS;

function createFreshState(autostart = false, initialLeague: LeagueId = 'SUPER_LIG'): SavedCareer {
  const base = createFreshCareerState(autostart, initialLeague);
  if (!autostart) return base;
  const templateClub = base.clubs[0];
  return {
    ...base,
    inbox: generateInitialInbox(templateClub, initialLeague, base.manager, 'NO_DATA', 1),
  };
}

function sanitizePlayerRecord(p: Player): Player {
  const fallbackName = `Oyuncu #${p.shirtNumber ?? 1}`;
  const cleanReal = sanitizeNameValue(p.realName, '');
  const cleanFic = sanitizeNameValue(p.fictionalName, '');
  const resolvedReal = cleanReal || cleanFic || fallbackName;
  const fixedNationality =
    (resolvedReal === 'Kvaratskhelia' || resolvedReal === 'Khvicha Kvaratskhelia') &&
    (!p.nationality || p.nationality.toUpperCase() === 'FRA' || p.nationality === '-')
      ? 'GEO'
      : p.nationality;
  return {
    ...p,
    realName: resolvedReal,
    fictionalName: cleanFic || cleanReal || fallbackName,
    nationality: fixedNationality,
  };
}

function sanitizeCareerPlayers(career: SavedCareer): SavedCareer {
  const normalizeClub = (c: Club): Club => ({
    ...c,
    preferredFormation: resolveValidFormation(c?.preferredFormation),
    players: Array.isArray(c?.players) ? c.players.map(sanitizePlayerRecord) : [],
  });
  const clubs = career.clubs.map(normalizeClub);
  const worldLeagues: Partial<Record<LeagueId, WorldLeagueState>> = {};
  for (const [lid, state] of Object.entries(career.worldLeagues)) {
    if (!state) continue;
    worldLeagues[lid as LeagueId] = {
      ...state,
      clubs: Array.isArray(state.clubs) ? state.clubs.map(normalizeClub) : [],
    };
  }
  const marketPool = career.marketPool.map((m) => ({
    ...m,
    player: sanitizePlayerRecord(m.player),
  }));
  const scoutReports = career.scoutReports.map((r) => ({
    ...r,
    playerName: sanitizeNameValue(r.playerName, 'Gözlemci Hedefi'),
  }));
  const manager: ManagerProfile = {
    ...career.manager,
    firstName: sanitizeNameValue(career.manager.firstName, ''),
    lastName: sanitizeNameValue(career.manager.lastName, 'Menajer'),
  };
  return {
    ...career,
    clubs,
    worldLeagues,
    marketPool,
    scoutReports,
    manager,
  };
}

function normalizeCareer(parsed: Partial<SavedCareer>, autostart: boolean): SavedCareer {
  const leagueId: LeagueId = isValidLeagueId(parsed.leagueId) ? parsed.leagueId : 'SUPER_LIG';
  const fresh = createFreshState(autostart, leagueId);
  if (!parsed.clubs || !parsed.myTactics || !parsed.fixtures) return fresh;

  const rawActive = Array.isArray(parsed.activeLeagues)
    ? parsed.activeLeagues.filter(isValidLeagueId)
    : [...ALL_LEAGUE_IDS];
  const activeLeagues = Array.from(new Set([leagueId, ...rawActive]));

  const normalizedClubs = parsed.clubs.map((c) => ({
    ...c,
    preferredFormation: resolveValidFormation(c?.preferredFormation),
    players: Array.isArray(c?.players) ? c.players : [],
  }));
  const myClubId = parsed.myClubId ?? (autostart ? normalizedClubs[0]?.id ?? null : null);
  const activeClub = normalizedClubs.find((c) => c.id === myClubId) ?? normalizedClubs[0];
  const validFormation = resolveValidFormation(parsed.myTactics.formation);
  const validSlots =
    Array.isArray(parsed.myTactics.slots) && parsed.myTactics.slots.length > 0
      ? parsed.myTactics.slots
      : activeClub
      ? buildTacticsForClub(activeClub, validFormation)
      : fresh.myTactics.slots;
  const benchIds =
    parsed.myTactics.benchPlayerIds && parsed.myTactics.benchPlayerIds.length > 0
      ? parsed.myTactics.benchPlayerIds
      : activeClub
      ? buildDefaultBenchForClub(activeClub, validSlots)
      : fresh.myTactics.benchPlayerIds;

  const worldLeagues = syncWorldLeagues(
    activeLeagues,
    leagueId,
    normalizedClubs,
    parsed.fixtures,
    parsed.worldLeagues ?? {}
  );

  return sanitizeCareerPlayers({
    ...fresh,
    ...parsed,
    clubs: normalizedClubs,
    leagueId,
    activeLeagues,
    worldLeagues,
    myClubId,
    myTactics: {
      ...parsed.myTactics,
      formation: validFormation,
      slots: validSlots,
      tacticalStyle: parsed.myTactics.tacticalStyle ?? 'CONTROL_POSSESSION',
      benchPlayerIds: benchIds,
    },
    manager: parsed.manager ?? fresh.manager,
    marketPool:
      parsed.marketPool && parsed.marketPool.length > 0 && 'listingType' in parsed.marketPool[0]
        ? parsed.marketPool
        : fresh.marketPool,
    news: parsed.news ?? fresh.news,
    inbox: parsed.inbox ?? fresh.inbox,
    staff: parsed.staff && parsed.staff.length > 0 ? parsed.staff : fresh.staff,
    staffMarket: (() => {
      const existing = parsed.staffMarket && parsed.staffMarket.length > 0 ? parsed.staffMarket : fresh.staffMarket;
      const hiredIds = new Set((parsed.staff && parsed.staff.length > 0 ? parsed.staff : fresh.staff).map((s) => s.id));
      const existingIds = new Set(existing.map((s) => s.id));
      const missingRoles = (['GK_COACH', 'DOCTOR'] as const).filter(
        (role) => !existing.some((c) => c.role === role)
      );
      if (missingRoles.length === 0) return existing;
      const additions = fresh.staffMarket.filter(
        (c) => missingRoles.includes(c.role as 'GK_COACH' | 'DOCTOR') && !existingIds.has(c.id) && !hiredIds.has(c.id)
      );
      return [...existing, ...additions];
    })(),
    trainingPlan: parsed.trainingPlan ?? fresh.trainingPlan,
    scoutReports: parsed.scoutReports ?? [],
    shortlistIds: parsed.shortlistIds ?? [],
    mentoringPairs: parsed.mentoringPairs ?? [],
    memories: parsed.memories ?? [],
    achievements: (() => {
      if (!parsed.achievements || parsed.achievements.length === 0) return fresh.achievements;
      const existingIds = new Set(parsed.achievements.map((a) => a.id));
      const missing = fresh.achievements.filter((a) => !existingIds.has(a.id));
      return [...parsed.achievements.map((a) => {
        const latest = fresh.achievements.find((fa) => fa.id === a.id);
        return latest ? { ...a, description: latest.description, title: latest.title, category: latest.category } : a;
      }), ...missing];
    })(),
    stats: { ...DEFAULT_STATS, ...(parsed.stats ?? {}) },
    settings: { ...DEFAULT_SETTINGS, ...(parsed.settings ?? {}) },
    interviewCooldowns: parsed.interviewCooldowns ?? {},
    unemployedWeeks: parsed.unemployedWeeks ?? 0,
    socialFeed: Array.isArray(parsed.socialFeed) ? parsed.socialFeed : [],
    resolvedScenarioWeek: parsed.resolvedScenarioWeek ?? 0,
  });
}

function loadSavedState(autostart: boolean): SavedCareer {
  const res = careerStore.load();
  lastCareerLoad = res;
  if (res.value == null) return createFreshState(autostart);
  try {
    return normalizeCareer(res.value as Partial<SavedCareer>, autostart);
  } catch {
    // Kayıt geçerli JSON ama işlenemedi: üzerine yazmadan önce kopyasını sakla.
    careerStore.quarantineCurrent();
    lastCareerLoad = { ...res, quarantined: true };
    return createFreshState(autostart);
  }
}

function simulateWorldLeaguesWeek(
  worldLeagues: Partial<Record<LeagueId, WorldLeagueState>>,
  activeLeagues: LeagueId[],
  primaryLeagueId: LeagueId,
  primaryClubs: Club[],
  primaryFixtures: Fixture[],
  week: number
): Partial<Record<LeagueId, WorldLeagueState>> {
  const synced = syncWorldLeagues(activeLeagues, primaryLeagueId, primaryClubs, primaryFixtures, worldLeagues);
  const next: Partial<Record<LeagueId, WorldLeagueState>> = { ...synced };

  for (const lid of activeLeagues) {
    if (lid === primaryLeagueId) continue;
    const state = synced[lid];
    if (!state) continue;
    const leagueWeeks = getLeagueTotalWeeks(lid, state.clubs.length);
    if (week > leagueWeeks) continue;

    const scorerTotals = new Map<string, { goals: number; assists: number }>();
    const nextFixtures = state.fixtures.map((f) => {
      if (!f.played && f.week === week) {
        const sim = simulateAiFixture(f, state.clubs);
        sim.scorers.forEach((v, k) => {
          const cur = scorerTotals.get(k) ?? { goals: 0, assists: 0 };
          scorerTotals.set(k, { goals: cur.goals + v.goals, assists: cur.assists + v.assists });
        });
        return { ...sim.fixture, events: [] };
      }
      return f;
    });

    const nextClubs = state.clubs.map((c) => ({
      ...c,
      players: c.players.map((p) => {
        const st = scorerTotals.get(p.id);
        return st ? { ...p, goals: p.goals + st.goals, assists: p.assists + st.assists } : p;
      }),
    }));

    next[lid] = { clubs: nextClubs, fixtures: nextFixtures };
  }
  return next;
}

function runAchievementCheck(
  career: SavedCareer,
  overrides?: Partial<{
    stats: CareerStats;
    wins: number;
    boardConfidence: number;
    licenseFull: boolean;
    scoutReportsCount: number;
    week: number;
  }>
): { achievements: AchievementDef[]; newlyUnlocked: AchievementDef[] } {
  const s = overrides?.stats ?? career.stats;
  const activeClub = career.clubs.find((c) => c.id === career.myClubId);
  const res = evaluateAchievements(career.achievements, {
    wins: overrides?.wins ?? career.manager.wins,
    cleanSheets: s.cleanSheets,
    derbyWins: s.derbyWins,
    fourGoalGames: s.fourGoalGames,
    winStreak: s.winStreak,
    transfersSigned: s.transfersSigned,
    freeOrLoansSigned: s.freeOrLoansSigned,
    scoutReports: overrides?.scoutReportsCount ?? career.scoutReports.length,
    trainingsApplied: s.trainingsApplied,
    pressDone: s.pressDone,
    staffHired: s.staffHired,
    youthOvrGains: s.youthOvrGains,
    boardConfidence: overrides?.boardConfidence ?? activeClub?.boardConfidence ?? 60,
    licenseFull: overrides?.licenseFull ?? career.licenseMode === 'FULL_LICENSE',
    week: overrides?.week ?? career.currentWeek,
  });
  return { achievements: res.next, newlyUnlocked: res.newlyUnlocked };
}

export default function App() {
  const autostart = useMemo(() => {
    if (typeof window === 'undefined') return false;
    return new URLSearchParams(window.location.search).get('autostart') === '1';
  }, []);

  const initialLegalTab = useMemo<LegalDocTab | null>(() => {
    if (typeof window === 'undefined') return null;
    return detectLegalTabFromLocation(window.location.pathname, window.location.hash);
  }, []);

  const [career, setCareer] = useState<SavedCareer>(() => loadSavedState(autostart));
  const [screen, setScreen] = useState<AppScreen>(() => {
    if (autostart) return 'DASHBOARD';
    if (initialLegalTab) return 'MAIN_MENU';
    try {
      if (typeof sessionStorage !== 'undefined' && sessionStorage.getItem(INTRO_SESSION_KEY) === '1') {
        return 'MAIN_MENU';
      }
    } catch {
      /* sessionStorage erişilemezse intro'yu göster */
    }
    return 'SPLASH';
  });
  const [menuContext, setMenuContext] = useState(false);
  const [managerEditFromCareer, setManagerEditFromCareer] = useState(false);
  const [saveSlots, setSaveSlots] = useState<Array<SaveSlotSummary | null>>(() => listSaveSlots());
  const [toastState, setToastState] = useState<{ id: number; text: string } | null>(null);
  const toastSeqRef = useRef(0);
  const warnedLargeSaveRef = useRef(false);
  const mainScrollRef = useRef<HTMLDivElement | null>(null);
  const toastMsg = toastState?.text ?? null;

  useEffect(() => {
    mainScrollRef.current?.scrollTo({ top: 0, left: 0 });
    window.scrollTo(0, 0);
  }, [screen]);
  const [showExitModal, setShowExitModal] = useState(false);
  const [menuExitOpen, setMenuExitOpen] = useState(false);
  const [legalConsent, setLegalConsent] = useState<ConsentPreferences | null>(() => loadLegalConsent());
  const [legalModalTab, setLegalModalTab] = useState<LegalDocTab | null>(() => initialLegalTab);
  const [lastMatchSummary, setLastMatchSummary] = useState<{
    fixture: Fixture;
    gateRevenue: number;
    newInjuries: string[];
    analysis?: MatchAnalysis | null;
  } | null>(null);
  const [inspectedStandingsLeague, setInspectedStandingsLeague] = useState<LeagueId | null>(null);
  const [standingsInitialView, setStandingsInitialView] = useState<'TABLE' | 'FIXTURES' | 'SCORERS'>('TABLE');
  const [inspectedJobLeague, setInspectedJobLeague] = useState<LeagueId | null>(null);
  const [clubSelectLeague, setClubSelectLeague] = useState<LeagueId | null>(null);
  const [pendingTransferSearch, setPendingTransferSearch] = useState<{ query: string; key: number } | null>(null);

  // Sample clubs across all 9 leagues for License showcase when no club is selected yet
  const licenseSampleClubs = useMemo(
    () => ALL_LEAGUE_IDS.map((lid) => createClubsForLeague(lid)[0]),
    []
  );

  const showToast = useCallback((msg: string) => {
    toastSeqRef.current += 1;
    setToastState({ id: toastSeqRef.current, text: msg });
  }, []);

  const clearToast = useCallback(() => {
    setToastState(null);
  }, []);

  const [holidayModalOpen, setHolidayModalOpen] = useState(false);
  const [lastHolidayReport, setLastHolidayReport] = useState<HolidaySummaryReport | null>(null);
  const [pressModalOpen, setPressModalOpen] = useState(false);
  const [pressQuestionIndex, setPressQuestionIndex] = useState(0);
  const [activePressQuestion, setActivePressQuestion] = useState<DynamicPressQuestion | null>(null);
  const [lastPressImpact, setLastPressImpact] = useState<PressAnswerImpact | null>(null);
  const [finaleModalOpen, setFinaleModalOpen] = useState(false);
  const [tutorialOpen, setTutorialOpen] = useState(false);
  const [feedbackModalOpen, setFeedbackModalOpen] = useState(false);
  const [shareCardData, setShareCardData] = useState<ShareCardPayload | null>(null);
  const [sackedModalInfo, setSackedModalInfo] = useState<{
    club: Club;
    headline: string;
    body: string;
  } | null>(null);
  const [financialCrisisInfo, setFinancialCrisisInfo] = useState<{
    reasonTr: string;
    reasonEn: string;
  } | null>(null);

  const handleStartHoliday = useCallback(
    (config: HolidayConfig) => {
      const result = runHolidaySimulation({
        config,
        seasonNumber: career.seasonNumber ?? 1,
        currentWeek: career.currentWeek,
        leagueId: career.leagueId,
        clubs: career.clubs,
        fixtures: career.fixtures,
        worldLeagues: career.worldLeagues,
        activeLeagues: career.activeLeagues,
        userClubId: career.unemployed ? null : career.myClubId,
        tactics: career.myTactics,
        staff: career.staff,
        manager: career.manager,
        licenseMode: career.licenseMode,
      });

      const oldClubBeforeSack =
        result.sacked && career.myClubId
          ? result.clubs.find((c) => c.id === career.myClubId) ??
            career.clubs.find((c) => c.id === career.myClubId) ??
            null
          : null;

      setCareer((prev) => ({
        ...prev,
        leagueId: result.leagueId,
        activeLeagues: Array.from(new Set([result.leagueId, ...prev.activeLeagues])),
        seasonNumber: result.seasonNumber,
        currentWeek: result.currentWeek,
        clubs: result.clubs,
        fixtures: result.fixtures,
        worldLeagues: result.worldLeagues ?? prev.worldLeagues,
        myClubId: result.sacked ? null : prev.myClubId,
        unemployed: result.sacked ? true : prev.unemployed,
        holidayConfig: config,
        seasonHistory: [...(prev.seasonHistory ?? []), ...result.seasonHistoryAdded],
        manager: {
          ...prev.manager,
          matchesManaged: prev.manager.matchesManaged + result.matchesManagedAdded,
          wins: prev.manager.wins + result.winsAdded,
          reputation: Math.max(25, Math.min(99, prev.manager.reputation + result.reputationDelta)),
          trophies: prev.manager.trophies + result.trophiesAdded,
        },
        inbox: [...result.inboxMessages, ...prev.inbox].slice(0, 80),
      }));
      setLastHolidayReport(result.report);
      if (result.sacked && oldClubBeforeSack) {
        setHolidayModalOpen(false);
        setSackedModalInfo({
          club: oldClubBeforeSack,
          headline:
            result.sackingHeadline ??
            `${getClubDisplayName(oldClubBeforeSack, career.licenseMode)} görevden alma kararı aldı.`,
          body:
            result.sackingBody ??
            'Yönetim kurulu olumsuz sonuçlar nedeniyle sözleşmenizi feshetti.',
        });
      }
      if (result.careerCompleted) {
        setFinaleModalOpen(true);
      }
      showToast(
        result.sacked
          ? `${result.sackedClubName ?? 'Kulüp'} tarafından görevden alındınız.`
          : result.leagueId !== career.leagueId
          ? `Tatil tamamlandı · Yeni Lig: ${getLeagueMeta(result.leagueId).name}`
          : `Tatil tamamlandı: ${result.report.weeksSimulated} hafta simüle edildi.`
      );
    },
    [career, showToast]
  );

  const handleManualSeasonRollover = useCallback(() => {
    const rollover = advanceSeasonRollover({
      seasonNumber: career.seasonNumber ?? 1,
      leagueId: career.leagueId,
      clubs: career.clubs,
      fixtures: career.fixtures,
      worldLeagues: career.worldLeagues,
      activeLeagues: career.activeLeagues,
      userClubId: career.unemployed ? null : career.myClubId,
      manager: career.manager,
      licenseMode: career.licenseMode,
    });

    const newInboxItems = rollover.promotionInboxMessage
      ? [rollover.promotionInboxMessage, rollover.awardsInboxMessage, rollover.inboxMessage]
      : [rollover.awardsInboxMessage, rollover.inboxMessage];

    setCareer((prev) => ({
      ...prev,
      leagueId: rollover.nextLeagueId,
      activeLeagues: Array.from(new Set([rollover.nextLeagueId, ...prev.activeLeagues])),
      seasonNumber: rollover.nextSeasonNumber,
      currentWeek: rollover.careerCompleted ? prev.currentWeek : 1,
      clubs: rollover.updatedClubs,
      fixtures: rollover.nextFixtures,
      worldLeagues: rollover.updatedWorldLeagues ?? prev.worldLeagues,
      seasonHistory: [...(prev.seasonHistory ?? []), rollover.historyEntry],
      interviewCooldowns: rollover.careerCompleted ? prev.interviewCooldowns : {},
      manager: {
        ...prev.manager,
        trophies: prev.manager.trophies + rollover.historyEntry.trophiesWon.length,
        reputation: Math.max(
          25,
          Math.min(99, prev.manager.reputation + rollover.managerReputationDelta)
        ),
      },
      inbox: [...newInboxItems, ...prev.inbox].slice(0, 80),
    }));

    const activeClub = career.unemployed
      ? null
      : rollover.updatedClubs.find((c) => c.id === career.myClubId) ??
        career.clubs.find((c) => c.id === career.myClubId) ??
        null;

    if (rollover.careerCompleted) {
      setFinaleModalOpen(true);
    } else if (
      (rollover.historyEntry.trophiesWon.length > 0 ||
        rollover.userMovement?.status === 'PROMOTED') &&
      activeClub
    ) {
      setShareCardData({
        kind: 'CHAMPIONSHIP',
        badgeLabel:
          rollover.userMovement?.status === 'PROMOTED'
            ? 'ÜST LİGE YÜKSELİŞ'
            : 'LİG ŞAMPİYONU',
        headline:
          rollover.historyEntry.trophiesWon[0] ??
          rollover.userMovement?.headline ??
          `${getLeagueMeta(rollover.nextLeagueId).name} Bileti`,
        subheadline: `${rollover.historyEntry.points} Puan · ${rollover.historyEntry.won}G ${rollover.historyEntry.drawn}B ${rollover.historyEntry.lost}M`,
        clubName: getClubDisplayName(activeClub, career.licenseMode),
        primaryColor: activeClub.primaryColor,
        secondaryColor: activeClub.secondaryColor,
        scoreOrStat:
          rollover.userMovement?.status === 'PROMOTED'
            ? getLeagueMeta(rollover.nextLeagueId).shortName.toUpperCase()
            : `${rollover.historyEntry.points} PUAN`,
        detailLine: `Gol Kralı: ${rollover.historyEntry.topScorerName} (${rollover.historyEntry.topScorerGoals} gol) · Ballon d'Or: ${rollover.awardsSummary.ballonDorTop3[0]?.name ?? '—'}`,
        managerName: `${career.manager.firstName} ${career.manager.lastName}`.trim() || 'Teknik Direktör',
        seasonLabel: rollover.historyEntry.seasonLabel,
        licenseMode: career.licenseMode,
        homeClub: activeClub,
      });
    }
    soundEngine.playSuccess();
    showToast(
      rollover.careerCompleted
        ? '30 sezonluk efsanevi kariyer tamamlandı!'
        : rollover.userMovement?.status === 'PROMOTED'
        ? `TEBRİKLER! ${getLeagueMeta(rollover.nextLeagueId).name}’e yükseldiniz!`
        : rollover.userMovement?.status === 'RELEGATED'
        ? `Sezon Sonu: ${getLeagueMeta(rollover.nextLeagueId).name}’e küme düşüldü.`
        : `${rollover.nextSeasonLabel} sezonu ve Ballon d'Or ödülleri Gelen Kutusu'na eklendi!`
    );
  }, [career, showToast]);

  const handleReallocateBudget = useCallback(
    (nextTransferBudget: number) => {
      setCareer((prev) => {
        const activeClub = prev.clubs.find((c) => c.id === prev.myClubId);
        if (!activeClub) return prev;
        const res = reallocateClubBudget(activeClub, nextTransferBudget);
        const updatedClubs = prev.clubs.map((c) =>
          c.id === activeClub.id
            ? {
                ...c,
                transferBudget: res.nextTransferBudget,
                wageBudgetWeekly: res.nextWageBudgetWeekly,
              }
            : c
        );
        return {
          ...prev,
          clubs: updatedClubs,
          worldLeagues: syncWorldLeagues(
            prev.activeLeagues,
            prev.leagueId,
            updatedClubs,
            prev.fixtures,
            prev.worldLeagues
          ),
        };
      });
      showToast(
        career.settings.language === 'tr'
          ? 'Transfer ve maaş bütçesi dengesi güncellendi.'
          : 'Transfer and wage budget split updated.'
      );
    },
    [career.settings.language, showToast]
  );

  const handleResolveFinancialCrisis = useCallback(
    (choice: FinancialCrisisChoice) => {
      const currentClub = career.clubs.find((c) => c.id === career.myClubId);
      if (!currentClub) {
        setFinancialCrisisInfo(null);
        return;
      }
      const res = resolveFinancialCrisisChoice(
        currentClub,
        choice,
        career.currentWeek,
        career.licenseMode
      );
      setCareer((prev) => {
        const updatedClubs = prev.clubs.map((c) =>
          c.id === res.updatedClub.id ? res.updatedClub : c
        );
        return {
          ...prev,
          clubs: updatedClubs,
          worldLeagues: syncWorldLeagues(
            prev.activeLeagues,
            prev.leagueId,
            updatedClubs,
            prev.fixtures,
            prev.worldLeagues
          ),
          financeRecords: res.financeRecord
            ? [res.financeRecord, ...prev.financeRecords].slice(0, 40)
            : prev.financeRecords,
          inbox: [res.inboxMessage, ...prev.inbox].slice(0, 80),
        };
      });
      setFinancialCrisisInfo(null);
      showToast(career.settings.language === 'tr' ? res.summaryTr : res.summaryEn);
    },
    [career.clubs, career.currentWeek, career.licenseMode, career.myClubId, career.settings.language, showToast]
  );

  const buildNextPressQuestion = useCallback(
    (nextIndex: number) => {
      const activeClub = career.clubs.find((c) => c.id === career.myClubId) ?? career.clubs[0];
      const upcoming = career.fixtures.find(
        (f) => !f.played && (f.homeClubId === activeClub?.id || f.awayClubId === activeClub?.id)
      );
      const lastPlayed = [...career.fixtures]
        .reverse()
        .find((f) => f.played && (f.homeClubId === activeClub?.id || f.awayClubId === activeClub?.id));

      const oppId = upcoming
        ? upcoming.homeClubId === activeClub?.id
          ? upcoming.awayClubId
          : upcoming.homeClubId
        : career.clubs[1]?.id;
      const oppClub = career.clubs.find((c) => c.id === oppId);
      const clubName = activeClub ? getClubDisplayName(activeClub, career.licenseMode) : 'Kulübümüz';
      const opponentName = oppClub ? getClubDisplayName(oppClub, career.licenseMode) : 'Rakip Takım';

      // Rotate across PRE_MATCH, POST_MATCH (if a match was played), and TRANSFER_IN / TRANSFER_OUT if transfers occurred
      const recentTransferIn = career.financeRecords.find((r) => r.category === 'TRANSFER_IN');
      const recentTransferOut = career.financeRecords.find((r) => r.category === 'TRANSFER_OUT');

      let phase: 'PRE_MATCH' | 'POST_MATCH' | 'TRANSFER_IN' | 'TRANSFER_OUT' = 'PRE_MATCH';
      let transferPlayerName: string | undefined;
      let lastResult: 'W' | 'D' | 'L' | undefined;
      let lastScore: string | undefined;

      if (nextIndex % 4 === 1 && lastPlayed && activeClub) {
        phase = 'POST_MATCH';
        const isHome = lastPlayed.homeClubId === activeClub.id;
        const gf = isHome ? lastPlayed.homeGoals : lastPlayed.awayGoals;
        const ga = isHome ? lastPlayed.awayGoals : lastPlayed.homeGoals;
        lastResult = gf > ga ? 'W' : gf < ga ? 'L' : 'D';
        lastScore = `${gf}-${ga}`;
      } else if (nextIndex % 4 === 2 && recentTransferIn) {
        phase = 'TRANSFER_IN';
        transferPlayerName = recentTransferIn.description.replace(/^Transfer:\s*/i, '');
      } else if (nextIndex % 4 === 3 && recentTransferOut) {
        phase = 'TRANSFER_OUT';
        transferPlayerName = recentTransferOut.description.replace(/^Satış:\s*/i, '');
      }

      return generateDynamicPressConference(phase, {
        week: career.currentWeek,
        seasonNumber: career.seasonNumber ?? 1,
        clubName,
        opponentName,
        questionIndex: nextIndex,
        lastResult,
        lastScore,
        transferPlayerName,
      });
    },
    [career]
  );

  const handleOpenTurkishPress = useCallback(() => {
    const nextIdx = pressQuestionIndex + 1;
    setPressQuestionIndex(nextIdx);
    setActivePressQuestion(buildNextPressQuestion(nextIdx));
    setLastPressImpact(null);
    setPressModalOpen(true);
  }, [buildNextPressQuestion, pressQuestionIndex]);

  const handleResolveTurkishPress = useCallback(
    (
      mode: 'PRESET' | 'CUSTOM' | 'SKIP',
      payload: { tone?: 'CONFIDENT' | 'HUMBLE' | 'PRESSURE_OPP' | 'DIPLOMATIC'; customText?: string }
    ) => {
      if (!activePressQuestion) return;
      const activeClub = career.clubs.find((c) => c.id === career.myClubId);
      const clubName = activeClub ? getClubDisplayName(activeClub, career.licenseMode) : 'Kulübümüz';
      const impact = evaluatePressAnswer(mode, {
        tone: payload.tone,
        customText: payload.customText,
        outlet: activePressQuestion.outlet,
        clubName,
      });
      setLastPressImpact(impact);
      setCareer((prev) => ({
        ...prev,
        mediaRelations: Math.max(0, Math.min(100, (prev.mediaRelations ?? 65) + impact.mediaRelationsDelta)),
        fanSupport: Math.max(0, Math.min(100, (prev.fanSupport ?? 70) + impact.fanSupportDelta)),
        clubs: prev.clubs.map((c) =>
          c.id === prev.myClubId
            ? {
                ...c,
                boardConfidence: Math.max(0, Math.min(100, c.boardConfidence + impact.boardConfidenceDelta)),
                players: c.players.map((pl) => ({
                  ...pl,
                  morale: Math.max(15, Math.min(100, pl.morale + impact.moraleDelta)),
                })),
              }
            : c
        ),
        inbox: [
          {
            id: `media_${Date.now()}`,
            week: prev.currentWeek,
            sender: activePressQuestion.outlet,
            senderRole: activePressQuestion.journalist,
            subject: impact.headline,
            body: `${impact.reactionSummary}\n\nEtki: Moral ${impact.moraleDelta >= 0 ? '+' : ''}${impact.moraleDelta}, Taraftar ${impact.fanSupportDelta >= 0 ? '+' : ''}${impact.fanSupportDelta}, Yönetim ${impact.boardConfidenceDelta >= 0 ? '+' : ''}${impact.boardConfidenceDelta}, Medya ${impact.mediaRelationsDelta >= 0 ? '+' : ''}${impact.mediaRelationsDelta}.`,
            category: 'MEDIA' as const,
            read: false,
          },
          ...prev.inbox,
        ].slice(0, 80),
      }));
    },
    [activePressQuestion, career.clubs, career.licenseMode, career.myClubId]
  );

  useEffect(() => {
    if (!toastState) return;
    const t = window.setTimeout(() => setToastState(null), 3000);
    return () => clearTimeout(t);
  }, [toastState?.id]);

  // Sync audio mute, volumes, & ambient menu loop
  useEffect(() => {
    soundEngine.setMuted(career.settings.muted);
  }, [career.settings.muted]);

  useEffect(() => {
    soundEngine.setVolumes(career.settings.musicVolume / 100, career.settings.sfxVolume / 100);
  }, [career.settings.musicVolume, career.settings.sfxVolume]);

  useEffect(() => {
    const isMenuScreen =
      screen === 'MAIN_MENU' ||
      screen === 'MANAGER_SETUP' ||
      screen === 'CLUB_SELECT' ||
      (menuContext && (screen === 'SAVE_SLOTS' || screen === 'GUIDE' || screen === 'LICENSE' || screen === 'SETTINGS'));
    if (isMenuScreen && career.settings.menuMusicEnabled && !career.settings.muted) {
      soundEngine.startMenuMusic();
    } else {
      soundEngine.stopMenuMusic();
    }
  }, [screen, menuContext, career.settings.menuMusicEnabled, career.settings.muted]);

  // Auto-persist career state (debounce'lu; bozuk kaydın üstüne yazmaz, hataları bildirir)
  useEffect(() => {
    careerStore.schedule(career);
  }, [career]);

  const totalWeeks = getLeagueTotalWeeks(career.leagueId, career.clubs.length);
  const hasUnplayedFixtures = useMemo(
    () => career.fixtures.some((f) => !f.played),
    [career.fixtures]
  );

  useEffect(() => {
    document.body.dataset.perf = career.settings.performanceMode ? 'low' : 'normal';
  }, [career.settings.performanceMode]);

  useEffect(() => {
    if (
      screen === 'SPLASH' ||
      screen === 'MAIN_MENU' ||
      screen === 'CLUB_SELECT' ||
      screen === 'MANAGER_SETUP'
    ) {
      document.body.dataset.state = 'title';
    } else if (career.currentWeek > totalWeeks && screen === 'STANDINGS') {
      document.body.dataset.state = 'gameover';
    } else {
      document.body.dataset.state = 'playing';
    }
  }, [screen, career.currentWeek, totalWeeks]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (menuExitOpen) {
          setMenuExitOpen(false);
          return;
        }
        if (showExitModal) {
          setShowExitModal(false);
          return;
        }
        if (legalModalTab || feedbackModalOpen || screen === 'GUIDE') {
          return;
        }
        if (
          screen === 'CLUB_SELECT' ||
          screen === 'MANAGER_SETUP' ||
          (menuContext && (screen === 'SAVE_SLOTS' || screen === 'LICENSE' || screen === 'SETTINGS'))
        ) {
          if (screen === 'CLUB_SELECT') setClubSelectLeague(null);
          setMenuContext(false);
          setScreen('MAIN_MENU');
        }
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [screen, menuContext, showExitModal, menuExitOpen, legalModalTab, feedbackModalOpen]);

  const myClub = useMemo(() => {
    if (career.unemployed || !career.myClubId) return null;
    return career.clubs.find((c) => c.id === career.myClubId) ?? null;
  }, [career.clubs, career.myClubId, career.unemployed]);

  const standings = useMemo(
    () => computeStandings(career.clubs, career.fixtures),
    [career.clubs, career.fixtures]
  );

  const guidePlayerCount = useMemo(
    () =>
      screen === 'GUIDE'
        ? buildGlobalTransferMarket(career.marketPool, career.clubs, career.leagueId, myClub?.id ?? '').length
        : 0,
    [screen, career.marketPool, career.clubs, career.leagueId, myClub?.id]
  );

  const nextFixture = useMemo(() => {
    if (!myClub) return null;
    return (
      career.fixtures.find(
        (f) =>
          !f.played &&
          f.week === career.currentWeek &&
          (f.homeClubId === myClub.id || f.awayClubId === myClub.id)
      ) ?? null
    );
  }, [career.fixtures, career.currentWeek, myClub]);

  const preMatchScenario = useMemo(() => {
    if (!myClub || !nextFixture || (career.resolvedScenarioWeek ?? 0) === career.currentWeek) {
      return null;
    }
    const oppId = nextFixture.homeClubId === myClub.id ? nextFixture.awayClubId : nextFixture.homeClubId;
    const oppClub = career.clubs.find((c) => c.id === oppId);
    if (!oppClub) return null;
    const rankIdx = standings.findIndex((r) => r.clubId === myClub.id);
    const myStanding = rankIdx >= 0 ? standings[rankIdx] : null;
    const recentForm = myStanding?.form ?? [];
    let winlessStreak = 0;
    for (let i = recentForm.length - 1; i >= 0; i--) {
      if (recentForm[i] === 'W') break;
      winlessStreak++;
    }
    return generatePreMatchScenario({
      club: myClub,
      oppClub,
      week: career.currentWeek,
      seasonNumber: career.seasonNumber ?? 1,
      derbyLabel: isDerbyFixture(nextFixture.homeClubId, nextFixture.awayClubId),
      standingsRank: rankIdx >= 0 ? rankIdx + 1 : 1,
      totalClubs: career.clubs.length,
      winlessStreak,
      licenseMode: career.licenseMode,
    });
  }, [
    myClub,
    nextFixture,
    career.resolvedScenarioWeek,
    career.currentWeek,
    career.clubs,
    career.seasonNumber,
    career.licenseMode,
    standings,
  ]);

  const handleResolvePreMatchScenario = useCallback(
    (choice: PreMatchScenarioChoice) => {
      setCareer((prev) => {
        const currentClub = prev.clubs.find((c) => c.id === prev.myClubId);
        if (!currentClub) return prev;
        const { updatedClub } = resolvePreMatchScenario(currentClub, choice);
        const bonusFin: FinanceRecord[] =
          choice.cashDelta !== 0
            ? [
                {
                  id: `fin_scen_${prev.currentWeek}_${Date.now()}`,
                  week: prev.currentWeek,
                  category: 'BONUS',
                  description: choice.label,
                  amount: choice.cashDelta,
                },
              ]
            : [];
        return {
          ...prev,
          resolvedScenarioWeek: prev.currentWeek,
          clubs: prev.clubs.map((c) => (c.id === updatedClub.id ? updatedClub : c)),
          financeRecords: [...bonusFin, ...prev.financeRecords].slice(0, 40),
        };
      });
      showToast(choice.resultNote);
    },
    [showToast]
  );

  const tr = career.settings.language === 'tr';

  // Dokunmatik / masaüstü işaretçi algılama (klavye ipuçları mobilde gizlenir)
  useEffect(() => initInputModeObserver(), []);

  // Android donanım geri tuşu (Capacitor) + mobil tarayıcı popstate birleşik geri akışı
  const backStateRef = useRef({
    screen,
    menuContext,
    tr,
    legalModalTab,
    feedbackModalOpen,
    shareCardData,
    tutorialOpen,
    holidayModalOpen,
    pressModalOpen,
    finaleModalOpen,
    financialCrisisInfo,
    sackedModalInfo,
    menuExitOpen,
    showExitModal,
  });
  backStateRef.current = {
    screen,
    menuContext,
    tr,
    legalModalTab,
    feedbackModalOpen,
    shareCardData,
    tutorialOpen,
    holidayModalOpen,
    pressModalOpen,
    finaleModalOpen,
    financialCrisisInfo,
    sackedModalInfo,
    menuExitOpen,
    showExitModal,
  };
  const lastBackRef = useRef(0);

  const handleUnifiedBack = useCallback(() => {
    const cur = backStateRef.current;
    const isNativeApp = Capacitor.isNativePlatform();
    const action = resolveBackAction({
      screen: cur.screen,
      menuContext: cur.menuContext,
      isNativeApp,
      modals: {
        legalModalOpen: Boolean(cur.legalModalTab),
        feedbackModalOpen: cur.feedbackModalOpen,
        shareCardOpen: Boolean(cur.shareCardData),
        tutorialOpen: cur.tutorialOpen,
        holidayModalOpen: cur.holidayModalOpen,
        pressModalOpen: cur.pressModalOpen,
        finaleModalOpen: cur.finaleModalOpen,
        financialCrisisOpen: Boolean(cur.financialCrisisInfo),
        sackedModalOpen: Boolean(cur.sackedModalInfo),
        menuExitOpen: cur.menuExitOpen,
        showExitModal: cur.showExitModal,
        domModalOpen: hasAnyOpenDomModal(),
      },
    });

    switch (action.type) {
      case 'CLOSE_LEGAL':
        setLegalModalTab(null);
        return true;
      case 'CLOSE_FEEDBACK':
        setFeedbackModalOpen(false);
        return true;
      case 'CLOSE_SHARE_CARD':
        setShareCardData(null);
        return true;
      case 'CLOSE_MENU_EXIT':
        setMenuExitOpen(false);
        return true;
      case 'CLOSE_EXIT_MODAL':
        setShowExitModal(false);
        return true;
      case 'CLOSE_TUTORIAL':
        setTutorialOpen(false);
        return true;
      case 'CLOSE_HOLIDAY':
        setHolidayModalOpen(false);
        return true;
      case 'CLOSE_PRESS':
        setPressModalOpen(false);
        setLastPressImpact(null);
        return true;
      case 'CLOSE_FINALE':
        setFinaleModalOpen(false);
        return true;
      case 'CLOSE_FINANCIAL_CRISIS':
        setFinancialCrisisInfo(null);
        return true;
      case 'CLOSE_SACKED':
        setSackedModalInfo(null);
        return true;
      case 'CLOSE_DOM_MODAL': {
        const closeBtn = findTopOpenDomModalCloseButton();
        closeBtn?.click();
        return true;
      }
      case 'MATCHDAY_BLOCKED':
        showToast(cur.tr ? 'Maç sırasında geri tuşu kapalı.' : 'Back is disabled during a match.');
        return true;
      case 'NAVIGATE_MAIN_MENU':
        if (cur.screen === 'CLUB_SELECT') setClubSelectLeague(null);
        setMenuContext(false);
        setScreen('MAIN_MENU');
        return true;
      case 'NAVIGATE_DASHBOARD':
        setScreen('DASHBOARD');
        return true;
      case 'EXIT_OR_PROMPT': {
        const now = Date.now();
        if (now - lastBackRef.current < 2000) {
          void exitAndroidApp();
        } else {
          lastBackRef.current = now;
          showToast(cur.tr ? 'Çıkmak için tekrar basın.' : 'Press back again to exit.');
        }
        return true;
      }
      case 'EXIT_IMMEDIATE':
        void exitAndroidApp();
        return true;
      case 'NOOP':
      default:
        return false;
    }
  }, [showToast]);

  useEffect(() => {
    let remove: (() => void) | undefined;
    let cancelled = false;
    void initAndroidLifecycle({
      onBack: () => {
        handleUnifiedBack();
      },
      onPause: () => {
        careerStore.flush();
        void appStorage.flush();
        soundEngine.stopCrowdAmbience();
      },
    }).then((r) => {
      if (cancelled) r();
      else remove = r;
    });
    return () => {
      cancelled = true;
      remove?.();
    };
  }, [handleUnifiedBack]);

  // Mobil/web tarayıcı geri tuşu (popstate): açık modal veya alt ekran varken sayfadan çıkma
  const hasAnyBackableState =
    Boolean(legalModalTab) ||
    feedbackModalOpen ||
    Boolean(shareCardData) ||
    tutorialOpen ||
    holidayModalOpen ||
    pressModalOpen ||
    finaleModalOpen ||
    Boolean(financialCrisisInfo) ||
    Boolean(sackedModalInfo) ||
    menuExitOpen ||
    showExitModal ||
    (screen !== 'SPLASH' && screen !== 'MAIN_MENU' && screen !== 'DASHBOARD');

  useEffect(() => {
    if (Capacitor.isNativePlatform() || typeof window === 'undefined') return;
    if (hasAnyBackableState && !(window.history.state && window.history.state.zmBackGuard)) {
      window.history.pushState({ zmBackGuard: true }, '', window.location.href);
    }
  }, [hasAnyBackableState]);

  useEffect(() => {
    if (Capacitor.isNativePlatform() || typeof window === 'undefined') return;
    const onPopState = () => {
      const handled = handleUnifiedBack();
      if (handled) {
        const cur = backStateRef.current;
        const stillDeep =
          cur.screen !== 'SPLASH' &&
          cur.screen !== 'MAIN_MENU' &&
          cur.screen !== 'DASHBOARD';
        if (stillDeep || hasAnyOpenDomModal()) {
          window.history.pushState({ zmBackGuard: true }, '', window.location.href);
        }
      }
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, [handleUnifiedBack]);

  // Kayıt sağlığı bildirimleri + uygulama arka plana giderken kaydı boşalt
  useEffect(() => {
    const msgs: Record<SaveErrorKind, [string, string]> = {
      quota: ['Kayıt yazılamadı: depolama dolu! Kayıt yuvalarını silin veya yedek alın.', 'Save failed: storage full! Delete slots or export a backup.'],
      locked: ['Bozuk kayıt korunuyor; yeni ilerleme kaydedilemiyor. Yedekten yükleyin.', 'A corrupt save is being preserved; progress cannot be saved. Load a backup.'],
      unavailable: ['Kayıt yapılamıyor (depolama erişilemez).', 'Cannot save (storage unavailable).'],
      large: ['Kayıt boyutu sınıra yaklaşıyor. Kayıt Yuvaları\'ndan yedek alın.', 'Save size is nearing the limit. Export a backup from Save Slots.'],
    };
    const unsub = careerStore.onError((kind) => {
      if (kind === 'large') {
        if (warnedLargeSaveRef.current) return;
        warnedLargeSaveRef.current = true;
      }
      showToast(msgs[kind][tr ? 0 : 1]);
    });
    const unsubIdb = appStorage.onError(() => showToast(msgs.unavailable[tr ? 0 : 1]));
    const info = lastCareerLoad;
    if (info?.quarantined) {
      showToast(tr ? 'Bozuk kayıt algılandı; kopyası saklandı' + (info.value ? ', yedekten yüklendi.' : '.') : 'Corrupt save detected; a copy was kept' + (info.value ? ' and your backup was loaded.' : '.'));
    } else if (info?.status === 'recovered') {
      showToast(tr ? 'Kayıt yedekten kurtarıldı.' : 'Save recovered from backup.');
    }
    lastCareerLoad = null;
    const flush = () => {
      careerStore.flush();
      void appStorage.flush();
    };
    const onVis = () => {
      if (document.visibilityState === 'hidden') flush();
    };
    window.addEventListener('pagehide', flush);
    document.addEventListener('visibilitychange', onVis);
    return () => {
      window.removeEventListener('pagehide', flush);
      document.removeEventListener('visibilitychange', onVis);
      flush();
      unsub();
      unsubIdb();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const unreadInboxCount = useMemo(
    () => career.inbox.filter((m) => !m.read).length,
    [career.inbox]
  );

  const chiefScoutRating = useMemo(
    () => career.staff.find((s) => s.role === 'CHIEF_SCOUT')?.rating ?? 72,
    [career.staff]
  );

  const physioRating = useMemo(
    () => career.staff.find((s) => s.role === 'HEAD_PHYSIO')?.rating ?? 72,
    [career.staff]
  );

  const youthDirRating = useMemo(
    () => career.staff.find((s) => s.role === 'YOUTH_DIRECTOR')?.rating ?? 72,
    [career.staff]
  );

  // Save / Load handlers
  const handleSaveToSlot = useCallback(
    (slot: number) => {
      const managerFullName = sanitizeNameValue(
        `${career.manager.firstName ?? ''} ${career.manager.lastName ?? ''}`,
        'Menajer'
      );
      const clubLabel = myClub
        ? getClubDisplayName(myClub, career.licenseMode)
        : career.unemployed
        ? tr
          ? 'Kulüpsüz Kariyer'
          : 'Unemployed'
        : tr
        ? 'Kulüp Seçilmedi'
        : 'No Club';

      const summary: SaveSlotSummary = {
        slot,
        savedAt: new Date().toISOString(),
        managerName: managerFullName,
        clubName: clubLabel,
        leagueId: career.leagueId,
        week: career.currentWeek,
        licenseMode: career.licenseMode,
      };
      const nextCareer = { ...career, activeSlotNumber: slot };
      if (writeSaveSlot(slot, summary, nextCareer)) {
        setCareer(nextCareer);
        setSaveSlots(listSaveSlots());
        soundEngine.playSuccess();
        showToast(
          tr ? `Kariyer Yuva #${slot} üzerine kaydedildi (${clubLabel}).` : `Saved to Slot #${slot}.`
        );
      } else {
        showToast(tr ? `Yuva #${slot} yazılamadı: depolama dolu olabilir.` : `Could not write Slot #${slot}: storage may be full.`);
      }
    },
    [career, myClub, tr, showToast]
  );

  const clearTransientUi = useCallback(() => {
    setLastMatchSummary(null);
    setHolidayModalOpen(false);
    setLastHolidayReport(null);
    setPressModalOpen(false);
    setActivePressQuestion(null);
    setLastPressImpact(null);
    setFinaleModalOpen(false);
    setTutorialOpen(false);
    setShareCardData(null);
    setSackedModalInfo(null);
    setFinancialCrisisInfo(null);
    setShowExitModal(false);
    setMenuExitOpen(false);
    setPendingTransferSearch(null);
    setInspectedStandingsLeague(null);
    setInspectedJobLeague(null);
    setMenuContext(false);
    setToastState(null);
  }, []);

  const handleStartFreshNewGame = useCallback(
    (targetScreen: 'MANAGER_SETUP' | 'CLUB_SELECT', preserveManagerIdentity = false) => {
      soundEngine.playClick();
      clearTransientUi();
      setCareer((prev) => {
        const clean = buildCleanNewCareer(prev, {
          preserveManagerIdentity,
          leagueId: prev.leagueId,
        });
        careerStore.schedule(clean);
        careerStore.flush();
        return clean;
      });
      setScreen(targetScreen);
    },
    [clearTransientUi]
  );

  const handleLoadFromSlot = useCallback(
    (slot: number) => {
      const loaded = readSaveSlot<Partial<SavedCareer>>(slot);
      if (!loaded) return;
      clearTransientUi();
      const normalized = normalizeCareer({ ...loaded.payload, activeSlotNumber: slot }, false);
      setCareer(normalized);
      setScreen(normalized.managerConfigured || normalized.myClubId || normalized.unemployed ? 'DASHBOARD' : 'CLUB_SELECT');
      soundEngine.playSuccess();
      showToast(tr ? `Kayıt Yuva #${slot} başarıyla yüklendi!` : `Loaded Save Slot #${slot}!`);
    },
    [tr, showToast, clearTransientUi]
  );

  const handleImportBackup = useCallback(
    (value: unknown) => {
      try {
        clearTransientUi();
        const normalized = normalizeCareer(value as Partial<SavedCareer>, false);
        setCareer(normalized);
        setScreen(normalized.managerConfigured || normalized.myClubId || normalized.unemployed ? 'DASHBOARD' : 'CLUB_SELECT');
        soundEngine.playSuccess();
      } catch {
        showToast(tr ? 'Yedek dosyası işlenemedi.' : 'Backup file could not be processed.');
      }
    },
    [tr, showToast, clearTransientUi]
  );

  const handleDeleteSlot = useCallback(
    (slot: number) => {
      deleteSaveSlot(slot);
      setSaveSlots(listSaveSlots());
      soundEngine.playClick();
      showToast(tr ? `Kayıt Yuva #${slot} silindi.` : `Deleted Slot #${slot}.`);
    },
    [tr, showToast]
  );

  const handleQuickSave = useCallback(() => {
    const slot = career.activeSlotNumber ?? 1;
    handleSaveToSlot(slot);
  }, [career.activeSlotNumber, handleSaveToSlot]);

  // Toggle active leagues in multi-league career setup
  const handleToggleActiveLeague = useCallback((lid: LeagueId) => {
    soundEngine.playClick();
    setCareer((prev) => {
      const exists = prev.activeLeagues.includes(lid);
      if (exists) {
        if (prev.activeLeagues.length <= 1 || lid === prev.leagueId) return prev;
        return {
          ...prev,
          activeLeagues: prev.activeLeagues.filter((x) => x !== lid),
        };
      }
      const nextActive = [...prev.activeLeagues, lid];
      return {
        ...prev,
        activeLeagues: nextActive,
        worldLeagues: syncWorldLeagues(nextActive, prev.leagueId, prev.clubs, prev.fixtures, prev.worldLeagues),
      };
    });
  }, []);

  // League switch (never auto-selects Galatasaray on club select!)
  const handleSwitchLeague = useCallback((nextLeague: LeagueId) => {
    soundEngine.playClick();
    setCareer((prev) => {
      if (prev.leagueId === nextLeague) return prev;
      const nextActive = prev.activeLeagues.includes(nextLeague)
        ? prev.activeLeagues
        : [...prev.activeLeagues, nextLeague];
      const worldWithPrev = syncWorldLeagues(
        nextActive,
        prev.leagueId,
        prev.clubs,
        prev.fixtures,
        prev.worldLeagues
      );
      const targetWorld = worldWithPrev[nextLeague];
      const clubs = targetWorld?.clubs ?? createClubsForLeague(nextLeague);
      const fixtures = targetWorld?.fixtures ?? generateRoundRobinFixtures(clubs);
      const firstClub = clubs[0];
      const slots = buildTacticsForClub(firstClub, firstClub.preferredFormation);
      const copy = getLeagueNewsCopy(nextLeague);
      return {
        ...prev,
        leagueId: nextLeague,
        activeLeagues: nextActive,
        worldLeagues: worldWithPrev,
        clubs,
        fixtures,
        myClubId: null,
        unemployed: false,
        myTactics: {
          formation: firstClub.preferredFormation,
          tacticalStyle: 'CONTROL_POSSESSION',
          mentality: 'BALANCED',
          pressing: 'MEDIUM',
          tempo: 'NORMAL',
          defensiveLine: 55,
          slots,
          benchPlayerIds: buildDefaultBenchForClub(firstClub, slots),
        },
        financeRecords: [],
        marketPool: createTransferMarketPool(nextLeague),
        news: [
          {
            id: `news_league_${Date.now()}`,
            week: prev.currentWeek,
            title: copy.title,
            body: copy.body,
            category: 'BOARD' as const,
          },
        ],
        inbox: [],
        recoveryUsedWeek: 0,
        pressAnsweredWeek: 0,
        staff: createInitialStaffForClub(firstClub.id, firstClub.reputation, nextLeague),
        trainingPlan: createInitialTrainingPlan(),
        mentoringPairs: [],
      };
    });
  }, []);

  const handleSelectClub = useCallback((clubId: string, targetLeagueId?: LeagueId) => {
    soundEngine.playClick();
    clearTransientUi();
    setClubSelectLeague(null);
    setCareer((prev) => {
      const resolvedLeague = targetLeagueId ?? prev.leagueId;
      const nextActive = prev.activeLeagues.includes(resolvedLeague)
        ? prev.activeLeagues
        : [...prev.activeLeagues, resolvedLeague];
      const syncedWorld = syncWorldLeagues(
        nextActive,
        prev.leagueId,
        prev.clubs,
        prev.fixtures,
        prev.worldLeagues
      );
      const switchingLeague = resolvedLeague !== prev.leagueId;
      const leagueClubs = switchingLeague
        ? syncedWorld[resolvedLeague]?.clubs ?? createClubsForLeague(resolvedLeague)
        : prev.clubs;
      const leagueFixtures = switchingLeague
        ? syncedWorld[resolvedLeague]?.fixtures ?? generateRoundRobinFixtures(leagueClubs)
        : prev.fixtures;

      const target = leagueClubs.find((c) => c.id === clubId) ?? leagueClubs[0];
      const clubName = getClubDisplayName(target, prev.licenseMode);
      const slots = buildTacticsForClub(target, target.preferredFormation);
      const initialMsgs = generateInitialInbox(
        target,
        resolvedLeague,
        prev.manager,
        prev.licenseMode,
        prev.currentWeek
      );
      return {
        ...prev,
        leagueId: resolvedLeague,
        activeLeagues: nextActive,
        worldLeagues: syncedWorld,
        clubs: leagueClubs,
        fixtures: leagueFixtures,
        marketPool: switchingLeague ? createTransferMarketPool(resolvedLeague) : prev.marketPool,
        myClubId: target.id,
        unemployed: false,
        unemployedWeeks: 0,
        managerConfigured: true,
        myTactics: {
          formation: target.preferredFormation,
          tacticalStyle: 'CONTROL_POSSESSION',
          mentality: 'BALANCED',
          pressing: 'MEDIUM',
          tempo: 'NORMAL',
          defensiveLine: 55,
          slots,
          benchPlayerIds: buildDefaultBenchForClub(target, slots),
        },
        staff: createInitialStaffForClub(target.id, target.reputation, resolvedLeague),
        mentoringPairs: [],
        inbox: prev.currentWeek === 1 ? initialMsgs : [...initialMsgs, ...prev.inbox].slice(0, 45),
        news: [
          {
            id: `news_hire_${Date.now()}`,
            week: prev.currentWeek,
            title: `${sanitizeNameValue(`${prev.manager.firstName ?? ''} ${prev.manager.lastName ?? ''}`, 'Menajer')}, ${clubName} başında!`,
            body: `Yeni teknik direktör imza töreninde taraftarlara disiplin ve mücadele sözü verdi.`,
            category: 'MANAGER' as const,
          },
          ...prev.news,
        ].slice(0, 20),
      };
    });
    setScreen('DASHBOARD');
  }, [clearTransientUi]);

  const handleStartUnemployed = useCallback(() => {
    soundEngine.playClick();
    setMenuContext(false);
    setCareer((prev) => ({
      ...prev,
      myClubId: null,
      unemployed: true,
      unemployedWeeks: 0,
      managerConfigured: true,
      manager: {
        ...prev.manager,
        reputation:
          prev.manager.matchesManaged === 0 && !prev.managerConfigured
            ? Math.min(prev.manager.reputation, 54)
            : prev.manager.reputation,
      },
      news: [
        {
          id: `news_free_${Date.now()}`,
          week: prev.currentWeek,
          title: 'Kulüpsüz Kariyer Başladı',
          body: `${sanitizeNameValue(`${prev.manager.firstName ?? ''} ${prev.manager.lastName ?? ''}`, 'Menajer')} kulüplerin teknik direktörlük ilanlarına başvuruyor.`,
          category: 'MANAGER' as const,
        },
        ...prev.news,
      ].slice(0, 20),
    }));
    setScreen('DASHBOARD');
  }, []);

  const handleResignCurrentClub = useCallback(
    (reasonLabel?: string, customNote?: string, repImpact?: number) => {
      setCareer((prev) => {
        const oldClub = prev.clubs.find((c) => c.id === prev.myClubId);
        const oldName = oldClub ? getClubDisplayName(oldClub, prev.licenseMode) : 'kulüp';
        const reasonSummary = reasonLabel ? `Gerekçe: ${reasonLabel}.` : 'Karşılıklı fesih ile ayrıldı.';
        const noteText = customNote && customNote.trim() ? ` Açıklama: "${customNote.trim()}"` : '';
        const nextRep = Math.max(25, prev.manager.reputation + (repImpact ?? -1));
        const resignInbox: InboxMessage = {
          id: `inbox_resign_${Date.now()}`,
          week: prev.currentWeek,
          sender: `${oldName} Yönetim Kurulu`,
          senderRole: 'Resmi Veda Bildirimi',
          subject: `İstifa Onayı: ${oldName} Görevinden Ayrıldınız`,
          body: `${oldName} yönetim kurulu istifa başvurunuzu kabul etti.\n${reasonSummary}${noteText}\n\nŞu an kulüpsüz statüdesiniz; İş Piyasası veya Kariyer Merkezi üzerinden kulüplerle yönetim mülakatlarına girebilirsiniz.`,
          category: 'BOARD',
          read: false,
          actionLabel: 'İş Piyasasına Git',
          targetScreen: 'JOB_MARKET',
        };
        return {
          ...prev,
          myClubId: null,
          unemployed: true,
          unemployedWeeks: 0,
          mentoringPairs: [],
          manager: {
            ...prev.manager,
            reputation: nextRep,
          },
          inbox: [resignInbox, ...prev.inbox].slice(0, 45),
          news: [
            {
              id: `news_resign_${Date.now()}`,
              week: prev.currentWeek,
              title: `İstifa: ${sanitizeNameValue(`${prev.manager.firstName ?? ''} ${prev.manager.lastName ?? ''}`, 'Menajer')} (${oldName})`,
              body: `${reasonSummary}${noteText} Görevden ayrılan teknik direktör serbest piyasada yönetim görüşmelerini değerlendiriyor.`,
              category: 'MANAGER' as const,
            },
            ...prev.news,
          ].slice(0, 20),
        };
      });
    },
    []
  );

  const handleRecordInterviewRejection = useCallback((clubId: string) => {
    setCareer((prev) => {
      const blockedUntil =
        getAbsoluteCareerWeek(prev.seasonNumber ?? 1, prev.currentWeek) + INTERVIEW_COOLDOWN_WEEKS;
      return {
        ...prev,
        interviewCooldowns: {
          ...(prev.interviewCooldowns ?? {}),
          [clubId]: blockedUntil,
        },
      };
    });
  }, []);

  const handleAdvanceUnemployedWeek = useCallback(() => {
    const weeksCap = getLeagueTotalWeeks(career.leagueId, career.clubs.length);
    if (isSeasonFixturesComplete(career.currentWeek, weeksCap, career.fixtures)) {
      handleManualSeasonRollover();
      return;
    }

    const aiScorerTotals = new Map<string, { goals: number; assists: number }>();
    const updatedFixtures = career.fixtures.map((f) => {
      if (!f.played && f.week === career.currentWeek) {
        const sim = simulateAiFixture(f, career.clubs);
        sim.scorers.forEach((v, k) => {
          const cur = aiScorerTotals.get(k) ?? { goals: 0, assists: 0 };
          aiScorerTotals.set(k, { goals: cur.goals + v.goals, assists: cur.assists + v.assists });
        });
        return sim.fixture;
      }
      return f;
    });
    const updatedClubs = career.clubs.map((c) => ({
      ...c,
      players: c.players.map((p) => {
        const stat = aiScorerTotals.get(p.id);
        return stat ? { ...p, goals: p.goals + stat.goals, assists: p.assists + stat.assists } : p;
      }),
    }));
    const nextWorldLeagues = simulateWorldLeaguesWeek(
      career.worldLeagues,
      career.activeLeagues,
      career.leagueId,
      updatedClubs,
      updatedFixtures,
      career.currentWeek
    );

    const nextUnemployedWeeks = (career.unemployedWeeks ?? 0) + 1;
    const nextRep = computeUnemployedWeekReputation(career.manager.reputation, nextUnemployedWeeks);
    const nextWeek = career.currentWeek + 1;

    if (isSeasonFixturesComplete(nextWeek, weeksCap, updatedFixtures)) {
      const rollover = advanceSeasonRollover({
        seasonNumber: career.seasonNumber ?? 1,
        leagueId: career.leagueId,
        clubs: updatedClubs,
        fixtures: updatedFixtures,
        worldLeagues: nextWorldLeagues,
        activeLeagues: career.activeLeagues,
        userClubId: null,
        manager: { ...career.manager, reputation: nextRep },
        licenseMode: career.licenseMode,
      });

      const newInboxItems = rollover.promotionInboxMessage
        ? [rollover.promotionInboxMessage, rollover.awardsInboxMessage, rollover.inboxMessage]
        : [rollover.awardsInboxMessage, rollover.inboxMessage];

      setCareer((prev) => ({
        ...prev,
        leagueId: rollover.nextLeagueId,
        activeLeagues: Array.from(new Set([rollover.nextLeagueId, ...prev.activeLeagues])),
        seasonNumber: rollover.nextSeasonNumber,
        currentWeek: rollover.careerCompleted ? Math.min(weeksCap, nextWeek) : 1,
        clubs: rollover.updatedClubs,
        fixtures: rollover.nextFixtures,
        worldLeagues: rollover.updatedWorldLeagues ?? nextWorldLeagues,
        seasonHistory: [...(prev.seasonHistory ?? []), rollover.historyEntry],
        interviewCooldowns: rollover.careerCompleted ? prev.interviewCooldowns : {},
        unemployedWeeks: nextUnemployedWeeks,
        manager: {
          ...prev.manager,
          trophies: prev.manager.trophies + rollover.historyEntry.trophiesWon.length,
          reputation: Math.max(25, Math.min(99, nextRep + rollover.managerReputationDelta)),
        },
        inbox: [...newInboxItems, ...prev.inbox].slice(0, 80),
      }));

      if (rollover.careerCompleted) {
        setFinaleModalOpen(true);
      }
      soundEngine.playSuccess();
      showToast(
        rollover.careerCompleted
          ? '30 sezonluk efsanevi kariyer tamamlandı!'
          : `${rollover.historyEntry.seasonLabel} sona erdi (Şampiyon: ${rollover.historyEntry.championName}). ${rollover.nextSeasonLabel} başladı ve iş piyasası yenilendi!`
      );
      return;
    }

    setCareer((prev) => ({
      ...prev,
      clubs: updatedClubs,
      fixtures: updatedFixtures,
      worldLeagues: nextWorldLeagues,
      currentWeek: nextWeek,
      unemployedWeeks: nextUnemployedWeeks,
      manager: {
        ...prev.manager,
        reputation: nextRep,
      },
    }));
  }, [career, handleManualSeasonRollover, showToast]);

  const handleAnswerPress = useCallback(
    (res: PressConferenceResult) => {
      let unlockedTitle: string | null = null;
      setCareer((prev) => {
        if (prev.pressAnsweredWeek === prev.currentWeek || !prev.myClubId) return prev;
        const nextStats: CareerStats = { ...prev.stats, pressDone: prev.stats.pressDone + 1 };
        const activeClub = prev.clubs.find((c) => c.id === prev.myClubId);
        const nextConf = Math.min(100, (activeClub?.boardConfidence ?? 65) + res.confidenceDelta);
        const ach = runAchievementCheck(prev, { stats: nextStats, boardConfidence: nextConf });
        if (ach.newlyUnlocked.length > 0) unlockedTitle = ach.newlyUnlocked[0].title;

        return {
          ...prev,
          pressAnsweredWeek: prev.currentWeek,
          stats: nextStats,
          achievements: ach.achievements,
          manager: {
            ...prev.manager,
            reputation: Math.min(99, prev.manager.reputation + res.repDelta),
          },
          clubs: prev.clubs.map((c) =>
            c.id === prev.myClubId
              ? {
                  ...c,
                  boardConfidence: Math.min(100, c.boardConfidence + res.confidenceDelta),
                  players: c.players.map((p) => ({
                    ...p,
                    morale: Math.min(100, p.morale + res.moraleDelta),
                  })),
                }
              : c
          ),
          news: [
            {
              id: `news_press_${prev.currentWeek}`,
              week: prev.currentWeek,
              title: res.headline,
              body: res.body,
              category: 'MANAGER' as const,
            },
            ...prev.news,
          ].slice(0, 20),
        };
      });
      if (unlockedTitle) {
        showToast(`Başarım Açıldı: ${unlockedTitle}!`);
      }
    },
    [showToast]
  );

  const handleApplyWeeklyTraining = useCallback(() => {
    const club = career.clubs.find((c) => c.id === career.myClubId);
    if (!club || career.trainingPlan.appliedWeek === career.currentWeek) return;

    const res = applyWeeklyTeamTraining(
      club.players,
      career.trainingPlan,
      career.staff,
      career.currentWeek
    );

    // Extra mentoring progression for U23 mentees paired with veterans
    const menteeSet = new Set(career.mentoringPairs.map((m) => m.menteeId));
    let extraYouthGains = 0;
    const finalPlayers = res.updatedPlayers.map((p) => {
      if (!menteeSet.has(p.id) || p.ovr >= p.potential || p.injuredWeeks > 0) return p;
      const boosted = p.growthProgress + 0.08;
      if (boosted >= 1) {
        extraYouthGains++;
        return { ...p, ovr: Math.min(p.potential, p.ovr + 1), growthProgress: boosted - 1 };
      }
      return { ...p, growthProgress: Math.round(boosted * 1000) / 1000 };
    });

    const youthOvrGains =
      career.stats.youthOvrGains +
      extraYouthGains +
      res.progressedNames.filter((name) => {
        const pl = club.players.find((x) => x.realName === name);
        return pl ? pl.age <= 21 : false;
      }).length;

    const nextStats: CareerStats = {
      ...career.stats,
      trainingsApplied: career.stats.trainingsApplied + 1,
      youthOvrGains,
    };
    const ach = runAchievementCheck(career, { stats: nextStats });
    const feedbackMsg =
      ach.newlyUnlocked.length > 0
        ? `Antrenman tamamlandı! Başarım: ${ach.newlyUnlocked[0].title}`
        : res.summaryText;

    const trainInjuryLines = res.newInjuries.map((inj) => {
      const pl = club.players.find((x) => x.id === inj.playerId);
      const pName = pl ? getPlayerDisplayName(pl, career.licenseMode) : inj.playerName;
      return `• ${pName}: ${inj.injuryName} (${inj.weeks} hafta)`;
    });
    const trainInbox: InboxMessage = {
      id: `inbox_train_${career.currentWeek}_${Date.now()}`,
      week: career.currentWeek,
      sender: 'Yardımcı Antrenör & Kondisyoner',
      senderRole: 'Antrenman Sahası',
      subject: `Hafta ${career.currentWeek} İdman Raporu (${career.trainingPlan.intensity})`,
      body:
        res.summaryText +
        (trainInjuryLines.length > 0
          ? `\n\nİdman Sakatlığı:\n${trainInjuryLines.join('\n')}`
          : res.strainedNames.length > 0
          ? `\n\nUyarı: Ağır idman yükü altında yorulanlar: ${res.strainedNames.join(', ')}.`
          : ''),
      category: res.newInjuries.length > 0 ? 'MEDICAL' : 'MATCH',
      read: false,
      urgent: res.newInjuries.length > 0,
      actionLabel: res.newInjuries.length > 0 ? 'Sağlık Merkezini Aç' : 'Antrenmanı İncele',
      targetScreen: res.newInjuries.length > 0 ? 'MEDICAL' : 'TRAINING',
    };

    const trainInjuredIdSet = new Set(
      finalPlayers.filter((p) => p.injuredWeeks > 0).map((p) => p.id)
    );

    setCareer((prev) => {
      const latestClub = prev.clubs.find((c) => c.id === prev.myClubId);
      if (!latestClub || prev.trainingPlan.appliedWeek === prev.currentWeek) return prev;
      const nextTactics =
        trainInjuredIdSet.size > 0
          ? {
              ...prev.myTactics,
              slots: buildTacticsForClub({ ...latestClub, players: finalPlayers }, prev.myTactics.formation).map(
                (fallbackSlot, i) => {
                  const curSlot = prev.myTactics.slots[i];
                  if (curSlot?.playerId && !trainInjuredIdSet.has(curSlot.playerId)) {
                    return curSlot;
                  }
                  return fallbackSlot;
                }
              ),
              benchPlayerIds: (prev.myTactics.benchPlayerIds ?? []).filter(
                (id) => !trainInjuredIdSet.has(id)
              ),
            }
          : prev.myTactics;

      return {
        ...prev,
        clubs: prev.clubs.map((c) => (c.id === latestClub.id ? { ...c, players: finalPlayers } : c)),
        myTactics: nextTactics,
        trainingPlan: { ...prev.trainingPlan, appliedWeek: prev.currentWeek },
        stats: nextStats,
        achievements: ach.achievements,
        inbox: [trainInbox, ...prev.inbox].slice(0, 45),
      };
    });
    if (feedbackMsg) showToast(feedbackMsg);
  }, [career, showToast]);

  const handleUpdatePlayerFocus = useCallback((playerId: string, focus: TrainingFocus) => {
    setCareer((prev) => ({
      ...prev,
      clubs: prev.clubs.map((c) =>
        c.id === prev.myClubId
          ? {
              ...c,
              players: c.players.map((p) => (p.id === playerId ? { ...p, trainingFocus: focus } : p)),
            }
          : c
      ),
    }));
  }, []);

  const handleUpdateIndividualTraining = useCallback(
    (playerId: string, config: IndividualTrainingConfig) => {
      setCareer((prev) => ({
        ...prev,
        clubs: prev.clubs.map((c) =>
          c.id === prev.myClubId
            ? {
                ...c,
                players: c.players.map((p) =>
                  p.id === playerId ? { ...p, individualTraining: config } : p
                ),
              }
            : c
        ),
      }));
    },
    []
  );

  const handleUpdatePlayerMarketStatus = useCallback(
    (
      playerId: string,
      status: PlayerSquadStatus,
      transferListing?: PlayerTransferListing | null,
      loanListing?: PlayerLoanListing | null
    ) => {
      const effect = SQUAD_STATUS_EFFECT_META[status];
      setCareer((prev) => ({
        ...prev,
        clubs: prev.clubs.map((c) =>
          c.id === prev.myClubId
            ? {
                ...c,
                players: c.players.map((p) =>
                  p.id === playerId
                    ? applyPlayerMarketAction(p, status, transferListing, loanListing, prev.currentWeek)
                    : p
                ),
              }
            : c
        ),
      }));
      const moraleTag =
        effect.moraleDelta > 0
          ? ` (Moral +${effect.moraleDelta})`
          : effect.moraleDelta < 0
          ? ` (Moral ${effect.moraleDelta})`
          : '';
      showToast(
        tr
          ? status === 'TRANSFER_LISTED'
            ? `Oyuncu Transfer Listesine kaydedildi.${moraleTag}`
            : status === 'LOAN_LISTED'
            ? `Oyuncu Kiralık Listesine kaydedildi.${moraleTag}`
            : status === 'NOT_FOR_SALE'
            ? `Oyuncu Satılamaz ilan edildi — teklif akışı kısıtlandı.${moraleTag}`
            : status === 'FROZEN'
            ? `Oyuncu Kadro Dışı bırakıldı.${moraleTag}`
            : 'Oyuncu statüsü Müsait olarak güncellendi.'
          : 'Player status updated.'
      );
    },
    [showToast, tr]
  );

  const handleMedicalIntervention = useCallback(
    (playerId: string, mode: 'REST' | 'INJECTION'): string => {
      const club = career.clubs.find((c) => c.id === career.myClubId);
      const target = club?.players.find((p) => p.id === playerId);
      if (!club || !target) return 'Oyuncu bulunamadı.';

      const result = evaluateMedicalIntervention(target, mode, physioRating, createRng(`med:${career.currentWeek}:${playerId}:${mode}`)());
      const pName = getPlayerDisplayName(target, career.licenseMode);
      const cleanMsg = result.message.replace(target.realName, pName);

      setCareer((prev) => ({
        ...prev,
        clubs: prev.clubs.map((c) =>
          c.id === prev.myClubId
            ? {
                ...c,
                players: c.players.map((p) =>
                  p.id === playerId
                    ? {
                        ...p,
                        injuredWeeks: result.injuredWeeks,
                        injuryName: result.injuryName,
                        condition: result.condition,
                        morale: Math.max(20, Math.min(100, p.morale + result.moraleDelta)),
                      }
                    : p
                ),
              }
            : c
        ),
      }));
      return cleanMsg;
    },
    [career.clubs, career.myClubId, career.licenseMode, physioRating]
  );

  const handleToggleShortlist = useCallback(
    (playerId: string) => {
      setCareer((prev) => {
        const exists = prev.shortlistIds.includes(playerId);
        return {
          ...prev,
          shortlistIds: exists
            ? prev.shortlistIds.filter((id) => id !== playerId)
            : [playerId, ...prev.shortlistIds],
        };
      });
    },
    []
  );

  const handleScoutPlayer = useCallback(
    (player: Player, clubName: string, leagueId: LeagueId) => {
      let msg = '';
      setCareer((prev) => {
        const rep = generateScoutReport(
          player,
          clubName,
          leagueId,
          chiefScoutRating,
          prev.currentWeek,
          prev.licenseMode
        );
        const nextReports = [rep, ...prev.scoutReports.filter((r) => r.playerId !== player.id)].slice(0, 60);
        const ach = runAchievementCheck(prev, { scoutReportsCount: nextReports.length });
        msg =
          ach.newlyUnlocked.length > 0
            ? `${rep.playerName} (${rep.grade}) raporlandı! Başarım: ${ach.newlyUnlocked[0].title}`
            : `${rep.playerName} için gözlemci raporu hazır (${rep.grade}).`;
        return {
          ...prev,
          scoutReports: nextReports,
          achievements: ach.achievements,
        };
      });
      if (msg) showToast(msg);
    },
    [chiefScoutRating, showToast]
  );

  const handleHireStaff = useCallback(
    (candidate: StaffMember) => {
      let hiredToast = '';
      setCareer((prev) => {
        const club = prev.clubs.find((c) => c.id === prev.myClubId);
        if (!club) return prev;
        const signingFee = candidate.weeklyWage * 14;
        if (club.transferBudget < signingFee) return prev;

        const nextStaff = [
          ...prev.staff.filter((s) => s.role !== candidate.role),
          candidate,
        ];
        const nextMarket = prev.staffMarket.filter((m) => m.id !== candidate.id);
        const nextStats: CareerStats = { ...prev.stats, staffHired: prev.stats.staffHired + 1 };
        const ach = runAchievementCheck(prev, { stats: nextStats });
        const displayStaffName = getStaffDisplayName(candidate, prev.licenseMode);
        hiredToast = `${displayStaffName} (${candidate.rating}) teknik ekibe katıldı!`;

        return {
          ...prev,
          staff: nextStaff,
          staffMarket: nextMarket,
          stats: nextStats,
          achievements: ach.achievements,
          clubs: prev.clubs.map((c) =>
            c.id === club.id
              ? {
                  ...c,
                  transferBudget: Math.max(0, c.transferBudget - signingFee),
                  cashBalance: c.cashBalance - signingFee,
                }
              : c
          ),
          financeRecords: [
            {
              id: `fin_staff_${Date.now()}`,
              week: prev.currentWeek,
              category: 'WAGES' as const,
              description: `Teknik Ekip Tazminatı: ${displayStaffName}`,
              amount: -signingFee,
            },
            ...prev.financeRecords,
          ].slice(0, 40),
        };
      });
      if (hiredToast) showToast(hiredToast);
    },
    [showToast]
  );

  const handleResolveInboxDecision = useCallback(
    (id: string, decision: 'APPROVE' | 'REJECT') => {
      setCareer((prev) => {
        const msg = prev.inbox.find((m) => m.id === id);
        if (!msg || msg.decisionDone) return prev;
        const club = prev.clubs.find((c) => c.id === prev.myClubId);

        let updatedClubs = prev.clubs;
        let nextFinance = prev.financeRecords;
        let extraMsg: InboxMessage | null = null;

        if (msg.decisionType === 'BOARD_BUDGET' && club) {
          if (decision === 'APPROVE' && club.boardConfidence >= 55) {
            const grant = Math.max(250_000, Math.round(club.transferBudget * 0.1));
            updatedClubs = prev.clubs.map((c) =>
              c.id === club.id
                ? { ...c, transferBudget: c.transferBudget + grant, cashBalance: c.cashBalance + grant }
                : c
            );
            nextFinance = [
              {
                id: `fin_board_${Date.now()}`,
                week: prev.currentWeek,
                category: 'SPONSOR' as const,
                description: 'Yönetim Ek Bütçe Onayı',
                amount: grant,
              },
              ...prev.financeRecords,
            ].slice(0, 40);
            extraMsg = {
              id: `inbox_board_ok_${Date.now()}`,
              week: prev.currentWeek,
              sender: 'Yönetim Kurulu Başkanı',
              senderRole: getClubDisplayName(club, prev.licenseMode),
              subject: `Ek Bütçe Talebi Onaylandı (+${formatMoney(grant)})`,
              body: `Yüksek yönetim güveniniz sayesinde transfer bütçenize ${formatMoney(grant)} ek kaynak aktarıldı.`,
              category: 'BOARD',
              read: false,
            };
          } else {
            extraMsg = {
              id: `inbox_board_no_${Date.now()}`,
              week: prev.currentWeek,
              sender: 'Yönetim Kurulu Başkanı',
              senderRole: getClubDisplayName(club, prev.licenseMode),
              subject: 'Ek Bütçe Talebi Reddedildi',
              body:
                decision === 'REJECT'
                  ? 'Mali disipline bağlı kalarak mevcut bütçe ile devam etme kararınız takdir edildi.'
                  : 'Mevcut FFP / yönetim güveni koşulları nedeniyle ek bütçe talebi bu hafta onaylanmadı.',
              category: 'BOARD',
              read: false,
            };
          }
        }

        const updatedInbox = prev.inbox.map((m) => (m.id === id ? { ...m, decisionDone: true, read: true } : m));
        return {
          ...prev,
          clubs: updatedClubs,
          financeRecords: nextFinance,
          inbox: extraMsg ? [extraMsg, ...updatedInbox].slice(0, 45) : updatedInbox,
        };
      });
    },
    []
  );

  const handleMatchCompleted = useCallback(
    (snap: LiveMatchSnapshot) => {
      if (!nextFixture || !myClub) return;

      const isHome = nextFixture.homeClubId === myClub.id;
      const oppId = isHome ? nextFixture.awayClubId : nextFixture.homeClubId;
      const derbyLabel = isDerbyFixture(nextFixture.homeClubId, nextFixture.awayClubId);
      const derbyMult = derbyLabel ? 1.25 : 1.0;
      const gateRevenue = isHome
        ? Math.round(myClub.stadiumCapacity * 32 * derbyMult * (0.78 + createRng(`gate:${career.currentWeek}:${nextFixture.id}`)() * 0.2))
        : Math.round(myClub.stadiumCapacity * 6 * derbyMult);
      const weeklyWages = myClub.players.reduce((s, p) => s + p.weeklyWage, 0);

      const newInjuryMessages: string[] = [];
      const newInjuryDetails: Array<{ playerName: string; injuryName: string; weeks: number }> = [];
      const starterIds = new Set(career.myTactics.slots.map((s) => s.playerId).filter(Boolean));
      let newlyUnlockedBanner: string | null = null;
      let sackedPopup: { club: Club; headline: string; body: string } | null = null;
      let crisisPopup: { reasonTr: string; reasonEn: string } | null = null;
      let ultimatumToast: string | null = null;

      setCareer((prev) => {
        const liveScorers = new Map<string, { goals: number; assists: number }>();
        const matchGoalEvents = snap.events.filter((e) => e.type === 'GOAL');
        for (const gev of matchGoalEvents) {
          const teamClub = prev.clubs.find((c) => c.id === gev.teamId);
          if (!teamClub) continue;
          const scorer = teamClub.players.find(
            (p) => getPlayerDisplayName(p, prev.licenseMode) === gev.playerName
          );
          if (scorer) {
            const cur = liveScorers.get(scorer.id) ?? { goals: 0, assists: 0 };
            liveScorers.set(scorer.id, { goals: cur.goals + 1, assists: cur.assists });
          }
          if (gev.assistName) {
            const assister = teamClub.players.find(
              (p) => getPlayerDisplayName(p, prev.licenseMode) === gev.assistName
            );
            if (assister) {
              const cur = liveScorers.get(assister.id) ?? { goals: 0, assists: 0 };
              liveScorers.set(assister.id, { goals: cur.goals, assists: cur.assists + 1 });
            }
          }
        }

        const aiScorers = new Map<string, { goals: number; assists: number }>();
        const updatedFixtures = prev.fixtures.map((f) => {
          if (f.id === nextFixture.id) {
            return {
              ...f,
              played: true,
              homeGoals: snap.homeGoals,
              awayGoals: snap.awayGoals,
              homeXg: snap.homeXg,
              awayXg: snap.awayXg,
              homeShots: snap.homeShots,
              awayShots: snap.awayShots,
              homePossession: snap.homePossession,
              events: snap.events,
            };
          }
          if (!f.played && f.week === prev.currentWeek) {
            const sim = simulateAiFixture(f, prev.clubs);
            sim.scorers.forEach((v, k) => {
              const cur = aiScorers.get(k) ?? { goals: 0, assists: 0 };
              aiScorers.set(k, { goals: cur.goals + v.goals, assists: cur.assists + v.assists });
            });
            return sim.fixture;
          }
          return f;
        });

        const myGoals = isHome ? snap.homeGoals : snap.awayGoals;
        const oppGoals = isHome ? snap.awayGoals : snap.homeGoals;
        const won = myGoals > oppGoals;
        const drew = myGoals === oppGoals;
        let youthGainedNow = 0;

        const preMatchStandings = computeStandings(prev.clubs, prev.fixtures);
        const preRank = Math.max(
          1,
          preMatchStandings.findIndex((r) => r.clubId === prev.myClubId) + 1
        );
        let weeklyFinanceCost = {
          weeklyWages,
          stadiumUpkeep: 0,
          taxAmount: 0,
          netOperatingExpense: weeklyWages,
        };

        const updatedClubs = prev.clubs.map((c) => {
          if (c.id === prev.myClubId) {
            weeklyFinanceCost = computeWeeklyClubFinances(
              c,
              gateRevenue,
              prev.leagueId,
              prev.seasonNumber ?? 1
            );
            let activeClubInjuries = c.players.filter((p) => p.injuredWeeks > 1).length;
            const updatedPlayers = c.players.map((p) => {
              const stat = liveScorers.get(p.id);
              const withStats = stat
                ? { ...p, goals: p.goals + stat.goals, assists: p.assists + stat.assists }
                : p;

              if (withStats.injuredWeeks > 0) {
                const rem = withStats.injuredWeeks - 1;
                return {
                  ...withStats,
                  injuredWeeks: rem,
                  injuryName: rem === 0 ? null : withStats.injuryName,
                  condition: Math.min(100, withStats.condition + 16),
                };
              }

              const played = starterIds.has(withStats.id);
              if (played) {
                const liveCond = snap.playerConditions[withStats.id] ?? withStats.condition - 18;
                const sufferedLive3DInjury = snap.injuredIds.includes(withStats.id);
                let fatigueRes: { newCondition: number; injuredWeeks: number; injuryName: string | null };

                if (sufferedLive3DInjury && activeClubInjuries < MAX_SQUAD_INJURIES_HARD) {
                  const entry = pickWeightedInjuryEntry(
                    createRng(`inj3d:${prev.currentWeek}:${withStats.id}`)(),
                    'MATCH'
                  );
                  fatigueRes = {
                    newCondition: Math.max(12, Math.round(liveCond)),
                    injuredWeeks: entry.weeks,
                    injuryName: buildCausalInjuryDescription(entry, {
                      context: 'MATCH',
                      condition: liveCond,
                      pressing: prev.myTactics.pressing,
                    }),
                  };
                } else {
                  fatigueRes = stepPlayerFatigueAndInjury(
                    { ...withStats, condition: liveCond },
                    12,
                    prev.myTactics.pressing,
                    createRng(`inj:${prev.currentWeek}:${withStats.id}`)(),
                    activeClubInjuries
                  );
                }

                if (fatigueRes.injuredWeeks > 0 && fatigueRes.injuryName) {
                  activeClubInjuries++;
                  const pName = getPlayerDisplayName(withStats, prev.licenseMode);
                  newInjuryMessages.push(
                    `${pName}: ${fatigueRes.injuryName} (${fatigueRes.injuredWeeks} hafta)`
                  );
                  newInjuryDetails.push({
                    playerName: pName,
                    injuryName: fatigueRes.injuryName,
                    weeks: fatigueRes.injuredWeeks,
                  });
                }
                const dev = applyYouthDevelopment(
                  {
                    ...withStats,
                    condition: fatigueRes.newCondition,
                    injuredWeeks: fatigueRes.injuredWeeks,
                    injuryName: fatigueRes.injuryName,
                  },
                  true
                );
                if (dev.ovr > withStats.ovr && dev.age <= 21) youthGainedNow++;
                return dev;
              }
              const dev = applyYouthDevelopment(
                { ...withStats, condition: Math.min(100, withStats.condition + 14) },
                false
              );
              if (dev.ovr > withStats.ovr && dev.age <= 21) youthGainedNow++;
              return dev;
            });

            const confDelta = computeExpectationConfidenceDelta({
              club: c,
              rank: preRank,
              totalClubs: prev.clubs.length,
              won,
              drew,
              goalDiff: myGoals - oppGoals,
              isDerby: Boolean(derbyLabel),
            });
            return {
              ...c,
              cashBalance: c.cashBalance + gateRevenue - weeklyFinanceCost.netOperatingExpense,
              boardConfidence: Math.max(0, Math.min(100, c.boardConfidence + confDelta)),
              players: updatedPlayers,
            };
          }

          return {
            ...c,
            players: c.players.map((p) => {
              const stat = liveScorers.get(p.id) ?? aiScorers.get(p.id);
              return stat ? { ...p, goals: p.goals + stat.goals, assists: p.assists + stat.assists } : p;
            }),
          };
        });

        const oppClubObj = updatedClubs.find((c) => c.id === oppId);
        const oppName = oppClubObj ? getClubDisplayName(oppClubObj, prev.licenseMode) : 'Rakip';
        const newFinances: FinanceRecord[] = [
          {
            id: `fin_gate_${prev.currentWeek}`,
            week: prev.currentWeek,
            category: 'GATE',
            description: `${oppName} Maçı Gişe Geliri`,
            amount: gateRevenue,
          },
          {
            id: `fin_wage_${prev.currentWeek}`,
            week: prev.currentWeek,
            category: 'WAGES',
            description: 'Haftalık Kadro Maaş Ödemesi',
            amount: -weeklyFinanceCost.weeklyWages,
          },
          {
            id: `fin_stadium_${prev.currentWeek}`,
            week: prev.currentWeek,
            category: 'STADIUM',
            description: 'Stadyum Bakım, Güvenlik & Tesis Gideri',
            amount: -weeklyFinanceCost.stadiumUpkeep,
          },
          {
            id: `fin_tax_${prev.currentWeek}`,
            week: prev.currentWeek,
            category: 'TAX',
            description: 'Gişe & Lüks Fonu Vergi Kesintisi',
            amount: -weeklyFinanceCost.taxAmount,
          },
          ...prev.financeRecords,
        ];

        const playedFix: Fixture = {
          ...nextFixture,
          played: true,
          homeGoals: snap.homeGoals,
          awayGoals: snap.awayGoals,
          homeXg: snap.homeXg,
          awayXg: snap.awayXg,
          homeShots: snap.homeShots,
          awayShots: snap.awayShots,
          homePossession: snap.homePossession,
          events: snap.events,
        };

        setLastMatchSummary({
          fixture: playedFix,
          gateRevenue,
          newInjuries: newInjuryMessages,
          analysis: snap.playerStats ? analyzeMatch(snap.playerStats, snap.shots ?? [], snap.homeGoals, snap.awayGoals) : null,
        });

        const myClubName = getClubDisplayName(myClub, prev.licenseMode);
        const updatedMyClub = updatedClubs.find((c) => c.id === prev.myClubId) ?? myClub;
        const upcomingFixture = updatedFixtures.find(
          (f) =>
            !f.played &&
            f.week === prev.currentWeek + 1 &&
            (f.homeClubId === updatedMyClub.id || f.awayClubId === updatedMyClub.id)
        );
        const weeklyInbox = generateWeeklyInbox(
          updatedMyClub,
          updatedClubs,
          upcomingFixture,
          newInjuryDetails,
          prev.licenseMode,
          prev.currentWeek + 1,
          {
            opponentName: oppName,
            myGoals,
            oppGoals,
          }
        );

        const injuredIdSet = new Set(
          updatedMyClub.players.filter((p) => p.injuredWeeks > 0).map((p) => p.id)
        );

        // Capture memorable matches for the Album
        let newMemory: MatchMemory | null = null;
        if (won && derbyLabel) {
          newMemory = {
            id: `mem_${prev.currentWeek}`,
            week: prev.currentWeek,
            title: `${derbyLabel} Zaferi`,
            opponentName: `${myClubName} vs ${oppName}`,
            score: `${snap.homeGoals}-${snap.awayGoals}`,
            highlight: `${derbyLabel} mücadelesinden unutulmaz 3 puan!`,
            tag: 'DERBY',
          };
        } else if (myGoals >= 4) {
          newMemory = {
            id: `mem_${prev.currentWeek}`,
            week: prev.currentWeek,
            title: 'Gol Yağmuru Gecesi',
            opponentName: `${myClubName} vs ${oppName}`,
            score: `${snap.homeGoals}-${snap.awayGoals}`,
            highlight: `Rakip filelere tam ${myGoals} gol gönderilen tarihi hücum performansı.`,
            tag: 'GOAL_FEST',
          };
        } else if (won && oppClubObj && oppClubObj.reputation >= myClub.reputation + 6) {
          newMemory = {
            id: `mem_${prev.currentWeek}`,
            week: prev.currentWeek,
            title: 'Dev Sürpriz Galibiyeti',
            opponentName: `${myClubName} vs ${oppName}`,
            score: `${snap.homeGoals}-${snap.awayGoals}`,
            highlight: `Güçlü rakip ${oppName} taktik disiplinle mağlup edildi.`,
            tag: 'UPSET',
          };
        } else if (prev.manager.matchesManaged === 0) {
          newMemory = {
            id: `mem_${prev.currentWeek}`,
            week: prev.currentWeek,
            title: 'İlk Resmi Sınav',
            opponentName: `${myClubName} vs ${oppName}`,
            score: `${snap.homeGoals}-${snap.awayGoals}`,
            highlight: `${myClubName} başındaki ilk resmi lig karşılaşması.`,
            tag: 'DEBUT',
          };
        } else if (won && oppGoals === 0) {
          newMemory = {
            id: `mem_${prev.currentWeek}`,
            week: prev.currentWeek,
            title: 'Beton Duvar Savunma',
            opponentName: `${myClubName} vs ${oppName}`,
            score: `${snap.homeGoals}-${snap.awayGoals}`,
            highlight: `Kalenin gole kapatıldığı net 3 puan.`,
            tag: 'CLEAN_SHEET',
          };
        }

        const nextStats: CareerStats = {
          ...prev.stats,
          cleanSheets: prev.stats.cleanSheets + (oppGoals === 0 ? 1 : 0),
          derbyWins: prev.stats.derbyWins + (won && derbyLabel ? 1 : 0),
          fourGoalGames: prev.stats.fourGoalGames + (myGoals >= 4 ? 1 : 0),
          winStreak: won ? prev.stats.winStreak + 1 : 0,
          youthOvrGains: prev.stats.youthOvrGains + youthGainedNow,
        };
        const nextWins = prev.manager.wins + (won ? 1 : 0);
        const ach = runAchievementCheck(prev, {
          stats: nextStats,
          wins: nextWins,
          boardConfidence: updatedMyClub.boardConfidence,
          week: prev.currentWeek,
        });
        if (ach.newlyUnlocked.length > 0) {
          newlyUnlockedBanner = ach.newlyUnlocked[0].title;
        }

        const currentStandings = computeStandings(updatedClubs, updatedFixtures);
        const clubRank = Math.max(
          1,
          currentStandings.findIndex((r) => r.clubId === updatedMyClub.id) + 1
        );
        const safeMgrName = sanitizeNameValue(
          `${prev.manager.firstName ?? ''} ${prev.manager.lastName ?? ''}`,
          'Teknik Direktör'
        );
        const boardEval = evaluateBoardAndFinanceStatus({
          club: updatedMyClub,
          standingsRank: clubRank,
          totalClubs: updatedClubs.length,
          matchesPlayedInLeague: prev.currentWeek,
          wonLastMatch: won,
          drewLastMatch: drew,
          currentWeek: prev.currentWeek,
          lastFinanceMeetingWeek: prev.lastFinanceMeetingWeek,
          licenseMode: prev.licenseMode,
          managerName: safeMgrName,
        });

        const matchRepDelta = calculateMatchReputationDelta({
          won,
          drew,
          goalDiff: myGoals - oppGoals,
          myClubRep: myClub.reputation,
          oppClubRep: oppClubObj?.reputation ?? myClub.reputation,
          isDerby: Boolean(derbyLabel),
          currentRep: prev.manager.reputation,
          newWinStreak: nextStats.winStreak,
        });
        let finalClubs = updatedClubs;
        let finalMyClubId: string | null = prev.myClubId;
        let finalUnemployed = prev.unemployed;
        let finalManagerRep = Math.max(
          25,
          Math.min(99, prev.manager.reputation + matchRepDelta)
        );
        let finalLastFinanceMeetingWeek = prev.lastFinanceMeetingWeek;
        const extraNews: NewsItem[] = [];

        if (boardEval.isSacked) {
          finalClubs = updatedClubs.map((c) =>
            c.id === updatedMyClub.id ? { ...c, boardConfidence: 55 } : c
          );
          finalMyClubId = null;
          finalUnemployed = true;
          finalManagerRep = Math.max(25, finalManagerRep - 6);
          sackedPopup = {
            club: updatedMyClub,
            headline:
              boardEval.sackingHeadline ??
              `${myClubName} yönetim kurulu görevden alma kararı aldı!`,
            body:
              boardEval.sackingBody ??
              'Kötü gidişat sonrası kulüp yönetimi ile yollar ayrıldı.',
          };
          extraNews.push({
            id: `news_sacked_${prev.currentWeek}`,
            week: prev.currentWeek,
            title:
              boardEval.sackingHeadline ??
              `SON DAKİKA: ${myClubName} teknik direktörü ile yollarını ayırdı!`,
            body: boardEval.sackingBody ?? 'Yönetim kurulu olağanüstü toplantı sonrası fesih kararı aldı.',
            category: 'BOARD',
          });
        } else if (boardEval.ultimatumTriggered) {
          ultimatumToast = `Yönetim Güveni kritik seviyede (%${updatedMyClub.boardConfidence})! Acil galibiyet bekleniyor.`;
        } else if (boardEval.financialCrisisTriggered) {
          finalLastFinanceMeetingWeek = prev.currentWeek;
          crisisPopup = {
            reasonTr: boardEval.crisisReasonTr,
            reasonEn: boardEval.crisisReasonEn,
          };
        }

        const nextWorldLeagues = simulateWorldLeaguesWeek(
          prev.worldLeagues,
          prev.activeLeagues,
          prev.leagueId,
          finalClubs,
          updatedFixtures,
          prev.currentWeek
        );

        const myGoalEvt = matchGoalEvents.find((g) => g.teamId === updatedMyClub.id);
        const postMediaFeed = generatePostMatchMediaFeed({
          seasonNumber: prev.seasonNumber ?? 1,
          week: prev.currentWeek,
          myClub: updatedMyClub,
          oppClub: oppClubObj ?? null,
          myGoals,
          oppGoals,
          isHome,
          derbyLabel,
          topScorerName: myGoalEvt?.playerName ?? null,
          possessionPct: isHome ? snap.homePossession : 100 - snap.homePossession,
          licenseMode: prev.licenseMode,
        });

        return {
          ...prev,
          clubs: finalClubs,
          myClubId: finalMyClubId,
          unemployed: finalUnemployed,
          lastFinanceMeetingWeek: finalLastFinanceMeetingWeek,
          fixtures: updatedFixtures,
          worldLeagues: nextWorldLeagues,
          myTactics: {
            ...prev.myTactics,
            benchPlayerIds: prev.myTactics.benchPlayerIds.filter((id) => !injuredIdSet.has(id)),
          },
          financeRecords: newFinances.slice(0, 40),
          currentWeek: prev.currentWeek + 1,
          manager: {
            ...prev.manager,
            matchesManaged: prev.manager.matchesManaged + 1,
            wins: nextWins,
            reputation: finalManagerRep,
          },
          inbox: [...boardEval.inboxMessages, ...weeklyInbox, ...prev.inbox].slice(0, 60),
          memories: newMemory ? [newMemory, ...prev.memories].slice(0, 30) : prev.memories,
          socialFeed: [...postMediaFeed, ...(prev.socialFeed ?? [])].slice(0, 16),
          stats: nextStats,
          achievements: ach.achievements,
          news: [
            ...extraNews,
            {
              id: `news_match_${prev.currentWeek}`,
              week: prev.currentWeek,
              title: `${myClubName} ${snap.homeGoals}-${snap.awayGoals} ${oppName}`,
              body: won
                ? 'Kritik 3 puan sonrası yönetim ve taraftarlar teknik heyeti alkışladı.'
                : drew
                ? 'Mücadeleci karşılaşma puanların paylaşılmasıyla sonuçlandı.'
                : 'Zorlu haftada puan kaybı yaşandı. Yönetim taktiksel reaksiyon bekliyor.',
              category: 'MATCH' as const,
            },
            ...prev.news,
          ].slice(0, 20),
        };
      });

      if (sackedPopup) {
        setSackedModalInfo(sackedPopup);
      } else if (crisisPopup) {
        setFinancialCrisisInfo(crisisPopup);
      } else if (ultimatumToast) {
        showToast(ultimatumToast);
      } else if (newlyUnlockedBanner) {
        showToast(`Yeni Başarım Açıldı: ${newlyUnlockedBanner}!`);
      }
      setScreen('MATCH_RESULT');
    },
    [nextFixture, myClub, career.myTactics.slots, career.currentWeek, showToast]
  );

  const handleSaveLegalConsent = useCallback(
    (next: ConsentPreferences) => {
      const saved = saveLegalConsent(next);
      setLegalConsent(saved);
      setLegalModalTab(null);
      if (screen !== 'MAIN_MENU' && screen !== 'SPLASH') {
        showToast(
          career.settings.language === 'tr'
            ? saved.decision === 'rejected_optional'
              ? 'Gizlilik tercihi kaydedildi: Sadece zorunlu depolama aktif.'
              : 'Gizlilik, çerez ve kullanım politikası tercihleriniz kaydedildi.'
            : saved.decision === 'rejected_optional'
            ? 'Privacy preference saved: Essential storage only.'
            : 'Privacy, cookie and terms preferences saved.'
        );
      }
    },
    [career.settings.language, screen, showToast]
  );

  const legalOverlay = (
    <>
      {screen !== 'SPLASH' && !legalConsent && !legalModalTab && (
        <LegalConsentBanner
          language={career.settings.language}
          onAcceptAll={() => handleSaveLegalConsent(createAcceptAllConsent())}
          onRejectOptional={() => handleSaveLegalConsent(createRejectOptionalConsent())}
          onOpenModal={(tab) => setLegalModalTab(tab)}
        />
      )}
      {legalModalTab !== null && (
        <LegalPoliciesModal
          open={true}
          initialTab={legalModalTab}
          language={career.settings.language}
          currentConsent={legalConsent}
          onSaveConsent={handleSaveLegalConsent}
          onClose={() => setLegalModalTab(null)}
        />
      )}
    </>
  );

  // Full-bleed standalone screens
  if (screen === 'SPLASH') {
    return <SplashScreen onDone={() => setScreen('MAIN_MENU')} />;
  }

  if (screen === 'MAIN_MENU') {
    const hasActiveCareer = Boolean(
      career.myClubId || career.unemployed || career.currentWeek > 1 || career.financeRecords.length > 0
    );
    return (
      <>
        <MainMenuScreen
          hasCareer={hasActiveCareer}
          activeClubName={myClub ? getClubDisplayName(myClub, career.licenseMode) : null}
          unemployed={career.unemployed}
          manager={career.manager}
          managerConfigured={career.managerConfigured}
          licenseMode={career.licenseMode}
          language={career.settings.language}
          muted={career.settings.muted}
          menuMusicEnabled={career.settings.menuMusicEnabled}
          onToggleMute={() =>
            setCareer((p) => ({ ...p, settings: { ...p.settings, muted: !p.settings.muted } }))
          }
          onToggleMenuMusic={() =>
            setCareer((p) => ({
              ...p,
              settings: { ...p.settings, menuMusicEnabled: !p.settings.menuMusicEnabled },
            }))
          }
          onStartCareer={() => {
            soundEngine.playClick();
            clearTransientUi();
            setScreen(career.myClubId || career.unemployed ? 'DASHBOARD' : 'CLUB_SELECT');
          }}
          onOpenManagerSetup={() => {
            setManagerEditFromCareer(false);
            handleStartFreshNewGame('MANAGER_SETUP', false);
          }}
          onSelectClub={() => {
            soundEngine.playClick();
            clearTransientUi();
            setClubSelectLeague(career.leagueId);
            setScreen('CLUB_SELECT');
          }}
          onOpenSaveSlots={() => {
            soundEngine.playClick();
            setSaveSlots(listSaveSlots());
            setMenuContext(true);
            setScreen('SAVE_SLOTS');
          }}
          onOpenGuide={() => {
            soundEngine.playClick();
            setMenuContext(true);
            setScreen('GUIDE');
          }}
          onOpenLicense={() => {
            soundEngine.playClick();
            setMenuContext(true);
            setScreen('LICENSE');
          }}
          onOpenSettings={() => {
            soundEngine.playClick();
            setMenuContext(true);
            setScreen('SETTINGS');
          }}
          onExitGame={() => {
            careerStore.flush();
            if (Capacitor.isNativePlatform()) {
              soundEngine.stopMenuMusic();
              void exitAndroidApp();
              return;
            }
            setMenuExitOpen(true);
          }}
          lowPerf={Boolean(career.settings.performanceMode)}
          legalConsentDone={Boolean(legalConsent) && !legalModalTab}
          onOpenLegal={(tab) => setLegalModalTab(tab)}
          onOpenFeedback={() => setFeedbackModalOpen(true)}
        />
        {menuExitOpen && (
          <div
            role="dialog"
            aria-modal="true"
            aria-label={tr ? 'Oyundan Çık' : 'Exit Game'}
            className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center pt-[max(0.75rem,env(safe-area-inset-top))] pb-[max(0.75rem,env(safe-area-inset-bottom))] pl-[max(0.75rem,env(safe-area-inset-left))] pr-[max(0.75rem,env(safe-area-inset-right))] sm:p-4"
          >
            <div className="w-full max-w-md max-h-[calc(100dvh-1.5rem)] overflow-y-auto overscroll-contain rounded-xl bg-[#0a1322] border border-cyan-400/35 p-5 sm:p-6 space-y-4 shadow-2xl">
              <div className="flex items-start justify-between gap-3">
                <h3 className="font-display font-bold text-xl text-white flex items-center gap-2.5">
                  <LogOut className="w-5 h-5 text-[#00e5ff] shrink-0" />
                  <span>{tr ? 'Oyundan Çıkış' : 'Exit Game'}</span>
                </h3>
                <button
                  type="button"
                  data-zm-close="true"
                  aria-label={tr ? 'Kapat' : 'Close'}
                  onClick={() => setMenuExitOpen(false)}
                  className="zm-touch-close shrink-0 rounded-lg bg-[#060d18] border border-white/15 text-slate-300 hover:text-white cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <p className="text-xs text-slate-300 leading-relaxed">
                {(() => {
                  const hasAnySaved = listSaveSlots().some(Boolean) || Boolean(career.myClubId || career.unemployed);
                  if (!hasAnySaved) {
                    return tr
                      ? 'Henüz kayıtlı kariyer bulunmuyor. Açılış ekranına dönmek istiyor musunuz?'
                      : 'No saved career exists yet. Return to the title sequence?';
                  }
                  return tr
                    ? 'Tüm kariyer veriniz otomatik olarak kaydedildi. Oturumu sonlandırıp açılış ekranına dönmek istiyor musunuz?'
                    : 'All career data has been saved. End the active session and return to the title sequence?';
                })()}
              </p>
              <div className="flex flex-col sm:flex-row gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => {
                    careerStore.flush();
                    soundEngine.stopMenuMusic();
                    setMenuExitOpen(false);
                    setScreen('MAIN_MENU');
                  }}
                  className="flex-1 min-h-[42px] py-2.5 px-4 rounded-lg bg-[#00e5ff] hover:bg-[#38bdf8] text-[#040a14] font-display font-bold text-xs cursor-pointer"
                >
                  {(() => {
                    const hasAnySaved = listSaveSlots().some(Boolean) || Boolean(career.myClubId || career.unemployed);
                    if (!hasAnySaved) {
                      return tr ? 'Açılış Ekranına Dön' : 'Return to Title';
                    }
                    return tr ? 'Kaydet & Oturumu Kapat' : 'Save & Exit Session';
                  })()}
                </button>
                <button
                  type="button"
                  onClick={() => setMenuExitOpen(false)}
                  className="min-h-[42px] py-2.5 px-4 rounded-lg bg-[#060d18] border border-white/15 text-slate-300 hover:text-white text-xs cursor-pointer"
                >
                  {tr ? 'İptal' : 'Cancel'}
                </button>
              </div>
            </div>
          </div>
        )}
        <FeedbackModal
          open={feedbackModalOpen}
          language={career.settings.language}
          onClose={() => setFeedbackModalOpen(false)}
          onSubmitted={(msg) => showToast(msg)}
        />
        {legalOverlay}
      </>
    );
  }

  if (screen === 'MANAGER_SETUP') {
    return (
      <>
        <ManagerSetupScreen
          key={career.news[0]?.id ?? 'setup_init'}
          initialManager={career.manager}
          leagueId={career.leagueId}
          activeLeagues={career.activeLeagues}
          licenseMode={career.licenseMode}
          language={career.settings.language}
          lowPerf={Boolean(career.settings.performanceMode)}
          fromCareer={managerEditFromCareer}
          onSwitchLeague={handleSwitchLeague}
          onToggleActiveLeague={handleToggleActiveLeague}
          onActivateLicense={(mode) =>
            setCareer((p) => {
              const ach = runAchievementCheck(p, { licenseFull: mode === 'FULL_LICENSE' });
              return { ...p, licenseMode: mode, achievements: ach.achievements };
            })
          }
          onCompleteSetup={(profile, startMode) => {
            setCareer((prev) => ({
              ...prev,
              manager: profile,
              managerConfigured: true,
            }));
            if (startMode === 'SAVE_ONLY') {
              setManagerEditFromCareer(false);
              setScreen(career.myClubId || career.unemployed ? 'DASHBOARD' : 'CLUB_SELECT');
              showToast(
                career.settings.language === 'tr'
                  ? 'Menajer profili güncellendi.'
                  : 'Manager profile updated.'
              );
            } else if (startMode === 'UNEMPLOYED') {
              setManagerEditFromCareer(false);
              handleStartUnemployed();
            } else {
              setManagerEditFromCareer(false);
              setScreen('CLUB_SELECT');
            }
          }}
          onBack={() => {
            if (managerEditFromCareer) {
              setManagerEditFromCareer(false);
              setScreen(career.myClubId || career.unemployed ? 'DASHBOARD' : 'CLUB_SELECT');
            } else {
              setScreen('MAIN_MENU');
            }
          }}
        />
        {legalOverlay}
      </>
    );
  }

  if (screen === 'CLUB_SELECT') {
    const previewLeague = clubSelectLeague ?? career.leagueId;
    const previewClubs =
      previewLeague === career.leagueId
        ? career.clubs
        : career.worldLeagues?.[previewLeague]?.clubs ?? createClubsForLeague(previewLeague);
    return (
      <>
        <ClubSelectScreen
          clubs={previewClubs}
          leagueId={previewLeague}
          activeLeagues={career.activeLeagues}
          activeClubId={previewLeague === career.leagueId ? career.myClubId : null}
          manager={career.manager}
          licenseMode={career.licenseMode}
          language={career.settings.language}
          onSwitchLeague={(lid) => {
            soundEngine.playClick();
            setClubSelectLeague(lid);
          }}
          onSelectClub={(cid, targetLeagueId) => handleSelectClub(cid, targetLeagueId ?? previewLeague)}
          onStartUnemployed={handleStartUnemployed}
          onBack={() => {
            setClubSelectLeague(null);
            setScreen('MAIN_MENU');
          }}
        />
        {legalOverlay}
      </>
    );
  }

  if (
    menuContext &&
    (screen === 'SAVE_SLOTS' || screen === 'GUIDE' || screen === 'LICENSE' || screen === 'SETTINGS')
  ) {
    const returnToMainMenu = () => {
      soundEngine.playClick();
      setMenuContext(false);
      setScreen('MAIN_MENU');
    };
    if (screen === 'SAVE_SLOTS') {
      return (
        <SaveSlotsScreen
          slots={saveSlots}
          canSaveActiveCareer={Boolean(career.myClubId || career.unemployed || career.managerConfigured)}
          language={career.settings.language}
          onSaveToSlot={handleSaveToSlot}
          onLoadFromSlot={handleLoadFromSlot}
          onDeleteSlot={handleDeleteSlot}
          footer={<SaveBackupPanel language={career.settings.language} onImport={handleImportBackup} />}
          onBack={returnToMainMenu}
          notice={toastMsg}
        />
      );
    }
    if (screen === 'GUIDE') {
      return (
        <>
          <GuideScreen
            language={career.settings.language}
            onBack={returnToMainMenu}
            onOpenLegal={(tab) => setLegalModalTab(tab)}
            totalPlayerCount={guidePlayerCount}
            fullScreen
          />
          <FeedbackModal
            open={feedbackModalOpen}
            language={career.settings.language}
            onClose={() => setFeedbackModalOpen(false)}
            onSubmitted={(msg) => showToast(msg)}
          />
          {legalOverlay}
        </>
      );
    }
    return (
      <div className="min-h-[100dvh] bg-[#080d11] text-slate-100 pt-[max(1.25rem,env(safe-area-inset-top))] pb-[max(7rem,calc(env(safe-area-inset-bottom)+5rem))] pl-[max(1rem,env(safe-area-inset-left))] pr-[max(1rem,env(safe-area-inset-right))] sm:p-10 sm:pb-24 overflow-x-clip">
        {toastMsg && (
          <div
            data-testid="app-toast"
            role="status"
            aria-live="polite"
            className="fixed top-[max(1rem,env(safe-area-inset-top))] right-[max(1rem,env(safe-area-inset-right))] sm:top-6 sm:right-6 z-[95] max-w-[calc(100vw-2rem)] sm:max-w-md px-4 py-3 rounded-xl bg-[#0a1128]/95 backdrop-blur-md border border-[#b7ff4a]/70 shadow-[0_10px_30px_rgba(0,0,0,0.65)] text-xs text-[#b7ff4a] font-medium flex items-center justify-between gap-3"
          >
            <span>{toastMsg}</span>
            <button
              type="button"
              onClick={clearToast}
              className="min-h-[36px] px-2 text-slate-300 hover:text-white cursor-pointer text-[11px] shrink-0"
            >
              {tr ? 'Kapat' : 'Dismiss'}
            </button>
          </div>
        )}
        <div className="max-w-4xl mx-auto space-y-5">
            <div className="flex items-center justify-between gap-3">
              <button
                type="button"
                onClick={returnToMainMenu}
                className="min-h-[44px] inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#111b21] hover:bg-[#17252e] border border-cyan-400/25 text-xs font-semibold text-slate-200 hover:text-[#00e5ff] transition-colors cursor-pointer"
              >
                <Home className="w-4 h-4 text-[#00e5ff]" />
                <span>{tr ? 'Ana Menüye Dön' : 'Back to Main Menu'}</span>
              </button>
              <span className="zm-kbd-only text-[11px] font-mono-num text-slate-400">ESC</span>
            </div>
            {screen === 'LICENSE' ? (
              <LicenseScreen
                activeClub={myClub}
                sampleClubs={licenseSampleClubs}
                licenseMode={career.licenseMode}
                language={career.settings.language}
                onActivateLicense={(mode) =>
                  setCareer((p) => {
                    const ach = runAchievementCheck(p, { licenseFull: mode === 'FULL_LICENSE' });
                    return { ...p, licenseMode: mode, achievements: ach.achievements };
                  })
                }
              />
            ) : (
              <SettingsScreen
                settings={career.settings}
                onUpdateSettings={(next) => setCareer((p) => ({ ...p, settings: next }))}
                legalConsent={legalConsent}
                onOpenLegal={(tab) => setLegalModalTab(tab)}
                onImportBackup={handleImportBackup}
                onOpenFeedback={() => setFeedbackModalOpen(true)}
              />
            )}
          </div>
        <FeedbackModal
          open={feedbackModalOpen}
          language={career.settings.language}
          onClose={() => setFeedbackModalOpen(false)}
          onSubmitted={(msg) => showToast(msg)}
        />
        {legalOverlay}
      </div>
    );
  }

  if (screen === 'MATCHDAY' && nextFixture && myClub) {
    const homeClub = career.clubs.find((c) => c.id === nextFixture.homeClubId);
    const awayClub = career.clubs.find((c) => c.id === nextFixture.awayClubId);
    if (homeClub && awayClub) {
      const oppClub = homeClub.id === myClub.id ? awayClub : homeClub;
      const oppFormation = resolveValidFormation(oppClub.preferredFormation);
      const oppTactics: TacticsConfig = {
        formation: oppFormation,
        tacticalStyle: 'GEGENPRESS',
        mentality: 'BALANCED',
        pressing: 'HIGH',
        tempo: 'FAST',
        defensiveLine: 58,
        slots: buildTacticsForClub(oppClub, oppFormation),
        benchPlayerIds: [],
      };
      const isHome = homeClub.id === myClub.id;

      return (
        <MatchdayScreen
          matchSeed={`${career.currentWeek}:${homeClub.id}:${awayClub.id}`}
          homeClub={homeClub}
          awayClub={awayClub}
          myClubId={myClub.id}
          manager={career.manager}
          homeTactics={isHome ? career.myTactics : oppTactics}
          awayTactics={isHome ? oppTactics : career.myTactics}
          licenseMode={career.licenseMode}
          language={career.settings.language}
          defaultCamera={career.settings.defaultCamera}
          defaultViewMode={career.settings.matchViewMode}
          crowdDensity={career.settings.crowdDensity}
          graphicsQuality={career.settings.graphicsQuality}
          performanceMode={Boolean(career.settings.performanceMode)}
          onTogglePerformanceMode={() =>
            setCareer((p) => ({
              ...p,
              settings: { ...p.settings, performanceMode: !p.settings.performanceMode },
            }))
          }
          showPlayerNamesIn3D={career.settings.showPlayerNamesIn3D}
          muted={career.settings.muted}
          onToggleMute={() =>
            setCareer((p) => ({ ...p, settings: { ...p.settings, muted: !p.settings.muted } }))
          }
          onUpdateMyTactics={(t) => setCareer((p) => ({ ...p, myTactics: t }))}
          onApplyTeamTalkMorale={(delta) => {
            setCareer((prev) => ({
              ...prev,
              clubs: prev.clubs.map((c) =>
                c.id === prev.myClubId
                  ? {
                      ...c,
                      players: c.players.map((pl) => ({
                        ...pl,
                        morale: Math.max(20, Math.min(100, pl.morale + delta)),
                      })),
                    }
                  : c
              ),
            }));
          }}
          onMatchCompleted={handleMatchCompleted}
        />
      );
    }
  }

  type NavGroupItem = {
    id: AppScreen;
    keyId?: string;
    standingsView?: 'TABLE' | 'FIXTURES';
    labelTr: string;
    labelEn: string;
    icon: React.ReactNode;
    requiresClub?: boolean;
    badge?: number;
  };

  const navGroups: Array<{ titleTr: string; titleEn: string; items: NavGroupItem[] }> = [
    {
      titleTr: 'Genel',
      titleEn: 'General',
      items: [
        {
          id: 'DASHBOARD',
          labelTr: myClub ? 'Genel Bakış' : 'Kariyer Merkezi',
          labelEn: myClub ? 'Dashboard' : 'Hub',
          icon: <LayoutGrid className="w-4 h-4" />,
        },
        {
          id: 'INBOX',
          labelTr: 'Gelen Kutusu',
          labelEn: 'Inbox',
          icon: <Mail className="w-4 h-4" />,
          badge: unreadInboxCount > 0 ? unreadInboxCount : undefined,
        },
        {
          id: 'STANDINGS',
          keyId: 'STANDINGS_TABLE',
          standingsView: 'TABLE',
          labelTr: 'Puan Durumu',
          labelEn: 'Standings',
          icon: <Trophy className="w-4 h-4" />,
        },
        {
          id: 'STANDINGS',
          keyId: 'STANDINGS_FIXTURES',
          standingsView: 'FIXTURES',
          labelTr: 'Fikstür',
          labelEn: 'Fixtures',
          icon: <Calendar className="w-4 h-4" />,
        },
        {
          id: 'JOB_MARKET',
          labelTr: 'İş Piyasası',
          labelEn: 'Job Market',
          icon: <Briefcase className="w-4 h-4" />,
        },
      ],
    },
    {
      titleTr: 'Takım & Saha',
      titleEn: 'Squad & Pitch',
      items: [
        { id: 'SQUAD', labelTr: 'Kadro', labelEn: 'Squad', icon: <Users className="w-4 h-4" />, requiresClub: true },
        { id: 'TACTICS', labelTr: '3D/2D Taktik', labelEn: '3D/2D Tactics', icon: <Compass className="w-4 h-4" />, requiresClub: true },
        { id: 'TRAINING', labelTr: 'Antrenman', labelEn: 'Training', icon: <Dumbbell className="w-4 h-4" />, requiresClub: true },
        { id: 'DEVELOPMENT', labelTr: 'Gelişim Merkezi', labelEn: 'Development', icon: <GraduationCap className="w-4 h-4" />, requiresClub: true },
        { id: 'MEDICAL', labelTr: 'Sağlık Merkezi', labelEn: 'Medical', icon: <HeartPulse className="w-4 h-4" />, requiresClub: true },
        { id: 'TEAM_REPORT', labelTr: 'Takım Raporu', labelEn: 'Team Report', icon: <Activity className="w-4 h-4" />, requiresClub: true },
      ],
    },
    {
      titleTr: 'Transfer & Ekip',
      titleEn: 'Recruitment',
      items: [
        { id: 'TRANSFERS', labelTr: 'Transfer', labelEn: 'Transfers', icon: <ArrowLeftRight className="w-4 h-4" />, requiresClub: true },
        { id: 'SCOUTING', labelTr: 'Oyuncu Arama & Gözlemci', labelEn: 'Scouting', icon: <Binoculars className="w-4 h-4" /> },
        {
          id: 'SHORTLIST',
          labelTr: 'Takip Listesi',
          labelEn: 'Shortlist',
          icon: <Star className="w-4 h-4" />,
          badge: career.shortlistIds.length > 0 ? career.shortlistIds.length : undefined,
        },
        { id: 'STAFF', labelTr: 'Kulüp Çalışanları', labelEn: 'Staff', icon: <UserCheck className="w-4 h-4" />, requiresClub: true },
        { id: 'FINANCE', labelTr: 'Finans', labelEn: 'Finance', icon: <Wallet className="w-4 h-4" />, requiresClub: true },
      ],
    },
    {
      titleTr: 'Arşiv & Sistem',
      titleEn: 'Career & System',
      items: [
        { id: 'ALBUM_ACHIEVEMENTS', labelTr: 'Albüm & Başarımlar', labelEn: 'Album & Trophies', icon: <Award className="w-4 h-4" /> },
        { id: 'SAVE_SLOTS', labelTr: 'Kayıt Yuvaları', labelEn: 'Save Slots', icon: <HardDrive className="w-4 h-4" /> },
        { id: 'GUIDE', labelTr: 'Kılavuz', labelEn: 'Guide', icon: <BookOpen className="w-4 h-4" /> },
        { id: 'LICENSE', labelTr: 'Lisans', labelEn: 'License', icon: <ShieldCheck className="w-4 h-4" /> },
        { id: 'SETTINGS', labelTr: 'Ayarlar', labelEn: 'Settings', icon: <Settings className="w-4 h-4" /> },
      ],
    },
  ];

  const managerFullName = sanitizeNameValue(
    `${career.manager.firstName ?? ''} ${career.manager.lastName ?? ''}`,
    'Menajer'
  );

  const effectiveStandingsLeague =
    inspectedStandingsLeague && career.activeLeagues.includes(inspectedStandingsLeague)
      ? inspectedStandingsLeague
      : career.leagueId;
  const inspectedStandingsData =
    effectiveStandingsLeague === career.leagueId
      ? { clubs: career.clubs, fixtures: career.fixtures }
      : career.worldLeagues[effectiveStandingsLeague] ?? {
          clubs: career.clubs,
          fixtures: career.fixtures,
        };
  const inspectedStandingsRows =
    effectiveStandingsLeague === career.leagueId
      ? standings
      : computeStandings(inspectedStandingsData.clubs, inspectedStandingsData.fixtures);

  const effectiveJobLeague =
    inspectedJobLeague && career.activeLeagues.includes(inspectedJobLeague)
      ? inspectedJobLeague
      : career.leagueId;
  const inspectedJobData =
    effectiveJobLeague === career.leagueId
      ? { clubs: career.clubs, fixtures: career.fixtures }
      : career.worldLeagues[effectiveJobLeague] ?? {
          clubs: career.clubs,
          fixtures: career.fixtures,
        };
  const inspectedJobStandings =
    effectiveJobLeague === career.leagueId
      ? standings
      : computeStandings(inspectedJobData.clubs, inspectedJobData.fixtures);

  return (
    <div
      className={`min-h-[100dvh] lg:h-[100dvh] lg:overflow-hidden bg-[#080d11] text-slate-100 flex flex-col lg:flex-row overflow-x-clip ${
        !legalConsent && !legalModalTab ? 'pb-12' : ''
      }`}
    >
      {/* Navigation Sidebar */}
      <aside className="w-full lg:w-56 xl:w-64 lg:h-full shrink-0 bg-[#111b21] border-b lg:border-b-0 lg:border-r border-white/10 flex flex-col justify-between lg:overflow-hidden">
        <div className="flex flex-col flex-1 min-h-0">
          <div className="p-3.5 border-b border-white/10 flex items-center justify-between gap-3 shrink-0">
            <button
              type="button"
              onClick={() => {
                setMenuContext(false);
                setScreen('MAIN_MENU');
              }}
              className="flex items-center gap-2.5 text-left cursor-pointer"
            >
              <ZephyrManagerShieldSvg size={32} showWordmark={false} />
              <div>
                <div className="font-display font-bold text-sm tracking-wider text-white">ZEPHYR 27</div>
                <div className="text-[11px] text-[#00e5ff]">
                  {career.licenseMode === 'FULL_LICENSE' ? 'Full Lisans' : 'No Data'} ·{' '}
                  {getLeagueMeta(career.leagueId).shortName}
                </div>
              </div>
            </button>
            <button
              type="button"
              onClick={() => {
                setMenuContext(false);
                setScreen('MAIN_MENU');
              }}
              aria-label="Ana Menü"
              className="p-2 rounded-lg bg-[#080d11] text-slate-300 hover:text-white cursor-pointer"
            >
              <Home className="w-4 h-4" />
            </button>
          </div>

          <nav className="px-2 py-1.5 flex-1 min-h-0 flex lg:flex-col gap-0.5 overflow-x-auto lg:overflow-y-auto overscroll-contain">
            {navGroups.map((grp) => (
              <div key={grp.titleTr} className="flex lg:flex-col gap-0.5 lg:mb-1 shrink-0">
                <div className="hidden lg:block px-2.5 pt-1 pb-0.5 text-[10px] font-bold uppercase tracking-wider text-slate-500">
                  {tr ? grp.titleTr : grp.titleEn}
                </div>
                {grp.items.map((item) => {
                  const active =
                    item.standingsView !== undefined
                      ? screen === 'STANDINGS' && standingsInitialView === item.standingsView
                      : screen === item.id;
                  const disabled = Boolean(item.requiresClub && !myClub);
                  return (
                    <button
                      key={item.keyId ?? item.id}
                      type="button"
                      disabled={disabled}
                      onClick={() => {
                        soundEngine.playClick();
                        setMenuContext(false);
                        if (item.id === 'SAVE_SLOTS') setSaveSlots(listSaveSlots());
                        if (item.standingsView !== undefined) {
                          setStandingsInitialView(item.standingsView);
                        }
                        setScreen(item.id);
                      }}
                      className={`flex items-center justify-between gap-2 px-2.5 py-1 rounded-lg text-xs font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer disabled:opacity-35 disabled:cursor-not-allowed ${
                        active
                          ? 'bg-[#b7ff4a] text-[#080d11] font-bold'
                          : 'text-slate-300 hover:bg-white/5 hover:text-white'
                      }`}
                    >
                      <span className="flex items-center gap-2.5">
                        {item.icon}
                        <span>{tr ? item.labelTr : item.labelEn}</span>
                      </span>
                      {item.badge !== undefined && (
                        <span
                          className={`px-1.5 py-0.5 rounded font-mono-num text-[10px] font-bold ${
                            active ? 'bg-[#080d11] text-[#b7ff4a]' : 'bg-[#b7ff4a] text-[#080d11]'
                          }`}
                        >
                          {item.badge}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            ))}
          </nav>
        </div>

        <div className="hidden lg:block shrink-0 p-2.5 border-t border-white/10 text-xs space-y-1.5">
          {myClub ? (
            <div className="flex items-center gap-2">
              <ClubCrest club={myClub} licenseMode={career.licenseMode} size={28} />
              <div className="min-w-0">
                <div className="font-semibold text-white truncate text-[11px]">
                  {getClubDisplayName(myClub, career.licenseMode)}
                </div>
                <div className="font-mono-num text-[#b7ff4a] text-[11px]">{formatMoney(myClub.transferBudget)}</div>
              </div>
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <ManagerPortraitSvg
                appearance={career.manager.appearance}
                age={career.manager.age}
                photoUrl={career.manager.customPhotoDataUrl}
                size={28}
              />
              <div className="min-w-0">
                <div className="font-semibold text-white truncate text-[11px]">{managerFullName}</div>
                <div className="text-[10px] text-[#00e5ff]">
                  {career.unemployed ? (tr ? 'Kulüpsüz' : 'Unemployed') : tr ? 'Kulüp Seçilmedi' : 'No Club'}
                </div>
              </div>
            </div>
          )}

          <div className="grid grid-cols-2 gap-1.5">
            <button
              type="button"
              onClick={handleQuickSave}
              className="py-1 px-2 rounded bg-[#b7ff4a]/15 border border-[#b7ff4a]/40 text-[#b7ff4a] hover:bg-[#b7ff4a] hover:text-[#080d11] text-[11px] font-bold flex items-center justify-center gap-1 cursor-pointer transition-colors"
            >
              <Save className="w-3 h-3" />
              <span>{tr ? 'Oyunu Kaydet' : 'Save'}</span>
            </button>
            <button
              type="button"
              onClick={() => setShowExitModal(true)}
              className="py-1 px-2 rounded bg-red-500/10 border border-red-500/35 text-red-300 hover:bg-red-500 hover:text-white text-[11px] font-bold flex items-center justify-center gap-1 cursor-pointer transition-colors"
            >
              <LogOut className="w-3 h-3" />
              <span>{tr ? 'Oyundan Çık' : 'Exit'}</span>
            </button>
          </div>
          <div className="grid grid-cols-2 gap-1.5">
            <button
              type="button"
              onClick={() => setScreen('CLUB_SELECT')}
              className="py-1 rounded bg-[#080d11] border border-white/10 text-slate-300 hover:text-white text-[11px] cursor-pointer"
            >
              {tr ? 'Kulüp Değiştir' : 'Clubs'}
            </button>
            <button
              type="button"
              onClick={() => {
                setManagerEditFromCareer(true);
                setScreen('MANAGER_SETUP');
              }}
              className="py-1 rounded bg-[#080d11] border border-white/10 text-slate-300 hover:text-white text-[11px] cursor-pointer"
            >
              {tr ? 'Menajer' : 'Manager'}
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content Workspace */}
      <div
        ref={mainScrollRef}
        className="flex-1 flex flex-col min-w-0 overflow-x-clip lg:h-full lg:overflow-y-auto overscroll-y-contain"
      >
        <header className="w-full max-w-full px-3 sm:px-4 xl:px-5 py-2.5 border-b border-white/10 bg-[#080d11] flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0 shrink">
            {myClub ? (
              <>
                <ClubCrest club={myClub} licenseMode={career.licenseMode} size={26} />
                <span
                  data-testid="topbar-club-name"
                  className="font-display font-bold text-sm text-white whitespace-nowrap shrink-0"
                >
                  {getClubDisplayName(myClub, career.licenseMode)}
                </span>
              </>
            ) : (
              <>
                <ManagerPortraitSvg
                  appearance={career.manager.appearance}
                  age={career.manager.age}
                  photoUrl={career.manager.customPhotoDataUrl}
                  size={26}
                />
                <span className="font-display font-bold text-sm text-white whitespace-nowrap shrink-0">
                  {managerFullName} ({career.unemployed ? (tr ? 'Kulüpsüz' : 'Free Agent') : tr ? 'Hazır' : 'Ready'})
                </span>
              </>
            )}
            <span className="text-slate-600 hidden sm:inline">·</span>
            <span className="text-[11px] text-emerald-300 font-mono-num shrink-0 font-semibold whitespace-nowrap hidden sm:inline">
              {formatSeasonLabel(career.seasonNumber ?? 1)} ({career.seasonNumber ?? 1}/{MAX_CAREER_SEASONS})
            </span>
            <span className="text-slate-600 hidden md:inline">·</span>
            <span className="text-[11px] text-slate-300 font-mono-num shrink-0 whitespace-nowrap hidden md:inline">
              {tr
                ? `Hafta ${Math.min(totalWeeks, career.currentWeek)}/${totalWeeks}`
                : `Week ${Math.min(totalWeeks, career.currentWeek)}/${totalWeeks}`}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-1.5 text-[11px] min-w-0">
            <button
              type="button"
              onClick={() => {
                setLastHolidayReport(null);
                setHolidayModalOpen(true);
              }}
              className="flex items-center gap-1 rounded-lg border border-emerald-400/40 bg-emerald-500/15 px-2 py-1.5 font-bold text-emerald-300 hover:bg-emerald-500 hover:text-slate-950 transition-colors cursor-pointer whitespace-nowrap"
            >
              <Palmtree className="w-3.5 h-3.5" />
              <span>{tr ? 'Tatile Git' : 'Holiday'}</span>
            </button>
            <button
              type="button"
              onClick={handleOpenTurkishPress}
              className="flex items-center gap-1 rounded-lg border border-cyan-400/40 bg-cyan-500/15 px-2 py-1.5 font-bold text-cyan-300 hover:bg-cyan-500 hover:text-slate-950 transition-colors cursor-pointer whitespace-nowrap"
            >
              <Mic className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">{tr ? 'Basın' : 'Press'}</span>
            </button>
            <button
              type="button"
              onClick={() => setTutorialOpen(true)}
              className="flex items-center gap-1 rounded-lg border border-[#b7ff4a]/40 bg-[#b7ff4a]/10 px-2 py-1.5 font-bold text-[#b7ff4a] hover:bg-[#b7ff4a] hover:text-slate-950 transition-colors cursor-pointer whitespace-nowrap"
            >
              <BookOpen className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">{tr ? 'Öğretici' : 'Guide'}</span>
            </button>
            {myClub && (() => {
              const myRankPos = Math.max(1, standings.findIndex((r) => r.clubId === myClub.id) + 1);
              const oppClubHeader = nextFixture
                ? career.clubs.find(
                    (c) =>
                      c.id === (nextFixture.homeClubId === myClub.id ? nextFixture.awayClubId : nextFixture.homeClubId)
                  ) ?? null
                : null;
              return (
                <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
                  <button
                    type="button"
                    onClick={() => {
                      setStandingsInitialView('TABLE');
                      setScreen('STANDINGS');
                    }}
                    className="px-2 py-1.5 rounded-lg bg-[#111b21] border border-white/10 hover:border-[#00e5ff] text-slate-300 font-mono-num cursor-pointer whitespace-nowrap"
                  >
                    {tr ? 'Sıra:' : 'Pos:'}{' '}
                    <strong className="text-[#00e5ff]">#{myRankPos}</strong>
                  </button>
                  <button
                    type="button"
                    onClick={() => setScreen('FINANCE')}
                    className="px-2 py-1.5 rounded-lg bg-[#111b21] border border-white/10 hover:border-[#b7ff4a] text-slate-300 font-mono-num cursor-pointer whitespace-nowrap"
                  >
                    {tr ? 'Bütçe:' : 'Budget:'}{' '}
                    <strong className="text-[#b7ff4a]">{formatMoney(myClub.transferBudget)}</strong>
                  </button>
                  {oppClubHeader && (
                    <button
                      type="button"
                      onClick={() => setScreen('MATCHDAY')}
                      className="hidden sm:inline-flex items-center gap-1 px-2 py-1.5 rounded-lg bg-[#111b21] border border-white/10 hover:border-[#b7ff4a] text-slate-200 cursor-pointer whitespace-nowrap"
                    >
                      <span className="text-slate-400">{tr ? 'Maç:' : 'Next:'}</span>
                      <span className="font-semibold truncate max-w-[100px] xl:max-w-[130px]">
                        {getClubDisplayName(oppClubHeader, career.licenseMode)}
                      </span>
                    </button>
                  )}
                </div>
              );
            })()}
            <button
              type="button"
              onClick={() => setFeedbackModalOpen(true)}
              aria-label={tr ? 'Hata Bildir / Öneri Yaz' : 'Report Bug / Send Feedback'}
              title={tr ? 'Hata Bildir / Öneri Yaz' : 'Report Bug / Send Feedback'}
              className="p-2 rounded-lg bg-[#111b21] border border-white/10 text-slate-300 hover:border-[#00e5ff] hover:text-[#00e5ff] cursor-pointer"
            >
              <MessageSquareWarning className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={handleQuickSave}
              className="lg:hidden px-2.5 py-1.5 rounded-lg bg-[#111b21] border border-[#b7ff4a]/40 text-[#b7ff4a] font-bold flex items-center gap-1 cursor-pointer"
            >
              <Save className="w-3.5 h-3.5" />
              <span>{tr ? 'Kaydet' : 'Save'}</span>
            </button>
            <button
              type="button"
              onClick={() => setShowExitModal(true)}
              className="lg:hidden px-2.5 py-1.5 rounded-lg bg-[#111b21] border border-red-500/40 text-red-300 font-bold flex items-center gap-1 cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>{tr ? 'Çıkış' : 'Exit'}</span>
            </button>
            <button
              type="button"
              onClick={() =>
                setCareer((p) => ({ ...p, settings: { ...p.settings, muted: !p.settings.muted } }))
              }
              aria-label={career.settings.muted ? 'Sesi Aç' : 'Sesi Kapat'}
              className="p-2 rounded-lg bg-[#111b21] border border-white/10 text-slate-300 hover:text-white cursor-pointer"
            >
              {career.settings.muted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
            </button>
          </div>
        </header>

        {toastMsg && (
          <div
            data-testid="app-toast"
            role="status"
            aria-live="polite"
            className="fixed top-4 right-4 sm:top-16 sm:right-6 z-[95] max-w-md px-4 py-3 rounded-xl bg-[#0a1128]/95 backdrop-blur-md border border-[#b7ff4a]/70 shadow-[0_10px_30px_rgba(0,0,0,0.65)] text-xs text-[#b7ff4a] font-medium flex items-center justify-between gap-3"
          >
            <span>{toastMsg}</span>
            <button
              type="button"
              onClick={clearToast}
              className="text-slate-300 hover:text-white cursor-pointer text-[11px] shrink-0"
            >
              {tr ? 'Kapat' : 'Dismiss'}
            </button>
          </div>
        )}

        <main className="flex-1 p-4 sm:p-6 max-w-7xl w-full mx-auto min-w-0">
          {screen === 'DASHBOARD' && (
            <DashboardScreen
              club={myClub}
              clubs={career.clubs}
              leagueId={career.leagueId}
              manager={career.manager}
              tactics={career.myTactics}
              nextFixture={nextFixture}
              standings={standings}
              news={career.news}
              unreadInboxCount={unreadInboxCount}
              latestInbox={career.inbox[0]}
              currentWeek={career.currentWeek}
              seasonNumber={career.seasonNumber ?? 1}
              totalWeeks={totalWeeks}
              hasUnplayedFixtures={hasUnplayedFixtures}
              pressAnsweredThisWeek={career.pressAnsweredWeek === career.currentWeek}
              interviewCooldowns={career.interviewCooldowns}
              licenseMode={career.licenseMode}
              language={career.settings.language}
              onGoTactics={() => setScreen('TACTICS')}
              onPlayMatch={() => setScreen('MATCHDAY')}
              onGoSquad={() => setScreen('SQUAD')}
              onGoTransfers={() => setScreen('TRANSFERS')}
              onGoFinance={() => setScreen('FINANCE')}
              onGoInbox={() => setScreen('INBOX')}
              onNavigateScreen={(target) => {
                if (target === 'SAVE_SLOTS') setSaveSlots(listSaveSlots());
                setScreen(target);
              }}
              onAcceptJob={handleSelectClub}
              onInterviewRejected={handleRecordInterviewRejection}
              onResignClub={handleResignCurrentClub}
              onAdvanceUnemployedWeek={handleAdvanceUnemployedWeek}
              onAnswerPress={handleAnswerPress}
              onFinishSeason={handleManualSeasonRollover}
              socialFeed={career.socialFeed ?? []}
              preMatchScenario={preMatchScenario}
              onResolvePreMatchScenario={handleResolvePreMatchScenario}
              onOpenShareSeasonCard={
                myClub
                  ? () => {
                      const rIdx = Math.max(0, standings.findIndex((r) => r.clubId === myClub.id));
                      const row = standings[rIdx];
                      setShareCardData({
                        kind: rIdx === 0 ? 'CHAMPIONSHIP' : 'HISTORIC_WIN',
                        badgeLabel: rIdx === 0 ? 'SEZON ŞAMPİYONU' : `SEZON #${rIdx + 1}. SIRA`,
                        headline: `${getLeagueMeta(career.leagueId).shortName} Sezon Özeti`,
                        subheadline: `${row?.points ?? 0} Puan · ${row?.won ?? 0}G ${row?.drawn ?? 0}B ${row?.lost ?? 0}M`,
                        clubName: getClubDisplayName(myClub, career.licenseMode),
                        primaryColor: myClub.primaryColor,
                        secondaryColor: myClub.secondaryColor,
                        scoreOrStat: `#${rIdx + 1} · ${row?.points ?? 0} P`,
                        detailLine: `${getClubDisplayName(myClub, career.licenseMode)} · Hafta ${Math.min(totalWeeks, career.currentWeek)}/${totalWeeks}`,
                        managerName: managerFullName,
                        seasonLabel: formatSeasonLabel(career.seasonNumber ?? 1),
                        licenseMode: career.licenseMode,
                        homeClub: myClub,
                      });
                    }
                  : undefined
              }
            />
          )}

          {screen === 'INBOX' && (
            <InboxScreen
              messages={career.inbox}
              language={career.settings.language}
              onMarkRead={(id) =>
                setCareer((prev) => ({
                  ...prev,
                  inbox: prev.inbox.map((m) => (m.id === id ? { ...m, read: true } : m)),
                }))
              }
              onMarkAllRead={() =>
                setCareer((prev) => ({
                  ...prev,
                  inbox: prev.inbox.map((m) => ({ ...m, read: true })),
                }))
              }
              onToggleStar={(id) =>
                setCareer((prev) => ({
                  ...prev,
                  inbox: prev.inbox.map((m) => (m.id === id ? { ...m, starred: !m.starred } : m)),
                }))
              }
              onDeleteMessage={(id) =>
                setCareer((prev) => ({
                  ...prev,
                  inbox: prev.inbox.filter((m) => m.id !== id),
                }))
              }
              onResolveDecision={handleResolveInboxDecision}
              onNavigate={(target) => {
                if (
                  !myClub &&
                  (target === 'TACTICS' ||
                    target === 'TRANSFERS' ||
                    target === 'FINANCE' ||
                    target === 'SQUAD' ||
                    target === 'TRAINING' ||
                    target === 'MEDICAL')
                ) {
                  setScreen('JOB_MARKET');
                  return;
                }
                setScreen(target);
              }}
            />
          )}

          {screen === 'SQUAD' && myClub && (
            <SquadScreen
              club={myClub}
              licenseMode={career.licenseMode}
              language={career.settings.language}
              currentWeek={career.currentWeek}
              recoveryUsedThisWeek={career.recoveryUsedWeek === career.currentWeek}
              onUpdateTraining={handleUpdatePlayerFocus}
              onUpdatePlayerMarketStatus={handleUpdatePlayerMarketStatus}
              onTeamRecoverySession={() => {
                setCareer((prev) => ({
                  ...prev,
                  recoveryUsedWeek: prev.currentWeek,
                  clubs: prev.clubs.map((c) =>
                    c.id === prev.myClubId
                      ? {
                          ...c,
                          players: c.players.map((p) => ({
                            ...p,
                            condition: Math.min(100, p.condition + 6),
                            morale: Math.min(100, p.morale + 4),
                          })),
                        }
                      : c
                  ),
                }));
              }}
            />
          )}

          {screen === 'TACTICS' && myClub && (
            <TacticsScreen
              club={myClub}
              tactics={career.myTactics}
              licenseMode={career.licenseMode}
              language={career.settings.language}
              defaultViewMode={career.settings.tacticsViewMode}
              lowPerf={Boolean(career.settings.performanceMode)}
              hasNextMatch={Boolean(nextFixture)}
              onChangeTactics={(next) => setCareer((p) => ({ ...p, myTactics: next }))}
              onAutoPickCurrentFormation={() => {
                soundEngine.playSuccess();
                const best = pickBestLineupForCurrentFormation(myClub, career.myTactics);
                setCareer((p) => ({
                  ...p,
                  myTactics: {
                    ...p.myTactics,
                    formation: best.formation,
                    slots: best.slots,
                    benchPlayerIds: best.benchPlayerIds,
                  },
                }));
                showToast(
                  tr
                    ? `Mevcut dizilişte (${best.formation}) en iyi 11 yerleştirildi (Güç: ${best.overall})`
                    : `Best XI placed for ${best.formation} (Overall: ${best.overall})`
                );
              }}
              onAutoPick={() => {
                soundEngine.playSuccess();
                const best = pickBestLineupAndFormation(myClub, career.myTactics);
                setCareer((p) => ({
                  ...p,
                  myTactics: {
                    ...p.myTactics,
                    formation: best.formation,
                    slots: best.slots,
                    benchPlayerIds: best.benchPlayerIds,
                  },
                }));
                showToast(
                  tr
                    ? `En İyi Taktik & 11 uygulandı: ${best.formation} (Takım Gücü: ${best.overall})`
                    : `Best Tactics & XI applied: ${best.formation} (Overall: ${best.overall})`
                );
              }}
              onLaunchMatch={() => setScreen('MATCHDAY')}
            />
          )}

          {screen === 'TRAINING' && myClub && (
            <TrainingScreen
              club={myClub}
              plan={career.trainingPlan}
              staff={career.staff}
              currentWeek={career.currentWeek}
              licenseMode={career.licenseMode}
              language={career.settings.language}
              onUpdatePlan={(nextPlan) => setCareer((p) => ({ ...p, trainingPlan: nextPlan }))}
              onUpdatePlayerFocus={handleUpdatePlayerFocus}
              onUpdateIndividualTraining={handleUpdateIndividualTraining}
              onApplyWeeklyTraining={handleApplyWeeklyTraining}
            />
          )}

          {screen === 'DEVELOPMENT' && myClub && (
            <DevelopmentCenterScreen
              club={myClub}
              youthDirectorRating={youthDirRating}
              mentoringPairs={career.mentoringPairs}
              licenseMode={career.licenseMode}
              language={career.settings.language}
              onAddMentoringPair={(mentorId, menteeId) => {
                setCareer((prev) => ({
                  ...prev,
                  mentoringPairs: [
                    ...prev.mentoringPairs.filter((m) => m.menteeId !== menteeId),
                    { mentorId, menteeId },
                  ],
                }));
              }}
              onRemoveMentoringPair={(menteeId) => {
                setCareer((prev) => ({
                  ...prev,
                  mentoringPairs: prev.mentoringPairs.filter((m) => m.menteeId !== menteeId),
                }));
              }}
            />
          )}

          {screen === 'MEDICAL' && myClub && (
            <MedicalCenterScreen
              club={myClub}
              physioRating={physioRating}
              licenseMode={career.licenseMode}
              language={career.settings.language}
              onMedicalIntervention={handleMedicalIntervention}
            />
          )}

          {screen === 'TEAM_REPORT' && myClub && (
            <TeamReportScreen
              club={myClub}
              clubs={career.clubs}
              matchesPlayed={Math.max(
                career.manager.matchesManaged,
                career.fixtures.filter(
                  (f) => f.played && (f.homeClubId === myClub.id || f.awayClubId === myClub.id)
                ).length
              )}
              licenseMode={career.licenseMode}
              language={career.settings.language}
              onGoTransfers={() => setScreen('TRANSFERS')}
            />
          )}

          {screen === 'STAFF' && myClub && (
            <StaffScreen
              club={myClub}
              staff={career.staff}
              staffMarket={career.staffMarket}
              licenseMode={career.licenseMode}
              language={career.settings.language}
              onHireStaff={handleHireStaff}
            />
          )}

          {screen === 'SCOUTING' && (
            <ScoutingScreen
              clubs={career.clubs}
              myClubId={career.myClubId}
              activeLeagueId={career.leagueId}
              marketPool={career.marketPool}
              scoutReports={career.scoutReports}
              shortlistIds={career.shortlistIds}
              chiefScoutRating={chiefScoutRating}
              licenseMode={career.licenseMode}
              language={career.settings.language}
              onToggleShortlist={handleToggleShortlist}
              onScoutPlayer={handleScoutPlayer}
              onGoTransfersWithQuery={(rep) => {
                if (!myClub) {
                  showToast(
                    career.settings.language === 'tr'
                      ? 'Transfer yapmak için önce bir kulüp seçmelisiniz.'
                      : 'Select a club before entering Transfers.'
                  );
                  setScreen('JOB_MARKET');
                  return;
                }
                const pool = generateAllLeagueScoutPool(career.clubs, career.leagueId);
                const match = pool.find((entry) => entry.player.id === rep.playerId);
                const targetDisplayName = match
                  ? getPlayerDisplayName(match.player, career.licenseMode)
                  : rep.playerName;
                if (match && !myClub.players.some((p) => p.id === match.player.id)) {
                  setCareer((prev) => {
                    if (prev.marketPool.some((m) => m.player.id === match.player.id)) return prev;
                    const localClub = prev.clubs.find((c) => c.id === match.clubId);
                    const sellerDisplayName = localClub
                      ? getClubDisplayName(localClub, prev.licenseMode)
                      : rep.clubName;
                    const injected: MarketListing = {
                      clubId: match.clubId,
                      clubName: sellerDisplayName,
                      listingType: 'TRANSFER',
                      player: match.player,
                    };
                    return {
                      ...prev,
                      marketPool: [injected, ...prev.marketPool],
                    };
                  });
                }
                setPendingTransferSearch({ query: targetDisplayName, key: Date.now() });
                setScreen('TRANSFERS');
              }}
            />
          )}

          {screen === 'SHORTLIST' && (
            <ShortlistScreen
              clubs={career.clubs}
              activeLeagueId={career.leagueId}
              marketPool={career.marketPool}
              shortlistIds={career.shortlistIds}
              scoutReports={career.scoutReports}
              licenseMode={career.licenseMode}
              language={career.settings.language}
              onToggleShortlist={handleToggleShortlist}
              onScoutPlayer={handleScoutPlayer}
              onGoScouting={() => setScreen('SCOUTING')}
              onGoTransfers={() => setScreen(myClub ? 'TRANSFERS' : 'JOB_MARKET')}
            />
          )}

          {screen === 'JOB_MARKET' && (
            <JobMarketScreen
              clubs={inspectedJobData.clubs}
              myClub={myClub}
              myClubId={career.myClubId}
              leagueId={effectiveJobLeague}
              activeLeagues={career.activeLeagues}
              onSwitchLeague={(lid) => setInspectedJobLeague(lid)}
              standings={inspectedJobStandings}
              manager={career.manager}
              currentWeek={career.currentWeek}
              seasonNumber={career.seasonNumber ?? 1}
              interviewCooldowns={career.interviewCooldowns}
              licenseMode={career.licenseMode}
              language={career.settings.language}
              onApplyForClub={(cid, targetLid) => handleSelectClub(cid, targetLid)}
              onInterviewRejected={handleRecordInterviewRejection}
              onResignCurrentClub={handleResignCurrentClub}
            />
          )}

          {screen === 'MATCH_RESULT' && lastMatchSummary && myClub && (
            <MatchResultScreen
              fixture={lastMatchSummary.fixture}
              homeClub={career.clubs.find((c) => c.id === lastMatchSummary.fixture.homeClubId)!}
              awayClub={career.clubs.find((c) => c.id === lastMatchSummary.fixture.awayClubId)!}
              myClubId={myClub.id}
              manager={career.manager}
              gateRevenue={lastMatchSummary.gateRevenue}
              newInjuries={lastMatchSummary.newInjuries}
              analysis={lastMatchSummary.analysis ?? null}
              licenseMode={career.licenseMode}
              language={career.settings.language}
              onApplyPostMatchTalk={(res) => {
                setCareer((prev) => ({
                  ...prev,
                  clubs: prev.clubs.map((c) =>
                    c.id === prev.myClubId
                      ? {
                          ...c,
                          players: c.players.map((pl) => ({
                            ...pl,
                            morale: Math.max(20, Math.min(100, pl.morale + res.moraleDelta)),
                          })),
                        }
                      : c
                  ),
                }));
              }}
              onContinue={() => setScreen('STANDINGS')}
              onOpenShareCard={() => {
                const f = lastMatchSummary.fixture;
                const hc = career.clubs.find((c) => c.id === f.homeClubId);
                const ac = career.clubs.find((c) => c.id === f.awayClubId);
                const hName = hc ? getClubDisplayName(hc, career.licenseMode) : 'Ev Sahibi';
                const aName = ac ? getClubDisplayName(ac, career.licenseMode) : 'Deplasman';
                const derby = isDerbyFixture(f.homeClubId, f.awayClubId);
                const myG = f.homeClubId === myClub.id ? f.homeGoals : f.awayGoals;
                const opG = f.homeClubId === myClub.id ? f.awayGoals : f.homeGoals;
                const isHistoric = myG - opG >= 3;
                setShareCardData({
                  kind: isHistoric ? 'HISTORIC_WIN' : 'MATCH_WIN',
                  badgeLabel: derby ? derby.toUpperCase() : isHistoric ? 'TARİHİ GALİBİYET' : `HAFTA ${f.week}`,
                  headline: `${hName} vs ${aName}`,
                  subheadline: `xG ${f.homeXg.toFixed(2)} - ${f.awayXg.toFixed(2)} · Topa Sahip Olma %${f.homePossession}`,
                  clubName: getClubDisplayName(myClub, career.licenseMode),
                  primaryColor: myClub.primaryColor,
                  secondaryColor: myClub.secondaryColor,
                  scoreOrStat: `${f.homeGoals} - ${f.awayGoals}`,
                  detailLine: `Maç Geliri: ${formatMoney(lastMatchSummary.gateRevenue)}`,
                  managerName: managerFullName,
                  seasonLabel: formatSeasonLabel(career.seasonNumber ?? 1),
                  licenseMode: career.licenseMode,
                  homeClub: hc,
                  awayClub: ac,
                  homeScore: f.homeGoals,
                  awayScore: f.awayGoals,
                  xgText: `xG ${f.homeXg.toFixed(2)} - ${f.awayXg.toFixed(2)}`,
                  possessionText: `Topa Sahip Olma %${f.homePossession}`,
                  gateRevenueText: `Maç Geliri: ${formatMoney(lastMatchSummary.gateRevenue)}`,
                });
              }}
            />
          )}

          {screen === 'STANDINGS' && (
            <StandingsScreen
              clubs={inspectedStandingsData.clubs}
              leagueId={effectiveStandingsLeague}
              activeLeagues={career.activeLeagues}
              onSelectInspectedLeague={(lid) => setInspectedStandingsLeague(lid)}
              fixtures={inspectedStandingsData.fixtures}
              currentWeek={career.currentWeek}
              standings={inspectedStandingsRows}
              myClubId={career.myClubId}
              licenseMode={career.licenseMode}
              language={career.settings.language}
              initialView={standingsInitialView}
            />
          )}

          {screen === 'TRANSFERS' && myClub && (
            <TransfersScreen
              myClub={myClub}
              clubs={career.clubs}
              leagueId={career.leagueId}
              marketPool={career.marketPool}
              shortlistIds={career.shortlistIds}
              managerPersonality={career.manager.personality}
              licenseMode={career.licenseMode}
              language={career.settings.language}
              currentWeek={career.currentWeek}
              initialTransferQuery={pendingTransferSearch}
              onUpdatePlayerMarketStatus={handleUpdatePlayerMarketStatus}
              onToggleShortlist={handleToggleShortlist}
              onScoutPlayer={handleScoutPlayer}
              onCompleteSigning={(listing, fee, weeklyWage) => {
                let unlockedAch: string | null = null;
                setCareer((prev) => {
                  const newPlayer: Player = {
                    ...listing.player,
                    weeklyWage,
                    condition: 94,
                    isOnLoan: listing.listingType === 'LOAN',
                    loanFromClubId: listing.listingType === 'LOAN' ? listing.clubId : null,
                  };
                  const pName = getPlayerDisplayName(listing.player, prev.licenseMode);
                  const categoryLabel =
                    listing.listingType === 'FREE_AGENT'
                      ? 'Serbest İmza'
                      : listing.listingType === 'LOAN'
                      ? 'Kiralama Bedeli'
                      : 'Bonservis';
                  const nextStats: CareerStats = {
                    ...prev.stats,
                    transfersSigned: prev.stats.transfersSigned + 1,
                    freeOrLoansSigned:
                      prev.stats.freeOrLoansSigned +
                      (listing.listingType === 'FREE_AGENT' || listing.listingType === 'LOAN' ? 1 : 0),
                  };
                  const ach = runAchievementCheck(prev, { stats: nextStats });
                  if (ach.newlyUnlocked.length > 0) unlockedAch = ach.newlyUnlocked[0].title;

                  return {
                    ...prev,
                    stats: nextStats,
                    achievements: ach.achievements,
                    clubs: prev.clubs.map((c) =>
                      c.id === prev.myClubId
                        ? {
                            ...c,
                            transferBudget: Math.max(0, c.transferBudget - fee),
                            cashBalance: c.cashBalance - fee,
                            players: [newPlayer, ...c.players],
                          }
                        : c
                    ),
                    marketPool: prev.marketPool.filter((m) => m.player.id !== listing.player.id),
                    financeRecords: [
                      {
                        id: `fin_tr_${Date.now()}`,
                        week: prev.currentWeek,
                        category: listing.listingType === 'LOAN' ? 'LOAN' : 'TRANSFER_IN',
                        description: `${pName} (${categoryLabel})`,
                        amount: -fee,
                      },
                      ...prev.financeRecords,
                    ],
                    inbox: [
                      {
                        id: `inbox_tr_${Date.now()}`,
                        week: prev.currentWeek,
                        sender: 'Futbol Direktörü',
                        senderRole: 'Transfer Masası',
                        subject: `İmza Tamamlandı: ${pName} (${categoryLabel})`,
                        body: `${pName} ile haftalık ${formatMoney(weeklyWage)} maaş ve ${formatMoney(fee)} bedel üzerinden sözleşme imzalandı. Oyuncuyu Taktik ekranından İlk 11 veya Yedek Kulübesine ekleyebilirsiniz.`,
                        category: 'TRANSFER' as const,
                        read: false,
                        actionLabel: 'Taktik & Kadroyu Güncelle',
                        targetScreen: 'TACTICS' as const,
                      },
                      ...prev.inbox,
                    ].slice(0, 45),
                    news: [
                      {
                        id: `news_tr_${Date.now()}`,
                        week: prev.currentWeek,
                        title: `Transfer Resmiyet Kazandı: ${pName}`,
                        body: `${getClubDisplayName(myClub, prev.licenseMode)} yeni oyuncusunu ${formatMoney(fee)} bedelle kadrosuna kattı.`,
                        category: 'TRANSFER' as const,
                      },
                      ...prev.news,
                    ].slice(0, 20),
                  };
                });
                if (unlockedAch) showToast(`Başarım Açıldı: ${unlockedAch}!`);
              }}
              onSellSquadPlayer={(playerId, mode, fee) => {
                setCareer((prev) => {
                  const club = prev.clubs.find((c) => c.id === prev.myClubId);
                  const sold = club?.players.find((p) => p.id === playerId);
                  if (!club || !sold) return prev;
                  const nextPlayers = club.players.filter((p) => p.id !== playerId);
                  const updatedClub = {
                    ...club,
                    transferBudget: club.transferBudget + Math.round(fee * 0.75),
                    cashBalance: club.cashBalance + fee,
                    players: nextPlayers,
                  };
                  const pName = getPlayerDisplayName(sold, prev.licenseMode);
                  const nextSlots = buildTacticsForClub(updatedClub, prev.myTactics.formation);
                  const nextStarterIds = new Set(nextSlots.map((s) => s.playerId).filter(Boolean));
                  const remainingBench = prev.myTactics.benchPlayerIds.filter(
                    (id) => id !== playerId && !nextStarterIds.has(id)
                  );
                  return {
                    ...prev,
                    clubs: prev.clubs.map((c) => (c.id === prev.myClubId ? updatedClub : c)),
                    myTactics: {
                      ...prev.myTactics,
                      slots: nextSlots,
                      benchPlayerIds:
                        remainingBench.length > 0
                          ? remainingBench
                          : buildDefaultBenchForClub(updatedClub, nextSlots),
                    },
                    marketPool:
                      mode === 'SELL'
                        ? [{ player: sold, clubId: null, listingType: 'FREE_AGENT' }, ...prev.marketPool]
                        : prev.marketPool,
                    financeRecords: [
                      {
                        id: `fin_out_${Date.now()}`,
                        week: prev.currentWeek,
                        category: 'TRANSFER_OUT',
                        description: `${pName} (${mode === 'SELL' ? 'Satış' : 'Kiralık Gönderim'})`,
                        amount: fee,
                      },
                      ...prev.financeRecords,
                    ],
                  };
                });
              }}
            />
          )}

          {screen === 'FINANCE' && myClub && (
            <FinanceScreen
              club={myClub}
              leagueId={career.leagueId}
              records={career.financeRecords}
              language={career.settings.language}
              onReallocateBudget={handleReallocateBudget}
            />
          )}

          {screen === 'ALBUM_ACHIEVEMENTS' && (
            <AlbumAchievementsScreen
              memories={career.memories}
              achievements={career.achievements}
              seasonHistory={career.seasonHistory ?? []}
              language={career.settings.language}
              onShareSeasonCard={(entry) => {
                setShareCardData({
                  kind: entry.trophiesWon.length > 0 ? 'CHAMPIONSHIP' : 'HISTORIC_WIN',
                  badgeLabel: entry.trophiesWon.length > 0 ? 'ŞAMPİYONLUK KARTI' : `${entry.seasonLabel} ÖZETİ`,
                  headline: entry.trophiesWon[0] ?? `${entry.clubName} Sezon Raporu`,
                  subheadline: `Sıra #${entry.finalPosition} · ${entry.points} Puan (${entry.won}G ${entry.drawn}B ${entry.lost}M)`,
                  clubName: entry.clubName,
                  primaryColor: myClub?.primaryColor ?? '#b7ff4a',
                  secondaryColor: myClub?.secondaryColor ?? '#00e5ff',
                  scoreOrStat: `${entry.points} PUAN`,
                  detailLine: `Şampiyon: ${entry.championName} · Gol Kralı: ${entry.topScorerName}`,
                  managerName: managerFullName,
                  seasonLabel: entry.seasonLabel,
                  licenseMode: career.licenseMode,
                  homeClub: myClub ?? undefined,
                });
              }}
            />
          )}

          {screen === 'SAVE_SLOTS' && (
            <SaveSlotsScreen
              slots={saveSlots}
              canSaveActiveCareer={Boolean(myClub || career.unemployed || career.managerConfigured)}
              language={career.settings.language}
              onSaveToSlot={handleSaveToSlot}
              onLoadFromSlot={handleLoadFromSlot}
              onDeleteSlot={handleDeleteSlot}
              footer={<SaveBackupPanel language={career.settings.language} onImport={handleImportBackup} />}
            />
          )}

          {screen === 'GUIDE' && (
            <GuideScreen
              language={career.settings.language}
              onOpenLegal={(tab) => setLegalModalTab(tab)}
              totalPlayerCount={guidePlayerCount}
            />
          )}

          {screen === 'LICENSE' && (
            <LicenseScreen
              activeClub={myClub}
              sampleClubs={licenseSampleClubs}
              licenseMode={career.licenseMode}
              language={career.settings.language}
              onActivateLicense={(mode) =>
                setCareer((p) => {
                  const ach = runAchievementCheck(p, { licenseFull: mode === 'FULL_LICENSE' });
                  return { ...p, licenseMode: mode, achievements: ach.achievements };
                })
              }
            />
          )}

          {screen === 'SETTINGS' && (
            <SettingsScreen
              settings={career.settings}
              onUpdateSettings={(next) => setCareer((p) => ({ ...p, settings: next }))}
              legalConsent={legalConsent}
              onOpenLegal={(tab) => setLegalModalTab(tab)}
              onImportBackup={handleImportBackup}
              onOpenFeedback={() => setFeedbackModalOpen(true)}
            />
          )}
        </main>
      </div>

      {/* Exit Game Confirmation Modal */}
      {showExitModal && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Oyundan Çık"
          className="fixed inset-0 z-50 bg-black/75 flex items-center justify-center pt-[max(0.75rem,env(safe-area-inset-top))] pb-[max(0.75rem,env(safe-area-inset-bottom))] pl-[max(0.75rem,env(safe-area-inset-left))] pr-[max(0.75rem,env(safe-area-inset-right))] sm:p-4"
        >
          <div className="w-full max-w-md max-h-[calc(100dvh-1.5rem)] overflow-y-auto overscroll-contain rounded-xl bg-[#111b21] border border-white/15 p-5 sm:p-6 space-y-4">
            <div className="flex items-start justify-between gap-3">
              <h3 className="font-display font-bold text-xl text-white flex items-center gap-2">
                <LogOut className="w-5 h-5 text-red-400 shrink-0" />
                <span>{tr ? 'Oyundan Çıkış' : 'Exit Game'}</span>
              </h3>
              <button
                type="button"
                data-zm-close="true"
                aria-label={tr ? 'Kapat' : 'Close'}
                onClick={() => setShowExitModal(false)}
                className="zm-touch-close shrink-0 rounded-lg bg-[#080d11] border border-white/15 text-slate-300 hover:text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <p className="text-xs text-slate-300 leading-relaxed">
              {tr
                ? `Mevcut kariyer ilerlemenizi Yuva #${career.activeSlotNumber ?? 1} üzerine kaydedip Ana Menüye dönmek ister misiniz?`
                : `Save your progress to Slot #${career.activeSlotNumber ?? 1} before returning to the Main Menu?`}
            </p>
            <div className="flex flex-col sm:flex-row gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => {
                  handleQuickSave();
                  setShowExitModal(false);
                  setMenuContext(false);
                  setScreen('MAIN_MENU');
                }}
                className="flex-1 py-2.5 px-4 rounded-lg bg-[#b7ff4a] hover:bg-[#c8ff70] text-[#080d11] font-display font-bold text-xs cursor-pointer"
              >
                {tr ? 'Kaydet & Ana Menüye Dön' : 'Save & Exit to Menu'}
              </button>
              <button
                type="button"
                onClick={() => {
                  setShowExitModal(false);
                  setMenuContext(false);
                  setScreen('MAIN_MENU');
                }}
                className="py-2.5 px-4 rounded-lg bg-red-500/15 border border-red-500/40 hover:bg-red-500 hover:text-white text-red-200 font-bold text-xs cursor-pointer"
              >
                {tr ? 'Kaydetmeden Çık' : 'Exit Without Saving'}
              </button>
              <button
                type="button"
                onClick={() => setShowExitModal(false)}
                className="py-2.5 px-4 rounded-lg bg-[#080d11] border border-white/15 text-slate-300 hover:text-white text-xs cursor-pointer"
              >
                {tr ? 'İptal' : 'Cancel'}
              </button>
            </div>
          </div>
        </div>
      )}

      <HolidayModal
        open={holidayModalOpen}
        onClose={() => setHolidayModalOpen(false)}
        initialConfig={
          career.holidayConfig ?? {
            mode: 'DAYS',
            days: 14,
            useCurrentTactics: true,
            transferPolicy: 'REJECT_ALL',
            returnOnJobOffer: true,
          }
        }
        assistantName={getAssistantStaff(career.staff)?.name ?? 'Geçici Yardımcı Antrenör'}
        assistantTacticalKnowledge={getAssistantTacticalKnowledge(career.staff)}
        seasonLabel={formatSeasonLabel(career.seasonNumber ?? 1)}
        currentWeek={career.currentWeek}
        lastReport={lastHolidayReport}
        onStartHoliday={handleStartHoliday}
        onClearReport={() => setLastHolidayReport(null)}
      />

      <TurkishPressModal
        open={pressModalOpen}
        question={activePressQuestion}
        lastImpact={lastPressImpact}
        onAnswerPreset={(tone) => handleResolveTurkishPress('PRESET', { tone })}
        onAnswerCustom={(customText) => handleResolveTurkishPress('CUSTOM', { customText })}
        onSkip={() => handleResolveTurkishPress('SKIP', {})}
        onNextQuestion={handleOpenTurkishPress}
        onClose={() => {
          setPressModalOpen(false);
          setLastPressImpact(null);
        }}
      />

      <CareerFinaleModal
        open={finaleModalOpen}
        managerName={managerFullName}
        seasonHistory={career.seasonHistory ?? []}
        onClose={() => setFinaleModalOpen(false)}
      />

      <TutorialModal open={tutorialOpen} onClose={() => setTutorialOpen(false)} />

      <BoardSackedModal
        open={Boolean(sackedModalInfo)}
        club={sackedModalInfo?.club ?? null}
        headline={sackedModalInfo?.headline ?? ''}
        body={sackedModalInfo?.body ?? ''}
        licenseMode={career.licenseMode}
        language={career.settings.language}
        onGoJobMarket={() => {
          setSackedModalInfo(null);
          setScreen('JOB_MARKET');
        }}
        onClose={() => setSackedModalInfo(null)}
      />

      <FinancialCrisisModal
        open={Boolean(financialCrisisInfo)}
        club={myClub}
        reasonTr={financialCrisisInfo?.reasonTr ?? ''}
        reasonEn={financialCrisisInfo?.reasonEn ?? ''}
        licenseMode={career.licenseMode}
        language={career.settings.language}
        onChoose={handleResolveFinancialCrisis}
        onClose={() => setFinancialCrisisInfo(null)}
      />

      <MobileBottomNav
        currentScreen={screen}
        unreadInboxCount={unreadInboxCount}
        onNavigate={(nextScreen) => setScreen(nextScreen)}
        onOpenHoliday={() => {
          setLastHolidayReport(null);
          setHolidayModalOpen(true);
        }}
        onOpenPress={handleOpenTurkishPress}
      />

      <OfflineIndicator language={career.settings.language} />
      <FeedbackModal
        open={feedbackModalOpen}
        language={career.settings.language}
        onClose={() => setFeedbackModalOpen(false)}
        onSubmitted={(msg) => showToast(msg)}
      />
      <ShareCardModal
        open={Boolean(shareCardData)}
        data={shareCardData}
        language={career.settings.language}
        onClose={() => setShareCardData(null)}
      />
      {legalOverlay}
    </div>
  );
}
