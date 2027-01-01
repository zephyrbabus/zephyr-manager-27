import React, { useEffect, useMemo, useState } from 'react';
import { AlertCircle, Binoculars, Handshake, Search, SlidersHorizontal, Star, Tag, X } from 'lucide-react';
import { soundEngine } from '../../engine/audio';
import {
  getBudgetReallocationBounds,
  reallocateClubBudget,
} from '../../engine/boardAndFinanceRules';
import { formatCount, formatNationalityLabel, formatRoleLabel } from '../../engine/displayFormat';
import {
  computeAgentFeeAmount,
  evaluateTransferOffer,
  filterTransferMarket,
  formatMoney,
  getClubDisplayName,
  getPlayerDisplayName,
  TransferFilterCriteria,
} from '../../engine/hardcoreRules';
import { computeWeeklyClubFinances, getPlayerNegotiationPersonality } from '../../engine/soulAndBalanceEngine';
import {
  buildGlobalTransferMarket,
  createLoanListing,
  createTransferListing,
  LOAN_PLAYING_TIME_LABELS,
  sanitizeTransferTextInput,
  SQUAD_STATUS_META,
} from '../../engine/transferMarketSystem';
import {
  Club,
  FinanceRecord,
  Language,
  LeagueId,
  LicenseMode,
  LoanPlayingTime,
  ManagerPersonality,
  MarketListing,
  Player,
  PlayerLoanListing,
  PlayerRole,
  PlayerSquadStatus,
  PlayerTransferListing,
  TransferNegotiation,
} from '../../engine/types';
import { PlayerAvatarSvg } from '../BrandArt';

interface TransfersScreenProps {
  myClub: Club;
  clubs: Club[];
  leagueId: LeagueId;
  marketPool: MarketListing[];
  shortlistIds: string[];
  managerPersonality: ManagerPersonality;
  licenseMode: LicenseMode;
  language: Language;
  currentWeek?: number;
  onToggleShortlist: (playerId: string) => void;
  onScoutPlayer: (player: Player, clubName: string, leagueId: LeagueId) => void;
  onCompleteSigning: (listing: MarketListing, fee: number, weeklyWage: number) => void;
  onSellSquadPlayer: (playerId: string, mode: 'SELL' | 'LOAN_OUT', fee: number) => void;
  onUpdatePlayerMarketStatus?: (
    playerId: string,
    status: PlayerSquadStatus,
    transferListing?: PlayerTransferListing | null,
    loanListing?: PlayerLoanListing | null
  ) => void;
  initialTransferQuery?: { query: string; key: number } | null;
}

const ROLES: Array<'ALL' | PlayerRole> = ['ALL', 'GK', 'LB', 'CB', 'RB', 'CDM', 'CM', 'CAM', 'LW', 'RW', 'ST'];

