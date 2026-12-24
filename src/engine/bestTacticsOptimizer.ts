import { FORMATION_TEMPLATES } from './database';
import { calculateTacticalStrength, getRoleCompatibility } from './hardcoreRules';
import type { Club, FormationId, Player, SetPiecesConfig, TacticalSlot, TacticsConfig } from './types';

export interface OptimalTacticsResult {
  formation: FormationId;
  slots: TacticalSlot[];
  benchPlayerIds: string[];
  overall: number;
  attack: number;
  midfield: number;
  defense: number;
}

const PLAYABLE_FORMATIONS = (Object.keys(FORMATION_TEMPLATES) as FormationId[]).filter(
  (f) => f !== 'CUSTOM'
);

function conditionWeight(condition: number): number {
  if (condition < 60) return 0.72;
  if (condition < 75) return 0.87;
  return 0.96 + (condition - 75) * 0.002;
}

function slotFitScore(player: Player, slotRole: TacticalSlot['role']): number {
  const isGkSlot = slotRole === 'GK';
  const isGkPlayer = player.naturalRole === 'GK';
  if (isGkSlot && !isGkPlayer) return player.ovr * 0.25;
  if (!isGkSlot && isGkPlayer) return player.ovr * 0.22;

  const compat = getRoleCompatibility(player.naturalRole, slotRole, player.secondaryRoles);
  const cond = conditionWeight(player.condition ?? 100);
  const moraleBonus = ((player.morale ?? 75) - 70) * 0.05;
  return player.ovr * compat * cond + moraleBonus;
}

function slotPriority(role: TacticalSlot['role']): number {
  if (role === 'GK') return 0;
  if (role === 'LB' || role === 'RB' || role === 'LWB' || role === 'RWB') return 1;
  if (role === 'LW' || role === 'RW' || role === 'LM' || role === 'RM') return 2;
  if (role === 'ST') return 3;
  if (role === 'CB') return 4;
  if (role === 'CDM' || role === 'CAM') return 5;
  return 6;
}

function assignPlayersToSlotTemplates(
  availablePlayers: Player[],
  template: Array<{ role: TacticalSlot['role']; x: number; z: number }>
): TacticalSlot[] {
  const pool = [...availablePlayers];

  const orderedIndices = template
    .map((s, idx) => ({ idx, prio: slotPriority(s.role) }))
    .sort((a, b) => a.prio - b.prio)
    .map((x) => x.idx);

  const assignedPlayers: Array<Player | null> = new Array(template.length).fill(null);
  const usedIds = new Set<string>();

  // 1. Geçiş: Doğal mevkisi slotla birebir eşleşen ve başka biri tarafından açık ara geçilmeyen oyuncuları kilitle
  for (const idx of orderedIndices) {
    const slot = template[idx];
    const remaining = pool.filter((p) => !usedIds.has(p.id));
    if (remaining.length === 0) continue;

    const exactCandidates = remaining
      .filter((p) => p.naturalRole === slot.role)
      .sort((a, b) => slotFitScore(b, slot.role) - slotFitScore(a, slot.role));
    if (exactCandidates.length === 0) continue;

    const bestOverall = [...remaining].sort(
      (a, b) => slotFitScore(b, slot.role) - slotFitScore(a, slot.role)
    )[0];
    const bestExact = exactCandidates[0];
    if (!bestOverall || slotFitScore(bestExact, slot.role) >= slotFitScore(bestOverall, slot.role) - 1.5) {
      assignedPlayers[idx] = bestExact;
      usedIds.add(bestExact.id);
    }
  }

  // 2. Geçiş: Kalan boş slotları en yüksek slotFitScore'a göre doldur
  for (const idx of orderedIndices) {
    if (assignedPlayers[idx]) continue;
    const slot = template[idx];
    const remaining = pool.filter((p) => !usedIds.has(p.id));
    if (remaining.length === 0) continue;

    remaining.sort((a, b) => slotFitScore(b, slot.role) - slotFitScore(a, slot.role));
    const best = remaining[0];
    if (best) {
      assignedPlayers[idx] = best;
      usedIds.add(best.id);
    }
  }

  // Yerel 2'li takas iyileştirmesi: mevcut 11 içinde iki oyuncuyu yer değiştirmek toplam uyumu artırıyorsa takas et
  let improved = true;
  let guard = 0;
  while (improved && guard < 20) {
    improved = false;
    guard++;
    for (let i = 0; i < template.length; i++) {
      for (let j = i + 1; j < template.length; j++) {
        const pA = assignedPlayers[i];
        const pB = assignedPlayers[j];
        if (!pA || !pB) continue;
        const cur = slotFitScore(pA, template[i].role) + slotFitScore(pB, template[j].role);
        const swapped = slotFitScore(pB, template[i].role) + slotFitScore(pA, template[j].role);
        if (swapped > cur + 0.05) {
          assignedPlayers[i] = pB;
          assignedPlayers[j] = pA;
          improved = true;
        }
      }
    }
  }

  return template.map((slot, idx) => ({
    slotIndex: idx,
    role: slot.role,
    x: slot.x,
    z: slot.z,
    playerId: assignedPlayers[idx]?.id ?? null,
  }));
}

