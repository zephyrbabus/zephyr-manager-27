import assert from 'node:assert/strict';
import test from 'node:test';
import { createClubsForLeague, FORMATION_TEMPLATES } from './database';
import { buildCleanNewCareer, createFreshCareerState } from './careerReset';
import {
  buildKickoffCommentary,
  computeMatchEnergyDrainPerSimSec,
  computeTacticalTargetPosition,
  evaluateCarrierDecision,
  evaluateShotDistanceModifiers,
  getKickoffPosition,
  resolveKickoffFormation,
  tacticsSlotToWorld3D,
  world3DToTacticsSlot,
  type AiActorRef,
} from './matchAi3d';
import {
  computeSmartCaptains,
  computeSmartSetPieces,
  pickBestLineupAndFormation,
  pickBestLineupForCurrentFormation,
  realignSlotsToFormation,
} from './bestTacticsOptimizer';
import { evaluateLiveSubstitutions } from './matchEngine';
import type { Club, Player, TacticsConfig } from './types';

function makeActor(partial: Partial<AiActorRef> & { idx: number; team: 'HOME' | 'AWAY' }): AiActorRef {
  return {
    x: 0,
    z: 0,
    role: 'CM',
    ovr: 76,
    sentOff: false,
    ...partial,
  };
}

test('1. buildCleanNewCareer tam sıfırlama yapar; lisans modu ve ayarları korur, eski artıkları siler', () => {
  const dirtyPrev = createFreshCareerState(true, 'PREMIER_LEAGUE', {
    licenseMode: 'FULL_LICENSE',
    settings: {
      language: 'tr',
      muted: true,
      menuMusicEnabled: false,
      musicVolume: 30,
      sfxVolume: 50,
      defaultCamera: 'tactical',
      matchViewMode: '2D',
      tacticsViewMode: '2D',
      crowdDensity: 'MEDIUM',
      graphicsQuality: 'HIGH',
      performanceMode: true,
      difficulty: 'HARD',
      showPlayerNamesIn3D: false,
    },
  });
  dirtyPrev.currentWeek = 24;
  dirtyPrev.seasonNumber = 3;
  dirtyPrev.shortlistIds = ['p1', 'p2'];
  dirtyPrev.inbox = [
    {
      id: 'msg1',
      week: 20,
      sender: 'Board',
      senderRole: 'Chairman',
      subject: 'Test',
      body: 'Body',
      category: 'BOARD',
      read: false,
    },
  ];
  dirtyPrev.financeRecords = [
    { id: 'fin1', week: 10, category: 'BONUS', description: 'Old', amount: 500000 },
  ];
  dirtyPrev.clubs[0].players[0].condition = 41;
  dirtyPrev.clubs[0].players[0].injuredWeeks = 4;
  dirtyPrev.clubs[0].players[0].yellowCards = 3;
  dirtyPrev.clubs[0].players[0].goals = 19;

  const fresh = buildCleanNewCareer(dirtyPrev, { leagueId: 'SUPER_LIG' });

  assert.equal(fresh.currentWeek, 1);
  assert.equal(fresh.seasonNumber, 1);
  assert.equal(fresh.myClubId, null);
  assert.equal(fresh.managerConfigured, false);
  assert.equal(fresh.licenseMode, 'FULL_LICENSE');
  assert.equal(fresh.settings.difficulty, 'HARD');
  assert.equal(fresh.settings.tacticsViewMode, '2D');
  assert.deepEqual(fresh.shortlistIds, []);
  assert.deepEqual(fresh.inbox, []);
  assert.deepEqual(fresh.financeRecords, []);
  assert.equal(fresh.stats.cleanSheets, 0);
  assert.equal(fresh.stats.transfersSigned, 0);
  assert.ok(fresh.clubs.length >= 18);
  for (const pl of fresh.clubs[0].players) {
    assert.equal(pl.condition, 100);
    assert.equal(pl.injuredWeeks, 0);
    assert.equal(pl.yellowCards, 0);
    assert.equal(pl.goals, 0);
    assert.equal(pl.assists, 0);
  }
});

