import {
  buildDefaultBenchForClub,
  buildTacticsForClub,
  createAchievementsCatalog,
  createClubsForLeague,
  createDefaultManagerProfile,
  createInitialStaffForClub,
  createInitialTrainingPlan,
  createStaffMarketPool,
  createTransferMarketPool,
  generateRoundRobinFixtures,
  getLeagueMeta,
  getLeagueTotalWeeks,
  resolveValidFormation,
  ALL_LEAGUE_IDS,
} from './database';
import type {
  AchievementDef,
  AppSettings,
  Club,
  FinanceRecord,
  Fixture,
  HolidayConfig,
  InboxMessage,
  LeagueId,
  LicenseMode,
  ManagerProfile,
  MarketListing,
  MatchMemory,
  MentoringPair,
  NewsItem,
  Player,
  ScoutReport,
  SeasonHistoryEntry,
  SocialFeedPost,
  StaffMember,
  TacticsConfig,
  TrainingPlan,
} from './types';

export interface CareerStats {
  cleanSheets: number;
  derbyWins: number;
  fourGoalGames: number;
  winStreak: number;
  transfersSigned: number;
  freeOrLoansSigned: number;
  trainingsApplied: number;
  pressDone: number;
  staffHired: number;
  youthOvrGains: number;
}

export interface WorldLeagueState {
  clubs: Club[];
  fixtures: Fixture[];
}

export interface SavedCareer {
  leagueId: LeagueId;
  activeLeagues: LeagueId[];
  worldLeagues: Partial<Record<LeagueId, WorldLeagueState>>;
  clubs: Club[];
  myClubId: string | null;
  unemployed: boolean;
  manager: ManagerProfile;
  managerConfigured: boolean;
  myTactics: TacticsConfig;
  fixtures: Fixture[];
  currentWeek: number;
  licenseMode: LicenseMode;
  financeRecords: FinanceRecord[];
  marketPool: MarketListing[];
  news: NewsItem[];
  inbox: InboxMessage[];
  recoveryUsedWeek: number;
  pressAnsweredWeek: number;
  staff: StaffMember[];
  staffMarket: StaffMember[];
  trainingPlan: TrainingPlan;
  scoutReports: ScoutReport[];
  shortlistIds: string[];
  mentoringPairs: MentoringPair[];
  memories: MatchMemory[];
  achievements: AchievementDef[];
  stats: CareerStats;
  activeSlotNumber: number | null;
  settings: AppSettings;
  seasonNumber?: number;
  seasonHistory?: SeasonHistoryEntry[];
  holidayConfig?: HolidayConfig;
  mediaRelations?: number;
  fanSupport?: number;
  lastFinanceMeetingWeek?: number;
  interviewCooldowns?: Record<string, number>;
  unemployedWeeks?: number;
  socialFeed?: SocialFeedPost[];
  resolvedScenarioWeek?: number;
}

export const DEFAULT_CAREER_STATS: CareerStats = {
  cleanSheets: 0,
  derbyWins: 0,
  fourGoalGames: 0,
  winStreak: 0,
  transfersSigned: 0,
  freeOrLoansSigned: 0,
  trainingsApplied: 0,
  pressDone: 0,
  staffHired: 0,
  youthOvrGains: 0,
};

export const DEFAULT_APP_SETTINGS: AppSettings = {
  language: 'tr',
  muted: false,
  menuMusicEnabled: true,
  musicVolume: 65,
  sfxVolume: 80,
  defaultCamera: 'broadcast',
  matchViewMode: '3D',
  tacticsViewMode: '3D',
  crowdDensity: 'HIGH',
  graphicsQuality: 'MEDIUM',
  performanceMode: false,
  difficulty: 'NORMAL',
  showPlayerNamesIn3D: true,
};

export function isValidLeagueId(val: unknown): val is LeagueId {
  return typeof val === 'string' && (ALL_LEAGUE_IDS as string[]).includes(val);
}

export function getLeagueNewsCopy(leagueId: LeagueId): { title: string; body: string } {
  const meta = getLeagueMeta(leagueId);
  return {
    title: `${meta.name} 2026–27 Başlıyor`,
    body: `${meta.teams} kulüp, ${meta.weeks} haftalık (${meta.fixturesCount} maç) maraton! Gerçekçi bütçe, sakatlık ve transfer pazarlıkları sizi bekliyor.`,
  };
}

export function syncWorldLeagues(
  activeLeagues: LeagueId[],
  primaryLeagueId: LeagueId,
  primaryClubs: Club[],
  primaryFixtures: Fixture[],
  existing: Partial<Record<LeagueId, WorldLeagueState>> = {}
): Partial<Record<LeagueId, WorldLeagueState>> {
  const next: Partial<Record<LeagueId, WorldLeagueState>> = {};
  const uniqueLeagues = Array.from(new Set([primaryLeagueId, ...activeLeagues]));
  for (const lid of uniqueLeagues) {
    if (lid === primaryLeagueId) {
      next[lid] = {
        clubs: primaryClubs,
        fixtures: primaryFixtures.map((f) => ({ ...f, events: [] })),
      };
    } else if (existing[lid] && existing[lid]!.clubs.length > 0 && existing[lid]!.fixtures.length > 0) {
      next[lid] = existing[lid]!;
    } else {
      const c = createClubsForLeague(lid);
      next[lid] = { clubs: c, fixtures: generateRoundRobinFixtures(c) };
    }
  }
  return next;
}

