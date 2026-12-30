import * as THREE from 'three';
import { GLTFLoader, type GLTF } from 'three/examples/jsm/loaders/GLTFLoader.js';
import type { PlayOptions, createRig } from '../rig';
import { HALF_PITCH_L, HALF_PITCH_W } from './pitchConstants';

export interface MatchGlbBundle {
  player: GLTF | null;
  goalkeeper: GLTF | null;
  stadium: GLTF | null;
  goal: GLTF | null;
  props: GLTF | null;
}

export type RigInstance = ReturnType<typeof createRig>;

export const GLB_MODEL_URLS = {
  player: '/models/player_rig.glb',
  goalkeeper: '/models/goalkeeper_rig.glb',
  stadium: '/models/stadium_modular.glb',
  goal: '/models/goal_net.glb',
  props: '/models/pitch_props.glb',
} as const;

const REQUESTED_PROP_NAMES = [
  'corner_flag',
  'dugout_bench',
  'fourth_official_board',
  'camera_tripod',
  'water_cooler',
] as const;

function loadSingleGltf(loader: GLTFLoader, url: string): Promise<GLTF> {
  return new Promise((resolve, reject) => {
    loader.load(url, resolve, undefined, reject);
  });
}

export async function loadMatchGlbBundle(): Promise<MatchGlbBundle> {
  const loader = new GLTFLoader();
  const [player, goalkeeper, stadium, goal, props] = await Promise.allSettled([
    loadSingleGltf(loader, GLB_MODEL_URLS.player),
    loadSingleGltf(loader, GLB_MODEL_URLS.goalkeeper),
    loadSingleGltf(loader, GLB_MODEL_URLS.stadium),
    loadSingleGltf(loader, GLB_MODEL_URLS.goal),
    loadSingleGltf(loader, GLB_MODEL_URLS.props),
  ]);

  return {
    player: player.status === 'fulfilled' ? player.value : null,
    goalkeeper: goalkeeper.status === 'fulfilled' ? goalkeeper.value : null,
    stadium: stadium.status === 'fulfilled' ? stadium.value : null,
    goal: goal.status === 'fulfilled' ? goal.value : null,
    props: props.status === 'fulfilled' ? props.value : null,
  };
}

export function getGltfClipSet(gltf: GLTF): Set<string> {
  return new Set(gltf.animations.map((c) => c.name));
}

export function safePlayRigAction(
  rig: RigInstance,
  clips: Set<string>,
  name: string,
  fade = 0.14,
  options?: PlayOptions,
): void {
  if (!clips.has(name)) return;
  try {
    rig.play(name, fade, options);
  } catch {
    // Missing clip guard: keep current animation active without crashing match loop
  }
}

function cloneSubtreeWithMaterials(
  source: THREE.Object3D,
  materialCache: Map<string, THREE.Material>,
  onMaterial?: (name: string, mat: THREE.MeshStandardMaterial) => void,
  castShadow = false,
  receiveShadow = false,
): THREE.Object3D {
  const copy = source.clone(true);
  copy.position.set(0, 0, 0);
  copy.rotation.set(0, 0, 0);
  copy.scale.set(1, 1, 1);

  copy.traverse((obj) => {
    if (!(obj instanceof THREE.Mesh)) return;
    obj.castShadow = castShadow;
    obj.receiveShadow = receiveShadow;

    const remapMat = (m: THREE.Material): THREE.Material => {
      const key = m.name || m.uuid;
      const existing = materialCache.get(key);
      if (existing) return existing;
      const cloned = m.clone();
      if (cloned instanceof THREE.MeshStandardMaterial && onMaterial) {
        onMaterial(cloned.name, cloned);
      }
      materialCache.set(key, cloned);
      return cloned;
    };

    if (Array.isArray(obj.material)) {
      obj.material = obj.material.map(remapMat);
    } else if (obj.material) {
      obj.material = remapMat(obj.material);
    }
  });
  return copy;
}

export interface BuiltGlbGoals {
  group: THREE.Group;
  netGroups: THREE.Group[];
  dispose: () => void;
}