test('2. Santra pozisyonlaması: 22 oyuncu kendi yarı sahasında ve kaleciler çizgisinde başlar', () => {
  const halfL = 52.5;
  const homeGk = getKickoffPosition({ baseX: 0, baseZ: -46, role: 'GK', team: 'HOME', isKickoffTaker: false, halfPitchL: halfL });
  const awayGk = getKickoffPosition({ baseX: 0, baseZ: 46, role: 'GK', team: 'AWAY', isKickoffTaker: false, halfPitchL: halfL });
  const homeSt = getKickoffPosition({ baseX: 0, baseZ: 34, role: 'ST', team: 'HOME', isKickoffTaker: true, halfPitchL: halfL });
  const awaySt = getKickoffPosition({ baseX: 4, baseZ: -34, role: 'ST', team: 'AWAY', isKickoffTaker: false, halfPitchL: halfL });

  assert.ok(homeGk.z <= -halfL + 2.0, `HOME GK own goal line: ${homeGk.z}`);
  assert.ok(awayGk.z >= halfL - 2.0, `AWAY GK own goal line: ${awayGk.z}`);
  assert.ok(homeSt.z <= 0, `HOME ST must stay in own half (z<=0): ${homeSt.z}`);
  assert.ok(awaySt.z >= 0, `AWAY ST must stay in own half (z>=0): ${awaySt.z}`);
});

test('3a. Santra kuralı: santradan ASLA şut çekilmez, güvenli kısa pas atılır', () => {
  const carrier = makeActor({ idx: 10, team: 'HOME', role: 'ST', x: 0, z: -0.35 });
  const teammates = [
    carrier,
    makeActor({ idx: 0, team: 'HOME', role: 'GK', x: 0, z: -50 }),
    makeActor({ idx: 6, team: 'HOME', role: 'CDM', x: -3, z: -12 }),
    makeActor({ idx: 8, team: 'HOME', role: 'CM', x: 6, z: -8 }),
  ];
  const opponents = [makeActor({ idx: 20, team: 'AWAY', role: 'ST', x: 0, z: 6 })];

  for (const roll of [0.01, 0.25, 0.75, 0.99]) {
    const action = evaluateCarrierDecision({
      carrier,
      teammates,
      opponents,
      justKickedOff: true,
      forcedPenalty: false,
      roll,
    });
    assert.equal(action.type, 'KICKOFF_PASS');
    if (action.type === 'KICKOFF_PASS') {
      assert.ok(action.targetIdx === 6 || action.targetIdx === 8);
    }
  }
});

test('3b. Hücum AI: final third içinde şut / öne dribling / ileri pas seçilir, geri pas yasaktır', () => {
  const carrier = makeActor({ idx: 9, team: 'HOME', role: 'ST', x: 3, z: 38 });
  const teammates = [
    carrier,
    makeActor({ idx: 10, team: 'HOME', role: 'RW', x: 14, z: 42 }),
    makeActor({ idx: 7, team: 'HOME', role: 'CM', x: 2, z: 22 }),
    makeActor({ idx: 4, team: 'HOME', role: 'CB', x: 0, z: 2 }),
  ];
  const opponents = [makeActor({ idx: 15, team: 'AWAY', role: 'CB', x: -6, z: 44 })];

  // Clear inside box -> shoots on normal roll
  const boxAction = evaluateCarrierDecision({
    carrier,
    teammates,
    opponents,
    justKickedOff: false,
    forcedPenalty: false,
    roll: 0.2,
  });
  assert.equal(boxAction.type, 'SHOOT');

  // Even when high roll skips initial shot outside arc, must advance/pass forward, NEVER backpass
  const finalThirdCarrier = makeActor({ idx: 9, team: 'HOME', role: 'LW', x: -19, z: 28 });
  const blockedForwardMates = [
    finalThirdCarrier,
    makeActor({ idx: 4, team: 'HOME', role: 'CB', x: -4, z: 5 }),
    makeActor({ idx: 6, team: 'HOME', role: 'CDM', x: 2, z: 12 }),
  ];
  const action2 = evaluateCarrierDecision({
    carrier: finalThirdCarrier,
    teammates: blockedForwardMates,
    opponents: [makeActor({ idx: 15, team: 'AWAY', role: 'RB', x: -16, z: 38 })],
    justKickedOff: false,
    forcedPenalty: false,
    roll: 0.95,
  });
  assert.notEqual(action2.type === 'PASS' && action2.kind === 'BACKWARD', true);
});

