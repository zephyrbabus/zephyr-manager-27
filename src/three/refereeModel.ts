/**
 * Hakem modeli (saf mantık, test edilir): faul sıklığı, kart kararı, penaltı alanı.
 * 3D maç bunları kullanır; faullar zamana yayılır, böylece maç başına faul sayısı sabit kalır.
 */
export const FOUL_TARGET_PER_MATCH = 12;
/** Penaltı golü olasılığı (xG). */
export const PENALTY_XG = 0.76;

const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));

/** Bir sonraki faule kadar süre (üstel dağılım): ortalama meanSec, u ∈ [0,1). */
export const nextFoulDelay = (u: number, meanSec: number): number => {
  const d = -Math.log(1 - clamp(u, 0, 0.999999)) * meanSec;
  return d === 0 ? 0 : d; // -0 yerine 0
};

/** Faul, mağdur takımın hücum ettiği kalenin ceza sahası içinde mi? (saha: x genişlik 68, z uzunluk 105) */
export function isInPenaltyArea(x: number, z: number, attackDir: 1 | -1, halfL = 52.5): boolean {
  return attackDir * z > halfL - 16.5 && Math.abs(x) < 20.15;
}

/** Role göre sertlik çarpanı: stoper/bek/ön libero sert, kanat/forvet yumuşak. */
export function aggressionOf(role: string): number {
  const r = role.toUpperCase();
  if (r === 'GK') return 0.5;
  if (/^(CB|LB|RB|LWB|RWB|SW)/.test(r)) return 1.15;
  if (/^(CDM|DM|CM)/.test(r)) return 1.1;
  if (/(ST|CF|FW|LW|RW|SS)/.test(r)) return 0.8;
  return 1;
}

export type CardDecision = 'NONE' | 'YELLOW' | 'SECOND_YELLOW' | 'RED';

export interface CardInput {
  alreadyYellow: boolean;
  inBox: boolean;
  /** 0..1 bağımsız rastgele sayılar (tohumlu RNG'den). */
  u1: number;
  u2: number;
  aggression?: number;
}

export function decideCard({ alreadyYellow, inBox, u1, u2, aggression = 1 }: CardInput): CardDecision {
  const straightRed = 0.012 * (inBox ? 1.6 : 1) * aggression;
  if (u2 < straightRed) return 'RED';
  const pCard = clamp((alreadyYellow ? 0.3 : 0.2 + (inBox ? 0.08 : 0)) * aggression, 0, 0.6);
  if (u1 < pCard) return alreadyYellow ? 'SECOND_YELLOW' : 'YELLOW';
  return 'NONE';
}
