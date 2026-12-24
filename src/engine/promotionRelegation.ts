import { createClubsForLeague, getLeagueMeta } from './database';
import { getClubDisplayName } from './hardcoreRules';
import { createRng } from './rng';
import {
  Club,
  Fixture,
  InboxMessage,
  LeagueId,
  LicenseMode,
  SeasonMovementItem,
  StandingRow,
  UserMovementSummary,
  WORLD_SEED,
} from './types';

export interface WorldLeagueSnapshot {
  clubs: Club[];
  fixtures: Fixture[];
}

export interface PromotionRelegationInput {
  seasonNumber: number;
  primaryLeagueId: LeagueId;
  primaryClubs: Club[];
  primaryStandings: StandingRow[];
  worldLeagues?: Partial<Record<LeagueId, WorldLeagueSnapshot>>;
  userClubId: string | null;
  licenseMode: LicenseMode;
}

export interface PromotionRelegationOutput {
  nextLeagueId: LeagueId;
  updatedPrimaryClubs: Club[];
  updatedWorldLeagues: Partial<Record<LeagueId, WorldLeagueSnapshot>>;
  movements: SeasonMovementItem[];
  userMovement: UserMovementSummary | null;
  userManagerRepDelta: number;
  inboxMessage: InboxMessage | null;
}

const TURKISH_PYRAMID_LEAGUES: LeagueId[] = [
  'SUPER_LIG',
  'TR_1_LIG',
  'TR_2_LIG_BEYAZ',
  'TR_2_LIG_KIRMIZI',
  'TR_3_LIG_1',
  'TR_3_LIG_2',
  'TR_3_LIG_3',
];

const ENGLISH_PYRAMID_LEAGUES: LeagueId[] = ['PREMIER_LEAGUE', 'EFL_CHAMPIONSHIP'];

function isTurkishPyramid(leagueId: LeagueId): boolean {
  return TURKISH_PYRAMID_LEAGUES.includes(leagueId);
}

function isEnglishPyramid(leagueId: LeagueId): boolean {
  return ENGLISH_PYRAMID_LEAGUES.includes(leagueId);
}

function isInactiveClub(c: Club): boolean {
  return c.clubStatus === 'WITHDRAWN_RELEGATED' || c.clubStatus === 'RELEGATED_AMATEUR';
}

function computeSnapshotTable(clubs: Club[], fixtures: Fixture[]): Club[] {
  const hasPlayed = fixtures.some((f) => f.played);
  if (!hasPlayed) {
    return [...clubs].sort((a, b) => {
      const ai = isInactiveClub(a) ? 1 : 0;
      const bi = isInactiveClub(b) ? 1 : 0;
      if (ai !== bi) return ai - bi;
      return b.reputation - a.reputation || a.id.localeCompare(b.id);
    });
  }

  const map = new Map<string, { pts: number; gd: number; gf: number }>();
  clubs.forEach((c) => map.set(c.id, { pts: 0, gd: 0, gf: 0 }));

  for (const f of fixtures) {
    if (!f.played) continue;
    const h = map.get(f.homeClubId);
    const a = map.get(f.awayClubId);
    if (!h || !a) continue;
    h.gf += f.homeGoals;
    a.gf += f.awayGoals;
    h.gd += f.homeGoals - f.awayGoals;
    a.gd += f.awayGoals - f.homeGoals;
    if (f.homeGoals > f.awayGoals) h.pts += 3;
    else if (f.homeGoals < f.awayGoals) a.pts += 3;
    else {
      h.pts += 1;
      a.pts += 1;
    }
  }

  return [...clubs].sort((a, b) => {
    const ai = isInactiveClub(a) ? 1 : 0;
    const bi = isInactiveClub(b) ? 1 : 0;
    if (ai !== bi) return ai - bi;
    const sa = map.get(a.id)!;
    const sb = map.get(b.id)!;
    return sb.pts - sa.pts || sb.gd - sa.gd || sb.gf - sa.gf || b.reputation - a.reputation;
  });
}

function clubStrengthScore(club: Club): number {
  const top11 = [...club.players].sort((a, b) => b.ovr - a.ovr).slice(0, 11);
  const avgOvr = top11.length > 0 ? top11.reduce((s, p) => s + p.ovr, 0) / top11.length : 65;
  return avgOvr * 0.72 + club.reputation * 0.28;
}

