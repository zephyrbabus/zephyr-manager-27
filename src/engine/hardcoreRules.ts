import { appStorage } from './appStorage';
import { createRng } from './rng';
import {
  AchievementDef,
  Club,
  Fixture,
  InboxMessage,
  LeagueId,
  LicenseMode,
  ManagerPersonality,
  ManagerProfile,
  MarketListing,
  Player,
  PlayerRole,
  PressQuestion,
  PressingIntensity,
  SaveSlotSummary,
  ScoutReport,
  StaffMember,
  StandingRow,
  TacticsConfig,
  TacticalStyleId,
  TeamTalkPhase,
  TeamTalkResult,
  TeamTalkTone,
  TrainingPlan,
  TransferListingType,
  TransferNegotiation,
} from './types';
import { getPlayerNegotiationPersonality } from './soulAndBalanceEngine';
export {
  INJURY_CATALOG,
  MAX_SQUAD_INJURIES_SOFT,
  MAX_SQUAD_INJURIES_HARD,
  pickWeightedInjuryEntry,
  buildCausalInjuryDescription,
  calculateMatchInjuryProbability,
  stepPlayerFatigueAndInjury,
  applyWeeklyTeamTraining,
  evaluateMedicalIntervention,
} from './injuryEngine';

export function validateLicenseCode(input: string): boolean {
  return input.trim().toUpperCase() === 'ZEPHYR-FULL';
}

export function getClubDisplayName(club: Club, mode: LicenseMode): string {
  return mode === 'FULL_LICENSE' ? club.realName : club.fictionalName;
}

export function getClubShortName(club: Club, mode: LicenseMode): string {
  return mode === 'FULL_LICENSE' ? club.realShort : club.fictionalShort;
}

export function getStadiumDisplayName(club: Club, mode: LicenseMode): string {
  return mode === 'FULL_LICENSE' ? club.stadiumReal : club.stadiumFictional;
}

export function sanitizeNameValue(
  raw: string | undefined | null,
  fallback = 'Oyuncu'
): string {
  if (typeof raw !== 'string') return fallback;
  const cleaned = raw
    .replace(/\b(undefined|null|NaN)\b/gi, '')
    .replace(/\s+/g, ' ')
    .trim();
  if (!cleaned) return fallback;
  return cleaned;
}

export function getStaffDisplayName(staff: StaffMember, mode: LicenseMode): string {
  const realClean = sanitizeNameValue(staff.name, 'Teknik Personel');
  const fictClean = sanitizeNameValue(staff.fictionalName, realClean);
  return mode === 'FULL_LICENSE' ? realClean : fictClean;
}

export function getPlayerDisplayName(player: Player, mode: LicenseMode): string {
  const realClean = sanitizeNameValue(player.realName, '');
  const fictClean = sanitizeNameValue(player.fictionalName, '');
  if (mode === 'FULL_LICENSE') {
    return realClean || fictClean || `Oyuncu #${player.shirtNumber ?? 1}`;
  }
  return fictClean || realClean || `Oyuncu #${player.shirtNumber ?? 1}`;
}

/**
 * Computes tactical role compatibility penalty when a player is placed out of position.
 */
export function getRoleCompatibility(
  naturalRole: PlayerRole,
  assignedRole: PlayerRole,
  secondaryRoles?: PlayerRole[]
): number {
  if (naturalRole === assignedRole) return 1.0;
  if (naturalRole === 'GK' || assignedRole === 'GK') return 0.32;

  const pairMatch = (a: PlayerRole, b: PlayerRole) =>
    (naturalRole === a && assignedRole === b) || (naturalRole === b && assignedRole === a);

  let base = 0.65;

  if (pairMatch('LB', 'LWB') || pairMatch('RB', 'RWB') || pairMatch('LW', 'LM') || pairMatch('RW', 'RM')) {
    base = 0.96;
  } else if (pairMatch('LWB', 'LM') || pairMatch('RWB', 'RM')) {
    base = 0.95;
  } else if (
    pairMatch('LB', 'LM') ||
    pairMatch('RB', 'RM') ||
    pairMatch('LWB', 'LW') ||
    pairMatch('RWB', 'RW')
  ) {
    base = 0.91;
  } else if (pairMatch('CDM', 'CM') || pairMatch('CM', 'CAM') || pairMatch('LM', 'RM') || pairMatch('LW', 'RW')) {
    base = 0.9;
  } else {
    const defRoles: PlayerRole[] = ['LB', 'LWB', 'CB', 'RB', 'RWB'];
    const midRoles: PlayerRole[] = ['CDM', 'CM', 'LM', 'RM', 'CAM'];
    const fwdRoles: PlayerRole[] = ['LW', 'RW', 'ST'];

    const sameBand =
      (defRoles.includes(naturalRole) && defRoles.includes(assignedRole)) ||
      (midRoles.includes(naturalRole) && midRoles.includes(assignedRole)) ||
      (fwdRoles.includes(naturalRole) && fwdRoles.includes(assignedRole));

    if (sameBand) {
      if (
        (naturalRole === 'CB' && (assignedRole === 'LWB' || assignedRole === 'RWB')) ||
        (assignedRole === 'CB' && (naturalRole === 'LWB' || naturalRole === 'RWB'))
      ) {
        base = 0.84;
      } else if (
        (naturalRole === 'CDM' && (assignedRole === 'LM' || assignedRole === 'RM')) ||
        (assignedRole === 'CDM' && (naturalRole === 'LM' || naturalRole === 'RM'))
      ) {
        base = 0.82;
      } else {
        base = 0.88;
      }
    } else if (
      pairMatch('CDM', 'CB') ||
      pairMatch('CAM', 'LW') ||
      pairMatch('CAM', 'RW') ||
      pairMatch('LB', 'LW') ||
      pairMatch('RB', 'RW')
    ) {
      base = 0.85;
    } else if (pairMatch('ST', 'CAM') || pairMatch('ST', 'LM') || pairMatch('ST', 'RM')) {
      base = 0.8;
    }
  }

  if (secondaryRoles?.includes(assignedRole)) {
    return Math.max(base, 0.94);
  }
  return base;
}

/**
 * Evaluates effective tactical match strength (Hardcore: poor tactics or tired players crash rating).
 */
export function calculateTacticalStrength(
  club: Club,
  tactics: TacticsConfig,
  opponentTactics?: TacticsConfig
): {
  overall: number;
  attack: number;
  midfield: number;
  defense: number;
  chemistryPenalty: number;
  warnings: string[];
} {
  const warnings: string[] = [];
  let sumEffective = 0;
  let atkSum = 0;
  let atkCount = 0;
  let midSum = 0;
  let midCount = 0;
  let defSum = 0;
  let defCount = 0;
  let outOfPosCount = 0;
  let lowStaminaCount = 0;

  const safeSlots = Array.isArray(tactics?.slots) ? tactics.slots : [];
  const safePlayers = Array.isArray(club?.players) ? club.players : [];

  for (const slot of safeSlots) {
    const player = safePlayers.find((p) => p.id === slot.playerId);
    if (!player || player.injuredWeeks > 0) {
      sumEffective += 35;
      warnings.push(`Eksik/Sakat oyuncu (${slot.role})`);
      continue;
    }

    const compat = getRoleCompatibility(player.naturalRole, slot.role, player.secondaryRoles);
    if (compat < 0.75) outOfPosCount++;

    // Condition penalty is punishing in Hardcore mode
    const fatigueFactor = player.condition < 60 ? 0.72 : player.condition < 75 ? 0.87 : 0.96 + (player.condition - 75) * 0.002;
    if (player.condition < 65) lowStaminaCount++;

    const effectiveOvr = player.ovr * compat * fatigueFactor;
    sumEffective += effectiveOvr;

    if (slot.z > 0.2) {
      atkSum += effectiveOvr;
      atkCount++;
    } else if (slot.z > -0.3) {
      midSum += effectiveOvr;
      midCount++;
    } else {
      defSum += effectiveOvr;
      defCount++;
    }
  }

  if (outOfPosCount > 0) {
    warnings.push(`${outOfPosCount} oyuncu doğal mevkisinin çok dışında!`);
  }
  if (lowStaminaCount >= 3) {
    warnings.push(`${lowStaminaCount} ilk 11 oyuncusu yorgun (sakatlık riski yüksek).`);
  }

  let baseOverall = sumEffective / 11;

  if (tactics.defensiveLine > 75 && tactics.pressing === 'LOW') {
    baseOverall -= 4.0; // Tactical blunder: high line with no pressing!
    warnings.push('Taktik Hata: Baskısız yüksek savunma hattı arkaya koşulara açık!');
  }

  // Tactical style synergy & opponent counter-style modifiers
  const myStyle: TacticalStyleId = tactics.tacticalStyle ?? 'CUSTOM';
  const oppStyle: TacticalStyleId = opponentTactics?.tacticalStyle ?? 'CUSTOM';
  if (myStyle === 'GEGENPRESS' && lowStaminaCount >= 2) {
    baseOverall -= 1.8;
    warnings.push('Gegenpress için kadro kondisyonu düşük — ikinci yarıda pres düşebilir.');
  }
  if ((myStyle === 'TIKI_TAKA' || myStyle === 'VERTICAL_TIKI_TAKA') && tactics.tempo === 'SLOW' && myStyle === 'VERTICAL_TIKI_TAKA') {
    baseOverall -= 0.8;
  }
  if (opponentTactics) {
    if (tactics.mentality === 'ALL_OUT' && opponentTactics.mentality === 'DEFENSIVE' && opponentTactics.tempo === 'FAST') {
      baseOverall -= 3.5; // Vulnerable to fast counter-attacks
      warnings.push('Rakip hızlı kontra ile yüksek savunma hattınızı cezalandırabilir.');
    }
    if ((myStyle === 'TIKI_TAKA' || myStyle === 'CONTROL_POSSESSION') && (oppStyle === 'FAST_COUNTER' || oppStyle === 'LOW_BLOCK_PRESS')) {
      baseOverall -= 0.6;
    } else if (myStyle === 'VERTICAL_TIKI_TAKA' && (oppStyle === 'CATENACCIO' || oppStyle === 'LOW_BLOCK_PRESS')) {
      baseOverall += 1.1; // Vertical passing breaks deep blocks
    } else if (myStyle === 'GEGENPRESS' && (oppStyle === 'TIKI_TAKA' || oppStyle === 'CONTROL_POSSESSION')) {
      baseOverall += 1.2; // Pressing disrupts patient buildup
    } else if ((myStyle === 'FAST_COUNTER' || myStyle === 'STRUCTURED_COUNTER') && (oppStyle === 'GEGENPRESS' || oppStyle === 'WING_PLAY')) {
      baseOverall += 1.0; // Space behind aggressive press/overlapping fullbacks
    } else if (myStyle === 'CATENACCIO' && oppStyle === 'DIRECT_LONG_BALL') {
      baseOverall += 0.9;
    } else if (myStyle === 'WING_PLAY' && oppStyle === 'CATENACCIO') {
      baseOverall += 0.8; // Width stretches narrow backlines
    }
  }

  return {
    overall: Math.round(baseOverall * 10) / 10,
    attack: atkCount > 0 ? Math.round((atkSum / atkCount) * 10) / 10 : 65,
    midfield: midCount > 0 ? Math.round((midSum / midCount) * 10) / 10 : 65,
    defense: defCount > 0 ? Math.round((defSum / defCount) * 10) / 10 : 65,
    chemistryPenalty: outOfPosCount * 2.5,
    warnings,
  };
}

/**
 * Hardcore Transfer Negotiation AI:
 * - NEVER accepts on Round 1!
 * - Selling clubs demand 120% - 155% of market value.
 * - Walks out if insulted (< 85% of market value).
 */
export interface TransferOfferOptions {
  targetClub?: Club;
  targetLeagueId?: LeagueId;
  signingBonus?: number;
  agentFeePct?: number;
  swapPlayer?: Player | null;
  sellOnPct?: number;
  releaseClause?: number | null;
  goalBonus?: number;
}

export function evaluateSwapPlayerValuation(
  swapPlayer: Player | null | undefined,
  targetPlayer: Player
): number {
  if (!swapPlayer) return 0;
  const ageFactor = swapPlayer.age <= 24 ? 1.05 : swapPlayer.age >= 31 ? 0.72 : 0.92;
  const roleBonus =
    swapPlayer.positionGroup === targetPlayer.positionGroup ? 1.04 : 0.88;
  return Math.max(150_000, Math.round(swapPlayer.marketValue * ageFactor * roleBonus));
}

const LEAGUE_PRESTIGE_SCORE: Record<LeagueId, number> = {
  PREMIER_LEAGUE: 90,
  LA_LIGA: 87,
  SERIE_A: 84,
  BUNDESLIGA: 84,
  LIGUE_1: 82,
  SAUDI_PRO_LEAGUE: 79,
  LIGA_PORTUGAL: 79,
  EREDIVISIE: 78,
  SUPER_LIG: 77,
  BELGIAN_PRO_LEAGUE: 75,
  MLS: 75,
  EFL_CHAMPIONSHIP: 71,
  TR_1_LIG: 62,
  TR_2_LIG_BEYAZ: 50,
  TR_2_LIG_KIRMIZI: 50,
  TR_3_LIG_1: 42,
  TR_3_LIG_2: 42,
  TR_3_LIG_3: 42,
};

export function computeAgentFeeAmount(
  baseFee: number,
  offeredWage: number,
  signingBonus: number,
  agentFeePct: number
): number {
  if (agentFeePct <= 0) return 0;
  const contractBasis = Math.max(baseFee, offeredWage * 14) + signingBonus;
  return Math.round((contractBasis * agentFeePct) / 100);
}

/**
 * Hardcore Transfer Negotiation AI:
 * - NEVER accepts on Round 1!
 * - Selling clubs demand 120% - 155% of market value.
 * - Free agents evaluate League Prestige + Club Reputation and demand signing bonuses + agent commission %.
 * - Walks out if insulted (< 85% of market value or league prestige mismatch).
 */
