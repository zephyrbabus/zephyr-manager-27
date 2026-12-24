import {
  IndividualTrainingConfig,
  Player,
  PlayerAttributes,
  PlayerDevelopmentPoint,
  PositionGroup,
  TrainingFocus,
  TrainingIntensity,
  TrainingPlan,
  TrainingSessionType,
} from './types';

export const TRAINING_WEEK_DAYS_TR = [
  'Pazartesi',
  'Salı',
  'Çarşamba',
  'Perşembe',
  'Cuma',
  'Cumartesi',
  'Pazar',
] as const;

export const TRAINING_WEEK_DAYS_EN = [
  'Monday',
  'Tuesday',
  'Wednesday',
  'Thursday',
  'Friday',
  'Saturday',
  'Sunday',
] as const;

export const TRAINING_SESSION_META: Record<
  TrainingSessionType,
  {
    labelTr: string;
    labelEn: string;
    color: string;
    category: 'ATTACK' | 'DEFENSE' | 'TACTICS' | 'PHYSICAL' | 'SET_PIECES' | 'TECHNICAL' | 'RECOVERY';
    conditionDelta: number;
    moraleDelta: number;
    injuryRiskDelta: number;
  }
> = {
  ATTACKING_FINISHING: {
    labelTr: 'Hücum',
    labelEn: 'Attack',
    color: 'border-rose-400/50 bg-rose-500/15 text-rose-200',
    category: 'ATTACK',
    conditionDelta: -2.2,
    moraleDelta: 0.4,
    injuryRiskDelta: 1.4,
  },
  DEFENSIVE_PRESS: {
    labelTr: 'Savunma',
    labelEn: 'Defense',
    color: 'border-amber-400/50 bg-amber-500/15 text-amber-200',
    category: 'DEFENSE',
    conditionDelta: -2.4,
    moraleDelta: 0.0,
    injuryRiskDelta: 1.6,
  },
  TACTICS_SHAPE: {
    labelTr: 'Taktik/Uyum',
    labelEn: 'Tactics',
    color: 'border-cyan-400/50 bg-cyan-500/15 text-cyan-200',
    category: 'TACTICS',
    conditionDelta: -1.1,
    moraleDelta: 0.6,
    injuryRiskDelta: 0.4,
  },
  PHYSICAL_ENDURANCE: {
    labelTr: 'Fizik/Kondisyon',
    labelEn: 'Physical',
    color: 'border-orange-400/50 bg-orange-500/15 text-orange-200',
    category: 'PHYSICAL',
    conditionDelta: -3.5,
    moraleDelta: -0.6,
    injuryRiskDelta: 2.8,
  },
  SET_PIECES: {
    labelTr: 'Duran Top',
    labelEn: 'Set Pieces',
    color: 'border-violet-400/50 bg-violet-500/15 text-violet-200',
    category: 'SET_PIECES',
    conditionDelta: -0.9,
    moraleDelta: 0.5,
    injuryRiskDelta: 0.3,
  },
  TECHNICAL_DRILLS: {
    labelTr: 'Teknik',
    labelEn: 'Technical',
    color: 'border-emerald-400/50 bg-emerald-500/15 text-emerald-200',
    category: 'TECHNICAL',
    conditionDelta: -1.5,
    moraleDelta: 0.7,
    injuryRiskDelta: 0.7,
  },
  MATCH_PREP: {
    labelTr: 'Maç Hazırlık',
    labelEn: 'Match Prep',
    color: 'border-sky-400/50 bg-sky-500/15 text-sky-200',
    category: 'TACTICS',
    conditionDelta: -1.2,
    moraleDelta: 0.9,
    injuryRiskDelta: 0.4,
  },
  RECOVERY_YOGA: {
    labelTr: 'Toparlanma',
    labelEn: 'Recovery',
    color: 'border-lime-400/50 bg-lime-500/15 text-lime-200',
    category: 'RECOVERY',
    conditionDelta: 3.4,
    moraleDelta: 1.0,
    injuryRiskDelta: -1.4,
  },
  REST_DAY: {
    labelTr: 'Dinlenme',
    labelEn: 'Rest',
    color: 'border-slate-500/40 bg-slate-800/60 text-slate-300',
    category: 'RECOVERY',
    conditionDelta: 4.5,
    moraleDelta: 1.3,
    injuryRiskDelta: -2.0,
  },
};

export const TRAINING_SESSION_ORDER: TrainingSessionType[] = [
  'ATTACKING_FINISHING',
  'DEFENSIVE_PRESS',
  'TACTICS_SHAPE',
  'PHYSICAL_ENDURANCE',
  'SET_PIECES',
  'TECHNICAL_DRILLS',
  'MATCH_PREP',
  'RECOVERY_YOGA',
  'REST_DAY',
];

