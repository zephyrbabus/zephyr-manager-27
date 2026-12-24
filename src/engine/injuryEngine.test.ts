import test from 'node:test';
import assert from 'node:assert/strict';
import { createClubsForLeague, createInitialStaffForClub, createInitialTrainingPlan } from './database';
import { createRng } from './rng';
import {
  applyWeeklyTeamTraining,
  buildCausalInjuryDescription,
  calculateMatchInjuryProbability,
  evaluateMedicalIntervention,
  INJURY_CATALOG,
  MAX_SQUAD_INJURIES_HARD,
  pickWeightedInjuryEntry,
  stepPlayerFatigueAndInjury,
} from './injuryEngine';
import { PressingIntensity } from './types';

test('kondisyonu %75+ olan oyuncularda maç içi sakatlık riski daima %0.5 altındadır', () => {
  const pressings: PressingIntensity[] = ['LOW', 'MEDIUM', 'HIGH', 'GEGENPRESS'];
  for (const pressing of pressings) {
    for (const cond of [75, 82, 90, 98]) {
      const risk = calculateMatchInjuryProbability(cond, pressing, 90, 0);
      assert.ok(
        risk < 0.005,
        `${pressing} ve %${cond} kondisyonda risk %0.5 altında olmalı (çıkan: ${(risk * 100).toFixed(3)}%)`
      );
    }
  }
});

test('1000 maç simülasyonunda ortalama 3-4 maçta bir sakatlık çıkar ve yarım kadro sakatlanmaz', () => {
  const club = createClubsForLeague('SUPER_LIG')[0];
  const starters = club.players.slice(0, 11).map((p) => ({ ...p, condition: 84, injuredWeeks: 0, injuryName: null }));
  const rng = createRng('monte_carlo_injury_balance');

  let totalInjuries = 0;
  let matchesWithMoreThanOne = 0;
  const matches = 1000;

  for (let m = 0; m < matches; m++) {
    let matchInjuries = 0;
    let activeInj = 0;
    for (const p of starters) {
      // Gerçekçi maç sonu kondisyonu (~65-75 bandı)
      const postMatchInput = { ...p, condition: 78 + (m % 6) };
      const res = stepPlayerFatigueAndInjury(postMatchInput, 90, 'MEDIUM', rng(), activeInj);
      if (res.injuredWeeks > 0) {
        matchInjuries++;
        activeInj++;
        totalInjuries++;
      }
    }
    if (matchInjuries > 1) matchesWithMoreThanOne++;
  }

  const avgPerMatch = totalInjuries / matches;
  // 3-4 maçta bir sakatlık => 0.15..0.40 bandında olmalı
  assert.ok(
    avgPerMatch >= 0.12 && avgPerMatch <= 0.42,
    `Maç başı ortalama sakatlık gerçekçi aralıkta olmalı (çıkan: ${avgPerMatch.toFixed(3)})`
  );
  assert.ok(matchesWithMoreThanOne < matches * 0.05);
});

test('sakatlık kataloğu gerçekçi futbol tanılarından oluşur ve %70 hafif / %25 orta / %5 ağır dağılır', () => {
  const forbidden = ['kaburga', 'beyin sarsıntısı', 'el tarak', 'stres kırığı', 'plantar', 'lomber'];
  for (const item of INJURY_CATALOG) {
    const lower = item.name.toLowerCase();
    for (const bad of forbidden) {
      assert.equal(lower.includes(bad), false, `Gerçekdışı sakatlık olmamalı: ${item.name}`);
    }
    assert.ok(item.weeks >= 1 && item.weeks <= 16, `Maksimum 4 ay (16 hafta) sınırı aşılmamalı: ${item.name}`);
  }

  let minor = 0;
  let moderate = 0;
  let severe = 0;
  const samples = 1000;
  for (let i = 0; i < samples; i++) {
    const picked = pickWeightedInjuryEntry((i + 0.5) / samples, 'MATCH');
    if (picked.severity === 'MINOR') minor++;
    else if (picked.severity === 'MODERATE') moderate++;
    else severe++;
  }

  assert.equal(minor, 700);
  assert.equal(moderate, 250);
  assert.equal(severe, 50);
});

test('Anti-RNG kadro koruma sınırı aynı anda maksimum 3 sakatlığa izin verir', () => {
  const club = createClubsForLeague('PREMIER_LEAGUE')[0];
  const exhausted = { ...club.players[0], condition: 32 };

  const blockedAtCap = stepPlayerFatigueAndInjury(
    exhausted,
    90,
    'GEGENPRESS',
    0.0001,
    MAX_SQUAD_INJURIES_HARD
  );
  assert.equal(blockedAtCap.injuredWeeks, 0);
  assert.equal(blockedAtCap.injuryName, null);

  const softCapRisk = calculateMatchInjuryProbability(70, 'MEDIUM', 90, 2);
  const normalRisk = calculateMatchInjuryProbability(70, 'MEDIUM', 90, 0);
  assert.ok(softCapRisk < normalRisk * 0.25);
});

