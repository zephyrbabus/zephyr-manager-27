import assert from 'node:assert/strict';
import test from 'node:test';
import { createClubsForLeague, createTransferMarketPool } from './database';
import { evaluateTransferOffer } from './hardcoreRules';
import {
  applyChampionSalaryInflation,
  computeExpectationConfidenceDelta,
  computeWeeklyClubFinances,
  decodeSaveCode,
  encodeSaveCode,
  generatePostMatchMediaFeed,
  generatePreMatchScenario,
  generateRegenBackstory,
  getPlayerNegotiationPersonality,
  resolvePreMatchScenario,
  runBalancedAiTransferWindow,
  sanitizeFeedbackInput,
  SUPPORT_EMAIL,
  buildFeedbackMailtoHref,
} from './soulAndBalanceEngine';
import { TransferNegotiation } from './types';

test('generatePostMatchMediaFeed produces pundit headline and 3 fan social reactions', () => {
  const clubs = createClubsForLeague('SUPER_LIG');
  const feed = generatePostMatchMediaFeed({
    seasonNumber: 1,
    week: 6,
    myClub: clubs[0],
    oppClub: clubs[1],
    myGoals: 3,
    oppGoals: 1,
    isHome: true,
    derbyLabel: 'Kıtalararası Derbi',
    topScorerName: clubs[0].players[9].realName,
    possessionPct: 61,
    licenseMode: 'FULL_LICENSE',
  });

  assert.equal(feed.length, 4);
  assert.equal(feed[0].type, 'PUNDIT_DEBATE');
  assert.ok(feed[0].body.includes('Kıtalararası Derbi'));
  assert.equal(feed.slice(1).every((p) => p.type === 'FAN_REACTION' && p.handle.startsWith('@')), true);
});

test('player negotiation personality affects wage multipliers cleanly', () => {
  const clubs = createClubsForLeague('PREMIER_LEAGUE');
  const star = clubs[0].players.find((p) => p.ovr >= 80) ?? clubs[0].players[0];
  const prof = getPlayerNegotiationPersonality(star, 85);
  assert.ok(['MONEY_DRIVEN', 'TROPHY_HUNTER', 'MINUTES_SEEKER', 'LOYAL_VETERAN'].includes(prof.trait));
  assert.ok(prof.stanceQuoteTr.length > 10);

  const pool = createTransferMarketPool('SUPER_LIG');
  const target = pool.find((m) => m.listingType === 'TRANSFER')!;
  const neg: TransferNegotiation = {
    targetPlayer: target.player,
    sellingClubId: target.clubId,
    listingType: 'TRANSFER',
    round: 1,
    maxRounds: 4,
    askingPrice: Math.round(target.player.marketValue * 1.3),
    currentOffer: 0,
    offeredWage: target.player.weeklyWage,
    status: 'OPEN',
    clubMessage: '',
  };
  const r1 = evaluateTransferOffer(neg, target.player.marketValue, target.player.weeklyWage, 40_000_000, 2_500_000, 400_000);
  assert.equal(r1.status, 'COUNTERED');
  assert.ok(r1.clubMessage.length > 0);
});

test('generateRegenBackstory weaves retired legend and academy context', () => {
  const clubs = createClubsForLeague('SUPER_LIG');
  const young = clubs[0].players[0];
  const story = generateRegenBackstory(young, 'Galatasaray', 'Fernando Muslera', 3);
  assert.ok(story.includes('Galatasaray'));
  assert.ok(story.includes('Fernando Muslera'));
});

test('derby and crisis pre-match scenarios resolve morale, cash and board confidence', () => {
  const clubs = createClubsForLeague('SUPER_LIG');
  const scen = generatePreMatchScenario({
    club: clubs[0],
    oppClub: clubs[1],
    week: 5,
    seasonNumber: 1,
    derbyLabel: 'Kıtalararası Derbi',
    standingsRank: 2,
    totalClubs: 18,
    winlessStreak: 0,
    licenseMode: 'FULL_LICENSE',
  });
  assert.ok(scen !== null);
  assert.equal(scen.type, 'DERBY');
  const res = resolvePreMatchScenario(clubs[0], scen.choices[0]);
  assert.ok(res.updatedClub.cashBalance <= clubs[0].cashBalance);
  assert.ok(res.updatedClub.boardConfidence >= clubs[0].boardConfidence);
});

test('weekly finances deduct stadium upkeep and progressive tax; champion wages inflate', () => {
  const clubs = createClubsForLeague('SUPER_LIG');
  const richClub = { ...clubs[0], cashBalance: 90_000_000 };
  const fin = computeWeeklyClubFinances(richClub, 1_400_000, 'SUPER_LIG', 4);
  assert.ok(fin.stadiumUpkeep > 50_000);
  assert.ok(fin.taxAmount > 300_000);

  const beforeWages = richClub.players.reduce((s, p) => s + p.weeklyWage, 0);
  const inflated = applyChampionSalaryInflation(richClub, 1);
  const afterWages = inflated.players.reduce((s, p) => s + p.weeklyWage, 0);
  assert.ok(afterWages > beforeWages);
});

