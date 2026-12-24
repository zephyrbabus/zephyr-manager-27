import assert from 'node:assert/strict';
import test from 'node:test';
import { createClubsForLeague, buildTacticsForClub, buildDefaultBenchForClub } from './database';
import {
  acceptPlayerCareerOffer,
  applyPlayerWeeklyTraining,
  buildKeyMomentPrompt,
  computeBallonDorStandingScore,
  createExistingStarCareer,
  createWonderkidCareer,
  determinePlayerMatchdayPlan,
  resolveKeyMomentChoice,
  retirePlayerCareer,
  stepPlayerCareerAfterMatch,
  upgradePrivateCoach,
} from './playerCareerEngine';
import { TacticsConfig } from './types';

test('Wonderkid & Existing Star Player Career creation', () => {
  const clubs = createClubsForLeague('SUPER_LIG');
  const club = clubs[0];

  const { player: wk, career: wkCareer } = createWonderkidCareer({
    firstName: 'Emir',
    lastName: 'Kaya',
    nationality: 'TUR',
    role: 'CAM',
    archetype: 'PLAYMAKER',
    shirtNumber: 27,
    club,
    leagueId: 'SUPER_LIG',
    appearance: club.players[0].appearance,
  });

  assert.equal(wk.age, 17);
  assert.ok(wk.potential >= 88);
  assert.equal(wkCareer.origin, 'CREATED_WONDERKID');
  assert.equal(wkCareer.milestones.length, 1);

  const star = club.players.find((p) => p.positionGroup === 'FWD') ?? club.players[0];
  const starCareer = createExistingStarCareer(star, club, 'SUPER_LIG');
  assert.equal(starCareer.origin, 'EXISTING_STAR');
  assert.equal(starCareer.playerId, star.id);
});

test('Hybrid 3D Key Moments, Matchday Plan, Weekly Training, Trust/Promise, Offers, and Retirement', () => {
  const clubs = createClubsForLeague('SUPER_LIG');
  const club = clubs[0];
  const { player: wk, career: initCareer } = createWonderkidCareer({
    firstName: 'Kerem',
    lastName: 'Demir',
    nationality: 'TUR',
    role: 'ST',
    archetype: 'POACHER',
    shirtNumber: 99,
    club,
    leagueId: 'SUPER_LIG',
    appearance: club.players[0].appearance,
  });

  const clubWithPlayer = { ...club, players: [wk, ...club.players] };
  const slots = buildTacticsForClub(clubWithPlayer, clubWithPlayer.preferredFormation);
  const tactics: TacticsConfig = {
    formation: clubWithPlayer.preferredFormation,
    mentality: 'BALANCED',
    pressing: 'MEDIUM',
    tempo: 'NORMAL',
    defensiveLine: 55,
    slots,
    benchPlayerIds: buildDefaultBenchForClub(clubWithPlayer, slots),
  };

  const plan = determinePlayerMatchdayPlan(initCareer, clubWithPlayer, tactics, 10);
  assert.ok(plan.status === 'STARTER' || plan.status === 'BENCH' || plan.status === 'RESERVE');

  const prompt = buildKeyMomentPrompt('FINISHING_1V1', 64, wk, 'Fenerbahçe', 0, 123);
  assert.equal(prompt.options.length, 3);
  assert.ok(prompt.options.every((o) => o.successChancePct >= 25 && o.successChancePct <= 95));
  const outcome = resolveKeyMomentChoice(prompt, prompt.options[0].id, 123);
  assert.ok(typeof outcome.summaryTr === 'string' && outcome.summaryTr.length > 0);

  // Private coach upgrade + weekly training
  const coachAttempt = upgradePrivateCoach({ ...initCareer, personalFunds: 200_000 });
  assert.equal(coachAttempt.ok, true);
  assert.equal(coachAttempt.career.privateCoachLevel, 1);

  const trained = applyPlayerWeeklyTraining(wk, coachAttempt.career, 1);
  assert.ok(trained.player.growthProgress > 0 || trained.grewOvr);

  // Post-match step with great rating bumps trust & records milestone
  const post = stepPlayerCareerAfterMatch(
    trained.player,
    coachAttempt.career,
    clubs,
    {
      rating: 8.6,
      goals: 2,
      assists: 1,
      playedMinutes: 90,
      isNationalMatch: false,
      currentWeek: 2,
      seasonNumber: 1,
    },
    77
  );
  assert.ok(post.updatedCareer.managerTrust > initCareer.managerTrust);
  assert.equal(post.updatedCareer.careerGoals, 2);
  assert.ok(post.newMilestones.some((m) => m.id === 'ms_first_goal'));

  // Poor matches trigger coach crisis + promise
  const afterDrop = stepPlayerCareerAfterMatch(
    post.updatedPlayer,
    { ...post.updatedCareer, managerTrust: 38 },
    clubs,
    {
      rating: 5.4,
      goals: 0,
      assists: 0,
      playedMinutes: 75,
      isNationalMatch: false,
      currentWeek: 3,
      seasonNumber: 1,
    },
    78
  );
  assert.equal(afterDrop.updatedCareer.coachCrisisActive, true);
  assert.ok(afterDrop.updatedCareer.coachPromise?.active);

  // Request transfer -> accept incoming offer
  const offered = stepPlayerCareerAfterMatch(
    afterDrop.updatedPlayer,
    { ...afterDrop.updatedCareer, transferRequestStatus: 'TRANSFER_REQUESTED' },
    clubs,
    {
      rating: 7.4,
      goals: 1,
      assists: 0,
      playedMinutes: 90,
      isNationalMatch: false,
      currentWeek: 4,
      seasonNumber: 1,
    },
    79
  );
  assert.ok(offered.updatedCareer.incomingOffers.length > 0);
  const transferRes = acceptPlayerCareerOffer(
    offered.updatedPlayer,
    offered.updatedCareer,
    offered.updatedCareer.incomingOffers[0],
    clubs,
    1,
    4
  );
  assert.equal(transferRes.updatedCareer.clubId, offered.updatedCareer.incomingOffers[0].clubId);
  assert.equal(transferRes.updatedCareer.transferRequestStatus, 'NONE');

  // Ballon d'Or standing score & retirement
  const bdScore = computeBallonDorStandingScore(transferRes.updatedPlayer, transferRes.updatedCareer);
  assert.ok(bdScore > 80);

  const retired = retirePlayerCareer(transferRes.updatedCareer, transferRes.updatedPlayer, 5, 10);
  assert.equal(retired.retired, true);
  assert.ok(retired.retirementNote?.includes(transferRes.updatedPlayer.realName));
});
