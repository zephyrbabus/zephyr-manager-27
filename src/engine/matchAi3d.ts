/**
 * 3D Taktik ve Canlı Maç Yapay Zekası Yardımcıları (saf fonksiyonlar, test edilebilir).
 * - Taktik sahası kamera derinlik eşlemesi (Kaleci kameraya yakın alt, Forvet uzak üst)
 * - Santra pozisyonlaması (tüm oyuncular kendi yarı sahasında, kaleci kendi çizgisinde)
 * - Santrada doğrudan şut yasağı (güvenli kısa pas)
 * - Hücum karar ağacı (şut -> öne dribling -> ileri/ara pas; atakta geri pas yasağı)
 * - 35m+ uzak şutlarda isabet/xG cezası ve kaleci kurtarış fiziği
 */

import { isDerbyFixture } from './hardcoreRules';
import type { TacticsConfig } from './types';

export interface TacticsCoordsResult {
  worldX: number;
  worldZ: number;
}

export interface NormalizedTacticsSlot {
  nx: number;
  nz: number;
}

/**
 * Taktik koordinatlarını (x in [-1,1], z in [-1,1] gdzie -0.88=GK, +0.64=ST)
 * 3D sahadaki dünya koordinatlarına çevirir.
 * Kamera +Z tarafında (kendi kalemizin arkasında) konumlanır ve -Z'ye (rakip kaleye) bakar:
 * - GK (slotZ < 0) -> worldZ > 0 (kameraya en yakın alt ön plan)
 * - ST (slotZ > 0) -> worldZ < 0 (kameradan en uzak üst arka plan)
 * - LW (slotX < 0) -> worldX < 0 (ekranın solu), RW (slotX > 0) -> worldX > 0 (ekranın sağı).
 */
export function tacticsSlotToWorld3D(
  slotX: number,
  slotZ: number,
  pitchHalfW = 13.5,
  pitchHalfL = 19.5
): TacticsCoordsResult {
  return {
    worldX: slotX * (pitchHalfW - 1.6),
    worldZ: -slotZ * (pitchHalfL - 1.8),
  };
}

/**
 * 3D sürükle-bırak dünya koordinatlarını normalize taktik koordinatlarına geri çevirir.
 */
export function world3DToTacticsSlot(
  worldX: number,
  worldZ: number,
  pitchHalfW = 13.5,
  pitchHalfL = 19.5
): NormalizedTacticsSlot {
  const clamp = (v: number, min: number, max: number) => Math.max(min, Math.min(max, v));
  return {
    nx: Math.round(clamp(worldX / (pitchHalfW - 1.6), -0.92, 0.92) * 100) / 100,
    nz: Math.round(clamp(-worldZ / (pitchHalfL - 1.8), -0.92, 0.88) * 100) / 100,
  };
}

export interface KickoffPosInput {
  baseX: number;
  baseZ: number;
  role: string;
  team: 'HOME' | 'AWAY';
  isKickoffTaker: boolean;
  isKickoffSupport?: boolean;
  halfPitchL?: number;
  halfPitchW?: number;
}

const CENTER_CIRCLE_CLEARANCE = 10.6;

/**
 * Santra başlangıcı veya gol/devre arası resetinde her oyuncuyu kendi yarı sahasına yerleştirir.
 * - Kaleci kendi kale çizgisinde durur.
 * - Yalnızca santra yapan (ve opsiyonel 1 destek) oyuncu merkezde bulunur.
 * - Diğer tüm oyuncular kendi yarı sahalarında ve orta yuvarlağın (9.15m + pay) dışında konumlanır.
 */
