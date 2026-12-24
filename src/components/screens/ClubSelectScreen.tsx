import React, { useMemo, useState } from 'react';
import { ArrowLeft, Briefcase, Check, Search, SlidersHorizontal, Trophy, X } from 'lucide-react';
import { createClubsForLeague, getLeagueMeta, LEAGUE_CATALOG } from '../../engine/database';
import { formatMoney, getClubDisplayName, getStadiumDisplayName } from '../../engine/hardcoreRules';
import { Club, Language, LeagueId, LicenseMode, ManagerProfile } from '../../engine/types';
import { ClubCrest, ClubKitSvg } from '../BrandArt';

interface ClubSelectScreenProps {
  clubs: Club[];
  leagueId: LeagueId;
  activeLeagues: LeagueId[];
  activeClubId: string | null;
  manager?: ManagerProfile;
  licenseMode: LicenseMode;
  language: Language;
  onSwitchLeague: (leagueId: LeagueId) => void;
  onSelectClub: (clubId: string, targetLeagueId?: LeagueId) => void;
  onStartUnemployed?: () => void;
  onBack: () => void;
}

function getClubAvgOvr(club: Club): number {
  if (club.players.length === 0) return 0;
  const count = Math.min(11, club.players.length);
  return Math.round(club.players.slice(0, count).reduce((s, p) => s + p.ovr, 0) / count);
}