test('3c. 35m+ uzak şutlarda xG <= 0.04 ve kaleci kurtarış bonusu >= %94 uygulanır', () => {
  const longShot = evaluateShotDistanceModifiers(48, 76);
  const closeShot = evaluateShotDistanceModifiers(12, 76);

  assert.equal(longShot.isLongRange, true);
  assert.ok(longShot.maxXgCap <= 0.04);
  assert.ok(longShot.gkCatchSaveBonus >= 0.94);
  assert.ok(longShot.flightDurationSec >= 0.95);
  assert.equal(closeShot.isLongRange, false);
  assert.equal(closeShot.xgMul, 1);
});

test('4. 3D Taktik sahası: Kaleci kameraya en yakın (+Z), Forvet en uzak (-Z), Sol kanat -X', () => {
  const gkPos = tacticsSlotToWorld3D(0, -0.88);
  const stPos = tacticsSlotToWorld3D(0, 0.64);
  const lwPos = tacticsSlotToWorld3D(-0.7, 0.45);
  const rwPos = tacticsSlotToWorld3D(0.7, 0.45);

  assert.ok(gkPos.worldZ > 0, `GK worldZ (+Z near camera): ${gkPos.worldZ}`);
  assert.ok(stPos.worldZ < 0, `ST worldZ (-Z far background): ${stPos.worldZ}`);
  assert.ok(gkPos.worldZ > stPos.worldZ);
  assert.ok(lwPos.worldX < 0);
  assert.ok(rwPos.worldX > 0);

  const roundtrip = world3DToTacticsSlot(lwPos.worldX, lwPos.worldZ);
  assert.ok(Math.abs(roundtrip.nx - -0.7) <= 0.02);
  assert.ok(Math.abs(roundtrip.nz - 0.45) <= 0.02);
});

test('5. Yıldızlı En İyi 11 & En İyi Taktik: sakat/cezalıları eler, en yüksek güçlü diziliş + 11 + 9 yedeği seçer', () => {
  const clubs = createClubsForLeague('SUPER_LIG');
  const club: Club = structuredClone(clubs[0]);
  // Mark one high OVR player as injured and one exhausted
  const outfielders = club.players.filter((p) => p.naturalRole !== 'GK');
  outfielders[0].injuredWeeks = 3;
  outfielders[1].condition = 25;

  const currentTactics: TacticsConfig = {
    formation: '5-4-1',
    tacticalStyle: 'CONTROL_POSSESSION',
    mentality: 'BALANCED',
    pressing: 'MEDIUM',
    tempo: 'NORMAL',
    defensiveLine: 55,
    slots: FORMATION_TEMPLATES['5-4-1'].map((s, idx) => ({
      slotIndex: idx,
      role: s.role,
      x: s.x,
      z: s.z,
      playerId: club.players[idx]?.id ?? null,
    })),
    benchPlayerIds: [],
  };

  const result = pickBestLineupAndFormation(club, currentTactics);
  assert.notEqual(result.formation, 'CUSTOM');
  assert.equal(result.slots.length, 11);
  assert.ok(result.benchPlayerIds.length > 0 && result.benchPlayerIds.length <= 9);

  const starterIds = result.slots.map((s) => s.playerId);
  assert.equal(new Set(starterIds).size, 11);
  assert.ok(!starterIds.includes(outfielders[0].id), 'Sakat oyuncu ilk 11e alınmamalı');
  assert.ok(!starterIds.includes(outfielders[1].id), 'Aşırı yorgun oyuncu ilk 11e alınmamalı');
  assert.ok(result.overall >= 60);
});