export const ATTRIBUTE_FOCUS_OPTIONS: Array<{
  key: keyof PlayerAttributes;
  labelTr: string;
  labelEn: string;
}> = [
  { key: 'shooting', labelTr: 'Bitiricilik', labelEn: 'Finishing' },
  { key: 'passing', labelTr: 'Pas & Vizyon', labelEn: 'Passing' },
  { key: 'dribbling', labelTr: 'Dripling', labelEn: 'Dribbling' },
  { key: 'pace', labelTr: 'Hızlanma', labelEn: 'Pace' },
  { key: 'defending', labelTr: 'Pozisyon & Markaj', labelEn: 'Defending' },
  { key: 'physical', labelTr: 'Fizik & Güç', labelEn: 'Physical' },
  { key: 'stamina', labelTr: 'Dayanıklılık', labelEn: 'Stamina' },
  { key: 'goalkeeping', labelTr: 'Refleks (KL)', labelEn: 'Goalkeeping' },
];

export const SECONDARY_TRAIT_OPTIONS: Array<{
  key: NonNullable<IndividualTrainingConfig['secondaryTrait']>;
  labelTr: string;
  labelEn: string;
}> = [
  { key: 'NONE', labelTr: 'Standart', labelEn: 'Standard' },
  { key: 'WEAK_FOOT', labelTr: 'Zayıf Ayak', labelEn: 'Weak Foot' },
  { key: 'WORK_RATE', labelTr: 'Pres & Çalışkanlık', labelEn: 'Work Rate' },
  { key: 'BALL_CONTROL', labelTr: 'İlk Kontrol', labelEn: 'First Touch' },
  { key: 'SET_PIECES', labelTr: 'Duran Top Ustası', labelEn: 'Set Pieces' },
];

export function resolveSchedule7(plan: TrainingPlan): TrainingSessionType[] {
  if (plan.schedule7 && plan.schedule7.length === 7) {
    return plan.schedule7;
  }
  const base6: TrainingSessionType[] = plan.sessions.length >= 6
    ? plan.sessions.slice(0, 6)
    : [
        'TACTICS_SHAPE',
        'ATTACKING_FINISHING',
        'PHYSICAL_ENDURANCE',
        'DEFENSIVE_PRESS',
        'SET_PIECES',
        'MATCH_PREP',
      ];
  return [...base6, 'REST_DAY'];
}

export interface TrainingLoadSummary {
  conditionDrainPct: number; // negative = drain, positive = gain
  moraleDelta: number;
  injuryRiskPct: number; // 1..45
  developmentBonusPct: number;
  labelTr: string;
  labelEn: string;
}

const INTENSITY_MULT: Record<
  TrainingIntensity,
  { load: number; dev: number; injuryAdd: number; moraleMod: number; tr: string; en: string }
> = {
  LOW: { load: 0.65, dev: 0.72, injuryAdd: 2, moraleMod: 2, tr: 'Düşük', en: 'Low' },
  BALANCED: { load: 1.0, dev: 1.0, injuryAdd: 6, moraleMod: 0, tr: 'Normal', en: 'Normal' },
  INTENSE: { load: 1.38, dev: 1.28, injuryAdd: 14, moraleMod: -2, tr: 'Yüksek', en: 'High' },
  DOUBLE: { load: 1.72, dev: 1.48, injuryAdd: 24, moraleMod: -5, tr: 'Çift İdman', en: 'Double' },
};

export function computeTrainingLoadSummary(plan: TrainingPlan): TrainingLoadSummary {
  const days = resolveSchedule7(plan);
  const mult = INTENSITY_MULT[plan.intensity] ?? INTENSITY_MULT.BALANCED;
  let cond = 0;
  let morale = 0;
  let inj = 0;
  for (const s of days) {
    const meta = TRAINING_SESSION_META[s] ?? TRAINING_SESSION_META.REST_DAY;
    cond += meta.conditionDelta < 0 ? meta.conditionDelta * mult.load : meta.conditionDelta;
    morale += meta.moraleDelta;
    inj += meta.injuryRiskDelta > 0 ? meta.injuryRiskDelta * mult.load : meta.injuryRiskDelta;
  }
  const injuryRiskPct = Math.max(1, Math.min(45, Math.round(inj + mult.injuryAdd)));
  const conditionDrainPct = Math.round(cond);
  const moraleDelta = Math.round(morale + mult.moraleMod);
  const developmentBonusPct = Math.round((mult.dev - 1) * 100 + days.filter((d) => d !== 'REST_DAY' && d !== 'RECOVERY_YOGA').length * 3);
  return {
    conditionDrainPct,
    moraleDelta,
    injuryRiskPct,
    developmentBonusPct,
    labelTr: mult.tr,
    labelEn: mult.en,
  };
}

