import * as THREE from 'three';
import { BALL_RADIUS, HALF_PITCH_L, HALF_PITCH_W } from './pitchConstants';

/**
 * Pure, zero-GC broadcast VFX & stadium atmosphere layer for the 3D match engine.
 * Works across LOW / MEDIUM / HIGH quality presets with automatic particle pooling.
 */

export interface MatchFxBundle {
  group: THREE.Group;
  updateBallTrail: (bx: number, by: number, bz: number, speed: number, dt: number) => void;
  resetBallTrail: () => void;
  spawnTurfBurst: (x: number, z: number, count?: number, tint?: string) => void;
  spawnGoalCelebration: (goalZ: number, teamColorHex: string, secondaryHex: string) => void;
  spawnShotRing: (x: number, z: number, tint?: string) => void;
  updateParticles: (dt: number) => void;
  updatePassTargetRing: (visible: boolean, x: number, z: number, colorHex: string, tAnim: number) => void;
  dispose: () => void;
}

const TRAIL_SEGMENTS = 14;
const PARTICLE_POOL_SIZE = 96;

interface ParticleSlot {
  active: boolean;
  life: number;
  maxLife: number;
  x: number;
  y: number;
  z: number;
  vx: number;
  vy: number;
  vz: number;
  gravity: number;
  baseScale: number;
  spin: number;
}