export function buildGlbGoals(gltf: GLTF, isSoftwareGl: boolean): BuiltGlbGoals {
  const group = new THREE.Group();
  const netGroups: THREE.Group[] = [];
  const matCache = new Map<string, THREE.Material>();

  const customizeGoalMat = (name: string, mat: THREE.MeshStandardMaterial) => {
    if (name === 'post') {
      mat.color.set('#f8fafc');
      mat.roughness = 0.24;
      mat.metalness = 0.45;
    } else if (name === 'net') {
      mat.color.set('#e2e8f0');
      mat.transparent = true;
      mat.opacity = 0.78;
      mat.side = THREE.DoubleSide;
      mat.depthWrite = false;
    }
  };

  // GLB goal opening faces +Z, net extends into -Z.
  // South goal (z = -HALF_PITCH_L): rotY = 0 -> net extends to -54.52
  // North goal (z = +HALF_PITCH_L): rotY = PI -> net extends to +54.52
  [-1, 1].forEach((dir) => {
    const goalWrapper = new THREE.Group();
    goalWrapper.position.set(0, 0, dir * HALF_PITCH_L);
    goalWrapper.rotation.y = dir === -1 ? 0 : Math.PI;

    const cloned = cloneSubtreeWithMaterials(
      gltf.scene,
      matCache,
      customizeGoalMat,
      !isSoftwareGl,
      false,
    );
    const netObj = cloned.getObjectByName('goal_net');
    const netWrapper = new THREE.Group();
    if (netObj) {
      // Detach net into a wrapper anchored at the goal line so scale.z ripples only backward
      netObj.parent?.remove(netObj);
      netWrapper.add(netObj);
      goalWrapper.add(netWrapper);
    }
    goalWrapper.add(cloned);
    group.add(goalWrapper);
    netGroups.push(netWrapper);
  });

  return {
    group,
    netGroups,
    dispose: () => {
      matCache.forEach((m) => m.dispose());
    },
  };
}

export interface BuiltGlbStadium {
  group: THREE.Group;
  adMaterials: THREE.MeshStandardMaterial[];
  dispose: () => void;
}

