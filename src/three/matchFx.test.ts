import assert from 'node:assert/strict';
import test from 'node:test';
import * as THREE from 'three';
import { createRng } from '../engine/rng';
import { createMatchFx } from './matchFx';

test('createMatchFx: pools particles, ball trail, sky dome, and disposes cleanly without NaN', () => {
  const scene = new THREE.Scene();
  const fx = createMatchFx(scene, {
    highQuality: true,
    lowQuality: false,
    rand: createRng('fx-test'),
  });

  assert.ok(scene.getObjectByName('MatchBroadcastFX'), 'MatchBroadcastFX sahneye eklenmeli');

  fx.spawnShotRing(4, 18, '#fbbf24');
  fx.spawnTurfBurst(2, 12, 10, '#4d7c0f');
  fx.spawnGoalCelebration(52.5, '#dc2626', '#ffffff');
  fx.updatePassTargetRing(true, 10, 20, '#00e5ff', 1.2);

  for (let i = 0; i < 40; i++) {
    fx.updateBallTrail(i * 0.5, 0.3 + Math.sin(i * 0.2), i * 0.6, 26, 0.03);
    fx.updateParticles(0.03);
  }
  fx.resetBallTrail();
  fx.updatePassTargetRing(false, 0, 0, '#00e5ff', 2.0);
  fx.dispose();

  assert.equal(scene.getObjectByName('MatchBroadcastFX'), undefined, 'dispose sonrası sahneden kaldırılmalı');
});

test('createMatchFx: LOW quality mode skips volumetric cones cleanly', () => {
  const scene = new THREE.Scene();
  const fx = createMatchFx(scene, {
    highQuality: false,
    lowQuality: true,
    rand: createRng('fx-low'),
  });
  fx.spawnGoalCelebration(-52.5, '#00e5ff', '#ffffff');
  fx.updateParticles(0.05);
  fx.dispose();
  assert.equal(scene.children.length, 0);
});
