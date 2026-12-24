/**
 * Pure carrier velocity smoothing, dribble-ball sync, and decision hysteresis helpers.
 * Decoupled from Three.js so motion continuity is directly unit-testable with node:test.
 */

export interface Vec2 {
  x: number;
  z: number;
}

export interface Vel2 {
  vx: number;
  vz: number;
}

export interface ShotWindowInput {
  carrierX: number;
  carrierZ: number;
  team: 'HOME' | 'AWAY';
  role: string;
  opponents: Array<{ x: number; z: number; sentOff?: boolean }>;
  halfPitchL?: number;
}

const ATTACKING_ROLES = new Set(['ST', 'CF', 'FW', 'SS', 'LW', 'RW', 'CAM']);

const clamp = (v: number, min: number, max: number) => Math.max(min, Math.min(max, v));

/**
 * Frame-rate independent exponential velocity smoothing.
 * Never zeroes or snaps velocity instantaneously across ticks.
 */
export function dampVelocity2D(
  curVx: number,
  curVz: number,
  targetVx: number,
  targetVz: number,
  dt: number,
  accelRate = 9.5,
  decelRate = 6.5
): Vel2 {
  const safeDt = Math.max(0, dt);
  if (safeDt === 0) return { vx: curVx, vz: curVz };

  const curSpeed = Math.hypot(curVx, curVz);
  const tgtSpeed = Math.hypot(targetVx, targetVz);
  const rate = tgtSpeed >= curSpeed ? accelRate : decelRate;
  const alpha = 1 - Math.exp(-rate * safeDt);

  return {
    vx: curVx + (targetVx - curVx) * alpha,
    vz: curVz + (targetVz - curVz) * alpha,
  };
}

/**
 * Computes a smooth lead point slightly ahead of the carrier's velocity vector
 * so the ball stays in natural dribble range without forcing the carrier to wait.
 */
export function computeDribbleBallTarget(
  carrierX: number,
  carrierZ: number,
  carrierVx: number,
  carrierVz: number,
  fallbackDirX: number,
  fallbackDirZ: number,
  stridePhase: number,
  halfPitchW = 34,
  halfPitchL = 52.5
): Vec2 {
  const speed = Math.hypot(carrierVx, carrierVz);
  let dirX = fallbackDirX;
  let dirZ = fallbackDirZ;
  if (speed > 0.35) {
    dirX = carrierVx / speed;
    dirZ = carrierVz / speed;
  } else {
    const fbLen = Math.hypot(fallbackDirX, fallbackDirZ);
    if (fbLen > 1e-4) {
      dirX = fallbackDirX / fbLen;
      dirZ = fallbackDirZ / fbLen;
    } else {
      dirX = 0;
      dirZ = 1;
    }
  }

  const speedNorm = clamp(speed / 9.0, 0, 1);
  const touchPulse = Math.max(0, Math.sin(stridePhase)) * 0.18;
  const leadDist = 0.62 + speedNorm * 0.42 + touchPulse;

  return {
    x: clamp(carrierX + dirX * leadDist, -halfPitchW * 0.94, halfPitchW * 0.94),
    z: clamp(carrierZ + dirZ * leadDist, -halfPitchL * 0.96, halfPitchL * 0.96),
  };
}

/**
 * Smoothly guides the dribbled ball toward its lead target ahead of the carrier.
 * Avoids hard teleporting/snapping while keeping the ball synchronized with stride momentum.
 */
export function stepDribbledBall(
  ballX: number,
  ballZ: number,
  ballVx: number,
  ballVz: number,
  targetX: number,
  targetZ: number,
  carrierVx: number,
  carrierVz: number,
  dt: number,
  followRate = 11.5
): { x: number; z: number; vx: number; vz: number } {
  const safeDt = Math.max(0, dt);
  if (safeDt === 0) return { x: ballX, z: ballZ, vx: ballVx, vz: ballVz };

  const dx = targetX - ballX;
  const dz = targetZ - ballZ;
  const dist = Math.hypot(dx, dz);

  // Use strong but smooth pull only when close; damp hard when catching up after a touch.
  const adaptiveRate = dist > 2.2 ? followRate * 0.72 : followRate;
  const alpha = 1 - Math.exp(-adaptiveRate * safeDt);

  const nextX = ballX + dx * alpha;
  const nextZ = ballZ + dz * alpha;

  const desiredVx = carrierVx + clamp(dx * 3.0, -5.5, 5.5);
  const desiredVz = carrierVz + clamp(dz * 3.0, -5.5, 5.5);
  const vAlpha = 1 - Math.exp(-10 * safeDt);

  return {
    x: nextX,
    z: nextZ,
    vx: ballVx + (desiredVx - ballVx) * vAlpha,
    vz: ballVz + (desiredVz - ballVz) * vAlpha,
  };
}

/**
 * Decision hysteresis helper:
 * Keeps a locked dribble moving until a high-value shooting window clearly opens,
 * eliminating frame-by-frame "dribble vs shoot" hesitation inside the box.
 */
export function shouldOverrideDribbleForShot(input: ShotWindowInput): boolean {
  const halfL = input.halfPitchL ?? 52.5;
  const attackDir = input.team === 'HOME' ? 1 : -1;
  const goalZ = attackDir * halfL;
  const goalDepthDist = (goalZ - input.carrierZ) * attackDir;

  if (goalDepthDist < 2.0 || goalDepthDist > 21.0) return false;

  let immediateBlocker = false;
  for (const opp of input.opponents) {
    if (opp.sentOff) continue;
    const relZ = (opp.z - input.carrierZ) * attackDir;
    const absDx = Math.abs(opp.x - input.carrierX);
    if (relZ > 0 && relZ < 2.2 && absDx < 1.65) {
      immediateBlocker = true;
      break;
    }
  }

  if (immediateBlocker) return false;

  const inPrimeBox = goalDepthDist <= 15.8 && Math.abs(input.carrierX) <= 16.5;
  if (inPrimeBox) return true;

  const isAttacker = ATTACKING_ROLES.has(input.role);
  return isAttacker && goalDepthDist <= 20.5 && Math.abs(input.carrierX) <= 13.0;
}

/**
 * Decides whether a locked dribble action should keep running instead of re-evaluating AI.
 */
export function shouldKeepDribbleLock(input: {
  lockTimer: number;
  carrierX: number;
  carrierZ: number;
  targetX: number;
  targetZ: number;
  shotWindowOpen: boolean;
}): boolean {
  if (input.shotWindowOpen) return false;
  if (input.lockTimer <= 0) return false;
  const distToTarget = Math.hypot(input.targetX - input.carrierX, input.targetZ - input.carrierZ);
  return distToTarget > 1.35;
}
