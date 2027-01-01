import assert from 'node:assert/strict';
import test from 'node:test';
import { ALL_LEAGUE_IDS, createClubsForLeague, createStaffMarketPool, createTransferMarketPool, getLeagueLabel } from './database';
import {
  formatCount,
  formatGoalAssistLabel,
  formatNationalityLabel,
  formatRoleLabel,
} from './displayFormat';
import { buildGlobalTransferMarket } from './transferMarketSystem';

test('formatCount applies locale thousands separators cleanly', () => {
  assert.equal(formatCount(9494, true), '9.494');
  assert.equal(formatCount(2167, true), '2.167');
  assert.equal(formatCount(0, true), '0');
  assert.equal(formatCount(9494, false), '9,494');
  assert.equal(formatCount(Number.NaN, true), '0');
});

test('7 Galatasaray players have resolved nationalities and full Turkish country names', () => {
  const sl = createClubsForLeague('SUPER_LIG');
  const gs = sl.find((c) => c.realName === 'Galatasaray')!;
  assert.ok(gs);

  const expected: Array<[string, string, string]> = [
    ['Jankat Yılmaz', 'TUR', 'Türkiye'],
    ['Wilfried Singo', 'CIV', 'Fildişi Sahili'],
    ['Lesley Ugochukwu', 'FRA', 'Fransa'],
    ['İlkay Gündoğan', 'GER', 'Almanya'],
    ['Renato Nhaga', 'GNB', 'Gine-Bissau'],
    ['Leroy Sané', 'GER', 'Almanya'],
    ['Deniz Gül', 'TUR', 'Türkiye'],
  ];

  for (const [name, iso, label] of expected) {
    const p = gs.players.find((pl) => pl.realName === name);
    assert.ok(p, `Missing GS player: ${name}`);
    assert.equal(p.nationality, iso, `${name} ISO code`);
    assert.equal(formatNationalityLabel(p.nationality, p.realName, true), label, `${name} Turkish label`);
    assert.equal(formatNationalityLabel('-', name, true), label, `${name} fallback from '-'`);
  }
});

test('Turkish role abbreviations and goal/assist tooltip labels format accurately', () => {
  const pairs: Array<[string, string]> = [
    ['GK', 'KL'],
    ['CB', 'STP'],
    ['LB', 'SLB'],
    ['RB', 'SĞB'],
    ['CDM', 'MDO'],
    ['CM', 'MO'],
    ['LM', 'SLO'],
    ['RM', 'SĞO'],
    ['CAM', 'OOS'],
    ['LW', 'SLK'],
    ['RW', 'SĞK'],
    ['ST', 'SNT'],
  ];
  for (const [raw, trLabel] of pairs) {
    assert.equal(formatRoleLabel(raw, true), trLabel);
    assert.equal(formatRoleLabel(raw, false), raw);
  }
  assert.equal(formatGoalAssistLabel(0, 0, true), '0 Gol, 0 Asist');
  assert.equal(formatGoalAssistLabel(12, 7, true), '12 Gol, 7 Asist');
  assert.equal(formatGoalAssistLabel(3, 2, false), '3 Goals, 2 Assists');
});

test('High-potential young stars are excluded from auto Loan List and superstars do not start expiring', () => {
  const allClubs = ALL_LEAGUE_IDS.flatMap((lid) => createClubsForLeague(lid));
  const market = buildGlobalTransferMarket([], allClubs, 'SUPER_LIG', 'gs');

  const noAutoLoan = [
    'Pau Cubarsí',
    'Dean Huijsen',
    'Johan Manzambi',
    'Antonio Nusa',
    'Endrick',
    'Matias Fernandez-Pardo',
    'Josh King',
  ];
  for (const name of noAutoLoan) {
    const entry = market.find((m) => m.player.realName === name);
    assert.ok(entry, `Expected ${name} in market pool`);
    assert.notEqual(entry.listingType, 'LOAN', `${name} must not auto-list as LOAN`);
  }

  for (const starName of ['Lamine Yamal', 'Michael Olise']) {
    const entry = market.find((m) => m.player.realName === starName);
    assert.ok(entry, `Expected ${starName} in market pool`);
    assert.ok(entry.player.contractYears >= 2 && entry.player.contractYears <= 4, `${starName} contractYears=${entry.player.contractYears}`);
    assert.equal(entry.contractExpiring, false, `${starName} must not be marked contractExpiring`);
  }
});

test('v27.40.4 QA: Kvaratskhelia is Georgia (GEO), staff market fills GK_COACH/DOCTOR evenly, pool counts match, Belgian Pro League TR label', () => {
  const ligue1 = createClubsForLeague('LIGUE_1');
  const psg = ligue1.find((c) => c.id === 'fra_psg');
  assert.ok(psg);
  const kvara = psg.players.find((p) => p.realName.includes('Kvaratskhelia'));
  assert.ok(kvara, 'Kvaratskhelia should exist in PSG');
  assert.equal(kvara.nationality, 'GEO');
  assert.equal(formatNationalityLabel(kvara.nationality, kvara.realName, true), 'Gürcistan');

  const staffMarket = createStaffMarketPool();
  assert.equal(staffMarket.filter((c) => c.role === 'GK_COACH').length, 6);
  assert.equal(staffMarket.filter((c) => c.role === 'DOCTOR').length, 6);
  assert.equal(staffMarket.length % 3, 0, 'Staff market candidate pool fills 3-column rows evenly');

  assert.equal(getLeagueLabel('BELGIAN_PRO_LEAGUE', true), 'Belçika Pro League');
  assert.equal(getLeagueLabel('BELGIAN_PRO_LEAGUE', false), 'Belgian Pro League');

  const sl = createClubsForLeague('SUPER_LIG');
  const gs = sl.find((c) => c.realName === 'Galatasaray')!;
  const basePool = createTransferMarketPool('SUPER_LIG');
  const transferPool = buildGlobalTransferMarket(basePool, sl, 'SUPER_LIG', gs.id);
  const scoutingPool = buildGlobalTransferMarket(basePool, sl, 'SUPER_LIG', gs.id);
  assert.equal(scoutingPool.length, transferPool.length);
});

