import { Player, PressingIntensity, StaffMember, TrainingPlan } from './types';

export type InjurySeverityTier = 'MINOR' | 'MODERATE' | 'SEVERE';
export type InjuryCauseContext = 'MATCH' | 'TRAINING' | 'TRAVEL';

export interface InjuryCatalogItem {
  name: string;
  weeks: number;
  severity: InjurySeverityTier;
  reasonCategory: 'MUSCLE' | 'JOINT' | 'CONTACT';
}

/**
 * Yumuşak / Sert Kadro Koruma Sınırı (Anti-RNG):
 * Aynı anda takımda maksimum 2-3 oyuncu sakat kalabilir.
 */
export const MAX_SQUAD_INJURIES_SOFT = 2;
export const MAX_SQUAD_INJURIES_HARD = 3;

/**
 * Gerçekçi futbol sakatlıkları kataloğu.
 * Saçma/futbol dışı/komik sakatlıklar tamamen kaldırılmıştır.
 * Ağır sakatlıklar dahi max 14 hafta (~3.5 ay, 2-4 ay bandında) ile sınırlandırılmıştır.
 */
export const INJURY_CATALOG: ReadonlyArray<InjuryCatalogItem> = [
  // HAFİF (%70 olasılık ağırlığı · 2-7 gün -> 1 hafta)
  { name: 'Ayak Bileği Burkulması', weeks: 1, severity: 'MINOR', reasonCategory: 'JOINT' },
  { name: 'Hafif Darbe / Ezilme', weeks: 1, severity: 'MINOR', reasonCategory: 'CONTACT' },
  { name: 'Kas Sertliği / Yorgunluğu', weeks: 1, severity: 'MINOR', reasonCategory: 'MUSCLE' },

  // ORTA (%25 olasılık ağırlığı · 10-21 gün -> 2-3 hafta)
  { name: 'Arka Adale (Hamstring) Çekmesi', weeks: 2, severity: 'MODERATE', reasonCategory: 'MUSCLE' },
  { name: 'Kasık Gerilmesi', weeks: 3, severity: 'MODERATE', reasonCategory: 'MUSCLE' },
  { name: 'Omuz Çıkması / Zedelenmesi', weeks: 2, severity: 'MODERATE', reasonCategory: 'CONTACT' },

  // AĞIR (%5 olasılık ağırlığı · 1-3.5 ay -> 4-14 hafta, max 2-4 ay sınırı)
  { name: 'Ayak Bileği Bağ Zedelenmesi', weeks: 5, severity: 'SEVERE', reasonCategory: 'JOINT' },
  { name: 'Diz İç Yan Bağ Zedelenmesi', weeks: 6, severity: 'SEVERE', reasonCategory: 'JOINT' },
  { name: 'Menisküs Zedelenmesi', weeks: 10, severity: 'SEVERE', reasonCategory: 'JOINT' },
  { name: 'Ön Çapraz Bağ Zedelenmesi', weeks: 14, severity: 'SEVERE', reasonCategory: 'JOINT' },
];

const MINOR_INJURIES = INJURY_CATALOG.filter((item) => item.severity === 'MINOR');
const MODERATE_INJURIES = INJURY_CATALOG.filter((item) => item.severity === 'MODERATE');
const SEVERE_INJURIES = INJURY_CATALOG.filter((item) => item.severity === 'SEVERE');

function clampUnit(value: number): number {
  if (!Number.isFinite(value)) return 0.5;
  return Math.max(0, Math.min(0.999999, value));
}

export function getSquadInjuryCapFactor(activeClubInjuries: number, condition: number): number {
  if (activeClubInjuries >= MAX_SQUAD_INJURIES_HARD) return 0;
  if (activeClubInjuries >= MAX_SQUAD_INJURIES_SOFT) {
    // 2 sakat varken yalnızca ağır yorgunlukta çok düşük ihtimalle 3. sakatlığa izin verilir
    return condition < 50 ? 0.35 : 0.12;
  }
  return 1.0;
}

/**
 * %70 Hafif / %25 Orta / %5 Ağır ağırlıklı gerçekçi sakatlık seçimi.
 * Antrenman kaynaklı zorlanmalarda ağırlık hafif/kas sakatlıklarına biraz daha yaslanır.
 */