export function evaluateTransferOffer(
  negotiation: TransferNegotiation,
  offerAmount: number,
  offeredWage: number,
  buyerBudget: number,
  buyerWageCap: number,
  buyerCurrentWeeklyWages: number,
  managerPersonality: ManagerPersonality = 'TACTICIAN',
  options?: TransferOfferOptions
): TransferNegotiation {
  const isFreeAgent = negotiation.listingType === 'FREE_AGENT';
  const effectiveFee = isFreeAgent ? 0 : offerAmount;
  const signingBonus = Math.max(0, options?.signingBonus ?? 0);
  const agentFeePct = Math.max(0, options?.agentFeePct ?? 0);
  const swapPlayer = !isFreeAgent && negotiation.listingType === 'TRANSFER' ? options?.swapPlayer ?? null : null;
  const swapValuation = evaluateSwapPlayerValuation(swapPlayer, negotiation.targetPlayer);
  const sellOnPct = !isFreeAgent && negotiation.listingType === 'TRANSFER' ? Math.max(0, Math.min(40, options?.sellOnPct ?? 0)) : 0;
  const releaseClause = options?.releaseClause && options.releaseClause > 0 ? Math.round(options.releaseClause) : null;
  const goalBonus = Math.max(0, options?.goalBonus ?? 0);

  const agentFeeAmount = computeAgentFeeAmount(effectiveFee, offeredWage, signingBonus, agentFeePct);
  const totalUpfrontCost = effectiveFee + signingBonus + agentFeeAmount;

  const clausePayload = {
    swapPlayerId: swapPlayer ? swapPlayer.id : null,
    swapPlayerValuation: swapValuation,
    sellOnPct,
    releaseClause,
    goalBonus,
  };

  if (totalUpfrontCost > buyerBudget) {
    return {
      ...negotiation,
      ...clausePayload,
      currentOffer: effectiveFee,
      offeredWage,
      signingBonus,
      agentFeePct,
      agentFeeAmount,
      clubMessage: `Yönetim Kurulu Bütçe Engeli: Bonservis + imza parası + temsilci payı toplamı (${formatMoney(totalUpfrontCost)}) transfer bütçesini aşıyor!`,
    };
  }

  if (buyerCurrentWeeklyWages + offeredWage > buyerWageCap) {
    return {
      ...negotiation,
      ...clausePayload,
      currentOffer: effectiveFee,
      offeredWage,
      signingBonus,
      agentFeePct,
      agentFeeAmount,
      clubMessage: 'Maaş Tavanı İhlali: Haftalık maaş bütçeniz bu kontratı karşılamıyor!',
    };
  }

  const nextRound = negotiation.round + 1;
  const negotiatorDiscount = managerPersonality === 'NEGOTIATOR' ? 0.93 : 1.0;
  const pers = getPlayerNegotiationPersonality(
    negotiation.targetPlayer,
    options?.targetClub?.reputation
  );
  const persWageMult =
    pers.trait === 'MONEY_DRIVEN'
      ? 1.04
      : pers.trait === 'TROPHY_HUNTER'
        ? (options?.targetClub?.reputation ?? 75) >= 78
          ? 0.88
          : 1.03
        : pers.trait === 'MINUTES_SEEKER'
          ? 0.95
          : 1.0;

  // Player demands slightly higher wage if release clause is very high relative to valuation
  const releaseClauseWageMultiplier =
    releaseClause !== null && releaseClause < negotiation.targetPlayer.marketValue * 1.4
      ? 0.94
      : releaseClause !== null && releaseClause > negotiation.targetPlayer.marketValue * 2.5
      ? 1.08
      : 1.0;
  // Goal bonus slightly softens base weekly wage requirement
  const goalBonusWageCredit = Math.min(offeredWage * 0.14, Math.round(goalBonus * 0.18));

  // FREE AGENT NEGOTIATION: Checks League Prestige, Club Reputation, Wage, Signing Bonus & Agent Commission %
  if (isFreeAgent) {
    if (options?.targetClub || options?.targetLeagueId) {
      const leaguePrestige = LEAGUE_PRESTIGE_SCORE[options.targetLeagueId ?? options.targetClub?.leagueId ?? 'SUPER_LIG'];
      const clubRep = options.targetClub?.reputation ?? leaguePrestige;
      const combinedPrestige = Math.round(leaguePrestige * 0.5 + clubRep * 0.5) + pers.prestigeBonusThreshold;
      const ovr = negotiation.targetPlayer.ovr;

      if (
        (ovr >= 78 && combinedPrestige < 65) ||
        (ovr >= 74 && leaguePrestige <= 55) ||
        ovr - combinedPrestige > 11
      ) {
        return {
          ...negotiation,
          ...clausePayload,
          round: nextRound,
          currentOffer: 0,
          offeredWage,
          signingBonus,
          agentFeePct,
          agentFeeAmount,
          refusalReason: 'PRESTIGE_MISMATCH',
          status: 'REJECTED_WALKED',
          clubMessage: `Menajer teklifi dinlemeden masadan kalktı: "${negotiation.targetPlayer.realName} (${pers.labelTr}) bu lig seviyesine ve kulüp prestijine imza atmayı düşünmüyor."`,
        };
      }
    }

    const prestigeTax = options?.targetClub && options.targetClub.reputation < negotiation.targetPlayer.ovr ? 1.18 : 1.0;
    const targetWage = Math.round(
      negotiation.targetPlayer.weeklyWage * 1.15 * prestigeTax * negotiatorDiscount * releaseClauseWageMultiplier * persWageMult
    );
    const hasAgentControls = options !== undefined && (options.signingBonus !== undefined || options.agentFeePct !== undefined);
    const requiredSigningBonus = hasAgentControls
      ? Math.round(
          Math.max(45_000, negotiation.targetPlayer.weeklyWage * 3.5) *
            negotiatorDiscount *
            (pers.trait === 'MONEY_DRIVEN' ? 1.15 : pers.trait === 'TROPHY_HUNTER' ? 0.88 : 1.0)
        )
      : 0;
    const requiredAgentPct = hasAgentControls
      ? negotiation.targetPlayer.ovr >= 78
        ? 12
        : negotiation.targetPlayer.ovr >= 74
        ? 10
        : 8
      : 0;

    if (offeredWage + goalBonusWageCredit < negotiation.targetPlayer.weeklyWage * 0.78) {
      return {
        ...negotiation,
        ...clausePayload,
        round: nextRound,
        currentOffer: 0,
        offeredWage,
        signingBonus,
        agentFeePct,
        agentFeeAmount,
        status: 'REJECTED_WALKED',
        clubMessage: 'Serbest oyuncunun menajeri teklif edilen maaşı yetersiz bulup masadan kalktı!',
      };
    }
    if (negotiation.round === 1) {
      return {
        ...negotiation,
        ...clausePayload,
        round: nextRound,
        askingPrice: 0,
        currentOffer: 0,
        offeredWage,
        signingBonus,
        agentFeePct,
        agentFeeAmount,
        status: 'COUNTERED',
        clubMessage: hasAgentControls
          ? `Temsilci (${pers.labelTr}) ilk şartları reddetti: Haftalık en az €${(targetWage / 1000).toFixed(1)}K maaş, ${formatMoney(requiredSigningBonus)} imza parası ve %${requiredAgentPct} temsilci payı istiyor.`
          : `Menajer (${pers.labelTr}) ilk maaş teklifini reddetti. Beklentisi haftalık en az €${(targetWage / 1000).toFixed(1)}K.`,
      };
    }
    if (
      offeredWage + goalBonusWageCredit >= targetWage &&
      signingBonus >= requiredSigningBonus &&
      agentFeePct >= requiredAgentPct
    ) {
      return {
        ...negotiation,
        ...clausePayload,
        round: nextRound,
        currentOffer: 0,
        offeredWage,
        signingBonus,
        agentFeePct,
        agentFeeAmount,
        status: 'ACCEPTED',
        clubMessage: hasAgentControls
          ? `Zorlu pazarlık bitti! Oyuncu ve menajeri %${agentFeePct} temsilci payı + ${formatMoney(signingBonus)} imza parası şartlarıyla imzayı attı.`
          : 'Bonservissiz anlaşma sağlandı! Oyuncu sözleşme şartlarını kabul etti.',
      };
    }
    if (nextRound > negotiation.maxRounds) {
      return {
        ...negotiation,
        ...clausePayload,
        round: nextRound,
        currentOffer: 0,
        offeredWage,
        signingBonus,
        agentFeePct,
        agentFeeAmount,
        status: 'REJECTED_WALKED',
        clubMessage: 'Serbest oyuncu başka tekliflere yöneldi ve görüşmeleri sonlandırdı.',
      };
    }

    const missingParts: string[] = [];
    if (offeredWage + goalBonusWageCredit < targetWage) missingParts.push(`€${(targetWage / 1000).toFixed(1)}K/hf maaş`);
    if (signingBonus < requiredSigningBonus) missingParts.push(`${formatMoney(requiredSigningBonus)} imza parası`);
    if (agentFeePct < requiredAgentPct) missingParts.push(`%${requiredAgentPct} menajer payı`);

    return {
      ...negotiation,
      ...clausePayload,
      round: nextRound,
      currentOffer: 0,
      offeredWage,
      signingBonus,
      agentFeePct,
      agentFeeAmount,
      status: 'COUNTERED',
      clubMessage: hasAgentControls
        ? `Menajer şartlarda diretiyor — Eksik kalemler: ${missingParts.join(' · ')}.`
        : `Oyuncu menajeri haftalık €${(targetWage / 1000).toFixed(1)}K maaşta ısrarcı.`,
    };
  }

  const baseRefValue =
    negotiation.listingType === 'LOAN'
      ? Math.max(120_000, Math.round(negotiation.targetPlayer.marketValue * 0.085))
      : negotiation.targetPlayer.marketValue;

  // Sell-on clause gives selling club future upside (each 10% lowers cash ask by ~6.5%, capped at 26%)
  const sellOnValueCredit = Math.round(negotiation.askingPrice * Math.min(0.26, (sellOnPct / 100) * 0.65));
  const combinedPackageValue = offerAmount + swapValuation + sellOnValueCredit;

  // Insultingly low bid -> immediate walk-out
  if (combinedPackageValue < baseRefValue * 0.85) {
    return {
      ...negotiation,
      ...clausePayload,
      round: nextRound,
      currentOffer: offerAmount,
      offeredWage,
      signingBonus,
      agentFeePct,
      agentFeeAmount,
      status: 'REJECTED_WALKED',
      clubMessage: `Hakaret sayılan teklif! Kulüp başkanı masadan kalktı (${Math.round(baseRefValue / 1000)}K€ baz bedel için çok düşük).`,
    };
  }

  // HARDCORE RULE: Never accept on the first offer!
  if (negotiation.round === 1) {
    const stubbornAsk = Math.round(
      Math.max(negotiation.askingPrice, combinedPackageValue * 1.24, baseRefValue * 1.32) * negotiatorDiscount
    );
    const swapNote = swapPlayer ? ` (${swapPlayer.realName} takası +${formatMoney(swapValuation)} değer olarak değerlendirildi)` : '';
    const sellOnNote = sellOnPct > 0 ? ` · %${sellOnPct} sonraki satış payı not edildi` : '';
    return {
      ...negotiation,
      ...clausePayload,
      round: nextRound,
      askingPrice: stubbornAsk,
      currentOffer: offerAmount,
      offeredWage,
      signingBonus,
      agentFeePct,
      agentFeeAmount,
      status: 'COUNTERED',
      clubMessage:
        negotiation.listingType === 'LOAN'
          ? `İlk kiralama teklifi reddedildi! Kulüp ${(stubbornAsk / 1_000).toFixed(0)}K€ kiralama bedeli istiyor.`
          : `İlk teklif reddedildi! Satıcı kulüp tok satıcı oynuyor ve ${(stubbornAsk / 1_000_000).toFixed(2)}M€ değer bekliyor.${swapNote}${sellOnNote}`,
    };
  }

  // Wage & agent commission check
  const wageFactor = negotiation.listingType === 'LOAN' ? 0.72 : 1.1;
  const minRequiredWage = Math.round(
    negotiation.targetPlayer.weeklyWage * wageFactor * negotiatorDiscount * releaseClauseWageMultiplier * persWageMult
  );
  const minAgentPct = options?.agentFeePct !== undefined ? 5 : 0;
  if (
    combinedPackageValue >= negotiation.askingPrice * 0.95 &&
    offeredWage + goalBonusWageCredit >= minRequiredWage &&
    agentFeePct >= minAgentPct
  ) {
    const extraTags: string[] = [];
    if (swapPlayer) extraTags.push(`${swapPlayer.realName} takası`);
    if (sellOnPct > 0) extraTags.push(`%${sellOnPct} satış payı`);
    if (releaseClause) extraTags.push(`€${(releaseClause / 1_000_000).toFixed(1)}M çıkış maddesi`);
    const tagSummary = extraTags.length > 0 ? ` (${extraTags.join(' · ')})` : '';
    return {
      ...negotiation,
      ...clausePayload,
      round: nextRound,
      currentOffer: offerAmount,
      offeredWage,
      signingBonus,
      agentFeePct,
      agentFeeAmount,
      status: 'ACCEPTED',
      clubMessage:
        negotiation.listingType === 'LOAN'
          ? 'Kiralık anlaşması tamamlandı! Kulüp oyuncunun sezon sonuna kadar kiralanmasına onay verdi.'
          : `Anlaşma sağlandı! İnatçı pazarlık sonucu kulüp ve menajer şartları kabul etti${tagSummary}.`,
    };
  }

  if (nextRound > negotiation.maxRounds) {
    return {
      ...negotiation,
      ...clausePayload,
      round: nextRound,
      currentOffer: offerAmount,
      offeredWage,
      signingBonus,
      agentFeePct,
      agentFeeAmount,
      status: 'REJECTED_WALKED',
      clubMessage: 'Görüşmeler tıkandı! Kulüp bu transfer döneminde oyuncuyu bırakmama kararı aldı.',
    };
  }

  // Counter with slight concession if package is serious, else hold firm
  const newAsk =
    combinedPackageValue >= negotiation.askingPrice * 0.88
      ? Math.round((negotiation.askingPrice + combinedPackageValue) * 0.54 * negotiatorDiscount)
      : Math.round(negotiation.askingPrice * 0.98);

  const wageNote =
    offeredWage + goalBonusWageCredit < minRequiredWage
      ? ` Oyuncu menajeri ayrıca en az €${(minRequiredWage / 1000).toFixed(1)}K/hf maaş istiyor.`
      : agentFeePct < minAgentPct
      ? ` Temsilci en az %${minAgentPct} komisyon payı talep ediyor.`
      : '';

  return {
    ...negotiation,
    ...clausePayload,
    round: nextRound,
    askingPrice: newAsk,
    currentOffer: offerAmount,
    offeredWage,
    signingBonus,
    agentFeePct,
    agentFeeAmount,
    status: 'COUNTERED',
    clubMessage:
      negotiation.listingType === 'LOAN'
        ? `Kulüp kiralama bedelinde direniyor. Yeni beklenti: €${Math.round(newAsk / 1000)}K.${wageNote}`
        : `Kulüp direnmeye devam ediyor. Toplam paket beklentisi: €${(newAsk / 1_000_000).toFixed(2)}M.${wageNote}`,
  };
}

// Sakatlık kataloğu ve maç içi yorgunluk/sakatlık hesabı ./injuryEngine modülünden re-export edilir.

/**
 * Hardcore Youth Development:
 * Young players develop VERY slowly; requires age <= 23, headroom (potential > ovr), and match minutes.
 */
