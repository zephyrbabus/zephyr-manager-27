import assert from 'node:assert/strict';
import test from 'node:test';
import {
  ALL_LEAGUE_IDS,
  createClubsForLeague,
  createTransferMarketPool,
  generateAllLeagueScoutPool,
} from './database';
import { filterTransferMarket, isDerbyFixture } from './hardcoreRules';
import { createExpandedStaffMarketPool, createResearchedClubStaff } from './staffDatabase';
import { assembleGlobalEuropeanCatalog, buildInitialNationalTeams } from './tournamentsData';
import { MarketListing } from './types';

test('All 18 leagues load 350 clubs and >=6000 unique 2026-27 players with zero duplicates', () => {
  assert.equal(ALL_LEAGUE_IDS.length, 18);

  const seenPlayers = new Map<string, string>();
  const seenPlayerIds = new Set<string>();
  let totalClubs = 0;
  let totalPlayers = 0;

  for (const lid of ALL_LEAGUE_IDS) {
    const clubs = createClubsForLeague(lid);
    totalClubs += clubs.length;
    const isJsonTurkishLeague =
      lid === 'SUPER_LIG' ||
      lid === 'TR_1_LIG' ||
      lid === 'TR_2_LIG_BEYAZ' ||
      lid === 'TR_2_LIG_KIRMIZI' ||
      lid === 'TR_3_LIG_1' ||
      lid === 'TR_3_LIG_2' ||
      lid === 'TR_3_LIG_3';
    const isJsonLeague =
      isJsonTurkishLeague ||
      lid === 'PREMIER_LEAGUE' ||
      lid === 'EFL_CHAMPIONSHIP' ||
      lid === 'EREDIVISIE' ||
      lid === 'LIGA_PORTUGAL' ||
      lid === 'BELGIAN_PRO_LEAGUE' ||
      lid === 'LA_LIGA' ||
      lid === 'SERIE_A' ||
      lid === 'BUNDESLIGA' ||
      lid === 'LIGUE_1' ||
      lid === 'MLS' ||
      lid === 'SAUDI_PRO_LEAGUE';
    if (lid === 'BELGIAN_PRO_LEAGUE') {
      assert.equal(clubs.length, 18, 'Belgian Pro League 2026-27 has 18 clubs');
    }
    if (lid === 'MLS') {
      assert.equal(clubs.length, 30, 'MLS 2026-27 has 30 clubs');
    }
    if (lid === 'SAUDI_PRO_LEAGUE') {
      assert.equal(clubs.length, 18, 'Saudi Pro League 2026-27 has 18 clubs');
    }
    if (lid === 'TR_3_LIG_1' || lid === 'TR_3_LIG_2' || lid === 'TR_3_LIG_3') {
      assert.equal(clubs.length, 18, `${lid} 2026-27 has 18 clubs`);
    }
    for (const club of clubs) {
      if (!(isJsonTurkishLeague && club.squadDataLimited)) {
        assert.ok(club.players.length >= 16, `${club.id} should have at least 16 players`);
      }
      for (const player of club.players) {
        totalPlayers++;
        assert.ok(
          !seenPlayerIds.has(player.id),
          `Duplicate player id ${player.id} in ${club.id}`
        );
        seenPlayerIds.add(player.id);
        if (isJsonLeague) {
          assert.ok(
            player.realName.trim().length > 1 && !/\bundefined\b|\bnull\b/i.test(player.realName),
            `Invalid JSON realName ${player.realName} in ${club.id}`
          );
        } else {
          assert.ok(
            !/^[A-Z]\.\s|undefined/.test(player.realName) && !/-[A-Z0-9]+$/.test(player.realName),
            `Invalid realName ${player.realName} in ${club.id}`
          );
        }
        if (!isJsonLeague) {
          const existing = seenPlayers.get(player.realName);
          assert.equal(existing, undefined, `Duplicate player ${player.realName} in ${club.id} and ${existing}`);
          seenPlayers.set(player.realName, `${lid}:${club.id}`);
        }
      }
    }
  }

  assert.equal(totalClubs, 350);
  assert.ok(totalPlayers >= 6000);
});

