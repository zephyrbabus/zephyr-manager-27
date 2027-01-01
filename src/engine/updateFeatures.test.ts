import assert from 'node:assert/strict';
import test from 'node:test';
import {
  computeSeasonAwards,
  evaluateBoardAndFinanceStatus,
  getBudgetReallocationBounds,
  reallocateClubBudget,
  resolveFinancialCrisisChoice,
} from './boardAndFinanceRules';
import { simulateAiFixture } from './aiMatch';
import { createClubsForLeague, generateRoundRobinFixtures, getLeagueTotalWeeks } from './database';
import { getPlayerDisplayName, sanitizeNameValue } from './hardcoreRules';
import {
  advanceSeasonRollover,
  isSeasonFixturesComplete,
  runHolidaySimulation,
} from './megaCareerEngine';
import { ManagerProfile, Player, StaffMember } from './types';

function makeTestManager(): ManagerProfile {
  return {
    firstName: 'Fatih',
    lastName: 'Yılmaz',
    nationality: 'Türkiye',
    age: 42,
    personality: 'TACTICIAN',
    reputation: 72,
    wins: 10,
    matchesManaged: 18,
    trophies: 1,
    appearance: {
      skinTone: '#e8c1a0',
      hairStyle: 'SHORT',
      hairColor: '#1f2937',
      facialHair: 'NONE',
      glasses: false,
      outfit: 'SUIT',
    },
  };
}

test('Full-season holiday simulation produces realistic Golden Boot (>= 14 goals) and Ballon d Or inbox message', () => {
  const clubs = createClubsForLeague('SUPER_LIG');
  const fixtures = generateRoundRobinFixtures(clubs);
  const plClubs = createClubsForLeague('PREMIER_LEAGUE');
  const plFixtures = generateRoundRobinFixtures(plClubs);

  const staff: StaffMember[] = [
    {
      id: 'st_asst_test',
      name: 'Orhan Atik',
      role: 'ASSISTANT',
      nationality: 'TUR',
      age: 46,
      rating: 82,
      tacticalKnowledge: 84,
      weeklyWage: 12000,
      specialty: 'Taktik',
    },
  ];

  const res = runHolidaySimulation({
    config: {
      mode: 'END_OF_SEASON',
      days: 300,
      useCurrentTactics: true,
      transferPolicy: 'REJECT_ALL',
      returnOnJobOffer: false,
    },
    seasonNumber: 1,
    currentWeek: 1,
    leagueId: 'SUPER_LIG',
    clubs,
    fixtures,
    worldLeagues: {
      SUPER_LIG: { clubs, fixtures },
      PREMIER_LEAGUE: { clubs: plClubs, fixtures: plFixtures },
    },
    activeLeagues: ['SUPER_LIG', 'PREMIER_LEAGUE'],
    userClubId: clubs[0].id,
    tactics: null,
    staff,
    manager: makeTestManager(),
    licenseMode: 'FULL_LICENSE',
  });

  assert.equal(res.seasonNumber, 2);
  assert.equal(res.seasonHistoryAdded.length, 1);

  const hist = res.seasonHistoryAdded[0];
  assert.ok(
    hist.topScorerGoals >= 14,
    `Expected league Golden Boot winner to score >= 14 goals, got ${hist.topScorerGoals} (${hist.topScorerName})`
  );
  assert.ok(hist.awards, 'SeasonHistoryEntry must store awards summary');
  assert.ok(hist.awards.ballonDorTop3.length === 3);

  const awardsInbox = res.inboxMessages.find(
    (m) => m.category === 'SEASON' && m.subject.includes("BALLON D'OR")
  );
  assert.ok(awardsInbox, 'Ballon d Or awards inbox message must be delivered');
  assert.ok(!awardsInbox.body.includes('undefined'));
  assert.ok(res.worldLeagues?.PREMIER_LEAGUE?.fixtures.every((f) => !f.played));
});