export function applyYouthDevelopment(player: Player, playedMatch: boolean): Player {
  if (player.age > 23 || player.ovr >= player.potential || player.injuredWeeks > 0) {
    return player;
  }

  const headroom = player.potential - player.ovr;
  const gain = (playedMatch ? 0.09 : 0.025) * (0.6 + headroom * 0.04);
  let nextProgress = player.growthProgress + gain;
  let nextOvr = player.ovr;

  if (nextProgress >= 1.0) {
    nextProgress -= 1.0;
    nextOvr = Math.min(player.potential, player.ovr + 1);
  }

  return {
    ...player,
    ovr: nextOvr,
    growthProgress: Math.round(nextProgress * 1000) / 1000,
  };
}

export function computeStandings(clubs: Club[], fixtures: Fixture[]): StandingRow[] {
  const map = new Map<string, StandingRow>();
  for (const c of clubs) {
    map.set(c.id, {
      clubId: c.id,
      played: 0,
      won: 0,
      drawn: 0,
      lost: 0,
      gf: 0,
      ga: 0,
      gd: 0,
      points: 0,
      form: [],
    });
  }

  const playedFixtures = fixtures.filter((f) => f.played).sort((a, b) => a.week - b.week);

  for (const f of playedFixtures) {
    const h = map.get(f.homeClubId);
    const a = map.get(f.awayClubId);
    if (!h || !a) continue;

    h.played++;
    a.played++;
    h.gf += f.homeGoals;
    h.ga += f.awayGoals;
    a.gf += f.awayGoals;
    a.ga += f.homeGoals;
    h.gd = h.gf - h.ga;
    a.gd = a.gf - a.ga;

    if (f.homeGoals > f.awayGoals) {
      h.won++;
      h.points += 3;
      h.form = [...h.form.slice(-4), 'W'];
      a.lost++;
      a.form = [...a.form.slice(-4), 'L'];
    } else if (f.homeGoals < f.awayGoals) {
      a.won++;
      a.points += 3;
      a.form = [...a.form.slice(-4), 'W'];
      h.lost++;
      h.form = [...h.form.slice(-4), 'L'];
    } else {
      h.drawn++;
      a.drawn++;
      h.points += 1;
      a.points += 1;
      h.form = [...h.form.slice(-4), 'D'];
      a.form = [...a.form.slice(-4), 'D'];
    }
  }

  const inactiveIds = new Set(
    clubs
      .filter((c) => c.clubStatus === 'WITHDRAWN_RELEGATED' || c.clubStatus === 'RELEGATED_AMATEUR')
      .map((c) => c.id)
  );

  return Array.from(map.values()).sort((x, y) => {
    const xi = inactiveIds.has(x.clubId) ? 1 : 0;
    const yi = inactiveIds.has(y.clubId) ? 1 : 0;
    if (xi !== yi) return xi - yi;
    if (y.points !== x.points) return y.points - x.points;
    if (y.gd !== x.gd) return y.gd - x.gd;
    return y.gf - x.gf;
  });
}

export function formatMoney(eur: number): string {
  const abs = Math.abs(eur);
  const sign = eur < 0 ? '-' : '';
  if (abs >= 1_000_000) return `${sign}€${(abs / 1_000_000).toFixed(2)}M`;
  if (abs >= 1_000) return `${sign}€${Math.round(abs / 1_000)}K`;
  return `${sign}€${abs}`;
}

/**
 * Evaluates Pre-Match, Half-Time, and Post-Match Team Talks with Manager Personality Synergy.
 */
export function evaluateTeamTalk(
  phase: TeamTalkPhase,
  tone: TeamTalkTone,
  personality: ManagerPersonality,
  scoreDiff: number // positive = winning, 0 = tied, negative = losing
): TeamTalkResult {
  let moraleDelta = 2;
  let tacticalBoost = 0.8;
  let staminaSaveBonus = 0;
  let reactionText = 'Takım konuşmanızı dikkatle dinledi.';

  if (tone === 'AGGRESSIVE') {
    const despotSynergy = personality === 'DESPOT' ? 1.5 : 0;
    if (phase === 'HALF_TIME' && scoreDiff < 0) {
      moraleDelta = personality === 'DESPOT' ? 4 : -2;
      tacticalBoost = 2.6 + despotSynergy;
      reactionText = 'Soyunma odasında sesler yükseldi! Oyuncular hırslı ve öfkeli şekilde sahaya dönüyor.';
    } else if (phase === 'POST_MATCH' && scoreDiff > 0) {
      moraleDelta = -4;
      tacticalBoost = 0.5;
      reactionText = 'Galibiyete rağmen sert eleştiriniz bazı yıldızların moralini bozdu.';
    } else {
      moraleDelta = personality === 'DESPOT' ? 2 : -1;
      tacticalBoost = 1.9 + despotSynergy;
      reactionText = 'Sert uyarınız sonrası takım disiplin ve agresifliğini artırdı.';
    }
  } else if (tone === 'PASSIONATE') {
    const encSynergy = personality === 'ENCOURAGING' ? 1.6 : 0;
    moraleDelta = personality === 'ENCOURAGING' ? 9 : 6;
    tacticalBoost = 1.8 + encSynergy;
    staminaSaveBonus = 3;
    reactionText =
      phase === 'POST_MATCH' && scoreDiff < 0
        ? 'Mağlubiyete rağmen oyuncularınıza sahip çıktınız, takım kenetlendi.'
        : 'Cesaretlendirici sözleriniz soyunma odasında büyük coşku ve inanç yarattı!';
  } else if (tone === 'TACTICAL') {
    const tacSynergy = personality === 'TACTICIAN' ? 1.8 : 0;
    moraleDelta = 3;
    tacticalBoost = 2.1 + tacSynergy;
    staminaSaveBonus = 4;
    reactionText = 'Detaylı taktiksel talimatlarınız oyuncuların saha içi pozisyon alma disiplinini yükseltti.';
  } else {
    // CALM
    moraleDelta = scoreDiff > 0 ? 5 : 4;
    tacticalBoost = scoreDiff > 0 ? 1.5 : 1.0;
    staminaSaveBonus = 6;
    reactionText = 'Sakin ve kontrollü yaklaşımınız üzerlerindeki stresi aldı, enerji tasarrufu sağladı.';
  }

  return {
    tone,
    moraleDelta,
    tacticalBoost: Math.round(tacticalBoost * 10) / 10,
    staminaSaveBonus,
    reactionText,
  };
}

export interface TransferFilterCriteria {
  listingType: 'ALL' | TransferListingType;
  query: string;
  role: 'ALL' | PlayerRole;
  minOvr: number;
  maxAge: number;
  maxPrice: number;
  minPotential: number;
  sortBy: 'OVR_DESC' | 'POT_DESC' | 'VAL_ASC' | 'VAL_DESC' | 'AGE_ASC';
}

export function filterTransferMarket(
  listings: MarketListing[],
  criteria: TransferFilterCriteria,
  clubs: Club[],
  licenseMode: LicenseMode
): MarketListing[] {
  const q = criteria.query.trim().toLowerCase();

  return listings
    .filter((item) => {
      if (criteria.listingType !== 'ALL' && item.listingType !== criteria.listingType) return false;
      if (criteria.role !== 'ALL' && item.player.naturalRole !== criteria.role) return false;
      if (item.player.ovr < criteria.minOvr) return false;
      if (criteria.maxAge > 0 && criteria.maxAge < 99 && item.player.age > criteria.maxAge) return false;
      if (item.player.potential < criteria.minPotential) return false;

      const effectiveCost =
        item.listingType === 'FREE_AGENT'
          ? 0
          : item.listingType === 'LOAN'
          ? item.loanFee ?? 0
          : item.player.marketValue;
      if (criteria.maxPrice > 0 && effectiveCost > criteria.maxPrice) return false;

      if (q) {
        const pName = getPlayerDisplayName(item.player, licenseMode).toLowerCase();
        const nat = item.player.nationality.toLowerCase();
        const seller = item.clubId ? clubs.find((c) => c.id === item.clubId) : null;
        const cName = seller ? getClubDisplayName(seller, licenseMode).toLowerCase() : (item.clubName ?? 'serbest').toLowerCase();
        if (!pName.includes(q) && !nat.includes(q) && !cName.includes(q)) return false;
      }
      return true;
    })
    .sort((a, b) => {
      if (criteria.sortBy === 'OVR_DESC') return b.player.ovr - a.player.ovr;
      if (criteria.sortBy === 'POT_DESC') return b.player.potential - a.player.potential;
      if (criteria.sortBy === 'AGE_ASC') return a.player.age - b.player.age;
      const costA = a.listingType === 'LOAN' ? a.loanFee ?? 0 : a.player.marketValue;
      const costB = b.listingType === 'LOAN' ? b.loanFee ?? 0 : b.player.marketValue;
      return criteria.sortBy === 'VAL_ASC' ? costA - costB : costB - costA;
    });
}

export const INTERVIEW_COOLDOWN_WEEKS = 6;

export function getAbsoluteCareerWeek(seasonNumber: number, currentWeek: number): number {
  const safeSeason = Math.max(1, Math.floor(seasonNumber || 1));
  const safeWeek = Math.max(1, Math.floor(currentWeek || 1));
  return (safeSeason - 1) * 52 + safeWeek;
}

export function getInterviewCooldownRemaining(
  cooldowns: Record<string, number> | undefined | null,
  clubId: string,
  seasonNumber: number,
  currentWeek: number
): number {
  if (!cooldowns) return 0;
  const blockedUntil = cooldowns[clubId];
  if (typeof blockedUntil !== 'number' || !Number.isFinite(blockedUntil)) return 0;
  const nowAbs = getAbsoluteCareerWeek(seasonNumber, currentWeek);
  return Math.max(0, blockedUntil - nowAbs);
}

export function computeUnemployedWeekReputation(
  currentReputation: number,
  nextUnemployedWeeks: number
): number {
  // Kulüpsüzken hafta simüle etmek asla itibar artırmaz.
  // Uzun süreli (6+ hafta) kulüpsüz kalınırsa itibar yavaşça erir (taban: 35).
  if (nextUnemployedWeeks >= 6 && nextUnemployedWeeks % 6 === 0 && currentReputation > 42) {
    return Math.max(35, currentReputation - 1);
  }
  return Math.max(25, Math.min(99, currentReputation));
}

export function calculateMatchReputationDelta(params: {
  won: boolean;
  drew: boolean;
  goalDiff: number;
  myClubRep: number;
  oppClubRep: number;
  isDerby: boolean;
  currentRep: number;
  newWinStreak: number;
}): number {
  const { won, drew, goalDiff, myClubRep, oppClubRep, isDerby, currentRep, newWinStreak } = params;
  const oppDiff = oppClubRep - myClubRep;

  if (!won && !drew) {
    if (goalDiff <= -3 || oppDiff <= -8) return -2;
    return -1;
  }

  if (drew) {
    if (oppDiff >= 12 && currentRep < 78) return 1;
    if (oppDiff <= -14 && currentRep >= 76) return -1;
    return 0;
  }

  const isBigUpset = oppDiff >= 8;
  const isUpset = oppDiff >= 4;
  const isDominantWin = goalDiff >= 3;
  const isStreakMilestone = newWinStreak > 0 && newWinStreak % 3 === 0;

  if (isBigUpset && (goalDiff >= 2 || isDerby)) return 2;
  if (isBigUpset || isUpset || isDerby || isDominantWin || isStreakMilestone) return 1;
  if (currentRep < 64 && goalDiff >= 2) return 1;
  return 0;
}

export interface ClubInterviewEligibility {
  eligible: boolean;
  reasonTr: string;
  reasonEn: string;
  minRequiredRep: number;
  minRequiredMatches: number;
  minRequiredWinRatePct: number;
  cooldownWeeksRemaining: number;
}

export function getClubInterviewEligibility(
  club: Club,
  manager: ManagerProfile,
  cooldownWeeksRemaining = 0
): ClubInterviewEligibility {
  const winRate = manager.matchesManaged > 0 ? manager.wins / manager.matchesManaged : 0;
  let maxRepGap = 15;
  let minRequiredMatches = 0;
  let minRequiredWinRate = 0;

  if (club.reputation >= 82) {
    maxRepGap = 8;
    minRequiredMatches = manager.reputation >= club.reputation ? 0 : 15;
    minRequiredWinRate = manager.reputation >= club.reputation ? 0 : 0.42;
  } else if (club.reputation >= 74) {
    maxRepGap = 11;
    minRequiredMatches = manager.reputation >= 72 ? 0 : 8;
    minRequiredWinRate = manager.reputation >= 72 ? 0 : 0.35;
  } else if (club.reputation >= 68) {
    maxRepGap = 13;
    minRequiredMatches = manager.reputation >= 64 ? 0 : 4;
    minRequiredWinRate = 0;
  }

  const minRequiredRep = Math.max(30, club.reputation - maxRepGap);

  if (cooldownWeeksRemaining > 0) {
    return {
      eligible: false,
      reasonTr: `Bu yönetim sizi ${cooldownWeeksRemaining} hafta boyunca yeniden görüşmeye çağırmayacak.`,
      reasonEn: `Board cooldown active (${cooldownWeeksRemaining} weeks remaining).`,
      minRequiredRep,
      minRequiredMatches,
      minRequiredWinRatePct: Math.round(minRequiredWinRate * 100),
      cooldownWeeksRemaining,
    };
  }

  if (manager.reputation < minRequiredRep) {
    return {
      eligible: false,
      reasonTr: `İtibar yetersiz (${manager.reputation}/${minRequiredRep}+ gerekli). Önce daha ulaşılabilir bir kulüpte başarı kazanmalısınız.`,
      reasonEn: `Reputation too low (${manager.reputation}/${minRequiredRep}+ required).`,
      minRequiredRep,
      minRequiredMatches,
      minRequiredWinRatePct: Math.round(minRequiredWinRate * 100),
      cooldownWeeksRemaining: 0,
    };
  }

  if (manager.matchesManaged < minRequiredMatches) {
    return {
      eligible: false,
      reasonTr: `Maç tecrübesi yetersiz (${manager.matchesManaged}/${minRequiredMatches} maç gerekli).`,
      reasonEn: `Experience too low (${manager.matchesManaged}/${minRequiredMatches} matches required).`,
      minRequiredRep,
      minRequiredMatches,
      minRequiredWinRatePct: Math.round(minRequiredWinRate * 100),
      cooldownWeeksRemaining: 0,
    };
  }

  if (minRequiredMatches > 0 && winRate < minRequiredWinRate) {
    return {
      eligible: false,
      reasonTr: `Galibiyet oranınız (%${Math.round(winRate * 100)}) barajın (%${Math.round(minRequiredWinRate * 100)}) altında.`,
      reasonEn: `Win rate (${Math.round(winRate * 100)}%) is below ${Math.round(minRequiredWinRate * 100)}%.`,
      minRequiredRep,
      minRequiredMatches,
      minRequiredWinRatePct: Math.round(minRequiredWinRate * 100),
      cooldownWeeksRemaining: 0,
    };
  }

  return {
    eligible: true,
    reasonTr: 'Ön yeterlilik sağlandı — yönetim kurulu mülakatına katılabilirsiniz.',
    reasonEn: 'Eligible for board interview.',
    minRequiredRep,
    minRequiredMatches,
    minRequiredWinRatePct: Math.round(minRequiredWinRate * 100),
    cooldownWeeksRemaining: 0,
  };
}