function getAvailableSquadPool(players: Player[]): Player[] {
  const fitAndEligible = players.filter(
    (p) => p.injuredWeeks === 0 && (p.condition ?? 100) >= 35
  );
  if (fitAndEligible.length >= 11) return fitAndEligible;
  const uninjured = players.filter((p) => p.injuredWeeks === 0);
  if (uninjured.length >= 11) return uninjured;
  return players;
}

function buildOptimalBenchIds(availablePool: Player[], slots: TacticalSlot[]): string[] {
  const starterIds = new Set(slots.map((s) => s.playerId).filter(Boolean) as string[]);
  const benchPool = availablePool
    .filter((p) => !starterIds.has(p.id))
    .sort(
      (a, b) =>
        b.ovr * conditionWeight(b.condition ?? 100) -
        a.ovr * conditionWeight(a.condition ?? 100)
    );
  const benchGk = benchPool.find((p) => p.naturalRole === 'GK');
  const otherBench = benchPool.filter((p) => p.id !== benchGk?.id);
  const pickedBench = benchGk ? [benchGk, ...otherBench.slice(0, 8)] : otherBench.slice(0, 9);
  return pickedBench.map((p) => p.id);
}

/**
 * Diziliş değiştiğinde mevcut ilk 11 oyuncularını indeks sırasına göre değil,
 * yeni dizilişin mevkilerine en yüksek doğal uyumla yeniden yerleştirir.
 */
export function realignSlotsToFormation(
  currentSlots: TacticalSlot[],
  players: Player[],
  formation: FormationId
): TacticalSlot[] {
  if (formation === 'CUSTOM') return currentSlots;
  const template = FORMATION_TEMPLATES[formation] ?? FORMATION_TEMPLATES['4-2-3-1'];
  const currentStarters: Player[] = [];
  const seen = new Set<string>();
  for (const s of currentSlots) {
    if (!s.playerId || seen.has(s.playerId)) continue;
    const pl = players.find((p) => p.id === s.playerId);
    if (pl) {
      seen.add(pl.id);
      currentStarters.push(pl);
    }
  }
  if (currentStarters.length === 0) {
    return template.map((slot, idx) => ({
      slotIndex: idx,
      role: slot.role,
      x: slot.x,
      z: slot.z,
      playerId: currentSlots[idx]?.playerId ?? null,
    }));
  }
  return assignPlayersToSlotTemplates(currentStarters, template);
}

/**
 * Kullanıcının seçili dizilişini koruyarak o şablona en uygun ilk 11 ve 9 yedeği seçer.
 */
export function pickBestLineupForCurrentFormation(
  club: Club,
  currentTactics: TacticsConfig
): OptimalTacticsResult {
  const players = Array.isArray(club.players) ? club.players : [];
  const availablePool = getAvailableSquadPool(players);
  const formation = currentTactics.formation;
  const template =
    formation === 'CUSTOM' && Array.isArray(currentTactics.slots) && currentTactics.slots.length === 11
      ? currentTactics.slots.map((s) => ({ role: s.role, x: s.x, z: s.z }))
      : FORMATION_TEMPLATES[formation] ?? FORMATION_TEMPLATES['4-2-3-1'];

  const slots = assignPlayersToSlotTemplates(availablePool, template);
  const candidateTactics: TacticsConfig = {
    ...currentTactics,
    formation,
    slots,
  };
  const str = calculateTacticalStrength(club, candidateTactics);
  const benchPlayerIds = buildOptimalBenchIds(availablePool, slots);

  return {
    formation,
    slots,
    benchPlayerIds,
    overall: str.overall,
    attack: str.attack,
    midfield: str.midfield,
    defense: str.defense,
  };
}