export function pickWeightedInjuryEntry(
  selectorRoll: number,
  context: InjuryCauseContext = 'MATCH'
): InjuryCatalogItem {
  const r = clampUnit(selectorRoll);

  if (context === 'TRAINING') {
    // İdmanda %80 Hafif, %18 Orta, %2 Ağır
    if (r < 0.80) {
      const sub = r / 0.80;
      return MINOR_INJURIES[Math.floor(sub * MINOR_INJURIES.length) % MINOR_INJURIES.length];
    }
    if (r < 0.98) {
      const sub = (r - 0.80) / 0.18;
      return MODERATE_INJURIES[Math.floor(sub * MODERATE_INJURIES.length) % MODERATE_INJURIES.length];
    }
    const sub = (r - 0.98) / 0.02;
    return SEVERE_INJURIES[Math.floor(sub * SEVERE_INJURIES.length) % SEVERE_INJURIES.length];
  }

  // Maç & Seyahat: %70 Hafif / %25 Orta / %5 Ağır
  if (r < 0.70) {
    const sub = r / 0.70;
    return MINOR_INJURIES[Math.floor(sub * MINOR_INJURIES.length) % MINOR_INJURIES.length];
  }
  if (r < 0.95) {
    const sub = (r - 0.70) / 0.25;
    return MODERATE_INJURIES[Math.floor(sub * MODERATE_INJURIES.length) % MODERATE_INJURIES.length];
  }
  const sub = (r - 0.95) / 0.05;
  return SEVERE_INJURIES[Math.floor(sub * SEVERE_INJURIES.length) % SEVERE_INJURIES.length];
}

function toLowerHead(text: string): string {
  if (!text) return '';
  return text.charAt(0).toLocaleLowerCase('tr-TR') + text.slice(1);
}

/**
 * Her sakatlık için anlaşılır, mantıklı neden içeren Türkçe tanı metni üretir.
 */
export function buildCausalInjuryDescription(
  entry: InjuryCatalogItem,
  options: {
    context: InjuryCauseContext;
    condition: number;
    pressing?: PressingIntensity;
    trainingIntensity?: TrainingPlan['intensity'];
  }
): string {
  const lowerName = toLowerHead(entry.name);

  if (options.context === 'TRAINING') {
    if (options.condition < 60) {
      return `Yorgun halde idmana zorlanma nedeniyle ${lowerName}`;
    }
    if (options.trainingIntensity === 'DOUBLE' || options.trainingIntensity === 'INTENSE') {
      return `Aşırı yüklenmeli idman temposunda ${lowerName}`;
    }
    return `Antrenman ikili mücadelesinde ${lowerName}`;
  }

  if (options.context === 'TRAVEL') {
    return `Yoğun Avrupa deplasman trafiği ve yorgunluk nedeniyle ${lowerName}`;
  }

  // MATCH context
  if (options.condition < 58) {
    return `Düşük kondisyon ve aşırı yorgunluk nedeniyle ${lowerName}`;
  }
  if ((options.pressing === 'GEGENPRESS' || options.pressing === 'HIGH') && entry.reasonCategory === 'MUSCLE') {
    return `Yüksek pres temposunda zorlanma kaynaklı ${lowerName}`;
  }
  if (entry.reasonCategory === 'CONTACT') {
    return `Maç içi sert ikili mücadelede ${lowerName}`;
  }
  if (entry.reasonCategory === 'JOINT') {
    return `Ters basma ve ikili mücadele sonrası ${lowerName}`;
  }
  return `Maç içi sprint zorlanmasına bağlı ${lowerName}`;
}

/**
 * Maç içi ve maç sonu oyuncu yorgunluğu & gerçekçi sakatlık riski hesaplar.
 * - Kondisyonu %75+ olan oyuncular için tekil risk %0.5'in altındadır (< 0.005).
 * - Normal lig maçlarında ortalama 3-4 maçta bir takım içi 1 sakatlık çıkar.
 * - Kadro koruma sınırı (max 2-3 sakat) ile aynı anda yarım kadronun sakatlanması engellenir.
 */
export function calculateMatchInjuryProbability(
  conditionAfterDrain: number,
  pressing: PressingIntensity,
  minutesPlayed: number,
  activeClubInjuries: number = 0
): number {
  const capFactor = getSquadInjuryCapFactor(activeClubInjuries, conditionAfterDrain);
  if (capFactor <= 0) return 0;

  const pressRiskMultiplier: Record<PressingIntensity, number> = {
    LOW: 0.75,
    MEDIUM: 1.0,
    HIGH: 1.28,
    GEGENPRESS: 1.55,
  };
  const pMul = pressRiskMultiplier[pressing];
  const minFactor = minutesPlayed <= 30 ? 0.85 : Math.min(1.0, minutesPlayed / 90);

  let rawProb: number;
  if (conditionAfterDrain >= 75) {
    // %75+ kondisyon: durduk yere sakatlanma olasılığı daima %0.5 altında (< 0.005)
    rawProb = 0.0022 * pMul * minFactor;
    rawProb = Math.min(0.0044, rawProb);
  } else if (conditionAfterDrain >= 60) {
    // %60-74 arası: yorgunluk arttıkça ölçülü artış
    rawProb = (0.0020 + (75 - conditionAfterDrain) * 0.0011) * pMul * minFactor;
  } else {
    // %60 altı yorgun oyuncular: rotasyon yapılmadığı için belirgin risk artışı
    rawProb =
      (0.0020 + 15 * 0.0011 + (60 - conditionAfterDrain) * 0.0018) * pMul * minFactor;
  }

  return Math.max(0, Math.min(0.18, rawProb * capFactor));
}