export function evaluateJobApplication(
  club: Club,
  manager: ManagerProfile
): { accepted: boolean; message: string } {
  const repGap = club.reputation - manager.reputation;
  const personalityBoost =
    manager.personality === 'NEGOTIATOR' ? 4 : manager.personality === 'ENCOURAGING' ? 3 : 2;
  const maxGap = club.reputation >= 80 ? 10 : 15 + personalityBoost;

  if (repGap <= maxGap && (club.reputation <= 70 || manager.matchesManaged >= 6)) {
    return {
      accepted: true,
      message: `${club.fictionalName} / ${club.realName} yönetimi vizyonunuzu beğendi ve sözleşme teklif etti!`,
    };
  }
  return {
    accepted: false,
    message: `Kulüp yönetimi itibarınızı (${manager.reputation}) ve maç tecrübenizi bu seviye (${club.reputation}) için henüz yeterli görmedi. Önce alt/orta sıra bir kulüpte kendinizi kanıtlayın!`,
  };
}

export function isDerbyFixture(homeClubId: string, awayClubId: string): string | null {
  const pair = [homeClubId, awayClubId].sort().join(':');
  // Trendyol Süper Lig Derbies
  if (pair === 'fb:gs') return 'Kıtalararası Derbi';
  if (pair === 'bjk:gs' || pair === 'bjk:fb') return 'İstanbul Büyük Derbisi';
  if (pair === 'gs:ts' || pair === 'fb:ts' || pair === 'bjk:ts') return 'Büyük Şampiyonlar Derbisi';
  if (pair === 'riz:ts' || pair === 'sam:ts' || pair === 'riz:sam') return 'Karadeniz Derbisi';
  const istanbul = new Set(['gs', 'fb', 'bjk', 'bfk', 'kas', 'eyp']);
  if (istanbul.has(homeClubId) && istanbul.has(awayClubId)) return 'İstanbul İl Derbisi';
  if (pair === 'amd:erz' || pair === 'amd:gfk' || pair === 'erz:gfk') return 'Doğu & Güneydoğu Derbisi';
  if (pair === 'cor:gb' || pair === 'gb:kon' || pair === 'cor:kon') return 'İç Anadolu Derbisi';
  if (pair === 'aln:goz') return 'Ege-Akdeniz Mücadelesi';

  // Premier League 2026-27 Derbies
  if (pair === 'ars:tot') return 'Kuzey Londra Derbisi';
  if (pair === 'mci:mun') return 'Manchester Derbisi';
  if (pair === 'eve:liv') return 'Merseyside Derbisi';
  if (pair === 'liv:mun') return 'North West Derbisi';
  if (pair === 'ars:che') return 'Londra Büyük Derbisi';
  if (pair === 'che:tot') return 'Londra Rekabeti';
  if (pair === 'bre:ful' || pair === 'che:ful' || pair === 'bre:che') return 'Batı Londra Derbisi';
  if (pair === 'new:sun') return 'Tyne-Wear Derbisi';
  if (pair === 'avl:cov') return 'Midlands Derbisi';
  if (pair === 'bha:cry') return 'M23 Derbisi';
  if (pair === 'lee:mun') return 'Roses Derbisi';

  // Spanish La Liga 2026-27 Derbies
  if (pair === 'fcb:rma') return 'El Clásico';
  if (pair === 'atm:rma') return 'El Derbi Madrileño';
  if (pair === 'ath:rso') return 'Euskal Derbia (Bask Derbisi)';
  if (pair === 'rbb:sev') return 'El Gran Derbi (Sevilla)';
  if (pair === 'esp:fcb') return 'Derbi Barceloní';
  if (pair === 'lev:val') return 'Derbi Valencià';
  if (pair === 'cel:dep') return 'O Noso Derbi (Galiçya)';
  if (pair === 'atm:ray' || pair === 'get:rma' || pair === 'atm:get' || pair === 'get:ray')
    return 'Madrid Bölge Derbisi';
  if (pair === 'ala:ath' || pair === 'ala:rso' || pair === 'osa:rso')
    return 'Kuzey İspanya Mücadelesi';

  // Italian Serie A 2026-27 Derbies
  if (pair === 'ita_int:ita_mil') return 'Derby della Madonnina';
  if (pair === 'ita_int:ita_juv') return "Derby d'Italia";
  if (pair === 'ita_laz:ita_rom') return 'Derby della Capitale';
  if (pair === 'ita_juv:ita_tor') return 'Derby della Mole';
  if (pair === 'ita_juv:ita_mil' || pair === 'ita_int:ita_nap' || pair === 'ita_mil:ita_nap' || pair === 'ita_juv:ita_nap')
    return 'Serie A Zirve Klasik';
  if (pair === 'ita_nap:ita_rom') return 'Derby del Sole';
  if (pair === 'ita_ata:ita_mil' || pair === 'ita_ata:ita_int' || pair === 'ita_com:ita_mon')
    return 'Lombardiya Derbisi';
  if (pair === 'ita_bol:ita_fio') return "Derby dell'Appennino";
  if (pair === 'ita_bol:ita_par' || pair === 'ita_bol:ita_sas' || pair === 'ita_par:ita_sas')
    return 'Emilia Derbisi';

  // Trendyol 1. Lig & Nesine 2. Lig Derbies
  if (pair === 'tr1_bod:tr1_mug') return 'Muğla Derbisi';
  if (pair === 'tr1_ant:tr1_bod') return 'Güney Batı Akdeniz Derbisi';
  if (pair === 'tr1_kg:tr1_pen' || pair === 'tr1_erok:tr1_sar' || pair === 'tr1_ist:tr1_umr')
    return 'İstanbul 1. Lig Derbisi';
  if (pair === 'tr1_bat:tr1_mar') return 'Mezopotamya Derbisi';
  if (pair === 'tr2b_ads:tr2b_hat') return 'Çukurova Derbisi';
  if (pair === 'tr2b_elz:tr2b_urf') return 'Doğu & Güneydoğu Klasik';
  if (pair === 'tr2k_ag:tr2k_ankd') return 'Başkent Derbisi';
  if (pair === 'tr2k_1461:tr2k_ord') return 'Doğu Karadeniz Derbisi';
  if (pair === 'tr2k_kar:tr2k_ine') return 'Bursa İl Derbisi';

  // German Bundesliga 2026-27 Derbies
  if (pair === 'ger_bvb:ger_fcb') return 'Der Klassiker';
  if (pair === 'ger_bvb:ger_s04') return 'Revierderby';
  if (pair === 'ger_b04:ger_koe' || pair === 'ger_bmg:ger_koe' || pair === 'ger_b04:ger_bmg')
    return 'Rheinisches Derby (Ren Derbisi)';
  if (pair === 'ger_hsv:ger_svw') return 'Nordderby (Kuzey Derbisi)';
  if (pair === 'ger_fca:ger_fcb') return 'Bavyera Derbisi';
  if (pair === 'ger_fcu:ger_rbl') return 'Doğu Almanya Mücadelesi';
  if (pair === 'ger_m05:ger_sge') return 'Rhein-Main Derbisi';
  if (pair === 'ger_scf:ger_vfb') return 'Baden-Württemberg Derbisi';

  // English EFL Championship 2026-27 Derbies
  if (pair === 'chp_cha:chp_mil' || pair === 'chp_qpr:chp_whu' || pair === 'chp_mil:chp_whu')
    return 'Londra Championship Derbisi';
  if (pair === 'chp_bir:chp_wba' || pair === 'chp_wba:chp_wol' || pair === 'chp_bir:chp_wol')
    return 'Midlands / Black Country Derbisi';
  if (pair === 'chp_bla:chp_bur' || pair === 'chp_bla:chp_pne' || pair === 'chp_bur:chp_pne')
    return 'Lancashire Derbisi';
  if (pair === 'chp_por:chp_sou') return 'South Coast Derbisi';
  if (pair === 'chp_car:chp_swa') return 'South Wales Derbisi';
  if (pair === 'chp_der:chp_stk') return 'Midlands Rekabeti';
  if (pair === 'chp_car:chp_wre') return 'Galler Derbisi';

  // French Ligue 1 2026-27 Derbies
  if (pair === 'fra_om:fra_psg') return 'Le Classique';
  if (pair === 'fra_ol:fra_om') return 'Choc des Olympiques';
  if (pair === 'fra_losc:fra_rcl') return 'Derby du Nord';
  if (pair === 'fra_asm:fra_ogcn') return "Derby de la Côte d'Azur";
  if (pair === 'fra_fcl:fra_srfc' || pair === 'fra_fcn:fra_srfc' || pair === 'fra_fcl:fra_sb29')
    return 'Derby Breton';
  if (pair === 'fra_pfc:fra_psg') return 'Paris Derbisi';

  // Dutch Eredivisie 2026-27 Derbies
  if (pair === 'ned_aja:ned_fey') return 'De Klassieker';
  if (pair === 'ned_aja:ned_psv') return 'De Topper';
  if (pair === 'ned_fey:ned_spa') return 'Rotterdam Derbisi';
  if (pair === 'ned_aja:ned_az') return 'Noord-Hollandse Derby';
  if (pair === 'ned_gae:ned_pec') return 'IJsselderby';

  // Portuguese Liga Portugal 2026-27 Derbies
  if (pair === 'por_fcp:por_slb') return 'O Clássico';
  if (pair === 'por_scp:por_slb') return 'Dérbi de Lisboa';
  if (pair === 'por_fcp:por_scp') return 'Portekiz Zirve Klasik';
  if (pair === 'por_scb:por_vsc') return 'Derby do Minho';
  if (pair === 'por_boa:por_fcp') return 'Invicta Derbisi';

  // Belgian Pro League 2026-27 Derbies
  if (pair === 'bel_and:bel_bru') return 'De Topper (Belçika Klasik)';
  if (pair === 'bel_and:bel_usg') return 'Brüksel Derbisi';
  if (pair === 'bel_bru:bel_cer') return 'Brugge Şehir Derbisi';
  if (pair === 'bel_ant:bel_bee') return 'Anvers Derbisi';
  if (pair === 'bel_gnk:bel_sta') return 'Waals-Limburg Derbisi';

  // Saudi Pro League 2026-27 Derbies
  if (pair === 'ksa_hil:ksa_nas') return 'Riyad Derbisi';
  if (pair === 'ksa_ahl:ksa_itt') return 'Cidde Derbisi';
  if (pair === 'ksa_hil:ksa_itt') return 'Suudi El Clásico';
  if (pair === 'ksa_ett:ksa_qad') return 'Doğu Eyaleti Derbisi';
  if (pair === 'ksa_hil:ksa_shb' || pair === 'ksa_nas:ksa_shb') return 'Başkent Riyad Rekabeti';

  // Major League Soccer (MLS) 2026-27 Derbies
  if (pair === 'mls_lafc:mls_lag') return 'El Tráfico (LA Derbisi)';
  if (pair === 'mls_por:mls_sea') return 'Cascadia Cup';
  if (pair === 'mls_nyc:mls_nyr') return 'Hudson River Derbisi';
  if (pair === 'mls_mia:mls_orl') return 'Florida Derbisi';
  if (pair === 'mls_clb:mls_cin') return 'Hell Is Real Derbisi';
  if (pair === 'mls_mtl:mls_tor') return 'Canadian Classique';
  if (pair === 'mls_atx:mls_dal' || pair === 'mls_dal:mls_hou' || pair === 'mls_atx:mls_hou')
    return 'Texas Derbisi';
  if (pair === 'mls_lafc:mls_sd' || pair === 'mls_sd:mls_sje') return 'Kaliforniya Derbisi';

  // Nesine 3. Lig 2026-27 Derbies
  if (pair === 'tr3g2_alt:tr3g2_ksk' || pair === 'tr3g2_buc:tr3g2_ksk' || pair === 'tr3g2_alt:tr3g2_buc')
    return 'İzmir 3. Lig Derbisi';
  if (pair === 'tr3g2_anad:tr3g2_esk') return 'Eskişehir Derbisi';
  if (pair === 'tr3g2_burN:tr3g2_burY') return 'Bursa 3. Lig Derbisi';
  if (pair === 'tr3g1_bey:tr3g1_ish') return 'Beykoz Derbisi';
  if (pair === 'tr3g3_mal:tr3g3_ym') return 'Malatya Derbisi';
  if (pair === 'tr3g3_kir:tr3g3_krs') return 'İç Anadolu 3. Lig Derbisi';
  return null;
}

export interface ResignReasonOption {
  id: 'BUDGET' | 'BOARD_CONFLICT' | 'NEW_CHALLENGE' | 'STRESS' | 'SQUAD_MORALE' | 'FANS_PRESSURE';
  labelTr: string;
  labelEn: string;
  boardReplyTr: string;
  boardReplyEn: string;
  repImpact: number;
}

export const RESIGN_REASONS: ResignReasonOption[] = [
  {
    id: 'BUDGET',
    labelTr: 'Transfer bütçesi ve maaş limitleri hedefler için yetersiz kaldı',
    labelEn: 'Transfer & wage budgets are insufficient for club targets',
    boardReplyTr: 'Yönetim kurulu FFP / PSR sınırlarını esnetemeyeceğini belirterek mali ayrılığınızı saygıyla kabul etti.',
    boardReplyEn: 'The board noted FFP constraints cannot be bent and respected your resignation.',
    repImpact: -1,
  },
  {
    id: 'BOARD_CONFLICT',
    labelTr: 'Yönetim kurulu ile kulüp vizyonu konusunda görüş ayrılığı yaşadım',
    labelEn: 'Strategic disagreement with the board over club vision',
    boardReplyTr: 'Başkanlık makamı vizyon farkının büyüdüğünü kabul ederek görevden ayrılışınızı onayladı.',
    boardReplyEn: 'The chairman acknowledged the divergence in vision and approved your departure.',
    repImpact: -2,
  },
  {
    id: 'NEW_CHALLENGE',
    labelTr: 'Kariyerimde daha büyük bir lig veya yeni bir macera hedefliyorum',
    labelEn: 'Seeking a new challenge in another project or league',
    boardReplyTr: 'Yönetim hizmetleriniz için teşekkür etti ancak sezon ortası ayrılık yeni görüşmelerde soru işareti yaratabilir.',
    boardReplyEn: 'The board thanked you, though leaving mid-project may raise questions in future interviews.',
    repImpact: -2,
  },
  {
    id: 'SQUAD_MORALE',
    labelTr: 'Soyunma odası kontrolü ve kadro içi uyum artık sürdürülemez durumda',
    labelEn: 'Dressing room cohesion and squad discipline broke down',
    boardReplyTr: 'Yönetim kurulu dürüst özeleştirinizi not etti ve kulübün yeni bir sese ihtiyaç duyduğuna katıldığını bildirdi.',
    boardReplyEn: 'The board appreciated your honesty and agreed a fresh voice was needed.',
    repImpact: -3,
  },
  {
    id: 'FANS_PRESSURE',
    labelTr: 'Tribün ve medya baskısı kulübün sportif huzurunu olumsuz etkiliyor',
    labelEn: 'Media & supporter pressure is hurting club stability',
    boardReplyTr: 'Yönetim basın baskısının ağır olduğunu kabul ederek karşılıklı fesih protokolünü imzaladı.',
    boardReplyEn: 'The board accepted the mutual termination amid intense media scrutiny.',
    repImpact: -2,
  },
  {
    id: 'STRESS',
    labelTr: 'Kişisel nedenler ve dinlenme ihtiyacı sebebiyle ara veriyorum',
    labelEn: 'Personal reasons and taking time away from touchline pressure',
    boardReplyTr: 'Kulüp yönetimi profesyonel vedanız için teşekkür edip kariyerinizin devamında başarılar diledi.',
    boardReplyEn: 'The club thanked you for your professionalism and wished you well.',
    repImpact: -1,
  },
];