export function getKickoffPosition(input: KickoffPosInput): { x: number; z: number } {
  const halfL = input.halfPitchL ?? 52.5;
  const halfW = input.halfPitchW ?? 34;
  const ownSign = input.team === 'HOME' ? -1 : 1;

  if (input.role === 'GK') {
    return {
      x: 0,
      z: ownSign * (halfL - 1.5),
    };
  }

  if (input.isKickoffTaker) {
    return {
      x: 0,
      z: ownSign * 0.45,
    };
  }

  if (input.isKickoffSupport) {
    return {
      x: ownSign * 2.4,
      z: ownSign * 1.4,
    };
  }

  // Oyuncunun taktiksel baz Z değerini kendi yarı sahasına sıkıştır
  const normAdvance = (input.baseZ * -ownSign + halfL * 0.7) / (halfL * 1.4); // 0 = en geri defans, 1 = en ileri santrfor
  const clampedNorm = Math.max(0.05, Math.min(0.95, normAdvance));
  const distFromCenter = (1 - clampedNorm) * (halfL * 0.66) + 2.6;

  let x = Math.max(-halfW * 0.82, Math.min(halfW * 0.82, input.baseX));
  let z = ownSign * Math.min(halfL - 6.5, distFromCenter);

  // Orta yuvarlak içi çakışmayı önle: kendi yarı saha kenarından dışarı it
  const radial = Math.hypot(x, z);
  if (radial < CENTER_CIRCLE_CLEARANCE) {
    if (Math.abs(x) < 3.0) {
      z = ownSign * CENTER_CIRCLE_CLEARANCE;
    } else {
      const needZ = Math.sqrt(Math.max(4, CENTER_CIRCLE_CLEARANCE * CENTER_CIRCLE_CLEARANCE - x * x));
      z = ownSign * Math.min(halfL - 6.5, Math.max(Math.abs(z), needZ));
    }
  }

  return { x, z };
}

export interface KickoffActorInput {
  idx: number;
  baseX: number;
  baseZ: number;
  role: string;
  team: 'HOME' | 'AWAY';
  sentOff?: boolean;
}

/**
 * 22 oyuncunun santrada üst üste binmemesini ve rakip yarı sahada kalmamasını garanti eder.
 */
export function resolveKickoffFormation(
  actors: KickoffActorInput[],
  kickoffTeam: 'HOME' | 'AWAY',
  takerIdx: number,
  supportIdx: number | null,
  halfPitchL = 52.5,
  halfPitchW = 34
): Record<number, { x: number; z: number }> {
  const result: Record<number, { x: number; z: number }> = {};

  for (const a of actors) {
    const pos = getKickoffPosition({
      baseX: a.baseX,
      baseZ: a.baseZ,
      role: a.role,
      team: a.team,
      isKickoffTaker: a.team === kickoffTeam && a.idx === takerIdx,
      isKickoffSupport: a.team === kickoffTeam && supportIdx !== null && a.idx === supportIdx,
      halfPitchL,
      halfPitchW,
    });
    result[a.idx] = { x: pos.x, z: pos.z };
  }

  // Aynı yarı sahadaki oyuncular arasında en az 2.8m mesafe sağla
  const minGap = 2.8;
  for (let pass = 0; pass < 3; pass++) {
    for (let i = 0; i < actors.length; i++) {
      const ai = actors[i];
      if (ai.sentOff || ai.role === 'GK') continue;
      if (ai.team === kickoffTeam && (ai.idx === takerIdx || ai.idx === supportIdx)) continue;
      const pi = result[ai.idx];
      const ownSign = ai.team === 'HOME' ? -1 : 1;

      for (let j = 0; j < actors.length; j++) {
        if (i === j) continue;
        const aj = actors[j];
        if (aj.sentOff || aj.team !== ai.team) continue;
        const pj = result[aj.idx];
        const dx = pi.x - pj.x;
        const dz = pi.z - pj.z;
        const d = Math.hypot(dx, dz);
        if (d < minGap) {
          const push = (minGap - d) * 0.65 + 0.2;
          const angle = d > 0.05 ? Math.atan2(dz, dx) : (ai.idx % 2 === 0 ? 0.35 : 2.79);
          pi.x = Math.max(-halfPitchW * 0.85, Math.min(halfPitchW * 0.85, pi.x + Math.cos(angle) * push));
          pi.z = pi.z + Math.sin(angle) * push;
        }
      }

      // Kendi yarı sahasında ve orta yuvarlak dışında kalmayı zorla
      if (ai.team === 'HOME') {
        pi.z = Math.max(-(halfPitchL - 5.5), Math.min(-2.4, pi.z));
      } else {
        pi.z = Math.min(halfPitchL - 5.5, Math.max(2.4, pi.z));
      }
      const r = Math.hypot(pi.x, pi.z);
      if (r < CENTER_CIRCLE_CLEARANCE) {
        const needZ = Math.sqrt(Math.max(4, CENTER_CIRCLE_CLEARANCE * CENTER_CIRCLE_CLEARANCE - pi.x * pi.x));
        pi.z = ownSign * Math.min(halfPitchL - 5.5, needZ);
      }
    }
  }

  return result;
}