export function stepPlayerFatigueAndInjury(
  player: Player,
  minutesPlayed: number,
  pressing: PressingIntensity,
  randomRoll: number,
  activeClubInjuries: number = 0
): { newCondition: number; injuredWeeks: number; injuryName: string | null } {
  const pressDrainMultiplier: Record<PressingIntensity, number> = {
    LOW: 0.78,
    MEDIUM: 1.0,
    HIGH: 1.26,
    GEGENPRESS: 1.52,
  };

  const staminaResistance = 0.65 + (player.attributes.stamina / 100) * 0.5;
  const drain = (minutesPlayed * 0.32 * pressDrainMultiplier[pressing]) / staminaResistance;
  const newCondition = Math.max(12, Math.round(player.condition - drain));

  const totalRisk = calculateMatchInjuryProbability(
    newCondition,
    pressing,
    minutesPlayed,
    activeClubInjuries
  );

  if (totalRisk > 0 && randomRoll < totalRisk) {
    const ratio = clampUnit(randomRoll / totalRisk);
    const picked = pickWeightedInjuryEntry(ratio, 'MATCH');
    const causalName = buildCausalInjuryDescription(picked, {
      context: 'MATCH',
      condition: newCondition,
      pressing,
    });
    return { newCondition, injuredWeeks: picked.weeks, injuryName: causalName };
  }

  return { newCondition, injuredWeeks: 0, injuryName: null };
}

/**
 * Haftalık takım antrenmanı uygulaması:
 * - LOW / BALANCED yoğunlukta ve %60+ kondisyonda sakatlık ihtimali 0'dır.
 * - Yalnızca INTENSE / DOUBLE aşırı yüklemede veya %60 altı yorgun oyuncular zorlandığında hafif sakatlık riski oluşur.
 * - Anti-RNG kadro koruma sınırına (max 2-3 sakat) uyar.
 */