export function evaluateResignation(
  club: Club,
  reasonId: ResignReasonOption['id'],
  customNote = '',
  licenseMode: LicenseMode = 'NO_DATA'
): {
  reasonLabel: string;
  boardReactionTitle: string;
  boardReactionBody: string;
  repImpact: number;
} {
  const found = RESIGN_REASONS.find((r) => r.id === reasonId) ?? RESIGN_REASONS[0];
  const noteSuffix = customNote.trim() ? ` Yönetim ek açıklamanızı ("${customNote.trim()}") resmi tutanağa işledi.` : '';
  return {
    reasonLabel: found.labelTr,
    boardReactionTitle: `${getClubDisplayName(club, licenseMode)} Yönetim Kurulu Kararı`,
    boardReactionBody: `${found.boardReplyTr}${noteSuffix}`,
    repImpact: found.repImpact,
  };
}

export interface BoardInterviewOption {
  labelTr: string;
  scoreWeight: number; // -13 to +13
  isOptimal?: boolean;
}

export interface BoardInterviewQuestion {
  id: string;
  interviewer: string;
  roleTr: string;
  questionTr: string;
  options: BoardInterviewOption[];
}

function shuffleInterviewOptions(
  options: BoardInterviewOption[],
  seedKey: string
): BoardInterviewOption[] {
  const copy = [...options];
  const rng = createRng(seedKey);
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    const tmp = copy[i];
    copy[i] = copy[j];
    copy[j] = tmp;
  }
  return copy;
}

export function generateBoardInterview(
  club: Club,
  manager: ManagerProfile,
  leagueId: LeagueId,
  interviewWeek = 1
): BoardInterviewQuestion[] {
  const leagueMetaName =
    leagueId === 'BUNDESLIGA'
      ? 'Bundesliga'
      : leagueId === 'EFL_CHAMPIONSHIP'
      ? 'EFL Championship'
      : leagueId === 'PREMIER_LEAGUE'
      ? 'Premier League'
      : leagueId === 'LA_LIGA'
      ? 'La Liga'
      : leagueId === 'SERIE_A'
      ? 'Serie A'
      : leagueId === 'MLS'
      ? 'MLS'
      : leagueId === 'SAUDI_PRO_LEAGUE'
      ? 'Roshn Saudi Pro League'
      : leagueId === 'TR_3_LIG_1' || leagueId === 'TR_3_LIG_2' || leagueId === 'TR_3_LIG_3'
      ? 'Nesine 3. Lig'
      : 'Lig';

  const isElite = club.reputation >= 80;
  const isTactician = manager.personality === 'TACTICIAN';
  const isNegotiator = manager.personality === 'NEGOTIATOR';
  const seedBase = `${club.id}:${leagueId}:w${Math.max(1, interviewWeek)}`;

  const rawQuestions: BoardInterviewQuestion[] = [
    {
      id: 'bi_1',
      interviewer: 'Kulüp Başkanı',
      roleTr: 'Yönetim Kurulu Başkanı',
      questionTr: `${leagueMetaName} hedeflerimiz ("${club.boardExpectation}") doğrultusunda ilk 100 gününüzde sahada nasıl bir futbol kimliği göreceğiz?`,
      options: [
        {
          labelTr: isElite
            ? '"Üçüncü bölgede yüksek baskı, topa sahip olma üstünlüğü ve her maçta skoru dikte eden net bir oyun modeli kuracağım."'
            : '"Kompakt blok savunması, hızlı geçiş disiplini ve duran top organizasyonlarıyla gerçekçi puan hedeflerini güvenceye alacağım."',
          scoreWeight: isTactician ? 13 : 12,
          isOptimal: true,
        },
        {
          labelTr: '"Maç maç bakarız, sahaya kazanmak için çıkıp elimizden geleni yapacağız."',
          scoreWeight: 2,
        },
        {
          labelTr: isElite
            ? '"Önce tamamen kapanıp 1-0\'a yatmayı öğreniriz, büyük maçlarda puan almak yeter."'
            : '"Büyük-küçük ayrımı yapmadan her maç açık hücum oynatır, savunma riskini önemsemem."',
          scoreWeight: -5,
        },
        {
          labelTr: '"Önce kadroya 4-5 yıldız transfer şart; mevcut kadroyla sonuç sözü veremem."',
          scoreWeight: -12,
        },
      ],
    },
    {
      id: 'bi_2',
      interviewer: 'Finans Direktörü (CFO)',
      roleTr: 'Mali İşler & FFP Sorumlusu',
      questionTr: `Mevcut transfer bütçemiz ${formatMoney(club.transferBudget)} ve haftalık maaş tavanımız ${formatMoney(club.wageBudgetWeekly)}. Pazarlık ve bütçe disiplinine nasıl yaklaşırsınız?`,
      options: [
        {
          labelTr: '"Maaş tavanını bozmadan nokta atışı takviye yapar; kiralama, serbest piyasa ve satış değeri artacak profillere odaklanırım."',
          scoreWeight: isNegotiator ? 13 : 12,
          isOptimal: true,
        },
        {
          labelTr: '"Bütçe yönetimin işidir, ben sadece sahaya odaklanırım ve gelen listeyi kullanırım."',
          scoreWeight: 2,
        },
        {
          labelTr: '"Şampiyonluk için gerekirse maaş limitini geçici olarak aşmak ve yüksek bonservis ödemek zorundayız."',
          scoreWeight: -5,
        },
        {
          labelTr: '"Limitler umurumda değil; istediğim oyuncular alınmazsa yönetimle açıkça ters düşerim."',
          scoreWeight: -12,
        },
      ],
    },
    {
      id: 'bi_3',
      interviewer: 'Sportif Direktör',
      roleTr: 'Futbol Şube Sorumlusu',
      questionTr: `Yoğun fikstürde akademi oyuncularına şans verme ve sakatlık krizlerini yönetme planınız nedir?`,
      options: [
        {
          labelTr: '"Fizyoterapist yük verilerine göre rotasyon kurar, akademiden hazır gençleri kupa ve son 20 dakikalarda sisteme entegre ederim."',
          scoreWeight: 12,
          isOptimal: true,
        },
        {
          labelTr: '"Gençlere şans vermek güzel fikir, formda olan herkes sırası gelince oynar."',
          scoreWeight: 2,
        },
        {
          labelTr: '"Kazanırken ilk 11\'i asla bozmam; yorgunluk veya sakatlık riski maç ritminden önemsizdir."',
          scoreWeight: -5,
        },
        {
          labelTr: '"Altyapıyla vakit kaybedemem; bana sadece 28 yaş üstü hazır yıldızlar lazım."',
          scoreWeight: -12,
        },
      ],
    },
    {
      id: 'bi_4',
      interviewer: 'Başkan Yardımcısı',
      roleTr: 'Medya & Kriz Yönetimi',
      questionTr: `Üst üste 3 mağlubiyet alındığında tribün ve basın baskısını nasıl göğüslersiniz?`,
      options: [
        {
          labelTr: '"Sorumluluğu üstlenip soyunma odasını basından korurum; video analiz ve mikro taktik düzeltmelerle takımı reaksiyona hazırlarım."',
          scoreWeight: 12,
          isOptimal: true,
        },
        {
          labelTr: '"Taraftarımızın üzüntüsünü paylaşıyorum, çalışmaya devam ederek şanssızlığı kıracağımıza inanıyorum."',
          scoreWeight: 2,
        },
        {
          labelTr: '"Performansı düşen kaptanları hemen medya önünde eleştirip kadro dışı bırakarak gözdağı veririm."',
          scoreWeight: -5,
        },
        {
          labelTr: '"Suçlu kimse canlı yayında isim veririm; hakemleri ve yönetimin transfer politikasını açıkça hedef alırım."',
          scoreWeight: -13,
        },
      ],
    },
    {
      id: 'bi_5',
      interviewer: 'Futbol Direktörü',
      roleTr: 'Kadro Mühendisliği & Disiplin',
      questionTr: `Yüksek egolu yıldızlar ile yedek kulübesi arasındaki forma adaletini ve maç önü hazırlığını nasıl sağlarsınız?`,
      options: [
        {
          labelTr: '"Haftalık antrenman yoğunluğu ve taktik uyum metriklerine göre 11\'i seçer, her yedek oyuncuya net rol planı veririm."',
          scoreWeight: 12,
          isOptimal: true,
        },
        {
          labelTr: '"Soyunma odasında herkesle arkadaşça iyi ilişkiler kurmaya çalışırım."',
          scoreWeight: 2,
        },
        {
          labelTr: '"İsmi büyük ve yüksek maaşlı oyuncular kötü antrenman yapsa da her zaman 11\'i garantiler."',
          scoreWeight: -5,
        },
        {
          labelTr: '"Oyuncular kendi aralarında liderliği belirler; taktik ve idman temposunu onların keyfine bırakırım."',
          scoreWeight: -13,
        },
      ],
    },
  ];

  return rawQuestions.map((q) => ({
    ...q,
    options: shuffleInterviewOptions(q.options, `${seedBase}:${q.id}`),
  }));
}

export function evaluateBoardInterview(
  club: Club,
  manager: ManagerProfile,
  selectedIndices: number[],
  leagueId: LeagueId,
  interviewWeek = 1,
  cooldownWeeksRemaining = 0
): {
  accepted: boolean;
  score: number;
  requiredScore: number;
  verdictTitle: string;
  boardMessage: string;
} {
  const eligibility = getClubInterviewEligibility(club, manager, cooldownWeeksRemaining);
  const questions = generateBoardInterview(club, manager, leagueId, interviewWeek);
  let interviewPoints = 0;
  let optimalCount = 0;
  let redFlagCount = 0;

  questions.forEach((q, idx) => {
    const picked = q.options[selectedIndices[idx] ?? 0];
    const w = picked?.scoreWeight ?? -5;
    interviewPoints += w;
    if (picked?.isOptimal) optimalCount++;
    if (w <= -10) redFlagCount++;
  });

  // İtibar farkı doğrudan kulüp seviyesine göre ölçülür: kulüpten düşük itibarda bonus değil eksi yazar!
  const repAdjustment = Math.max(-8, Math.min(8, Math.round((manager.reputation - club.reputation) * 0.5)));
  const personalityBonus =
    manager.personality === 'NEGOTIATOR' ? 3 : manager.personality === 'TACTICIAN' ? 2 : 1;
  const totalScore = interviewPoints + repAdjustment + personalityBonus;

  const requiredScore =
    club.reputation >= 80 ? 54 : club.reputation >= 70 ? 48 : 44;
  const minOptimalAnswers = club.reputation >= 70 ? 4 : 3;

  const accepted =
    eligibility.eligible &&
    redFlagCount === 0 &&
    optimalCount >= minOptimalAnswers &&
    totalScore >= requiredScore;

  if (accepted) {
    return {
      accepted: true,
      score: totalScore,
      requiredScore,
      verdictTitle: 'Görüşme Başarılı — Sözleşme Teklifi!',
      boardMessage: `${club.realName} / ${club.fictionalName} yönetim kurulu sunumunuzdan ve taktik vizyonunuzdan etkilendi (Puan: ${totalScore}/${requiredScore}, Doğru Plan: ${optimalCount}/${questions.length}). Göreve hemen başlayabilirsiniz.`,
    };
  }

  let failReason = `Mülakat puanınız (${totalScore}/${requiredScore}) ve stratejik uyumunuz (${optimalCount}/${minOptimalAnswers} üst düzey yanıt) yetersiz bulundu.`;
  if (!eligibility.eligible) {
    failReason = eligibility.reasonTr;
  } else if (redFlagCount > 0) {
    failReason = `Yönetim kurulu mülakatta ${redFlagCount} kritik kırmızı bayrak (disiplin/bütçe/kriz zaafı) tespit etti.`;
  }

  return {
    accepted: false,
    score: totalScore,
    requiredScore,
    verdictTitle: 'Başvuru Reddedildi (6 Hafta Bekleme)',
    boardMessage: `${club.realName} / ${club.fictionalName} yönetimi adaylık sürecini olumsuz sonuçlandırdı. ${failReason} Bu kulüp sizi ${INTERVIEW_COOLDOWN_WEEKS} hafta boyunca tekrar görüşmeye almayacak.`,
  };
}

export interface SpokenTeamTalkOption {
  id: string;
  tone: TeamTalkTone;
  labelTr: string;
  speechTr: string;
}

