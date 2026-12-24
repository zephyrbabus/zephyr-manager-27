import { getLeagueMeta } from './database';
import { computeStandings, formatMoney, getClubDisplayName, getPlayerDisplayName, sanitizeNameValue } from './hardcoreRules';
import {
  AwardRecipient,
  Club,
  FinanceRecord,
  Fixture,
  InboxMessage,
  LeagueId,
  LicenseMode,
  ManagerProfile,
  SeasonAwardsSummary,
} from './types';

export interface BudgetReallocationResult {
  valid: boolean;
  reason?: string;
  transferBudget: number;
  wageBudgetWeekly: number;
  nextTransferBudget: number;
  nextWageBudgetWeekly: number;
  deltaTransfer: number;
  deltaWageWeekly: number;
}

/**
 * Reallocates funds between transfer budget and weekly wage budget using an annualized
 * 52-week conversion so total club financial capacity stays balanced.
 */
export function getBudgetReallocationBounds(club: Club): {
  minTransferBudget: number;
  maxTransferBudget: number;
  totalPool: number;
  minWageBudgetWeekly: number;
  committedWeeklyWages: number;
} {
  const currentWages = club.players.reduce((s, p) => s + p.weeklyWage, 0);
  const minWageBudgetWeekly = Math.max(40_000, Math.round(currentWages * 0.72));
  const totalPool = Math.max(
    minWageBudgetWeekly * 52,
    Math.round(club.transferBudget + club.wageBudgetWeekly * 52)
  );
  const maxTransferBudget = Math.max(0, totalPool - minWageBudgetWeekly * 52);
  return {
    minTransferBudget: 0,
    maxTransferBudget,
    totalPool,
    minWageBudgetWeekly,
    committedWeeklyWages: currentWages,
  };
}

export function reallocateClubBudget(club: Club, targetTransferBudget: number): BudgetReallocationResult {
  const bounds = getBudgetReallocationBounds(club);
  const clampedTransfer = Math.max(
    bounds.minTransferBudget,
    Math.min(bounds.maxTransferBudget, Math.round(targetTransferBudget / 25_000) * 25_000)
  );
  const nextWageWeekly = Math.max(
    bounds.minWageBudgetWeekly,
    Math.round((bounds.totalPool - clampedTransfer) / 52 / 1_000) * 1_000
  );

  return {
    valid: true,
    transferBudget: clampedTransfer,
    wageBudgetWeekly: nextWageWeekly,
    nextTransferBudget: clampedTransfer,
    nextWageBudgetWeekly: nextWageWeekly,
    deltaTransfer: clampedTransfer - club.transferBudget,
    deltaWageWeekly: nextWageWeekly - club.wageBudgetWeekly,
  };
}

export interface BoardAndFinanceEvalInput {
  club: Club;
  standingsRank: number;
  totalClubs: number;
  matchesPlayedInLeague: number;
  wonLastMatch?: boolean;
  drewLastMatch?: boolean;
  currentWeek: number;
  lastFinanceMeetingWeek?: number;
  licenseMode: LicenseMode;
  managerName: string;
}

export interface BoardAndFinanceEvalResult {
  isSacked: boolean;
  ultimatumTriggered: boolean;
  financialCrisisTriggered: boolean;
  crisisReasonTr: string;
  crisisReasonEn: string;
  inboxMessages: InboxMessage[];
  sackingHeadline?: string;
  sackingBody?: string;
}

/**
 * Evaluates board confidence (dismissal / ultimatum) and club financial health
 * (cash deficit or severe wage overrun -> emergency board meeting).
 */