test('6. Canlı değişiklik önerisi: <60% kondisyon, sarı kart, düşük rating ve sakat oyuncuları önerip uyumlu yedek eşler', () => {
  const club = createClubsForLeague('SUPER_LIG')[0];
  const tpl = FORMATION_TEMPLATES['4-2-3-1'];
  const gk = club.players.find((p) => p.naturalRole === 'GK')!;
  const field = club.players.filter((p) => p.naturalRole !== 'GK');
  const starters = [gk, ...field.slice(0, 10)];
  const bench = field.slice(10, 19);

  const slots = tpl.map((s, idx) => ({
    slotIndex: idx,
    role: s.role,
    x: s.x,
    z: s.z,
    playerId: starters[idx].id,
  }));

  const tiredSt = starters[10]; // ST
  const bookedCb = starters[2]; // CB
  const injuredMid = starters[6]; // CM

  const recs = evaluateLiveSubstitutions({
    slots,
    players: club.players,
    conditions: {
      [tiredSt.id]: 52,
      [bookedCb.id]: 84,
      [injuredMid.id]: 78,
    },
    injuredIds: [injuredMid.id],
    yellowCardIds: [bookedCb.id],
    redCardIds: [],
    benchPlayers: bench,
    playerStats: [
      { id: tiredSt.id, rating: 5.7, passes: 8, passesOk: 3, goals: 0 },
    ],
    minute: 62,
  });

  const injRec = recs.find((r) => r.playerId === injuredMid.id);
  const tiredRec = recs.find((r) => r.playerId === tiredSt.id);
  const bookedRec = recs.find((r) => r.playerId === bookedCb.id);

  assert.ok(injRec, 'Sakat oyuncu önerilmeli');
  assert.equal(injRec.urgency, 'CRITICAL');
  assert.ok(injRec.reasons.includes('INJURED'));
  assert.ok(injRec.recommendedBenchId);

  assert.ok(tiredRec, 'Yorgun ve düşük performanslı forvet önerilmeli');
  assert.ok(tiredRec.reasons.includes('LOW_CONDITION'));
  assert.ok(tiredRec.reasons.includes('LOW_RATING'));
  assert.ok(tiredRec.recommendedBenchId);

  assert.ok(bookedRec, 'Sarı kartlı savunma oyuncusu önerilmeli');
  assert.ok(bookedRec.reasons.includes('YELLOW_RISK'));
});

test('7. Santra formasyonu: 22 oyuncu kendi yarı sahasında, orta yuvarlak dışında ve çakışmasız dizilir', () => {
  const tpl = FORMATION_TEMPLATES['4-2-3-1'];
  const actors = [
    ...tpl.map((s, idx) => ({
      idx,
      baseX: s.x * 68 * 0.44,
      baseZ: s.z * 105 * 0.45,
      role: s.role,
      team: 'HOME' as const,
    })),
    ...tpl.map((s, idx) => ({
      idx: 11 + idx,
      baseX: -s.x * 68 * 0.44,
      baseZ: -s.z * 105 * 0.45,
      role: s.role,
      team: 'AWAY' as const,
    })),
  ];

  // Devre arası: AWAY santra yapar (11+10 = AWAY ST)
  const positions = resolveKickoffFormation(actors, 'AWAY', 21, 20, 52.5, 34);
  for (const a of actors) {
    const p = positions[a.idx];
    if (a.team === 'HOME') {
      assert.ok(p.z <= -0.35, `HOME ${a.role} own half z<=0, got ${p.z}`);
    } else {
      assert.ok(p.z >= 0.35, `AWAY ${a.role} own half z>=0, got ${p.z}`);
    }
    const isTakerOrSupport = a.team === 'AWAY' && (a.idx === 21 || a.idx === 20);
    if (!isTakerOrSupport) {
      assert.ok(Math.hypot(p.x, p.z) >= 10.2, `Non-taker ${a.team} ${a.role} outside center circle`);
    }
  }

  for (let i = 0; i < actors.length; i++) {
    for (let j = i + 1; j < actors.length; j++) {
      const pi = positions[actors[i].idx];
      const pj = positions[actors[j].idx];
      const d = Math.hypot(pi.x - pj.x, pi.z - pj.z);
      assert.ok(d >= 2.0, `No player overlap (${actors[i].role} vs ${actors[j].role}: ${d.toFixed(2)}m)`);
    }
  }
});

