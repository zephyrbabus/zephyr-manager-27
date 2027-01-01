import { simulateAiFixture } from './aiMatch';
import { computeSeasonAwards, evaluateBoardAndFinanceStatus } from './boardAndFinanceRules';
import { generateRoundRobinFixtures, getLeagueMeta, getLeagueTotalWeeks } from './database';
import {
  buildCausalInjuryDescription,
  calculateMatchReputationDelta,
  computeStandings,
  computeUnemployedWeekReputation,
  getClubDisplayName,
  getPlayerDisplayName,
  isDerbyFixture,
  MAX_SQUAD_INJURIES_HARD,
  pickWeightedInjuryEntry,
  sanitizeNameValue,
} from './hardcoreRules';
import { resolvePromotionAndRelegation } from './promotionRelegation';
import { createRng } from './rng';
import {
  applyChampionSalaryInflation,
  computeExpectationConfidenceDelta,
  computeWeeklyClubFinances,
  generateRegenBackstory,
  runBalancedAiTransferWindow,
} from './soulAndBalanceEngine';
import {
  Club,
  ClubVisionEvaluation,
  DynamicPressQuestion,
  Fixture,
  HolidayConfig,
  HolidayMatchSummary,
  HolidaySummaryReport,
  InboxMessage,
  LeagueId,
  LicenseMode,
  MAX_CAREER_SEASONS,
  ManagerProfile,
  Player,
  PlayerRole,
  PressAnswerImpact,
  SeasonAwardsSummary,
  SeasonHistoryEntry,
  StaffMember,
  TacticsConfig,
  UserMovementSummary,
  WORLD_SEED,
} from './types';

export function formatSeasonLabel(seasonNumber: number): string {
  const clamped = Math.max(1, Math.min(MAX_CAREER_SEASONS, Math.floor(seasonNumber)));
  const startYear = 2025 + clamped; // season 1 => 2026-27
  const endYearShort = String((startYear + 1) % 100).padStart(2, '0');
  return `${startYear}-${endYearShort}`;
}

/**
 * Lig sezonunun bitip bitmediğini (hafta sınırı aşıldıysa veya tüm fikstürler oynandıysa) döndürür.
 */
export function isSeasonFixturesComplete(
  currentWeek: number,
  totalWeeks: number,
  fixtures: ReadonlyArray<Pick<Fixture, 'played'>>
): boolean {
  if (totalWeeks > 0 && currentWeek > totalWeeks) return true;
  if (fixtures.length > 0 && fixtures.every((f) => f.played)) return true;
  return false;
}

export function deterministicUnitRandom(seedInput: string): number {
  let h = WORLD_SEED >>> 0;
  for (let i = 0; i < seedInput.length; i++) {
    h = Math.imul(h ^ seedInput.charCodeAt(i), 2654435761) >>> 0;
  }
  h = (h ^ (h >>> 16)) >>> 0;
  return (h % 10000) / 10000;
}

export function getAssistantStaff(staff: StaffMember[]): StaffMember | null {
  return staff.find((s) => s.role === 'ASSISTANT') ?? null;
}

export function getAssistantTacticalKnowledge(staff: StaffMember[]): number {
  const assistant = getAssistantStaff(staff);
  if (!assistant) return 42;
  if (typeof assistant.tacticalKnowledge === 'number') {
    return Math.max(0, Math.min(100, Math.round(assistant.tacticalKnowledge)));
  }
  return Math.max(35, Math.min(98, Math.round(assistant.rating)));
}

export function evaluateAssistantTacticalImpact(tacticalKnowledge: number): {
  strengthModifier: number;
  errorRisk: number;
  summaryTr: string;
} {
  const tk = Math.max(0, Math.min(100, tacticalKnowledge));
  if (tk >= 82) {
    return {
      strengthModifier: 1.03,
      errorRisk: 0.04,
      summaryTr: `Asistan Menajer taktik bilginizi (${tk}/100) sahaya kusursuz yansıttı ve doğru hamleler yaptı.`,
    };
  }
  if (tk >= 65) {
    return {
      strengthModifier: 1.0,
      errorRisk: 0.11,
      summaryTr: `Asistan Menajer (${tk}/100) oyun planına sadık kaldı, dengeli bir yönetim sergiledi.`,
    };
  }
  return {
    strengthModifier: 0.94,
    errorRisk: 0.24,
    summaryTr: `Asistan Menajer (${tk}/100) maç içi geçişlerde ve oyuncu değişikliklerinde zaman zaman aksadı.`,
  };
}

const REGEN_FIRST_NAMES = [
  'Arda', 'Kerem', 'Yusuf', 'Emre', 'Can', 'Mert', 'Kaan', 'Efe',
  'Luka', 'Mateo', 'Lucas', 'Noah', 'Hugo', 'Leo', 'Liam', 'enzo',
];
const REGEN_LAST_NAMES = [
  'Yılmaz', 'Kaya', 'Demir', 'Çelik', 'Şahin', 'Öztürk', 'Aydın', 'Arslan',
  'Silva', 'Moreau', 'Vries', 'Peeters', 'Rossi', 'Weber', 'Navarro', 'Bauer',
];

function createYouthRegen(
  club: Club,
  role: PlayerRole,
  seasonNumber: number,
  index: number,
  clubDisplayName: string,
  retiredLegendName?: string | null
): Player {
  const seedKey = `${WORLD_SEED}_regen_${club.id}_s${seasonNumber}_${index}_${role}`;
  const r1 = deterministicUnitRandom(`${seedKey}_a`);
  const r2 = deterministicUnitRandom(`${seedKey}_b`);
  const r3 = deterministicUnitRandom(`${seedKey}_c`);

  const first = REGEN_FIRST_NAMES[Math.floor(r1 * REGEN_FIRST_NAMES.length)];
  const last = REGEN_LAST_NAMES[Math.floor(r2 * REGEN_LAST_NAMES.length)];
  const capFirst = first.charAt(0).toUpperCase() + first.slice(1);
  const fullName = `${capFirst} ${last}`;
  const shortName = `${capFirst.charAt(0)}. ${last}`;

  const age = 16 + Math.floor(r3 * 3); // 16-18
  const baseOvr = Math.max(58, Math.min(73, Math.round(club.reputation * 0.72 + (r1 * 8 - 2))));
  const potential = Math.max(baseOvr + 6, Math.min(94, Math.round(baseOvr + 10 + r2 * 14)));
  const posGroup =
    role === 'GK' ? 'GK' : role === 'LB' || role === 'CB' || role === 'RB' ? 'DEF' : role === 'LW' || role === 'RW' || role === 'ST' ? 'FWD' : 'MID';

  const id = `regen_${club.id}_s${seasonNumber}_${index}_${Math.floor(r1 * 99999)}`;
  const story = generateRegenBackstory(
    { id, realName: fullName, age, naturalRole: role, potential },
    clubDisplayName,
    retiredLegendName,
    seasonNumber
  );
  return {
    id,
    fictionalName: shortName,
    realName: fullName,
    age,
    nationality: club.leagueId.startsWith('TR') || club.leagueId === 'SUPER_LIG' ? 'TUR' : 'EUR',
    naturalRole: role,
    positionGroup: posGroup,
    ovr: baseOvr,
    potential,
    growthProgress: 0,
    condition: 94,
    morale: 76,
    sharpness: 70,
    injuredWeeks: 0,
    injuryName: null,
    marketValue: Math.round(baseOvr * baseOvr * 140),
    weeklyWage: Math.max(1500, Math.round(baseOvr * 110)),
    contractYears: 4,
    goals: 0,
    assists: 0,
    yellowCards: 0,
    shirtNumber: 40 + ((index + seasonNumber) % 55),
    story,
    attributes: {
      pace: Math.min(95, baseOvr + 4),
      shooting: Math.min(95, posGroup === 'FWD' ? baseOvr + 3 : baseOvr - 4),
      passing: Math.min(95, posGroup === 'MID' ? baseOvr + 4 : baseOvr - 1),
      dribbling: Math.min(95, baseOvr + 1),
      defending: Math.min(95, posGroup === 'DEF' ? baseOvr + 4 : baseOvr - 8),
      physical: Math.min(95, baseOvr - 2),
      stamina: Math.min(95, baseOvr + 3),
      goalkeeping: role === 'GK' ? baseOvr + 2 : 18,
    },
    trainingFocus: role === 'GK' ? 'GOALKEEPING' : 'BALANCED',
    appearance: {
      skinTone: '#d9a78b',
      hairStyle: 'SHORT',
      hairColor: '#1f2937',
      facialHair: 'NONE',
      build: 'SLIM',
      bootColor: '#b7ff4a',
    },
  };
}