test('computeSeasonAwards ranks Ballon d Or, Golden Boot, Golden Boy, Yashin, and Manager without undefined', () => {
  const trClubs = createClubsForLeague('SUPER_LIG');
  const trFixtures = generateRoundRobinFixtures(trClubs);
  // Seed realistic end-of-season goals on top attackers
  const starFwd = trClubs[0].players.find((p) => p.positionGroup === 'FWD') ?? trClubs[0].players[0];
  starFwd.goals = 28;
  starFwd.assists = 9;

  const youngTalent = trClubs[1].players.find((p) => p.age <= 21) ?? trClubs[1].players[2];
  youngTalent.age = 19;
  youngTalent.goals = 14;
  youngTalent.assists = 7;

  const { summary, inboxMessage } = computeSeasonAwards({
    seasonNumber: 1,
    seasonLabel: '2026-27',
    primaryLeagueId: 'SUPER_LIG',
    clubs: trClubs,
    fixtures: trFixtures,
    manager: makeTestManager(),
    userClubId: trClubs[0].id,
    licenseMode: 'FULL_LICENSE',
  });

  assert.equal(summary.ballonDorTop3.length, 3);
  assert.ok(summary.leagueGoldenBoot.goals !== undefined && summary.leagueGoldenBoot.goals >= 28);
  assert.ok(summary.goldenBoy.name.length > 0);
  assert.ok(summary.yashinTrophy.name.length > 0);
  assert.ok(summary.managerOfYear.name.length > 0);

  const serialized = JSON.stringify({ summary, inboxMessage });
  assert.ok(!serialized.includes('undefined'), 'Awards output must never contain "undefined"');
});

test('Board sacking, ultimatum, and financial crisis resolution update club and inbox properly', () => {
  const clubs = createClubsForLeague('SUPER_LIG');
  const club = { ...clubs[0], boardConfidence: 10, cashBalance: -5_000_000 };

  const sackedEval = evaluateBoardAndFinanceStatus({
    club,
    standingsRank: 17,
    totalClubs: clubs.length,
    matchesPlayedInLeague: 12,
    wonLastMatch: false,
    drewLastMatch: false,
    currentWeek: 12,
    licenseMode: 'FULL_LICENSE',
    managerName: 'Fatih Yılmaz',
  });
  assert.equal(sackedEval.isSacked, true);
  assert.ok(sackedEval.inboxMessages.some((m) => m.category === 'BOARD' && m.urgent));

  const crisisClub = { ...clubs[0], boardConfidence: 55, cashBalance: -4_500_000, transferBudget: 4_000_000 };
  const crisisEval = evaluateBoardAndFinanceStatus({
    club: crisisClub,
    standingsRank: 6,
    totalClubs: clubs.length,
    matchesPlayedInLeague: 10,
    wonLastMatch: true,
    drewLastMatch: false,
    currentWeek: 10,
    lastFinanceMeetingWeek: 1,
    licenseMode: 'FULL_LICENSE',
    managerName: 'Fatih Yılmaz',
  });
  assert.equal(crisisEval.isSacked, false);
  assert.equal(crisisEval.financialCrisisTriggered, true);
  assert.ok(crisisEval.inboxMessages.every((m) => m.category === 'BOARD'));

  const austerity = resolveFinancialCrisisChoice(crisisClub, 'AUSTERITY', 10, 'FULL_LICENSE');
  assert.ok(austerity.updatedClub.cashBalance > crisisClub.cashBalance);
  assert.ok(austerity.updatedClub.transferBudget < crisisClub.transferBudget);
  assert.ok(austerity.updatedClub.boardConfidence > crisisClub.boardConfidence);

  const loan = resolveFinancialCrisisChoice(crisisClub, 'EMERGENCY_LOAN', 10, 'FULL_LICENSE');
  assert.ok(loan.updatedClub.cashBalance > crisisClub.cashBalance);
  assert.ok(loan.updatedClub.boardConfidence < crisisClub.boardConfidence);

  const promise = resolveFinancialCrisisChoice(crisisClub, 'SPORTING_PROMISE', 10, 'FULL_LICENSE');
  assert.equal(promise.updatedClub.transferBudget, crisisClub.transferBudget);
  assert.equal(promise.moraleDelta, 3);
});

