import assert from 'node:assert/strict';
import fs from 'node:fs';
import test from 'node:test';
import { simulateAiFixture } from './aiMatch';
import {
  buildDefaultBenchForClub,
  buildTacticsForClub,
  createClubsForLeague,
  generateRoundRobinFixtures,
} from './database';
import { computeStandings, getPlayerDisplayName } from './hardcoreRules';
import type { Club, LeagueId, Player } from './types';

interface RawPlayer {
  no: number | null;
  name: string;
  pos: string | null;
  age: number | null;
  valueEUR: number | null;
}

interface RawClub {
  name: string;
  coach: string | null;
  stadium: string | null;
  totalValueEUR: number | null;
  status?: 'WITHDRAWN_RELEGATED' | 'RELEGATED_AMATEUR';
  note?: string | null;
  players: RawPlayer[];
}

interface RawLeagueFile {
  clubCount: number;
  playerCount: number;
  clubs: RawClub[];
}

const TARGET_FILES: Array<{ leagueId: LeagueId; file: string; expectedClubs: number; expectedPlayers: number }> = [
  { leagueId: 'TR_2_LIG_BEYAZ', file: 'public/assets/aistudio/tff_2lig_beyaz_2026_27_47ecaf64.json', expectedClubs: 18, expectedPlayers: 469 },
  { leagueId: 'TR_2_LIG_KIRMIZI', file: 'public/assets/aistudio/tff_2lig_kirmizi_2026_27_3bc1079d.json', expectedClubs: 18, expectedPlayers: 421 },
  { leagueId: 'TR_3_LIG_1', file: 'public/assets/aistudio/tff_3lig_grup1_2026_27_94cf3402.json', expectedClubs: 18, expectedPlayers: 494 },
  { leagueId: 'TR_3_LIG_2', file: 'public/assets/aistudio/tff_3lig_grup2_2026_27_297470dd.json', expectedClubs: 18, expectedPlayers: 53 },
  { leagueId: 'TR_3_LIG_3', file: 'public/assets/aistudio/tff_3lig_grup3_2026_27_d6e8c423.json', expectedClubs: 18, expectedPlayers: 460 },
];

test('TFF 2. Lig and 3. Lig JSON 2026-27 clubs and players match source files verbatim', () => {
  for (const cfg of TARGET_FILES) {
    const raw = JSON.parse(fs.readFileSync(cfg.file, 'utf8')) as RawLeagueFile;
    const clubs: Club[] = createClubsForLeague(cfg.leagueId);
    assert.equal(raw.clubCount, cfg.expectedClubs);
    assert.equal(raw.playerCount, cfg.expectedPlayers);
    assert.equal(clubs.length, cfg.expectedClubs, `${cfg.leagueId} club count`);

    const byName = new Map<string, Club>(clubs.map((c) => [c.realName, c]));
    let totalPlayers = 0;

    for (const rc of raw.clubs) {
      const club: Club | undefined = byName.get(rc.name);
      assert.ok(club, `Missing club ${rc.name} in ${cfg.leagueId}`);
      if (!club) continue;

      assert.equal(club.realCoach ?? null, rc.coach ?? null, `Coach mismatch for ${rc.name}`);
      assert.equal(club.rawTotalValueEUR ?? null, rc.totalValueEUR ?? null, `totalValueEUR mismatch for ${rc.name}`);
      assert.equal(club.rawStadium ?? null, rc.stadium ?? null, `stadium mismatch for ${rc.name}`);
      assert.equal(club.clubNote ?? null, rc.note ?? null, `note mismatch for ${rc.name}`);
      assert.equal(club.clubStatus ?? 'ACTIVE', rc.status ?? 'ACTIVE', `status mismatch for ${rc.name}`);
      assert.equal(club.players.length, rc.players.length, `Player count mismatch for ${rc.name}`);

      for (let i = 0; i < rc.players.length; i++) {
        const rp = rc.players[i];
        const p: Player = club.players[i];
        assert.equal(p.realName, rp.name);
        assert.equal(p.rawShirtNumber, rp.no ?? null);
        assert.equal(p.rawPos, rp.pos ?? null);
        assert.equal(p.rawAge, rp.age ?? null);
        assert.equal(p.rawValueEUR, rp.valueEUR ?? null);
        totalPlayers++;
      }
    }

    assert.equal(totalPlayers, cfg.expectedPlayers, `${cfg.leagueId} total players`);
  }
});