export function computePlayerTrendArrow(player: Player): {
  symbol: '▲' | '↗' | '→' | '↘';
  label: string;
  colorClass: string;
  delta4w: number;
} {
  const hist: PlayerDevelopmentPoint[] = player.developmentHistory ?? [];
  if (hist.length >= 2) {
    const recent = hist.slice(-12);
    const delta = recent[recent.length - 1].ovr - recent[0].ovr;
    const sumDelta = recent.reduce((acc, p) => acc + p.delta, 0);
    if (delta >= 1 || sumDelta >= 0.45) {
      return { symbol: '▲', label: 'Hızlı Yükseliş', colorClass: 'text-[#b7ff4a]', delta4w: Math.round(sumDelta * 10) / 10 };
    }
    if (sumDelta > 0.1) {
      return { symbol: '↗', label: 'Gelişiyor', colorClass: 'text-emerald-300', delta4w: Math.round(sumDelta * 10) / 10 };
    }
    if (delta < 0 || sumDelta < -0.15) {
      return { symbol: '↘', label: 'Düşüşte', colorClass: 'text-rose-400', delta4w: Math.round(sumDelta * 10) / 10 };
    }
  }
  const potGap = player.potential - player.ovr;
  const prog = player.growthProgress ?? 0;
  if (player.age <= 22 && potGap >= 5 && prog >= 0.35) {
    return { symbol: '▲', label: 'Hızlı Yükseliş', colorClass: 'text-[#b7ff4a]', delta4w: Math.round(prog * 10) / 10 };
  }
  if (potGap >= 2 && player.age <= 27) {
    return { symbol: '↗', label: 'Gelişiyor', colorClass: 'text-emerald-300', delta4w: Math.round(prog * 10) / 10 };
  }
  if (player.age >= 32) {
    return { symbol: '↘', label: 'Düşüş Riski', colorClass: 'text-amber-300', delta4w: -0.2 };
  }
  return { symbol: '→', label: 'Dengeli', colorClass: 'text-slate-300', delta4w: 0 };
}

export interface TrainingFocusMeta {
  labelTr: string;
  labelEn: string;
  descTr: string;
  descEn: string;
  devSpeedPct: number;
  fatigueImpactPct: number; // positive = drain, negative = recovery
  injuryRiskPct: number;
}

export const TRAINING_FOCUS_META: Record<TrainingFocus, TrainingFocusMeta> = {
  BALANCED: {
    labelTr: 'Dengeli',
    labelEn: 'Balanced',
    descTr: 'Tüm temel özelliklerde dengeli ve sürdürülebilir gelişim sağlar.',
    descEn: 'Steady, balanced development across all core attributes.',
    devSpeedPct: 10,
    fatigueImpactPct: 6,
    injuryRiskPct: 5,
  },
  PHYSICAL: {
    labelTr: 'Fiziksel',
    labelEn: 'Physical',
    descTr: 'Hız, Fizik ve Dayanıklılık gelişimini hızlandırır.',
    descEn: 'Accelerates Pace, Physical, and Stamina growth.',
    devSpeedPct: 14,
    fatigueImpactPct: 13,
    injuryRiskPct: 14,
  },
  ATTACK: {
    labelTr: 'Hücum',
    labelEn: 'Attack',
    descTr: 'Şut, Dribling ve hücum pozisyon alma gelişimini hızlandırır.',
    descEn: 'Accelerates Shooting, Dribbling, and attacking movement.',
    devSpeedPct: 16,
    fatigueImpactPct: 10,
    injuryRiskPct: 9,
  },
  DEFENSE: {
    labelTr: 'Savunma',
    labelEn: 'Defense',
    descTr: 'Defans, Fizik ve alan kapatma gelişimini hızlandırır.',
    descEn: 'Accelerates Defending, Physical, and positioning.',
    devSpeedPct: 15,
    fatigueImpactPct: 9,
    injuryRiskPct: 8,
  },
  RECOVERY: {
    labelTr: 'Toparlanma',
    labelEn: 'Recovery',
    descTr: 'Kondisyon yenilenmesini ve sakatlıktan dönüşü hızlandırır.',
    descEn: 'Speeds up condition recovery and lowers injury risk.',
    devSpeedPct: 4,
    fatigueImpactPct: -12,
    injuryRiskPct: 2,
  },
  GOALKEEPING: {
    labelTr: 'Kalecilik',
    labelEn: 'Goalkeeping',
    descTr: 'Kalecilik, Refleks ve Dayanıklılık gelişimini hızlandırır.',
    descEn: 'Accelerates Goalkeeping, Reflexes, and Stamina growth.',
    devSpeedPct: 17,
    fatigueImpactPct: 8,
    injuryRiskPct: 6,
  },
  FINISHING: {
    labelTr: 'Bitiricilik',
    labelEn: 'Finishing',
    descTr: 'Şut ve ceza sahası içi son vuruş gelişimini hızlandırır.',
    descEn: 'Accelerates Shooting and box finishing.',
    devSpeedPct: 15,
    fatigueImpactPct: 9,
    injuryRiskPct: 8,
  },
  PLAYMAKING: {
    labelTr: 'Oyun Kurma',
    labelEn: 'Playmaking',
    descTr: 'Pas, vizyon ve top tekniği gelişimini hızlandırır.',
    descEn: 'Accelerates Passing, vision, and ball control.',
    devSpeedPct: 15,
    fatigueImpactPct: 8,
    injuryRiskPct: 7,
  },
};

export function getPlayerTrainingFocusOptions(positionGroup: PositionGroup): TrainingFocus[] {
  if (positionGroup === 'GK') {
    return ['GOALKEEPING', 'BALANCED', 'PHYSICAL', 'DEFENSE', 'RECOVERY'];
  }
  return ['BALANCED', 'PHYSICAL', 'ATTACK', 'DEFENSE', 'RECOVERY'];
}

