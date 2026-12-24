import { generateAllLeagueScoutPool } from './database';
import {
  Club,
  LeagueId,
  LoanPlayingTime,
  MarketListing,
  Player,
  PlayerLoanListing,
  PlayerSquadStatus,
  PlayerTransferListing,
} from './types';

function stableHash(str: string): number {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return Math.abs(h);
}

export const SQUAD_STATUS_META: Record<
  PlayerSquadStatus,
  { labelTr: string; labelEn: string; className: string }
> = {
  AVAILABLE: {
    labelTr: 'Müsait',
    labelEn: 'Available',
    className: 'bg-slate-800/80 border-white/10 text-slate-300',
  },
  TRANSFER_LISTED: {
    labelTr: 'Satılık',
    labelEn: 'Listed',
    className: 'bg-rose-500/20 border-rose-400/50 text-rose-200',
  },
  LOAN_LISTED: {
    labelTr: 'Kiralık Listesinde',
    labelEn: 'Loan Listed',
    className: 'bg-cyan-500/20 border-cyan-400/50 text-cyan-200',
  },
  NOT_FOR_SALE: {
    labelTr: 'Satılamaz',
    labelEn: 'Not For Sale',
    className: 'bg-[#b7ff4a]/15 border-[#b7ff4a]/50 text-[#b7ff4a]',
  },
  FROZEN: {
    labelTr: 'Kadro Dışı',
    labelEn: 'Frozen Out',
    className: 'bg-amber-500/20 border-amber-400/50 text-amber-200',
  },
};

export const SQUAD_STATUS_EFFECT_META: Record<
  PlayerSquadStatus,
  {
    moraleDelta: number;
    offerLikelihoodPct: number;
    noteTr: string;
    noteEn: string;
  }
> = {
  AVAILABLE: {
    moraleDelta: 0,
    offerLikelihoodPct: 100,
    noteTr: 'Standart kadro ve piyasa teklif akışı.',
    noteEn: 'Standard squad availability and offer flow.',
  },
  TRANSFER_LISTED: {
    moraleDelta: -4,
    offerLikelihoodPct: 165,
    noteTr: 'Teklif ihtimali artar; oyuncunun morali hafif düşebilir.',
    noteEn: 'Higher incoming bid likelihood; slight morale dip.',
  },
  LOAN_LISTED: {
    moraleDelta: -2,
    offerLikelihoodPct: 140,
    noteTr: 'Kiralık tekliflerine öncelik verilir; gelişim odaklıdır.',
    noteEn: 'Prioritizes loan offers for playing time and growth.',
  },
  NOT_FOR_SALE: {
    moraleDelta: 4,
    offerLikelihoodPct: 15,
    noteTr: 'Moral yükselir; diğer kulüplerin teklif ihtimali büyük ölçüde düşer.',
    noteEn: 'Boosts morale; heavily suppresses incoming transfer bids.',
  },
  FROZEN: {
    moraleDelta: -12,
    offerLikelihoodPct: 120,
    noteTr: 'Moral sert düşer; talipler indirimli fırsat teklifi yoklayabilir.',
    noteEn: 'Severe morale hit; clubs may test with cut-price offers.',
  },
};

export const LOAN_PLAYING_TIME_LABELS: Record<LoanPlayingTime, { tr: string; en: string }> = {
  STARTER: { tr: 'İlk 11', en: 'Regular Starter' },
  ROTATION: { tr: 'Rotasyon', en: 'Rotation' },
  BACKUP: { tr: 'Yedek', en: 'Backup' },
};

export function createTransferListing(
  askingPrice: number,
  negotiable: boolean,
  tradeable: boolean,
  currentWeek: number
): PlayerTransferListing {
  return {
    askingPrice: Math.max(50_000, Math.round(askingPrice)),
    negotiable,
    tradeable,
    listedWeek: currentWeek,
  };
}

export function createLoanListing(
  duration: 'HALF_SEASON' | 'FULL_SEASON',
  wageSharePct: number,
  loanFee: number,
  buyOptionPrice: number | null,
  buyMandatory: boolean,
  minPlayingTime: LoanPlayingTime,
  currentWeek: number
): PlayerLoanListing {
  return {
    duration,
    wageSharePct: Math.max(0, Math.min(100, Math.round(wageSharePct))),
    loanFee: Math.max(0, Math.round(loanFee)),
    buyOptionPrice: buyOptionPrice && buyOptionPrice > 0 ? Math.round(buyOptionPrice) : null,
    buyMandatory: Boolean(buyOptionPrice && buyOptionPrice > 0 && buyMandatory),
    minPlayingTime,
    listedWeek: currentWeek,
  };
}