export const TransfersScreen: React.FC<TransfersScreenProps> = ({
  myClub,
  clubs,
  leagueId,
  marketPool,
  shortlistIds,
  managerPersonality,
  licenseMode,
  language,
  currentWeek = 1,
  onToggleShortlist,
  onScoutPlayer,
  onCompleteSigning,
  onSellSquadPlayer,
  onUpdatePlayerMarketStatus,
  initialTransferQuery,
}) => {
  const tr = language === 'tr';
  const [activeTab, setActiveTab] = useState<
    'ALL' | 'TRANSFER' | 'FREE_AGENT' | 'LOAN' | 'EXPIRING' | 'MY_SQUAD'
  >('ALL');
  const [query, setQuery] = useState('');
  const [role, setRole] = useState<'ALL' | PlayerRole>('ALL');
  const [minOvr, setMinOvr] = useState(0);
  const [maxAge, setMaxAge] = useState(0);
  const [minPotential, setMinPotential] = useState(0);
  const [maxPrice, setMaxPrice] = useState(0);
  const [sortBy, setSortBy] = useState<TransferFilterCriteria['sortBy']>('OVR_DESC');
  const [visibleLimit, setVisibleLimit] = useState(40);

  useEffect(() => {
    if (!initialTransferQuery?.query) return;
    setActiveTab('ALL');
    setQuery(sanitizeTransferTextInput(initialTransferQuery.query));
    setRole('ALL');
    setMinOvr(0);
    setMaxAge(0);
    setMinPotential(0);
    setMaxPrice(0);
    setVisibleLimit(40);
  }, [initialTransferQuery]);

  const [negotiation, setNegotiation] = useState<TransferNegotiation | null>(null);
  const [activeListing, setActiveListing] = useState<MarketListing | null>(null);
  const [offerInput, setOfferInput] = useState(0);
  const [wageInput, setWageInput] = useState(0);
  const [signingBonusInput, setSigningBonusInput] = useState(0);
  const [agentFeePctInput, setAgentFeePctInput] = useState(5);
  const [sellOnPctInput, setSellOnPctInput] = useState(0);
  const [goalBonusInput, setGoalBonusInput] = useState(0);
  const [appsBonusInput, setAppsBonusInput] = useState(0);
  const [titleBonusInput, setTitleBonusInput] = useState(0);

  // Per-player Transfer / Loan Listing Config Modal
  const [listingModal, setListingModal] = useState<{
    player: Player;
    mode: 'TRANSFER' | 'LOAN';
  } | null>(null);
  const [askPriceInput, setAskPriceInput] = useState(0);
  const [negotiableInput, setNegotiableInput] = useState(true);
  const [tradeableInput, setTradeableInput] = useState(false);
  const [loanDurationInput, setLoanDurationInput] = useState<'HALF_SEASON' | 'FULL_SEASON'>('FULL_SEASON');
  const [loanWageShareInput, setLoanWageShareInput] = useState(70);
  const [loanFeeInput, setLoanFeeInput] = useState(0);
  const [buyOptionInput, setBuyOptionInput] = useState(0);
  const [buyMandatoryInput, setBuyMandatoryInput] = useState(false);
  const [minPlayingTimeInput, setMinPlayingTimeInput] = useState<LoanPlayingTime>('ROTATION');

  const currentWeeklyWages = myClub.players.reduce((s, p) => s + p.weeklyWage, 0);

  const expandedPool = useMemo(
    () => buildGlobalTransferMarket(marketPool, clubs, leagueId, myClub.id),
    [marketPool, clubs, leagueId, myClub.id]
  );

  const filteredMarket = useMemo(() => {
    if (activeTab === 'MY_SQUAD') return [];
    const baseType = activeTab === 'EXPIRING' ? 'ALL' : activeTab;
    const list = filterTransferMarket(
      activeTab === 'EXPIRING'
        ? expandedPool.filter((m) => m.contractExpiring || m.player.contractYears <= 1)
        : activeTab === 'TRANSFER'
        ? expandedPool.filter((m) => m.listingType === 'TRANSFER' && Boolean(m.transferListed))
        : expandedPool,
      {
        listingType: baseType,
        query,
        role,
        minOvr,
        maxAge,
        maxPrice,
        minPotential,
        sortBy,
      },
      clubs,
      licenseMode
    );
    return list;
  }, [expandedPool, activeTab, query, role, minOvr, maxAge, maxPrice, minPotential, sortBy, clubs, licenseMode]);

  const displayedMarket = useMemo(() => filteredMarket.slice(0, visibleLimit), [filteredMarket, visibleLimit]);

  const startNegotiation = (listing: MarketListing) => {
    const target = listing.player;
    const isFree = listing.listingType === 'FREE_AGENT';
    const isLoan = listing.listingType === 'LOAN';
    const baseFee = isFree ? 0 : isLoan ? listing.loanFee ?? 250_000 : target.marketValue;
    const initialAsk = isFree ? 0 : Math.round(baseFee * 1.36);
    const defaultBonus = isFree ? Math.round(Math.max(45_000, target.weeklyWage * 3.5)) : 0;
    const defaultAgentPct = isFree ? 10 : 5;

    setActiveListing(listing);
    setNegotiation({
      targetPlayer: target,
      sellingClubId: listing.clubId,
      listingType: listing.listingType,
      round: 1,
      maxRounds: 4,
      askingPrice: initialAsk,
      currentOffer: baseFee,
      offeredWage: Math.round(target.weeklyWage * (isLoan ? 0.8 : 1.15)),
      signingBonus: defaultBonus,
      agentFeePct: defaultAgentPct,
      agentFeeAmount: computeAgentFeeAmount(baseFee, Math.round(target.weeklyWage * (isLoan ? 0.8 : 1.15)), defaultBonus, defaultAgentPct),
      status: 'OPEN',
      clubMessage: isFree
        ? tr
          ? `Serbest oyuncu masası! Menajeri kulüp prestijini, haftalık maaşı, imza parasını ve % temsilci payını değerlendirecek.`
          : `Free agent talks! Agent evaluates club prestige, weekly wage, signing bonus, and % agent fee.`
        : isLoan
        ? tr
          ? `Kiralık görüşmesi: Kulüp sezonluk ${formatMoney(initialAsk)} kiralama ücreti ve menajer payı talep ediyor.`
          : `Loan talks: Club requests ${formatMoney(initialAsk)} loan fee.`
        : tr
        ? `Satıcı kulüp tok satıcı: ${formatMoney(initialAsk)} bonservis talep ediyor. İlk teklifte asla kabul etmeyecekler!`
        : `Stubborn club demands ${formatMoney(initialAsk)}. They never accept on round 1.`,
    });
    setOfferInput(baseFee);
    setWageInput(Math.round(target.weeklyWage * (isLoan ? 0.8 : 1.15)));
    setSigningBonusInput(defaultBonus);
    setAgentFeePctInput(defaultAgentPct);
    setSellOnPctInput(0);
    setGoalBonusInput(0);
    setAppsBonusInput(0);
    setTitleBonusInput(0);
  };

  const openListingModal = (player: Player, mode: 'TRANSFER' | 'LOAN') => {
    setListingModal({ player, mode });
    setAskPriceInput(player.transferListing?.askingPrice ?? Math.max(100_000, Math.round(player.marketValue * 1.05)));
    setNegotiableInput(player.transferListing?.negotiable ?? true);
    setTradeableInput(player.transferListing?.tradeable ?? false);
    setLoanDurationInput(player.loanListing?.duration ?? 'FULL_SEASON');
    setLoanWageShareInput(player.loanListing?.wageSharePct ?? 70);
    setLoanFeeInput(player.loanListing?.loanFee ?? Math.max(50_000, Math.round(player.marketValue * 0.08)));
    setBuyOptionInput(player.loanListing?.buyOptionPrice ?? 0);
    setBuyMandatoryInput(player.loanListing?.buyMandatory ?? false);
    setMinPlayingTimeInput(player.loanListing?.minPlayingTime ?? 'ROTATION');
  };

  const submitOffer = () => {
    if (!negotiation) return;
    const next = evaluateTransferOffer(
      {
        ...negotiation,
        sellOnPct: sellOnPctInput,
        goalBonus: goalBonusInput,
        appearanceBonus: appsBonusInput,
        titleBonus: titleBonusInput,
      },
      offerInput,
      wageInput,
      myClub.transferBudget,
      myClub.wageBudgetWeekly,
      currentWeeklyWages,
      managerPersonality,
      {
        targetClub: myClub,
        targetLeagueId: leagueId,
        signingBonus: signingBonusInput,
        agentFeePct: agentFeePctInput,
      }
    );
    setNegotiation(next);
    if (next.status === 'ACCEPTED') {
      soundEngine.playSuccess();
    } else if (next.status === 'REJECTED_WALKED' || next.status === 'COUNTERED') {
      soundEngine.playReject();
    }
  };

  const counts = useMemo(
    () => ({
      ALL: expandedPool.length,
      TRANSFER: expandedPool.filter((m) => m.listingType === 'TRANSFER' && Boolean(m.transferListed)).length,
      FREE_AGENT: expandedPool.filter((m) => m.listingType === 'FREE_AGENT').length,
      LOAN: expandedPool.filter((m) => m.listingType === 'LOAN').length,
      EXPIRING: expandedPool.filter((m) => m.contractExpiring || m.player.contractYears <= 1).length,
    }),
    [expandedPool]
  );

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-display font-bold text-2xl text-white">
            {tr ? 'Gelişmiş Transfer Merkezi (18 Lig)' : 'Global Transfer Center (18 Leagues)'}
          </h2>
          <p className="text-xs text-slate-400 mt-0.5">
            {tr
              ? `${expandedPool.length.toLocaleString('tr-TR')} küresel oyuncu havuzu · Bonservisli, Serbest (€0), Kiralık ve Sözleşmesi Bitecekler.`
              : `${expandedPool.length.toLocaleString('en-US')} global scouting targets across all 18 leagues.`}
          </p>
        </div>
        <div className="flex items-center gap-6 text-right text-xs">
          <div>
            <div className="text-slate-400">{tr ? 'Kalan Maaş Boşluğu' : 'Wage Room'}</div>
            <div className="font-mono-num font-bold text-sm text-[#00e5ff]">
              {formatMoney(Math.max(0, myClub.wageBudgetWeekly - currentWeeklyWages))}/hf
            </div>
          </div>
          <div title={tr ? 'Kalan Bütçe (Yönetim Sınırı)' : 'Remaining Budget (Board Limit)'}>
            <div className="text-slate-400">
              {tr ? (
                <>
                  Kalan Bütçe<span className="hidden sm:inline"> (Yönetim Sınırı)</span>
                </>
              ) : (
                'Remaining Budget'
              )}
            </div>
            <div className="font-mono-num font-bold text-lg text-[#b7ff4a]">
              {formatMoney(myClub.transferBudget)}
            </div>
          </div>
        </div>
      </div>

      {/* Category Tabs */}
      <div className="flex flex-wrap gap-1.5">
        {(
          [
            ['ALL', tr ? `Tümü (${counts.ALL.toLocaleString('tr-TR')})` : `All (${counts.ALL.toLocaleString('en-US')})`],
            ['TRANSFER', tr ? `Satılık Listesi (${counts.TRANSFER.toLocaleString('tr-TR')})` : `Transfer Listed (${counts.TRANSFER.toLocaleString('en-US')})`],
            ['LOAN', tr ? `Kiralık Listesi (${counts.LOAN.toLocaleString('tr-TR')})` : `Loan Listed (${counts.LOAN.toLocaleString('en-US')})`],
            ['EXPIRING', tr ? `Sözleşmesi Bitecekler (${counts.EXPIRING.toLocaleString('tr-TR')})` : `Expiring (${counts.EXPIRING.toLocaleString('en-US')})`],
            ['FREE_AGENT', tr ? `Serbest €0 (${counts.FREE_AGENT.toLocaleString('tr-TR')})` : `Free Agents (${counts.FREE_AGENT.toLocaleString('en-US')})`],
            ['MY_SQUAD', tr ? `Kadromdan Sat / Kirala (${myClub.players.length.toLocaleString('tr-TR')})` : `Sell / Loan Out (${myClub.players.length.toLocaleString('en-US')})`],
          ] as const
        ).map(([id, label]) => (
          <button
            key={id}
            type="button"
            data-testid={`transfer-tab-${id}`}
            onClick={() => {
              setActiveTab(id);
              setVisibleLimit(40);
            }}
            className={`px-2.5 py-1.5 rounded-lg text-[11px] xl:text-xs font-display font-bold whitespace-nowrap cursor-pointer transition-colors ${
              activeTab === id
                ? 'bg-[#b7ff4a] text-[#080d11]'
                : 'bg-[#111b21] text-slate-300 border border-white/10 hover:text-white'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {/* Advanced Multi-Criteria Search Panel */}
      {activeTab !== 'MY_SQUAD' && (
        <div className="rounded-xl bg-[#111b21] border border-white/10 p-4 space-y-3">
          <div className="flex items-center gap-2 text-xs font-semibold text-[#00e5ff]">
            <SlidersHorizontal className="w-3.5 h-3.5" />
            <span>{tr ? 'Gelişmiş Oyuncu Arama & Gözlemci Filtreleri' : 'Advanced Scouting Search'}</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-3 text-xs">
            <div className="sm:col-span-2 lg:col-span-3 relative min-w-0">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={query}
                onChange={(e) => {
                  setQuery(sanitizeTransferTextInput(e.target.value));
                  setVisibleLimit(40);
                }}
                placeholder={tr ? 'Oyuncu, kulüp, ülke ara...' : 'Search player, club, or nation...'}
                className="w-full min-w-0 pl-9 pr-3 py-2 rounded-lg bg-[#080d11] border border-white/15 text-white focus:outline-none focus:border-[#b7ff4a]"
              />
            </div>

            <select
              aria-label="Mevki Filtresi"
              value={role}
              onChange={(e) => setRole(e.target.value as 'ALL' | PlayerRole)}
              className="lg:col-span-2 min-w-0 rounded-lg bg-[#080d11] border border-white/15 px-3 py-2 text-white"
            >
              {ROLES.map((r) => (
                <option key={r} value={r}>
                  {r === 'ALL' ? (tr ? 'Mevki: Tümü' : 'Role: All') : formatRoleLabel(r, tr)}
                </option>
              ))}
            </select>

            <select
              aria-label={tr ? 'Min GÜÇ' : 'Min OVR'}
              value={minOvr}
              onChange={(e) => setMinOvr(Number(e.target.value))}
              className="lg:col-span-2 min-w-0 rounded-lg bg-[#080d11] border border-white/15 px-3 py-2 text-white"
            >
              <option value={0}>{tr ? 'Min GÜÇ: Tümü' : 'Min OVR: Any'}</option>
              <option value={72}>{tr ? 'GÜÇ 72+' : 'OVR 72+'}</option>
              <option value={76}>{tr ? 'GÜÇ 76+' : 'OVR 76+'}</option>
              <option value={80}>{tr ? 'GÜÇ 80+' : 'OVR 80+'}</option>
              <option value={84}>{tr ? 'GÜÇ 84+' : 'OVR 84+'}</option>
            </select>

            <select
              aria-label="Max Yaş"
              value={maxAge}
              onChange={(e) => setMaxAge(Number(e.target.value))}
              className="lg:col-span-2 min-w-0 rounded-lg bg-[#080d11] border border-white/15 px-3 py-2 text-white"
            >
              <option value={0}>{tr ? 'Max Yaş: Tümü' : 'Max Age: Any'}</option>
              <option value={21}>{tr ? '21 Yaş Altı (Wonderkid)' : 'U21 Wonderkids'}</option>
              <option value={24}>{tr ? '24 Yaş ve Altı' : '24 and under'}</option>
              <option value={28}>{tr ? '28 Yaş ve Altı' : '28 and under'}</option>
            </select>

            <select
              aria-label="Sıralama"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as TransferFilterCriteria['sortBy'])}
              className="sm:col-span-2 lg:col-span-3 min-w-0 rounded-lg bg-[#080d11] border border-white/15 px-3 py-2 text-white"
            >
              <option value="OVR_DESC">{tr ? 'Sırala: En Yüksek GÜÇ' : 'Sort: OVR High-Low'}</option>
              <option value="POT_DESC">{tr ? 'Sırala: En Yüksek Potansiyel' : 'Sort: Potential'}</option>
              <option value="VAL_ASC">{tr ? 'Sırala: En Ucuz Bedel' : 'Sort: Cheapest'}</option>
              <option value="AGE_ASC">{tr ? 'Sırala: En Genç' : 'Sort: Youngest'}</option>
            </select>
          </div>

          <div className="flex flex-wrap sm:flex-nowrap items-center justify-between gap-3 pt-1 text-[11px] text-slate-400">
            <div className="flex flex-wrap sm:flex-nowrap items-center gap-3 sm:gap-4 min-w-0">
              <label className="flex items-center gap-2 whitespace-nowrap shrink-0">
                <span className="whitespace-nowrap">{tr ? 'Min Potansiyel:' : 'Min POT:'}</span>
                <select
                  value={minPotential}
                  onChange={(e) => setMinPotential(Number(e.target.value))}
                  className="rounded bg-[#080d11] border border-white/10 px-2 py-1 text-white"
                >
                  <option value={0}>-</option>
                  <option value={78}>78+</option>
                  <option value={83}>83+</option>
                  <option value={87}>87+</option>
                </select>
              </label>
              <label className="flex items-center gap-2 whitespace-nowrap shrink-0">
                <span className="whitespace-nowrap">{tr ? 'Max Bedel:' : 'Max Fee:'}</span>
                <select
                  value={maxPrice}
                  onChange={(e) => setMaxPrice(Number(e.target.value))}
                  className="rounded bg-[#080d11] border border-white/10 px-2 py-1 text-white"
                >
                  <option value={0}>{tr ? 'Limitsiz' : 'No Limit'}</option>
                  <option value={2_000_000}>€2M</option>
                  <option value={5_000_000}>€5M</option>
                  <option value={15_000_000}>€15M</option>
                  <option value={35_000_000}>€35M</option>
                </select>
              </label>
            </div>
            <span className="font-mono-num text-[#b7ff4a] whitespace-nowrap shrink-0">
              {formatCount(filteredMarket.length, tr)} {tr ? 'oyuncu listelendi' : 'players matched'}
            </span>
          </div>
        </div>
      )}

      {/* Market Table OR My Squad Sell/Loan-Out */}
      {activeTab !== 'MY_SQUAD' ? (
        <div className="rounded-xl bg-[#111b21] border border-white/10 overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-white/10 text-xs text-slate-400">
                <th className="py-3 px-4">{tr ? 'Oyuncu' : 'Player'}</th>
                <th className="py-3 px-3">{tr ? 'Mevki' : 'Pos'}</th>
                <th className="py-3 px-3">{tr ? 'Kulüp' : 'Club'}</th>
                <th className="py-3 px-3 text-right font-mono-num">{tr ? 'Yaş' : 'Age'}</th>
                <th
                  className="py-3 px-3 text-right font-mono-num"
                  title={tr ? 'Güncel Güç / Potansiyel (Gelişim Tavanı)' : 'Current Rating / Potential Ceiling'}
                  aria-label={tr ? 'Güç ve Potansiyel' : 'Rating and Potential'}
                >
                  {tr ? 'GÜÇ / POT' : 'OVR / POT'}
                </th>
                <th className="py-3 px-3 text-right font-mono-num">{tr ? 'Bedel / Maaş' : 'Fee / Wage'}</th>
                <th className="py-3 px-4 text-right">{tr ? 'İşlem' : 'Action'}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {displayedMarket.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-8 text-center text-xs text-slate-400">
                    {tr ? 'Arama kriterlerinize uygun oyuncu bulunamadı.' : 'No players match your search filters.'}
                  </td>
                </tr>
              ) : (
                displayedMarket.map((listing) => {
                  const { player, clubId, listingType, loanFee } = listing;
                  const seller = clubId ? clubs.find((c) => c.id === clubId) : null;
                  const alreadyMine = myClub.players.some((p) => p.id === player.id);

                  return (
                    <tr key={player.id} className="hover:bg-white/[0.03]">
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-3">
                          <PlayerAvatarSvg
                            appearance={player.appearance}
                            shirtColor={seller?.primaryColor ?? '#1e293b'}
                            accentColor={seller?.accentColor ?? '#00e5ff'}
                            size={38}
                          />
                          <div>
                            <div className="font-medium text-white flex flex-wrap items-center gap-1.5">
                              <span>{getPlayerDisplayName(player, licenseMode)}</span>
                              {listingType === 'LOAN' && (
                                <span className="px-1.5 py-0.5 rounded bg-cyan-500/20 border border-cyan-400/40 text-[9px] font-bold text-cyan-200">
                                  {tr ? 'Kiralık Listesinde' : 'Loan Listed'}
                                </span>
                              )}
                              {listingType === 'TRANSFER' && Boolean(listing.transferListed) && (
                                <span className="px-1.5 py-0.5 rounded bg-rose-500/20 border border-rose-400/40 text-[9px] font-bold text-rose-200">
                                  {tr ? 'Satılık' : 'Listed'}
                                </span>
                              )}
                              {(listing.interestCount ?? 0) >= 2 && (
                                <span className="px-1.5 py-0.5 rounded bg-amber-500/20 border border-amber-400/40 text-[9px] font-bold text-amber-200">
                                  {tr ? `İlgi Var (${listing.interestCount})` : `Wanted (${listing.interestCount})`}
                                </span>
                              )}
                            </div>
                            <div className="text-[11px] text-slate-400">
                              {formatNationalityLabel(player.nationality, player.realName, tr)}
                              {listing.contractExpiring ? (tr ? ' · Sözleşme Bitişi' : ' · Expiring') : ''}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="py-3 px-3 font-mono-num font-bold text-[#00e5ff]">
                        {formatRoleLabel(player.naturalRole, tr)}
                      </td>
                      <td className="py-3 px-3 text-xs">
                        {listingType === 'FREE_AGENT' ? (
                          <span className="text-[#b7ff4a] font-semibold">
                            {tr ? 'Serbest Oyuncu' : 'Free Agent'}
                          </span>
                        ) : listingType === 'LOAN' ? (
                          <div>
                            <span className="text-[#00e5ff] font-semibold">{tr ? 'Kiralık' : 'Loan'}</span>
                            <div className="text-slate-400">
                              {seller ? getClubDisplayName(seller, licenseMode) : listing.clubName ?? '-'}
                            </div>
                          </div>
                        ) : (
                          <span className="text-slate-300">
                            {seller ? getClubDisplayName(seller, licenseMode) : listing.clubName ?? '-'}
                          </span>
                        )}
                      </td>
                      <td className="py-3 px-3 text-right font-mono-num text-slate-300">{player.age}</td>
                      <td className="py-3 px-3 text-right font-mono-num">
                        <span className="font-bold text-[#b7ff4a]">{player.ovr}</span>
                        <span className="text-slate-500"> / {player.potential}</span>
                      </td>
                      <td className="py-3 px-3 text-right font-mono-num">
                        <div className="text-white font-semibold">
                          {listingType === 'FREE_AGENT'
                            ? '€0'
                            : listingType === 'LOAN'
                            ? formatMoney(loanFee ?? 250_000)
                            : formatMoney(player.marketValue)}
                        </div>
                        <div className="text-[11px] text-slate-400">{formatMoney(player.weeklyWage)}/hf</div>
                      </td>
                      <td className="py-3 px-4 text-right">
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => {
                              soundEngine.playClick();
                              onToggleShortlist(player.id);
                            }}
                            title={tr ? 'Takip Listesi' : 'Shortlist'}
                            aria-label={`${getPlayerDisplayName(player, licenseMode)} Takip Listesi`}
                            className={`p-1.5 rounded-lg border cursor-pointer ${
                              shortlistIds.includes(player.id)
                                ? 'bg-amber-400/20 border-amber-400 text-amber-300'
                                : 'bg-[#080d11] border-white/10 text-slate-400 hover:text-amber-300'
                            }`}
                          >
                            <Star className={`w-3.5 h-3.5 ${shortlistIds.includes(player.id) ? 'fill-current' : ''}`} />
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              soundEngine.playClick();
                              onScoutPlayer(
                                player,
                                seller ? getClubDisplayName(seller, licenseMode) : tr ? 'Serbest Oyuncu' : 'Free Agent',
                                leagueId
                              );
                            }}
                            title={tr ? 'Gözlemci Raporu' : 'Scout Report'}
                            aria-label={`${getPlayerDisplayName(player, licenseMode)} Gözlemci Raporu`}
                            className="p-1.5 rounded-lg bg-[#080d11] border border-white/10 text-[#00e5ff] hover:border-[#00e5ff] cursor-pointer"
                          >
                            <Binoculars className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            disabled={alreadyMine}
                            onClick={() => startNegotiation(listing)}
                            className="px-3 py-1.5 rounded-lg bg-[#17242c] hover:bg-[#b7ff4a] hover:text-[#080d11] disabled:opacity-40 text-xs font-semibold text-white transition-colors cursor-pointer whitespace-nowrap"
                          >
                            {alreadyMine
                              ? tr
                                ? 'Kadronuzda'
                                : 'Signed'
                              : listingType === 'FREE_AGENT'
                              ? tr
                                ? 'İmza Öner'
                                : 'Offer Contract'
                              : listingType === 'LOAN'
                              ? tr
                                ? 'Kirala'
                                : 'Loan Bid'
                              : tr
                              ? 'Teklif Yap'
                              : 'Negotiate'}
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
          {filteredMarket.length > visibleLimit && (
            <div className="p-3 border-t border-white/10 flex items-center justify-center gap-3 text-xs">
              <span className="text-slate-400">
                {displayedMarket.length.toLocaleString(tr ? 'tr-TR' : 'en-US')} / {filteredMarket.length.toLocaleString(tr ? 'tr-TR' : 'en-US')}
              </span>
              <button
                type="button"
                onClick={() => setVisibleLimit((v) => v + 40)}
                className="px-4 py-1.5 rounded-lg bg-[#080d11] border border-[#00e5ff]/40 text-[#00e5ff] hover:bg-[#00e5ff] hover:text-[#080d11] font-bold cursor-pointer"
              >
                {tr ? 'Daha Fazla Oyuncu Göster (+40)' : 'Load More (+40)'}
              </button>
            </div>
          )}
        </div>
      ) : (
        <div className="rounded-xl bg-[#111b21] border border-white/10 overflow-x-auto">
          <div className="px-4 py-3 border-b border-white/10 text-xs text-slate-400 flex items-center gap-2">
            <Tag className="w-3.5 h-3.5 text-[#b7ff4a]" />
            <span>
              {tr
                ? 'Kadro derinliğini korumak için en az 14 oyuncunun kulüpte kalması gerekir.'
                : 'You must retain at least 14 players in your squad.'}
            </span>
          </div>
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-white/10 text-xs text-slate-400">
                <th className="py-3 px-4">{tr ? 'Oyuncu' : 'Player'}</th>
                <th className="py-3 px-3">{tr ? 'Mevki' : 'Pos'}</th>
                <th className="py-3 px-3 text-right font-mono-num">{tr ? 'GÜÇ' : 'OVR'}</th>
                <th className="py-3 px-3 text-right font-mono-num">{tr ? 'Satış Değeri' : 'Sale Value'}</th>
                <th className="py-3 px-4 text-right">{tr ? 'İşlem' : 'Action'}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {myClub.players.map((p) => {
                const canRelease = myClub.players.length > 14;
                const salePrice = Math.round(p.marketValue * 0.85);
                const loanOutFee = Math.max(80_000, Math.round(p.marketValue * 0.1));
                return (
                  <tr key={p.id} className="hover:bg-white/[0.03]">
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-3">
                        <PlayerAvatarSvg
                          appearance={p.appearance}
                          shirtColor={myClub.primaryColor}
                          accentColor={myClub.accentColor}
                          size={36}
                        />
                        <div>
                          <div className="font-medium text-white flex flex-wrap items-center gap-1.5">
                            <span>{getPlayerDisplayName(p, licenseMode)}</span>
                            {p.squadStatus && p.squadStatus !== 'AVAILABLE' && (
                              <span
                                className={`px-1.5 py-0.5 rounded border text-[9px] font-bold ${SQUAD_STATUS_META[p.squadStatus].className}`}
                              >
                                {tr ? SQUAD_STATUS_META[p.squadStatus].labelTr : SQUAD_STATUS_META[p.squadStatus].labelEn}
                              </span>
                            )}
                          </div>
                          <div className="text-[11px] text-slate-400">
                            {p.age} {tr ? 'Yaş' : 'yrs'} · {formatMoney(p.weeklyWage)}/hf
                            {p.transferListing ? ` · Talep: ${formatMoney(p.transferListing.askingPrice)}` : ''}
                            {p.loanListing ? ` · Maaş Payı: %${p.loanListing.wageSharePct}` : ''}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="py-3 px-3 font-mono-num font-bold text-[#00e5ff]">
                      {formatRoleLabel(p.naturalRole, tr)}
                    </td>
                    <td className="py-3 px-3 text-right font-mono-num font-bold text-[#b7ff4a]">{p.ovr}</td>
                    <td className="py-3 px-3 text-right font-mono-num text-white">{formatMoney(salePrice)}</td>
                    <td className="py-3 px-4 text-right space-x-1.5 whitespace-nowrap">
                      {onUpdatePlayerMarketStatus && (
                        <>
                          <button
                            type="button"
                            onClick={() => openListingModal(p, 'TRANSFER')}
                            className="px-2.5 py-1.5 rounded-lg bg-[#080d11] border border-rose-400/40 text-rose-200 hover:bg-rose-500/20 text-[11px] font-semibold cursor-pointer"
                          >
                            {tr ? 'Transfer Listesi' : 'Transfer List'}
                          </button>
                          <button
                            type="button"
                            onClick={() => openListingModal(p, 'LOAN')}
                            className="px-2.5 py-1.5 rounded-lg bg-[#080d11] border border-cyan-400/40 text-cyan-200 hover:bg-cyan-500/20 text-[11px] font-semibold cursor-pointer"
                          >
                            {tr ? 'Kiralık Listesi' : 'Loan List'}
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              soundEngine.playClick();
                              const nextSt: PlayerSquadStatus =
                                p.squadStatus === 'NOT_FOR_SALE' ? 'AVAILABLE' : 'NOT_FOR_SALE';
                              onUpdatePlayerMarketStatus(p.id, nextSt);
                            }}
                            className="px-2 py-1.5 rounded-lg bg-[#080d11] border border-white/15 text-slate-300 hover:text-[#b7ff4a] text-[11px] cursor-pointer"
                            title={tr ? 'Satılamaz İlan Et' : 'Mark Not For Sale'}
                          >
                            {p.squadStatus === 'NOT_FOR_SALE' ? (tr ? 'Kilidi Aç' : 'Unlock') : (tr ? 'Satılamaz' : 'Lock')}
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              soundEngine.playClick();
                              const nextSt: PlayerSquadStatus =
                                p.squadStatus === 'FROZEN' ? 'AVAILABLE' : 'FROZEN';
                              onUpdatePlayerMarketStatus(p.id, nextSt);
                            }}
                            className="px-2 py-1.5 rounded-lg bg-[#080d11] border border-amber-400/35 text-amber-200 hover:bg-amber-500/20 text-[11px] cursor-pointer"
                          >
                            {p.squadStatus === 'FROZEN' ? (tr ? 'Kadroya Al' : 'Restore') : (tr ? 'Kadro Dışı' : 'Freeze')}
                          </button>
                        </>
                      )}
                      <button
                        type="button"
                        disabled={!canRelease}
                        onClick={() => {
                          soundEngine.playSuccess();
                          onSellSquadPlayer(p.id, 'LOAN_OUT', loanOutFee);
                        }}
                        className="px-2.5 py-1.5 rounded-lg bg-[#080d11] border border-white/15 hover:border-[#00e5ff] disabled:opacity-35 text-[11px] text-[#00e5ff] cursor-pointer"
                      >
                        {tr ? `Hızlı Kirala` : `Quick Loan`}
                      </button>
                      <button
                        type="button"
                        disabled={!canRelease}
                        onClick={() => {
                          soundEngine.playSuccess();
                          onSellSquadPlayer(p.id, 'SELL', salePrice);
                        }}
                        className="px-2.5 py-1.5 rounded-lg bg-[#17242c] hover:bg-red-500 hover:text-white disabled:opacity-35 text-[11px] font-semibold text-white cursor-pointer"
                      >
                        {tr ? 'Sat' : 'Sell'}
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {/* Stubborn AI Negotiation Modal */}
      {negotiation && activeListing && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={tr ? 'Transfer Pazarlığı' : 'Transfer Negotiation'}
          className="fixed inset-0 z-50 bg-black/75 flex items-center justify-center pt-[max(0.75rem,env(safe-area-inset-top))] pb-[max(0.75rem,env(safe-area-inset-bottom))] pl-[max(0.75rem,env(safe-area-inset-left))] pr-[max(0.75rem,env(safe-area-inset-right))] sm:p-4"
        >
          <div className="w-full max-w-lg max-h-[calc(100dvh-1.5rem)] overflow-y-auto overscroll-contain rounded-xl bg-[#111b21] border border-white/15 p-4 sm:p-6 space-y-5">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3.5 min-w-0">
                <PlayerAvatarSvg appearance={negotiation.targetPlayer.appearance} size={56} />
                <div className="min-w-0">
                  <div className="text-xs font-mono-num text-[#00e5ff]">
                    {negotiation.listingType === 'FREE_AGENT'
                      ? tr
                        ? `Serbest Oyuncu Görüşmesi · Tur ${negotiation.round}/${negotiation.maxRounds}`
                        : `Free Agent Talks · Round ${negotiation.round}/${negotiation.maxRounds}`
                      : negotiation.listingType === 'LOAN'
                      ? tr
                        ? `Kiralama Pazarlığı · Tur ${negotiation.round}/${negotiation.maxRounds}`
                        : `Loan Talks · Round ${negotiation.round}/${negotiation.maxRounds}`
                      : tr
                      ? `Pazarlık Turu ${negotiation.round}/${negotiation.maxRounds}`
                      : `Round ${negotiation.round}/${negotiation.maxRounds}`}
                  </div>
                  <h3 className="font-display font-bold text-lg sm:text-xl text-white mt-0.5 truncate">
                    {getPlayerDisplayName(negotiation.targetPlayer, licenseMode)}
                  </h3>
                  <p className="text-xs text-slate-400">
                    {formatRoleLabel(negotiation.targetPlayer.naturalRole, tr)} · {tr ? 'GÜÇ' : 'OVR'}{' '}
                    {negotiation.targetPlayer.ovr} / POT {negotiation.targetPlayer.potential}
                  </p>
                </div>
              </div>
              <button
                type="button"
                data-zm-close="true"
                onClick={() => setNegotiation(null)}
                aria-label={tr ? 'Kapat' : 'Close'}
                className="zm-touch-close shrink-0 rounded-lg bg-[#080d11] border border-white/10 text-slate-300 hover:text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {(() => {
              const pers = getPlayerNegotiationPersonality(
                negotiation.targetPlayer,
                myClub.reputation
              );
              return (
                <div className="p-3 rounded-lg bg-[#0a1128] border border-[#00e5ff]/30 text-xs space-y-1">
                  <div className="font-display font-bold text-[#00e5ff]">
                    {tr ? `Pazarlık Kişiliği: ${pers.labelTr}` : `Negotiation Stance: ${pers.labelEn}`}
                  </div>
                  <p className="text-slate-300 leading-relaxed">{pers.stanceQuoteTr}</p>
                </div>
              );
            })()}

            <div className="p-3.5 rounded-lg bg-[#080d11] border border-white/10 text-xs text-slate-200 flex items-start gap-2.5">
              <AlertCircle className="w-4 h-4 text-[#00e5ff] shrink-0 mt-0.5" />
              <span>{negotiation.clubMessage}</span>
            </div>

            {negotiation.status !== 'ACCEPTED' && negotiation.status !== 'REJECTED_WALKED' ? (
              <div className="space-y-4">
                {negotiation.listingType !== 'FREE_AGENT' && (
                  <div>
                    <div className="flex justify-between text-xs mb-1">
                      <span className="text-slate-400">
                        {negotiation.listingType === 'LOAN'
                          ? tr
                            ? 'Kiralama Bedeli Teklifi'
                            : 'Loan Fee Offer'
                          : tr
                          ? 'Bonservis Teklifiniz'
                          : 'Transfer Fee Offer'}
                      </span>
                      <span className="font-mono-num font-bold text-[#b7ff4a]">{formatMoney(offerInput)}</span>
                    </div>
                    <input
                      type="range"
                      min={
                        negotiation.listingType === 'LOAN'
                          ? 60_000
                          : Math.round(negotiation.targetPlayer.marketValue * 0.6)
                      }
                      max={Math.max(
                        negotiation.askingPrice * 1.25,
                        myClub.transferBudget,
                        negotiation.listingType === 'LOAN' ? 2_000_000 : 1_000_000
                      )}
                      step={negotiation.listingType === 'LOAN' ? 25_000 : 50_000}
                      value={offerInput}
                      onChange={(e) => setOfferInput(Number(e.target.value))}
                      className="w-full accent-[#b7ff4a]"
                    />
                  </div>
                )}

                <div>
                  <div className="flex justify-between text-xs mb-1">
                    <span className="text-slate-400">{tr ? 'Haftalık Maaş Teklifi' : 'Weekly Wage Offer'}</span>
                    <span className="font-mono-num font-bold text-white">{formatMoney(wageInput)}/hf</span>
                  </div>
                  <input
                    type="range"
                    min={Math.round(negotiation.targetPlayer.weeklyWage * 0.65)}
                    max={Math.round(negotiation.targetPlayer.weeklyWage * 2.2)}
                    step={500}
                    value={wageInput}
                    onChange={(e) => setWageInput(Number(e.target.value))}
                    className="w-full accent-[#00e5ff]"
                  />
                </div>

                <div>
                  <div className="flex justify-between text-xs mb-1">
                    <span className="text-slate-400">{tr ? 'İmza Parası (Signing Bonus)' : 'Signing Bonus'}</span>
                    <span className="font-mono-num font-bold text-amber-300">{formatMoney(signingBonusInput)}</span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={Math.max(300_000, Math.round(negotiation.targetPlayer.weeklyWage * 12))}
                    step={5_000}
                    value={signingBonusInput}
                    onChange={(e) => setSigningBonusInput(Number(e.target.value))}
                    className="w-full accent-amber-400"
                  />
                </div>

                <div>
                  <div className="flex justify-between text-xs mb-1">
                    <span className="text-slate-400">{tr ? 'Temsilci / Menajer Payı (%)' : 'Agent Fee (%)'}</span>
                    <span className="font-mono-num font-bold text-[#00e5ff]">
                      %{agentFeePctInput} (
                      {formatMoney(
                        computeAgentFeeAmount(
                          negotiation.listingType === 'FREE_AGENT' ? 0 : offerInput,
                          wageInput,
                          signingBonusInput,
                          agentFeePctInput
                        )
                      )}
                      )
                    </span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={20}
                    step={1}
                    value={agentFeePctInput}
                    onChange={(e) => setAgentFeePctInput(Number(e.target.value))}
                    className="w-full accent-[#00e5ff]"
                  />
                </div>

                {/* Sell-on Clause & Performance Bonuses */}
                <div className="grid grid-cols-2 gap-3 pt-1">
                  <label className="text-[11px] space-y-1">
                    <div className="flex justify-between text-slate-400">
                      <span>{tr ? 'Sonraki Satış Payı' : 'Sell-On Clause'}</span>
                      <span className="font-mono-num text-[#b7ff4a]">%{sellOnPctInput}</span>
                    </div>
                    <input
                      type="range"
                      min={0}
                      max={40}
                      step={5}
                      value={sellOnPctInput}
                      onChange={(e) => setSellOnPctInput(Number(e.target.value))}
                      className="w-full accent-[#b7ff4a]"
                    />
                  </label>
                  <label className="text-[11px] space-y-1">
                    <div className="flex justify-between text-slate-400">
                      <span>{tr ? 'Gol Bonusu' : 'Goal Bonus'}</span>
                      <span className="font-mono-num text-amber-300">{formatMoney(goalBonusInput)}</span>
                    </div>
                    <input
                      type="range"
                      min={0}
                      max={1_500_000}
                      step={50_000}
                      value={goalBonusInput}
                      onChange={(e) => setGoalBonusInput(Number(e.target.value))}
                      className="w-full accent-amber-400"
                    />
                  </label>
                  <label className="text-[11px] space-y-1">
                    <div className="flex justify-between text-slate-400">
                      <span>{tr ? 'Maç Sayısı Bonusu' : 'Appearance Bonus'}</span>
                      <span className="font-mono-num text-[#00e5ff]">{formatMoney(appsBonusInput)}</span>
                    </div>
                    <input
                      type="range"
                      min={0}
                      max={1_000_000}
                      step={50_000}
                      value={appsBonusInput}
                      onChange={(e) => setAppsBonusInput(Number(e.target.value))}
                      className="w-full accent-[#00e5ff]"
                    />
                  </label>
                  <label className="text-[11px] space-y-1">
                    <div className="flex justify-between text-slate-400">
                      <span>{tr ? 'Şampiyonluk Bonusu' : 'Title Bonus'}</span>
                      <span className="font-mono-num text-emerald-300">{formatMoney(titleBonusInput)}</span>
                    </div>
                    <input
                      type="range"
                      min={0}
                      max={2_000_000}
                      step={100_000}
                      value={titleBonusInput}
                      onChange={(e) => setTitleBonusInput(Number(e.target.value))}
                      className="w-full accent-emerald-400"
                    />
                  </label>
                </div>

                <div className="p-2.5 rounded-lg bg-[#080d11] border border-white/10 flex items-center justify-between text-xs">
                  <span className="text-slate-400">{tr ? 'Toplam Peşin Bütçe Etkisi' : 'Total Upfront Cost'}</span>
                  <span className="font-mono-num font-bold text-[#b7ff4a]">
                    {formatMoney(
                      (negotiation.listingType === 'FREE_AGENT' ? 0 : offerInput) +
                        signingBonusInput +
                        computeAgentFeeAmount(
                          negotiation.listingType === 'FREE_AGENT' ? 0 : offerInput,
                          wageInput,
                          signingBonusInput,
                          agentFeePctInput
                        )
                    )}
                  </span>
                </div>

                <button
                  type="button"
                  onClick={submitOffer}
                  className="w-full py-3 rounded-lg bg-[#b7ff4a] hover:bg-[#c8ff70] text-[#080d11] font-display font-bold text-sm flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Handshake className="w-4 h-4" />
                  <span>{tr ? 'Resmi Teklifi Gönder' : 'Submit Official Bid'}</span>
                </button>
              </div>
            ) : negotiation.status === 'ACCEPTED' ? (
              <button
                type="button"
                onClick={() => {
                  const baseFee = negotiation.listingType === 'FREE_AGENT' ? 0 : offerInput;
                  const agentAmt =
                    negotiation.agentFeeAmount ??
                    computeAgentFeeAmount(baseFee, wageInput, signingBonusInput, agentFeePctInput);
                  const totalUpfront = baseFee + signingBonusInput + agentAmt;
                  onCompleteSigning(activeListing, totalUpfront, wageInput);
                  setNegotiation(null);
                  setActiveListing(null);
                }}
                className="w-full py-3 rounded-lg bg-[#b7ff4a] text-[#080d11] font-display font-bold text-sm cursor-pointer"
              >
                {tr ? 'Sözleşmeyi İmzala & Kadroya Kat' : 'Finalize Signing'}
              </button>
            ) : (
              <button
                type="button"
                onClick={() => setNegotiation(null)}
                className="w-full py-3 rounded-lg bg-[#17242c] text-white font-medium text-sm cursor-pointer"
              >
                {tr ? 'Masadan Ayrıl' : 'Close'}
              </button>
            )}
          </div>
        </div>
      )}

      {/* Detailed Transfer / Loan Listing Config Modal */}
      {listingModal && onUpdatePlayerMarketStatus && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={tr ? 'Transfer / Kiralık Listesi' : 'Transfer / Loan Listing'}
          className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center pt-[max(0.75rem,env(safe-area-inset-top))] pb-[max(0.75rem,env(safe-area-inset-bottom))] pl-[max(0.75rem,env(safe-area-inset-left))] pr-[max(0.75rem,env(safe-area-inset-right))] sm:p-4"
        >
          <div className="w-full max-w-md max-h-[calc(100dvh-1.5rem)] overflow-y-auto overscroll-contain rounded-xl bg-[#111b21] border border-[#00e5ff]/40 p-4 sm:p-5 space-y-4 shadow-2xl">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <div className="text-[11px] font-mono-num text-[#00e5ff]">
                  {listingModal.mode === 'TRANSFER'
                    ? tr ? 'Transfer Listesine Koy' : 'Transfer Listing'
                    : tr ? 'Kiralık Listesine Koy' : 'Loan Listing'}
                </div>
                <h3 className="font-display font-bold text-lg text-white truncate">
                  {getPlayerDisplayName(listingModal.player, licenseMode)}
                </h3>
              </div>
              <button
                type="button"
                data-zm-close="true"
                aria-label={tr ? 'Kapat' : 'Close'}
                onClick={() => setListingModal(null)}
                className="zm-touch-close shrink-0 rounded-lg bg-[#080d11] border border-white/10 text-slate-300 hover:text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {listingModal.mode === 'TRANSFER' ? (
              <div className="space-y-3 text-xs">
                <label className="block space-y-1">
                  <div className="flex justify-between">
                    <span className="text-slate-300">{tr ? 'İstenen Bonservis Bedeli' : 'Asking Price'}</span>
                    <span className="font-mono-num font-bold text-[#b7ff4a]">{formatMoney(askPriceInput)}</span>
                  </div>
                  <input
                    type="range"
                    min={50_000}
                    max={Math.max(10_000_000, Math.round(listingModal.player.marketValue * 2.5))}
                    step={50_000}
                    value={askPriceInput}
                    onChange={(e) => setAskPriceInput(Number(e.target.value))}
                    className="w-full accent-[#b7ff4a]"
                  />
                </label>

                <label className="flex items-center justify-between p-2.5 rounded-lg bg-[#080d11] border border-white/10 cursor-pointer">
                  <span className="text-slate-200">{tr ? 'Pazarlığa Açık (Hayır = Kesin Fiyat)' : 'Negotiable'}</span>
                  <input
                    type="checkbox"
                    checked={negotiableInput}
                    onChange={(e) => setNegotiableInput(e.target.checked)}
                    className="accent-[#b7ff4a]"
                  />
                </label>

                <label className="flex items-center justify-between p-2.5 rounded-lg bg-[#080d11] border border-white/10 cursor-pointer">
                  <span className="text-slate-200">{tr ? 'Takas Tekliflerine Açık' : 'Open to Swap Deals'}</span>
                  <input
                    type="checkbox"
                    checked={tradeableInput}
                    onChange={(e) => setTradeableInput(e.target.checked)}
                    className="accent-[#00e5ff]"
                  />
                </label>

                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playSuccess();
                    onUpdatePlayerMarketStatus(
                      listingModal.player.id,
                      'TRANSFER_LISTED',
                      createTransferListing(askPriceInput, negotiableInput, tradeableInput, currentWeek),
                      null
                    );
                    setListingModal(null);
                  }}
                  className="w-full py-2.5 rounded-lg bg-[#b7ff4a] text-[#080d11] font-display font-bold text-xs cursor-pointer"
                >
                  {tr ? 'Transfer Listesine Ekle' : 'Confirm Transfer Listing'}
                </button>
              </div>
            ) : (
              <div className="space-y-3 text-xs">
                <div className="grid grid-cols-2 gap-2">
                  {(
                    [
                      ['HALF_SEASON', tr ? 'Yarım Sezon' : 'Half Season'],
                      ['FULL_SEASON', tr ? 'Tam Sezon' : 'Full Season'],
                    ] as const
                  ).map(([val, lbl]) => (
                    <button
                      key={val}
                      type="button"
                      onClick={() => setLoanDurationInput(val)}
                      className={`py-2 rounded-lg font-bold border cursor-pointer ${
                        loanDurationInput === val
                          ? 'bg-[#00e5ff] text-[#080d11] border-[#00e5ff]'
                          : 'bg-[#080d11] text-slate-300 border-white/10'
                      }`}
                    >
                      {lbl}
                    </button>
                  ))}
                </div>

                <label className="block space-y-1">
                  <div className="flex justify-between">
                    <span className="text-slate-300">{tr ? 'Maaş Paylaşımı (%0–%100)' : 'Wage Share'}</span>
                    <span className="font-mono-num font-bold text-[#00e5ff]">%{loanWageShareInput}</span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={100}
                    step={5}
                    value={loanWageShareInput}
                    onChange={(e) => setLoanWageShareInput(Number(e.target.value))}
                    className="w-full accent-[#00e5ff]"
                  />
                </label>

                <label className="block space-y-1">
                  <div className="flex justify-between">
                    <span className="text-slate-300">{tr ? 'Kiralama Ücreti' : 'Loan Fee'}</span>
                    <span className="font-mono-num font-bold text-[#b7ff4a]">{formatMoney(loanFeeInput)}</span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={Math.max(1_000_000, Math.round(listingModal.player.marketValue * 0.35))}
                    step={25_000}
                    value={loanFeeInput}
                    onChange={(e) => setLoanFeeInput(Number(e.target.value))}
                    className="w-full accent-[#b7ff4a]"
                  />
                </label>

                <label className="block space-y-1">
                  <div className="flex justify-between">
                    <span className="text-slate-300">{tr ? 'Satın Alma Opsiyonu (0 = Yok)' : 'Buy Option (0 = None)'}</span>
                    <span className="font-mono-num font-bold text-amber-300">
                      {buyOptionInput > 0 ? formatMoney(buyOptionInput) : tr ? 'Yok' : 'None'}
                    </span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={Math.max(5_000_000, Math.round(listingModal.player.marketValue * 1.8))}
                    step={100_000}
                    value={buyOptionInput}
                    onChange={(e) => setBuyOptionInput(Number(e.target.value))}
                    className="w-full accent-amber-400"
                  />
                </label>

                {buyOptionInput > 0 && (
                  <label className="flex items-center justify-between p-2 rounded-lg bg-[#080d11] border border-white/10 cursor-pointer">
                    <span className="text-slate-200">{tr ? 'Zorunlu Satın Alma Maddesi' : 'Mandatory Buy Clause'}</span>
                    <input
                      type="checkbox"
                      checked={buyMandatoryInput}
                      onChange={(e) => setBuyMandatoryInput(e.target.checked)}
                      className="accent-amber-400"
                    />
                  </label>
                )}

                <label className="block space-y-1">
                  <span className="text-slate-300">{tr ? 'Asgari Oynama Süresi Sözü' : 'Min Playing Time'}</span>
                  <select
                    value={minPlayingTimeInput}
                    onChange={(e) => setMinPlayingTimeInput(e.target.value as LoanPlayingTime)}
                    className="w-full rounded-lg bg-[#080d11] border border-white/15 px-2.5 py-2 text-xs text-white"
                  >
                    {(['STARTER', 'ROTATION', 'BACKUP'] as LoanPlayingTime[]).map((pt) => (
                      <option key={pt} value={pt}>
                        {tr ? LOAN_PLAYING_TIME_LABELS[pt].tr : LOAN_PLAYING_TIME_LABELS[pt].en}
                      </option>
                    ))}
                  </select>
                </label>

                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playSuccess();
                    onUpdatePlayerMarketStatus(
                      listingModal.player.id,
                      'LOAN_LISTED',
                      null,
                      createLoanListing(
                        loanDurationInput,
                        loanWageShareInput,
                        loanFeeInput,
                        buyOptionInput > 0 ? buyOptionInput : null,
                        buyMandatoryInput,
                        minPlayingTimeInput,
                        currentWeek
                      )
                    );
                    setListingModal(null);
                  }}
                  className="w-full py-2.5 rounded-lg bg-[#00e5ff] text-[#080d11] font-display font-bold text-xs cursor-pointer"
                >
                  {tr ? 'Kiralık Listesine Ekle' : 'Confirm Loan Listing'}
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

interface FinanceScreenProps {
  club: Club;
  leagueId?: LeagueId;
  records: FinanceRecord[];
  language: Language;
  onReallocateBudget?: (nextTransferBudget: number) => void;
}

export const FinanceScreen: React.FC<FinanceScreenProps> = ({
  club,
  leagueId = 'SUPER_LIG',
  records,
  language,
  onReallocateBudget,
}) => {
  const tr = language === 'tr';
  const weeklyWages = club.players.reduce((s, p) => s + p.weeklyWage, 0);
  const wagePct = Math.min(100, Math.round((weeklyWages / Math.max(1, club.wageBudgetWeekly)) * 100));

  const annualProjection = useMemo(() => {
    const estHomeMatches = 18;
    const avgTicket = leagueId.startsWith('TR_3') ? 10 : leagueId.startsWith('TR_2') ? 15 : leagueId === 'TR_1_LIG' ? 22 : 34;
    const fillRate = Math.min(0.95, 0.42 + club.reputation * 0.0052);
    const estGatePerHome = Math.round(club.stadiumCapacity * fillRate * avgTicket);
    const annualGate = estGatePerHome * estHomeMatches;
    const annualCommercial = Math.round(
      Math.max(150_000, club.reputation * club.reputation * (leagueId === 'PREMIER_LEAGUE' ? 6800 : 2800))
    );
    const weeklyBreak = computeWeeklyClubFinances(club, Math.round(annualGate / 52), leagueId, 1);
    const annualWages = weeklyWages * 52;
    const annualUpkeepAndTax = (weeklyBreak.stadiumUpkeep + weeklyBreak.taxAmount) * 52;
    const totalIncome = annualGate + annualCommercial;
    const totalExpense = annualWages + annualUpkeepAndTax;
    return {
      annualGate,
      annualCommercial,
      totalIncome,
      annualWages,
      annualUpkeepAndTax,
      totalExpense,
      netBalance: totalIncome - totalExpense,
    };
  }, [club, leagueId, weeklyWages]);

  const bounds = useMemo(() => getBudgetReallocationBounds(club), [club]);
  const [sliderTransfer, setSliderTransfer] = useState<number>(club.transferBudget);

  useEffect(() => {
    setSliderTransfer(club.transferBudget);
  }, [club.id, club.transferBudget, club.wageBudgetWeekly]);

  const preview = useMemo(
    () => reallocateClubBudget(club, sliderTransfer),
    [club, sliderTransfer]
  );
  const hasBudgetChange =
    Math.abs(preview.nextTransferBudget - club.transferBudget) >= 1_000 ||
    Math.abs(preview.nextWageBudgetWeekly - club.wageBudgetWeekly) >= 500;

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        <div className="rounded-xl bg-[#111b21] border border-white/10 p-5">
          <div className="text-xs text-slate-400">{tr ? 'Kasa Nakit Dengesi' : 'Cash Balance'}</div>
          <div className={`font-mono-num font-bold text-2xl mt-1 ${club.cashBalance < 0 ? 'text-red-400' : 'text-white'}`}>
            {formatMoney(club.cashBalance)}
          </div>
        </div>
        <div className="rounded-xl bg-[#111b21] border border-white/10 p-5">
          <div
            className="text-xs text-slate-400"
            title={tr ? 'Yönetim kurulunun transfer için onayladığı kalan bütçe sınırı' : 'Remaining transfer budget approved by the board'}
          >
            {tr ? 'Kalan Bütçe (Yönetim Sınırı)' : 'Remaining Budget (Board Limit)'}
          </div>
          <div className="font-mono-num font-bold text-2xl text-[#b7ff4a] mt-1">
            {formatMoney(club.transferBudget)}
          </div>
        </div>
        <div className="rounded-xl bg-[#111b21] border border-white/10 p-5">
          <div className="text-xs text-slate-400">{tr ? 'Haftalık Maaş Yükü / Tavan' : 'Weekly Wages / Cap'}</div>
          <div className="font-mono-num font-bold text-xl text-[#00e5ff] mt-1">
            {formatMoney(weeklyWages)} / {formatMoney(club.wageBudgetWeekly)}
          </div>
          <div className="mt-2 h-1.5 rounded bg-[#080d11] overflow-hidden">
            <div
              className={`h-full ${wagePct > 90 ? 'bg-red-500' : 'bg-[#00e5ff]'}`}
              style={{ width: `${wagePct}%` }}
            />
          </div>
        </div>
      </div>

      {/* Yıllık Gelir / Gider Projeksiyon Özeti */}
      <div className="rounded-xl bg-[#111b21] border border-white/10 p-5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="font-display font-bold text-base text-white">
            {tr ? 'Yıllık Gelir / Gider Projeksiyon Özeti' : 'Annual Income & Expense Projection'}
          </h3>
          <span className="text-[11px] text-slate-400">
            {tr ? '52 haftalık tahmini sezon hesabı' : '52-week estimated season forecast'}
          </span>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
          <div className="p-3.5 rounded-lg bg-[#080d11] border border-white/5 space-y-1">
            <div className="text-slate-400">{tr ? 'Tahmini Yıllık Gelir' : 'Est. Annual Income'}</div>
            <div className="font-mono-num font-bold text-lg text-[#b7ff4a]">
              +{formatMoney(annualProjection.totalIncome)}
            </div>
            <div className="text-[11px] text-slate-400">
              {tr
                ? `Gişe ${formatMoney(annualProjection.annualGate)} · Yayın/Sponsor ${formatMoney(annualProjection.annualCommercial)}`
                : `Gate ${formatMoney(annualProjection.annualGate)} · Commercial ${formatMoney(annualProjection.annualCommercial)}`}
            </div>
          </div>
          <div className="p-3.5 rounded-lg bg-[#080d11] border border-white/5 space-y-1">
            <div className="text-slate-400">{tr ? 'Tahmini Yıllık Gider' : 'Est. Annual Expense'}</div>
            <div className="font-mono-num font-bold text-lg text-rose-400">
              -{formatMoney(annualProjection.totalExpense)}
            </div>
            <div className="text-[11px] text-slate-400">
              {tr
                ? `Maaş ${formatMoney(annualProjection.annualWages)} · Bakım/Vergi ${formatMoney(annualProjection.annualUpkeepAndTax)}`
                : `Wages ${formatMoney(annualProjection.annualWages)} · Upkeep/Tax ${formatMoney(annualProjection.annualUpkeepAndTax)}`}
            </div>
          </div>
          <div className="p-3.5 rounded-lg bg-[#080d11] border border-white/5 space-y-1">
            <div className="text-slate-400">{tr ? 'Tahmini Yıllık Net Fark' : 'Est. Net Balance'}</div>
            <div
              className={`font-mono-num font-bold text-lg ${
                annualProjection.netBalance >= 0 ? 'text-[#00e5ff]' : 'text-amber-300'
              }`}
            >
              {annualProjection.netBalance >= 0 ? '+' : ''}
              {formatMoney(annualProjection.netBalance)}
            </div>
            <div className="text-[11px] text-slate-400">
              {annualProjection.netBalance >= 0
                ? tr
                  ? 'Sürdürülebilir nakit akışı'
                  : 'Sustainable cash flow'
                : tr
                ? 'Maaş/gider dengesine dikkat edilmeli'
                : 'Watch wage & operating costs'}
            </div>
          </div>
        </div>
      </div>

      {onReallocateBudget && (
        <div className="rounded-xl bg-[#111b21] border border-[#00e5ff]/25 p-5 sm:p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="font-display font-bold text-lg text-white flex items-center gap-2">
                <SlidersHorizontal className="w-4 h-4 text-[#00e5ff]" />
                <span>{tr ? 'Bütçe Ayarlama (Transfer ↔ Maaş Bütçesi)' : 'Budget Allocation (Transfer ↔ Wage Cap)'}</span>
              </h3>
              <p className="text-xs text-slate-400 mt-0.5">
                {tr
                  ? 'Yönetim kurulunun izin verdiği havuz içinde Transfer Bütçesi ile Haftalık Maaş Tavanı arasında kaynak aktarın (1 Yıl = 52 Hafta).'
                  : 'Rebalance available funds between Transfer Budget and Weekly Wage Cap (52-week basis).'}
              </p>
            </div>
            <div className="text-xs font-mono-num text-slate-300 bg-[#080d11] border border-white/10 px-3 py-1.5 rounded-lg">
              {tr ? 'Mevcut Maaş Yükü:' : 'Committed Wages:'}{' '}
              <strong className="text-white">{formatMoney(bounds.committedWeeklyWages)}/hf</strong>
            </div>
          </div>

          <div className="space-y-2">
            <input
              type="range"
              aria-label={tr ? 'Transfer ve Maaş Bütçesi Dengesi' : 'Transfer vs Wage Budget Slider'}
              min={bounds.minTransferBudget}
              max={bounds.maxTransferBudget}
              step={Math.max(10_000, Math.round((bounds.maxTransferBudget - bounds.minTransferBudget) / 80))}
              value={Math.max(bounds.minTransferBudget, Math.min(bounds.maxTransferBudget, sliderTransfer))}
              onChange={(e) => setSliderTransfer(Number(e.target.value))}
              disabled={bounds.maxTransferBudget <= bounds.minTransferBudget}
              className="w-full accent-[#b7ff4a]"
            />

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div className="p-3.5 rounded-lg bg-[#080d11] border border-white/10 flex items-center justify-between">
                <span className="text-slate-400">{tr ? 'Yeni Transfer Bütçesi' : 'Projected Transfer Budget'}</span>
                <span className="font-mono-num font-bold text-base text-[#b7ff4a]">
                  {formatMoney(preview.nextTransferBudget)}
                </span>
              </div>
              <div className="p-3.5 rounded-lg bg-[#080d11] border border-white/10 flex items-center justify-between">
                <span className="text-slate-400">{tr ? 'Yeni Haftalık Maaş Tavanı' : 'Projected Weekly Wage Cap'}</span>
                <span className="font-mono-num font-bold text-base text-[#00e5ff]">
                  {formatMoney(preview.nextWageBudgetWeekly)}/hf
                </span>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="text-[11px] text-slate-400">
              {preview.deltaTransfer > 0
                ? tr
                  ? `Maaş bütçesinden transfer bütçesine +${formatMoney(preview.deltaTransfer)} aktarılacak.`
                  : `Shifting +${formatMoney(preview.deltaTransfer)} into transfer budget.`
                : preview.deltaTransfer < 0
                ? tr
                  ? `Transfer bütçesinden haftalık maaş tavanına +${formatMoney(preview.deltaWageWeekly)}/hf aktarılacak.`
                  : `Shifting +${formatMoney(preview.deltaWageWeekly)}/wk into wage cap.`
                : tr
                ? 'Kaydırıcıyı sürükleyerek yeni bütçe dağılımını önizleyin.'
                : 'Drag the slider to preview budget reallocation.'}
            </div>
            <div className="flex items-center gap-2">
              {hasBudgetChange && (
                <button
                  type="button"
                  onClick={() => setSliderTransfer(club.transferBudget)}
                  className="px-3 py-2 rounded-lg bg-[#080d11] border border-white/10 text-xs text-slate-300 hover:text-white cursor-pointer"
                >
                  {tr ? 'Sıfırla' : 'Reset'}
                </button>
              )}
              <button
                type="button"
                disabled={!hasBudgetChange}
                onClick={() => {
                  soundEngine.playSuccess();
                  onReallocateBudget(preview.nextTransferBudget);
                }}
                className="px-4 py-2 rounded-lg bg-[#b7ff4a] hover:bg-[#c8ff70] disabled:opacity-40 text-[#080d11] font-display font-bold text-xs cursor-pointer transition-colors"
              >
                {tr ? 'Bütçeyi Uygula' : 'Apply Budget Split'}
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="rounded-xl bg-[#111b21] border border-white/10 overflow-hidden">
        <div className="px-6 py-4 border-b border-white/10 font-display font-bold text-lg text-white">
          {tr ? 'Kulüp Finans Hareketleri' : 'Club Financial Ledger'}
        </div>
        <div className="divide-y divide-white/5">
          {records.length === 0 ? (
            <div className="p-6 text-sm text-slate-400">
              {tr ? 'Henüz haftalık mali hareket kaydedilmedi. Maç oynadıkça gişe ve maaş kalemleri işlenir.' : 'No financial transactions yet.'}
            </div>
          ) : (
            records.map((r) => (
              <div key={r.id} className="px-6 py-3.5 flex items-center justify-between text-sm">
                <div>
                  <div className="text-white font-medium">{r.description}</div>
                  <div className="text-xs text-slate-400">
                    {tr ? `Hafta ${r.week}` : `Week ${r.week}`} ·{' '}
                    {r.category === 'TAX'
                      ? tr
                        ? 'Vergi Kesintisi'
                        : 'Tax'
                      : r.category === 'STADIUM'
                        ? tr
                          ? 'Stadyum & Tesis Gideri'
                          : 'Stadium Upkeep'
                        : r.category === 'BONUS'
                          ? tr
                            ? 'Maç / Derbi Primi'
                            : 'Match Bonus'
                          : r.category}
                  </div>
                </div>
                <div
                  className={`font-mono-num font-bold ${
                    r.amount >= 0 ? 'text-[#b7ff4a]' : 'text-red-400'
                  }`}
                >
                  {r.amount >= 0 ? `+${formatMoney(r.amount)}` : formatMoney(r.amount)}
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};
