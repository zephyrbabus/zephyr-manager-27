import assert from 'node:assert/strict';
import test from 'node:test';
import { createClubsForLeague, generateRoundRobinFixtures } from './database';
import { computeStandings } from './hardcoreRules';
import { resolvePromotionAndRelegation } from './promotionRelegation';
import type { LeagueId } from './types';

function makeStandingsOrder(clubs: ReturnType<typeof createClubsForLeague>) {
  return computeStandings(clubs, []);
}

test('Turkish 4-tier pyramid promotion moves user from 3. Lig to 2. Lig and preserves exact club counts', () => {
  const tr3g2 = createClubsForLeague('TR_3_LIG_2');
  const karsiyaka = tr3g2.find((c) => c.id === 'tr3g2_ksk')!;
  // Make Karşıyaka #1 in standings by giving them a dominant played fixture against bottom club
  const bottom = tr3g2[tr3g2.length - 1];
  const standings = computeStandings(tr3g2, [
    {
      id: 'fix_top',
      week: 1,
      homeClubId: karsiyaka.id,
      awayClubId: bottom.id,
      played: true,
      homeGoals: 6,
      awayGoals: 0,
      homeXg: 3.1,
      awayXg: 0.2,
      homePossession: 64,
      homeShots: 18,
      awayShots: 3,
      events: [],
    },
  ]);

  assert.equal(standings[0].clubId, karsiyaka.id);

  const res = resolvePromotionAndRelegation({
    seasonNumber: 1,
    primaryLeagueId: 'TR_3_LIG_2',
    primaryClubs: tr3g2,
    primaryStandings: standings,
    worldLeagues: {},
    userClubId: karsiyaka.id,
    licenseMode: 'FULL_LICENSE',
  });

  // Karşıyaka promoted to TR_2_LIG_BEYAZ or TR_2_LIG_KIRMIZI
  assert.ok(
    res.nextLeagueId === 'TR_2_LIG_BEYAZ' || res.nextLeagueId === 'TR_2_LIG_KIRMIZI',
    `Expected promotion to 2. Lig, got ${res.nextLeagueId}`,
  );
  assert.ok(res.updatedPrimaryClubs.some((c) => c.id === karsiyaka.id));
  assert.equal(res.userMovement?.status, 'PROMOTED');
  assert.ok(res.userManagerRepDelta >= 3);
  assert.ok(
    res.inboxMessage &&
      (res.inboxMessage.subject.includes('Yükseldiniz') || res.inboxMessage.subject.includes('Bileti')),
  );

  // Exact team count preservation across every connected Turkish league
  const expectedCounts: Record<LeagueId, number> = {
    SUPER_LIG: 18,
    TR_1_LIG: 20,
    TR_2_LIG_BEYAZ: 18,
    TR_2_LIG_KIRMIZI: 18,
    TR_3_LIG_1: 18,
    TR_3_LIG_2: 18,
    TR_3_LIG_3: 18,
  } as Record<LeagueId, number>;

  for (const [lid, expected] of Object.entries(expectedCounts) as Array<[LeagueId, number]>) {
    if (lid === res.nextLeagueId) {
      assert.equal(res.updatedPrimaryClubs.length, expected, `${lid} primary count preserved`);
    } else {
      const snap: { clubs: typeof tr3g2 } | undefined = res.updatedWorldLeagues[lid];
      assert.ok(snap, `${lid} snapshot populated`);
      assert.equal(snap.clubs.length, expected, `${lid} world count preserved`);
    }
  }
});

