import { PlayerRole } from './types';

export interface European2026RawPlayer {
  no: number | null;
  name: string;
  pos: string | null;
  age: number | null;
  valueEUR: number | null;
  fictionalName: string;
  nationality: string;
}

export interface European2026RawClub {
  name: string;
  coach: string | null;
  stadium: string | null;
  totalValueEUR: number | null;
  note?: string | null;
  players: European2026RawPlayer[];
}

export interface NormalizedEuropeanPlayer {
  no: number;
  name: string;
  fictionalName: string;
  nationality: string;
  role: PlayerRole;
  age: number;
  valueEUR: number;
  ovr: number;
  potential: number;
}

export interface NormalizedEuropeanClubData {
  name: string;
  coach: string | null;
  coachStatus: 'APPOINTED' | 'VACANT' | 'INTERIM';
  stadium: string | null;
  totalValueEUR: number;
  players: NormalizedEuropeanPlayer[];
}

export type European2026LeagueId =
  | 'PREMIER_LEAGUE'
  | 'EFL_CHAMPIONSHIP'
  | 'EREDIVISIE'
  | 'LIGA_PORTUGAL'
  | 'BELGIAN_PRO_LEAGUE'
  | 'LA_LIGA'
  | 'SERIE_A'
  | 'BUNDESLIGA'
  | 'LIGUE_1'
  | 'MLS'
  | 'SAUDI_PRO_LEAGUE';

const VALID_ROLES = new Set<PlayerRole>([
  'GK', 'LB', 'LWB', 'CB', 'RB', 'RWB',
  'CDM', 'CM', 'LM', 'RM', 'CAM',
  'LW', 'RW', 'ST',
]);

const ALL_FALLBACK_ROLES: PlayerRole[] = ['GK', 'CB', 'LB', 'RB', 'CDM', 'CM', 'CAM', 'LW', 'RW', 'ST'];
const GENERIC_DF_ROLES: PlayerRole[] = ['CB', 'LB', 'RB'];
const GENERIC_MF_ROLES: PlayerRole[] = ['CM', 'CDM', 'CAM'];
const GENERIC_FW_ROLES: PlayerRole[] = ['ST', 'LW', 'RW'];

const TARGET_SQUAD_RATIOS: Record<PlayerRole, number> = {
  GK: 3,
  CB: 5,
  LB: 2,
  LWB: 0,
  RB: 2,
  RWB: 0,
  CDM: 2,
  CM: 4,
  LM: 0,
  RM: 0,
  CAM: 2,
  LW: 2,
  RW: 2,
  ST: 3,
};

const SHIRT_PRIORITY_GK = [1, 13, 25, 31, 40, 22, 30, 32, 33, 34, 35, 36, 37, 38, 39];
const SHIRT_PRIORITY_DF = [2, 3, 4, 5, 12, 15, 22, 24, 26, 27, 28, 29, 32, 33, 34, 35];
const SHIRT_PRIORITY_MF = [6, 8, 10, 14, 16, 18, 20, 21, 23, 24, 27, 28, 29, 30, 36];
const SHIRT_PRIORITY_FW = [7, 9, 11, 17, 19, 21, 23, 24, 26, 27, 28, 29, 30, 37, 38];

const LEAGUE_LOWER_VALUE_BANDS: Record<European2026LeagueId, [number, number]> = {
  PREMIER_LEAGUE: [500_000, 2_000_000],
  EFL_CHAMPIONSHIP: [250_000, 900_000],
  EREDIVISIE: [200_000, 750_000],
  LIGA_PORTUGAL: [200_000, 750_000],
  BELGIAN_PRO_LEAGUE: [150_000, 600_000],
  LA_LIGA: [300_000, 1_500_000],
  SERIE_A: [250_000, 1_200_000],
  BUNDESLIGA: [250_000, 1_200_000],
  LIGUE_1: [200_000, 1_000_000],
  MLS: [150_000, 600_000],
  SAUDI_PRO_LEAGUE: [150_000, 750_000],
};

const LEAGUE_OVR_BOUNDS: Record<European2026LeagueId, [number, number]> = {
  PREMIER_LEAGUE: [62, 92],
  EFL_CHAMPIONSHIP: [58, 80],
  EREDIVISIE: [57, 86],
  LIGA_PORTUGAL: [57, 86],
  BELGIAN_PRO_LEAGUE: [56, 83],
  LA_LIGA: [60, 93],
  SERIE_A: [60, 91],
  BUNDESLIGA: [60, 92],
  LIGUE_1: [58, 91],
  MLS: [57, 86],
  SAUDI_PRO_LEAGUE: [57, 87],
};

/**
 * Deterministic 32-bit FNV-1a hash (never uses Math.random).
 */