export interface WorldLeagueBucket {
  clubs: Club[];
  fixtures: Fixture[];
}

export interface SeasonRolloverInput {
  seasonNumber: number;
  leagueId: LeagueId;
  clubs: Club[];
  fixtures: Fixture[];
  worldLeagues?: Partial<Record<LeagueId, WorldLeagueBucket>>;
  activeLeagues?: LeagueId[];
  userClubId: string | null;
  manager?: ManagerProfile;
  licenseMode: LicenseMode;
}

export interface SeasonRolloverResult {
  careerCompleted: boolean;
  nextLeagueId: LeagueId;
  nextSeasonNumber: number;
  nextSeasonLabel: string;
  updatedClubs: Club[];
  nextFixtures: Fixture[];
  updatedWorldLeagues?: Partial<Record<LeagueId, WorldLeagueBucket>>;
  historyEntry: SeasonHistoryEntry;
  awardsSummary: SeasonAwardsSummary;
  userMovement: UserMovementSummary | null;
  managerReputationDelta: number;
  inboxMessage: InboxMessage;
  awardsInboxMessage: InboxMessage;
  promotionInboxMessage: InboxMessage | null;
}

function rolloverClubRosterAndFinance(
  club: Club,
  rank: number,
  totalClubs: number,
  seasonNumber: number,
  licenseMode: LicenseMode,
  onRetire: () => void,
  onRegen: (regen: Player) => void
): Club {
  const prizeBonus =
    rank === 1 ? 14_000_000 : rank <= 4 ? 8_500_000 : rank <= 8 ? 4_500_000 : 2_000_000;
  const repDelta = rank === 1 ? 2 : rank <= 3 ? 1 : rank >= totalClubs - 2 ? -2 : 0;
  const clubDisplayName = getClubDisplayName(club, licenseMode);

  const nextPlayers: Player[] = [];
  const retiredEntries: Array<{ role: PlayerRole; name: string }> = [];

  for (const p of club.players) {
    const nextAge = p.age + 1;
    const retireRoll = deterministicUnitRandom(`${WORLD_SEED}_ret_${p.id}_s${seasonNumber}`);
    const shouldRetire =
      nextAge >= 40 ||
      (nextAge >= 37 && retireRoll < 0.55) ||
      (nextAge >= 35 && retireRoll < 0.22);

    if (shouldRetire) {
      onRetire();
      retiredEntries.push({
        role: p.naturalRole,
        name: getPlayerDisplayName(p, licenseMode),
      });
      continue;
    }

    let ovrDelta = 0;
    if (nextAge <= 23 && p.ovr < p.potential) {
      ovrDelta = retireRoll > 0.35 ? 2 : 1;
    } else if (nextAge <= 28 && p.ovr < p.potential) {
      ovrDelta = retireRoll > 0.65 ? 1 : 0;
    } else if (nextAge >= 32) {
      ovrDelta = nextAge >= 35 ? -2 : -1;
    }

    const nextOvr = Math.max(55, Math.min(96, p.ovr + ovrDelta));
    nextPlayers.push({
      ...p,
      realName: sanitizeNameValue(p.realName, p.fictionalName || `Oyuncu #${p.shirtNumber ?? 1}`),
      fictionalName: sanitizeNameValue(p.fictionalName, p.realName || `Oyuncu #${p.shirtNumber ?? 1}`),
      age: nextAge,
      ovr: nextOvr,
      condition: 96,
      sharpness: 76,
      injuredWeeks: 0,
      injuryName: null,
      goals: 0,
      assists: 0,
      yellowCards: 0,
      contractYears: Math.max(1, p.contractYears - 1),
      marketValue: Math.max(
        250_000,
        Math.round(nextOvr * nextOvr * (nextAge <= 25 ? 210 : nextAge >= 32 ? 85 : 145))
      ),
    });
  }

  retiredEntries.forEach((entry, idx) => {
    const regen = createYouthRegen(
      club,
      entry.role,
      seasonNumber + 1,
      idx,
      clubDisplayName,
      entry.name
    );
    nextPlayers.push(regen);
    onRegen(regen);
  });

  while (nextPlayers.length < 18) {
    const fallbackRole: PlayerRole =
      nextPlayers.length % 4 === 0 ? 'CB' : nextPlayers.length % 3 === 0 ? 'CM' : 'ST';
    const regen = createYouthRegen(
      club,
      fallbackRole,
      seasonNumber + 1,
      nextPlayers.length,
      clubDisplayName,
      null
    );
    nextPlayers.push(regen);
    onRegen(regen);
  }

  // Annual stadium maintenance & solidarity deduction + champion wage inflation
  const annualStadiumTax = Math.round(club.stadiumCapacity * 45 + Math.max(0, club.cashBalance - 25_000_000) * 0.14);
  const rolledClub: Club = {
    ...club,
    reputation: Math.max(45, Math.min(98, club.reputation + repDelta)),
    cashBalance: Math.max(0, club.cashBalance + prizeBonus - annualStadiumTax),
    transferBudget: Math.max(1_500_000, Math.round(club.transferBudget * 0.45 + prizeBonus * 0.6)),
    boardConfidence: Math.max(45, Math.min(92, club.boardConfidence + (rank <= 4 ? 5 : 0))),
    players: nextPlayers,
  };

  return applyChampionSalaryInflation(rolledClub, rank);
}