export function buildModularGlbStadium(
  gltf: GLTF,
  options: {
    homePrimary: string;
    awayPrimary: string;
    competitionAccent: string;
    isSoftwareGl: boolean;
  },
): BuiltGlbStadium {
  const group = new THREE.Group();
  const matCache = new Map<string, THREE.Material>();
  const adMaterials: THREE.MeshStandardMaterial[] = [];

  const standSrc = gltf.scene.getObjectByName('stand_straight');
  const cornerSrc = gltf.scene.getObjectByName('stand_corner');
  const roofSrc = gltf.scene.getObjectByName('roof_straight');
  const floodSrc = gltf.scene.getObjectByName('floodlight');
  const adSrc = gltf.scene.getObjectByName('ad_board');

  const tintSeat = new THREE.Color(options.homePrimary).lerp(new THREE.Color('#132234'), 0.45);
  const onStadiumMat = (name: string, mat: THREE.MeshStandardMaterial) => {
    if (name === 'concrete') {
      mat.color.set('#1e2c3c');
      mat.roughness = 0.88;
      mat.metalness = 0.08;
    } else if (name === 'seat') {
      mat.color.copy(tintSeat);
      mat.roughness = 0.65;
      mat.metalness = 0.08;
    } else if (name === 'roof') {
      mat.color.set('#141f2d');
      mat.roughness = 0.48;
      mat.metalness = 0.55;
      mat.side = THREE.DoubleSide;
    } else if (name === 'metal') {
      mat.color.set('#334155');
      mat.roughness = 0.4;
      mat.metalness = 0.72;
    } else if (name === 'lamp') {
      mat.color.set('#ffffff');
      mat.emissive.set('#fef9c3');
      mat.emissiveIntensity = 3.0;
    } else if (name === 'ad_panel') {
      mat.color.set('#0c1724');
      mat.emissive.set(options.competitionAccent);
      mat.emissiveIntensity = 0.2;
      mat.roughness = 0.38;
      adMaterials.push(mat);
    }
  };

  const castShadow = !options.isSoftwareGl;
  const receiveShadow = true;

  // Straight stand module: x ∈ [-5, +5] (10m wide), z ∈ [-8, 0], faces +Z, rises toward -Z.
  // roof_straight matches exact local origin & orientation.
  // stand_corner: (-X,-Z) quadrant, r_min = 6m, r_max = 14m, faces (+X,+Z).
  // Exact seamless perimeter:
  //   West front edge x = -40, East front edge x = +40, z ∈ [-50, +50] (10 x 10m segments)
  //   South front edge z = -56, North front edge z = +56, x ∈ [-35, +35] (7 x 10m segments)
  //   4 corners centered at (±34, 0, ±50)
  const addStandAndRoof = (x: number, z: number, rotY: number) => {
    if (standSrc) {
      const s = cloneSubtreeWithMaterials(standSrc, matCache, onStadiumMat, castShadow, receiveShadow);
      s.position.set(x, 0, z);
      s.rotation.y = rotY;
      group.add(s);
    }
    if (roofSrc) {
      const r = cloneSubtreeWithMaterials(roofSrc, matCache, onStadiumMat, castShadow, false);
      r.position.set(x, 0, z);
      r.rotation.y = rotY;
      group.add(r);
    }
  };

  for (let z = -45; z <= 45; z += 10) {
    addStandAndRoof(-40, z, Math.PI / 2); // West -> faces +X
    addStandAndRoof(40, z, -Math.PI / 2); // East -> faces -X
  }
  for (let x = -30; x <= 30; x += 10) {
    addStandAndRoof(x, -56, 0); // South -> faces +Z
    addStandAndRoof(x, 56, Math.PI); // North -> faces -Z
  }

  if (cornerSrc) {
    const cornerPlacements: Array<[number, number, number]> = [
      [-34, -50, 0],
      [34, -50, -Math.PI / 2],
      [34, 50, Math.PI],
      [-34, 50, Math.PI / 2],
    ];
    cornerPlacements.forEach(([cx, cz, ry]) => {
      const c = cloneSubtreeWithMaterials(cornerSrc, matCache, onStadiumMat, castShadow, receiveShadow);
      c.position.set(cx, 0, cz);
      c.rotation.y = ry;
      group.add(c);
    });
  }

  // 4 Floodlight Towers behind the corner stands aimed at center circle
  if (floodSrc) {
    const towerCoords: Array<[number, number]> = [
      [-51, -67],
      [51, -67],
      [51, 67],
      [-51, 67],
    ];
    towerCoords.forEach(([tx, tz]) => {
      const tower = cloneSubtreeWithMaterials(floodSrc, matCache, onStadiumMat, false, false);
      tower.position.set(tx, 0, tz);
      tower.scale.setScalar(1.18);
      tower.rotation.y = Math.atan2(-tx, -tz);
      group.add(tower);
    });
  }

  // Perimeter LED ad_board modules (6m wide along X)
  if (adSrc) {
    for (let z = -48; z <= 48; z += 6) {
      // Leave slight gap around team dugouts on East touchline
      const inEastDugoutZone = Math.abs(z - 11.5) < 4.5 || Math.abs(z + 11.5) < 4.5;
      if (!inEastDugoutZone) {
        const ea = cloneSubtreeWithMaterials(adSrc, matCache, onStadiumMat, false, false);
        ea.position.set(HALF_PITCH_W + 3.6, 0, z);
        ea.rotation.y = -Math.PI / 2;
        group.add(ea);
      }
      const wa = cloneSubtreeWithMaterials(adSrc, matCache, onStadiumMat, false, false);
      wa.position.set(-(HALF_PITCH_W + 3.6), 0, z);
      wa.rotation.y = Math.PI / 2;
      group.add(wa);
    }
    for (let x = -30; x <= 30; x += 6) {
      const sa = cloneSubtreeWithMaterials(adSrc, matCache, onStadiumMat, false, false);
      sa.position.set(x, 0, -(HALF_PITCH_L + 3.0));
      sa.rotation.y = 0;
      group.add(sa);

      const na = cloneSubtreeWithMaterials(adSrc, matCache, onStadiumMat, false, false);
      na.position.set(x, 0, HALF_PITCH_L + 3.0);
      na.rotation.y = Math.PI;
      group.add(na);
    }
  }

  return {
    group,
    adMaterials,
    dispose: () => {
      matCache.forEach((m) => m.dispose());
    },
  };
}