test('Vacant coaches (Kırklarelispor, Bucaspor 1928) and club notes are configured accurately', () => {
  const tr2b = createClubsForLeague('TR_2_LIG_BEYAZ');
  const ads = tr2b.find((c) => c.id === 'tr2b_ads');
  assert.ok(ads?.clubNote?.includes('-81 puan silme'));

  const tr2k = createClubsForLeague('TR_2_LIG_KIRMIZI');
  const kirklareli = tr2k.find((c) => c.id === 'tr2k_kir');
  assert.ok(kirklareli);
  assert.equal(kirklareli?.coachStatus, 'VACANT');
  assert.equal(kirklareli?.caretaker, 'Asistan Menajer');
  assert.equal(kirklareli?.realCoach, null);

  const tr3g2 = createClubsForLeague('TR_3_LIG_2');
  const buca = tr3g2.find((c) => c.id === 'tr3g2_buc');
  assert.ok(buca);
  assert.equal(buca?.coachStatus, 'VACANT');
  assert.equal(buca?.caretaker, 'Asistan Menajer');
  assert.equal(buca?.squadDataLimited, true);
  assert.equal(buca?.players.length, 0);

  const altay = tr3g2.find((c) => c.id === 'tr3g2_alt');
  assert.equal(altay?.players.length, 34);
  assert.equal(altay?.squadDataLimited, false);
});

test('Withdrawn/relegated clubs (Altınordu FK, Yeni Malatyaspor) are excluded from fixtures and rank last', () => {
  const tr2k = createClubsForLeague('TR_2_LIG_KIRMIZI');
  const tr2kFix = generateRoundRobinFixtures(tr2k);
  assert.equal(tr2kFix.length, 272);
  assert.equal(Math.max(...tr2kFix.map((f) => f.week)), 34);
  assert.ok(!tr2kFix.some((f) => f.homeClubId === 'tr2k_alt' || f.awayClubId === 'tr2k_alt'));
  const tr2kStandings = computeStandings(tr2k, tr2kFix);
  assert.equal(tr2kStandings[tr2kStandings.length - 1].clubId, 'tr2k_alt');

  const tr3g3 = createClubsForLeague('TR_3_LIG_3');
  const tr3g3Fix = generateRoundRobinFixtures(tr3g3);
  assert.equal(tr3g3Fix.length, 272);
  assert.equal(Math.max(...tr3g3Fix.map((f) => f.week)), 34);
  assert.ok(!tr3g3Fix.some((f) => f.homeClubId === 'tr3g3_ym' || f.awayClubId === 'tr3g3_ym'));
  const tr3g3Standings = computeStandings(tr3g3, tr3g3Fix);
  assert.equal(tr3g3Standings[tr3g3Standings.length - 1].clubId, 'tr3g3_ym');
});

test('Limited/empty 3. Lig 2. Grup squads simulate cleanly without crashes', () => {
  const tr3g2 = createClubsForLeague('TR_3_LIG_2');
  const fixtures = generateRoundRobinFixtures(tr3g2);
  for (const club of tr3g2) {
    const slots = buildTacticsForClub(club);
    assert.equal(slots.length, 11);
    const bench = buildDefaultBenchForClub(club, slots);
    assert.ok(Array.isArray(bench));
  }
  const f0 = fixtures[0];
  const sim = simulateAiFixture(f0, tr3g2);
  assert.equal(sim.fixture.played, true);
});

test('SUPER_LIG, TR_1_LIG, and No Data fictional names remain intact', () => {
  const sl = createClubsForLeague('SUPER_LIG');
  assert.equal(sl.length, 18);
  assert.equal(sl.reduce((s, c) => s + c.players.length, 0), 488);

  const tr1 = createClubsForLeague('TR_1_LIG');
  assert.equal(tr1.length, 20);
  assert.equal(tr1.reduce((s, c) => s + c.players.length, 0), 590);

  const tr2k = createClubsForLeague('TR_2_LIG_KIRMIZI');
  const kirklareli = tr2k.find((c) => c.id === 'tr2k_kir');
  assert.ok(kirklareli && kirklareli.players.length > 0);
  assert.notEqual(
    getPlayerDisplayName(kirklareli.players[0], 'NO_DATA'),
    getPlayerDisplayName(kirklareli.players[0], 'FULL_LICENSE')
  );
});