export function resetPlayerForNewCareer(player: Player): Player {
  return {
    ...player,
    condition: 100,
    morale: 75,
    sharpness: 75,
    injuredWeeks: 0,
    injuryName: null,
    yellowCards: 0,
    goals: 0,
    assists: 0,
  };
}

export function createFreshCareerState(
  autostart = false,
  initialLeague: LeagueId = 'SUPER_LIG',
  options?: {
    licenseMode?: LicenseMode;
    settings?: AppSettings;
    manager?: ManagerProfile;
    managerConfigured?: boolean;
  }
): SavedCareer {
  const league = isValidLeagueId(initialLeague) ? initialLeague : 'SUPER_LIG';
  const clubs = createClubsForLeague(league).map((c) => ({
    ...c,
    preferredFormation: resolveValidFormation(c.preferredFormation),
    players: c.players.map(resetPlayerForNewCareer),
  }));
  const templateClub = clubs[0];
  const slots = buildTacticsForClub(templateClub, templateClub.preferredFormation);
  const myTactics: TacticsConfig = {
    formation: templateClub.preferredFormation,
    tacticalStyle: 'CONTROL_POSSESSION',
    mentality: 'BALANCED',
    pressing: 'MEDIUM',
    tempo: 'NORMAL',
    defensiveLine: 55,
    slots,
    benchPlayerIds: buildDefaultBenchForClub(templateClub, slots),
  };
  const baseMgr = options?.manager ?? createDefaultManagerProfile();
  const manager: ManagerProfile = {
    ...baseMgr,
    matchesManaged: 0,
    wins: 0,
    trophies: 0,
  };
  const leagueCopy = getLeagueNewsCopy(league);
  const fixtures = generateRoundRobinFixtures(clubs);
  const activeLeagues: LeagueId[] = [...ALL_LEAGUE_IDS];
  const licenseMode = options?.licenseMode ?? 'NO_DATA';
  const settings = options?.settings ? { ...DEFAULT_APP_SETTINGS, ...options.settings } : { ...DEFAULT_APP_SETTINGS };

  return {
    leagueId: league,
    activeLeagues,
    worldLeagues: syncWorldLeagues(activeLeagues, league, clubs, fixtures),
    clubs,
    myClubId: autostart ? templateClub.id : null,
    unemployed: false,
    manager,
    managerConfigured: options?.managerConfigured ?? autostart,
    myTactics,
    fixtures,
    currentWeek: 1,
    seasonNumber: 1,
    seasonHistory: [],
    mediaRelations: 65,
    fanSupport: 70,
    lastFinanceMeetingWeek: 0,
    licenseMode,
    financeRecords: [],
    marketPool: createTransferMarketPool(league),
    news: [
      {
        id: `news_init_${Date.now()}`,
        week: 1,
        title: leagueCopy.title,
        body: leagueCopy.body,
        category: 'BOARD',
      },
    ],
    inbox: [],
    recoveryUsedWeek: 0,
    pressAnsweredWeek: 0,
    staff: createInitialStaffForClub(templateClub.id, templateClub.reputation, league),
    staffMarket: createStaffMarketPool(),
    trainingPlan: createInitialTrainingPlan(),
    scoutReports: [],
    shortlistIds: [],
    mentoringPairs: [],
    memories: [],
    achievements: createAchievementsCatalog(),
    stats: { ...DEFAULT_CAREER_STATS },
    activeSlotNumber: null,
    settings,
    interviewCooldowns: {},
    unemployedWeeks: 0,
    socialFeed: [],
    resolvedScenarioWeek: 0,
  };
}

/**
 * Yeni oyun başlatıldığında mevcut aktif kariyer verilerini (puan durumu, fikstür, sakatlıklar,
 * cezalar, transferler, takip listesi, gelen kutusu, idman, finans, istatistikler) tamamen sıfırlar;
 * aktif lisans modunu, kullanıcı ayarlarını ve 5 yerel kayıt yuvasını korur.
 */
export function buildCleanNewCareer(
  prev: Pick<SavedCareer, 'licenseMode' | 'settings' | 'manager' | 'leagueId'>,
  opts?: { preserveManagerIdentity?: boolean; leagueId?: LeagueId }
): SavedCareer {
  const preservedMgr = opts?.preserveManagerIdentity
    ? {
        ...prev.manager,
        reputation: 68,
        trophies: 0,
        matchesManaged: 0,
        wins: 0,
      }
    : undefined;

  return createFreshCareerState(false, opts?.leagueId ?? prev.leagueId ?? 'SUPER_LIG', {
    licenseMode: prev.licenseMode,
    settings: prev.settings,
    manager: preservedMgr,
    managerConfigured: false,
  });
}