function runPlayOffBracket(contenders: Club[], seedKey: string): Club | null {
  if (contenders.length === 0) return null;
  if (contenders.length === 1) return contenders[0];
  const rng = createRng(seedKey);

  const playTie = (a: Club, b: Club, seedBonusA: number): Club => {
    const scoreA = clubStrengthScore(a) + seedBonusA + (rng() - 0.5) * 9;
    const scoreB = clubStrengthScore(b) + (rng() - 0.5) * 9;
    return scoreA >= scoreB ? a : b;
  };

  if (contenders.length === 4) {
    const sf1 = playTie(contenders[0], contenders[3], 1.5);
    const sf2 = playTie(contenders[1], contenders[2], 0.8);
    return playTie(sf1, sf2, 0);
  }

  if (contenders.length === 5) {
    // Format: 4 vs 7, 5 vs 6 -> winner vs winner -> against highest-seeded 3rd
    const qf1 = playTie(contenders[1], contenders[4], 1.2);
    const qf2 = playTie(contenders[2], contenders[3], 0.8);
    const semiWinner = playTie(qf1, qf2, 0.4);
    return playTie(contenders[0], semiWinner, 1.8);
  }

  // Fallback knockout chain
  let winner = contenders[0];
  for (let i = 1; i < contenders.length; i++) {
    winner = playTie(winner, contenders[i], 0.5);
  }
  return winner;
}

function getPromotionExpectation(targetLeagueId: LeagueId): string {
  if (targetLeagueId === 'PREMIER_LEAGUE' || targetLeagueId === 'SUPER_LIG') {
    return 'Yeni Yükselen: Ligde Kalıcılık';
  }
  if (targetLeagueId === 'TR_1_LIG') {
    return '1. Lig’de Kalıcılık & İstikrar';
  }
  return 'Yeni Ligde Kalıcılık';
}

function getRelegationExpectation(targetLeagueId: LeagueId): string {
  if (targetLeagueId === 'TR_1_LIG' || targetLeagueId === 'EFL_CHAMPIONSHIP') {
    return 'Play-Off ve Üst Lige Dönüş';
  }
  if (targetLeagueId === 'TR_2_LIG_BEYAZ' || targetLeagueId === 'TR_2_LIG_KIRMIZI') {
    return 'Üst Sıralar & 1. Lig’e Dönüş';
  }
  return 'Grup Şampiyonluğu & Yeniden Yapılanma';
}

function getPromotionBonus(targetLeagueId: LeagueId): number {
  switch (targetLeagueId) {
    case 'PREMIER_LEAGUE':
      return 16_000_000;
    case 'SUPER_LIG':
      return 3_500_000;
    case 'TR_1_LIG':
      return 850_000;
    case 'TR_2_LIG_BEYAZ':
    case 'TR_2_LIG_KIRMIZI':
      return 320_000;
    default:
      return 1_000_000;
  }
}

function getRelegationParachute(targetLeagueId: LeagueId): number {
  switch (targetLeagueId) {
    case 'EFL_CHAMPIONSHIP':
      return 7_500_000;
    case 'TR_1_LIG':
      return 1_200_000;
    case 'TR_2_LIG_BEYAZ':
    case 'TR_2_LIG_KIRMIZI':
      return 350_000;
    default:
      return 150_000;
  }
}

function migrateClub(club: Club, targetLeagueId: LeagueId, kind: 'PROMOTED' | 'RELEGATED'): Club {
  if (kind === 'PROMOTED') {
    const bonus = getPromotionBonus(targetLeagueId);
    return {
      ...club,
      leagueId: targetLeagueId,
      reputation: Math.min(97, Math.max(42, club.reputation + 2)),
      boardExpectation: getPromotionExpectation(targetLeagueId),
      boardConfidence: Math.min(90, Math.max(68, club.boardConfidence + 6)),
      cashBalance: club.cashBalance + bonus,
      transferBudget: club.transferBudget + Math.round(bonus * 0.45),
    };
  }

  const parachute = getRelegationParachute(targetLeagueId);
  return {
    ...club,
    leagueId: targetLeagueId,
    reputation: Math.max(38, club.reputation - 2),
    boardExpectation: getRelegationExpectation(targetLeagueId),
    boardConfidence: Math.max(45, Math.min(72, club.boardConfidence - 5)),
    cashBalance: club.cashBalance + parachute,
    transferBudget: Math.max(120_000, Math.round(club.transferBudget * 0.65)),
  };
}