export function advanceSeasonRollover(input: SeasonRolloverInput): SeasonRolloverResult {
  const {
    seasonNumber,
    leagueId,
    clubs,
    fixtures,
    worldLeagues,
    userClubId,
    manager,
    licenseMode,
  } = input;
  const seasonLabel = formatSeasonLabel(seasonNumber);
  const standings = computeStandings(clubs, fixtures);
  const championRow = standings[0];
  const championClub = clubs.find((c) => c.id === championRow?.clubId) ?? clubs[0];
  const championName = championClub ? getClubDisplayName(championClub, licenseMode) : 'Bilinmiyor';

  const userIndex = userClubId ? standings.findIndex((r) => r.clubId === userClubId) : -1;
  const userRow = userIndex >= 0 ? standings[userIndex] : null;
  const userClub = userClubId ? clubs.find((c) => c.id === userClubId) ?? null : null;

  let topScorerName = '—';
  let topScorerGoals = 0;
  for (const club of clubs) {
    for (const p of club.players) {
      if (p.goals > topScorerGoals) {
        topScorerGoals = p.goals;
        topScorerName = getPlayerDisplayName(p, licenseMode);
      }
    }
  }

  const trophiesWon: string[] = [];
  if (userClubId && championClub && championClub.id === userClubId) {
    trophiesWon.push(`${getLeagueMeta(leagueId).name} Şampiyonluğu (${seasonLabel})`);
  }

  // Compute global Ballon d'Or & Season Awards BEFORE resetting player season goals/assists!
  const defaultManager: ManagerProfile = manager ?? {
    firstName: 'Teknik',
    lastName: 'Direktör',
    nationality: 'Türkiye',
    age: 38,
    personality: 'TACTICIAN',
    reputation: 65,
    wins: 0,
    matchesManaged: 0,
    trophies: 0,
    appearance: {
      skinTone: '#e8c1a0',
      hairStyle: 'SHORT',
      hairColor: '#1f2937',
      facialHair: 'NONE',
      glasses: false,
      outfit: 'SUIT',
    },
  };
  const awardsRes = computeSeasonAwards({
    seasonNumber,
    seasonLabel,
    primaryLeagueId: leagueId,
    clubs,
    fixtures,
    worldLeagues,
    manager: defaultManager,
    userClubId,
    licenseMode,
  });

  let retiredCount = 0;
  let regensPromoted = 0;
  let userRegenHighlight: Player | null = null;

  const rolledClubs: Club[] = clubs.map((club) => {
    const rank = standings.findIndex((s) => s.clubId === club.id) + 1;
    return rolloverClubRosterAndFinance(
      club,
      rank > 0 ? rank : clubs.length,
      clubs.length,
      seasonNumber,
      licenseMode,
      () => {
        retiredCount++;
      },
      (regen) => {
        regensPromoted++;
        if (club.id === userClubId && !userRegenHighlight) {
          userRegenHighlight = regen;
        }
      }
    );
  });

  const aiWindow = runBalancedAiTransferWindow(rolledClubs, leagueId, seasonNumber, userClubId);
  const rolledPrimaryAfterAi = aiWindow.updatedClubs;

  const careerCompleted = seasonNumber >= MAX_CAREER_SEASONS;
  const nextSeasonNumber = careerCompleted ? MAX_CAREER_SEASONS : seasonNumber + 1;
  const nextSeasonLabel = formatSeasonLabel(nextSeasonNumber);

  // Roll other world leagues (preserving finished-season fixtures temporarily for standings snapshot)
  const prePromoWorld: Partial<Record<LeagueId, WorldLeagueBucket>> = {};
  if (worldLeagues) {
    for (const [lidKey, state] of Object.entries(worldLeagues)) {
      const lid = lidKey as LeagueId;
      if (lid === leagueId) {
        prePromoWorld[lid] = {
          clubs: rolledPrimaryAfterAi,
          fixtures,
        };
      } else if (state && state.clubs.length > 0) {
        const wStandings = computeStandings(state.clubs, state.fixtures);
        const rolledWorldClubs = state.clubs.map((c) => {
          const r = wStandings.findIndex((s) => s.clubId === c.id) + 1;
          return rolloverClubRosterAndFinance(
            c,
            r > 0 ? r : state.clubs.length,
            state.clubs.length,
            seasonNumber,
            licenseMode,
            () => {},
            () => {}
          );
        });
        const wClubs = runBalancedAiTransferWindow(rolledWorldClubs, lid, seasonNumber, null).updatedClubs;
        prePromoWorld[lid] = {
          clubs: wClubs,
          fixtures: state.fixtures,
        };
      }
    }
  }

  const promoResult = careerCompleted
    ? {
        nextLeagueId: leagueId,
        updatedPrimaryClubs: rolledPrimaryAfterAi,
        updatedWorldLeagues: prePromoWorld,
        movements: [],
        userMovement: null,
        userManagerRepDelta: 0,
        inboxMessage: null,
      }
    : resolvePromotionAndRelegation({
        seasonNumber,
        primaryLeagueId: leagueId,
        primaryClubs: rolledPrimaryAfterAi,
        primaryStandings: standings,
        worldLeagues: prePromoWorld,
        userClubId,
        licenseMode,
      });

  const nextLeagueId = promoResult.nextLeagueId;
  let updatedWorldLeagues: Partial<Record<LeagueId, WorldLeagueBucket>> | undefined;
  if (worldLeagues || promoResult.movements.length > 0) {
    updatedWorldLeagues = {};
    for (const [lidKey, state] of Object.entries(promoResult.updatedWorldLeagues)) {
      const lid = lidKey as LeagueId;
      if (!state || state.clubs.length === 0) continue;
      updatedWorldLeagues[lid] = {
        clubs: state.clubs,
        fixtures: careerCompleted
          ? state.fixtures
          : generateRoundRobinFixtures(state.clubs).map((f) => ({ ...f, events: [] })),
      };
    }
  }

  const updatedClubs = updatedWorldLeagues?.[nextLeagueId]?.clubs ?? promoResult.updatedPrimaryClubs;
  const nextFixtures = careerCompleted
    ? fixtures
    : updatedWorldLeagues?.[nextLeagueId]?.fixtures ?? generateRoundRobinFixtures(updatedClubs);

  const historyEntry: SeasonHistoryEntry = {
    seasonNumber,
    seasonLabel,
    leagueId,
    clubId: userClubId,
    clubName: userClub ? getClubDisplayName(userClub, licenseMode) : 'Kulüpsüz',
    finalPosition: userIndex >= 0 ? userIndex + 1 : 0,
    points: userRow?.points ?? 0,
    won: userRow?.won ?? 0,
    drawn: userRow?.drawn ?? 0,
    lost: userRow?.lost ?? 0,
    championName,
    topScorerName,
    topScorerGoals,
    trophiesWon,
    retiredCount,
    regensPromoted,
    awards: awardsRes.summary,
    movements: promoResult.movements,
    userMovement: promoResult.userMovement,
  };

  const pickedRegenHighlight = userRegenHighlight as Player | null;
  const regenStoryText = pickedRegenHighlight?.story
    ? `\n\nAltyapıdan Müjde (${getPlayerDisplayName(pickedRegenHighlight, licenseMode)}): ${pickedRegenHighlight.story}`
    : '';
  const aiDealsNote = aiWindow.dealsCompleted > 0 ? ` Lig genelinde ${aiWindow.dealsCompleted} dengeli YZ transferi gerçekleşti.` : '';
  const movementNote = promoResult.userMovement
    ? `\n\nStatü Kararı: ${promoResult.userMovement.headline} — ${promoResult.userMovement.detail}`
    : '';

  const inboxMessage: InboxMessage = {
    id: `season_rollover_${seasonNumber}_${leagueId}`,
    week: 1,
    sender: 'Lig Federasyonu & Kulüp Yönetimi',
    senderRole: 'Sezon Sonu Raporu',
    subject: careerCompleted
      ? `30 Sezonluk Efsane Kariyer Tamamlandı (${seasonLabel})`
      : `${seasonLabel} Sezonu Tamamlandı — ${nextSeasonLabel} Başlıyor!`,
    body: careerCompleted
      ? `${seasonLabel} sezonuyla birlikte 30 sezonluk Zephyr Manager 27 kariyeriniz tamamlandı. Son şampiyon: ${championName}. Gol kralı: ${topScorerName} (${topScorerGoals} gol). Ballon d'Or: ${awardsRes.summary.ballonDorTop3[0]?.name ?? '—'}.`
      : `${seasonLabel} sezonu sona erdi. Şampiyon: ${championName}. Gol kralı: ${topScorerName} (${topScorerGoals} gol). Ballon d'Or Kazananı: ${awardsRes.summary.ballonDorTop3[0]?.name ?? '—'}. Lig genelinde ${retiredCount} futbolcu emekli oldu ve akademilerden ${regensPromoted} genç yetenek A takımlara yükseldi.${aiDealsNote} ${nextSeasonLabel} fikstürü çekildi.${movementNote}${regenStoryText}`,
    category: 'SEASON',
    read: false,
    urgent: true,
  };

  let managerReputationDelta = promoResult.userManagerRepDelta;
  if (userClubId && userClub && userIndex >= 0) {
    const rank = userIndex + 1;
    if (rank === 1) {
      managerReputationDelta += 3;
    } else if (rank <= 4 && userClub.reputation < 75) {
      managerReputationDelta += 2;
    } else if (rank <= Math.ceil(clubs.length / 2) && userClub.reputation < 68) {
      managerReputationDelta += 1;
    } else if (rank >= Math.max(1, clubs.length - 2) && promoResult.userManagerRepDelta === 0) {
      managerReputationDelta -= 3;
    }
  }

  return {
    careerCompleted,
    nextLeagueId,
    nextSeasonNumber,
    nextSeasonLabel,
    updatedClubs,
    nextFixtures,
    updatedWorldLeagues,
    historyEntry,
    awardsSummary: awardsRes.summary,
    userMovement: promoResult.userMovement,
    managerReputationDelta,
    inboxMessage,
    awardsInboxMessage: awardsRes.inboxMessage,
    promotionInboxMessage: promoResult.inboxMessage,
  };
}

