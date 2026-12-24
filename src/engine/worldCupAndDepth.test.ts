import assert from 'node:assert/strict';
import test from 'node:test';
import {
  computeTicketRevenueAndFanDelta,
  estimateScoutPotentialUncertainty,
  generateYouthAcademyProspects,
  getAvailableSponsorOffers,
  promoteYouthProspect,
} from './clubDepthEngine';
import { createClubsForLeague } from './database';
import { calculateTacticalStrength, evaluateTransferOffer, getRoleCompatibility } from './hardcoreRules';
import { createEmptyHeatMapData, recordHeatPoint } from './matchAnalysis';
import { CURRENT_SCHEMA_VERSION, migrateSavedCareer, validateImportBackupPayload } from './saveMigration';
import { TransferNegotiation } from './types';
import {
  advanceWorldCupMatchday,
  computeWorldCupGroupStandings,
  createWorldCupState,
  DEFAULT_WORLD_CUP_2026_RULES,
  generateNationalManagerOffers,
  getEligibleNationalPool,
  rankWorldCupThirdPlaceTeams,
} from './worldCupEngine';

test('saveMigration: v7 kaydı veri kaybetmeden v8 şemasına yükseltilir', () => {
  const legacy = {
    schemaVersion: 7,
    seasonNumber: 3,
    clubs: [{ id: 'gs', realName: 'Galatasaray' }],
    fixtures: [],
    currentWeek: 12,
  };
  const { payload, migratedFrom, migratedTo } = migrateSavedCareer(legacy);
  assert.equal(migratedFrom, 7);
  assert.equal(migratedTo, CURRENT_SCHEMA_VERSION);
  assert.equal(payload.schemaVersion, 8);
  assert.equal(payload.careerMode, 'MANAGER');
  assert.equal(payload.seasonNumber, 3);
  assert.equal(payload.ticketPriceEur, 32);
  assert.deepEqual(payload.youthAcademy, []);
});

test('saveMigration: bozuk JSON yedeği güvenli şekilde reddeder', () => {
  assert.equal(validateImportBackupPayload('').valid, false);
  assert.equal(validateImportBackupPayload('{broken').valid, false);
  assert.equal(validateImportBackupPayload('{"clubs":[]}').valid, false);
  const ok = validateImportBackupPayload('{"clubs":[{"id":"gs"}],"fixtures":[]}');
  assert.equal(ok.valid, true);
});

test('World Cup 2026: 48 takım, 12 grup, 104 maç tam akışla şampiyon belirler', () => {
  let wc = createWorldCupState(1, DEFAULT_WORLD_CUP_2026_RULES);
  assert.equal(wc.teams.length, 48);
  assert.equal(Object.keys(wc.groupAssignments).length, 12);
  assert.equal(wc.fixtures.length, 72); // 12 * 6 group matches
  assert.equal(wc.teams[0].players.length, 26);

  // Advance MD 1, 2, 3 -> triggers ROUND_OF_32
  wc = advanceWorldCupMatchday(wc);
  assert.equal(wc.phase, 'GROUPS');
  assert.equal(wc.currentMatchday, 2);

  wc = advanceWorldCupMatchday(wc);
  assert.equal(wc.currentMatchday, 3);

  wc = advanceWorldCupMatchday(wc);
  assert.equal(wc.phase, 'ROUND_OF_32');
  assert.equal(wc.qualifiedThirdTeamIds.length, 8);
  assert.equal(wc.fixtures.filter((f) => f.stage === 'ROUND_OF_32').length, 16);

  const standings = computeWorldCupGroupStandings(wc);
  const thirds = rankWorldCupThirdPlaceTeams(standings, wc.teams);
  assert.equal(thirds.length, 12);

  // Advance R32 -> R16 -> QF -> SF -> FINAL -> COMPLETED
  wc = advanceWorldCupMatchday(wc);
  assert.equal(wc.phase, 'R16');
  wc = advanceWorldCupMatchday(wc);
  assert.equal(wc.phase, 'QF');
  wc = advanceWorldCupMatchday(wc);
  assert.equal(wc.phase, 'SF');
  wc = advanceWorldCupMatchday(wc);
  assert.equal(wc.phase, 'FINAL');
  wc = advanceWorldCupMatchday(wc);
  assert.equal(wc.phase, 'COMPLETED');

  // Exact 2026 48-team FIFA World Cup match count: 72 + 16 + 8 + 4 + 2 + 1 + 1 = 104
  assert.equal(wc.fixtures.length, 104);
  assert.ok(wc.championTeamId);
  assert.ok(wc.runnerUpTeamId);
  assert.ok(wc.thirdPlaceTeamId);
  assert.notEqual(wc.championTeamId, wc.runnerUpTeamId);
});