/**
 * Mevcut uygun ve formda kadroyu analiz ederek en yüksek takım gücünü veren dizilişi,
 * en uyumlu 11 oyuncuyu ve kalan en güçlü 9 yedeği seçer.
 */
export function pickBestLineupAndFormation(
  club: Club,
  currentTactics: TacticsConfig
): OptimalTacticsResult {
  const players = Array.isArray(club.players) ? club.players : [];
  const availablePool = getAvailableSquadPool(players);

  let bestResult: OptimalTacticsResult | null = null;
  let bestScore = -Infinity;

  for (const formation of PLAYABLE_FORMATIONS) {
    const template = FORMATION_TEMPLATES[formation] ?? FORMATION_TEMPLATES['4-2-3-1'];
    const slots = assignPlayersToSlotTemplates(availablePool, template);
    const candidateTactics: TacticsConfig = {
      ...currentTactics,
      formation,
      slots,
    };
    const str = calculateTacticalStrength(club, candidateTactics);
    const prefTieBreaker = formation === club.preferredFormation ? 0.05 : 0;
    const score = str.overall - str.chemistryPenalty * 0.25 + prefTieBreaker;

    if (score > bestScore) {
      bestScore = score;
      bestResult = {
        formation,
        slots,
        benchPlayerIds: buildOptimalBenchIds(availablePool, slots),
        overall: str.overall,
        attack: str.attack,
        midfield: str.midfield,
        defense: str.defense,
      };
    }
  }

  return (
    bestResult ?? {
      formation: currentTactics.formation,
      slots: currentTactics.slots,
      benchPlayerIds: currentTactics.benchPlayerIds,
      overall: 65,
      attack: 65,
      midfield: 65,
      defense: 65,
    }
  );
}

function getPreferredOutfieldPool(club: Club, tactics?: TacticsConfig): Player[] {
  const players = Array.isArray(club.players) ? club.players : [];
  if (players.length === 0) return [];

  const starterIdSet = new Set(
    (tactics?.slots ?? []).map((s) => s.playerId).filter(Boolean) as string[]
  );
  const fitStartersOutfield = players.filter(
    (p) => starterIdSet.has(p.id) && p.naturalRole !== 'GK' && p.injuredWeeks === 0
  );
  if (fitStartersOutfield.length >= 5) return fitStartersOutfield;

  const fitOutfield = players.filter((p) => p.naturalRole !== 'GK' && p.injuredWeeks === 0);
  if (fitOutfield.length >= 5) return fitOutfield;

  const anyOutfield = players.filter((p) => p.naturalRole !== 'GK');
  return anyOutfield.length > 0 ? anyOutfield : players;
}

export function computeSmartCaptains(
  club: Club,
  tactics?: TacticsConfig
): { captainId: string | null; viceCaptainId: string | null } {
  const players = Array.isArray(club.players) ? club.players : [];
  if (players.length === 0) return { captainId: null, viceCaptainId: null };

  const starterIdSet = new Set(
    (tactics?.slots ?? []).map((s) => s.playerId).filter(Boolean) as string[]
  );
  const score = (p: Player): number => {
    const inXI = starterIdSet.has(p.id) ? 14 : 0;
    const healthy = p.injuredWeeks === 0 ? 12 : -25;
    const ageBonus = Math.min(Math.max(p.age, 18), 33) * 0.85;
    const moraleBonus = (p.morale ?? 80) * 0.04;
    const gkPenalty = p.naturalRole === 'GK' && p.age < 29 ? -4 : 0;
    return p.ovr * 1.15 + ageBonus + moraleBonus + inXI + healthy + gkPenalty;
  };

  const ranked = [...players].sort((a, b) => score(b) - score(a) || b.ovr - a.ovr);
  const captainId = ranked[0]?.id ?? null;
  const viceCaptainId = ranked.find((p) => p.id !== captainId)?.id ?? captainId;
  return { captainId, viceCaptainId };
}