export function resolvePromotionAndRelegation(
  input: PromotionRelegationInput
): PromotionRelegationOutput {
  const { seasonNumber, primaryLeagueId, primaryClubs, primaryStandings, userClubId, licenseMode } = input;

  const workingWorld: Partial<Record<LeagueId, WorldLeagueSnapshot>> = {};
  if (input.worldLeagues) {
    for (const [k, v] of Object.entries(input.worldLeagues)) {
      if (v && v.clubs.length > 0) {
        workingWorld[k as LeagueId] = {
          clubs: v.clubs.map((c) => ({ ...c })),
          fixtures: v.fixtures,
        };
      }
    }
  }
  workingWorld[primaryLeagueId] = {
    clubs: primaryClubs.map((c) => ({ ...c })),
    fixtures: workingWorld[primaryLeagueId]?.fixtures ?? [],
  };

  const ensureLeaguePool = (leagues: LeagueId[]) => {
    for (const lid of leagues) {
      if (!workingWorld[lid] || workingWorld[lid]!.clubs.length === 0) {
        workingWorld[lid] = {
          clubs: createClubsForLeague(lid),
          fixtures: [],
        };
      }
    }
  };

  const runTurkishPyramid =
    isTurkishPyramid(primaryLeagueId) ||
    TURKISH_PYRAMID_LEAGUES.some((lid) => Boolean(workingWorld[lid]?.clubs.length));
  const runEnglishPyramid =
    isEnglishPyramid(primaryLeagueId) ||
    (Boolean(workingWorld.PREMIER_LEAGUE?.clubs.length) &&
      Boolean(workingWorld.EFL_CHAMPIONSHIP?.clubs.length));

  if (runTurkishPyramid) ensureLeaguePool(TURKISH_PYRAMID_LEAGUES);
  if (runEnglishPyramid) ensureLeaguePool(ENGLISH_PYRAMID_LEAGUES);

  const getRanked = (lid: LeagueId): Club[] => {
    const snap = workingWorld[lid]!;
    if (lid === primaryLeagueId && primaryStandings.length > 0 && primaryStandings.some((s) => s.played > 0)) {
      const ordered: Club[] = [];
      for (const row of primaryStandings) {
        const match = snap.clubs.find((c) => c.id === row.clubId);
        if (match) ordered.push(match);
      }
      for (const c of snap.clubs) {
        if (!ordered.some((x) => x.id === c.id)) ordered.push(c);
      }
      return ordered;
    }
    return computeSnapshotTable(snap.clubs, snap.fixtures);
  };

  const clubTransfers = new Map<string, { from: LeagueId; to: LeagueId; kind: 'PROMOTED' | 'RELEGATED'; viaPlayOff: boolean }>();
  const movements: SeasonMovementItem[] = [];
  let userStaySurvivalPenalty = false;

  const scheduleMove = (
    club: Club | undefined,
    from: LeagueId,
    to: LeagueId,
    kind: 'PROMOTED' | 'RELEGATED',
    viaPlayOff = false
  ) => {
    if (!club) return;
    clubTransfers.set(club.id, { from, to, kind, viaPlayOff });
  };

  // -----------------------------------------------------------------------
  // 1. TURKISH 4-TIER PYRAMID (SL <-> 1. Lig <-> 2. Lig B/K <-> 3. Lig 1/2/3)
  // -----------------------------------------------------------------------
  if (runTurkishPyramid) {
    const sl = getRanked('SUPER_LIG');
    const tr1 = getRanked('TR_1_LIG');
    const tr2b = getRanked('TR_2_LIG_BEYAZ');
    const tr2k = getRanked('TR_2_LIG_KIRMIZI');
    const tr3g1 = getRanked('TR_3_LIG_1');
    const tr3g2 = getRanked('TR_3_LIG_2');
    const tr3g3 = getRanked('TR_3_LIG_3');

    // Süper Lig (18) bottom 3 <-> 1. Lig (20) top 2 + Play-Off (3-7)
    const slDown = sl.slice(-3);
    const tr1Direct = tr1.slice(0, 2);
    const tr1Po = runPlayOffBracket(tr1.slice(2, 7), `${WORLD_SEED}_po_tr1_s${seasonNumber}`);
    const tr1Up = tr1Po ? [...tr1Direct, tr1Po] : tr1Direct;

    slDown.forEach((c) => scheduleMove(c, 'SUPER_LIG', 'TR_1_LIG', 'RELEGATED'));
    tr1Direct.forEach((c) => scheduleMove(c, 'TR_1_LIG', 'SUPER_LIG', 'PROMOTED', false));
    if (tr1Po) scheduleMove(tr1Po, 'TR_1_LIG', 'SUPER_LIG', 'PROMOTED', true);

    movements.push({
      fromLeagueId: 'TR_1_LIG',
      toLeagueId: 'SUPER_LIG',
      promotedNames: tr1Up.map((c) => getClubDisplayName(c, licenseMode)),
      relegatedNames: slDown.map((c) => getClubDisplayName(c, licenseMode)),
      playOffWinnerName: tr1Po ? getClubDisplayName(tr1Po, licenseMode) : undefined,
    });

    // 1. Lig (20) bottom 4 <-> 2. Lig Beyaz (#1 + PO #2-6) & Kırmızı (#1 + PO #2-6)
    const tr1Down = tr1.slice(-4);
    const tr2bChamp = tr2b[0];
    const tr2bPo = runPlayOffBracket(tr2b.slice(1, 6), `${WORLD_SEED}_po_tr2b_s${seasonNumber}`);
    const tr2kChamp = tr2k[0];
    const tr2kPo = runPlayOffBracket(tr2k.slice(1, 6), `${WORLD_SEED}_po_tr2k_s${seasonNumber}`);

    tr1Down.forEach((c, idx) =>
      scheduleMove(c, 'TR_1_LIG', idx % 2 === 0 ? 'TR_2_LIG_BEYAZ' : 'TR_2_LIG_KIRMIZI', 'RELEGATED')
    );
    scheduleMove(tr2bChamp, 'TR_2_LIG_BEYAZ', 'TR_1_LIG', 'PROMOTED', false);
    if (tr2bPo) scheduleMove(tr2bPo, 'TR_2_LIG_BEYAZ', 'TR_1_LIG', 'PROMOTED', true);
    scheduleMove(tr2kChamp, 'TR_2_LIG_KIRMIZI', 'TR_1_LIG', 'PROMOTED', false);
    if (tr2kPo) scheduleMove(tr2kPo, 'TR_2_LIG_KIRMIZI', 'TR_1_LIG', 'PROMOTED', true);

    const upToTr1 = [tr2bChamp, tr2bPo, tr2kChamp, tr2kPo].filter(Boolean) as Club[];
    movements.push({
      fromLeagueId: 'TR_2_LIG_BEYAZ',
      toLeagueId: 'TR_1_LIG',
      promotedNames: upToTr1.map((c) => getClubDisplayName(c, licenseMode)),
      relegatedNames: tr1Down.map((c) => getClubDisplayName(c, licenseMode)),
      playOffWinnerName: [tr2bPo, tr2kPo]
        .filter(Boolean)
        .map((c) => getClubDisplayName(c!, licenseMode))
        .join(' & '),
    });

    // 2. Lig Beyaz (bottom 3) + 2. Lig Kırmızı (bottom 3) = 6 <-> 3. Lig 1/2/3 (#1 + PO #2-5 = 6)
    const tr2bDown = tr2b.slice(-3);
    const tr2kDown = tr2k.slice(-3);
    const allTr2Down = [...tr2bDown, ...tr2kDown];
    const targetTr3Groups: LeagueId[] = ['TR_3_LIG_1', 'TR_3_LIG_2', 'TR_3_LIG_3'];

    allTr2Down.forEach((c, idx) => {
      const fromLid: LeagueId = idx < 3 ? 'TR_2_LIG_BEYAZ' : 'TR_2_LIG_KIRMIZI';
      const toGroup = targetTr3Groups[idx % 3];
      scheduleMove(c, fromLid, toGroup, 'RELEGATED');
    });

    const g1Champ = tr3g1[0];
    const g1Po = runPlayOffBracket(tr3g1.slice(1, 5), `${WORLD_SEED}_po_tr3g1_s${seasonNumber}`);
    const g2Champ = tr3g2[0];
    const g2Po = runPlayOffBracket(tr3g2.slice(1, 5), `${WORLD_SEED}_po_tr3g2_s${seasonNumber}`);
    const g3Champ = tr3g3[0];
    const g3Po = runPlayOffBracket(tr3g3.slice(1, 5), `${WORLD_SEED}_po_tr3g3_s${seasonNumber}`);

    // 3 promoted to Beyaz, 3 promoted to Kırmızı (exact 18-club parity in all 5 leagues!)
    scheduleMove(g1Champ, 'TR_3_LIG_1', 'TR_2_LIG_BEYAZ', 'PROMOTED', false);
    if (g1Po) scheduleMove(g1Po, 'TR_3_LIG_1', 'TR_2_LIG_KIRMIZI', 'PROMOTED', true);
    scheduleMove(g2Champ, 'TR_3_LIG_2', 'TR_2_LIG_KIRMIZI', 'PROMOTED', false);
    if (g2Po) scheduleMove(g2Po, 'TR_3_LIG_2', 'TR_2_LIG_BEYAZ', 'PROMOTED', true);
    scheduleMove(g3Champ, 'TR_3_LIG_3', 'TR_2_LIG_BEYAZ', 'PROMOTED', false);
    if (g3Po) scheduleMove(g3Po, 'TR_3_LIG_3', 'TR_2_LIG_KIRMIZI', 'PROMOTED', true);

    const upToTr2 = [g1Champ, g1Po, g2Champ, g2Po, g3Champ, g3Po].filter(Boolean) as Club[];
    movements.push({
      fromLeagueId: 'TR_3_LIG_1',
      toLeagueId: 'TR_2_LIG_BEYAZ',
      promotedNames: upToTr2.map((c) => getClubDisplayName(c, licenseMode)),
      relegatedNames: allTr2Down.map((c) => getClubDisplayName(c, licenseMode)),
      playOffWinnerName: [g1Po, g2Po, g3Po]
        .filter(Boolean)
        .map((c) => getClubDisplayName(c!, licenseMode))
        .join(' · '),
    });

    if (userClubId) {
      for (const [lid, ranked] of [
        ['TR_3_LIG_1', tr3g1],
        ['TR_3_LIG_2', tr3g2],
        ['TR_3_LIG_3', tr3g3],
      ] as Array<[LeagueId, Club[]]>) {
        if (primaryLeagueId === lid && ranked.slice(-3).some((c) => c.id === userClubId)) {
          userStaySurvivalPenalty = true;
        }
      }
    }
  }

  // -----------------------------------------------------------------------
  // 2. ENGLISH 2-TIER PYRAMID (Premier League <-> EFL Championship)
  // -----------------------------------------------------------------------
  if (runEnglishPyramid) {
    const pl = getRanked('PREMIER_LEAGUE');
    const chp = getRanked('EFL_CHAMPIONSHIP');

    const plDown = pl.slice(-3);
    const chpDirect = chp.slice(0, 2);
    const chpPo = runPlayOffBracket(chp.slice(2, 6), `${WORLD_SEED}_po_chp_s${seasonNumber}`);
    const chpUp = chpPo ? [...chpDirect, chpPo] : chpDirect;

    plDown.forEach((c) => scheduleMove(c, 'PREMIER_LEAGUE', 'EFL_CHAMPIONSHIP', 'RELEGATED'));
    chpDirect.forEach((c) => scheduleMove(c, 'EFL_CHAMPIONSHIP', 'PREMIER_LEAGUE', 'PROMOTED', false));
    if (chpPo) scheduleMove(chpPo, 'EFL_CHAMPIONSHIP', 'PREMIER_LEAGUE', 'PROMOTED', true);

    movements.push({
      fromLeagueId: 'EFL_CHAMPIONSHIP',
      toLeagueId: 'PREMIER_LEAGUE',
      promotedNames: chpUp.map((c) => getClubDisplayName(c, licenseMode)),
      relegatedNames: plDown.map((c) => getClubDisplayName(c, licenseMode)),
      playOffWinnerName: chpPo ? getClubDisplayName(chpPo, licenseMode) : undefined,
    });
  }

  // Apply all scheduled transfers to workingWorld cleanly
  const movedClubObjects = new Map<string, { targetLeague: LeagueId; club: Club }>();
  for (const [lidKey, bucket] of Object.entries(workingWorld)) {
    const lid = lidKey as LeagueId;
    if (!bucket) continue;
    const retained: Club[] = [];
    for (const c of bucket.clubs) {
      const move = clubTransfers.get(c.id);
      if (move && move.from === lid) {
        movedClubObjects.set(c.id, {
          targetLeague: move.to,
          club: migrateClub(c, move.to, move.kind),
        });
      } else {
        retained.push(c);
      }
    }
    workingWorld[lid] = { clubs: retained, fixtures: bucket.fixtures };
  }

  movedClubObjects.forEach(({ targetLeague, club }) => {
    const targetBucket = workingWorld[targetLeague];
    if (targetBucket) {
      targetBucket.clubs.push(club);
    }
  });

  // Resolve user club outcome
  let nextLeagueId: LeagueId = primaryLeagueId;
  let userMovement: UserMovementSummary | null = null;
  let userManagerRepDelta = 0;

  if (userClubId) {
    const move = clubTransfers.get(userClubId);
    if (move) {
      nextLeagueId = move.to;
      const fromMeta = getLeagueMeta(move.from);
      const toMeta = getLeagueMeta(move.to);
      if (move.kind === 'PROMOTED') {
        userManagerRepDelta = move.viaPlayOff ? 7 : 5;
        userMovement = {
          status: 'PROMOTED',
          fromLeagueId: move.from,
          toLeagueId: move.to,
          viaPlayOff: move.viaPlayOff,
          headline: move.viaPlayOff
            ? `Play-Off Şampiyonu olarak ${toMeta.name} Bileti!`
            : `${toMeta.name}’e Yükseldiniz!`,
          detail: `${fromMeta.shortName} sezonunu başarıyla tamamlayarak ${
            move.viaPlayOff ? 'Play-Off finalini kazanıp ' : 'doğrudan '
          }${toMeta.name}’e yükseldiniz. TV yayın geliri ve yükselme bütçesi kulüp kasasına aktarıldı.`,
        };
      } else {
        userManagerRepDelta = -5;
        userMovement = {
          status: 'RELEGATED',
          fromLeagueId: move.from,
          toLeagueId: move.to,
          viaPlayOff: false,
          headline: `${fromMeta.shortName} Küme Düşme (${toMeta.shortName})`,
          detail: `Sezonu düşme hattında tamamlayarak ${toMeta.name}’e düştünüz. Yeni sezonda yeniden yükselme mücadelesi vereceksiniz.`,
        };
      }
    } else if (userStaySurvivalPenalty) {
      userManagerRepDelta = -2;
      const curMeta = getLeagueMeta(primaryLeagueId);
      userMovement = {
        status: 'STAYED',
        fromLeagueId: primaryLeagueId,
        toLeagueId: primaryLeagueId,
        viaPlayOff: false,
        headline: `${curMeta.shortName} Kümede Kalma Barajı`,
        detail: `Sezonu alt sıralarda bitirdiniz ancak yönetim ek bütçe ile kümede kalmayı başardı. Yeni sezon öncesi itibar kaybı yaşandı.`,
      };
    }
  }

  const updatedPrimaryClubs = workingWorld[nextLeagueId]?.clubs ?? primaryClubs;

  let inboxMessage: InboxMessage | null = null;
  if (movements.length > 0) {
    const lines = movements.map((m) => {
      const fromS = getLeagueMeta(m.fromLeagueId).shortName;
      const toS = getLeagueMeta(m.toLeagueId).shortName;
      return `• ${fromS} -> ${toS} Yükselenler: ${m.promotedNames.join(', ')}${
        m.playOffWinnerName ? ` (Play-Off: ${m.playOffWinnerName})` : ''
      }\n  Düşenler (${toS} -> ${fromS}): ${m.relegatedNames.join(', ')}`;
    });

    inboxMessage = {
      id: `inbox_promo_rel_${seasonNumber}_${nextLeagueId}`,
      week: 1,
      sender: 'Lig Federasyonu',
      senderRole: 'Resmi Statü & Tescil Kurulu',
      subject:
        userMovement && userMovement.status !== 'STAYED'
          ? userMovement.headline
          : `Sezon Sonu Yükselme & Küme Düşme Raporu`,
      body: `${userMovement ? `${userMovement.detail}\n\n` : ''}${lines.join('\n\n')}`,
      category: 'SEASON',
      read: false,
      urgent: Boolean(userMovement && userMovement.status !== 'STAYED'),
      actionLabel: 'Yeni Lig Tablosunu Gör',
      targetScreen: 'STANDINGS',
    };
  }

  return {
    nextLeagueId,
    updatedPrimaryClubs,
    updatedWorldLeagues: workingWorld,
    movements,
    userMovement,
    userManagerRepDelta,
    inboxMessage,
  };
}