export interface EnergyDrainInput {
  role: string;
  stamina: number;
  pressing: TacticsConfig['pressing'];
  hasBall: boolean;
}

const ROLE_DRAIN_FACTOR: Record<string, number> = {
  GK: 0.13,
  CB: 0.72,
  CDM: 1.04,
  ST: 1.02,
  CF: 1.02,
  FW: 1.02,
  SS: 1.08,
  LB: 1.14,
  RB: 1.14,
  LWB: 1.18,
  RWB: 1.18,
  CAM: 1.15,
  CM: 1.18,
  LM: 1.22,
  RM: 1.22,
  LW: 1.24,
  RW: 1.24,
};

/**
 * Simülasyon saniyesi başına kondisyon düşüşünü hesaplar (MATCH_DURATION_SIM_SEC = 54s = 90 dk).
 * - GK maç sonunda >= %92 kalır (~%95-96).
 * - Orta saha/kanat/bekler stoperlerden hızlı yorulur; 65-85' arasında ~%50-65 bandına iner.
 */
export function computeMatchEnergyDrainPerSimSec(input: EnergyDrainInput): number {
  if (input.role === 'GK') {
    return 0.082;
  }
  const roleFactor = ROLE_DRAIN_FACTOR[input.role] ?? 1.05;
  const clampedStamina = Math.max(35, Math.min(99, input.stamina || 72));
  const staminaFactor = 1.24 - ((clampedStamina - 35) / 64) * 0.42;
  const pressFactor =
    input.pressing === 'LOW'
      ? 0.78
      : input.pressing === 'HIGH'
      ? 1.2
      : input.pressing === 'GEGENPRESS'
      ? 1.42
      : 1.0;
  const ballFactor = input.hasBall ? 1.08 : 1.0;
  return 0.64 * roleFactor * staminaFactor * pressFactor * ballFactor;
}

export interface TacticalTargetInput {
  role: string;
  team: 'HOME' | 'AWAY';
  baseX: number;
  baseZ: number;
  ballX: number;
  ballZ: number;
  teamHasPossession: boolean;
  teammates: Array<{ role: string; z: number; sentOff?: boolean }>;
  halfPitchL?: number;
  halfPitchW?: number;
}

/**
 * Topun konumuna ve top sahipliğine göre saha içi hedef pozisyon:
 * - Hücumda bekler (LB/RB/LWB/RWB) kanatlara geniş destek verir.
 * - Hücumda ST/CF/FW kanatların (LW/RW) gerisinde kalmaz, en uçta liderlik eder.
 */