test('8. Enerji düşüşü: GK %92+ kalır; orta saha/kanat stoperden hızlı yorulup 65-85. dk %50-65 bandına iner', () => {
  const simSecAt78 = (78 / 90) * 54;
  const simSecAt90 = 54;

  const gk90 = 100 - computeMatchEnergyDrainPerSimSec({ role: 'GK', stamina: 65, pressing: 'HIGH', hasBall: false }) * simSecAt90;
  const cb78 = 100 - computeMatchEnergyDrainPerSimSec({ role: 'CB', stamina: 76, pressing: 'MEDIUM', hasBall: false }) * simSecAt78;
  const cm78 = 100 - computeMatchEnergyDrainPerSimSec({ role: 'CM', stamina: 70, pressing: 'HIGH', hasBall: false }) * simSecAt78;
  const lw78 = 100 - computeMatchEnergyDrainPerSimSec({ role: 'LW', stamina: 68, pressing: 'MEDIUM', hasBall: true }) * simSecAt78;
  const highStamLw78 = 100 - computeMatchEnergyDrainPerSimSec({ role: 'LW', stamina: 92, pressing: 'MEDIUM', hasBall: false }) * simSecAt78;

  assert.ok(gk90 >= 92, `GK at 90' must remain >= 92%, got ${gk90.toFixed(1)}%`);
  assert.ok(cb78 > cm78 && cb78 > lw78, `CB (${cb78.toFixed(1)}%) should tire slower than CM/LW`);
  assert.ok(lw78 >= 48 && lw78 <= 67, `LW at 78' should be in ~50-65% range, got ${lw78.toFixed(1)}%`);
  assert.ok(highStamLw78 > lw78, 'Higher stamina drains slower');
});

test('9. 2D/3D Taktik koşusu: hücumda bekler kanada açılır, ST ise kanatların önünde en uçta durur', () => {
  const mates = [
    { role: 'LW', z: 24 },
    { role: 'RW', z: 26 },
    { role: 'ST', z: 20 },
  ];
  const lbAtk = computeTacticalTargetPosition({
    role: 'LB',
    team: 'HOME',
    baseX: -20,
    baseZ: -15,
    ballX: -12,
    ballZ: 22,
    teamHasPossession: true,
    teammates: mates,
  });
  const lbDef = computeTacticalTargetPosition({
    role: 'LB',
    team: 'HOME',
    baseX: -20,
    baseZ: -15,
    ballX: -12,
    ballZ: -10,
    teamHasPossession: false,
    teammates: mates,
  });
  assert.ok(lbAtk.tz > lbDef.tz + 15, 'LB overlaps forward when team has ball');
  assert.ok(lbAtk.tx <= -20, 'LB stays wide on left flank');

  const stAtk = computeTacticalTargetPosition({
    role: 'ST',
    team: 'HOME',
    baseX: 0,
    baseZ: 18,
    ballX: -14,
    ballZ: 22,
    teamHasPossession: true,
    teammates: mates,
  });
  assert.ok(stAtk.tz > 26, `ST (${stAtk.tz.toFixed(1)}) must be ahead of RW (26)`);
});