test('Budget reallocation preserves 52-week financial pool and respects committed wage floor', () => {
  const clubs = createClubsForLeague('PREMIER_LEAGUE');
  const club = clubs[0];
  const bounds = getBudgetReallocationBounds(club);
  assert.ok(bounds.committedWeeklyWages > 0);
  assert.ok(bounds.maxTransferBudget > 0);

  const shifted = reallocateClubBudget(club, bounds.maxTransferBudget);
  assert.equal(shifted.valid, true);
  assert.ok(shifted.nextWageBudgetWeekly >= bounds.minWageBudgetWeekly);
  assert.equal(shifted.transferBudget, shifted.nextTransferBudget);
  assert.equal(shifted.wageBudgetWeekly, shifted.nextWageBudgetWeekly);
});

test('sanitizeNameValue and getPlayerDisplayName strip undefined/null tokens', () => {
  assert.equal(sanitizeNameValue('undefined Yılmaz', 'Menajer'), 'Yılmaz');
  assert.equal(sanitizeNameValue('null', 'Fallback'), 'Fallback');
  assert.equal(sanitizeNameValue('undefined undefined', 'Oyuncu #7'), 'Oyuncu #7');

  const dirtyPlayer: Player = {
    ...createClubsForLeague('SUPER_LIG')[0].players[0],
    realName: 'undefined Kerem',
    fictionalName: 'undefined Aktürkoğlu',
  };
  assert.equal(getPlayerDisplayName(dirtyPlayer, 'FULL_LICENSE'), 'Kerem');
  assert.equal(getPlayerDisplayName(dirtyPlayer, 'NO_DATA'), 'Aktürkoğlu');
});

test('Unemployed manager Week 34/34 finishes cleanly and rolls over to 2027-28 without null club crashes', () => {
  const clubs = createClubsForLeague('SUPER_LIG');
  const totalWeeks = getLeagueTotalWeeks('SUPER_LIG', clubs.length);
  const fixtures = generateRoundRobinFixtures(clubs);

  assert.equal(isSeasonFixturesComplete(1, totalWeeks, fixtures), false);
  assert.equal(isSeasonFixturesComplete(totalWeeks, totalWeeks, fixtures), false);

  // Simulate all matches including Week 34/34
  const finishedFixtures = fixtures.map((f) => simulateAiFixture(f, clubs).fixture);
  assert.equal(isSeasonFixturesComplete(totalWeeks, totalWeeks, finishedFixtures), true);
  assert.equal(isSeasonFixturesComplete(totalWeeks + 1, totalWeeks, finishedFixtures), true);

  const rollover = advanceSeasonRollover({
    seasonNumber: 1,
    leagueId: 'SUPER_LIG',
    clubs,
    fixtures: finishedFixtures,
    userClubId: null,
    manager: makeTestManager(),
    licenseMode: 'FULL_LICENSE',
  });

  assert.equal(rollover.careerCompleted, false);
  assert.equal(rollover.nextSeasonNumber, 2);
  assert.equal(rollover.nextSeasonLabel, '2027-28');
  assert.equal(rollover.historyEntry.clubId, null);
  assert.equal(rollover.historyEntry.clubName, 'Kulüpsüz');
  assert.ok(rollover.historyEntry.championName.length > 0);
  assert.ok(rollover.awardsSummary.ballonDorTop3.length === 3);
  assert.ok(rollover.updatedClubs.length === clubs.length);
  assert.ok(rollover.nextFixtures.length > 0);
  assert.ok(rollover.nextFixtures.every((f) => !f.played));
  assert.ok(rollover.inboxMessage.body.includes('2027-28'));
  assert.ok(!JSON.stringify(rollover.historyEntry).includes('undefined'));
});