export function hashString(key: string): number {
  let h = 0x811c9dc5;
  for (let i = 0; i < key.length; i++) {
    h ^= key.charCodeAt(i);
    h = Math.imul(h, 0x01000193) >>> 0;
  }
  return h >>> 0;
}

function hashToUnit(key: string): number {
  return (hashString(key) % 10_000) / 10_000;
}

/**
 * Cleans "(Interim)" / "(Caretaker)" suffixes from coach names and flags INTERIM status.
 */
export function parseCoachAndStatus(rawCoach: string | null): {
  coachName: string | null;
  status: 'APPOINTED' | 'VACANT' | 'INTERIM';
} {
  if (!rawCoach || !rawCoach.trim()) {
    return { coachName: null, status: 'VACANT' };
  }
  const trimmed = rawCoach.trim();
  const isInterim = /\((?:interim|caretaker)\)/i.test(trimmed);
  const cleaned = trimmed.replace(/\s*\((?:interim|caretaker)\)\s*/gi, '').trim();
  if (!cleaned) {
    return { coachName: null, status: 'VACANT' };
  }
  return {
    coachName: cleaned,
    status: isInterim ? 'INTERIM' : 'APPOINTED',
  };
}

function pickBalancedRole(
  candidates: PlayerRole[],
  counts: Record<PlayerRole, number>,
  hashKey: string
): PlayerRole {
  let bestScore = -Infinity;
  let tied: PlayerRole[] = [];
  for (const role of candidates) {
    const target = TARGET_SQUAD_RATIOS[role] || 2;
    const score = target - (counts[role] ?? 0);
    if (score > bestScore) {
      bestScore = score;
      tied = [role];
    } else if (score === bestScore) {
      tied.push(role);
    }
  }
  const idx = hashString(hashKey) % tied.length;
  return tied[idx];
}

function getShirtPriorityList(role: PlayerRole): number[] {
  if (role === 'GK') return SHIRT_PRIORITY_GK;
  if (role === 'LB' || role === 'LWB' || role === 'CB' || role === 'RB' || role === 'RWB') {
    return SHIRT_PRIORITY_DF;
  }
  if (role === 'CDM' || role === 'CM' || role === 'LM' || role === 'RM' || role === 'CAM') {
    return SHIRT_PRIORITY_MF;
  }
  return SHIRT_PRIORITY_FW;
}

function allocateShirtNumber(role: PlayerRole, used: Set<number>): number {
  const priority = getShirtPriorityList(role);
  for (const num of priority) {
    if (!used.has(num)) {
      used.add(num);
      return num;
    }
  }
  for (let num = 26; num <= 99; num++) {
    if (!used.has(num)) {
      used.add(num);
      return num;
    }
  }
  for (let num = 1; num <= 99; num++) {
    if (!used.has(num)) {
      used.add(num);
      return num;
    }
  }
  return 99;
}

function roundTo50k(value: number): number {
  return Math.max(100_000, Math.round(value / 50_000) * 50_000);
}

function getPositionValueWeight(role: PlayerRole): number {
  if (role === 'ST' || role === 'LW' || role === 'RW') return 1.25;
  if (role === 'CAM') return 1.18;
  if (role === 'CM' || role === 'CDM') return 1.08;
  if (role === 'CB' || role === 'LB' || role === 'RB' || role === 'LWB' || role === 'RWB') return 0.96;
  return 0.82;
}

function getAgeValueWeight(age: number): number {
  if (age >= 22 && age <= 26) return 1.22;
  if (age >= 19 && age <= 21) return 1.1;
  if (age >= 27 && age <= 29) return 1.0;
  if (age <= 18) return 0.9;
  if (age >= 30 && age <= 32) return 0.78;
  return 0.6;
}

/**
 * Deterministic rating curve derived from normalized 2026-27 EUR market value & age.
 */