export function getTeamTalkOptions(
  phase: TeamTalkPhase,
  scoreDiff: number,
  personality: ManagerPersonality
): SpokenTeamTalkOption[] {
  if (phase === 'PRE_MATCH') {
    return [
      {
        id: 'pre_1',
        tone: 'PASSIONATE',
        labelTr: 'Coşkulu Çağrı',
        speechTr: '"Beyler, bugün bu stadyumda terimizin son damlasına kadar savaşacağız. Taraftarımıza unutamayacağı bir 90 dakika borçluyuz!"',
      },
      {
        id: 'pre_2',
        tone: 'TACTICAL',
        labelTr: 'Taktik Disiplin',
        speechTr: '"Hafta boyunca çalıştığımız blok mesafesini koruyun. Topu kaybettiğimiz ilk 5 saniyede alanları kapatıp rakibi hataya zorlayacağız."',
      },
      {
        id: 'pre_3',
        tone: 'AGGRESSIVE',
        labelTr: 'Sert Uyarı',
        speechTr: '"Sahada gevşeklik, basit pas hatası veya yürüyen oyuncu görmek istemiyorum! İlk düdükten itibaren rakibin nefesini kesin."',
      },
      {
        id: 'pre_4',
        tone: 'CALM',
        labelTr: 'Soğukkanlı Güven',
        speechTr: '"Üzerinizde hiçbir baskı yok. Sadece kendi oyunumuzu sakinlikle oynayın, kalite olarak bu maçı çözecek güce fazlasıyla sahibiz."',
      },
      {
        id: 'pre_5',
        tone: 'PASSIONATE',
        labelTr: 'Forma & Arma Ruhu',
        speechTr: '"Bu formanın ağırlığını bilerek çıkın. İkili mücadelelerden asla kaçmayın, her topa hayatınız bağlıymış gibi saldırın!"',
      },
      {
        id: 'pre_6',
        tone: 'TACTICAL',
        labelTr: 'Kanat & Geçiş Planı',
        speechTr: '"Rakip beklerin arkasındaki boşlukları iyi analiz ettik. Sabırlı pas yapıp doğru anda dikine koşularla fişi çekeceğiz."',
      },
      {
        id: 'pre_7',
        tone: personality === 'DESPOT' ? 'AGGRESSIVE' : 'CALM',
        labelTr: personality === 'DESPOT' ? 'Tavizsiz Otorite' : 'Akılcı Odak',
        speechTr:
          personality === 'DESPOT'
            ? '"Burada patron benim ve sahada sadece verdiğim talimatları eksiksiz uygulayanlar kalacak. Çıkın ve kazanın!"'
            : '"İlk 15 dakikada oyunu kontrol altında tutun, panik yapmadan pas ritmimizi oturttuğumuzda fırsatlar kendiliğinden gelecek."',
      },
    ];
  }

  if (phase === 'HALF_TIME') {
    if (scoreDiff < 0) {
      return [
        {
          id: 'ht_lose_1',
          tone: 'AGGRESSIVE',
          labelTr: 'Soyunma Odası Fırtınası',
          speechTr: '"Bu ilk yarıdaki oyun kesinlikle kabul edilemez! Bu formayı giyiyorsanız ikinci yarıda sahayı rakiplere dar etmek zorundasınız!"',
        },
        {
          id: 'ht_lose_2',
          tone: 'PASSIONATE',
          labelTr: 'Geri Dönüş İnancı',
          speechTr: '"Skor tabelasına bakmayın! Bir tek gol bütün maçı çevirir. Başınızı dik tutun, ben size sonuna kadar inanıyorum!"',
        },
        {
          id: 'ht_lose_3',
          tone: 'TACTICAL',
          labelTr: 'Soğukkanlı Düzeltme',
          speechTr: '"Orta sahada boşluk veriyoruz. Çizgileri biraz daha öne çekip merkezde sayısal üstünlüğü alırsak maçı çevireceğiz."',
        },
        {
          id: 'ht_lose_4',
          tone: 'CALM',
          labelTr: 'Paniği Önle',
          speechTr: '"Acele edip uzun toplara vurmayın. 45 dakika daha var; sabırlı ve akıllı kalırsak eşitliği yakalarız."',
        },
        {
          id: 'ht_lose_5',
          tone: 'AGGRESSIVE',
          labelTr: 'Mücadele Resti',
          speechTr: '"İkinci topların hiçbirini kazanamadınız! Mücadeleye girmeyen herkesi kenara almaktan çekinmem, kendinize gelin!"',
        },
        {
          id: 'ht_lose_6',
          tone: 'PASSIONATE',
          labelTr: 'Taraftar İçin Ayağa Kalk',
          speechTr: '"Tribünde bizi destekleyen binlerce insan için ikinci yarıda bambaşka bir karakter gösterme zamanı. Çıkıp hikayeyi baştan yazın!"',
        },
      ];
    }
    if (scoreDiff === 0) {
      return [
        {
          id: 'ht_draw_1',
          tone: 'PASSIONATE',
          labelTr: 'Vitesi Yükselt',
          speechTr: '"Maç ortada ama üstünlüğü almaya çok yakınız. İkinci yarıda biraz daha cesur ve iştahlı olursak 3 puanı söker alırız!"',
        },
        {
          id: 'ht_draw_2',
          tone: 'TACTICAL',
          labelTr: 'Taktik İnce Ayar',
          speechTr: '"Rakibin merkezini iyi kapattık, şimdi kenar oyuncularımızı daha sık çizgiye indirip ceza sahasını kalabalık tutalım."',
        },
        {
          id: 'ht_draw_3',
          tone: 'AGGRESSIVE',
          labelTr: 'Daha Fazla Istek',
          speechTr: '"Beraberlik bize yetmez! Son paslarda çok cömertsiniz, ceza sahası önünde çok daha acımasız olmalısınız."',
        },
        {
          id: 'ht_draw_4',
          tone: 'CALM',
          labelTr: 'Dengeyi Koru',
          speechTr: '"Oyunun kontrolü bizde, aceleci hatalar yapıp rakibe kontra fırsatı vermeyin. Sabrımız galibiyeti getirecek."',
        },
        {
          id: 'ht_draw_5',
          tone: 'TACTICAL',
          labelTr: 'Pres Tuzağı',
          speechTr: '"Rakip bekler yorulmaya başladı. İkinci yarıda pasları o tarafa yönlendirip yüksek presle hataya zorlayalım."',
        },
        {
          id: 'ht_draw_6',
          tone: 'PASSIONATE',
          labelTr: 'Yedekler Dahil Kenetlenme',
          speechTr: '"Sahadaki 11 kadar kulübedeki herkesin enerjisine ihtiyacımız var. Son düdüğe kadar tek vücut gibi savaşacağız!"',
        },
      ];
    }
    return [
      {
        id: 'ht_win_1',
        tone: 'CALM',
        labelTr: 'Skoru & Enerjiyi Koru',
        speechTr: '"Harika bir ilk yarı çıkardınız. Şimdi rehavete kapılmadan topa sahip olun ve enerjinizi akıllıca yönetin."',
      },
      {
        id: 'ht_win_2',
        tone: 'AGGRESSIVE',
        labelTr: 'Rehavete Geçit Yok',
        speechTr: '"Maç henüz bitmedi! Skorun arkasına saklanırsanız rakibi maça ortak edersiniz. İkinci yarıya 0-0 gibi başlayın!"',
      },
      {
        id: 'ht_win_3',
        tone: 'PASSIONATE',
        labelTr: 'Farkı Açın',
        speechTr: '"İlk yarıdaki temponuz muhteşemdi! Aynı coşkuyla devam edip ikinci golü de bulalım ve rakibin umudunu bitirelim."',
      },
      {
        id: 'ht_win_4',
        tone: 'TACTICAL',
        labelTr: 'Kompakt Kontrol',
        speechTr: '"Öndeyiz ama savunma çizgisini gereksiz yere öne çıkarıp arkaya koşu vermeyin. Kontralarda net şanslar yakalayacağız."',
      },
      {
        id: 'ht_win_5',
        tone: 'CALM',
        labelTr: 'Profesyonel Yönetim',
        speechTr: '"Disiplini elden bırakmayın, kart riskine girmeden akıllı paslarla rakibin direncini kırın."',
      },
      {
        id: 'ht_win_6',
        tone: 'TACTICAL',
        labelTr: 'Büyük Takım Refleksi',
        speechTr: '"İlk 15 dakika rakip risk alıp saldıracaktır. Merkezdeki pas üçgenlerini daraltıp bulduğumuz boşlukları cezalandıralım."',
      },
    ];
  }

  // POST_MATCH
  if (scoreDiff > 0) {
    return [
      {
        id: 'pm_win_1',
        tone: 'PASSIONATE',
        labelTr: 'Coşkulu Kutlama',
        speechTr: '"Harikasınız çocuklar! Bugün hem karakter hem kalite koydunuz, bu galibiyeti sonuna kadar hak ettiniz!"',
      },
      {
        id: 'pm_win_2',
        tone: 'CALM',
        labelTr: 'Ayakları Yere Basan Tebrik',
        speechTr: '"Önemli bir 3 puan aldık ama önümüzde uzun bir yol var. Güzel bir toparlanma yapıp hemen sıradaki maça odaklanacağız."',
      },
      {
        id: 'pm_win_3',
        tone: 'TACTICAL',
        labelTr: 'Plan Övgüsü',
        speechTr: '"Hafta içi çalıştığımız her taktik detayı sahaya kusursuz yansıttınız. Disiplininiz için hepinizi tebrik ediyorum."',
      },
      {
        id: 'pm_win_4',
        tone: 'AGGRESSIVE',
        labelTr: 'Yüksek Standart Uyarısı',
        speechTr: '"Kazandık ama son 20 dakikadaki konsantrasyon düşüşünü kabul etmiyorum. Şampiyonluk istiyorsak daha keskin olmalıyız."',
      },
      {
        id: 'pm_win_5',
        tone: 'PASSIONATE',
        labelTr: 'Takım Ruhu Vurgusu',
        speechTr: '"İlk 11\'den sonradan giren arkadaşlarınıza kadar herkes tek yumruk oldu. Bu ruhla önümüzde kimse duramaz!"',
      },
      {
        id: 'pm_win_6',
        tone: 'CALM',
        labelTr: 'Taraftara Armağan',
        speechTr: '"Bizi 90 dakika destekleyen taraftarımıza güzel bir hediye verdiniz. Soyunma odasında bunun keyfini çıkarın."',
      },
    ];
  }

  return [
    {
      id: 'pm_loss_1',
      tone: 'PASSIONATE',
      labelTr: 'Takıma Sahip Çık',
      speechTr: '"Bugün sonuç istediğimiz gibi olmadı ama sahadaki mücadelenizin arkasındayım. Birlikte düşer, birlikte kalkarız."',
    },
    {
      id: 'pm_loss_2',
      tone: 'AGGRESSIVE',
      labelTr: 'Sert Hesaplaşma',
      speechTr: '"Bu sonuç ve umursamazlık bu kulübün seviyesine yakışmadı! Yarın sabah antrenman sahasında herkesin aynaya bakmasını bekliyorum."',
    },
    {
      id: 'pm_loss_3',
      tone: 'TACTICAL',
      labelTr: 'Analiz & Çözüm',
      speechTr: '"Nerede hata yaptığımızı net gördük. Panik yok; video analizle pozisyon hatalarını düzeltip haftaya çok daha güçlü döneceğiz."',
    },
    {
      id: 'pm_loss_4',
      tone: 'CALM',
      labelTr: 'Stresi Dağıt',
      speechTr: '"Futbolda böyle günler vardır. Kafanızı karıştırmayın, iyi dinlenin ve bir sonraki maça temiz bir zihinle hazırlanın."',
    },
    {
      id: 'pm_loss_5',
      tone: 'AGGRESSIVE',
      labelTr: 'Forma Rekabeti Uyarısı',
      speechTr: '"Kimsenin yeri garanti değil! Bu formayı hak ettiğini göstermeyen herkes gelecek hafta kulübede oturur."',
    },
    {
      id: 'pm_loss_6',
      tone: 'PASSIONATE',
      labelTr: 'Reaksiyon Sözü',
      speechTr: '"Bu kayıp canımızı yakmalı ama bizi yıkamaz. Önümüzdeki hafta sahada nasıl reaksiyon verdiğimizi herkese göstereceğiz!"',
    },
  ];
}

export type PressChoice = 'CONFIDENT' | 'HUMBLE' | 'PRESSURE_OPP';

export function evaluatePressQuestion(
  choice: PressChoice,
  personality: ManagerPersonality
): {
  moraleDelta: number;
  confidenceDelta: number;
  repDelta: number;
  headline: string;
  body: string;
} {
  if (choice === 'CONFIDENT') {
    const bonus = personality === 'DESPOT' || personality === 'NEGOTIATOR' ? 1 : 0;
    return {
      moraleDelta: 3 + bonus,
      confidenceDelta: 2,
      repDelta: 0,
      headline: 'Teknik Direktörden Net Mesaj: "Sahaya Kazanmak İçin Çıkıyoruz"',
      body: 'Basın toplantısındaki özgüvenli tavrınız taraftarları heyecanlandırdı, muhabirler kulüp içi inancın altını çizdi.',
    };
  }
  if (choice === 'PRESSURE_OPP') {
    const bonus = personality === 'DESPOT' || personality === 'TACTICIAN' ? 2 : 0;
    return {
      moraleDelta: 2 + bonus,
      confidenceDelta: 1,
      repDelta: 0,
      headline: 'Mind Games Başladı: "Rakibin Zayıf Noktalarını Biliyoruz"',
      body: 'Rakip teknik heyete gönderilen taktiksel mesaj manşetlere taşındı ve maç öncesi tansiyonu yükseltti.',
    };
  }
  // HUMBLE
  const encBonus = personality === 'ENCOURAGING' ? 2 : 0;
  return {
    moraleDelta: 4 + encBonus,
    confidenceDelta: 3,
    repDelta: 0,
    headline: 'Sakin Duruş: "Saygı Duyuyoruz Ama Planımıza Sadığız"',
    body: 'Ölçülü ve profesyonel açıklamalarınız hem basın mensuplarının hem de yönetim kurulunun takdirini topladı.',
  };
}

export function partitionMatchdaySquad(
  club: Club,
  tactics: TacticsConfig
): {
  starters: Player[];
  bench: Player[];
  reserves: Player[];
  injured: Player[];
} {
  const starterIds = new Set(tactics.slots.map((s) => s.playerId).filter(Boolean) as string[]);
  const starters = tactics.slots
    .map((s) => club.players.find((p) => p.id === s.playerId))
    .filter((p): p is Player => Boolean(p));

  const benchIdSet = new Set<string>();
  const bench: Player[] = [];
  for (const id of tactics.benchPlayerIds ?? []) {
    if (bench.length >= 9) break;
    if (starterIds.has(id) || benchIdSet.has(id)) continue;
    const p = club.players.find((pl) => pl.id === id);
    if (p && p.injuredWeeks === 0) {
      benchIdSet.add(id);
      bench.push(p);
    }
  }

  const reserves = club.players
    .filter((p) => !starterIds.has(p.id) && !benchIdSet.has(p.id) && p.injuredWeeks === 0)
    .sort((a, b) => b.ovr - a.ovr);

  const injured = club.players
    .filter((p) => p.injuredWeeks > 0)
    .sort((a, b) => b.injuredWeeks - a.injuredWeeks);

  return { starters, bench, reserves, injured };
}