test('10. Spiker santra cümlesi: derbi olmayan maçlarda "derbi" demez, sadece derbide derbi yazar', () => {
  const gsVsErz = buildKickoffCommentary({
    homeClubId: 'gs',
    awayClubId: 'erz',
    homeName: 'Kuzey Yıldızı SK',
    awayName: 'Palandöken Mavi FK',
  });
  assert.equal(/derbi/i.test(gsVsErz), false, `Should not say derby: ${gsVsErz}`);
  assert.match(gsVsErz, /Kuzey Yıldızı SK - Palandöken Mavi FK/);

  const gsVsFb = buildKickoffCommentary({
    homeClubId: 'gs',
    awayClubId: 'fb',
    homeName: 'Kuzey Yıldızı SK',
    awayName: 'Boğaz Kanaryaları',
  });
  assert.equal(/derbi/i.test(gsVsFb), true, `Expected derby label: ${gsVsFb}`);
});

test('11. 3lü ve 5li savunma dizilişlerinde LB/RB yerine LWB/RWB/LM/RM etiketleri kullanılır', () => {
  for (const form of ['3-5-2', '3-4-3', '3-4-2-1', '5-4-1', '5-3-2'] as const) {
    const roles = FORMATION_TEMPLATES[form].map((s) => s.role);
    assert.equal(roles.includes('LB'), false, `${form} LB içermemeli`);
    assert.equal(roles.includes('RB'), false, `${form} RB içermemeli`);
    const hasWingRole =
      roles.includes('LWB') || roles.includes('RWB') || roles.includes('LM') || roles.includes('RM');
    assert.equal(hasWingRole, true, `${form} LWB/RWB veya LM/RM içermeli`);
  }
  const roles352 = FORMATION_TEMPLATES['3-5-2'].map((s) => s.role);
  assert.ok(roles352.includes('LM') && roles352.includes('RM'), '3-5-2 LM/RM etiketine sahip olmalı');
});

test('12. 4-2-3-1 -> 3-5-2 diziliş geçişinde CAM oyuncusu RB/RM yerine doğal CAM mevkisinde kalır', () => {
  const club = createClubsForLeague('SUPER_LIG')[0];
  const tpl4231 = FORMATION_TEMPLATES['4-2-3-1'];
  const basePlayer = club.players[0];
  const mk = (id: string, naturalRole: Player['naturalRole'], ovr = 80): Player => ({
    ...basePlayer,
    id,
    naturalRole,
    positionGroup:
      naturalRole === 'GK'
        ? 'GK'
        : ['LB', 'LWB', 'CB', 'RB', 'RWB'].includes(naturalRole)
        ? 'DEF'
        : ['CDM', 'CM', 'LM', 'RM', 'CAM'].includes(naturalRole)
        ? 'MID'
        : 'FWD',
    secondaryRoles: [],
    ovr,
    injuredWeeks: 0,
    condition: 100,
    morale: 80,
  });

  const starters: Player[] = [
    mk('p_gk', 'GK', 81),
    mk('p_lb', 'LB', 79),
    mk('p_cb1', 'CB', 81),
    mk('p_cb2', 'CB', 80),
    mk('p_rb', 'RB', 79),
    mk('p_cdm1', 'CDM', 80),
    mk('p_cdm2', 'CDM', 78),
    mk('p_lw', 'LW', 81),
    mk('p_cam', 'CAM', 83),
    mk('p_rw', 'RW', 81),
    mk('p_st', 'ST', 82),
  ];
  const slots4231 = tpl4231.map((s, idx) => ({
    slotIndex: idx,
    role: s.role,
    x: s.x,
    z: s.z,
    playerId: starters[idx].id,
  }));

  const realigned = realignSlotsToFormation(slots4231, starters, '3-5-2');
  assert.equal(realigned.length, 11);
  assert.equal(new Set(realigned.map((s) => s.playerId)).size, 11);

  const camSlot = realigned.find((s) => s.role === 'CAM');
  const lmSlot = realigned.find((s) => s.role === 'LM');
  const rmSlot = realigned.find((s) => s.role === 'RM');
  assert.equal(camSlot?.playerId, 'p_cam', 'CAM oyuncusu 3-5-2 içinde CAM slotuna yerleşmeli');
  assert.ok(lmSlot?.playerId === 'p_lw' || lmSlot?.playerId === 'p_lb', 'LM slotuna sol kanat/bek yerleşmeli');
  assert.ok(rmSlot?.playerId === 'p_rw' || rmSlot?.playerId === 'p_rb', 'RM slotuna sağ kanat/bek yerleşmeli');
  const byId = new Map(starters.map((p) => [p.id, p]));
  for (const s of realigned) {
    const pl = byId.get(s.playerId!)!;
    assert.ok(pl, 'Her slotta geçerli bir oyuncu olmalı');
    assert.notEqual(pl.naturalRole === 'CAM' && s.role === 'RM', true, 'CAM oyuncusu RM/RB kanadına atılmamalı');
  }
});