export const ClubSelectScreen: React.FC<ClubSelectScreenProps> = ({
  clubs,
  leagueId,
  activeLeagues,
  activeClubId,
  manager,
  licenseMode,
  language,
  onSwitchLeague,
  onSelectClub,
  onStartUnemployed,
  onBack,
}) => {
  const tr = language === 'tr';
  const meta = getLeagueMeta(leagueId);

  const [searchQuery, setSearchQuery] = useState('');
  const [minOvr, setMinOvr] = useState(0);
  const [minBudget, setMinBudget] = useState(0);
  const [maxBudget, setMaxBudget] = useState(0);

  // Lazy global catalog across all 18 leagues / 350 clubs for instant search & filtering
  const allLeagueClubs = useMemo(() => {
    const list: Array<{ club: Club; leagueId: LeagueId; avgOvr: number }> = [];
    for (const item of LEAGUE_CATALOG) {
      const leagueClubs = item.id === leagueId ? clubs : createClubsForLeague(item.id);
      for (const c of leagueClubs) {
        list.push({ club: c, leagueId: item.id, avgOvr: getClubAvgOvr(c) });
      }
    }
    return list;
  }, [clubs, leagueId]);

  const isGlobalFiltering = searchQuery.trim().length > 0 || minOvr > 0 || minBudget > 0 || maxBudget > 0;

  const displayedEntries = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const source = isGlobalFiltering
      ? allLeagueClubs
      : clubs.map((club) => ({ club, leagueId, avgOvr: getClubAvgOvr(club) }));

    return source.filter(({ club, avgOvr }) => {
      if (minOvr > 0 && avgOvr < minOvr) return false;
      if (minBudget > 0 && club.transferBudget < minBudget) return false;
      if (maxBudget > 0 && club.transferBudget > maxBudget) return false;
      if (q) {
        const displayName = getClubDisplayName(club, licenseMode).toLowerCase();
        const city = club.city.toLowerCase();
        const stadium = getStadiumDisplayName(club, licenseMode).toLowerCase();
        const lName = getLeagueMeta(club.leagueId).name.toLowerCase();
        const coach = (club.realCoach ?? '').toLowerCase();
        if (
          !displayName.includes(q) &&
          !city.includes(q) &&
          !stadium.includes(q) &&
          !lName.includes(q) &&
          !coach.includes(q)
        ) {
          return false;
        }
      }
      return true;
    });
  }, [allLeagueClubs, clubs, leagueId, isGlobalFiltering, searchQuery, minOvr, minBudget, maxBudget, licenseMode]);

  const resetFilters = () => {
    setSearchQuery('');
    setMinOvr(0);
    setMinBudget(0);
    setMaxBudget(0);
  };

  return (
    <div className="min-h-full bg-[#080d11] text-slate-100 p-4 sm:p-8 lg:p-10 pb-24 sm:pb-20">
      <div className="max-w-7xl mx-auto">
        <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
          <div>
            <button
              type="button"
              onClick={onBack}
              className="inline-flex items-center gap-2 text-sm text-slate-400 hover:text-white mb-2 cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>{tr ? 'Ana Menüye Dön' : 'Back to Main Menu'}</span>
            </button>
            <h1 className="font-display font-bold text-2xl sm:text-3xl text-white">
              {meta.name} {tr ? 'Kulüp Seçimi' : 'Club Selection'} ({meta.teams}T · {meta.weeks}H)
            </h1>
            <p className="text-xs sm:text-sm text-slate-400 mt-1">
              {tr
                ? `${meta.countryTr} · ${meta.fixturesCount} maçlık fikstür · Aktif çoklu lig: ${activeLeagues.length}/${LEAGUE_CATALOG.length} · Toplam ${allLeagueClubs.length} kulüp`
                : `${meta.countryEn} · ${meta.fixturesCount} fixtures · Active multi-leagues: ${activeLeagues.length}/${LEAGUE_CATALOG.length} · ${allLeagueClubs.length} clubs`}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {onStartUnemployed && (
              <button
                type="button"
                onClick={onStartUnemployed}
                className="px-4 py-2.5 rounded-lg bg-[#111b21] hover:bg-[#17242c] border border-[#00e5ff]/50 text-xs font-display font-bold text-[#00e5ff] flex items-center gap-2 cursor-pointer"
              >
                <Briefcase className="w-4 h-4" />
                <span>{tr ? 'Kulüpsüz (İşsiz) Başla' : 'Start Unemployed'}</span>
              </button>
            )}
            <div className="text-xs text-slate-400">
              {licenseMode === 'FULL_LICENSE'
                ? tr
                  ? 'Mod: Full Lisans'
                  : 'Mode: Full License'
                : tr
                ? 'Mod: No Data'
                : 'Mode: No Data'}
            </div>
          </div>
        </div>

        {!activeClubId && (
          <div className="mb-5 rounded-xl bg-[#111b21] border border-[#00e5ff]/35 px-4 py-3 text-xs text-slate-200 flex items-center justify-between gap-3">
            <span>
              {tr
                ? `Henüz bir kulüp seçilmedi — aşağıdaki ${LEAGUE_CATALOG.length} ligden bir kulübü devralabilir veya kulüpsüz başlayabilirsiniz.`
                : `No club selected yet — pick any club across ${LEAGUE_CATALOG.length} leagues below or start unemployed.`}
            </span>
          </div>
        )}

        {/* Instant Global Search & OVR/Budget Filters across 18 Leagues */}
        <div className="mb-6 rounded-xl bg-[#111b21] border border-white/10 p-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
            <div className="flex items-center gap-2 font-semibold text-[#00e5ff]">
              <SlidersHorizontal className="w-3.5 h-3.5" />
              <span>
                {tr
                  ? `Anlık Kulüp Arama & Filtre (${LEAGUE_CATALOG.length} Lig / ${allLeagueClubs.length} Kulüp)`
                  : `Instant Club Search & Filters (${LEAGUE_CATALOG.length} Leagues / ${allLeagueClubs.length} Clubs)`}
              </span>
            </div>
            <div className="flex items-center gap-3 font-mono-num">
              <span className="text-[#b7ff4a]">
                {displayedEntries.length} {tr ? 'kulüp listelendi' : 'clubs shown'}
              </span>
              {isGlobalFiltering && (
                <button
                  type="button"
                  onClick={resetFilters}
                  className="inline-flex items-center gap-1 px-2 py-1 rounded bg-[#080d11] border border-white/15 text-slate-300 hover:text-white cursor-pointer"
                >
                  <X className="w-3 h-3" />
                  <span>{tr ? 'Temizle' : 'Clear'}</span>
                </button>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-2.5 text-xs">
            <div className="sm:col-span-2 lg:col-span-5 relative">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                data-testid="club-search-input"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={
                  tr
                    ? 'Kulüp, şehir, stadyum, teknik direktör veya lig ara...'
                    : 'Search club, city, stadium, coach, or league...'
                }
                className="w-full pl-9 pr-3 py-2 rounded-lg bg-[#080d11] border border-white/15 text-white placeholder:text-slate-500 focus:outline-none focus:border-[#b7ff4a]"
              />
            </div>

            <select
              aria-label={tr ? 'Minimum GÜÇ' : 'Min OVR'}
              value={minOvr}
              onChange={(e) => setMinOvr(Number(e.target.value))}
              className="lg:col-span-2 rounded-lg bg-[#080d11] border border-white/15 px-3 py-2 text-white"
            >
              <option value={0}>{tr ? 'GÜÇ: Tümü' : 'OVR: Any'}</option>
              <option value={65}>{tr ? 'GÜÇ 65+' : 'OVR 65+'}</option>
              <option value={72}>{tr ? 'GÜÇ 72+' : 'OVR 72+'}</option>
              <option value={76}>{tr ? 'GÜÇ 76+' : 'OVR 76+'}</option>
              <option value={80}>{tr ? 'GÜÇ 80+' : 'OVR 80+'}</option>
              <option value={83}>{tr ? 'GÜÇ 83+' : 'OVR 83+'}</option>
            </select>

            <select
              aria-label={tr ? 'Minimum Bütçe' : 'Min Budget'}
              value={minBudget}
              onChange={(e) => setMinBudget(Number(e.target.value))}
              className="lg:col-span-2 rounded-lg bg-[#080d11] border border-white/15 px-3 py-2 text-white"
            >
              <option value={0}>{tr ? 'Min Bütçe: Tümü' : 'Min Budget: Any'}</option>
              <option value={1_000_000}>€1M+</option>
              <option value={5_000_000}>€5M+</option>
              <option value={15_000_000}>€15M+</option>
              <option value={40_000_000}>€40M+</option>
              <option value={80_000_000}>€80M+</option>
            </select>

            <select
              aria-label={tr ? 'Maksimum Bütçe' : 'Max Budget'}
              value={maxBudget}
              onChange={(e) => setMaxBudget(Number(e.target.value))}
              className="lg:col-span-3 rounded-lg bg-[#080d11] border border-white/15 px-3 py-2 text-white"
            >
              <option value={0}>{tr ? 'Max Bütçe: Limitsiz' : 'Max Budget: Any'}</option>
              <option value={2_000_000}>€2M ve altı</option>
              <option value={10_000_000}>€10M ve altı</option>
              <option value={30_000_000}>€30M ve altı</option>
              <option value={75_000_000}>€75M ve altı</option>
            </select>
          </div>
        </div>

        {/* 18-League Playable Switcher */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5 mb-7">
          {LEAGUE_CATALOG.map((item) => {
            const isSelected = leagueId === item.id;
            const isSimActive = activeLeagues.includes(item.id);
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSwitchLeague(item.id)}
                className={`p-3 rounded-xl border text-left transition-colors cursor-pointer flex flex-col justify-between gap-2 ${
                  isSelected
                    ? 'bg-[#0a1128] border-[#b7ff4a]'
                    : 'bg-[#111b21] border-white/10 hover:border-white/25'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-1.5">
                    <Trophy
                      className="w-4 h-4 shrink-0"
                      style={{ color: isSelected ? item.accentColor : '#64748b' }}
                    />
                    {isSimActive && !isSelected && (
                      <span className="text-[9px] font-mono-num text-[#00e5ff] font-bold">
                        {tr ? 'ÇOKLU LİG' : 'ACTIVE'}
                      </span>
                    )}
                  </div>
                  <div className="font-display font-bold text-xs sm:text-sm text-white mt-2 leading-tight">
                    {item.shortName}
                  </div>
                  <div className="text-[11px] text-slate-400 leading-tight mt-0.5">
                    {tr ? item.countryTr : item.countryEn}
                  </div>
                </div>

                <div className="flex items-center justify-between pt-1.5 border-t border-white/10 text-[11px] font-mono-num">
                  <span className="text-slate-300">
                    {item.teams}T · {item.weeks}H
                  </span>
                  <span className={isSelected ? 'text-[#b7ff4a] font-bold' : 'text-slate-500'}>
                    {isSelected ? (tr ? 'AKTİF' : 'ON') : tr ? 'SEÇ' : 'GO'}
                  </span>
                </div>
              </button>
            );
          })}
        </div>

        {/* 3-Click Quick Start Strip (İlk 3 Dakika Kuralı) */}
        {!isGlobalFiltering && clubs.length >= 3 && (() => {
          const sorted = [...clubs].sort((a, b) => b.reputation - a.reputation);
          const favorite = sorted[0];
          const darkHorse = sorted[Math.floor(sorted.length / 2)];
          // Premier League 2026/27: realistic rebuild choice instead of Hull City
          const plRebuildPreferred =
            leagueId === 'PREMIER_LEAGUE'
              ? ['sun', 'lee', 'eve', 'ips']
                  .map((id) => sorted.find((c) => c.id === id))
                  .find((c): c is Club => Boolean(c))
              : undefined;
          const underdog = plRebuildPreferred ?? sorted[sorted.length - 1];
          const quickChoices = [
            {
              tag: tr ? 'Şampiyonluk Favorisi' : 'Title Contender',
              club: favorite,
            },
            {
              tag: tr ? 'Sürpriz Çıkış Adayı' : 'Dark Horse',
              club: darkHorse,
            },
            {
              tag: tr ? 'Zorlu Yeniden İnşa' : 'Underdog Rebuild',
              club: underdog,
            },
          ];
          return (
            <section className="mb-6 rounded-xl bg-[#111b21] border border-[#b7ff4a]/35 p-4 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 className="font-display font-bold text-sm text-[#b7ff4a]">
                    {tr ? 'Hızlı Başlangıç — 2 Tıkta Sahaya Çık' : 'Quick Start — Launch in 2 Clicks'}
                  </h2>
                  <p className="text-xs text-slate-400">
                    {tr
                      ? 'Detaylı kulüp listesiyle vakit kaybetmeden senin için seçtiğimiz 3 profilden biriyle hemen başla.'
                      : 'Jump straight into the action with one of three curated profiles.'}
                  </p>
                </div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                {quickChoices.map((item) => (
                  <button
                    key={`quick_${item.club.id}`}
                    type="button"
                    onClick={() => onSelectClub(item.club.id, leagueId)}
                    className="p-3.5 rounded-xl bg-[#080d11] hover:bg-[#17242c] border border-white/10 hover:border-[#b7ff4a] flex items-center justify-between gap-3 text-left cursor-pointer transition-colors"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <ClubCrest club={item.club} licenseMode={licenseMode} size={40} />
                      <div className="min-w-0">
                        <div className="text-[11px] text-[#00e5ff] font-medium">{item.tag}</div>
                        <div className="font-display font-bold text-sm text-white leading-tight">
                          {getClubDisplayName(item.club, licenseMode)}
                        </div>
                        <div className="text-[11px] font-mono-num text-slate-400">
                          {formatMoney(item.club.transferBudget)} · İtibar {item.club.reputation}
                        </div>
                      </div>
                    </div>
                    <span className="px-3 py-1.5 rounded-lg bg-[#b7ff4a] text-[#080d11] font-display font-bold text-xs shrink-0">
                      {tr ? 'Seç' : 'Go'}
                    </span>
                  </button>
                ))}
              </div>
            </section>
          );
        })()}

        {displayedEntries.length === 0 ? (
          <div className="rounded-xl bg-[#111b21] border border-white/10 p-10 text-center space-y-3">
            <p className="text-sm text-slate-300">
              {tr ? 'Arama kriterlerinize uygun kulüp bulunamadı.' : 'No clubs match your search filters.'}
            </p>
            <button
              type="button"
              onClick={resetFilters}
              className="px-4 py-2 rounded-lg bg-[#080d11] border border-white/15 text-xs font-semibold text-[#00e5ff] hover:border-[#00e5ff] cursor-pointer"
            >
              {tr ? 'Filtreleri Temizle' : 'Reset Filters'}
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {displayedEntries.map(({ club, leagueId: clubLeagueId, avgOvr }) => {
              const isActive = club.id === activeClubId;
              const repWarning = manager && club.reputation - manager.reputation > 15;
              const isFull = licenseMode === 'FULL_LICENSE';
              const isInactive =
                club.clubStatus === 'WITHDRAWN_RELEGATED' || club.clubStatus === 'RELEGATED_AMATEUR';
              const statusLabel =
                club.clubStatus === 'WITHDRAWN_RELEGATED'
                  ? tr
                    ? 'Ligden Çekildi / Düşürüldü'
                    : 'Withdrawn / Relegated'
                  : club.clubStatus === 'RELEGATED_AMATEUR'
                  ? tr
                    ? 'Amatör Lige Düşürüldü'
                    : 'Relegated to Amateur'
                  : null;
              const coachText =
                club.coachStatus === 'VACANT'
                  ? club.caretaker
                    ? tr
                      ? `Boşta (Geçici: ${club.caretaker})`
                      : `Vacant (Caretaker: ${club.caretaker})`
                    : tr
                    ? 'Boşta'
                    : 'Vacant'
                  : club.realCoach ?? null;

              return (
                <div
                  key={`${clubLeagueId}_${club.id}`}
                  className={`rounded-xl bg-[#111b21] border p-5 flex flex-col justify-between transition-colors ${
                    isActive
                      ? 'border-[#b7ff4a]'
                      : isInactive
                      ? 'border-red-500/35 bg-[#12161a]'
                      : 'border-white/10 hover:border-white/25'
                  }`}
                >
                  <div>
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-center gap-3.5 min-w-0">
                        <ClubCrest club={club} licenseMode={licenseMode} size={52} />
                        <div className="min-w-0">
                          {isGlobalFiltering && (
                            <div className="text-[10px] font-mono-num text-[#00e5ff] mb-0.5">
                              {getLeagueMeta(clubLeagueId).shortName}
                            </div>
                          )}
                          <h2 className="font-display font-bold text-base sm:text-lg text-white leading-tight break-words">
                            {getClubDisplayName(club, licenseMode)}
                          </h2>
                          <p className="text-xs text-slate-400 leading-snug mt-0.5 break-words">
                            {club.city} · {getStadiumDisplayName(club, licenseMode)}
                          </p>
                        </div>
                      </div>
                      <ClubKitSvg club={club} size={46} />
                    </div>

                    {isFull && (statusLabel || club.squadDataLimited) && (
                      <div className="mt-3 flex flex-wrap gap-1.5">
                        {statusLabel && (
                          <span className="px-2 py-0.5 rounded bg-red-500/15 border border-red-500/40 text-[10px] font-bold text-red-300">
                            {statusLabel}
                          </span>
                        )}
                        {club.squadDataLimited && !isInactive && (
                          <span className="px-2 py-0.5 rounded bg-amber-500/15 border border-amber-500/40 text-[10px] font-bold text-amber-300">
                            {tr
                              ? `Kadro verisi sınırlı (${club.players.length} oyuncu)`
                              : `Limited squad data (${club.players.length})`}
                          </span>
                        )}
                      </div>
                    )}

                    <div className="mt-5 grid grid-cols-3 gap-3 pt-4 border-t border-white/10 text-xs">
                      <div>
                        <div className="text-slate-400">{tr ? 'Kadro Ort.' : 'Squad OVR'}</div>
                        <div className="font-mono-num text-base font-bold text-[#b7ff4a] mt-0.5">
                          {club.players.length > 0 ? avgOvr : '–'}
                        </div>
                      </div>
                      <div>
                        <div className="text-slate-400">{tr ? 'Bütçe' : 'Budget'}</div>
                        <div className="font-mono-num text-sm font-semibold text-white mt-0.5">
                          {formatMoney(club.transferBudget)}
                        </div>
                      </div>
                      <div>
                        <div className="text-slate-400">{tr ? 'Maaş Tavanı' : 'Wage Cap'}</div>
                        <div className="font-mono-num text-sm font-semibold text-slate-200 mt-0.5">
                          {formatMoney(club.wageBudgetWeekly)}/hf
                        </div>
                      </div>
                    </div>

                    {isFull && coachText && (
                      <p className="mt-3 text-xs text-slate-300 flex flex-wrap items-center gap-1.5">
                        <span>
                          <span className="text-slate-400">{tr ? 'Teknik Direktör: ' : 'Coach: '}</span>
                          <span className={club.coachStatus === 'VACANT' ? 'text-amber-300 font-semibold' : 'text-white'}>
                            {coachText}
                          </span>
                        </span>
                        {club.coachStatus === 'INTERIM' && (
                          <span className="px-1.5 py-0.5 rounded bg-amber-500/15 border border-amber-500/40 text-[10px] font-bold text-amber-300 leading-none">
                            {tr ? 'Geçici' : 'Interim'}
                          </span>
                        )}
                      </p>
                    )}

                    <p className="mt-2.5 text-xs text-slate-300">
                      <span className="text-slate-400">{tr ? 'Hedef: ' : 'Goal: '}</span>
                      {club.boardExpectation}
                    </p>
                    {isFull && club.clubNote && (
                      <p className="mt-2 text-[11px] leading-relaxed text-amber-200/90 bg-amber-500/10 border border-amber-500/20 rounded-lg px-2.5 py-1.5">
                        {club.clubNote}
                      </p>
                    )}
                    {repWarning && (
                      <p className="mt-1.5 text-[11px] text-amber-300">
                        {tr
                          ? `Zorlu Yönetim: Kulüp prestiji (${club.reputation}) yüksek — baskı ağır olacak.`
                          : `High Pressure: Club reputation (${club.reputation}) demands immediate results.`}
                      </p>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={() => onSelectClub(club.id, clubLeagueId)}
                    className={`mt-5 w-full py-2.5 px-4 rounded-lg font-display font-bold text-sm flex items-center justify-center gap-2 transition-colors cursor-pointer ${
                      isActive
                        ? 'bg-[#b7ff4a] text-[#080d11]'
                        : 'bg-[#17242c] hover:bg-[#b7ff4a] hover:text-[#080d11] text-white'
                    }`}
                  >
                    {isActive && <Check className="w-4 h-4" />}
                    <span>
                      {isActive
                        ? tr
                          ? 'Seçili Kulüple Devam Et'
                          : 'Continue with Club'
                        : tr
                        ? 'Kulübü Devral'
                        : 'Take Over Club'}
                    </span>
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