export function computeEuropean2026OvrAndPotential(
  valueEUR: number,
  age: number,
  leagueId: European2026LeagueId
): { ovr: number; potential: number } {
  const safeVal = Math.max(100_000, Number.isFinite(valueEUR) ? valueEUR : 250_000);
  const safeAge = Math.max(16, Math.min(42, Number.isFinite(age) ? age : 24));
  const [minOvr, maxOvr] = LEAGUE_OVR_BOUNDS[leagueId];

  const lv = Math.log10(safeVal);
  let base: number;
  if (lv <= 5.5) {
    base = 57 + (lv - 5) * 8;
  } else if (lv <= 6) {
    base = 61 + (lv - 5.5) * 10;
  } else if (lv <= 7) {
    base = 66 + (lv - 6) * 10.5;
  } else if (lv <= 7.8) {
    base = 76.5 + (lv - 7) * 11.2;
  } else {
    base = 85.46 + (lv - 7.8) * 10.5;
  }

  const ageAdj =
    safeAge >= 34 ? 4.2
    : safeAge >= 32 ? 3.2
    : safeAge >= 30 ? 2.2
    : safeAge >= 28 ? 0.9
    : safeAge <= 18 ? -1.4
    : safeAge <= 20 ? -0.4
    : 0;

  const ovr = Math.max(minOvr, Math.min(maxOvr, Math.round(base + ageAdj)));

  let potBoost: number;
  if (safeAge <= 19) {
    potBoost = 10;
  } else if (safeAge <= 21) {
    potBoost = 7;
  } else if (safeAge <= 23) {
    potBoost = 4;
  } else if (safeAge <= 25) {
    potBoost = 2;
  } else {
    potBoost = 0;
  }
  const potential = Math.max(ovr, Math.min(95, ovr + potBoost));
  return { ovr, potential };
}

/**
 * Normalizes a raw 2026/27 European club roster deterministically so the engine and UI
 * never encounter null, undefined, NaN, €0, or duplicate shirt numbers.
 */