test('13. Mevcut Dizilişte En İyi 11 seçili dizilişi (ör. 3-5-2) korur, En İyi Taktik & 11 serbestçe en iyiyi seçer', () => {
  const club = createClubsForLeague('SUPER_LIG')[0];
  const baseTactics: TacticsConfig = {
    formation: '3-5-2',
    tacticalStyle: 'CONTROL_POSSESSION',
    mentality: 'BALANCED',
    pressing: 'MEDIUM',
    tempo: 'NORMAL',
    defensiveLine: 55,
    slots: FORMATION_TEMPLATES['3-5-2'].map((s, idx) => ({
      slotIndex: idx,
      role: s.role,
      x: s.x,
      z: s.z,
      playerId: club.players[idx]?.id ?? null,
    })),
    benchPlayerIds: [],
  };

  const keepCurrent = pickBestLineupForCurrentFormation(club, baseTactics);
  assert.equal(keepCurrent.formation, '3-5-2', 'Seçili diziliş korunmalı');
  assert.equal(keepCurrent.slots.length, 11);
  assert.equal(new Set(keepCurrent.slots.map((s) => s.playerId)).size, 11);
  assert.ok(keepCurrent.slots.some((s) => s.role === 'LM'));
  assert.ok(keepCurrent.slots.some((s) => s.role === 'RM'));

  const autoBest = pickBestLineupAndFormation(club, baseTactics);
  assert.ok(autoBest.overall >= keepCurrent.overall - 0.1);
});

test('14. Akıllı yedek önerisi: CDM slotu için yedekte OVR 82 CM varken OVR 71 CDM yerine OVR 82 CM önerilir', () => {
  const club = createClubsForLeague('SUPER_LIG')[0];
  const tpl = FORMATION_TEMPLATES['4-2-3-1'];
  const basePlayer = club.players[0];
  const mk = (id: string, naturalRole: Player['naturalRole'], ovr: number): Player => ({
    ...basePlayer,
    id,
    naturalRole,
    positionGroup:
      naturalRole === 'GK'
        ? 'GK'
        : ['LB', 'LWB', 'CB', 'RB', 'RWB'].includes(naturalRole)
        ? 'DEF'
        : ['CDM', 'CM', 'LM', 'RM', 'CAM'].includes(naturalRole)
        ? 'MID'
        : 'FWD',
    secondaryRoles: [],
    ovr,
    injuredWeeks: 0,
    condition: 98,
    morale: 80,
  });

  const starters = tpl.map((s, i) => mk(`st_${i}`, s.role, 79));
  const weakCdm = mk('bench_cdm_71', 'CDM', 71);
  const strongCm = mk('bench_cm_82', 'CM', 82);

  const slots = tpl.map((s, idx) => ({
    slotIndex: idx,
    role: s.role,
    x: s.x,
    z: s.z,
    playerId: starters[idx].id,
  }));

  const tiredCdm = starters[5]; // CDM
  const recs = evaluateLiveSubstitutions({
    slots,
    players: [...starters, weakCdm, strongCm],
    conditions: { [tiredCdm.id]: 48 },
    injuredIds: [],
    yellowCardIds: [],
    redCardIds: [],
    benchPlayers: [weakCdm, strongCm],
    minute: 68,
  });

  const cdmRec = recs.find((r) => r.playerId === tiredCdm.id);
  assert.ok(cdmRec, 'Yorgun CDM için öneri üretilmeli');
  assert.equal(
    cdmRec.recommendedBenchId,
    'bench_cm_82',
    'OVR 82 uyumlu CM, OVR 71 CDM yerine önerilmeli'
  );

  // Yakın OVR'larda doğal mevki (OVR 77 CDM vs OVR 78 CM) hâlâ tercih edilmeli
  const closeCdm = mk('bench_cdm_77', 'CDM', 77);
  const closeCm = mk('bench_cm_78', 'CM', 78);
  const recsClose = evaluateLiveSubstitutions({
    slots,
    players: [...starters, closeCdm, closeCm],
    conditions: { [tiredCdm.id]: 48 },
    injuredIds: [],
    yellowCardIds: [],
    redCardIds: [],
    benchPlayers: [closeCdm, closeCm],
    minute: 68,
  });
  assert.equal(recsClose.find((r) => r.playerId === tiredCdm.id)?.recommendedBenchId, 'bench_cdm_77');
});

