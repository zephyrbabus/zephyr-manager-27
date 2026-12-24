import assert from 'node:assert/strict';
import test from 'node:test';
import {
  ALL_LEAGUE_IDS,
  createClubsForLeague,
  generateRoundRobinFixtures,
} from './database';
import { computeStandings } from './hardcoreRules';
import { LeagueId, PlayerRole } from './types';

const VALID_ROLES = new Set<PlayerRole>([
  'GK', 'LB', 'LWB', 'CB', 'RB', 'RWB',
  'CDM', 'CM', 'LM', 'RM', 'CAM',
  'LW', 'RW', 'ST',
]);

const EXPECTED_6_LEAGUES: Array<{
  id: LeagueId;
  clubs: number;
  players: number;
  fixtures: number;
  minAvgValue: number;
  maxAvgValue: number;
}> = [
  { id: 'LA_LIGA', clubs: 20, players: 572, fixtures: 380, minAvgValue: 2_000_000, maxAvgValue: 25_000_000 },
  { id: 'SERIE_A', clubs: 20, players: 571, fixtures: 380, minAvgValue: 2_000_000, maxAvgValue: 20_000_000 },
  { id: 'BUNDESLIGA', clubs: 18, players: 500, fixtures: 306, minAvgValue: 2_000_000, maxAvgValue: 20_000_000 },
  { id: 'LIGUE_1', clubs: 18, players: 527, fixtures: 306, minAvgValue: 1_500_000, maxAvgValue: 18_000_000 },
  { id: 'MLS', clubs: 30, players: 836, fixtures: 510, minAvgValue: 500_000, maxAvgValue: 6_000_000 },
  { id: 'SAUDI_PRO_LEAGUE', clubs: 18, players: 700, fixtures: 306, minAvgValue: 400_000, maxAvgValue: 8_000_000 },
];

test('6 new 2026-27 leagues import exact club/player counts, unique shirts, and zero null/NaN/€0 values', () => {
  for (const exp of EXPECTED_6_LEAGUES) {
    const clubs = createClubsForLeague(exp.id);
    assert.equal(clubs.length, exp.clubs, `${exp.id} club count`);

    let totalPlayers = 0;
    let totalValue = 0;
    const clubIds = new Set<string>();
    const playerIds = new Set<string>();

    for (const club of clubs) {
      assert.ok(!clubIds.has(club.id), `duplicate club id ${club.id}`);
      clubIds.add(club.id);

      assert.ok(club.realName && club.realName.trim().length > 0, `${club.id} realName`);
      assert.ok(
        typeof club.totalValueEUR === 'number' && Number.isFinite(club.totalValueEUR) && club.totalValueEUR > 0,
        `${club.id} totalValueEUR must be positive number`
      );
      assert.ok(
        club.realCoach === undefined || club.realCoach === null || club.realCoach.trim().length > 0,
        `${club.id} realCoach`
      );

      const shirtNumbers = new Set<number>();
      for (const p of club.players) {
        totalPlayers++;
        assert.ok(!playerIds.has(p.id), `duplicate player id ${p.id}`);
        playerIds.add(p.id);

        assert.ok(p.realName && !/\bundefined\b|\bnull\b/i.test(p.realName), `${club.id} invalid realName`);
        assert.ok(p.fictionalName && p.fictionalName.trim().length > 0, `${club.id} fictionalName`);
        assert.ok(VALID_ROLES.has(p.naturalRole), `${club.id} invalid role ${p.naturalRole} for ${p.realName}`);
        assert.ok(Number.isInteger(p.age) && p.age >= 15 && p.age <= 45, `${club.id} invalid age ${p.age}`);
        assert.ok(
          Number.isInteger(p.shirtNumber) && p.shirtNumber >= 1 && p.shirtNumber <= 99,
          `${club.id} invalid shirtNumber ${p.shirtNumber}`
        );
        assert.ok(
          !shirtNumbers.has(p.shirtNumber),
          `${exp.id}:${club.id} duplicate shirtNumber #${p.shirtNumber} (${p.realName})`
        );
        shirtNumbers.add(p.shirtNumber);

        assert.ok(
          Number.isFinite(p.marketValue) && p.marketValue >= 100_000,
          `${exp.id}:${club.id}:${p.realName} marketValue must be >= €100k, got ${p.marketValue}`
        );
        assert.ok(Number.isFinite(p.weeklyWage) && p.weeklyWage > 0, `${club.id} invalid wage`);
        assert.ok(Number.isFinite(p.ovr) && p.ovr >= 50 && p.ovr <= 95, `${club.id} invalid ovr ${p.ovr}`);
        totalValue += p.marketValue;
      }
    }

    assert.equal(totalPlayers, exp.players, `${exp.id} player count`);
    const avgVal = totalValue / totalPlayers;
    assert.ok(
      avgVal >= exp.minAvgValue && avgVal <= exp.maxAvgValue,
      `${exp.id} avg market value €${Math.round(avgVal)} outside realistic band [${exp.minAvgValue}, ${exp.maxAvgValue}]`
    );

    // Fixture & standings sanity
    const fixtures = generateRoundRobinFixtures(clubs);
    assert.equal(fixtures.length, exp.fixtures, `${exp.id} fixtures`);
    const standings = computeStandings(clubs, fixtures);
    assert.equal(standings.length, exp.clubs, `${exp.id} standings`);
  }
});