export function evaluateBoardAndFinanceStatus(
  input: BoardAndFinanceEvalInput
): BoardAndFinanceEvalResult {
  const {
    club,
    standingsRank,
    totalClubs,
    matchesPlayedInLeague,
    wonLastMatch,
    drewLastMatch,
    currentWeek,
    lastFinanceMeetingWeek = -99,
    licenseMode,
    managerName,
  } = input;

  const clubName = getClubDisplayName(club, licenseMode);
  const safeManager = sanitizeNameValue(managerName, 'Teknik Direktör');
  const inboxMessages: InboxMessage[] = [];

  const lostLast = wonLastMatch === false && drewLastMatch === false;
  const bottomQuarter = standingsRank >= Math.max(3, Math.ceil(totalClubs * 0.78));

  // Dismissal condition: board confidence collapses below dismissal floor
  const isSacked =
    club.boardConfidence <= 12 ||
    (matchesPlayedInLeague >= 5 && lostLast && club.boardConfidence <= 18 && bottomQuarter) ||
    (matchesPlayedInLeague >= 8 && lostLast && club.boardConfidence <= 22 && standingsRank >= totalClubs - 1);

  if (isSacked) {
    const reasonText =
      club.cashBalance < -2_000_000
        ? 'hem saha sonuçlarındaki düşüş hem de derinleşen mali kriz'
        : `ligde ${standingsRank}. sırada kalınması ve yönetime olan güvenin %${club.boardConfidence} seviyesine gerilemesi`;

    const body = `Sayın ${safeManager},\n\n${clubName} Yönetim Kurulu olarak yaptığımız olağanüstü değerlendirme sonucunda, ${reasonText} nedeniyle teknik direktörlük görevinize son verilmesine oy birliğiyle karar verilmiştir.\n\nBugüne kadarki emekleriniz için teşekkür eder, kariyerinizin bundan sonraki döneminde başarılar dileriz.\n\n${clubName} Yönetim Kurulu`;

    inboxMessages.push({
      id: `inbox_sacked_${club.id}_${currentWeek}`,
      week: currentWeek,
      sender: `${clubName} Yönetim Kurulu`,
      senderRole: 'Resmi Fesih Bildirimi',
      subject: `GÖREVDEN ALINMA: ${clubName} ile Yollar Ayrıldı`,
      body,
      category: 'BOARD',
      read: false,
      urgent: true,
      actionLabel: 'İş Piyasasını İncele',
      targetScreen: 'JOB_MARKET',
    });

    return {
      isSacked: true,
      ultimatumTriggered: false,
      financialCrisisTriggered: false,
      crisisReasonTr: '',
      crisisReasonEn: '',
      inboxMessages,
      sackingHeadline: `SON DAKİKA: ${clubName}, ${safeManager} ile yollarını ayırdı!`,
      sackingBody: `${clubName} yönetimi son haftalardaki puan kayıpları ve düşen güven endeksi (%${club.boardConfidence}) sonrası teknik direktörün görevine son verdi.`,
    };
  }

  let ultimatumTriggered = false;
  if (club.boardConfidence <= 28 && lostLast) {
    ultimatumTriggered = true;
    inboxMessages.push({
      id: `inbox_ultimatum_${club.id}_${currentWeek}`,
      week: currentWeek,
      sender: `${clubName} Başkanı`,
      senderRole: 'Acil Yönetim Uyarısı',
      subject: `SON UYARI: Yönetim Güveni Kritik Seviyede (%${club.boardConfidence})`,
      body: `Sayın ${safeManager},\n\nTakımın ligdeki (${standingsRank}. sıra) performansı yönetim kurulunu ciddi şekilde endişelendiriyor. Önümüzdeki maçlarda acil galibiyet serisi bekliyoruz; aksi halde görev değişimi kaçınılmaz olacaktır.`,
      category: 'BOARD',
      read: false,
      urgent: true,
      actionLabel: 'Taktikleri Düzenle',
      targetScreen: 'TACTICS',
    });
  }

  const weeklyWages = club.players.reduce((s, p) => s + p.weeklyWage, 0);
  const severeCashDeficit = club.cashBalance < -Math.max(1_000_000, Math.round(club.transferBudget * 0.25));
  const severeWageOverrun =
    weeklyWages > club.wageBudgetWeekly * 1.15 && club.cashBalance < weeklyWages * 6;
  const cooldownMet = currentWeek - lastFinanceMeetingWeek >= 4;
  const financialCrisisTriggered = (severeCashDeficit || severeWageOverrun) && cooldownMet;

  let crisisReasonTr = '';
  let crisisReasonEn = '';
  if (financialCrisisTriggered) {
    crisisReasonTr = severeCashDeficit
      ? `${clubName} kulüp kasası ${formatMoney(club.cashBalance)} seviyesine geriledi. Yönetim Kurulu acil mali kurtarma toplantısı talep ediyor.`
      : `Haftalık maaş yükü (${formatMoney(weeklyWages)}) belirlenen tavanı (${formatMoney(club.wageBudgetWeekly)}) %15'in üzerinde aştı ve nakit rezerv eriyor.`;
    crisisReasonEn = severeCashDeficit
      ? `${clubName} cash balance dropped to ${formatMoney(club.cashBalance)}. The Board demands an emergency financial meeting.`
      : `Weekly wage bill (${formatMoney(weeklyWages)}) exceeds cap (${formatMoney(club.wageBudgetWeekly)}) by over 15% while reserves are low.`;

    inboxMessages.push({
      id: `inbox_fin_crisis_${club.id}_${currentWeek}`,
      week: currentWeek,
      sender: 'Mali İşler Direktörü',
      senderRole: clubName,
      subject: 'ACİL MALİ TOPLANTI: Kasa & FFP Uyarısı',
      body: `${crisisReasonTr}\n\nYönetimle yapacağınız mali kriz görüşmesinde kemer sıkma, acil kredi veya sportif başarı taahhüdü seçeneklerinden birini belirlemeniz gerekiyor.`,
      category: 'BOARD',
      read: false,
      urgent: true,
      actionLabel: 'Finansı İncele',
      targetScreen: 'FINANCE',
    });
  }

  return {
    isSacked: false,
    ultimatumTriggered,
    financialCrisisTriggered,
    crisisReasonTr,
    crisisReasonEn,
    inboxMessages,
  };
}