test('14. Akıllı duran top ve kaptan seçimi: GK penaltıcı olmaz, CB kornerci olmaz, kaptanlar farklı seçilir', () => {
  const club = createClubsForLeague('SUPER_LIG')[0];
  const tpl = FORMATION_TEMPLATES['4-2-3-1'];
  const best = pickBestLineupForCurrentFormation(club, {
    formation: '4-2-3-1',
    mentality: 'BALANCED',
    pressing: 'MEDIUM',
    tempo: 'NORMAL',
    defensiveLine: 55,
    slots: tpl.map((s, i) => ({
      slotIndex: i,
      role: s.role,
      x: s.x,
      z: s.z,
      playerId: club.players[i]?.id ?? null,
    })),
    benchPlayerIds: [],
  });
  const tactics: TacticsConfig = {
    formation: best.formation,
    mentality: 'BALANCED',
    pressing: 'MEDIUM',
    tempo: 'NORMAL',
    defensiveLine: 55,
    slots: best.slots,
    benchPlayerIds: best.benchPlayerIds,
  };

  const caps = computeSmartCaptains(club, tactics);
  assert.ok(caps.captainId, 'Kaptan seçilmeli');
  assert.ok(caps.viceCaptainId, 'Yardımcı kaptan seçilmeli');
  assert.notEqual(caps.captainId, caps.viceCaptainId, 'Kaptan ve yardımcı kaptan farklı olmalı');

  const sp = computeSmartSetPieces(club, tactics);
  const byId = new Map(club.players.map((p) => [p.id, p]));
  const pen = sp.penaltyTakerId ? byId.get(sp.penaltyTakerId) : undefined;
  const fk = sp.freeKickTakerId ? byId.get(sp.freeKickTakerId) : undefined;
  const cL = sp.cornerTakerLeftId ? byId.get(sp.cornerTakerLeftId) : undefined;
  const cR = sp.cornerTakerRightId ? byId.get(sp.cornerTakerRightId) : undefined;

  assert.ok(pen && pen.naturalRole !== 'GK' && pen.naturalRole !== 'CB', `Penaltıcı uygun olmalı: ${pen?.naturalRole}`);
  assert.ok(fk && fk.naturalRole !== 'GK' && fk.naturalRole !== 'CB', `Frikikçi uygun olmalı: ${fk?.naturalRole}`);
  assert.ok(cL && cL.naturalRole !== 'GK' && cL.naturalRole !== 'CB', `Sol kornerci uygun olmalı: ${cL?.naturalRole}`);
  assert.ok(cR && cR.naturalRole !== 'GK' && cR.naturalRole !== 'CB', `Sağ kornerci uygun olmalı: ${cR?.naturalRole}`);
  assert.notEqual(sp.cornerTakerLeftId, sp.cornerTakerRightId, 'Sol ve sağ korner için iki farklı oyuncu seçilmeli');
});