export function swapPlayerZone(
  tactics: TacticsConfig,
  club: Club,
  playerId: string,
  targetZone: 'STARTER' | 'BENCH' | 'RESERVES',
  targetSlotIndex?: number
): TacticsConfig {
  const targetPlayer = club.players.find((p) => p.id === playerId);
  if (!targetPlayer || targetPlayer.injuredWeeks > 0) return tactics;

  const currentSlotIdx = tactics.slots.findIndex((s) => s.playerId === playerId);
  const currentBench = (tactics.benchPlayerIds ?? []).filter(
    (id) => club.players.some((p) => p.id === id && p.injuredWeeks === 0)
  );
  const inBench = currentBench.includes(playerId);

  if (targetZone === 'BENCH') {
    if (inBench) return tactics;
    if (currentSlotIdx !== -1) {
      const slotRole = tactics.slots[currentSlotIdx].role;
      const starterIds = new Set(tactics.slots.map((s) => s.playerId).filter(Boolean) as string[]);
      const candidateIds = [
        ...currentBench,
        ...club.players
          .filter((p) => !starterIds.has(p.id) && p.injuredWeeks === 0)
          .sort((a, b) => b.ovr - a.ovr)
          .map((p) => p.id),
      ];
      const replacementId = candidateIds
        .map((id) => club.players.find((p) => p.id === id)!)
        .filter(Boolean)
        .sort(
          (a, b) =>
            getRoleCompatibility(b.naturalRole, slotRole, b.secondaryRoles) * b.ovr -
            getRoleCompatibility(a.naturalRole, slotRole, a.secondaryRoles) * a.ovr
        )[0]?.id;

      if (!replacementId) return tactics;
      const nextSlots = tactics.slots.map((s, idx) =>
        idx === currentSlotIdx ? { ...s, playerId: replacementId } : s
      );
      const nextBench = [
        playerId,
        ...currentBench.filter((id) => id !== replacementId && id !== playerId),
      ].slice(0, 9);
      return { ...tactics, slots: nextSlots, benchPlayerIds: nextBench };
    }

    const nextBench = [...currentBench.filter((id) => id !== playerId), playerId].slice(-9);
    return { ...tactics, benchPlayerIds: nextBench };
  }

  if (targetZone === 'RESERVES') {
    if (currentSlotIdx !== -1) {
      const slotRole = tactics.slots[currentSlotIdx].role;
      const starterIds = new Set(tactics.slots.map((s) => s.playerId).filter(Boolean) as string[]);
      const replacement = club.players
        .filter((p) => !starterIds.has(p.id) && p.id !== playerId && p.injuredWeeks === 0)
        .sort(
          (a, b) =>
            getRoleCompatibility(b.naturalRole, slotRole, b.secondaryRoles) * b.ovr -
            getRoleCompatibility(a.naturalRole, slotRole, a.secondaryRoles) * a.ovr
        )[0];
      if (!replacement) return tactics;
      const nextSlots = tactics.slots.map((s, idx) =>
        idx === currentSlotIdx ? { ...s, playerId: replacement.id } : s
      );
      const nextBench = currentBench.filter((id) => id !== replacement.id && id !== playerId);
      return { ...tactics, slots: nextSlots, benchPlayerIds: nextBench };
    }
    return {
      ...tactics,
      benchPlayerIds: currentBench.filter((id) => id !== playerId),
    };
  }

  // targetZone === 'STARTER'
  if (currentSlotIdx !== -1) return tactics;
  let slotIdx = targetSlotIndex ?? -1;
  if (slotIdx < 0 || slotIdx >= tactics.slots.length) {
    let bestScore = -1;
    tactics.slots.forEach((s, idx) => {
      const score = getRoleCompatibility(targetPlayer.naturalRole, s.role, targetPlayer.secondaryRoles);
      if (score > bestScore) {
        bestScore = score;
        slotIdx = idx;
      }
    });
  }
  if (slotIdx < 0) slotIdx = 0;

  const displacedId = tactics.slots[slotIdx].playerId;
  const nextSlots = tactics.slots.map((s, idx) =>
    idx === slotIdx ? { ...s, playerId } : s
  );
  let nextBench = currentBench.filter((id) => id !== playerId);
  if (displacedId && !nextBench.includes(displacedId)) {
    nextBench = [displacedId, ...nextBench].slice(0, 9);
  }
  return { ...tactics, slots: nextSlots, benchPlayerIds: nextBench };
}

export function generateInitialInbox(
  club: Club,
  leagueId: LeagueId,
  manager: ManagerProfile,
  licenseMode: LicenseMode,
  currentWeek: number
): InboxMessage[] {
  const clubName = getClubDisplayName(club, licenseMode);
  const leagueNames: Record<LeagueId, string> = {
    SUPER_LIG: 'Trendyol Süper Lig',
    TR_1_LIG: 'Trendyol 1. Lig',
    TR_2_LIG_BEYAZ: 'Nesine 2. Lig Beyaz Grup',
    TR_2_LIG_KIRMIZI: 'Nesine 2. Lig Kırmızı Grup',
    TR_3_LIG_1: 'Nesine 3. Lig 1. Grup',
    TR_3_LIG_2: 'Nesine 3. Lig 2. Grup',
    TR_3_LIG_3: 'Nesine 3. Lig 3. Grup',
    PREMIER_LEAGUE: 'Premier League',
    LA_LIGA: 'EA Sports La Liga',
    SERIE_A: 'Serie A Enilive',
    BUNDESLIGA: 'Bundesliga',
    LIGUE_1: 'Ligue 1',
    EREDIVISIE: 'Eredivisie',
    LIGA_PORTUGAL: 'Liga Portugal',
    BELGIAN_PRO_LEAGUE: 'Belçika Pro League',
    EFL_CHAMPIONSHIP: 'EFL Championship',
    MLS: 'Major League Soccer (MLS)',
    SAUDI_PRO_LEAGUE: 'Roshn Saudi Pro League',
  };
  const leagueName = leagueNames[leagueId] ?? 'Trendyol Süper Lig';
  const starPlayer = [...club.players].sort((a, b) => b.ovr - a.ovr)[0];
  const starName = starPlayer ? getPlayerDisplayName(starPlayer, licenseMode) : 'Kaptan';

  return [
    {
      id: `inbox_init_board_${club.id}_${currentWeek}`,
      week: currentWeek,
      sender: 'Yönetim Kurulu Başkanı',
      senderRole: clubName,
      subject: `${clubName} Göreve Başlama Brifingi & Mali Disiplin`,
      body: `Sayın ${manager.firstName} ${manager.lastName}, ${leagueName} 2026–27 sezonu için ${clubName} teknik direktörlüğüne hoş geldiniz. Yönetim kurulu olarak sezon hedefimizi "${club.boardExpectation}" olarak belirledik. Mevcut transfer bütçemiz ${formatMoney(club.transferBudget)} ve haftalık maaş tavanımız ${formatMoney(club.wageBudgetWeekly)} seviyesindedir. Harcamalarda FFP / PSR kurallarına azami dikkat göstermenizi bekliyoruz.`,
      category: 'BOARD',
      read: false,
      urgent: true,
      actionLabel: 'Finans & Bütçeyi İncele',
      targetScreen: 'FINANCE',
    },
    {
      id: `inbox_init_tactics_${club.id}_${currentWeek}`,
      week: currentWeek,
      sender: 'Baş Antrenör Ekibi',
      senderRole: 'Taktik & Analiz Departmanı',
      subject: `Maç Günü 11, Yedek Kulübesi (9) ve Kadro Dışı Planlaması`,
      body: `Hocam, sezon öncesi ilk taktik raporumuz hazır. 3D Taktik Sahasında hem İlk 11'i sürükleyip düzenleyebilir hem de 9 kişilik maç günü yedek kulübesi ile kadro dışı oyuncuları belirleyebilirsiniz. Takımın kilit ismi ${starName} (${starPlayer?.ovr ?? 78} OVR) kamp dönemini yüksek formla tamamladı.`,
      category: 'MATCH',
      read: false,
      actionLabel: '3D Taktik Tahtasını Aç',
      targetScreen: 'TACTICS',
    },
    {
      id: `inbox_init_scout_${club.id}_${currentWeek}`,
      week: currentWeek,
      sender: 'Baş Gözlemci',
      senderRole: 'Transfer İstihbarat',
      subject: `${leagueName} Transfer Penceresi: Serbest & Kiralık Fırsatları`,
      body: `Avrupa genelinde 50'den fazla oyuncu izleme listemize eklendi. Nakit bütçeyi zorlamadan güçlenmek isterseniz Serbest Oyuncular (€0 bonservis) ve Kiralık Genç Yıldızlar listesini kontrol etmenizi öneririz. Rakipler pazarlıklarda çok inatçı davranıyor; ilk teklifte anlaşma beklemiyoruz.`,
      category: 'SCOUT',
      read: false,
      actionLabel: 'Transfer Merkezine Git',
      targetScreen: 'TRANSFERS',
    },
  ];
}

export function generateWeeklyInbox(
  club: Club,
  allClubs: Club[],
  nextFixture: Fixture | undefined,
  newInjuries: Array<{ playerName: string; injuryName: string; weeks: number }>,
  licenseMode: LicenseMode,
  nextWeek: number,
  lastResult?: { opponentName: string; myGoals: number; oppGoals: number }
): InboxMessage[] {
  const messages: InboxMessage[] = [];

  if (lastResult) {
    const won = lastResult.myGoals > lastResult.oppGoals;
    const drew = lastResult.myGoals === lastResult.oppGoals;
    messages.push({
      id: `inbox_post_${nextWeek}_${club.id}`,
      week: nextWeek,
      sender: 'Performans & Medya Masası',
      senderRole: 'Maç Raporu',
      subject: won
        ? `Galibiyet Raporu: ${lastResult.opponentName} (${lastResult.myGoals}-${lastResult.oppGoals})`
        : drew
        ? `Beraberlik Analizi: ${lastResult.opponentName} (${lastResult.myGoals}-${lastResult.oppGoals})`
        : `Mağlubiyet Uyarısı: ${lastResult.opponentName} (${lastResult.myGoals}-${lastResult.oppGoals})`,
      body: won
        ? `Tebrikler hocam! ${lastResult.opponentName} karşısında alınan ${lastResult.myGoals}-${lastResult.oppGoals} skor taraftar ve yönetim güvenini yükseltti. Genç oyuncuların maç ritmi gelişimine yansıdı.`
        : drew
        ? `${lastResult.opponentName} maçı ${lastResult.myGoals}-${lastResult.oppGoals} sona erdi. Önümüzdeki hafta kondisyon ve rol uyumunu gözden geçirmekte fayda var.`
        : `${lastResult.opponentName} karşısındaki ${lastResult.myGoals}-${lastResult.oppGoals} yenilgi sonrası yönetim kurulu taktiksel tepki bekliyor. Pres şiddetini ve yorgun oyuncuları rotasyona almayı değerlendirin.`,
      category: 'MATCH',
      read: false,
      urgent: !won && !drew,
      actionLabel: 'Puan Durumuna Bak',
      targetScreen: 'STANDINGS',
    });
  }

  if (newInjuries.length > 0) {
    const lines = newInjuries
      .map((inj) => `• ${inj.playerName}: ${inj.injuryName} (${inj.weeks} hafta sahalardan uzak)`)
      .join('\n');
    messages.push({
      id: `inbox_med_${nextWeek}_${club.id}`,
      week: nextWeek,
      sender: 'Kulüp Başhekimi',
      senderRole: 'Sağlık Kurulu',
      subject: `Acil Revir Raporu: ${newInjuries.length} Yeni Sakatlık`,
      body: `Haftalık fiziksel tarama sonuçları:\n${lines}\n\nSakatlanan oyuncular maç günü kadrosundan otomatik olarak çıkarıldı. Yedek kulübesini ve ilk 11'i güncellemeniz gerekiyor.`,
      category: 'MEDICAL',
      read: false,
      urgent: true,
      actionLabel: 'Kadro & Yedekleri Düzenle',
      targetScreen: 'TACTICS',
    });
  }

  if (nextFixture) {
    const isHome = nextFixture.homeClubId === club.id;
    const oppClub = allClubs.find((c) => c.id === (isHome ? nextFixture.awayClubId : nextFixture.homeClubId));
    const oppName = oppClub ? getClubDisplayName(oppClub, licenseMode) : 'Rakip';
    const derby = isDerbyFixture(nextFixture.homeClubId, nextFixture.awayClubId);
    if (derby) {
      messages.push({
        id: `inbox_derby_${nextWeek}_${club.id}`,
        week: nextWeek,
        sender: 'Yardımcı Antrenör',
        senderRole: 'Maç Önü Brifingi',
        subject: `DERBİ ALARMI: ${derby} — ${oppName}`,
        body: `${nextWeek}. haftada ${isHome ? 'evimizde' : 'deplasmanda'} ${oppName} ile kritik ${derby} mücadelesine çıkıyoruz! Taraftar beklentisi tavan yapmış durumda; yanlış taktik veya yorgun 11 ağır bedel ödetebilir.`,
        category: 'BOARD',
        read: false,
        urgent: true,
        actionLabel: 'Taktik Hazırlığı',
        targetScreen: 'TACTICS',
      });
    }
  }

  return messages;
}