export function computeTacticalTargetPosition(input: TacticalTargetInput): { tx: number; tz: number } {
  const halfL = input.halfPitchL ?? 52.5;
  const halfW = input.halfPitchW ?? 34;
  const clamp = (v: number, min: number, max: number) => Math.max(min, Math.min(max, v));
  const attackDir = input.team === 'HOME' ? 1 : -1;

  if (input.role === 'GK') {
    return {
      tx: clamp(input.ballX * 0.22, -3.1, 3.1),
      tz: input.team === 'HOME' ? -(halfL - 2.2) : halfL - 2.2,
    };
  }

  let shiftZ = input.ballZ * 0.46;
  let shiftX = input.ballX * 0.36;
  let tx = clamp(input.baseX + shiftX, -halfW * 0.92, halfW * 0.92);
  let tz = clamp(input.baseZ + shiftZ, -halfL * 0.95, halfL * 0.95);

  const isFullback = input.role === 'LB' || input.role === 'RB' || input.role === 'LWB' || input.role === 'RWB';
  const isWinger = input.role === 'LW' || input.role === 'RW' || input.role === 'LM' || input.role === 'RM';
  const isStriker = input.role === 'ST' || input.role === 'CF' || input.role === 'FW' || input.role === 'SS';

  if (input.teamHasPossession) {
    const ballAdvance = clamp((input.ballZ * attackDir + halfL * 0.25) / (halfL * 1.15), 0.15, 1.0);

    if (isFullback) {
      // Hücumda bekler kanat koridoruna bindirme yapar
      const flankSign = input.baseX !== 0 ? Math.sign(input.baseX) : 1;
      const wideTargetX = flankSign * Math.max(Math.abs(input.baseX), halfW * 0.74);
      tx = clamp(wideTargetX + input.ballX * 0.14, -halfW * 0.92, halfW * 0.92);
      tz = clamp(tz + attackDir * (8.5 + ballAdvance * 11.5), -halfL * 0.85, halfL * 0.72);
    } else if (isWinger) {
      const flankSign = input.baseX !== 0 ? Math.sign(input.baseX) : 1;
      tx = clamp(flankSign * Math.max(Math.abs(input.baseX) * 0.92, halfW * 0.56) + input.ballX * 0.22, -halfW * 0.9, halfW * 0.9);
      tz = clamp(tz + attackDir * (4.0 + ballAdvance * 5.0), -halfL * 0.75, halfL * 0.84);
    } else if (isStriker) {
      // ST kanatların gerisinde kalmaz: en uçta pozisyon alır
      let furthestWingerEdge = -halfL;
      for (const m of input.teammates) {
        if (m.sentOff) continue;
        if (m.role === 'LW' || m.role === 'RW' || m.role === 'LM' || m.role === 'RM') {
          const edge = m.z * attackDir;
          if (edge > furthestWingerEdge) furthestWingerEdge = edge;
        }
      }
      const baseAttackEdge = Math.max(tz * attackDir, input.ballZ * attackDir + 7.5);
      const minSpearheadEdge = furthestWingerEdge > -halfL ? Math.max(baseAttackEdge, furthestWingerEdge + 4.0) : baseAttackEdge;
      const finalEdge = Math.min(halfL - 4.2, Math.max(4.0, minSpearheadEdge));
      tz = attackDir * finalEdge;
      tx = clamp(input.baseX * 0.5 + input.ballX * 0.35, -halfW * 0.42, halfW * 0.42);
    }
  } else {
    // Savunmada kompakt hat
    if (isStriker) {
      tz = clamp(tz - attackDir * 2.5, -halfL * 0.78, halfL * 0.78);
    }
  }

  return { tx, tz };
}

export function buildKickoffCommentary(input: {
  homeClubId: string;
  awayClubId: string;
  homeName: string;
  awayName: string;
}): string {
  const derbyLabel = isDerbyFixture(input.homeClubId, input.awayClubId);
  if (derbyLabel) {
    return `Hakem ilk düdüğü çaldı, ${derbyLabel} başladı!`;
  }
  return `Hakem ilk düdüğü çaldı, ${input.homeName} - ${input.awayName} mücadelesi başladı!`;
}

export interface AiActorRef {
  idx: number;
  x: number;
  z: number;
  role: string;
  team: 'HOME' | 'AWAY';
  ovr: number;
  sentOff?: boolean;
}

export interface CarrierDecisionInput {
  carrier: AiActorRef;
  teammates: AiActorRef[];
  opponents: AiActorRef[];
  halfPitchL?: number;
  halfPitchW?: number;
  justKickedOff: boolean;
  forcedPenalty: boolean;
  roll: number; // deterministic 0..1
}