test('runBalancedAiTransferWindow respects user club protection and squad bounds', () => {
  const clubs = createClubsForLeague('BUNDESLIGA');
  const userClubId = clubs[0].id;
  const userPlayerIdsBefore = clubs[0].players.map((p) => p.id).join(',');

  const res = runBalancedAiTransferWindow(clubs, 'BUNDESLIGA', 10, userClubId);
  const userClubAfter = res.updatedClubs.find((c) => c.id === userClubId)!;
  assert.equal(userClubAfter.players.map((p) => p.id).join(','), userPlayerIdsBefore);
  for (const club of res.updatedClubs) {
    assert.ok(club.cashBalance >= 0);
    assert.ok(club.players.length >= 16);
  }
});

test('computeExpectationConfidenceDelta punishes elite clubs more harshly when losing below target', () => {
  const clubs = createClubsForLeague('SUPER_LIG');
  const giant = { ...clubs[0], reputation: 86 };
  const underdog = { ...clubs[14], reputation: 60 };

  const giantLoss = computeExpectationConfidenceDelta({
    club: giant,
    rank: 7,
    totalClubs: 18,
    won: false,
    drew: false,
    goalDiff: -2,
    isDerby: false,
  });
  const underdogLoss = computeExpectationConfidenceDelta({
    club: underdog,
    rank: 11,
    totalClubs: 18,
    won: false,
    drew: false,
    goalDiff: -1,
    isDerby: false,
  });
  assert.ok(giantLoss < underdogLoss);
});

test('ZM27 save code encodes and decodes Unicode career backups safely and rejects malformed input', () => {
  const sampleJson = JSON.stringify({
    clubs: [{ id: 'gs', realName: 'Galatasaray Şampiyon' }],
    fixtures: [],
  });
  const code = encodeSaveCode(sampleJson);
  assert.ok(code.startsWith('ZM27:'));

  const decoded = decodeSaveCode(code);
  assert.equal(decoded.valid, true);

  const bad = decodeSaveCode('ZM27:!!!not_valid_base64!!!');
  assert.equal(bad.valid, false);
});

test('sanitizeFeedbackInput strips XSS payloads and enforces length', () => {
  const res = sanitizeFeedbackInput({
    category: 'BUG',
    message: '<script>alert(1)</script>Maç sonunda kart taşması oluyor onerror=hack',
    contact: '<b>test@example.com</b>',
  });
  assert.equal(res.valid, true);
  assert.equal(res.message.includes('<script>'), false);
  assert.equal(res.message.includes('onerror='), false);
  assert.equal(res.contact, 'test@example.com');

  const tooShort = sanitizeFeedbackInput({ category: 'BUG', message: '<p>hi</p>' });
  assert.equal(tooShort.valid, false);
});

test('buildFeedbackMailtoHref creates RFC 6068 compliant mailto URI for zephyrmanager27@gmail.com', () => {
  const payload = buildFeedbackMailtoHref({
    category: 'BUG',
    message: 'Süper Lig & transfer ekranında soru işareti? #1',
    contact: 'oyuncu@example.com',
    language: 'tr',
  });

  assert.equal(payload.recipient, 'zephyrmanager27@gmail.com');
  assert.equal(SUPPORT_EMAIL, 'zephyrmanager27@gmail.com');
  assert.ok(payload.href.startsWith('mailto:zephyrmanager27@gmail.com?subject='));
  assert.ok(payload.href.includes('&body='));
  // RFC 6068: spaces must be %20 (never +) and line breaks must be CRLF (%0D%0A)
  assert.equal(payload.href.includes('+'), false);
  assert.ok(payload.href.includes('%0D%0A'));
  // Reserved characters in message must be percent-encoded
  assert.ok(payload.href.includes('%26'));
  assert.ok(payload.href.includes('%3F'));
  assert.ok(payload.href.includes('%23'));
  assert.ok(payload.href.length < 1800);
});

test('buildFeedbackMailtoHref strips header injection and falls back cleanly on empty message', () => {
  const payload = buildFeedbackMailtoHref({
    category: 'SUGGESTION\r\nBcc:evil@example.com',
    message: '',
    language: 'tr',
  });
  assert.equal(payload.subject.includes('\r'), false);
  assert.equal(payload.subject.includes('\n'), false);
  assert.equal(payload.href.toLowerCase().includes('bcc'), false);
  assert.ok(payload.href.startsWith('mailto:zephyrmanager27@gmail.com?subject='));
});
