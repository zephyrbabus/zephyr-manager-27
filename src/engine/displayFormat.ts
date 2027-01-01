/**
 * Display-only localization & nationality resolution helpers.
 * Never mutates raw source JSON or internal engine role/nationality enums.
 */

export const KNOWN_PLAYER_NATIONALITIES: Record<string, string> = {
  'Jankat Yılmaz': 'TUR',
  'Wilfried Singo': 'CIV',
  'Lesley Ugochukwu': 'FRA',
  'İlkay Gündoğan': 'GER',
  'Renato Nhaga': 'GNB',
  'Leroy Sané': 'GER',
  'Deniz Gül': 'TUR',
};

export const NATIONALITY_LABELS_TR: Record<string, string> = {
  TUR: 'Türkiye',
  CIV: 'Fildişi Sahili',
  FRA: 'Fransa',
  GER: 'Almanya',
  GNB: 'Gine-Bissau',
  ESP: 'İspanya',
  BRA: 'Brezilya',
  ARG: 'Arjantin',
  ENG: 'İngiltere',
  POR: 'Portekiz',
  NED: 'Hollanda',
  BEL: 'Belçika',
  ITA: 'İtalya',
  NGA: 'Nijerya',
  EGY: 'Mısır',
  URU: 'Uruguay',
  COL: 'Kolombiya',
  SEN: 'Senegal',
  MAR: 'Fas',
  CRO: 'Hırvatistan',
  SRB: 'Sırbistan',
  NOR: 'Norveç',
  SUI: 'İsviçre',
  SWE: 'İsveç',
  DEN: 'Danimarka',
  POL: 'Polonya',
  RUS: 'Rusya',
  UKR: 'Ukrayna',
  JPN: 'Japonya',
  KOR: 'Güney Kore',
  USA: 'ABD',
  MEX: 'Meksika',
  CAN: 'Kanada',
  CMR: 'Kamerun',
  GHA: 'Gana',
  MLI: 'Mali',
  ALG: 'Cezayir',
  TUN: 'Tunus',
  GAB: 'Gabon',
  GAM: 'Gambiya',
  GUI: 'Gine',
  CGO: 'Kongo',
  COD: 'Kongo DC',
  CPV: 'Yeşil Burun',
  MNE: 'Karadağ',
  BIH: 'Bosna-Hersek',
  MKD: 'Kuzey Makedonya',
  ALB: 'Arnavutluk',
  KOS: 'Kosova',
  SVN: 'Slovenya',
  SVK: 'Slovakya',
  CZE: 'Çekya',
  AUT: 'Avusturya',
  HUN: 'Macaristan',
  ROU: 'Romanya',
  BUL: 'Bulgaristan',
  GRE: 'Yunanistan',
  GEO: 'Gürcistan',
  ARM: 'Ermenistan',
  AZE: 'Azerbaycan',
  KAZ: 'Kazakistan',
  UZB: 'Özbekistan',
  SCO: 'İskoçya',
  WAL: 'Galler',
  IRL: 'İrlanda',
  NIR: 'Kuzey İrlanda',
  FIN: 'Finlandiya',
  ISL: 'İzlanda',
  KSA: 'Suudi Arabistan',
  IRN: 'İran',
  IRQ: 'Irak',
  SYR: 'Suriye',
  QAT: 'Katar',
  UAE: 'BAE',
  AUS: 'Avustralya',
  NZL: 'Yeni Zelanda',
  CHI: 'Şili',
  ECU: 'Ekvador',
  PAR: 'Paraguay',
  PER: 'Peru',
  VEN: 'Venezuela',
  CRC: 'Kosta Rika',
  JAM: 'Jamaika',
  ECU2: 'Ekvador',
  ANG: 'Angola',
  ZAM: 'Zambiya',
  ZIM: 'Zimbabve',
  RSA: 'Güney Afrika',
  MOZ: 'Mozambik',
  ISR: 'İsrail',
  CYP: 'Kıbrıs',
  EST: 'Estonya',
  LVA: 'Letonya',
  LTU: 'Litvanya',
};

export const ROLE_LABELS_TR: Record<string, string> = {
  GK: 'KL',
  CB: 'STP',
  LB: 'SLB',
  RB: 'SĞB',
  LWB: 'SLKB',
  RWB: 'SĞKB',
  CDM: 'MDO',
  CM: 'MO',
  LM: 'SLO',
  RM: 'SĞO',
  CAM: 'OOS',
  LW: 'SLK',
  RW: 'SĞK',
  ST: 'SNT',
};

/** Resolves missing/placeholder (`-`) nationalities via the global known-player map. */
export function resolvePlayerNationality(realName?: string, rawNat?: string): string {
  const cleaned = (rawNat ?? '').trim();
  if (cleaned && cleaned !== '-' && cleaned.toUpperCase() !== 'UNKNOWN') {
    return cleaned;
  }
  if (realName) {
    const mapped = KNOWN_PLAYER_NATIONALITIES[realName];
    if (mapped) return mapped;
  }
  return cleaned || '-';
}

/** Formats player nationality for UI display (full Turkish country name when `tr` is true). */
export function formatNationalityLabel(nat?: string, realName?: string, tr = true): string {
  const code = resolvePlayerNationality(realName, nat);
  if (!tr || code === '-') return code;
  const upper = code.toUpperCase();
  return NATIONALITY_LABELS_TR[upper] ?? code;
}

/** Formats tactical/position role code for UI display without changing internal role values. */
export function formatRoleLabel(role: string | null | undefined, tr = true): string {
  if (!role || role === '-') return '-';
  if (!tr) return role;
  return ROLE_LABELS_TR[role.toUpperCase()] ?? role;
}

/** Returns accessible tooltip/aria-label text for compact `XG YA` goal/assist badges. */
export function formatGoalAssistLabel(goals: number, assists: number, tr = true): string {
  return tr ? `${goals} Gol, ${assists} Asist` : `${goals} Goals, ${assists} Assists`;
}

/** Formats integer counts with locale thousands separators (e.g. `9.494` in Turkish). */
export function formatCount(value: number, tr = true): string {
  return Math.round(Number.isFinite(value) ? value : 0).toLocaleString(tr ? 'tr-TR' : 'en-US');
}