export type CarrierAction =
  | { type: 'SHOOT' }
  | { type: 'KICKOFF_PASS'; targetIdx: number }
  | { type: 'DRIBBLE'; targetX: number; targetZ: number }
  | { type: 'PASS'; targetIdx: number; kind: 'THROUGH' | 'FORWARD' | 'LATERAL' | 'BACKWARD' };

const ATTACKING_ROLES = new Set(['ST', 'CF', 'FW', 'SS', 'LW', 'RW', 'CAM']);

/**
 * Topu taşıyan oyuncunun karar ağacı:
 * 1. Penaltıysa -> SHOOT
 * 2. Santraysa (justKickedOff) -> ASLA şut çekmez, yakındaki orta saha/defansa güvenli pas verir
 * 3. Rakip yarı sahada ve özellikle son 35m'de (forvet/kanat/10 numara):
 *    a) Ceza sahası içi / yay çevresinde açı varsa -> SHOOT
 *    b) Önünde boş alan varsa -> kaleye DRIBBLE
 *    c) İleri/ara pas opsiyonu varsa -> FORWARD / THROUGH PASS
 *    d) Hücumda boş alan varken veya final third içinde ASLA geri pas yapmaz!
 *       Geri pas yalnızca tamamen sıkışınca (önünde alan yok, ileri/yan pas yok) son çaredir.
 */
