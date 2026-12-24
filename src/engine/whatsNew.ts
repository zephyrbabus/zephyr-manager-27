import { compareVersions } from './releaseInfo';

export interface LocalizedText {
  tr: string;
  en: string;
}
export interface ChangelogEntry {
  version: string;
  date?: string;
  title: LocalizedText;
  items: LocalizedText[];
}

/**
 * Son görülen sürümden sonraki yenilikler (en yeni önce).
 * Hiç görülmediyse (ilk kurulum/özellik yeni) yalnız en yeni kayıt gösterilir: eski geçmişle boğmaz.
 */
export function unseenEntries(lastSeen: string | null, entries: ChangelogEntry[], maxFresh = 1, maxShown = 4): ChangelogEntry[] {
  const sorted = [...entries].sort((a, b) => compareVersions(b.version, a.version));
  if (!lastSeen) return sorted.slice(0, maxFresh);
  return sorted.filter((e) => compareVersions(e.version, lastSeen) > 0).slice(0, maxShown);
}