export function applyPlayerMarketAction(
  player: Player,
  status: PlayerSquadStatus,
  transferListing?: PlayerTransferListing | null,
  loanListing?: PlayerLoanListing | null,
  currentWeek = 1
): Player {
  const prevStatus = player.squadStatus ?? 'AVAILABLE';
  const moraleDelta = prevStatus !== status ? SQUAD_STATUS_EFFECT_META[status].moraleDelta : 0;
  const nextMorale =
    typeof player.morale === 'number'
      ? Math.max(15, Math.min(100, player.morale + moraleDelta))
      : player.morale;

  if (status === 'TRANSFER_LISTED') {
    return {
      ...player,
      morale: nextMorale,
      squadStatus: status,
      transferListing: transferListing ?? {
        askingPrice: Math.max(100_000, Math.round(player.marketValue * 1.05)),
        negotiable: true,
        tradeable: false,
        listedWeek: currentWeek,
      },
      loanListing: null,
    };
  }
  if (status === 'LOAN_LISTED') {
    return {
      ...player,
      morale: nextMorale,
      squadStatus: status,
      loanListing: loanListing ?? {
        duration: 'FULL_SEASON',
        wageSharePct: 70,
        loanFee: Math.max(50_000, Math.round(player.marketValue * 0.08)),
        buyOptionPrice: null,
        buyMandatory: false,
        minPlayingTime: 'ROTATION',
        listedWeek: currentWeek,
      },
      transferListing: null,
    };
  }
  return {
    ...player,
    morale: nextMorale,
    squadStatus: status,
    transferListing: null,
    loanListing: null,
  };
}

/**
 * Expands the active transfer market across ALL 18 playable leagues so tabs
 * ("Satılık Listesindekiler", "Kiralık Listesindekiler", "Sözleşmesi Bitecekler")
 * scan the entire football world instead of only ~44 curated listings.
 */
export function buildGlobalTransferMarket(
  basePool: MarketListing[],
  activeClubs: Club[],
  activeLeagueId: LeagueId,
  myClubId: string
): MarketListing[] {
  const seenIds = new Set<string>();
  const merged: MarketListing[] = [];

  for (const item of basePool) {
    if (seenIds.has(item.player.id)) continue;
    seenIds.add(item.player.id);
    const h = stableHash(item.player.id);
    const explicitListed =
      item.listingType === 'TRANSFER' &&
      (item.transferListed ??
        (item.player.squadStatus === 'TRANSFER_LISTED' ||
          item.player.squadStatus === 'FROZEN' ||
          (item.player.ovr < 80 && item.player.squadStatus !== 'NOT_FOR_SALE' && h % 5 === 0)));
    merged.push({
      ...item,
      interestCount: item.interestCount ?? (explicitListed ? 1 + (h % 3) : h % 2),
      contractExpiring:
        item.contractExpiring ?? (item.listingType === 'FREE_AGENT' || item.player.contractYears <= 1),
      transferListed: explicitListed,
    });
  }

  const allEntries = generateAllLeagueScoutPool(activeClubs, activeLeagueId);
  for (const entry of allEntries) {
    if (entry.clubId === myClubId) continue;
    if (seenIds.has(entry.player.id)) continue;
    seenIds.add(entry.player.id);

    const h = stableHash(entry.player.id);
    const p = entry.player;
    const isHighProfileYoungStar =
      p.ovr >= 74 || p.potential >= 84 || p.marketValue >= 15_000_000;
    const isYoungLoanCandidate =
      !isHighProfileYoungStar &&
      p.age <= 22 &&
      p.ovr >= 62 &&
      p.potential - p.ovr >= 5 &&
      h % 5 === 0;
    const isNotForSale = p.squadStatus === 'NOT_FOR_SALE';
    const isFrozen = p.squadStatus === 'FROZEN';
    const isExplicitlyListed = p.squadStatus === 'TRANSFER_LISTED' || isFrozen;
    const isClubStar = p.ovr >= 80;
    const isListedForSale =
      !isNotForSale &&
      (isExplicitlyListed ||
        (!isClubStar &&
          ((p.contractYears <= 1 && p.age >= 24 && h % 5 === 0) || h % 13 === 0)));
    const contractExpiring = p.contractYears <= 1;

    const listingType: MarketListing['listingType'] =
      p.squadStatus === 'LOAN_LISTED' || (!isNotForSale && isYoungLoanCandidate)
        ? 'LOAN'
        : 'TRANSFER';

    const effectiveListed = listingType === 'TRANSFER' && isListedForSale;

    merged.push({
      player: p,
      clubId: entry.clubId,
      clubName: entry.clubName,
      leagueId: entry.leagueId,
      listingType,
      loanFee:
        listingType === 'LOAN'
          ? Math.max(40_000, Math.round(p.marketValue * 0.08))
          : undefined,
      wageSharePct:
        listingType === 'LOAN' ? 50 + (h % 4) * 15 : undefined,
      buyOptionPrice:
        listingType === 'LOAN' && h % 2 === 0
          ? Math.max(150_000, Math.round(p.marketValue * 1.15))
          : null,
      interestCount: isNotForSale
        ? 0
        : isFrozen
        ? 2 + (h % 4)
        : effectiveListed
        ? 1 + (h % 3)
        : 0,
      contractExpiring,
      transferListed: effectiveListed,
    });
  }

  return merged;
}

export function sanitizeTransferTextInput(raw: string, maxLen = 40): string {
  return raw.replace(/[<>"'`]/g, '').slice(0, maxLen);
}