export function evaluateCarrierDecision(input: CarrierDecisionInput): CarrierAction {
  const halfL = input.halfPitchL ?? 52.5;
  const halfW = input.halfPitchW ?? 34;
  const { carrier, teammates, opponents, justKickedOff, forcedPenalty, roll } = input;
  const attackDir = carrier.team === 'HOME' ? 1 : -1;

  if (forcedPenalty) {
    return { type: 'SHOOT' };
  }

  const eligibleMates = teammates.filter(
    (m) => m.idx !== carrier.idx && !m.sentOff && m.role !== 'GK'
  );

  // 1. Santra kuralı: doğrudan kaleye şut yasak, mutlaka yakındaki güvenli oyuncuya kısa pas
  if (justKickedOff) {
    const safeMidOrDef = eligibleMates
      .map((m) => {
        const dist = Math.hypot(m.x - carrier.x, m.z - carrier.z);
        const ownHalfBonus = (m.z * attackDir <= 0 ? 25 : -20);
        const roleBonus = ['CDM', 'CM', 'CB'].includes(m.role) ? 20 : 0;
        const distScore = dist >= 5 && dist <= 22 ? 25 - Math.abs(dist - 12) : -Math.abs(dist - 14);
        return { idx: m.idx, score: ownHalfBonus + roleBonus + distScore };
      })
      .sort((a, b) => b.score - a.score);

    const fallbackIdx = safeMidOrDef[0]?.idx ?? eligibleMates[0]?.idx ?? carrier.idx;
    return { type: 'KICKOFF_PASS', targetIdx: fallbackIdx };
  }

  const goalZ = attackDir * halfL;
  const goalDepthDist = Math.abs(goalZ - carrier.z); // kaleye derinlik mesafesi (m)
  const distToGoal = Math.hypot(carrier.x, goalZ - carrier.z);
  const inFinalThird = goalDepthDist <= 35;
  const isAttacker = ATTACKING_ROLES.has(carrier.role);

  // Ön koridordaki en yakın savunmacı mesafesi (hücum yönünde boşluk kontrolü)
  let forwardClearance = 25;
  let immediateBlocker = false;
  for (const opp of opponents) {
    if (opp.sentOff) continue;
    const relZ = (opp.z - carrier.z) * attackDir;
    const absDx = Math.abs(opp.x - carrier.x);
    if (relZ > -0.5 && relZ < 16 && absDx < 5.0) {
      const d = Math.hypot(opp.x - carrier.x, opp.z - carrier.z);
      if (d < forwardClearance) forwardClearance = d;
      if (relZ > 0 && relZ < 2.6 && absDx < 1.9) {
        immediateBlocker = true;
      }
    }
  }

  // İleri / yan / geri takım arkadaşlarını sınıflandır
  const scoredForward: Array<{ idx: number; score: number; kind: 'THROUGH' | 'FORWARD' }> = [];
  const scoredLateral: Array<{ idx: number; score: number }> = [];
  const scoredBackward: Array<{ idx: number; score: number }> = [];

  for (const mate of eligibleMates) {
    const progress = (mate.z - carrier.z) * attackDir;
    const dist = Math.hypot(mate.x - carrier.x, mate.z - carrier.z);
    if (dist < 2.5) continue;

    // Alıcı etrafındaki rakip baskısı
    let nearestOppToMate = 15;
    for (const opp of opponents) {
      if (opp.sentOff) continue;
      const od = Math.hypot(opp.x - mate.x, opp.z - mate.z);
      if (od < nearestOppToMate) nearestOppToMate = od;
    }

    const spaceBonus = Math.min(12, nearestOppToMate * 1.4);
    const idealPassDistPenalty = dist > 38 ? (dist - 38) * 0.8 : 0;

    if (progress >= 2.0) {
      const isThrough = progress >= 7.0 && ATTACKING_ROLES.has(mate.role);
      const roleBonus = ATTACKING_ROLES.has(mate.role) ? 10 : 3;
      scoredForward.push({
        idx: mate.idx,
        kind: isThrough ? 'THROUGH' : 'FORWARD',
        score: progress * 0.9 + spaceBonus + roleBonus - idealPassDistPenalty,
      });
    } else if (progress >= -3.0) {
      scoredLateral.push({
        idx: mate.idx,
        score: spaceBonus + 8 - Math.abs(progress) - idealPassDistPenalty,
      });
    } else {
      scoredBackward.push({
        idx: mate.idx,
        score: spaceBonus - Math.abs(progress) * 0.5 - idealPassDistPenalty,
      });
    }
  }

  scoredForward.sort((a, b) => b.score - a.score);
  scoredLateral.sort((a, b) => b.score - a.score);
  scoredBackward.sort((a, b) => b.score - a.score);

  // 2. Hücum bölgesi & Forvet/Kanat/CAM karar ağacı
  const inPenaltyBox = goalDepthDist <= 16.8 && Math.abs(carrier.x) <= 18.5;
  const inShootingArc = goalDepthDist <= 26.5 && Math.abs(carrier.x) <= 16.5;

  if (inPenaltyBox) {
    // Ceza sahası içi: açı müsaitse yüksek öncelikle şut
    const shootChance = !immediateBlocker ? 0.84 : 0.58;
    if (roll < shootChance) {
      return { type: 'SHOOT' };
    }
  } else if (inShootingArc && !immediateBlocker) {
    // Yay/ceza sahası çevresi: şut açısı açıksa ve forvet/10 numara taşıyorsa güçlü şut önceliği
    const edgeChance = isAttacker ? (goalDepthDist <= 21 ? 0.64 : 0.44) : 0.28;
    if (roll < edgeChance) {
      return { type: 'SHOOT' };
    }
  }

  // 3. Öne Dribling (kaleye mesafe > 8m ve önü açık veya birebir hücum şansı)
  const canDribbleForward =
    goalDepthDist > 8.5 &&
    (forwardClearance >= 4.8 || (isAttacker && inFinalThird && forwardClearance >= 3.2 && roll < 0.72));

  if (canDribbleForward && (inFinalThird || forwardClearance >= 7.0)) {
    // İleri alan boşsa ve kanattan/merkezden kaleye doğru dribling yap
    const shouldCarry = inFinalThird
      ? forwardClearance >= 4.8 || scoredForward.length === 0 || roll < 0.52
      : scoredForward.length === 0 || roll < 0.34;
    if (shouldCarry) {
      const stepZ = Math.min(8.5, Math.max(4.5, forwardClearance * 0.75));
      const nextZ = carrier.z + attackDir * stepZ;
      const clampedZ = attackDir === 1 ? Math.min(halfL - 5.5, nextZ) : Math.max(-(halfL - 5.5), nextZ);
      // Kanatlardan merkeze/kaleye hafif içe kat et
      const nextX = carrier.x * 0.72;
      return {
        type: 'DRIBBLE',
        targetX: Math.max(-halfW * 0.82, Math.min(halfW * 0.82, nextX)),
        targetZ: clampedZ,
      };
    }
  }

  // 4. İleri veya Ara Pas (atak yönünde koşan arkadaşa)
  if (scoredForward.length > 0) {
    const pickTop = roll < 0.75 || scoredForward.length === 1 ? scoredForward[0] : scoredForward[1];
    return { type: 'PASS', targetIdx: pickTop.idx, kind: pickTop.kind };
  }

  // 5. Yan Destek Pası (ileri pas yoksa, fakat geri dönmeden oyunu genişlet)
  if (scoredLateral.length > 0) {
    return { type: 'PASS', targetIdx: scoredLateral[0].idx, kind: 'LATERAL' };
  }

  // 6. HÜCUMDA GERİ PAS YASAĞI KONTROLÜ:
  // Final third içindeyken veya önü tamamen kapalı değilse geri pas yerine kaleye zorla/şutla/dribling yap!
  if (inFinalThird || forwardClearance >= 3.8) {
    if (distToGoal <= 33 && roll < 0.55) {
      return { type: 'SHOOT' };
    }
    const pushZ = carrier.z + attackDir * 4.5;
    return {
      type: 'DRIBBLE',
      targetX: carrier.x * 0.8,
      targetZ: attackDir === 1 ? Math.min(halfL - 6, pushZ) : Math.max(-(halfL - 6), pushZ),
    };
  }

  // 7. Sadece tamamen sıkışıldığında ve kendi yarı sahasında son çare geri pas
  if (scoredBackward.length > 0) {
    return { type: 'PASS', targetIdx: scoredBackward[0].idx, kind: 'BACKWARD' };
  }

  // Son fallback
  return {
    type: 'DRIBBLE',
    targetX: carrier.x * 0.85,
    targetZ: carrier.z + attackDir * 3.5,
  };
}

