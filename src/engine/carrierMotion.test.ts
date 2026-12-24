import assert from 'node:assert/strict';
import test from 'node:test';
import {
  computeDribbleBallTarget,
  dampVelocity2D,
  shouldKeepDribbleLock,
  shouldOverrideDribbleForShot,
  stepDribbledBall,
} from './carrierMotion';

test('dampVelocity2D accelerates smoothly without snapping to full speed in one tick', () => {
  const step1 = dampVelocity2D(0, 0, 8.5, 0, 0.016);
  assert.ok(step1.vx > 0 && step1.vx < 3.0, `expected smooth start, got ${step1.vx}`);
  assert.equal(step1.vz, 0);

  const step2 = dampVelocity2D(step1.vx, step1.vz, 8.5, 0, 0.016);
  assert.ok(step2.vx > step1.vx && step2.vx < 8.5, 'velocity should increase monotonically');
});

test('dampVelocity2D preserves momentum during shot follow-through (never zeroes in one tick)', () => {
  const after = dampVelocity2D(0, 8.2, 0, 0, 0.016);
  assert.ok(after.vz > 6.5 && after.vz < 8.2, `expected inertial decay, got ${after.vz}`);

  // Fast speed (4x dt ≈ 0.064s) still decays smoothly rather than hard-stopping
  const fastAfter = dampVelocity2D(0, 8.2, 0, 0, 0.064);
  assert.ok(fastAfter.vz > 4.0 && fastAfter.vz < 8.2, `expected smooth 4x decay, got ${fastAfter.vz}`);
});

test('dampVelocity2D handles zero dt without changing velocity', () => {
  const out = dampVelocity2D(3.1, -4.2, 0, 9.0, 0);
  assert.deepEqual(out, { vx: 3.1, vz: -4.2 });
});

test('computeDribbleBallTarget keeps ball smoothly ahead of carrier velocity vector', () => {
  const tgt = computeDribbleBallTarget(2, 30, 0, 8.0, 1, 0, Math.PI * 0.5, 34, 52.5);
  assert.ok(Math.abs(tgt.x - 2) < 0.001, 'ball stays aligned with velocity X');
  assert.ok(tgt.z > 30.8 && tgt.z < 31.35, `expected ball lead ~0.8..1.35m ahead, got ${tgt.z - 30}`);
});

test('computeDribbleBallTarget uses fallback direction when nearly stationary', () => {
  const tgt = computeDribbleBallTarget(0, 0, 0.05, 0.05, 0, -1, 0, 34, 52.5);
  assert.ok(tgt.z < -0.5 && tgt.z > -1.0);
});

test('stepDribbledBall moves smoothly forward with zero teleporting', () => {
  const start = { x: 0, z: 30, vx: 0, vz: 6 };
  const target = computeDribbleBallTarget(0, 30.2, 0, 8.0, 0, 1, 0.4);
  const next = stepDribbledBall(start.x, start.z, start.vx, start.vz, target.x, target.z, 0, 8.0, 0.016);
  assert.ok(next.z > start.z && next.z < target.z, 'ball approaches lead point smoothly');
  assert.ok(next.vz > start.vz && next.vz < 12, 'ball velocity ramps smoothly');
});

test('shouldOverrideDribbleForShot triggers immediately inside clear penalty box', () => {
  assert.equal(
    shouldOverrideDribbleForShot({
      carrierX: 4.5,
      carrierZ: 40.0, // 12.5m from goal
      team: 'HOME',
      role: 'ST',
      opponents: [{ x: 12, z: 44 }],
      halfPitchL: 52.5,
    }),
    true
  );
});

test('shouldOverrideDribbleForShot holds off when defender directly blocks shot lane', () => {
  assert.equal(
    shouldOverrideDribbleForShot({
      carrierX: 2.0,
      carrierZ: 40.0,
      team: 'HOME',
      role: 'ST',
      opponents: [{ x: 2.6, z: 41.4 }],
      halfPitchL: 52.5,
    }),
    false
  );
});

test('shouldOverrideDribbleForShot allows striker clear arc shot, blocks far midfield shots', () => {
  assert.equal(
    shouldOverrideDribbleForShot({
      carrierX: 3.0,
      carrierZ: 34.0, // 18.5m from goal
      team: 'HOME',
      role: 'ST',
      opponents: [],
      halfPitchL: 52.5,
    }),
    true
  );

  assert.equal(
    shouldOverrideDribbleForShot({
      carrierX: 3.0,
      carrierZ: 10.0, // 42.5m from goal
      team: 'HOME',
      role: 'ST',
      opponents: [],
      halfPitchL: 52.5,
    }),
    false
  );
});

test('shouldKeepDribbleLock prevents oscillation until lock ends, target reached, or shot opens', () => {
  assert.equal(
    shouldKeepDribbleLock({
      lockTimer: 0.35,
      carrierX: 0,
      carrierZ: 20,
      targetX: 0,
      targetZ: 28,
      shotWindowOpen: false,
    }),
    true
  );
  // Shot window overrides lock immediately for seamless dribble -> shot flow
  assert.equal(
    shouldKeepDribbleLock({
      lockTimer: 0.35,
      carrierX: 0,
      carrierZ: 40,
      targetX: 0,
      targetZ: 46,
      shotWindowOpen: true,
    }),
    false
  );
  // Reached waypoint releases lock
  assert.equal(
    shouldKeepDribbleLock({
      lockTimer: 0.35,
      carrierX: 0,
      carrierZ: 27.2,
      targetX: 0,
      targetZ: 28,
      shotWindowOpen: false,
    }),
    false
  );
});