export function evaluateClubVisionApplication(
  manager: ManagerProfile,
  targetClub: Club,
  seasonHistory: SeasonHistoryEntry[],
  licenseMode: LicenseMode
): ClubVisionEvaluation {
  const clubName = getClubDisplayName(targetClub, licenseMode);
  const winRate = manager.matchesManaged > 0 ? manager.wins / manager.matchesManaged : 0;
  const totalTrophies = manager.trophies + seasonHistory.reduce((acc, s) => acc + s.trophiesWon.length, 0);

  const score = Math.round(
    manager.reputation * 0.62 +
      Math.min(20, totalTrophies * 6) +
      Math.min(15, winRate * 18) +
      Math.min(10, manager.matchesManaged * 0.12)
  );
  const requiredScore = Math.max(38, Math.round(targetClub.reputation * 0.88 - 4));
  const accepted = score >= requiredScore;

  const clubVisionSummary = `${clubName} vizyonu: ${targetClub.boardExpectation} (Kulüp İtibarı: ${targetClub.reputation}/100)`;

  if (!accepted) {
    return {
      accepted: false,
      score,
      requiredScore,
      clubVisionSummary,
      reason: `Menajerlik puanınız (${score}) kulübün üst düzey kriterlerinin (${requiredScore}) altında kaldı.`,
      inboxSubject: `${clubName} — İş Başvurusu Değerlendirme Sonucu`,
      inboxBody: `Sayın ${manager.firstName} ${manager.lastName},\n\n${clubName} teknik direktörlük görevi için yaptığınız başvuruyu dikkatle değerlendirdik. Kulübümüzün mevcut hedefleri ve uluslararası vizyonu doğrultusunda, bu pozisyon için daha yüksek seviyede deneyim ve kanıtlanmış başarı geçmişine sahip adaylarla ilerleme kararı aldık.\n\nGelecekteki kariyerinizde başarılar dileriz.\n\n${clubName} Yönetim Kurulu`,
    };
  }

  return {
    accepted: true,
    score,
    requiredScore,
    clubVisionSummary,
    reason: `Kariyer geçmişiniz (${score}/${requiredScore}) kulüp vizyonuyla örtüştü.`,
    inboxSubject: `${clubName} — Teknik Direktörlük Teklifi Onaylandı!`,
    inboxBody: `Sayın ${manager.firstName} ${manager.lastName},\n\n${clubName} Yönetim Kurulu, kariyer istikrarınızı ve taktik vizyonunuzu değerlendirerek teknik direktörlük görevini size emanet etme kararı aldı. Yeni görevinizde başarılar dileriz.\n\n${clubName} Yönetim Kurulu`,
  };
}

const TURKISH_MEDIA_REPORTERS: Array<{
  outlet: 'Habertürk' | 'ATV Spor' | 'TRT Spor' | 'Fanatik';
  journalist: string;
}> = [
  { outlet: 'Habertürk', journalist: 'Yağız Sabuncuoğlu (Oyun İçi Medya)' },
  { outlet: 'TRT Spor', journalist: 'Ersin Düzen (Oyun İçi Medya)' },
  { outlet: 'ATV Spor', journalist: 'Murat Özbostan (Oyun İçi Medya)' },
  { outlet: 'Fanatik', journalist: 'Serdar Ali Çelikler (Oyun İçi Medya)' },
  { outlet: 'TRT Spor', journalist: 'Önder Özen (Oyun İçi Medya)' },
  { outlet: 'Habertürk', journalist: 'Mehmet Demirkol (Oyun İçi Medya)' },
  { outlet: 'Fanatik', journalist: 'Uğur Karakullukçu (Oyun İçi Medya)' },
  { outlet: 'ATV Spor', journalist: 'Reha Kapsal (Oyun İçi Medya)' },
];