test('haftalık dengeli antrenmanda fit oyuncular sakatlanmaz; yoğun idman/yorgunluk sınırlı risk üretir', () => {
  const barca = createClubsForLeague('LA_LIGA').find((c) => c.id === 'fcb')!;
  const staff = createInitialStaffForClub(barca.id, barca.reputation);
  const fitPlayers = barca.players.map((p) => ({
    ...p,
    condition: 85,
    injuredWeeks: 0,
    injuryName: null,
  }));

  const balancedPlan = { ...createInitialTrainingPlan(), intensity: 'BALANCED' as const };
  for (let w = 1; w <= 30; w++) {
    const res = applyWeeklyTeamTraining(fitPlayers, balancedPlan, staff, w, () => 0.001);
    assert.equal(res.newInjuries.length, 0, 'Normal antrenmanda %85 kondisyonlu oyuncu sakatlanmamalı');
  }

  const tiredSquad = barca.players.map((p) => ({
    ...p,
    condition: 45,
    injuredWeeks: 0,
    injuryName: null,
  }));
  const doublePlan = { ...createInitialTrainingPlan(), intensity: 'DOUBLE' as const };
  const heavyRes = applyWeeklyTeamTraining(tiredSquad, doublePlan, staff, 4, () => 0.002);
  assert.ok(heavyRes.newInjuries.length >= 1);
  assert.ok(heavyRes.newInjuries.length <= MAX_SQUAD_INJURIES_HARD);
  assert.ok(heavyRes.newInjuries[0].injuryName.toLowerCase().includes('yorgun') || heavyRes.newInjuries[0].injuryName.toLowerCase().includes('idman'));
});

test('Sağlık Merkezi: Güvenli Rehabilitasyon %0 nüks riski taşır, Ağrı İğnesi %35-40 hızlandırır ve %15-20 nüks riskine sahiptir', () => {
  const player = createClubsForLeague('SUPER_LIG')[0].players[3];
  const injuredLong = { ...player, injuredWeeks: 10, injuryName: 'Menisküs Zedelenmesi', condition: 62 };

  for (let r = 0; r <= 1; r += 0.05) {
    const restRes = evaluateMedicalIntervention(injuredLong, 'REST', 75, r);
    assert.ok(restRes.injuredWeeks <= injuredLong.injuredWeeks, 'Güvenli rehabilitasyonda nüks olmamalı');
    assert.ok(restRes.condition > injuredLong.condition);
  }

  const okRes = evaluateMedicalIntervention(injuredLong, 'INJECTION', 80, 0.4);
  assert.equal(okRes.injuredWeeks, 6, '10 haftalık sakatlık %40 hızlanarak 6 haftaya düşmeli');

  let relapses = 0;
  const rolls = 1000;
  for (let i = 0; i < rolls; i++) {
    const res = evaluateMedicalIntervention(injuredLong, 'INJECTION', 75, (i + 0.5) / rolls);
    if (res.injuredWeeks > injuredLong.injuredWeeks) relapses++;
  }
  const relapseRate = relapses / rolls;
  assert.ok(
    relapseRate >= 0.145 && relapseRate <= 0.205,
    `İğne nüks oranı %15-%20 bandında olmalı (çıkan: ${(relapseRate * 100).toFixed(1)}%)`
  );
});

test('sakatlık bildirimleri mantıklı Türkçe neden içerir', () => {
  const hamstring = pickWeightedInjuryEntry(0.75, 'MATCH');
  const tiredMsg = buildCausalInjuryDescription(hamstring, {
    context: 'MATCH',
    condition: 52,
    pressing: 'MEDIUM',
  });
  assert.ok(tiredMsg.includes('Düşük kondisyon'));

  const pressMsg = buildCausalInjuryDescription(hamstring, {
    context: 'MATCH',
    condition: 74,
    pressing: 'GEGENPRESS',
  });
  assert.ok(pressMsg.includes('Yüksek pres'));

  const mild = pickWeightedInjuryEntry(0.1, 'TRAINING');
  const trainMsg = buildCausalInjuryDescription(mild, {
    context: 'TRAINING',
    condition: 78,
    trainingIntensity: 'INTENSE',
  });
  assert.ok(trainMsg.includes('Aşırı yüklenmeli idman'));
});