test('Normalization across the 6 new leagues is strictly deterministic', () => {
  for (const exp of EXPECTED_6_LEAGUES) {
    const runA = createClubsForLeague(exp.id);
    const runB = createClubsForLeague(exp.id);
    assert.equal(runA.length, runB.length);
    for (let i = 0; i < runA.length; i++) {
      assert.equal(runA[i].id, runB[i].id);
      assert.equal(runA[i].totalValueEUR, runB[i].totalValueEUR);
      assert.equal(runA[i].players.length, runB[i].players.length);
      for (let j = 0; j < runA[i].players.length; j++) {
        const a = runA[i].players[j];
        const b = runB[i].players[j];
        assert.equal(a.shirtNumber, b.shirtNumber);
        assert.equal(a.naturalRole, b.naturalRole);
        assert.equal(a.age, b.age);
        assert.equal(a.marketValue, b.marketValue);
        assert.equal(a.ovr, b.ovr);
      }
    }
  }
});

test('Interim and caretaker coaches in MLS (6) and Saudi Pro League (1) are flagged INTERIM with clean names', () => {
  const mlsClubs = createClubsForLeague('MLS');
  const expectedMlsInterim: Array<[string, string]> = [
    ['Austin FC', 'Davy Arnaud'],
    ['CF Montréal', 'Philippe Eullaffroy'],
    ['Columbus Crew', 'Laurent Courtois'],
    ['Los Angeles FC', 'Xavi Tamarit'],
    ['Orlando City', 'Martín Perelman'],
    ['Philadelphia Union', 'Ryan Richter'],
  ];

  const mlsInterimFound = mlsClubs.filter((c) => c.coachStatus === 'INTERIM');
  assert.equal(mlsInterimFound.length, 6, 'MLS must have 6 interim coaches');
  for (const [clubName, coachName] of expectedMlsInterim) {
    const club = mlsClubs.find((c) => c.realName === clubName);
    assert.ok(club, `MLS club ${clubName} exists`);
    assert.equal(club.coachStatus, 'INTERIM', `${clubName} should be INTERIM`);
    assert.equal(club.realCoach, coachName, `${clubName} coach suffix should be stripped`);
  }

  const ksaClubs = createClubsForLeague('SAUDI_PRO_LEAGUE');
  const ksaInterimFound = ksaClubs.filter((c) => c.coachStatus === 'INTERIM');
  assert.equal(ksaInterimFound.length, 1, 'Saudi Pro League must have 1 caretaker coach');
  const faisaly = ksaClubs.find((c) => c.realName === 'Al Faisaly');
  assert.ok(faisaly, 'Al Faisaly exists');
  assert.equal(faisaly.coachStatus, 'INTERIM');
  assert.equal(faisaly.realCoach, 'Mohamed Dahmane');
});

test('All 18 leagues combined expose 350 clubs and zero invalid numeric fields', () => {
  assert.equal(ALL_LEAGUE_IDS.length, 18);
  let totalClubs = 0;
  let totalPlayers = 0;
  for (const lid of ALL_LEAGUE_IDS) {
    const clubs = createClubsForLeague(lid);
    totalClubs += clubs.length;
    for (const c of clubs) {
      for (const p of c.players) {
        totalPlayers++;
        assert.ok(Number.isFinite(p.ovr) && p.ovr > 0, `${lid}:${c.id}:${p.id} ovr`);
        assert.ok(Number.isFinite(p.age) && p.age > 0, `${lid}:${c.id}:${p.id} age`);
        assert.ok(Number.isFinite(p.marketValue) && p.marketValue > 0, `${lid}:${c.id}:${p.id} marketValue`);
        assert.ok(Number.isFinite(p.weeklyWage) && p.weeklyWage > 0, `${lid}:${c.id}:${p.id} weeklyWage`);
      }
    }
  }
  assert.equal(totalClubs, 350);
  assert.ok(totalPlayers > 9000);
});

test('Ligue 1 promoted 2026-27 clubs preserve IDs and fictional names', () => {
  const l1 = createClubsForLeague('LIGUE_1');
  const leMans = l1.find((c) => c.id === 'fra_sdr');
  const troyes = l1.find((c) => c.id === 'fra_fcn');
  assert.ok(leMans && leMans.realName === 'Le Mans FC' && leMans.fictionalName === 'Champagne Reims');
  assert.ok(troyes && troyes.realName === 'ES Troyes AC' && troyes.fictionalName === 'Loire Canaris');
});