export function applyWeeklyTeamTraining(
  players: Player[],
  plan: TrainingPlan,
  staff: StaffMember[],
  week: number,
  rng?: () => number
): {
  updatedPlayers: Player[];
  summaryText: string;
  progressedNames: string[];
  strainedNames: string[];
  newInjuries: Array<{ playerId: string; playerName: string; injuryName: string; weeks: number }>;
} {
  const assistant = staff.find((s) => s.role === 'ASSISTANT');
  const fitness = staff.find((s) => s.role === 'FITNESS');
  const youthDir = staff.find((s) => s.role === 'YOUTH_DIRECTOR');

  const asstFactor = 1 + ((assistant?.rating ?? 70) - 70) * 0.008;
  const fitFactor = 1 + ((fitness?.rating ?? 70) - 70) * 0.008;
  const youthFactor = 1 + ((youthDir?.rating ?? 70) - 70) * 0.009;

  const intensityMultiplier =
    plan.intensity === 'LOW'
      ? 0.55
      : plan.intensity === 'BALANCED'
      ? 1.0
      : plan.intensity === 'INTENSE'
      ? 1.45
      : 1.85;
  const conditionDelta =
    plan.intensity === 'LOW'
      ? 7
      : plan.intensity === 'BALANCED'
      ? 2
      : plan.intensity === 'INTENSE'
      ? -4
      : -9;
  const sharpnessDelta =
    plan.intensity === 'LOW'
      ? 1
      : plan.intensity === 'BALANCED'
      ? 4
      : plan.intensity === 'INTENSE'
      ? 7
      : 9;

  const atkCount = plan.sessions.filter((s) => s === 'ATTACKING_FINISHING').length;
  const defCount = plan.sessions.filter((s) => s === 'DEFENSIVE_PRESS').length;
  const phyCount = plan.sessions.filter((s) => s === 'PHYSICAL_ENDURANCE').length;
  const recCount = plan.sessions.filter((s) => s === 'RECOVERY_YOGA' || s === 'REST_DAY').length;
  const tacCount = plan.sessions.filter((s) => s === 'TACTICS_SHAPE' || s === 'MATCH_PREP').length;

  const progressedNames: string[] = [];
  const strainedNames: string[] = [];
  const newInjuries: Array<{ playerId: string; playerName: string; injuryName: string; weeks: number }> = [];

  let activeClubInjuries = players.filter((p) => p.injuredWeeks > 0).length;

  const updatedPlayers = players.map((p, idx) => {
    if (p.injuredWeeks > 0) return p;

    const ageGain = p.age <= 21 ? 0.14 * youthFactor : p.age <= 25 ? 0.08 : 0.025;
    const focusBoost = p.trainingFocus === 'RECOVERY' ? 0.5 : 1.0;
    const rawGrowth = ageGain * intensityMultiplier * asstFactor * focusBoost;

    let nextGrowth = p.growthProgress + rawGrowth;
    let nextOvr = p.ovr;
    if (nextGrowth >= 1 && p.ovr < p.potential) {
      nextOvr += 1;
      nextGrowth -= 1;
      progressedNames.push(p.realName);
    }

    const recRecovery = recCount * 2.5 * fitFactor;
    const extraFatigue = phyCount >= 3 ? -3 : 0;
    const condChange =
      (p.trainingFocus === 'RECOVERY' ? 8 : conditionDelta) + recRecovery + extraFatigue;
    const nextCondition = Math.max(38, Math.min(100, Math.round(p.condition + condChange)));
    const nextSharpness = Math.max(
      40,
      Math.min(100, Math.round(p.sharpness + sharpnessDelta + tacCount * 1.4))
    );

    const nextAttrs = { ...p.attributes };
    if (atkCount > 0 && idx % 2 === 0 && plan.intensity !== 'LOW') {
      nextAttrs.shooting = Math.min(99, nextAttrs.shooting + (atkCount >= 2 ? 1 : 0));
    }
    if (defCount > 0 && p.positionGroup === 'DEF' && plan.intensity !== 'LOW') {
      nextAttrs.defending = Math.min(99, nextAttrs.defending + (defCount >= 2 ? 1 : 0));
    }

    // Antrenman sakatlık riski:
    // Normal/hafif idmanda ve %60+ kondisyonda 0'dır.
    let trainingInjuryRisk = 0;
    const isRecoveryFocused = p.trainingFocus === 'RECOVERY';
    if (!isRecoveryFocused && activeClubInjuries < MAX_SQUAD_INJURIES_HARD) {
      const capFactor = getSquadInjuryCapFactor(activeClubInjuries, p.condition);
      if (plan.intensity === 'LOW') {
        trainingInjuryRisk = 0;
      } else if (plan.intensity === 'BALANCED') {
        trainingInjuryRisk = p.condition < 55 ? (55 - p.condition) * 0.0012 : 0;
      } else if (plan.intensity === 'INTENSE') {
        const overloadBase = p.condition < 60 ? 0.014 + (60 - p.condition) * 0.0018 : 0.0025;
        trainingInjuryRisk = overloadBase * capFactor;
      } else if (plan.intensity === 'DOUBLE') {
        const doubleBase = p.condition < 60 ? 0.032 + (60 - p.condition) * 0.0025 : 0.0075;
        trainingInjuryRisk = doubleBase * capFactor;
      }
    }

    const roll = rng
      ? rng()
      : (((week * 131 + idx * 97 + p.realName.length * 37) % 1000) + 0.5) / 1000;

    let injuredWeeks = 0;
    let injuryName: string | null = null;
    if (trainingInjuryRisk > 0 && roll < trainingInjuryRisk) {
      const entry = pickWeightedInjuryEntry(clampUnit(roll / trainingInjuryRisk), 'TRAINING');
      injuredWeeks = entry.weeks;
      injuryName = buildCausalInjuryDescription(entry, {
        context: 'TRAINING',
        condition: p.condition,
        trainingIntensity: plan.intensity,
      });
      activeClubInjuries++;
      strainedNames.push(p.realName);
      newInjuries.push({
        playerId: p.id,
        playerName: p.realName,
        injuryName,
        weeks: injuredWeeks,
      });
    } else if (plan.intensity === 'DOUBLE' && p.condition < 60 && roll < 0.12) {
      strainedNames.push(p.realName);
    }

    return {
      ...p,
      ovr: nextOvr,
      growthProgress: Math.min(0.99, nextGrowth),
      condition: nextCondition,
      sharpness: nextSharpness,
      attributes: nextAttrs,
      injuredWeeks,
      injuryName,
    };
  });

  const injuryClause =
    newInjuries.length > 0
      ? ` İdman sakatlığı: ${newInjuries.map((i) => `${i.playerName} (${i.weeks} hf)`).join(', ')}.`
      : '';

  return {
    updatedPlayers,
    summaryText: `${week}. hafta antrenman bloğu (${plan.intensity}) uygulandı. Kondisyon ve maç keskinliği güncellendi.${
      progressedNames.length > 0 ? ` Gelişenler: ${progressedNames.slice(0, 3).join(', ')}.` : ''
    }${injuryClause}`,
    progressedNames,
    strainedNames,
    newInjuries,
  };
}

