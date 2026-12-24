import type {
  CareerMode,
  EuropeanCupId,
  EuropeanTournamentState,
  NationalManagerState,
  NationsLeagueState,
  PlayerCareerState,
  SavedTacticTemplate,
  SocialFeedPost,
  SponsorDeal,
  WorldCupState,
  YouthAcademyProspect,
} from './types';

export const CURRENT_SCHEMA_VERSION = 8 as const;

export interface MigratableCareerFields {
  schemaVersion?: number;
  careerMode?: CareerMode;
  playerCareer?: PlayerCareerState | null;
  worldCup?: WorldCupState | null;
  nationsLeague?: NationsLeagueState | null;
  europeanTournaments?: Record<EuropeanCupId, EuropeanTournamentState> | null;
  nationalManager?: NationalManagerState | null;
  youthAcademy?: YouthAcademyProspect[];
  activeSponsor?: SponsorDeal | null;
  ticketPriceEur?: number;
  savedTacticTemplates?: SavedTacticTemplate[];
  nationalOfferDismissedWeek?: number;
  interviewCooldowns?: Record<string, number>;
  unemployedWeeks?: number;
  socialFeed?: SocialFeedPost[];
  resolvedScenarioWeek?: number;
}

export interface MigrationOutcome<T extends Record<string, unknown>> {
  payload: T & MigratableCareerFields;
  migratedFrom: number;
  migratedTo: number;
}

/**
 * Eski sürümlerden (v6/v7 veya schemaVersion olmayan kayıtlar) gelen kariyer JSON verisini
 * veri kaybı olmadan güncel v8 şemasına yükseltir.
 */
export function migrateSavedCareer<T extends Record<string, unknown>>(raw: T): MigrationOutcome<T> {
  const srcVersion =
    typeof raw.schemaVersion === 'number' && Number.isFinite(raw.schemaVersion)
      ? Math.max(1, Math.floor(raw.schemaVersion))
      : 7;

  const careerMode: CareerMode = raw.careerMode === 'PLAYER' ? 'PLAYER' : 'MANAGER';

  const rawCooldowns =
    raw.interviewCooldowns && typeof raw.interviewCooldowns === 'object' && !Array.isArray(raw.interviewCooldowns)
      ? Object.fromEntries(
          Object.entries(raw.interviewCooldowns as Record<string, unknown>).filter(
            ([, v]) => typeof v === 'number' && Number.isFinite(v)
          ) as Array<[string, number]>
        )
      : {};

  const payload = {
    ...raw,
    schemaVersion: CURRENT_SCHEMA_VERSION,
    careerMode,
    playerCareer: (raw.playerCareer as PlayerCareerState | null | undefined) ?? null,
    worldCup: (raw.worldCup as WorldCupState | null | undefined) ?? null,
    nationsLeague: (raw.nationsLeague as NationsLeagueState | null | undefined) ?? null,
    europeanTournaments:
      (raw.europeanTournaments as Record<EuropeanCupId, EuropeanTournamentState> | null | undefined) ??
      null,
    nationalManager: (raw.nationalManager as NationalManagerState | null | undefined) ?? null,
    youthAcademy: Array.isArray(raw.youthAcademy)
      ? (raw.youthAcademy as YouthAcademyProspect[])
      : [],
    activeSponsor: (raw.activeSponsor as SponsorDeal | null | undefined) ?? null,
    ticketPriceEur:
      typeof raw.ticketPriceEur === 'number' && Number.isFinite(raw.ticketPriceEur)
        ? Math.max(10, Math.min(180, Math.round(raw.ticketPriceEur)))
        : 32,
    savedTacticTemplates: Array.isArray(raw.savedTacticTemplates)
      ? (raw.savedTacticTemplates as SavedTacticTemplate[])
      : [],
    nationalOfferDismissedWeek:
      typeof raw.nationalOfferDismissedWeek === 'number' ? raw.nationalOfferDismissedWeek : 0,
    interviewCooldowns: rawCooldowns,
    unemployedWeeks:
      typeof raw.unemployedWeeks === 'number' && Number.isFinite(raw.unemployedWeeks)
        ? Math.max(0, Math.floor(raw.unemployedWeeks))
        : 0,
    socialFeed: Array.isArray(raw.socialFeed) ? (raw.socialFeed as SocialFeedPost[]) : [],
    resolvedScenarioWeek:
      typeof raw.resolvedScenarioWeek === 'number' ? raw.resolvedScenarioWeek : 0,
  };

  return {
    payload,
    migratedFrom: srcVersion,
    migratedTo: CURRENT_SCHEMA_VERSION,
  };
}

export type BackupValidationResult =
  | { valid: true; parsed: Record<string, unknown> }
  | { valid: false; reason: string };

/**
 * İçe aktarılan JSON yedek dosyasının geçerli bir Zephyr kariyer kaydı olup olmadığını doğrular.
 * Bozuk/eksik dosya reddedilir; mevcut kayıt üzerine yazılmaz.
 */
export function validateImportBackupPayload(rawText: string): BackupValidationResult {
  if (!rawText || !rawText.trim()) {
    return { valid: false, reason: 'Yedek dosyası boş.' };
  }
  let parsed: unknown;
  try {
    parsed = JSON.parse(rawText);
  } catch {
    return { valid: false, reason: 'Geçersiz JSON biçimi.' };
  }
  if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
    return { valid: false, reason: 'Kariyer nesnesi bekleniyordu.' };
  }
  const obj = parsed as Record<string, unknown>;
  // Full bundle backup format ({ career, slots }) or raw career payload
  const careerObj =
    obj.career && typeof obj.career === 'object' && !Array.isArray(obj.career)
      ? (obj.career as Record<string, unknown>)
      : obj;

  if (!Array.isArray(careerObj.clubs) || careerObj.clubs.length === 0) {
    return { valid: false, reason: 'Kayıt dosyasında kulüp verisi bulunamadı.' };
  }
  if (!Array.isArray(careerObj.fixtures)) {
    return { valid: false, reason: 'Kayıt dosyasında fikstür verisi eksik.' };
  }
  return { valid: true, parsed: careerObj };
}