export function normalizeEuropeanClubSquad(
  clubId: string,
  leagueId: European2026LeagueId,
  rawClub: European2026RawClub
): NormalizedEuropeanClubData {
  const { coachName, status: coachStatus } = parseCoachAndStatus(rawClub.coach);
  const counts: Record<PlayerRole, number> = {
    GK: 0, LB: 0, LWB: 0, CB: 0, RB: 0, RWB: 0,
    CDM: 0, CM: 0, LM: 0, RM: 0, CAM: 0,
    LW: 0, RW: 0, ST: 0,
  };

  // Pass 1: count explicitly known specific roles first so balance-based assignment is accurate.
  const roles: Array<PlayerRole | null> = rawClub.players.map((rp) => {
    const pos = rp.pos ? rp.pos.trim().toUpperCase() : null;
    if (pos && VALID_ROLES.has(pos as PlayerRole)) {
      const r = pos as PlayerRole;
      counts[r] = (counts[r] ?? 0) + 1;
      return r;
    }
    return null;
  });

  // Pass 2: resolve generic bands (DF/MF/FW/DEF/MID/FWD) and null positions deterministically.
  const resolvedRoles: PlayerRole[] = rawClub.players.map((rp, idx) => {
    if (roles[idx] !== null) return roles[idx]!;
    const pos = rp.pos ? rp.pos.trim().toUpperCase() : null;
    const key = `${clubId}:${leagueId}:pos:${rp.name}:${idx}`;
    let chosen: PlayerRole;
    if (pos === 'DF' || pos === 'DEF') {
      chosen = pickBalancedRole(GENERIC_DF_ROLES, counts, key);
    } else if (pos === 'MF' || pos === 'MID') {
      chosen = pickBalancedRole(GENERIC_MF_ROLES, counts, key);
    } else if (pos === 'FW' || pos === 'FWD') {
      chosen = pickBalancedRole(GENERIC_FW_ROLES, counts, key);
    } else {
      chosen = pickBalancedRole(ALL_FALLBACK_ROLES, counts, key);
    }
    counts[chosen] = (counts[chosen] ?? 0) + 1;
    return chosen;
  });

  // Pass 3: compute known average age & assign missing ages deterministically (20–27, GKs 21–30).
  const knownAges = rawClub.players
    .map((p) => p.age)
    .filter((a): a is number => a !== null && Number.isFinite(a) && a >= 15 && a <= 45);
  const avgAge = knownAges.length > 0
    ? knownAges.reduce((s, a) => s + a, 0) / knownAges.length
    : 24.0;

  const resolvedAges: number[] = rawClub.players.map((rp, idx) => {
    if (rp.age !== null && Number.isFinite(rp.age) && rp.age >= 15 && rp.age <= 45) {
      return Math.round(rp.age);
    }
    const role = resolvedRoles[idx];
    const minAge = role === 'GK' ? 21 : 20;
    const maxAge = role === 'GK' ? 30 : 27;
    const target = Math.max(minAge, Math.min(maxAge, Math.round(avgAge)));
    const u = hashToUnit(`${clubId}:${leagueId}:age:${rp.name}:${idx}`);
    // Bias toward club's known average age while keeping full range spread.
    const spread = Math.round((u - 0.5) * (maxAge - minAge));
    const age = Math.max(minAge, Math.min(maxAge, target + spread));
    return age;
  });

  // Pass 4: resolve missing individual market values.
  const [bandMin, bandMax] = LEAGUE_LOWER_VALUE_BANDS[leagueId];
  const knownValSum = rawClub.players.reduce(
    (s, p) => s + (p.valueEUR !== null && Number.isFinite(p.valueEUR) && p.valueEUR > 0 ? p.valueEUR : 0),
    0
  );
  const missingIndices: number[] = [];
  rawClub.players.forEach((p, idx) => {
    if (p.valueEUR === null || !Number.isFinite(p.valueEUR) || p.valueEUR <= 0) {
      missingIndices.push(idx);
    }
  });

  const resolvedValues: number[] = rawClub.players.map((p) =>
    p.valueEUR !== null && Number.isFinite(p.valueEUR) && p.valueEUR > 0 ? Math.round(p.valueEUR) : 0
  );

  if (missingIndices.length > 0) {
    const rawTotal =
      rawClub.totalValueEUR !== null && Number.isFinite(rawClub.totalValueEUR) && rawClub.totalValueEUR > 0
        ? rawClub.totalValueEUR
        : null;
    const residual = rawTotal !== null ? rawTotal - knownValSum : -1;
    const avgResidual = residual > 0 ? residual / missingIndices.length : 0;
    const canDistributeResidual = avgResidual >= Math.max(100_000, bandMin * 0.5);

    if (canDistributeResidual) {
      const weights = missingIndices.map((idx) => {
        const rp = rawClub.players[idx];
        const ageW = getAgeValueWeight(resolvedAges[idx]);
        const posW = getPositionValueWeight(resolvedRoles[idx]);
        const jitter = 0.8 + hashToUnit(`${clubId}:${leagueId}:valw:${rp.name}:${idx}`) * 0.4;
        return ageW * posW * jitter;
      });
      const weightSum = weights.reduce((s, w) => s + w, 0);
      missingIndices.forEach((idx, mPos) => {
        const share = (residual * weights[mPos]) / Math.max(0.001, weightSum);
        resolvedValues[idx] = roundTo50k(share);
      });
    } else {
      missingIndices.forEach((idx) => {
        const rp = rawClub.players[idx];
        const u = hashToUnit(`${clubId}:${leagueId}:valb:${rp.name}:${idx}`);
        const ageW = getAgeValueWeight(resolvedAges[idx]);
        const posW = getPositionValueWeight(resolvedRoles[idx]);
        const factor = Math.max(0, Math.min(1, u * 0.7 + ((ageW * posW - 0.5) / 1.1) * 0.3));
        const rawEstimate = bandMin + factor * (bandMax - bandMin);
        resolvedValues[idx] = roundTo50k(rawEstimate);
      });
    }
  }

  // Pass 5: resolve club total squad value (Kortrijk null → floor €15M).
  const normalizedValueSum = resolvedValues.reduce((s, v) => s + v, 0);
  const resolvedTotalValueEUR =
    rawClub.totalValueEUR !== null && Number.isFinite(rawClub.totalValueEUR) && rawClub.totalValueEUR > 0
      ? Math.round(rawClub.totalValueEUR)
      : Math.max(15_000_000, normalizedValueSum);

  // Pass 6: assign and deduplicate shirt numbers strictly unique per club.
  const usedNumbers = new Set<number>();
  const resolvedNumbers: number[] = new Array(rawClub.players.length).fill(0);

  // Reserve valid non-duplicate raw numbers first (keeping order deterministic).
  rawClub.players.forEach((rp, idx) => {
    if (rp.no !== null && Number.isFinite(rp.no)) {
      const n = Math.round(rp.no);
      if (n >= 1 && n <= 99 && !usedNumbers.has(n)) {
        usedNumbers.add(n);
        resolvedNumbers[idx] = n;
      }
    }
  });

  // Allocate unique position-prioritized numbers for missing or colliding raw numbers.
  rawClub.players.forEach((_, idx) => {
    if (resolvedNumbers[idx] === 0) {
      resolvedNumbers[idx] = allocateShirtNumber(resolvedRoles[idx], usedNumbers);
    }
  });

  const players: NormalizedEuropeanPlayer[] = rawClub.players.map((rp, idx) => {
    const role = resolvedRoles[idx];
    const age = resolvedAges[idx];
    const valueEUR = Math.max(100_000, resolvedValues[idx]);
    const { ovr, potential } = computeEuropean2026OvrAndPotential(valueEUR, age, leagueId);
    return {
      no: resolvedNumbers[idx],
      name: rp.name,
      fictionalName: rp.fictionalName,
      nationality: rp.nationality,
      role,
      age,
      valueEUR,
      ovr,
      potential,
    };
  });

  return {
    name: rawClub.name,
    coach: coachName,
    coachStatus,
    stadium: rawClub.stadium,
    totalValueEUR: resolvedTotalValueEUR,
    players,
  };
}