/**
 * Sağlık Merkezi müdahale dengesi:
 * - Güvenli Rehabilitasyon (REST): Normal iyileşme hızı, %0 nüks riski, kondisyon ve moral toparlaması.
 * - Riskli Ağrı İğnesi / Yoğun Yükleme (INJECTION): Kalan iyileşme süresini %35-%40 hızlandırır,
 *   %15-%20 oranında nüks etme riski taşır.
 */
export function evaluateMedicalIntervention(
  player: Player,
  mode: 'REST' | 'INJECTION',
  physioRating: number,
  roll: number
): {
  injuredWeeks: number;
  injuryName: string | null;
  condition: number;
  moraleDelta: number;
  message: string;
} {
  if (player.injuredWeeks === 0) {
    return {
      injuredWeeks: 0,
      injuryName: null,
      condition: Math.min(100, player.condition + 6),
      moraleDelta: 1,
      message: `${player.realName} tam dinlenme seansı ile kondisyon topladı.`,
    };
  }

  if (mode === 'REST') {
    // %0 nüks riski; normal iyileşme sürecini korur, yüksek kalitede fizyo desteği ekstra 1 hafta hızlandırabilir
    const cut = physioRating >= 84 && player.injuredWeeks > 1 ? 1 : 0;
    const nextWeeks = Math.max(1, player.injuredWeeks - cut);
    return {
      injuredWeeks: nextWeeks,
      injuryName: player.injuryName,
      condition: Math.min(88, player.condition + 10),
      moraleDelta: 3,
      message:
        cut > 0
          ? `Güvenli rehabilitasyon sorunsuz ilerledi: ${player.realName} kalan süre ${nextWeeks} hafta (%0 nüks riski).`
          : `${player.realName} güvenli rehabilitasyona devam ediyor (${nextWeeks} hafta, %0 nüks riski).`,
    };
  }

  // INJECTION / Riskli Hızlandırılmış Tedavi:
  // %15 - %20 nüks riski (fizyoterapist kalitesine göre %20'den %15'e düşer)
  const clampedPhysio = Math.max(50, Math.min(99, physioRating));
  const relapseRisk = Math.max(0.15, Math.min(0.20, 0.20 - Math.max(0, clampedPhysio - 65) * 0.0015));
  const successThreshold = 1 - relapseRisk; // 0.80 .. 0.85

  if (roll <= successThreshold) {
    // İyileşme süresini %35-%40 hızlandır (1 haftalık hafif darbelerde maç kadrosuna dönüş)
    const nextWeeks =
      player.injuredWeeks <= 1 ? 0 : Math.max(1, Math.round(player.injuredWeeks * 0.62));
    return {
      injuredWeeks: nextWeeks,
      injuryName: nextWeeks === 0 ? null : player.injuryName,
      condition: Math.max(58, player.condition - 5),
      moraleDelta: 4,
      message:
        nextWeeks === 0
          ? `Ağrı kesici tedavi başarılı! ${player.realName} maç kadrosuna geri döndü.`
          : `Hızlandırılmış tedavi olumlu yanıt verdi: ${player.realName} dönüş süresi ${player.injuredWeeks} haftadan ${nextWeeks} haftaya indi.`,
    };
  }

  const relapseExtra = player.injuredWeeks >= 4 ? 2 : 1;
  const worsenedWeeks = Math.min(16, player.injuredWeeks + relapseExtra);
  return {
    injuredWeeks: worsenedWeeks,
    injuryName: player.injuryName ?? 'Tedaviye bağlı kas zorlanması nüksü',
    condition: Math.max(40, player.condition - 10),
    moraleDelta: -6,
    message: `NÜKS RİSKİ GERÇEKLEŞTİ: Riskli müdahale sonrası ${player.realName} iyileşme süresi ${worsenedWeeks} haftaya uzadı.`,
  };
}