export function generateDynamicPressConference(
  phase: 'PRE_MATCH' | 'POST_MATCH' | 'TRANSFER_IN' | 'TRANSFER_OUT',
  context: {
    week: number;
    seasonNumber: number;
    clubName: string;
    opponentName: string;
    questionIndex?: number;
    lastResult?: 'W' | 'D' | 'L';
    lastScore?: string;
    transferPlayerName?: string;
  }
): DynamicPressQuestion {
  const qIdx = Math.max(0, context.questionIndex ?? 0);
  const reporter = TURKISH_MEDIA_REPORTERS[(qIdx + context.week + context.seasonNumber) % TURKISH_MEDIA_REPORTERS.length];

  if (phase === 'TRANSFER_IN') {
    const pName = context.transferPlayerName || 'yeni transferiniz';
    const transferInQuestions = [
      `Hocam, ${pName} transferi camiada büyük heyecan yarattı. Bu oyuncudan kısa vadede ilk 11 katkısı mı bekliyorsunuz?`,
      `${pName} için ödenen maliyet sosyal medyada çok konuşuldu. ${context.clubName} oyun planında ona nasıl bir rol vereceksiniz?`,
    ];
    return {
      id: `press_tin_${context.seasonNumber}_${context.week}_${qIdx}`,
      phase: 'TRANSFER_IN',
      outlet: reporter.outlet,
      journalist: reporter.journalist,
      question: transferInQuestions[qIdx % transferInQuestions.length],
      options: [
        { id: 'opt_conf', tone: 'CONFIDENT', label: `${pName} sınıf atlatacak bir isim, doğrudan ilk 11 için hazır.` },
        { id: 'opt_humble', tone: 'HUMBLE', label: 'Takıma alışması için ona zaman tanıyacağız, potansiyeline güveniyoruz.' },
        { id: 'opt_press', tone: 'PRESSURE_OPP', label: 'Rakiplerimiz bu transferden sonra bize karşı planlarını değiştirmek zorunda.' },
        { id: 'opt_dip', tone: 'DIPLOMATIC', label: 'Scout ekibimiz ve yönetimimizle ortak karar aldık, kulübümüze hayırlı olsun.' },
      ],
    };
  }

  if (phase === 'TRANSFER_OUT') {
    const pName = context.transferPlayerName || 'ayrılan oyuncunuz';
    const transferOutQuestions = [
      `${pName} ile yolların ayrılması taraftarları ikiye böldü. Bu ayrılık kadro kalitenizi olumsuz etkiler mi?`,
      `Hocam, ${pName} satışından elde edilen geliri yeni bir yıldız transferi için mi kullanacaksınız?`,
    ];
    return {
      id: `press_tout_${context.seasonNumber}_${context.week}_${qIdx}`,
      phase: 'TRANSFER_OUT',
      outlet: reporter.outlet,
      journalist: reporter.journalist,
      question: transferOutQuestions[qIdx % transferOutQuestions.length],
      options: [
        { id: 'opt_conf', tone: 'CONFIDENT', label: 'Hiçbir oyuncu kulüpten büyük değildir, yerini fazlasıyla dolduracağız.' },
        { id: 'opt_humble', tone: 'HUMBLE', label: `${pName} kulübümüze çok emek verdi, yeni yolculuğunda başarılar diliyoruz.` },
        { id: 'opt_press', tone: 'PRESSURE_OPP', label: 'Ekonomik olarak çok akıllıca bir hamle yaptık, daha dinamik bir takım oluyoruz.' },
        { id: 'opt_dip', tone: 'DIPLOMATIC', label: 'Transfer bütçemizi ve maaş dengemizi korumak adına doğru bir karardı.' },
      ],
    };
  }

  if (phase === 'PRE_MATCH') {
    const preQuestions = [
      `Hocam, ${context.opponentName} maçı öncesi taraftarlar büyük bir beklenti içinde. ${context.clubName} sahaya nasıl bir oyun planıyla çıkacak?`,
      `${context.opponentName} son haftalarda tehlikeli hücum geçişleri yapıyor. Savunma çizginizi ve pres şiddetinizi bu maça özel değiştirecek misiniz?`,
      `Hafta içi idmanlarda takımın hırsı dikkat çekti. ${context.opponentName} karşısında ilk 11'de sürpriz bir tercih görecek miyiz?`,
    ];
    return {
      id: `press_pre_${context.seasonNumber}_${context.week}_${qIdx}`,
      phase: 'PRE_MATCH',
      outlet: reporter.outlet,
      journalist: reporter.journalist,
      question: preQuestions[qIdx % preQuestions.length],
      options: [
        { id: 'opt_conf', tone: 'CONFIDENT', label: 'Kendi oyunumuzu dikte edip 3 puanı alacağız, kimseden çekinmiyoruz.' },
        { id: 'opt_humble', tone: 'HUMBLE', label: `${context.opponentName} güçlü bir rakip, disiplinli ve sabırlı oynamalıyız.` },
        { id: 'opt_press', tone: 'PRESSURE_OPP', label: 'Asıl baskı onların üzerinde. Bizim aç kadromuz sürpriz yapmaya hazır.' },
        { id: 'opt_dip', tone: 'DIPLOMATIC', label: 'Hafta boyunca taktiksel olarak çok iyi çalıştık, sahada cevabı vereceğiz.' },
      ],
    };
  }

  const scoreText = context.lastScore ?? '0-0';
  const resultLead =
    context.lastResult === 'W'
      ? `${context.opponentName} karşısında alınan ${scoreText} galibiyet`
      : context.lastResult === 'L'
        ? `${context.opponentName} karşısında yaşanan ${scoreText} mağlubiyet`
        : `${context.opponentName} ile ${scoreText} berabere kalınan mücadele`;

  const postQuestions = [
    `${resultLead} sonrası soyunma odasında atmosfer nasıl? Taraftarın ve yönetimin beklentilerine nasıl yanıt veriyorsunuz?`,
    `Hocam, ${resultLead} maçında yaptığınız taktik hamleler çok konuşuldu. Takımın sahadaki reaksiyonundan memnun musunuz?`,
  ];

  return {
    id: `press_post_${context.seasonNumber}_${context.week}_${qIdx}`,
    phase: 'POST_MATCH',
    outlet: reporter.outlet,
    journalist: reporter.journalist,
    question: postQuestions[qIdx % postQuestions.length],
    options: [
      { id: 'opt_conf', tone: 'CONFIDENT', label: 'Oyuncularımın mücadelesinden gurur duyuyorum, bu takım hedeflerine ulaşacak.' },
      { id: 'opt_humble', tone: 'HUMBLE', label: 'Eksiklerimizi gördük, sorumluluk tamamen bana ait. Daha çok çalışacağız.' },
      { id: 'opt_press', tone: 'PRESSURE_OPP', label: 'Hakem kararları ve maç içi sertlik tempomuzu bozdu ama biz yolumuza bakıyoruz.' },
      { id: 'opt_dip', tone: 'DIPLOMATIC', label: 'Önümüzde uzun bir maraton var, bir sonraki haftaya odaklanıyoruz.' },
    ],
  };
}