test('European catalog has 108 unique cup teams (36 UCL + 36 UEL + 36 UECL) and zero player duplicates', () => {
  const superLig = createClubsForLeague('SUPER_LIG');
  const catalog = assembleGlobalEuropeanCatalog({}, 'SUPER_LIG', superLig);

  assert.equal(catalog.uclIds.length, 36);
  assert.equal(catalog.uelIds.length, 36);
  assert.equal(catalog.ueclIds.length, 36);

  const uniqueCupIds = new Set([...catalog.uclIds, ...catalog.uelIds, ...catalog.ueclIds]);
  assert.equal(uniqueCupIds.size, 108);

  const seen = new Map<string, string>();
  const seenIds = new Set<string>();
  for (const club of catalog.allClubs) {
    const isJsonEuroClub =
      club.leagueId === 'SUPER_LIG' ||
      club.leagueId === 'TR_1_LIG' ||
      club.leagueId === 'TR_2_LIG_BEYAZ' ||
      club.leagueId === 'TR_2_LIG_KIRMIZI' ||
      club.leagueId === 'TR_3_LIG_1' ||
      club.leagueId === 'TR_3_LIG_2' ||
      club.leagueId === 'TR_3_LIG_3' ||
      club.leagueId === 'PREMIER_LEAGUE' ||
      club.leagueId === 'EFL_CHAMPIONSHIP' ||
      club.leagueId === 'EREDIVISIE' ||
      club.leagueId === 'LIGA_PORTUGAL' ||
      club.leagueId === 'BELGIAN_PRO_LEAGUE' ||
      club.leagueId === 'LA_LIGA' ||
      club.leagueId === 'SERIE_A' ||
      club.leagueId === 'BUNDESLIGA' ||
      club.leagueId === 'LIGUE_1' ||
      club.leagueId === 'MLS' ||
      club.leagueId === 'SAUDI_PRO_LEAGUE';
    for (const player of club.players) {
      assert.ok(!seenIds.has(player.id), `Duplicate Euro player id ${player.id} in ${club.id}`);
      seenIds.add(player.id);
      if (isJsonEuroClub) {
        assert.ok(
          player.realName.trim().length > 1 && !/\bundefined\b|\bnull\b/i.test(player.realName),
          `Invalid Euro JSON realName ${player.realName} in ${club.id}`
        );
      } else {
        assert.ok(
          !/^[A-Z]\.\s|undefined/.test(player.realName) && !/-[A-Z0-9]+$/.test(player.realName),
          `Invalid Euro realName ${player.realName} in ${club.id}`
        );
      }
      if (!isJsonEuroClub) {
        const existing = seen.get(player.realName);
        assert.equal(existing, undefined, `Duplicate Euro player ${player.realName} in ${club.id} and ${existing}`);
        seen.set(player.realName, club.id);
      }
    }
  }
});

test('National teams, coaching staff, and transfer market pool are clean and duplicate-free', () => {
  const nations = buildInitialNationalTeams();
  assert.equal(nations.length, 32);
  for (const nation of nations) {
    const perTeam = new Set<string>();
    for (const player of nation.players) {
      assert.ok(
        !/^[A-Z]\.\s|undefined/.test(player.realName) && !/-[A-Z0-9]+$/.test(player.realName),
        `Invalid national realName ${player.realName} in ${nation.id}`
      );
      assert.ok(!perTeam.has(player.realName), `Duplicate in nation ${nation.id}: ${player.realName}`);
      perTeam.add(player.realName);
    }
  }

  for (const lid of ALL_LEAGUE_IDS) {
    const clubs = createClubsForLeague(lid);
    for (const club of clubs) {
      const staff = createResearchedClubStaff(club.id, club.reputation, lid);
      assert.equal(staff.length, 5);
      for (const member of staff) {
        assert.ok(!/-[A-Z0-9]+$/.test(member.name), `Tag suffix in staff ${member.name}`);
      }
    }
  }

  for (const member of createExpandedStaffMarketPool()) {
    assert.ok(!/-[A-Z0-9]+$/.test(member.name), `Tag suffix in market staff ${member.name}`);
  }

  const market = createTransferMarketPool('SUPER_LIG');
  assert.ok(market.length >= 35);
});

test('Scouted cross-league player injected into transfer market matches filterTransferMarket & derbies cover all top leagues', () => {
  const superLig = createClubsForLeague('SUPER_LIG');
  const pool = generateAllLeagueScoutPool(superLig, 'SUPER_LIG');
  const lamine = pool.find((entry) => entry.player.realName === 'Lamine Yamal');
  assert.ok(lamine, 'Lamine Yamal should be present in 13-league scout pool');

  const injected: MarketListing = {
    clubId: lamine.clubId,
    clubName: lamine.clubName,
    listingType: 'TRANSFER',
    player: lamine.player,
  };

  const matchedByName = filterTransferMarket(
    [injected],
    {
      listingType: 'ALL',
      query: 'Lamine Yamal',
      role: 'ALL',
      minOvr: 0,
      maxAge: 40,
      maxPrice: 0,
      minPotential: 0,
      sortBy: 'OVR_DESC',
    },
    superLig,
    'FULL_LICENSE'
  );
  assert.equal(matchedByName.length, 1);

  const matchedByClub = filterTransferMarket(
    [injected],
    {
      listingType: 'ALL',
      query: lamine.clubName,
      role: 'ALL',
      minOvr: 0,
      maxAge: 40,
      maxPrice: 0,
      minPotential: 0,
      sortBy: 'OVR_DESC',
    },
    superLig,
    'FULL_LICENSE'
  );
  assert.equal(matchedByClub.length, 1);

  assert.equal(isDerbyFixture('fra_psg', 'fra_om'), 'Le Classique');
  assert.equal(isDerbyFixture('ned_aja', 'ned_fey'), 'De Klassieker');
  assert.equal(isDerbyFixture('por_slb', 'por_fcp'), 'O Clássico');
  assert.equal(isDerbyFixture('bel_bru', 'bel_and'), 'De Topper (Belçika Klasik)');
  assert.equal(isDerbyFixture('ksa_hil', 'ksa_nas'), 'Riyad Derbisi');
  assert.equal(isDerbyFixture('mls_lafc', 'mls_lag'), 'El Tráfico (LA Derbisi)');
  assert.equal(isDerbyFixture('tr3g2_ksk', 'tr3g2_alt'), 'İzmir 3. Lig Derbisi');
});