test('National manager offers and 26-man pool pull eligible players from leagues', () => {
  const clubs = createClubsForLeague('SUPER_LIG');
  const wc = createWorldCupState(1, DEFAULT_WORLD_CUP_2026_RULES);
  const offers = generateNationalManagerOffers(78, 'SUPER_LIG', wc.teams, 42);
  assert.equal(offers.length, 3);

  const turTeam = wc.teams.find((t) => t.code === 'TUR');
  assert.ok(turTeam);
  const pool = getEligibleNationalPool('TUR', clubs, turTeam);
  assert.ok(pool.length >= 26);
});

test('Transfer negotiation evaluates swap player valuation, sell-on percentage, and release clause', () => {
  const clubs = createClubsForLeague('SUPER_LIG');
  const buyerClub = clubs[0];
  const sellerClub = clubs[1];
  const target = sellerClub.players[0];
  const swapCandidate = buyerClub.players.find((p) => p.positionGroup !== 'GK') ?? buyerClub.players[1];

  const neg: TransferNegotiation = {
    targetPlayer: target,
    sellingClubId: sellerClub.id,
    listingType: 'TRANSFER',
    askingPrice: Math.round(target.marketValue * 1.3),
    currentOffer: target.marketValue,
    offeredWage: target.weeklyWage,
    round: 1,
    maxRounds: 4,
    status: 'OPEN',
    clubMessage: '',
  };

  // Round 1 with swap + sellOnPct lowers need for pure cash
  const afterR1 = evaluateTransferOffer(neg, Math.round(target.marketValue * 0.9), target.weeklyWage, 80_000_000, 10_000_000, 100_000, 'NEGOTIATOR', {
    swapPlayer: swapCandidate,
    sellOnPct: 20,
    releaseClause: Math.round(target.marketValue * 1.9),
    goalBonus: 8000,
  });
  assert.equal(afterR1.status, 'COUNTERED');
  assert.equal(afterR1.swapPlayerId, swapCandidate.id);
  assert.equal(afterR1.sellOnPct, 20);
  assert.ok((afterR1.swapPlayerValuation ?? 0) > 0);

  // Round 2 matching asking price with swap + sellOn completes deal
  const afterR2 = evaluateTransferOffer(afterR1, afterR1.askingPrice, Math.round(target.weeklyWage * 1.2), 180_000_000, 10_000_000, 100_000, 'NEGOTIATOR', {
    swapPlayer: swapCandidate,
    sellOnPct: 20,
    releaseClause: Math.round(target.marketValue * 1.9),
    goalBonus: 8000,
  });
  assert.equal(afterR2.status, 'ACCEPTED');
});

test('Club depth: Youth Academy, Scout uncertainty range, secondary role familiarity, sponsors, and heat map grid', () => {
  const clubs = createClubsForLeague('SUPER_LIG');
  const club = clubs[0];
  const prospects = generateYouthAcademyProspects(club, 82, 1, 7);
  assert.equal(prospects.length, 4);
  const promoted = promoteYouthProspect(club, prospects[0], 7);
  assert.equal(promoted.realName, prospects[0].name);
  assert.equal(promoted.age, prospects[0].age);

  const uncHigh = estimateScoutPotentialUncertainty(86, 91, 1);
  const uncLow = estimateScoutPotentialUncertainty(86, 62, 1);
  assert.ok(uncHigh.max - uncHigh.min <= uncLow.max - uncLow.min);
  assert.ok(uncHigh.confidencePct > uncLow.confidencePct);

  assert.equal(getRoleCompatibility('LW', 'RW', ['RW']), 0.94);
  assert.ok(calculateTacticalStrength(club, {
    formation: '4-3-3',
    mentality: 'BALANCED',
    pressing: 'MEDIUM',
    tempo: 'NORMAL',
    defensiveLine: 55,
    slots: club.players.slice(0, 11).map((p, idx) => ({
      slotIndex: idx,
      role: p.naturalRole,
      x: 0,
      z: 0,
      playerId: p.id,
    })),
    benchPlayerIds: [],
  }).overall > 50);

  const offers = getAvailableSponsorOffers(club.reputation);
  assert.ok(offers.length >= 2);
  const gate = computeTicketRevenueAndFanDelta(club, 35, true);
  assert.ok(gate.gateRevenue > 0 && gate.attendance > 0);

  const hm = createEmptyHeatMapData();
  const idx = recordHeatPoint(hm.home, 0, 25);
  assert.ok(idx >= 0 && idx < 96);
  assert.equal(hm.home[idx], 1);
});