export function evaluatePressAnswer(
  mode: 'PRESET' | 'CUSTOM' | 'SKIP',
  payload: {
    tone?: 'CONFIDENT' | 'HUMBLE' | 'PRESSURE_OPP' | 'DIPLOMATIC';
    customText?: string;
    outlet: string;
    clubName: string;
  }
): PressAnswerImpact {
  if (mode === 'SKIP') {
    return {
      moraleDelta: -1,
      fanSupportDelta: -3,
      boardConfidenceDelta: -2,
      mediaRelationsDelta: -6,
      headline: `${payload.outlet}: ${payload.clubName} teknik direktörü basın toplantısını yanıtsız bıraktı!`,
      reactionSummary: 'Basın mensupları soğuk tepki gösterdi; medya ilişkileri gerildi.',
    };
  }

  if (mode === 'CUSTOM') {
    const text = (payload.customText ?? '').trim();
    const lower = text.toLowerCase();
    const isAggressive =
      lower.includes('hakem') || lower.includes('skandal') || lower.includes('rezalet') || lower.includes('istifa');
    const isPositive =
      lower.includes('taraftar') || lower.includes('şampiyon') || lower.includes('kazan') || lower.includes('gurur') || lower.includes('takım');

    if (isAggressive) {
      return {
        moraleDelta: 1,
        fanSupportDelta: 2,
        boardConfidenceDelta: -3,
        mediaRelationsDelta: -4,
        headline: `${payload.outlet} SON DAKİKA: "${text.slice(0, 72)}"`,
        reactionSummary: 'Sert açıklamanız gündeme oturdu; taraftar hareketlendi ancak yönetim temkinli.',
      };
    }
    if (isPositive) {
      return {
        moraleDelta: 3,
        fanSupportDelta: 4,
        boardConfidenceDelta: 2,
        mediaRelationsDelta: 4,
        headline: `${payload.outlet}: ${payload.clubName} cephesinden camiayı kenetleyen mesaj!`,
        reactionSummary: 'Özgün ve yapıcı açıklamanız soyunma odasında ve tribünlerde olumlu yankı buldu.',
      };
    }
    return {
      moraleDelta: 1,
      fanSupportDelta: 1,
      boardConfidenceDelta: 1,
      mediaRelationsDelta: 2,
      headline: `${payload.outlet}: "${text.slice(0, 72) || 'Maça odaklandık.'}"`,
      reactionSummary: 'Dengeli açıklamanız basın tarafından olumlu karşılandı.',
    };
  }

  switch (payload.tone) {
    case 'CONFIDENT':
      return {
        moraleDelta: 3,
        fanSupportDelta: 3,
        boardConfidenceDelta: 1,
        mediaRelationsDelta: 2,
        headline: `${payload.outlet}: ${payload.clubName} hocasından iddialı çıkış!`,
        reactionSummary: 'Özgüvenli duruşunuz takımı ateşledi ve taraftarı heyecanlandırdı.',
      };
    case 'HUMBLE':
      return {
        moraleDelta: 1,
        fanSupportDelta: 1,
        boardConfidenceDelta: 2,
        mediaRelationsDelta: 4,
        headline: `${payload.outlet}: ${payload.clubName} cephesinde ayakları yere basan açıklamalar`,
        reactionSummary: 'Alçakgönüllü yaklaşımınız yönetim ve spor medyasından tam not aldı.',
      };
    case 'PRESSURE_OPP':
      return {
        moraleDelta: 2,
        fanSupportDelta: 3,
        boardConfidenceDelta: -1,
        mediaRelationsDelta: -1,
        headline: `${payload.outlet}: Akıl oyunları başladı! ${payload.clubName} baskıyı rakibe yıktı`,
        reactionSummary: 'Psikolojik hamleniz manşetlere taşındı.',
      };
    default:
      return {
        moraleDelta: 1,
        fanSupportDelta: 1,
        boardConfidenceDelta: 2,
        mediaRelationsDelta: 3,
        headline: `${payload.outlet}: ${payload.clubName} cephesinden soğukkanlı değerlendirme`,
        reactionSummary: 'Diplomatik yanıtınız kulüp içi huzuru korudu.',
      };
  }
}

export interface HolidaySimInput {
  config: HolidayConfig;
  seasonNumber: number;
  currentWeek: number;
  leagueId: LeagueId;
  clubs: Club[];
  fixtures: Fixture[];
  worldLeagues?: Partial<Record<LeagueId, WorldLeagueBucket>>;
  activeLeagues?: LeagueId[];
  userClubId: string | null;
  tactics: TacticsConfig | null;
  staff: StaffMember[];
  manager?: ManagerProfile;
  licenseMode: LicenseMode;
  maxWeeksSafetyCap?: number;
}

export interface HolidaySimResult {
  leagueId: LeagueId;
  seasonNumber: number;
  currentWeek: number;
  clubs: Club[];
  fixtures: Fixture[];
  worldLeagues?: Partial<Record<LeagueId, WorldLeagueBucket>>;
  seasonHistoryAdded: SeasonHistoryEntry[];
  careerCompleted: boolean;
  sacked: boolean;
  sackedClubName?: string;
  sackingHeadline?: string;
  sackingBody?: string;
  matchesManagedAdded: number;
  winsAdded: number;
  reputationDelta: number;
  trophiesAdded: number;
  report: HolidaySummaryReport;
  inboxMessages: InboxMessage[];
}