export type FinancialCrisisChoice = 'AUSTERITY' | 'EMERGENCY_LOAN' | 'SPORTING_PROMISE';

export interface FinancialCrisisResolution {
  updatedClub: Club;
  moraleDelta: number;
  financeRecord: FinanceRecord | null;
  inboxMessage: InboxMessage;
  summaryTr: string;
  summaryEn: string;
}

export function resolveFinancialCrisisChoice(
  club: Club,
  choice: FinancialCrisisChoice,
  currentWeek: number,
  licenseMode: LicenseMode
): FinancialCrisisResolution {
  const clubName = getClubDisplayName(club, licenseMode);

  if (choice === 'AUSTERITY') {
    const shifted = Math.max(750_000, Math.round(club.transferBudget * 0.45));
    const newTransfer = Math.max(0, club.transferBudget - shifted);
    const updatedClub: Club = {
      ...club,
      transferBudget: newTransfer,
      cashBalance: club.cashBalance + shifted,
      boardConfidence: Math.min(100, club.boardConfidence + 5),
      players: club.players.map((p) => ({
        ...p,
        morale: Math.max(20, p.morale - 2),
      })),
    };
    return {
      updatedClub,
      moraleDelta: -2,
      financeRecord: {
        id: `fin_austerity_${currentWeek}_${club.id}`,
        week: currentWeek,
        category: 'SPONSOR',
        description: 'Yönetim Kemer Sıkma Paketi (Transfer → Kasa)',
        amount: shifted,
      },
      inboxMessage: {
        id: `inbox_crisis_ok_${currentWeek}`,
        week: currentWeek,
        sender: `${clubName} Yönetim Kurulu`,
        senderRole: 'Mali Mutabakat',
        subject: 'Kemer Sıkma Paketi Onaylandı',
        body: `Transfer bütçesinden ${formatMoney(shifted)} kulüp kasasına aktarıldı. Yönetim mali disiplininizi takdir etti (+5 Yönetim Güveni).`,
        category: 'BOARD',
        read: false,
      },
      summaryTr: `Kemer sıkma planıyla kasaya ${formatMoney(shifted)} nakit aktarıldı (+5 Güven).`,
      summaryEn: `Austerity plan shifted ${formatMoney(shifted)} into club cash (+5 Board Confidence).`,
    };
  }

  if (choice === 'EMERGENCY_LOAN') {
    const deficitNeeded = club.cashBalance < 0 ? Math.abs(club.cashBalance) + 2_000_000 : 2_500_000;
    const injection = Math.max(2_000_000, Math.min(18_000_000, Math.round(deficitNeeded)));
    const nextTransfer = Math.max(0, Math.round(club.transferBudget * 0.72));
    const updatedClub: Club = {
      ...club,
      cashBalance: club.cashBalance + injection,
      transferBudget: nextTransfer,
      boardConfidence: Math.max(5, club.boardConfidence - 6),
    };
    return {
      updatedClub,
      moraleDelta: 0,
      financeRecord: {
        id: `fin_loan_${currentWeek}_${club.id}`,
        week: currentWeek,
        category: 'SPONSOR',
        description: 'Başkanlık Acil Finansman Desteği',
        amount: injection,
      },
      inboxMessage: {
        id: `inbox_crisis_loan_${currentWeek}`,
        week: currentWeek,
        sender: `${clubName} Başkanı`,
        senderRole: 'Acil Nakit Desteği',
        subject: `Acil Kredi Sağlandı (+${formatMoney(injection)})`,
        body: `Kulüp başkanı kasaya ${formatMoney(injection)} acil kaynak aktardı ancak transfer bütçesi %28 daraltıldı ve yönetim güveni (-6) düştü.`,
        category: 'BOARD',
        read: false,
      },
      summaryTr: `Başkanlık desteğiyle ${formatMoney(injection)} nakit sağlandı (-6 Güven).`,
      summaryEn: `Emergency board injection added ${formatMoney(injection)} (-6 Confidence).`,
    };
  }

  // SPORTING_PROMISE
  const updatedClub: Club = {
    ...club,
    boardConfidence: Math.max(5, club.boardConfidence - 4),
    players: club.players.map((p) => ({
      ...p,
      morale: Math.min(100, p.morale + 3),
    })),
  };
  return {
    updatedClub,
    moraleDelta: 3,
    financeRecord: null,
    inboxMessage: {
      id: `inbox_crisis_promise_${currentWeek}`,
      week: currentWeek,
      sender: `${clubName} Yönetim Kurulu`,
      senderRole: 'Sportif Taahhüt',
      subject: 'Yönetim Süre Tanıdı: Saha Sonuçları Bekleniyor',
      body: `Bütçeye dokunulmadı; ancak yönetim önümüzdeki haftalarda gişe ve galibiyet primleriyle kasanın toparlanmasını şart koştu. Takım morali +3 arttı.`,
      category: 'BOARD',
      read: false,
    },
    summaryTr: 'Mevcut bütçe korundu; yönetim acil galibiyet bekliyor (+3 Moral, -4 Güven).',
    summaryEn: 'Budgets preserved; board expects immediate wins (+3 Morale, -4 Confidence).',
  };
}