export function generatePressConferenceQuestions(
  club: Club,
  oppClub: Club | undefined,
  week: number,
  derbyLabel: string | null,
  licenseMode: LicenseMode
): PressQuestion[] {
  const clubName = getClubDisplayName(club, licenseMode);
  const oppName = oppClub ? getClubDisplayName(oppClub, licenseMode) : 'rakibimiz';
  return [
    {
      id: `pq_1_${week}`,
      journalist: 'Burak Özdemir',
      outlet: 'Zephyr Spor Muhabiri',
      question: derbyLabel
        ? `${week}. haftada ${oppName} ile büyük ${derbyLabel} mücadelesine çıkıyorsunuz. Soyunma odasındaki hava ve maça yaklaşımınız nasıl?`
        : `${week}. hafta öncesinde ${clubName} taraftarına ve ${oppName} karşısındaki oyun planınıza dair ne söylemek istersiniz?`,
      options: [
        { choice: 'CONFIDENT', label: '"Sahaya sadece 3 puan için çıkacağız, kimse kalitemizden şüphe etmesin."' },
        { choice: 'HUMBLE', label: '"Rakibe saygı duyuyoruz ama disiplinli planımızla sahadan istediğimizi alacağız."' },
        { choice: 'PRESSURE_OPP', label: '"Rakibin savunma zaaflarını tek tek çözdük, baskımız altında dağılacaklar."' },
      ],
    },
    {
      id: `pq_2_${week}`,
      journalist: 'Elena Martín',
      outlet: 'Avrupa Futbol Masası',
      question: `Sıkışık fikstürde kadro rotasyonu, fiziksel yorgunluk ve yüksek sakatlık riskini nasıl dengelemeyi planlıyorsunuz?`,
      options: [
        { choice: 'HUMBLE', label: '"Sağlık kurulumuz ve kondisyonerlerimizle her oyuncunun yükünü bilimsel verilerle yönetiyoruz."' },
        { choice: 'CONFIDENT', label: '"Kadro derinliğimize ve genç oyuncularımızın enerjisine sonuna kadar güveniyorum."' },
        { choice: 'PRESSURE_OPP', label: '"Bizim fiziksel tempomuza 90 dakika dayanabilecek takım sayısı ligde çok az."' },
      ],
    },
    {
      id: `pq_3_${week}`,
      journalist: 'Serkan Yılmazer',
      outlet: 'Tribün Gündemi',
      question: `Yönetimin sezon hedefi ("${club.boardExpectation}") ve FFP mali disiplin baskısı kararlarınızı nasıl etkiliyor?`,
      options: [
        { choice: 'HUMBLE', label: '"Kulüp bütçesine sadık kalarak sahadaki emeğimiz ve organizasyonumuzla hedefe yürüyoruz."' },
        { choice: 'CONFIDENT', label: '"Baskı büyük kulüplerin doğasında var, bu sorumluluk bizi daha da keskinleştiriyor."' },
        { choice: 'PRESSURE_OPP', label: '"Masada değil sahada konuşuruz; rakiplerimiz bizim oyun gücümüzü hesaplamak zorunda."' },
      ],
    },
    {
      id: `pq_4_${week}`,
      journalist: 'Lukas Weber',
      outlet: 'Taktik Analiz Dergisi',
      question: `Son antrenmanlarda farklı diziliş ve pres varyasyonları denediğiniz konuşuluyor. Rakip teknik direktörün sürpriz hamlelerine karşı B planınız hazır mı?`,
      options: [
        { choice: 'CONFIDENT', label: '"Birden fazla oyun şablonuna hakimiz; maç içinde sistemi değiştirebilecek esnekliğe sahibiz."' },
        { choice: 'PRESSURE_OPP', label: '"Biz kendi oyunumuzu dayatacağız; önlem alması gereken taraf biz değil rakibimiz."' },
        { choice: 'HUMBLE', label: '"Detayları sahaya saklıyoruz; önemli olan oyuncularımızın görev bilincini 90 dakikaya yayması."' },
      ],
    },
    {
      id: `pq_5_${week}`,
      journalist: 'Claire Bennett',
      outlet: 'Transfer & Akademi Dosyası',
      question: `Transfer penceresindeki zorlu pazarlıklar, yüksek menajer komisyonları ve kulüp akademisinden gençlerin A takıma çıkışı hakkında görüşünüz nedir?`,
      options: [
        { choice: 'HUMBLE', label: '"Hak etmeyen hiçbir kontratı kulübe yüklemeyiz; formayı çalışkan gençlere açmaktan çekinmeyiz."' },
        { choice: 'CONFIDENT', label: '"Doğru profilleri kadroya katarken mevcut yıldızlarımızın gelişimine de liderlik ediyoruz."' },
        { choice: 'PRESSURE_OPP', label: '"Transferde kimseye boyun eğmeyiz; elimizdeki kadro bile rakiplere üstünlük kurmaya yeter."' },
      ],
    },
  ];
}

// Haftalık antrenman motoru ./injuryEngine modülünden re-export edilir.

export function generateScoutReport(
  player: Player,
  clubName: string,
  leagueId: LeagueId,
  chiefScoutRating: number,
  week: number,
  licenseMode: LicenseMode
): ScoutReport {
  const accuracy = Math.min(0.98, 0.72 + (chiefScoutRating - 60) * 0.008);
  const spread = Math.max(1, Math.round((1 - accuracy) * 10));
  const potLow = Math.max(player.ovr, player.potential - spread);
  const potHigh = Math.min(99, player.potential + spread);

  const score = player.ovr + (player.potential - player.ovr) * 0.55 + (player.age <= 23 ? 4 : 0);
  const grade: ScoutReport['grade'] =
    score >= 86 ? 'A+' : score >= 80 ? 'A' : score >= 74 ? 'B' : 'C';

  const pros: string[] = [];
  const cons: string[] = [];
  if (player.attributes.pace >= 82) pros.push('Üst düzey hız ve patlayıcılık');
  if (player.attributes.passing >= 82) pros.push('Elit pas vizyonu ve oyun kurulumu');
  if (player.attributes.shooting >= 82) pros.push('Ceza sahası içi bitiricilik');
  if (player.attributes.defending >= 82) pros.push('Sağlam pozisyon alma & ikili mücadele');
  if (player.potential - player.ovr >= 6) pros.push('Yüksek potansiyel gelişim tavanı');
  if (pros.length === 0) pros.push('Takım disiplinine uyumlu dengeli profil');

  if (player.age >= 32) cons.push('Yaşa bağlı fiziksel düşüş ve yeniden satış değeri riski');
  if (player.attributes.stamina < 70) cons.push('Yüksek pres sistemlerinde erken yorulma');
  if (player.marketValue >= 35_000_000) cons.push('İnatçı kulüp yüksek bonservis talep edecektir');
  if (cons.length === 0) cons.push('Uyum süreci için ilk haftalarda rotasyon gerekebilir');

  return {
    id: `scr_${player.id}_w${week}`,
    playerId: player.id,
    playerName: getPlayerDisplayName(player, licenseMode),
    clubName,
    leagueId,
    role: player.naturalRole,
    age: player.age,
    ovr: player.ovr,
    potentialRange: potLow === potHigh ? `${potHigh}` : `${potLow}–${potHigh}`,
    grade,
    estimatedFee: Math.round(player.marketValue * 1.25),
    estimatedWage: Math.round(player.weeklyWage * 1.15),
    pros,
    cons,
    scoutedWeek: week,
  };
}

// Sağlık Merkezi müdahale hesabı ./injuryEngine modülünden re-export edilir.

export interface TeamReportFormEntry {
  playerId: string;
  name: string;
  fictionalName: string;
  role: PlayerRole;
  ovr: number;
  condition: number;
  morale: number;
  sharpness: number;
  formScore: number;
  injuredWeeks: number;
}

export interface TeamReportSummary {
  avgOvr: number;
  fullSquadAvgOvr: number;
  avgAge: number;
  totalWeeklyWage: number;
  wageUsagePct: number;
  lines: Array<{
    group: 'GK' | 'DEF' | 'MID' | 'FWD';
    label: string;
    avgOvr: number;
    leagueAvg: number;
    count: number;
    stars: number; // 1-5
  }>;
  strengths: string[];
  weaknesses: string[];
  topInForm: TeamReportFormEntry[];
  outOfForm: TeamReportFormEntry[];
  hasFormData: boolean;
}

export function computePlayerFormScore(p: Player): number {
  const base = p.condition * 0.35 + p.morale * 0.35 + p.sharpness * 0.3;
  const penalty = p.injuredWeeks > 0 ? Math.min(25, p.injuredWeeks * 6) : 0;
  return Math.max(0, Math.min(100, Math.round(base - penalty)));
}

export function buildTeamReport(
  club: Club,
  leagueClubs: Club[],
  options?: { matchesPlayed?: number }
): TeamReportSummary {
  const groups: Array<{ group: 'GK' | 'DEF' | 'MID' | 'FWD'; label: string }> = [
    { group: 'GK', label: 'Kaleciler' },
    { group: 'DEF', label: 'Savunma Hattı' },
    { group: 'MID', label: 'Orta Saha' },
    { group: 'FWD', label: 'Hücum & Kanatlar' },
  ];

  const allLeaguePlayers = leagueClubs.flatMap((c) => c.players);
  const avg = (nums: number[]) =>
    nums.length ? Math.round((nums.reduce((a, b) => a + b, 0) / nums.length) * 10) / 10 : 0;

  const lines = groups.map((g) => {
    const mine = club.players.filter((p) => p.positionGroup === g.group).sort((a, b) => b.ovr - a.ovr);
    const topMine = mine.slice(0, g.group === 'GK' ? 1 : 4).map((p) => p.ovr);
    const leagueTop = allLeaguePlayers
      .filter((p) => p.positionGroup === g.group)
      .map((p) => p.ovr);
    const myAvg = avg(topMine);
    const lAvg = avg(leagueTop);
    const stars = Math.max(1, Math.min(5, Math.round((myAvg - 65) / 5)));
    return {
      group: g.group,
      label: g.label,
      avgOvr: myAvg,
      leagueAvg: lAvg,
      count: mine.length,
      stars,
    };
  });

  const strengths: string[] = [];
  const weaknesses: string[] = [];
  for (const l of lines) {
    if (l.avgOvr >= l.leagueAvg + 2.5) {
      strengths.push(`${l.label} lig ortalamasının üzerinde (${l.avgOvr} — Lig ${l.leagueAvg})`);
    } else if (l.avgOvr < l.leagueAvg - 1.5) {
      weaknesses.push(`${l.label} lig ortalamasının gerisinde (${l.avgOvr} — Lig ${l.leagueAvg})`);
    }
    if ((l.group === 'GK' && l.count < 2) || (l.group !== 'GK' && l.count < 5)) {
      weaknesses.push(`${l.label} derinliği kritik düzeyde az (${l.count} oyuncu)`);
    }
  }

  const totalWeeklyWage = club.players.reduce((s, p) => s + p.weeklyWage, 0);
  const wageUsagePct = Math.round((totalWeeklyWage / Math.max(1, club.wageBudgetWeekly)) * 100);
  if (wageUsagePct > 92) weaknesses.push(`Maaş tavanının %${wageUsagePct} kadarı dolu — FFP dar boğazı!`);
  else if (wageUsagePct < 78) strengths.push(`Esnek maaş alanı (%${wageUsagePct} kullanım)`);

  if (strengths.length === 0) strengths.push('Kadro dengesi istikrarlı ve uyumlu.');
  if (weaknesses.length === 0) weaknesses.push('Belirgin yapısal zafiyet görülmüyor; kondisyona odaklanın.');

  const formEntries: TeamReportFormEntry[] = club.players.map((p) => ({
    playerId: p.id,
    name: p.realName,
    fictionalName: p.fictionalName,
    role: p.naturalRole,
    ovr: p.ovr,
    condition: p.condition,
    morale: p.morale,
    sharpness: p.sharpness,
    formScore: computePlayerFormScore(p),
    injuredWeeks: p.injuredWeeks,
  }));
  const uniqueFormScores = new Set(formEntries.map((e) => e.formScore));
  const matchesPlayedOk =
    typeof options?.matchesPlayed === 'number' ? options.matchesPlayed > 0 : true;
  const hasFormData = formEntries.length >= 2 && matchesPlayedOk && uniqueFormScores.size > 1;
  const byBestForm = hasFormData
    ? [...formEntries].sort(
        (a, b) => b.formScore - a.formScore || b.ovr - a.ovr || a.name.localeCompare(b.name, 'tr')
      )
    : [];
  const topInForm = hasFormData ? byBestForm.slice(0, 3) : [];
  const topIds = new Set(topInForm.map((e) => e.playerId));
  const outOfForm = hasFormData
    ? [...formEntries]
        .filter((e) => !topIds.has(e.playerId))
        .sort((a, b) => a.formScore - b.formScore || a.condition - b.condition || a.ovr - b.ovr)
        .slice(0, 3)
    : [];

  const activeLineAvgs = lines.filter((l) => l.count > 0).map((l) => l.avgOvr);
  return {
    avgOvr: avg(activeLineAvgs),
    fullSquadAvgOvr: avg(club.players.map((p) => p.ovr)),
    avgAge: avg(club.players.map((p) => p.age)),
    totalWeeklyWage,
    wageUsagePct,
    lines,
    strengths,
    weaknesses,
    topInForm,
    outOfForm,
    hasFormData,
  };
}

export function evaluateAchievements(
  current: AchievementDef[],
  stats: {
    wins: number;
    cleanSheets: number;
    derbyWins: number;
    fourGoalGames: number;
    winStreak: number;
    transfersSigned: number;
    freeOrLoansSigned: number;
    scoutReports: number;
    trainingsApplied: number;
    pressDone: number;
    staffHired: number;
    youthOvrGains: number;
    boardConfidence: number;
    licenseFull: boolean;
    week: number;
  }
): { next: AchievementDef[]; newlyUnlocked: AchievementDef[] } {
  const progressMap: Record<string, number> = {
    first_win: stats.wins,
    clean_sheet_3: stats.cleanSheets,
    derby_king: stats.derbyWins,
    high_scorer: stats.fourGoalGames,
    win_streak_5: stats.winStreak,
    first_signing: stats.transfersSigned,
    free_master: stats.freeOrLoansSigned,
    scout_guru: stats.scoutReports,
    training_master: stats.trainingsApplied,
    press_ace: stats.pressDone,
    staff_upgrade: stats.staffHired,
    wonderkid_rise: stats.youthOvrGains,
    board_darling: stats.boardConfidence,
    full_license: stats.licenseFull ? 1 : 0,
    steady_winner: stats.wins,
  };

  const newlyUnlocked: AchievementDef[] = [];
  const next = current.map((ach) => {
    const p = Math.max(ach.progress, progressMap[ach.id] ?? 0);
    const shouldUnlock = ach.unlocked || p >= ach.target;
    if (shouldUnlock && !ach.unlocked) {
      const updated = {
        ...ach,
        unlocked: true,
        unlockedWeek: stats.week,
        progress: ach.target,
      };
      newlyUnlocked.push(updated);
      return updated;
    }
    return { ...ach, progress: Math.min(ach.target, p) };
  });

  return { next, newlyUnlocked };
}

export const SAVE_SLOT_COUNT = 5;

export function getSaveSlotKey(slot: number): string {
  return `zm27_save_slot_${slot}`;
}

export function listSaveSlots(): Array<SaveSlotSummary | null> {
  if (typeof window === 'undefined') {
    return Array.from({ length: SAVE_SLOT_COUNT }, () => null);
  }
  const out: Array<SaveSlotSummary | null> = [];
  for (let i = 1; i <= SAVE_SLOT_COUNT; i++) {
    try {
      const raw = appStorage.getItem(getSaveSlotKey(i));
      if (!raw) {
        out.push(null);
        continue;
      }
      const parsed = JSON.parse(raw) as { summary?: SaveSlotSummary };
      out.push(parsed.summary ?? null);
    } catch {
      out.push(null);
    }
  }
  return out;
}

export function writeSaveSlot(slot: number, summary: SaveSlotSummary, payload: unknown): boolean {
  if (typeof window === 'undefined') return false;
  try {
    appStorage.setItem(getSaveSlotKey(slot), JSON.stringify({ summary, payload }));
    return true;
  } catch {
    return false;
  }
}

export function readSaveSlot<T>(slot: number): { summary: SaveSlotSummary; payload: T } | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = appStorage.getItem(getSaveSlotKey(slot));
    if (!raw) return null;
    return JSON.parse(raw) as { summary: SaveSlotSummary; payload: T };
  } catch {
    return null;
  }
}

export function deleteSaveSlot(slot: number): void {
  if (typeof window === 'undefined') return;
  try {
    appStorage.removeItem(getSaveSlotKey(slot));
  } catch {
    // ignore
  }
}



