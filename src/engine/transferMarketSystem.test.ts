import assert from 'node:assert/strict';
import test from 'node:test';
import { createClubsForLeague, createTransferMarketPool } from './database';
import {
  applyPlayerMarketAction,
  buildGlobalTransferMarket,
  createLoanListing,
  createTransferListing,
  sanitizeTransferTextInput,
} from './transferMarketSystem';
import { Player } from './types';

test('applyPlayerMarketAction cleanly toggles transfer, loan, not-for-sale and frozen statuses', () => {
  const base = { id: 'p1', marketValue: 5_000_000 } as Player;
  const listed = applyPlayerMarketAction(
    base,
    'TRANSFER_LISTED',
    createTransferListing(6_200_000, true, true, 3)
  );
  assert.equal(listed.squadStatus, 'TRANSFER_LISTED');
  assert.equal(listed.transferListing?.askingPrice, 6_200_000);
  assert.equal(listed.transferListing?.tradeable, true);
  assert.equal(listed.loanListing, null);

  const loaned = applyPlayerMarketAction(
    listed,
    'LOAN_LISTED',
    null,
    createLoanListing('HALF_SEASON', 80, 400_000, 5_500_000, false, 'STARTER', 4)
  );
  assert.equal(loaned.squadStatus, 'LOAN_LISTED');
  assert.equal(loaned.transferListing, null);
  assert.equal(loaned.loanListing?.wageSharePct, 80);
  assert.equal(loaned.loanListing?.minPlayingTime, 'STARTER');

  const frozen = applyPlayerMarketAction(loaned, 'FROZEN');
  assert.equal(frozen.squadStatus, 'FROZEN');
  assert.equal(frozen.loanListing, null);
});

test('buildGlobalTransferMarket spans all 18 leagues with zero duplicate IDs and excludes own club', () => {
  const superLig = createClubsForLeague('SUPER_LIG');
  const basePool = createTransferMarketPool('SUPER_LIG');
  const global = buildGlobalTransferMarket(basePool, superLig, 'SUPER_LIG', 'gs');

  assert.ok(global.length > 5000, `Expected 18-league pool > 5000, got ${global.length}`);
  const ids = new Set<string>();
  const leagues = new Set<string>();
  for (const item of global) {
    assert.ok(!ids.has(item.player.id), `Duplicate player id ${item.player.id}`);
    ids.add(item.player.id);
    assert.notEqual(item.clubId, 'gs', 'Own club should not appear in buy market');
    if (item.leagueId) leagues.add(item.leagueId);
  }
  assert.equal(leagues.size, 18);
  assert.ok(global.some((i) => i.listingType === 'LOAN'));
  assert.ok(global.some((i) => i.contractExpiring));
});

test('sanitizeTransferTextInput strips XSS characters', () => {
  assert.equal(sanitizeTransferTextInput(`<script>alert("x")</script>`), 'scriptalert(x)/script');
});

test('squad status changes apply real morale deltas once and do not double-stack', () => {
  const base = { id: 'p2', marketValue: 10_000_000, morale: 75, squadStatus: 'AVAILABLE' } as Player;
  const locked = applyPlayerMarketAction(base, 'NOT_FOR_SALE');
  assert.equal(locked.morale, 79);
  const lockedAgain = applyPlayerMarketAction(locked, 'NOT_FOR_SALE');
  assert.equal(lockedAgain.morale, 79);

  const frozen = applyPlayerMarketAction(lockedAgain, 'FROZEN');
  assert.equal(frozen.morale, 67);
});