export interface ShotDistanceEval {
  xgMul: number;
  convMul: number;
  maxXgCap: number;
  gkCatchSaveBonus: number;
  flightDurationSec: number;
  isLongRange: boolean;
}

/**
 * Mesafe bazlı şut fiziği ve kaleci kurtarış gerçekçiliği:
 * - 35m üzeri (özellikle orta saha) şutlarda güç/isabet/xG sert biçimde düşer
 * - Kaleci 35m+ şutları rahat takip edip kontrol eder (>= %94 kurtarış)
 */
export function evaluateShotDistanceModifiers(distMeters: number, gkOvr = 75): ShotDistanceEval {
  const isLongRange = distMeters > 35;
  const flightDurationSec = Math.max(0.42, Math.min(1.55, distMeters / 28));

  if (isLongRange) {
    const excess = Math.min(30, distMeters - 35);
    const gkBonus = Math.min(0.98, 0.94 + Math.max(0, gkOvr - 65) * 0.0012);
    return {
      xgMul: Math.max(0.05, 0.16 - excess * 0.004),
      convMul: Math.max(0.04, 0.12 - excess * 0.003),
      maxXgCap: 0.04,
      gkCatchSaveBonus: gkBonus,
      flightDurationSec: Math.max(0.95, flightDurationSec),
      isLongRange: true,
    };
  }

  if (distMeters > 24) {
    const t = (distMeters - 24) / 11; // 0..1
    return {
      xgMul: 0.82 - t * 0.36,
      convMul: 0.86 - t * 0.34,
      maxXgCap: 0.24 - t * 0.1,
      gkCatchSaveBonus: 0.15 * t,
      flightDurationSec,
      isLongRange: false,
    };
  }

  return {
    xgMul: 1.0,
    convMul: 1.0,
    maxXgCap: 0.65,
    gkCatchSaveBonus: 0,
    flightDurationSec,
    isLongRange: false,
  };
}
