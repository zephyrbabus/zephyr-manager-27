import test from 'node:test';
import assert from 'node:assert/strict';
import { createClubsForLeague, generateRoundRobinFixtures } from './database';
import { computeStandings } from './hardcoreRules';
import { PlayerRole } from './types';

const VALID_ROLES = new Set<PlayerRole>([
  'GK', 'LB', 'LWB', 'CB', 'RB', 'RWB',
  'CDM', 'CM', 'LM', 'RM', 'CAM',
  'LW', 'RW', 'ST',
]);

const EXPECTED_COUNTS = [
  { id: 'PREMIER_LEAGUE' as const, clubs: 20, players: 541 },
  { id: 'EFL_CHAMPIONSHIP' as const, clubs: 24, players: 652 },
  { id: 'EREDIVISIE' as const, clubs: 18, players: 510 },
  { id: 'LIGA_PORTUGAL' as const, clubs: 18, players: 473 },
  { id: 'BELGIAN_PRO_LEAGUE' as const, clubs: 18, players: 620 },
];

test('5 European 2026/27 leagues match exact JSON club/player counts and contain zero null/NaN/0 or duplicate numbers', () => {
  for (const exp of EXPECTED_COUNTS) {
    const clubs = createClubsForLeague(exp.id);
    assert.equal(clubs.length, exp.clubs, `${exp.id} club count mismatch`);
    const totalPlayers = clubs.reduce((s, c) => s + c.players.length, 0);
    assert.equal(totalPlayers, exp.players, `${exp.id} player count mismatch`);

    for (const club of clubs) {
      assert.ok(
        club.totalValueEUR !== null &&
          club.totalValueEUR !== undefined &&
          Number.isFinite(club.totalValueEUR) &&
          club.totalValueEUR > 0,
        `${exp.id}/${club.id} invalid totalValueEUR: ${club.totalValueEUR}`
      );
      assert.ok(club.realName && club.realName.trim().length > 0, `${club.id} empty realName`);
      assert.ok(club.stadiumReal && club.stadiumReal.trim().length > 0, `${club.id} empty stadiumReal`);

      const shirtNumbers = new Set<number>();
      for (const p of club.players) {
        assert.ok(Number.isInteger(p.shirtNumber) && p.shirtNumber >= 1 && p.shirtNumber <= 99, `${club.id}/${p.realName} invalid shirtNumber ${p.shirtNumber}`);
        assert.ok(!shirtNumbers.has(p.shirtNumber), `${club.id} duplicate shirtNumber ${p.shirtNumber} (${p.realName})`);
        shirtNumbers.add(p.shirtNumber);

        assert.ok(VALID_ROLES.has(p.naturalRole), `${club.id}/${p.realName} invalid role ${p.naturalRole}`);
        assert.ok(Number.isInteger(p.age) && p.age >= 15 && p.age <= 45, `${club.id}/${p.realName} invalid age ${p.age}`);
        assert.ok(Number.isFinite(p.marketValue) && p.marketValue >= 100_000, `${club.id}/${p.realName} invalid marketValue ${p.marketValue}`);
        assert.ok(Number.isFinite(p.weeklyWage) && p.weeklyWage > 0, `${club.id}/${p.realName} invalid weeklyWage ${p.weeklyWage}`);
        assert.ok(Number.isFinite(p.ovr) && p.ovr >= 50 && p.ovr <= 99, `${club.id}/${p.realName} invalid ovr ${p.ovr}`);
        assert.ok(Number.isFinite(p.potential) && p.potential >= p.ovr && p.potential <= 99, `${club.id}/${p.realName} invalid potential ${p.potential}`);
        assert.equal(p.rawShirtNumber, undefined, `${club.id}/${p.realName} should not expose rawShirtNumber null`);
        assert.equal(p.rawPos, undefined, `${club.id}/${p.realName} should not expose rawPos null`);
        assert.equal(p.rawAge, undefined, `${club.id}/${p.realName} should not expose rawAge null`);
        assert.equal(p.rawValueEUR, undefined, `${club.id}/${p.realName} should not expose rawValueEUR null`);
      }
    }
  }
});

test('European 2026/27 normalization is strictly deterministic across repeated loads', () => {
  for (const exp of EXPECTED_COUNTS) {
    const a = createClubsForLeague(exp.id);
    const b = createClubsForLeague(exp.id);
    assert.equal(a.length, b.length);
    for (let i = 0; i < a.length; i++) {
      assert.equal(a[i].totalValueEUR, b[i].totalValueEUR);
      assert.equal(a[i].players.length, b[i].players.length);
      for (let j = 0; j < a[i].players.length; j++) {
        assert.equal(a[i].players[j].shirtNumber, b[i].players[j].shirtNumber);
        assert.equal(a[i].players[j].naturalRole, b[i].players[j].naturalRole);
        assert.equal(a[i].players[j].age, b[i].players[j].age);
        assert.equal(a[i].players[j].marketValue, b[i].players[j].marketValue);
        assert.equal(a[i].players[j].ovr, b[i].players[j].ovr);
      }
    }
  }
});

test('Kortrijk totalValueEUR is computed with €15M floor and 5 interim/caretaker coaches are flagged INTERIM', () => {
  const belClubs = createClubsForLeague('BELGIAN_PRO_LEAGUE');
  const kortrijk = belClubs.find((c) => c.id === 'bel_kor');
  assert.ok(kortrijk, 'Kortrijk not found');
  const kortrijkSum = kortrijk.players.reduce((s, p) => s + p.marketValue, 0);
  assert.equal(kortrijk.totalValueEUR, Math.max(15_000_000, kortrijkSum));
  assert.ok((kortrijk.totalValueEUR ?? 0) >= 15_000_000);

  const chp = createClubsForLeague('EFL_CHAMPIONSHIP');
  const ned = createClubsForLeague('EREDIVISIE');

  const expectedInterim = [
    { club: chp.find((c) => c.realName === 'Blackburn Rovers'), coach: 'Damien Johnson' },
    { club: chp.find((c) => c.realName === 'Bristol City'), coach: 'Louis Carey' },
    { club: chp.find((c) => c.realName === 'Norwich City'), coach: 'Ryan Garry' },
    { club: ned.find((c) => c.realName === 'Feyenoord'), coach: 'Sipke Hulshoff' },
    { club: ned.find((c) => c.realName === 'FC Utrecht'), coach: 'Mark Otten' },
  ];
  for (const item of expectedInterim) {
    assert.ok(item.club, `Interim club for ${item.coach} missing`);
    assert.equal(item.club.realCoach, item.coach);
    assert.equal(item.club.coachStatus, 'INTERIM');
  }
});

test('Fixtures and standings generate cleanly for all 5 European 2026/27 leagues', () => {
  for (const exp of EXPECTED_COUNTS) {
    const clubs = createClubsForLeague(exp.id);
    const fixtures = generateRoundRobinFixtures(clubs);
    assert.equal(fixtures.length, exp.clubs * (exp.clubs - 1));
    const standings = computeStandings(clubs, fixtures);
    assert.equal(standings.length, exp.clubs);
  }
});
