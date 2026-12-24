import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';
import { ALL_LEAGUE_IDS, createClubsForLeague } from './database';
import { getClubDisplayName, getPlayerDisplayName, getStadiumDisplayName } from './hardcoreRules';
import { createResearchedClubStaff } from './staffDatabase';
import { Club, Player } from './types';

interface RawJsonPlayer {
  no: number | null;
  name: string;
  pos: string | null;
  age: number | null;
  valueEUR: number | null;
}

interface RawJsonClub {
  name: string;
  coach: string | null;
  stadium: string | null;
  totalValueEUR: number;
  players: RawJsonPlayer[];
}

interface RawJsonLeague {
  league: string;
  clubCount: number;
  playerCount: number;
  clubs: RawJsonClub[];
}

function loadJson(relPath: string): RawJsonLeague {
  return JSON.parse(readFileSync(join(process.cwd(), relPath), 'utf8'));
}

test('Trendyol Süper Lig matches superlig_2026_27.json verbatim (18 clubs, 488 players)', () => {
  const raw = loadJson('public/assets/aistudio/superlig_2026_27_4fb997e6.json');
  const clubs = createClubsForLeague('SUPER_LIG');

  assert.equal(raw.clubs.length, 18);
  assert.equal(clubs.length, 18);

  const byRealName = new Map<string, Club>(clubs.map((c) => [c.realName, c]));
  const allPlayerIds = new Set<string>();
  let totalPlayers = 0;

  for (const rc of raw.clubs) {
    const club = byRealName.get(rc.name);
    assert.ok(club, `Missing Süper Lig club: ${rc.name}`);
    if (!club) continue;
    assert.equal(club.realCoach ?? null, rc.coach ?? null, `Coach mismatch for ${rc.name}`);
    assert.equal(club.totalValueEUR, rc.totalValueEUR, `totalValueEUR mismatch for ${rc.name}`);
    if (rc.stadium !== null) {
      assert.equal(club.stadiumReal, rc.stadium, `Stadium mismatch for ${rc.name}`);
    }
    const expectedPlayers = rc.players;
    assert.equal(club.players.length, expectedPlayers.length, `Player count mismatch for ${rc.name}`);

    if (rc.coach !== null) {
      const staff = createResearchedClubStaff(club.id, club.reputation, 'SUPER_LIG');
      const assistant = staff.find((s) => s.role === 'ASSISTANT');
      assert.equal(assistant?.name, rc.coach, `Staff coach mismatch for ${rc.name}`);
    }

    for (let i = 0; i < expectedPlayers.length; i++) {
      const rp = expectedPlayers[i];
      const p: Player = club.players[i];
      totalPlayers++;
      assert.ok(!allPlayerIds.has(p.id), `Duplicate player id: ${p.id}`);
      allPlayerIds.add(p.id);

      assert.equal(p.realName, rp.name);
      assert.equal(p.rawShirtNumber, rp.no);
      assert.equal(p.rawPos, rp.pos);
      assert.equal(p.rawAge, rp.age);
      assert.equal(p.rawValueEUR, rp.valueEUR);

      assert.ok(Number.isFinite(p.ovr) && p.ovr >= 50 && p.ovr <= 99, `Bad OVR for ${p.realName}`);
      assert.ok(Number.isFinite(p.potential) && p.potential >= p.ovr, `Bad POT for ${p.realName}`);
      assert.ok(Number.isFinite(p.age) && p.age >= 15 && p.age <= 45, `Bad age for ${p.realName}`);
      assert.ok(Number.isFinite(p.marketValue) && p.marketValue > 0, `Bad value for ${p.realName}`);
      assert.ok(Number.isFinite(p.shirtNumber), `Bad shirtNumber for ${p.realName}`);
      if (rp.valueEUR !== null) {
        assert.equal(p.marketValue, rp.valueEUR, `Exact valueEUR mismatch for ${p.realName}`);
      }
      if (rp.age !== null) {
        assert.equal(p.age, rp.age, `Exact age mismatch for ${p.realName}`);
      }
      if (rp.no !== null) {
        assert.equal(p.shirtNumber, rp.no, `Exact no mismatch for ${p.realName}`);
      }
    }
  }

  assert.equal(totalPlayers, 488);

  const konya = byRealName.get('Konyaspor')!;
  assert.equal(konya.players.length, 27);
  assert.ok(!konya.players.some((p) => p.realName.toLowerCase().includes('kramer')));

  const gs = byRealName.get('Galatasaray')!;
  assert.ok(gs.players.some((p) => p.realName === 'Rafael Leão'));
  assert.ok(gs.players.some((p) => p.realName === 'Aleksey Batrakov'));

  const ts = byRealName.get('Trabzonspor')!;
  assert.ok(ts.players.some((p) => p.realName === 'Mohamed Salah'));
});