export function createMatchFx(
  scene: THREE.Scene,
  options: {
    highQuality: boolean;
    lowQuality: boolean;
    rand: () => number;
  },
): MatchFxBundle {
  const group = new THREE.Group();
  group.name = 'MatchBroadcastFX';
  scene.add(group);

  const disposables: Array<{ dispose: () => void }> = [];

  // 1. Deep night-stadium gradient sky dome (replaces flat solid black void above the roof)
  const skyGeo = new THREE.SphereGeometry(245, 24, 16);
  const skyMat = new THREE.ShaderMaterial({
    side: THREE.BackSide,
    depthWrite: false,
    fog: false,
    uniforms: {
      uTopColor: { value: new THREE.Color('#02060f') },
      uMidColor: { value: new THREE.Color('#071a33') },
      uHorizonColor: { value: new THREE.Color('#0e2f4f') },
    },
    vertexShader: `
      varying vec3 vWorldPos;
      void main() {
        vec4 wp = modelMatrix * vec4(position, 1.0);
        vWorldPos = wp.xyz;
        gl_Position = projectionMatrix * viewMatrix * wp;
      }
    `,
    fragmentShader: `
      uniform vec3 uTopColor;
      uniform vec3 uMidColor;
      uniform vec3 uHorizonColor;
      varying vec3 vWorldPos;
      void main() {
        float h = clamp(normalize(vWorldPos).y, 0.0, 1.0);
        vec3 col = mix(uHorizonColor, uMidColor, smoothstep(0.0, 0.28, h));
        col = mix(col, uTopColor, smoothstep(0.22, 0.85, h));
        gl_FragColor = vec4(col, 1.0);
      }
    `,
  });
  const skyDome = new THREE.Mesh(skyGeo, skyMat);
  group.add(skyDome);
  disposables.push(skyGeo, skyMat);

  // 2. Soft Volumetric Floodlight Cones from 4 corner towers (skipped on LOW for 60 FPS mobile)
  if (!options.lowQuality) {
    const coneGeo = new THREE.ConeGeometry(28, 72, 20, 1, true);
    coneGeo.translate(0, -36, 0);
    const coneMat = new THREE.MeshBasicMaterial({
      color: '#dbeafe',
      transparent: true,
      opacity: options.highQuality ? 0.042 : 0.028,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      side: THREE.DoubleSide,
    });
    const towers: Array<[number, number, number, number]> = [
      [-51, -67, -10, -18],
      [51, -67, 10, -18],
      [51, 67, 10, 18],
      [-51, 67, -10, 18],
    ];
    const up = new THREE.Vector3(0, -1, 0);
    towers.forEach(([tx, tz, aimX, aimZ]) => {
      const cone = new THREE.Mesh(coneGeo, coneMat);
      cone.position.set(tx, 52, tz);
      const dir = new THREE.Vector3(aimX - tx, -52, aimZ - tz).normalize();
      cone.quaternion.setFromUnitVectors(up, dir);
      group.add(cone);
    });
    disposables.push(coneGeo, coneMat);
  }

  // 3. Curved Speed-Reactive Ball Trail (zero-GC pooled spheres fading behind shots & crisp passes)
  const trailGeo = new THREE.SphereGeometry(BALL_RADIUS * 0.72, 8, 6);
  const trailMat = new THREE.MeshBasicMaterial({
    color: '#00e5ff',
    transparent: true,
    opacity: 0.42,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  const trailMesh = new THREE.InstancedMesh(trailGeo, trailMat, TRAIL_SEGMENTS);
  trailMesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  trailMesh.frustumCulled = false;
  group.add(trailMesh);
  disposables.push(trailGeo, trailMat);

  const trailPoints: Array<{ x: number; y: number; z: number; alpha: number }> = Array.from(
    { length: TRAIL_SEGMENTS },
    () => ({ x: 0, y: -10, z: 0, alpha: 0 }),
  );
  let trailSampleAcc = 0;
  let trailHead = 0;
  const dummy = new THREE.Object3D();
  const colorTmp = new THREE.Color();

  const resetBallTrail = () => {
    for (let i = 0; i < TRAIL_SEGMENTS; i++) {
      trailPoints[i].alpha = 0;
      dummy.position.set(0, -20, 0);
      dummy.scale.setScalar(0.001);
      dummy.updateMatrix();
      trailMesh.setMatrixAt(i, dummy.matrix);
    }
    trailMesh.instanceMatrix.needsUpdate = true;
  };
  resetBallTrail();

  const updateBallTrail = (bx: number, by: number, bz: number, speed: number, dt: number) => {
    trailSampleAcc += dt;
    const isFast = speed > 11.5;
    const isShot = speed > 21.0;

    if (trailSampleAcc >= 0.018) {
      trailSampleAcc = 0;
      if (isFast) {
        trailPoints[trailHead].x = bx;
        trailPoints[trailHead].y = Math.max(BALL_RADIUS, by);
        trailPoints[trailHead].z = bz;
        trailPoints[trailHead].alpha = isShot ? 0.92 : 0.48;
        trailHead = (trailHead + 1) % TRAIL_SEGMENTS;
      }
    }

    trailMat.color.set(isShot ? '#fbbf24' : '#38bdf8');
    for (let i = 0; i < TRAIL_SEGMENTS; i++) {
      const pt = trailPoints[i];
      pt.alpha = Math.max(0, pt.alpha - dt * 2.8);
      if (pt.alpha <= 0.02) {
        dummy.position.set(0, -20, 0);
        dummy.scale.setScalar(0.001);
      } else {
        dummy.position.set(pt.x, pt.y, pt.z);
        const s = 0.25 + pt.alpha * 0.72;
        dummy.scale.setScalar(s);
      }
      dummy.updateMatrix();
      trailMesh.setMatrixAt(i, dummy.matrix);
    }
    trailMesh.instanceMatrix.needsUpdate = true;
  };

  // 4. Pooled InstancedMesh Particles (turf puffs on slides/cuts + team confetti/sparks on goals)
  const pGeo = new THREE.BoxGeometry(0.18, 0.12, 0.18);
  const pMat = new THREE.MeshBasicMaterial({
    color: '#ffffff',
    transparent: true,
    opacity: 0.92,
    depthWrite: false,
  });
  const pMesh = new THREE.InstancedMesh(pGeo, pMat, PARTICLE_POOL_SIZE);
  pMesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  pMesh.frustumCulled = false;
  group.add(pMesh);
  disposables.push(pGeo, pMat);

  const slots: ParticleSlot[] = Array.from({ length: PARTICLE_POOL_SIZE }, () => ({
    active: false,
    life: 0,
    maxLife: 1,
    x: 0,
    y: -20,
    z: 0,
    vx: 0,
    vy: 0,
    vz: 0,
    gravity: 9.8,
    baseScale: 1,
    spin: 0,
  }));
  let pCursor = 0;

  for (let i = 0; i < PARTICLE_POOL_SIZE; i++) {
    dummy.position.set(0, -20, 0);
    dummy.scale.setScalar(0.001);
    dummy.updateMatrix();
    pMesh.setMatrixAt(i, dummy.matrix);
    pMesh.setColorAt(i, colorTmp.set('#ffffff'));
  }
  pMesh.instanceMatrix.needsUpdate = true;
  if (pMesh.instanceColor) pMesh.instanceColor.needsUpdate = true;

  const allocParticle = (cfg: Omit<ParticleSlot, 'active' | 'life'>, hex: string) => {
    const slot = slots[pCursor];
    pCursor = (pCursor + 1) % PARTICLE_POOL_SIZE;
    slot.active = true;
    slot.life = 0;
    slot.maxLife = cfg.maxLife;
    slot.x = cfg.x;
    slot.y = cfg.y;
    slot.z = cfg.z;
    slot.vx = cfg.vx;
    slot.vy = cfg.vy;
    slot.vz = cfg.vz;
    slot.gravity = cfg.gravity;
    slot.baseScale = cfg.baseScale;
    slot.spin = cfg.spin;
    pMesh.setColorAt(pCursor === 0 ? PARTICLE_POOL_SIZE - 1 : pCursor - 1, colorTmp.set(hex));
    if (pMesh.instanceColor) pMesh.instanceColor.needsUpdate = true;
  };

  const spawnTurfBurst = (x: number, z: number, count = 8, tint = '#4d7c0f') => {
    const actual = options.lowQuality ? Math.min(4, count) : count;
    for (let i = 0; i < actual; i++) {
      const ang = options.rand() * Math.PI * 2;
      const spd = 1.2 + options.rand() * 3.1;
      allocParticle(
        {
          maxLife: 0.42 + options.rand() * 0.28,
          x: x + (options.rand() - 0.5) * 0.45,
          y: 0.08,
          z: z + (options.rand() - 0.5) * 0.45,
          vx: Math.cos(ang) * spd,
          vy: 1.8 + options.rand() * 2.6,
          vz: Math.sin(ang) * spd,
          gravity: 9.8,
          baseScale: 0.55 + options.rand() * 0.55,
          spin: 6 + options.rand() * 8,
        },
        i % 3 === 0 ? '#a16207' : tint,
      );
    }
  };

  // 5. Expanding Shockwave Ring (shots & goals)
  const ringGeo = new THREE.RingGeometry(0.45, 0.72, 32);
  ringGeo.rotateX(-Math.PI / 2);
  const ringMat = new THREE.MeshBasicMaterial({
    color: '#b7ff4a',
    transparent: true,
    opacity: 0,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  const shockRing = new THREE.Mesh(ringGeo, ringMat);
  shockRing.position.set(0, 0.06, 0);
  shockRing.visible = false;
  group.add(shockRing);
  disposables.push(ringGeo, ringMat);

  let ringLife = 0;
  let ringMaxLife = 0.75;
  let ringMaxScale = 12;

  const spawnShotRing = (x: number, z: number, tint = '#fbbf24') => {
    shockRing.position.set(x, 0.07, z);
    ringMat.color.set(tint);
    ringLife = 0;
    ringMaxLife = 0.42;
    ringMaxScale = 3.8;
    shockRing.visible = true;
  };

  const spawnGoalCelebration = (goalZ: number, teamColorHex: string, secondaryHex: string) => {
    const count = options.lowQuality ? 22 : 48;
    const zSign = goalZ >= 0 ? 1 : -1;
    const baseZ = zSign * (HALF_PITCH_L + 1.6);
    for (let i = 0; i < count; i++) {
      const hex = i % 3 === 0 ? '#fbbf24' : i % 2 === 0 ? teamColorHex : secondaryHex;
      allocParticle(
        {
          maxLife: 1.45 + options.rand() * 1.15,
          x: (options.rand() - 0.5) * 14,
          y: 0.4 + options.rand() * 1.2,
          z: baseZ + (options.rand() - 0.5) * 2.5,
          vx: (options.rand() - 0.5) * 7.5,
          vy: 5.5 + options.rand() * 7.5,
          vz: -zSign * (0.8 + options.rand() * 3.8),
          gravity: 5.2,
          baseScale: 1.1 + options.rand() * 0.9,
          spin: 4 + options.rand() * 9,
        },
        hex,
      );
    }
    shockRing.position.set(0, 0.09, zSign * HALF_PITCH_L);
    ringMat.color.set(teamColorHex);
    ringLife = 0;
    ringMaxLife = 1.05;
    ringMaxScale = 16.5;
    shockRing.visible = true;
  };

  // 6. Broadcast Pass-Target Ground Ring (shows receiver clearly while ball is in flight)
  const targetGeo = new THREE.RingGeometry(0.75, 0.94, 28);
  targetGeo.rotateX(-Math.PI / 2);
  const targetMat = new THREE.MeshBasicMaterial({
    color: '#00e5ff',
    transparent: true,
    opacity: 0.55,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  const targetRing = new THREE.Mesh(targetGeo, targetMat);
  targetRing.visible = false;
  targetRing.position.y = 0.04;
  group.add(targetRing);
  disposables.push(targetGeo, targetMat);

  const updatePassTargetRing = (visible: boolean, x: number, z: number, colorHex: string, tAnim: number) => {
    targetRing.visible = visible;
    if (!visible) return;
    targetRing.position.set(
      Math.max(-HALF_PITCH_W, Math.min(HALF_PITCH_W, x)),
      0.045,
      Math.max(-HALF_PITCH_L, Math.min(HALF_PITCH_L, z)),
    );
    targetMat.color.set(colorHex);
    const pulse = 0.9 + Math.sin(tAnim * 9.5) * 0.14;
    targetRing.scale.setScalar(pulse);
    targetMat.opacity = 0.36 + Math.sin(tAnim * 9.5) * 0.14;
  };

  const updateParticles = (dt: number) => {
    const safeDt = Math.min(0.05, Math.max(0, dt));
    let dirty = false;
    for (let i = 0; i < PARTICLE_POOL_SIZE; i++) {
      const slot = slots[i];
      if (!slot.active) continue;
      dirty = true;
      slot.life += safeDt;
      if (slot.life >= slot.maxLife) {
        slot.active = false;
        dummy.position.set(0, -20, 0);
        dummy.scale.setScalar(0.001);
      } else {
        slot.vy -= slot.gravity * safeDt;
        slot.x += slot.vx * safeDt;
        slot.y = Math.max(0.04, slot.y + slot.vy * safeDt);
        slot.z += slot.vz * safeDt;
        const fade = 1 - slot.life / slot.maxLife;
        dummy.position.set(slot.x, slot.y, slot.z);
        dummy.rotation.set(slot.life * slot.spin, slot.life * slot.spin * 0.7, 0);
        dummy.scale.setScalar(Math.max(0.01, slot.baseScale * fade));
      }
      dummy.updateMatrix();
      pMesh.setMatrixAt(i, dummy.matrix);
    }
    if (dirty) pMesh.instanceMatrix.needsUpdate = true;

    if (shockRing.visible) {
      ringLife += safeDt;
      if (ringLife >= ringMaxLife) {
        shockRing.visible = false;
        ringMat.opacity = 0;
      } else {
        const u = ringLife / ringMaxLife;
        const eased = 1 - Math.pow(1 - u, 3);
        shockRing.scale.setScalar(0.6 + eased * ringMaxScale);
        ringMat.opacity = (1 - u) * 0.65;
      }
    }
  };

  return {
    group,
    updateBallTrail,
    resetBallTrail,
    spawnTurfBurst,
    spawnGoalCelebration,
    spawnShotRing,
    updateParticles,
    updatePassTargetRing,
    dispose: () => {
      scene.remove(group);
      disposables.forEach((d) => d.dispose());
    },
  };
}