export function computeSmartSetPieces(
  club: Club,
  tactics?: TacticsConfig
): SetPiecesConfig {
  const pool = getPreferredOutfieldPool(club, tactics);
  const existing = tactics?.setPieces;
  const attr = (p: Player, key: keyof Player['attributes']): number =>
    p.attributes?.[key] ?? p.ovr;

  const pickBest = (scoreFn: (p: Player) => number, excludeId?: string | null): string | null => {
    if (pool.length === 0) return null;
    const candidates = excludeId && pool.length > 1 ? pool.filter((p) => p.id !== excludeId) : pool;
    const sorted = [...candidates].sort((a, b) => scoreFn(b) - scoreFn(a) || b.ovr - a.ovr);
    return sorted[0]?.id ?? pool[0]?.id ?? null;
  };

  const penRoleBonus = (role: Player['naturalRole']): number => {
    if (role === 'ST') return 14;
    if (role === 'CAM') return 12;
    if (role === 'LW' || role === 'RW') return 9;
    if (role === 'CM' || role === 'LM' || role === 'RM') return 6;
    if (role === 'CDM') return 2;
    if (role === 'CB' || role === 'LB' || role === 'RB' || role === 'LWB' || role === 'RWB') return -18;
    return -60;
  };

  const fkRoleBonus = (role: Player['naturalRole']): number => {
    if (role === 'CAM') return 14;
    if (role === 'LW' || role === 'RW') return 10;
    if (role === 'CM' || role === 'LM' || role === 'RM') return 9;
    if (role === 'LB' || role === 'RB' || role === 'LWB' || role === 'RWB') return 5;
    if (role === 'ST') return 4;
    if (role === 'CB') return -18;
    return -60;
  };

  const cornerRoleBonus = (role: Player['naturalRole']): number => {
    if (role === 'CAM' || role === 'LW' || role === 'RW') return 14;
    if (role === 'CM' || role === 'LM' || role === 'RM') return 11;
    if (role === 'LB' || role === 'RB' || role === 'LWB' || role === 'RWB') return 9;
    if (role === 'CDM') return 2;
    if (role === 'ST') return -16; // Keep target strikers inside the penalty box
    if (role === 'CB') return -26; // Keep aerial CBs inside the box
    return -60;
  };

  const throwRoleBonus = (role: Player['naturalRole']): number => {
    if (role === 'LB' || role === 'RB' || role === 'LWB' || role === 'RWB') return 20;
    if (role === 'LM' || role === 'RM') return 8;
    if (role === 'CB') return 4;
    if (role === 'ST' || role === 'GK') return -25;
    return 0;
  };

  const penaltyTakerId = pickBest(
    (p) => attr(p, 'shooting') * 1.45 + p.ovr * 0.45 + attr(p, 'dribbling') * 0.2 + penRoleBonus(p.naturalRole)
  );
  const freeKickTakerId = pickBest(
    (p) =>
      attr(p, 'shooting') * 0.85 +
      attr(p, 'passing') * 1.0 +
      attr(p, 'dribbling') * 0.35 +
      p.ovr * 0.2 +
      fkRoleBonus(p.naturalRole)
  );
  const cornerTakerLeftId = pickBest(
    (p) => attr(p, 'passing') * 1.35 + attr(p, 'dribbling') * 0.45 + p.ovr * 0.25 + cornerRoleBonus(p.naturalRole)
  );
  const cornerTakerRightId = pickBest(
    (p) => attr(p, 'passing') * 1.35 + attr(p, 'dribbling') * 0.45 + p.ovr * 0.25 + cornerRoleBonus(p.naturalRole),
    cornerTakerLeftId
  );
  const throwInTakerId = pickBest(
    (p) =>
      attr(p, 'physical') * 0.8 +
      attr(p, 'stamina') * 0.7 +
      attr(p, 'passing') * 0.3 +
      p.ovr * 0.15 +
      throwRoleBonus(p.naturalRole)
  );

  return {
    penaltyTakerId,
    freeKickTakerId,
    cornerTakerLeftId,
    cornerTakerRightId,
    throwInTakerId,
    cornerRoutine: existing?.cornerRoutine ?? 'MIXED',
    freeKickRoutine: existing?.freeKickRoutine ?? 'DIRECT_SHOT',
    defensiveSetPiece: existing?.defensiveSetPiece ?? 'HYBRID',
  };
}