test('Turkish 1. Lig relegation moves user down to 2. Lig and preserves 20 / 18 counts', () => {
  const tr1 = createClubsForLeague('TR_1_LIG');
  const bottomClub = tr1[tr1.length - 1];
  const leaderClub = tr1[0];
  // Play matches where bottomClub loses heavily and sits cleanly in 20th place
  const standings = computeStandings(tr1, [
    {
      id: 'tr1_rel_1',
      week: 1,
      homeClubId: leaderClub.id,
      awayClubId: bottomClub.id,
      played: true,
      homeGoals: 5,
      awayGoals: 0,
      homeXg: 3.4,
      awayXg: 0.3,
      homePossession: 65,
      homeShots: 20,
      awayShots: 2,
      events: [],
    },
    {
      id: 'tr1_rel_2',
      week: 2,
      homeClubId: tr1[1].id,
      awayClubId: bottomClub.id,
      played: true,
      homeGoals: 4,
      awayGoals: 0,
      homeXg: 2.8,
      awayXg: 0.4,
      homePossession: 60,
      homeShots: 16,
      awayShots: 4,
      events: [],
    },
  ]);
  const relegatedUser = standings[standings.length - 1];
  assert.equal(relegatedUser.clubId, bottomClub.id);

  const res = resolvePromotionAndRelegation({
    seasonNumber: 1,
    primaryLeagueId: 'TR_1_LIG',
    primaryClubs: tr1,
    primaryStandings: standings,
    worldLeagues: {},
    userClubId: relegatedUser.clubId,
    licenseMode: 'FULL_LICENSE',
  });

  assert.ok(
    res.nextLeagueId === 'TR_2_LIG_BEYAZ' || res.nextLeagueId === 'TR_2_LIG_KIRMIZI',
    `Expected relegation to 2. Lig, got ${res.nextLeagueId}`,
  );
  assert.equal(res.userMovement?.status, 'RELEGATED');
  assert.ok(res.userManagerRepDelta < 0);
  assert.equal(res.updatedPrimaryClubs.length, 18);
  assert.equal(res.updatedWorldLeagues.TR_1_LIG?.clubs.length, 20);
});

test('English 2-tier pyramid swaps Premier League bottom 3 with Championship top 2 + Play-Off winner', () => {
  const chpClubs = createClubsForLeague('EFL_CHAMPIONSHIP');
  const plClubs = createClubsForLeague('PREMIER_LEAGUE');
  const topChpClub = chpClubs[0];
  const runnerUp = chpClubs[1];

  const chpFixtures = [
    {
      id: 'chp_1',
      week: 1,
      homeClubId: topChpClub.id,
      awayClubId: runnerUp.id,
      played: true,
      homeGoals: 3,
      awayGoals: 1,
      homeXg: 2.2,
      awayXg: 0.9,
      homePossession: 55,
      homeShots: 14,
      awayShots: 6,
      events: [],
    },
  ];
  const chpStandings = computeStandings(chpClubs, chpFixtures);

  const res = resolvePromotionAndRelegation({
    seasonNumber: 2,
    primaryLeagueId: 'EFL_CHAMPIONSHIP',
    primaryClubs: chpClubs,
    primaryStandings: chpStandings,
    worldLeagues: {
      PREMIER_LEAGUE: {
        clubs: plClubs,
        fixtures: generateRoundRobinFixtures(plClubs),
      },
    },
    userClubId: topChpClub.id,
    licenseMode: 'FULL_LICENSE',
  });

  assert.equal(res.nextLeagueId, 'PREMIER_LEAGUE');
  assert.equal(res.updatedPrimaryClubs.length, 20);
  assert.equal(res.updatedWorldLeagues.EFL_CHAMPIONSHIP?.clubs.length, 24);
  assert.ok(res.updatedPrimaryClubs.some((c) => c.id === topChpClub.id));
  assert.equal(res.movements.length, 1);
  assert.equal(res.movements[0].promotedNames.length, 3);
  assert.equal(res.movements[0].relegatedNames.length, 3);
});

test('MLS closed 30-club 34-week division performs zero relegation swaps', () => {
  const mlsClubs = createClubsForLeague('MLS');
  const mlsStandings = makeStandingsOrder(mlsClubs);
  const res = resolvePromotionAndRelegation({
    seasonNumber: 1,
    primaryLeagueId: 'MLS',
    primaryClubs: mlsClubs,
    primaryStandings: mlsStandings,
    worldLeagues: {},
    userClubId: 'mls_mia',
    licenseMode: 'FULL_LICENSE',
  });

  assert.equal(res.nextLeagueId, 'MLS');
  assert.equal(res.updatedPrimaryClubs.length, 30);
  assert.equal(res.movements.length, 0);
  assert.equal(res.userMovement, null);
  assert.equal(res.inboxMessage, null);
});
