import assert from 'node:assert/strict';
import test from 'node:test';
import {
  computePlayerTrendArrow,
  computeTrainingLoadSummary,
  resolveSchedule7,
} from './trainingSystem';
import { Player, TrainingPlan } from './types';

test('resolveSchedule7 pads legacy 6-day plans with Sunday rest day', () => {
  const legacy: TrainingPlan = {
    intensity: 'BALANCED',
    sessions: [
      'TACTICS_SHAPE',
      'ATTACKING_FINISHING',
      'DEFENSIVE_PRESS',
      'PHYSICAL_ENDURANCE',
      'TECHNICAL_DRILLS',
      'MATCH_PREP',
    ],
    appliedWeek: 1,
  };
  const s7 = resolveSchedule7(legacy);
  assert.equal(s7.length, 7);
  assert.equal(s7[6], 'REST_DAY');
});

test('computeTrainingLoadSummary scales injury risk and condition drain with intensity', () => {
  const baseSessions = [
    'ATTACKING_FINISHING',
    'DEFENSIVE_PRESS',
    'PHYSICAL_ENDURANCE',
    'TACTICS_SHAPE',
    'SET_PIECES',
    'MATCH_PREP',
    'REST_DAY',
  ] as const;
  const low = computeTrainingLoadSummary({
    intensity: 'LOW',
    sessions: baseSessions.slice(0, 6),
    schedule7: [...baseSessions],
    appliedWeek: 1,
  });
  const dbl = computeTrainingLoadSummary({
    intensity: 'DOUBLE',
    sessions: baseSessions.slice(0, 6),
    schedule7: [...baseSessions],
    appliedWeek: 1,
  });
  assert.ok(dbl.injuryRiskPct > low.injuryRiskPct);
  assert.ok(dbl.conditionDrainPct < low.conditionDrainPct);
  assert.ok(dbl.developmentBonusPct > low.developmentBonusPct);
  assert.ok(dbl.injuryRiskPct <= 45 && low.injuryRiskPct >= 1);
});

test('computePlayerTrendArrow reflects wonderkid upside and veteran decline', () => {
  const wonderkid = {
    age: 19,
    ovr: 74,
    potential: 89,
    growthProgress: 0.6,
  } as Player;
  const veteran = {
    age: 35,
    ovr: 78,
    potential: 78,
    growthProgress: 0,
  } as Player;
  assert.equal(computePlayerTrendArrow(wonderkid).symbol, '▲');
  assert.equal(computePlayerTrendArrow(veteran).symbol, '↘');
});