export interface ComputeSeasonAwardsInput {
  seasonNumber: number;
  seasonLabel: string;
  primaryLeagueId: LeagueId;
  clubs: Club[];
  fixtures: Fixture[];
  worldLeagues?: Partial<Record<LeagueId, { clubs: Club[]; fixtures: Fixture[] }>>;
  manager: ManagerProfile;
  userClubId: string | null;
  licenseMode: LicenseMode;
}

/**
 * Computes Ballon d'Or Top 3, European Golden Boot, League Golden Boot, Golden Boy (U21),
 * Yashin Trophy (GK), and Manager of the Year across all active leagues.
 */
export function computeSeasonAwards(input: ComputeSeasonAwardsInput): {
  summary: SeasonAwardsSummary;
  inboxMessage: InboxMessage;
} {
  const {
    seasonNumber,
    seasonLabel,
    primaryLeagueId,
    clubs,
    fixtures,
    worldLeagues,
    manager,
    userClubId,
    licenseMode,
  } = input;

  type Candidate = {
    playerId: string;
    name: string;
    clubName: string;
    leagueName: string;
    ovr: number;
    age: number;
    positionGroup: string;
    goals: number;
    assists: number;
    ballonScore: number;
    gkScore: number;
  };

  const primaryStandings = computeStandings(clubs, fixtures);
  const primaryRankMap = new Map<string, number>();
  primaryStandings.forEach((row, idx) => primaryRankMap.set(row.clubId, idx + 1));

  const seenPlayerIds = new Set<string>();
  const allCandidates: Candidate[] = [];
  const primaryCandidates: Candidate[] = [];

  const collectLeague = (
    lid: LeagueId,
    leagueClubs: Club[],
    leagueFixtures: Fixture[],
    isPrimary: boolean
  ) => {
    const meta = getLeagueMeta(lid);
    const st = isPrimary ? primaryStandings : computeStandings(leagueClubs, leagueFixtures);
    const rankMap = new Map<string, number>();
    st.forEach((r, idx) => rankMap.set(r.clubId, idx + 1));
    const prestigeBonus =
      lid === 'PREMIER_LEAGUE' || lid === 'LA_LIGA'
        ? 14
        : lid === 'SERIE_A' || lid === 'BUNDESLIGA' || lid === 'LIGUE_1'
          ? 12
          : lid === 'SUPER_LIG' || lid === 'EREDIVISIE' || lid === 'LIGA_PORTUGAL'
            ? 9
            : 5;

    for (const club of leagueClubs) {
      const rank = rankMap.get(club.id) ?? leagueClubs.length;
      const teamBonus = Math.max(0, 14 - rank * 1.4);
      const clubDisplayName = getClubDisplayName(club, licenseMode);

      for (const p of club.players) {
        if (seenPlayerIds.has(p.id)) continue;
        seenPlayerIds.add(p.id);

        const playerName = getPlayerDisplayName(p, licenseMode);
        const posMult =
          p.positionGroup === 'GK' ? 1.12 : p.positionGroup === 'DEF' ? 1.15 : 1.0;
        const ballonScore =
          p.ovr * 1.35 * posMult +
          p.goals * 2.6 +
          p.assists * 1.9 +
          teamBonus +
          prestigeBonus +
          (p.ovr >= 86 ? 6 : 0);

        const row = st.find((r) => r.clubId === club.id);
        const ga = row?.ga ?? 40;
        const gkScore = p.ovr * 1.5 - ga * 0.45 + teamBonus + prestigeBonus;

        const cand: Candidate = {
          playerId: p.id,
          name: playerName,
          clubName: clubDisplayName,
          leagueName: meta.shortName,
          ovr: p.ovr,
          age: p.age,
          positionGroup: p.positionGroup,
          goals: p.goals,
          assists: p.assists,
          ballonScore: Math.round(ballonScore * 10) / 10,
          gkScore: Math.round(gkScore * 10) / 10,
        };
        allCandidates.push(cand);
        if (isPrimary) primaryCandidates.push(cand);
      }
    }
  };

  collectLeague(primaryLeagueId, clubs, fixtures, true);
  if (worldLeagues) {
    for (const [lid, state] of Object.entries(worldLeagues)) {
      if (lid === primaryLeagueId || !state || !state.clubs?.length) continue;
      collectLeague(lid as LeagueId, state.clubs, state.fixtures ?? [], false);
    }
  }

  const byBallon = [...allCandidates].sort((a, b) => b.ballonScore - a.ballonScore || b.goals - a.goals || b.ovr - a.ovr);
  const byGoalsGlobal = [...allCandidates].sort((a, b) => b.goals - a.goals || b.assists - a.assists || b.ovr - a.ovr);
  const byGoalsLeague = [...primaryCandidates].sort((a, b) => b.goals - a.goals || b.assists - a.assists || b.ovr - a.ovr);
  const u21 = allCandidates.filter((c) => c.age <= 21);
  const byGoldenBoy = (u21.length > 0 ? [...u21] : [...allCandidates]).sort(
    (a, b) => b.ballonScore - a.ballonScore || b.ovr - a.ovr
  );
  const gks = allCandidates.filter((c) => c.positionGroup === 'GK');
  const byYashin = (gks.length > 0 ? [...gks] : [...allCandidates]).sort(
    (a, b) => b.gkScore - a.gkScore || b.ovr - a.ovr
  );

  const toRecipient = (c: Candidate | undefined): AwardRecipient =>
    c
      ? {
          playerId: c.playerId,
          name: c.name,
          clubName: c.clubName,
          leagueName: c.leagueName,
          ovr: c.ovr,
          goals: c.goals,
          assists: c.assists,
          score: c.ballonScore,
        }
      : { name: 'Belirlenmedi', clubName: '—', ovr: 75, goals: 0, assists: 0 };

  const ballonDorTop3 = byBallon.slice(0, 3).map(toRecipient);
  const goldenBoot = toRecipient(byGoalsGlobal[0]);
  const leagueGoldenBoot = toRecipient(byGoalsLeague[0] ?? byGoalsGlobal[0]);
  const goldenBoy = toRecipient(byGoldenBoy[0]);
  const yashinTrophy = toRecipient(byYashin[0]);

  const championRow = primaryStandings[0];
  const championClub = clubs.find((c) => c.id === championRow?.clubId) ?? clubs[0];
  const championName = championClub ? getClubDisplayName(championClub, licenseMode) : 'Şampiyon';
  const userWonTitle = Boolean(userClubId && championClub && championClub.id === userClubId);
  const safeManager = sanitizeNameValue(`${manager.firstName ?? ''} ${manager.lastName ?? ''}`, 'Başarılı Teknik Direktör');
  const managerOfYear = {
    name: userWonTitle ? safeManager : `${championName} Teknik Direktörü`,
    clubName: championName,
    points: championRow?.points ?? 0,
  };

  const summary: SeasonAwardsSummary = {
    seasonNumber,
    seasonLabel,
    ballonDorTop3,
    goldenBoot,
    leagueGoldenBoot,
    goldenBoy,
    yashinTrophy,
    managerOfYear,
  };

  const b1 = ballonDorTop3[0];
  const b2 = ballonDorTop3[1];
  const b3 = ballonDorTop3[2];

  const inboxMessage: InboxMessage = {
    id: `inbox_awards_${seasonNumber}_${primaryLeagueId}`,
    week: 1,
    sender: 'FIFA & France Football Ödül Komitesi',
    senderRole: `${seasonLabel} Sezon Sonu Galası`,
    subject: `BALLON D'OR & SEZON ÖDÜLLERİ (${seasonLabel}): ${b1?.name ?? 'Kazanan'}`,
    body: [
      `${seasonLabel} sezonu küresel futbol ödülleri açıklandı!`,
      '',
      `1. BALLON D'OR (ALTIN TOP): ${b1?.name} (${b1?.clubName} · ${b1?.leagueName}) — OVR ${b1?.ovr} | ${b1?.goals}G ${b1?.assists}A`,
      b2 ? `   2. Sıra: ${b2.name} (${b2.clubName}) — ${b2.goals}G ${b2.assists}A` : '',
      b3 ? `   3. Sıra: ${b3.name} (${b3.clubName}) — ${b3.goals}G ${b3.assists}A` : '',
      '',
      `AVRUPA ALTIN AYAKKABI: ${goldenBoot.name} (${goldenBoot.clubName} · ${goldenBoot.leagueName}) — ${goldenBoot.goals} Gol`,
      `LİG GOL KRALI (${getLeagueMeta(primaryLeagueId).shortName}): ${leagueGoldenBoot.name} (${leagueGoldenBoot.clubName}) — ${leagueGoldenBoot.goals} Gol`,
      `GOLDEN BOY (U21): ${goldenBoy.name} (${goldenBoy.clubName}) — OVR ${goldenBoy.ovr} (${goldenBoy.goals}G ${goldenBoy.assists}A)`,
      `YASHIN KUPASI (YILIN KALECİSİ): ${yashinTrophy.name} (${yashinTrophy.clubName}) — OVR ${yashinTrophy.ovr}`,
      `YILIN TEKNİK DİREKTÖRÜ: ${managerOfYear.name} (${managerOfYear.clubName} · ${managerOfYear.points} Puan)`,
    ]
      .filter(Boolean)
      .join('\n'),
    category: 'SEASON',
    read: false,
    urgent: true,
    starred: true,
    actionLabel: 'Başarım & Ödül Arşivini Aç',
    targetScreen: 'ALBUM_ACHIEVEMENTS',
  };

  return { summary, inboxMessage };
}