export interface BuiltGlbProps {
  group: THREE.Group;
  flagGroups: THREE.Object3D[];
  missingRequestedNames: string[];
  dispose: () => void;
}

export function buildGlbPitchProps(
  gltf: GLTF,
  options: { competitionAccent: string; isSoftwareGl: boolean },
): BuiltGlbProps {
  const group = new THREE.Group();
  const flagGroups: THREE.Object3D[] = [];
  const matCache = new Map<string, THREE.Material>();

  const onPropMat = (name: string, mat: THREE.MeshStandardMaterial) => {
    if (name === 'flag') {
      mat.color.set(options.competitionAccent);
      mat.side = THREE.DoubleSide;
      mat.roughness = 0.55;
    } else if (name === 'glass') {
      mat.color.set('#38bdf8');
      mat.transparent = true;
      mat.opacity = 0.42;
      mat.roughness = 0.12;
      mat.metalness = 0.3;
    } else if (name === 'cone') {
      mat.color.set('#f97316');
      mat.roughness = 0.5;
    }
  };

  const flagSrc = gltf.scene.getObjectByName('corner_flag');
  if (flagSrc) {
    const corners: Array<[number, number, number]> = [
      [-HALF_PITCH_W, -HALF_PITCH_L, 0],
      [HALF_PITCH_W, -HALF_PITCH_L, Math.PI],
      [-HALF_PITCH_W, HALF_PITCH_L, 0],
      [HALF_PITCH_W, HALF_PITCH_L, Math.PI],
    ];
    corners.forEach(([cx, cz, ry]) => {
      const f = cloneSubtreeWithMaterials(flagSrc, matCache, onPropMat, false, false);
      f.position.set(cx, 0, cz);
      f.rotation.y = ry;
      group.add(f);
      flagGroups.push(f);
    });
  }

  // Dugouts: actual GLB node name is 'dugout' (6.2m wide x 1.9m deep x 2.2m tall)
  const dugoutSrc =
    gltf.scene.getObjectByName('dugout') ?? gltf.scene.getObjectByName('dugout_bench');
  if (dugoutSrc) {
    [-11.5, 11.5].forEach((dz) => {
      const d = cloneSubtreeWithMaterials(dugoutSrc, matCache, onPropMat, !options.isSoftwareGl, true);
      d.position.set(HALF_PITCH_W + 4.9, 0, dz);
      d.rotation.y = -Math.PI / 2;
      group.add(d);
    });
  }

  // Warmup training cones along East touchline substitute zone
  const coneSrc = gltf.scene.getObjectByName('cone');
  if (coneSrc) {
    [-18.5, -21.0, -23.5, -26.0].forEach((cz) => {
      const c = cloneSubtreeWithMaterials(coneSrc, matCache, onPropMat, false, false);
      c.position.set(HALF_PITCH_W + 1.9, 0, cz);
      group.add(c);
    });
  }

  // Optional props safely guarded if absent from GLB
  const optionalPlacements: Array<[string, number, number, number]> = [
    ['fourth_official_board', HALF_PITCH_W + 2.4, 0, 0],
    ['camera_tripod', -(HALF_PITCH_W + 3.2), 0, 0],
    ['water_cooler', HALF_PITCH_W + 4.1, 0, -7.8],
  ];
  for (const [name, x, y, z] of optionalPlacements) {
    const src = gltf.scene.getObjectByName(name);
    if (src) {
      const inst = cloneSubtreeWithMaterials(src, matCache, onPropMat, false, false);
      inst.position.set(x, y, z);
      group.add(inst);
    }
  }

  const missingRequestedNames = REQUESTED_PROP_NAMES.filter((name) => {
    if (name === 'dugout_bench' && gltf.scene.getObjectByName('dugout')) return false;
    return !gltf.scene.getObjectByName(name);
  });

  return {
    group,
    flagGroups,
    missingRequestedNames,
    dispose: () => {
      matCache.forEach((m) => m.dispose());
    },
  };
}