test('Trendyol 1. Lig matches trendyol_1lig_2026_27.json verbatim (20 clubs, 590 players)', () => {
  const raw = loadJson('public/assets/aistudio/trendyol_1lig_2026_27_3c39f38b.json');
  const clubs = createClubsForLeague('TR_1_LIG');

  assert.equal(raw.clubs.length, 20);
  assert.equal(clubs.length, 20);

  const byRealName = new Map<string, Club>(clubs.map((c) => [c.realName, c]));
  const allPlayerIds = new Set<string>();
  let totalPlayers = 0;

  for (const rc of raw.clubs) {
    const club = byRealName.get(rc.name);
    assert.ok(club, `Missing 1. Lig club: ${rc.name}`);
    if (!club) continue;
    assert.equal(club.realCoach ?? null, rc.coach ?? null, `Coach mismatch for ${rc.name}`);
    assert.equal(club.totalValueEUR, rc.totalValueEUR, `totalValueEUR mismatch for ${rc.name}`);
    if (rc.stadium !== null) {
      assert.equal(club.stadiumReal, rc.stadium, `Stadium mismatch for ${rc.name}`);
    }
    assert.equal(club.players.length, rc.players.length, `Player count mismatch for ${rc.name}`);

    if (rc.coach !== null) {
      const staff = createResearchedClubStaff(club.id, club.reputation, 'TR_1_LIG');
      const assistant = staff.find((s) => s.role === 'ASSISTANT');
      assert.equal(assistant?.name, rc.coach, `Staff coach mismatch for ${rc.name}`);
    }

    for (let i = 0; i < rc.players.length; i++) {
      const rp = rc.players[i];
      const p: Player = club.players[i];
      totalPlayers++;
      assert.ok(!allPlayerIds.has(p.id), `Duplicate player id: ${p.id}`);
      allPlayerIds.add(p.id);

      assert.equal(p.realName, rp.name);
      assert.equal(p.rawShirtNumber, rp.no);
      assert.equal(p.rawPos, rp.pos);
      assert.equal(p.rawAge, rp.age);
      assert.equal(p.rawValueEUR, rp.valueEUR);

      assert.ok(Number.isFinite(p.ovr) && p.ovr >= 50 && p.ovr <= 99, `Bad OVR for ${p.realName}`);
      assert.ok(Number.isFinite(p.potential) && p.potential >= p.ovr, `Bad POT for ${p.realName}`);
      assert.ok(Number.isFinite(p.age) && p.age >= 15 && p.age <= 45, `Bad age for ${p.realName}`);
      assert.ok(Number.isFinite(p.marketValue) && p.marketValue > 0, `Bad value for ${p.realName}`);
      if (rp.valueEUR !== null) {
        assert.equal(p.marketValue, rp.valueEUR, `Exact valueEUR mismatch for ${p.realName}`);
      }
      if (rp.age !== null) {
        assert.equal(p.age, rp.age, `Exact age mismatch for ${p.realName}`);
      }
      if (rp.no !== null) {
        assert.equal(p.shirtNumber, rp.no, `Exact no mismatch for ${p.realName}`);
      }
    }
  }

  assert.equal(totalPlayers, 590);
});

test('No Data fictional mode and all other 16 leagues remain intact', () => {
  const sl = createClubsForLeague('SUPER_LIG');
  const gs = sl.find((c) => c.id === 'gs')!;
  assert.equal(getClubDisplayName(gs, 'FULL_LICENSE'), 'Galatasaray');
  assert.equal(getClubDisplayName(gs, 'NO_DATA'), 'Kuzey Yıldızı SK');
  assert.equal(getStadiumDisplayName(gs, 'NO_DATA'), 'Boğaz Aslan Arena');
  assert.ok(getPlayerDisplayName(gs.players[0], 'NO_DATA').length > 0);
  assert.notEqual(
    getPlayerDisplayName(gs.players[0], 'NO_DATA'),
    getPlayerDisplayName(gs.players[0], 'FULL_LICENSE')
  );

  const l1 = createClubsForLeague('TR_1_LIG');
  const bur = l1.find((c) => c.id === 'tr1_bur')!;
  assert.equal(getClubDisplayName(bur, 'FULL_LICENSE'), 'Bursaspor');
  assert.equal(getClubDisplayName(bur, 'NO_DATA'), 'Yeşil Timsahlar');
  assert.equal(getStadiumDisplayName(bur, 'NO_DATA'), 'Timsah Park');

  const otherLeagues = ALL_LEAGUE_IDS.filter((l) => l !== 'SUPER_LIG' && l !== 'TR_1_LIG');
  assert.equal(otherLeagues.length, 16);
  for (const lid of otherLeagues) {
    const clubs = createClubsForLeague(lid);
    assert.ok(clubs.length >= 16, `Unexpected club count for ${lid}`);
  }
});