export function runHolidaySimulation(input: HolidaySimInput): HolidaySimResult {
  const { config, staff, licenseMode } = input;
  let leagueId = input.leagueId;
  let activeUserClubId = input.userClubId;
  const assistant = getAssistantStaff(staff);
  const assistantTK = getAssistantTacticalKnowledge(staff);
  const assistantImpact = evaluateAssistantTacticalImpact(
    config.useCurrentTactics ? assistantTK : Math.max(40, assistantTK - 8)
  );

  let seasonNumber = input.seasonNumber;
  let currentWeek = input.currentWeek;
  let clubs = input.clubs.map((c) => ({ ...c, players: c.players.map((p) => ({ ...p })) }));
  let fixtures = input.fixtures.map((f) => ({ ...f }));
  let worldLeagues: Partial<Record<LeagueId, WorldLeagueBucket>> | undefined = input.worldLeagues
    ? Object.fromEntries(
        Object.entries(input.worldLeagues).map(([lid, state]) => [
          lid,
          state
            ? {
                clubs: state.clubs.map((c) => ({ ...c, players: c.players.map((p) => ({ ...p })) })),
                fixtures: state.fixtures.map((f) => ({ ...f })),
              }
            : state,
        ])
      )
    : undefined;

  const startedSeasonLabel = formatSeasonLabel(seasonNumber);
  const seasonHistoryAdded: SeasonHistoryEntry[] = [];
  const matchLogs: HolidayMatchSummary[] = [];
  const injuriesOccurred: string[] = [];
  const transfersHandled: string[] = [];
  const jobOffersReceived: string[] = [];
  const inboxMessages: InboxMessage[] = [];

  let wins = 0;
  let draws = 0;
  let losses = 0;
  let goalsFor = 0;
  let goalsAgainst = 0;
  let weeksSimulated = 0;
  let seasonsRolledOver = 0;
  let careerCompleted = false;
  let sacked = false;
  let sackedClubName: string | undefined;
  let sackingHeadline: string | undefined;
  let sackingBody: string | undefined;
  const startRep = input.manager?.reputation ?? 54;
  let runningRep = startRep;
  let runningWinStreak = 0;
  let idleUnemployedWeeks = 0;
  let trophiesAdded = 0;
  let stopReason = 'Tatil süresi tamamlandı.';

  let totalWeeksInLeague = getLeagueTotalWeeks(leagueId, clubs.length);
  const maxWeeks =
    config.mode === 'DAYS'
      ? Math.max(1, Math.ceil(config.days / 7))
      : config.mode === 'NEXT_MATCH'
        ? 1
        : config.mode === 'END_OF_SEASON'
          ? Math.max(1, totalWeeksInLeague - currentWeek + 1)
          : Math.min(input.maxWeeksSafetyCap ?? 16, 52);

  for (let step = 0; step < maxWeeks; step++) {
    if (careerCompleted || sacked) break;

    const seasonLabel = formatSeasonLabel(seasonNumber);
    const seedPrefix = `${WORLD_SEED}_hol_s${seasonNumber}_w${currentWeek}`;

    // Simulate all unplayed fixtures of currentWeek via full matchEngine (populates player goals, assists, yellow cards!)
    const statTotals = new Map<string, { goals: number; assists: number; yellowCards: number }>();
    type WeekMatchResult = { isHome: boolean; gf: number; ga: number; won: boolean; drew: boolean };
    const weekMatchHolder: { value: WeekMatchResult | null } = { value: null };

    fixtures = fixtures.map((f) => {
      if (f.week !== currentWeek || f.played) return f;
      const sim = simulateAiFixture(f, clubs, {
        userClubId: activeUserClubId,
        userTactics: config.useCurrentTactics ? input.tactics : undefined,
        userStrengthModifier: assistantImpact.strengthModifier,
      });
      sim.scorers.forEach((v, k) => {
        const cur = statTotals.get(k) ?? { goals: 0, assists: 0, yellowCards: 0 };
        statTotals.set(k, {
          goals: cur.goals + v.goals,
          assists: cur.assists + v.assists,
          yellowCards: cur.yellowCards + v.yellowCards,
        });
      });

      const simmed = sim.fixture;
      if (activeUserClubId && (simmed.homeClubId === activeUserClubId || simmed.awayClubId === activeUserClubId)) {
        const isHome = simmed.homeClubId === activeUserClubId;
        const gf = isHome ? simmed.homeGoals : simmed.awayGoals;
        const ga = isHome ? simmed.awayGoals : simmed.homeGoals;
        const oppId = isHome ? simmed.awayClubId : simmed.homeClubId;
        const myClubObj = clubs.find((c) => c.id === activeUserClubId);
        const oppClub = clubs.find((c) => c.id === oppId);
        const oppName = oppClub ? getClubDisplayName(oppClub, licenseMode) : oppId;
        const result: 'W' | 'D' | 'L' = gf > ga ? 'W' : gf < ga ? 'L' : 'D';
        if (result === 'W') {
          wins++;
          runningWinStreak++;
        } else if (result === 'D') {
          draws++;
          runningWinStreak = 0;
        } else {
          losses++;
          runningWinStreak = 0;
        }
        const matchRepDelta = calculateMatchReputationDelta({
          won: result === 'W',
          drew: result === 'D',
          goalDiff: gf - ga,
          myClubRep: myClubObj?.reputation ?? 65,
          oppClubRep: oppClub?.reputation ?? 65,
          isDerby: Boolean(isDerbyFixture(simmed.homeClubId, simmed.awayClubId)),
          currentRep: runningRep,
          newWinStreak: runningWinStreak,
        });
        runningRep = Math.max(25, Math.min(99, runningRep + matchRepDelta));
        goalsFor += gf;
        goalsAgainst += ga;
        weekMatchHolder.value = { isHome, gf, ga, won: result === 'W', drew: result === 'D' };

        matchLogs.push({
          week: currentWeek,
          seasonLabel,
          opponentName: oppName,
          isHome,
          goalsFor: gf,
          goalsAgainst: ga,
          result,
        });
      }
      return simmed;
    });

    const userWeekMatchResult = weekMatchHolder.value;

    // Apply player goals/assists/cards to all clubs
    clubs = clubs.map((c) => ({
      ...c,
      players: c.players.map((p) => {
        const st = statTotals.get(p.id);
        return st
          ? {
              ...p,
              goals: p.goals + st.goals,
              assists: p.assists + st.assists,
              yellowCards: p.yellowCards + st.yellowCards,
            }
          : p;
      }),
    }));

    // Advance active worldLeagues for this week so Ballon d'Or / European Golden Boot reflects real stats
    if (worldLeagues) {
      const targetLeagues = input.activeLeagues ?? (Object.keys(worldLeagues) as LeagueId[]);
      for (const lid of targetLeagues) {
        if (lid === leagueId) {
          worldLeagues[lid] = {
            clubs: clubs.map((c) => ({ ...c, players: c.players.map((p) => ({ ...p })) })),
            fixtures: fixtures.map((f) => ({ ...f, events: [] })),
          };
          continue;
        }
        const wl = worldLeagues[lid];
        if (!wl || wl.clubs.length === 0) continue;
        const wlWeeks = getLeagueTotalWeeks(lid, wl.clubs.length);
        if (currentWeek > wlWeeks) continue;
        const wlStats = new Map<string, { goals: number; assists: number; yellowCards: number }>();
        wl.fixtures = wl.fixtures.map((f) => {
          if (!f.played && f.week === currentWeek) {
            const sim = simulateAiFixture(f, wl.clubs);
            sim.scorers.forEach((v, k) => {
              const cur = wlStats.get(k) ?? { goals: 0, assists: 0, yellowCards: 0 };
              wlStats.set(k, {
                goals: cur.goals + v.goals,
                assists: cur.assists + v.assists,
                yellowCards: cur.yellowCards + v.yellowCards,
              });
            });
            return { ...sim.fixture, events: [] };
          }
          return f;
        });
        wl.clubs = wl.clubs.map((c) => ({
          ...c,
          players: c.players.map((p) => {
            const st = wlStats.get(p.id);
            return st
              ? {
                  ...p,
                  goals: p.goals + st.goals,
                  assists: p.assists + st.assists,
                  yellowCards: p.yellowCards + st.yellowCards,
                }
              : p;
          }),
        }));
      }
    }

    // Update user club finances, injuries, board confidence, and occasional transfer offer handling
    if (activeUserClubId) {
      const userClub = clubs.find((c) => c.id === activeUserClubId);
      if (userClub) {
        const curStandingsPre = computeStandings(clubs, fixtures);
        const rankPre = Math.max(1, curStandingsPre.findIndex((r) => r.clubId === userClub.id) + 1);
        if (userWeekMatchResult) {
          const gateRev = userWeekMatchResult.isHome
            ? Math.round(userClub.stadiumCapacity * 30 * (0.78 + createRng(`hgate:${seasonNumber}:${currentWeek}`)() * 0.18))
            : Math.round(userClub.stadiumCapacity * 5);
          const finBreakdown = computeWeeklyClubFinances(userClub, gateRev, leagueId, seasonNumber);
          userClub.cashBalance += gateRev - finBreakdown.netOperatingExpense;
          const confDelta = computeExpectationConfidenceDelta({
            club: userClub,
            rank: rankPre,
            totalClubs: clubs.length,
            won: userWeekMatchResult.won,
            drew: userWeekMatchResult.drew,
            goalDiff: userWeekMatchResult.gf - userWeekMatchResult.ga,
            isDerby: false,
          });
          userClub.boardConfidence = Math.max(0, Math.min(100, userClub.boardConfidence + confDelta));
        }

        for (const p of userClub.players) {
          if (p.injuredWeeks > 0) {
            p.injuredWeeks = Math.max(0, p.injuredWeeks - 1);
            if (p.injuredWeeks === 0) p.injuryName = null;
          }
          p.condition = Math.min(98, Math.max(68, p.condition + 4));
        }

        const activeInjuredNow = userClub.players.filter((p) => p.injuredWeeks > 0).length;
        const injRoll = deterministicUnitRandom(`${seedPrefix}_inj`);
        if (injRoll < 0.05 && activeInjuredNow < MAX_SQUAD_INJURIES_HARD && userClub.players.length > 0) {
          const victim = userClub.players[Math.floor(injRoll * 1000) % userClub.players.length];
          if (victim.injuredWeeks === 0) {
            const entry = pickWeightedInjuryEntry(injRoll / 0.05, 'MATCH');
            victim.injuredWeeks = entry.weeks;
            victim.injuryName = buildCausalInjuryDescription(entry, {
              context: 'MATCH',
              condition: victim.condition,
              pressing: 'MEDIUM',
            });
            injuriesOccurred.push(`${getPlayerDisplayName(victim, licenseMode)}: ${victim.injuryName} (${entry.weeks} hafta)`);
          }
        }

        const offerRoll = deterministicUnitRandom(`${seedPrefix}_offer`);
        if (offerRoll < 0.12 && userClub.players.length > 15) {
          const candidate = userClub.players[userClub.players.length - 1];
          const offerAmount = Math.round(candidate.marketValue * 1.15);
          if (config.transferPolicy === 'REJECT_ALL') {
            transfersHandled.push(
              `${getPlayerDisplayName(candidate, licenseMode)} için gelen teklif politika gereği reddedildi.`
            );
          } else if (config.transferPolicy === 'ACCEPT_SUITABLE') {
            userClub.cashBalance += offerAmount;
            userClub.transferBudget += Math.round(offerAmount * 0.7);
            userClub.players = userClub.players.filter((p) => p.id !== candidate.id);
            transfersHandled.push(
              `${getPlayerDisplayName(candidate, licenseMode)} uygun teklifle satıldı (+€${(offerAmount / 1_000_000).toFixed(1)}M).`
            );
          } else {
            transfersHandled.push(
              `${getPlayerDisplayName(candidate, licenseMode)} için teklif geldi (Manuel karar bekleniyor).`
            );
          }
        }

        // Board sacking evaluation during holiday
        const curStandings = computeStandings(clubs, fixtures);
        const rank = Math.max(1, curStandings.findIndex((r) => r.clubId === userClub.id) + 1);
        const managerNameStr = sanitizeNameValue(
          `${input.manager?.firstName ?? ''} ${input.manager?.lastName ?? ''}`,
          'Teknik Direktör'
        );
        const boardEval = evaluateBoardAndFinanceStatus({
          club: userClub,
          standingsRank: rank,
          totalClubs: clubs.length,
          matchesPlayedInLeague: matchLogs.length + (currentWeek - 1),
          wonLastMatch: userWeekMatchResult?.won,
          drewLastMatch: userWeekMatchResult?.drew,
          currentWeek,
          lastFinanceMeetingWeek: 9999, // defer crisis popup during automated holiday
          licenseMode,
          managerName: managerNameStr,
        });
        if (boardEval.isSacked) {
          sacked = true;
          sackedClubName = getClubDisplayName(userClub, licenseMode);
          sackingHeadline = boardEval.sackingHeadline;
          sackingBody = boardEval.sackingBody;
          userClub.boardConfidence = 55;
          activeUserClubId = null;
          runningRep = Math.max(25, runningRep - 6);
          inboxMessages.push(...boardEval.inboxMessages);
          weeksSimulated++;
          currentWeek++;
          stopReason = `${sackedClubName} yönetim kurulu görevden alma kararı aldığı için tatil sonlandırıldı.`;
          break;
        }
      }
    } else {
      idleUnemployedWeeks++;
      runningRep = computeUnemployedWeekReputation(runningRep, idleUnemployedWeeks);
    }

    // Job offer check
    if (config.returnOnJobOffer && activeUserClubId) {
      const jobRoll = deterministicUnitRandom(`${seedPrefix}_job`);
      if (jobRoll < 0.06 && clubs.length > 2) {
        const offeringClub = clubs[Math.floor(jobRoll * 1000) % clubs.length];
        if (offeringClub.id !== activeUserClubId) {
          const offerClubName = getClubDisplayName(offeringClub, licenseMode);
          jobOffersReceived.push(`${offerClubName} teknik direktörlük görüşmesi teklif etti.`);
          weeksSimulated++;
          currentWeek++;
          stopReason = `${offerClubName} kulübünden iş teklifi geldiği için tatil otomatik sonlandırıldı.`;
          break;
        }
      }
    }

    weeksSimulated++;
    currentWeek++;

    // End of season rollover check
    if (currentWeek > totalWeeksInLeague) {
      const rollover = advanceSeasonRollover({
        seasonNumber,
        leagueId,
        clubs,
        fixtures,
        worldLeagues,
        activeLeagues: input.activeLeagues,
        userClubId: activeUserClubId,
        manager: input.manager,
        licenseMode,
      });
      seasonHistoryAdded.push(rollover.historyEntry);
      if (rollover.historyEntry.trophiesWon.length > 0) {
        trophiesAdded += rollover.historyEntry.trophiesWon.length;
      }
      runningRep = Math.max(25, Math.min(99, runningRep + rollover.managerReputationDelta));
      inboxMessages.push(rollover.awardsInboxMessage, rollover.inboxMessage);
      if (rollover.promotionInboxMessage) {
        inboxMessages.push(rollover.promotionInboxMessage);
      }
      leagueId = rollover.nextLeagueId;
      clubs = rollover.updatedClubs;
      fixtures = rollover.nextFixtures;
      totalWeeksInLeague = getLeagueTotalWeeks(leagueId, clubs.length);
      if (rollover.updatedWorldLeagues) {
        worldLeagues = rollover.updatedWorldLeagues;
      }
      seasonNumber = rollover.nextSeasonNumber;
      seasonsRolledOver++;
      careerCompleted = rollover.careerCompleted;

      if (careerCompleted) {
        currentWeek = totalWeeksInLeague;
        stopReason = '30 sezonluk kariyer tamamlandığı için tatil sonlandırıldı.';
        break;
      } else {
        currentWeek = 1;
        if (config.mode === 'END_OF_SEASON') {
          stopReason = `${startedSeasonLabel} sezonu tamamlandı, Ballon d'Or ödülleri açıklandı ve ${formatSeasonLabel(seasonNumber)} sezonuna geçildi.`;
          break;
        }
      }
    }
  }

  const daysElapsed = config.mode === 'DAYS' ? Math.min(config.days, weeksSimulated * 7) : weeksSimulated * 7;
  const endedSeasonLabel = formatSeasonLabel(seasonNumber);

  const report: HolidaySummaryReport = {
    id: `holiday_${seasonNumber}_${currentWeek}_${weeksSimulated}`,
    startedSeasonLabel,
    endedSeasonLabel,
    daysElapsed,
    weeksSimulated,
    seasonsRolledOver,
    matchesPlayed: matchLogs.length,
    wins,
    draws,
    losses,
    goalsFor,
    goalsAgainst,
    matchLogs,
    injuriesOccurred,
    transfersHandled,
    jobOffersReceived,
    assistantName: assistant ? sanitizeNameValue(assistant.name, 'Geçici Yardımcı Antrenör') : 'Geçici Yardımcı Antrenör',
    assistantTacticalKnowledge: assistantTK,
    tacticalNote: assistantImpact.summaryTr,
    stopReason,
  };

  inboxMessages.push({
    id: `inbox_${report.id}`,
    week: currentWeek,
    sender: report.assistantName,
    senderRole: 'Asistan Menajer — Tatil Dönüş Raporu',
    subject: `Tatil Özeti: ${report.matchesPlayed} Maç (${wins}G ${draws}B ${losses}M)`,
    body: `${report.stopReason}\n\nGeçen Süre: ${report.daysElapsed} gün (${report.weeksSimulated} hafta)\nMaç Karnesi: ${wins} Galibiyet, ${draws} Beraberlik, ${losses} Mağlubiyet (${goalsFor}:${goalsAgainst})\nTaktik Notu: ${report.tacticalNote}${
      injuriesOccurred.length > 0 ? `\nSakatlıklar: ${injuriesOccurred.join(', ')}` : ''
    }${transfersHandled.length > 0 ? `\nTransfer Hareketleri: ${transfersHandled.join(' | ')}` : ''}`,
    category: 'HOLIDAY',
    read: false,
    urgent: true,
  });

  return {
    leagueId,
    seasonNumber,
    currentWeek,
    clubs,
    fixtures,
    worldLeagues,
    seasonHistoryAdded,
    careerCompleted,
    sacked,
    sackedClubName,
    sackingHeadline,
    sackingBody,
    matchesManagedAdded: matchLogs.length,
    winsAdded: wins,
    reputationDelta: runningRep - startRep,
    trophiesAdded,
    report,
    inboxMessages,
  };
}
