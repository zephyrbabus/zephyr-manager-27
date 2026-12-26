import * as THREE from 'three';
import { GLTFLoader, type GLTF } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js';

/**
 * CC0 1.0 Public Domain asset paths (see public/assets/cc0/NOTICE.txt):
 * - Quaternius Universal Animation Library 1 & 2 (21 humanoid motion clips)
 * - Quaternius Universal Base Characters (player.glb, hair.glb)
 * - ambientCG Grass005 PBR turf maps
 * - Freesound CC0 stadium & match MP3 recordings
 */
export const CC0_ASSET_URLS = {
  anims: '/assets/cc0/models/anims.glb',
  extraAnims: {
    cc0_victory_fist_pump: '/assets/cc0/anims-extra/victory-fist-pump.glb',
    cc0_cheer_two_arms: '/assets/cc0/anims-extra/cheer-two-arms.glb',
    cc0_clapping: '/assets/cc0/anims-extra/clapping.glb',
    cc0_walk_injured: '/assets/cc0/anims-extra/walk-injured.glb',
    cc0_tired_hunched: '/assets/cc0/anims-extra/tired-hunched.glb',
  },
  player: '/assets/cc0/models/player.glb',
  hair: '/assets/cc0/models/hair.glb',
  grassColor: '/assets/cc0/textures/grass_color.webp',
  grassNormal: '/assets/cc0/textures/grass_normal.webp',
  grassRough: '/assets/cc0/textures/grass_rough.webp',
  audio: {
    ambience: '/assets/cc0/audio/ambience.mp3',
    goal: '/assets/cc0/audio/goal.mp3',
    cheer: '/assets/cc0/audio/cheer.mp3',
    groan: '/assets/cc0/audio/groan.mp3',
    ooh: '/assets/cc0/audio/ooh.mp3',
    applause: '/assets/cc0/audio/applause.mp3',
    whistleLong: '/assets/cc0/audio/whistle_long.mp3',
    whistleShort: '/assets/cc0/audio/whistle_short.mp3',
    kick1: '/assets/cc0/audio/kick1.mp3',
    kick2: '/assets/cc0/audio/kick2.mp3',
  },
} as const;

/**
 * Source (Quaternius UAL 66-bone) → Target (ZM27 player_rig.glb 22-bone) map.
 * Clip names are prefixed with `cc0_` when merged onto player_rig.glb / goalkeeper_rig.glb
 * so all original clips remain untouched as safe fallbacks.
 */
export const CC0_CLIP_ALIASES: Record<string, string> = {
  Idle_Loop: 'cc0_idle',
  Walk_Loop: 'cc0_walk',
  Jog_Fwd_Loop: 'cc0_jog',
  Sprint_Loop: 'cc0_sprint',
  Slide_Start: 'cc0_slide_start',
  Slide_Loop: 'cc0_slide',
  Slide_Exit: 'cc0_slide_exit',
  Jump_Start: 'cc0_jump_start',
  Jump_Loop: 'cc0_jump_loop',
  Jump_Land: 'cc0_jump_land',
  Dance_Loop: 'cc0_celebrate_dance',
  Yes: 'cc0_celebrate_yes',
  OverhandThrow: 'cc0_throw',
  Hit_Chest: 'cc0_hit_chest',
  Hit_Knockback: 'cc0_hit_knockback',
  Roll: 'cc0_roll',
  LayToIdle: 'cc0_lay_to_idle',
  Idle_FoldArms_Loop: 'cc0_fold_arms',
  Idle_No_Loop: 'cc0_idle_no',
  Crouch_Idle_Loop: 'cc0_crouch',
  Death01: 'cc0_fall',
};

/**
 * Parent-before-child ordering of target rig bones for forward kinematics during retargeting.
 */
const TARGET_BONE_CHAIN: ReadonlyArray<{
  target: string;
  parent: string | null;
  source: string;
  /** Alternative casing used by Mesh2Motion CC0 rigs (e.g. `head` vs `Head`). */
  altSource?: string;
  /** Target arm bones hang along -Y while Quaternius arm bones point along ±X in T-pose. */
  alignZ?: number;
}> = [
  { target: 'Hips', parent: null, source: 'pelvis' },
  { target: 'Spine', parent: 'Hips', source: 'spine_01' },
  { target: 'Chest', parent: 'Spine', source: 'spine_03' },
  { target: 'Neck', parent: 'Chest', source: 'neck_01' },
  { target: 'Head', parent: 'Neck', source: 'Head', altSource: 'head' },
  { target: 'Clavicle_L', parent: 'Chest', source: 'clavicle_l' },
  { target: 'UpperArm_L', parent: 'Clavicle_L', source: 'upperarm_l', alignZ: Math.PI / 2 },
  { target: 'LowerArm_L', parent: 'UpperArm_L', source: 'lowerarm_l', alignZ: Math.PI / 2 },
  { target: 'Hand_L', parent: 'LowerArm_L', source: 'hand_l', alignZ: Math.PI / 2 },
  { target: 'Clavicle_R', parent: 'Chest', source: 'clavicle_r' },
  { target: 'UpperArm_R', parent: 'Clavicle_R', source: 'upperarm_r', alignZ: -Math.PI / 2 },
  { target: 'LowerArm_R', parent: 'UpperArm_R', source: 'lowerarm_r', alignZ: -Math.PI / 2 },
  { target: 'Hand_R', parent: 'LowerArm_R', source: 'hand_r', alignZ: -Math.PI / 2 },
  { target: 'UpperLeg_L', parent: 'Hips', source: 'thigh_l' },
  { target: 'LowerLeg_L', parent: 'UpperLeg_L', source: 'calf_l' },
  { target: 'Foot_L', parent: 'LowerLeg_L', source: 'foot_l' },
  { target: 'UpperLeg_R', parent: 'Hips', source: 'thigh_r' },
  { target: 'LowerLeg_R', parent: 'UpperLeg_R', source: 'calf_r' },
  { target: 'Foot_R', parent: 'LowerLeg_R', source: 'foot_r' },
];

export interface Cc0TurfTextures {
  normalMap: THREE.Texture | null;
  roughnessMap: THREE.Texture | null;
  colorMap: THREE.Texture | null;
  dispose: () => void;
}

export interface Cc0RetargetResult {
  clips: THREE.AnimationClip[];
  sourceClipCount: number;
}

type QuatTuple = [number, number, number, number];
type Vec3Tuple = [number, number, number];

function collectSkeletonRestWorld(root: THREE.Object3D): {
  nodes: Map<string, THREE.Object3D>;
  worldQuat: Map<string, THREE.Quaternion>;
  worldPos: Map<string, THREE.Vector3>;
} {
  root.updateMatrixWorld(true);
  const nodes = new Map<string, THREE.Object3D>();
  const worldQuat = new Map<string, THREE.Quaternion>();
  const worldPos = new Map<string, THREE.Vector3>();
  root.traverse((obj) => {
    if (!obj.name || nodes.has(obj.name)) return;
    nodes.set(obj.name, obj);
    const q = new THREE.Quaternion();
    const p = new THREE.Vector3();
    obj.getWorldQuaternion(q);
    obj.getWorldPosition(p);
    worldQuat.set(obj.name, q.normalize());
    worldPos.set(obj.name, p);
  });
  return { nodes, worldQuat, worldPos };
}

/**
 * Pure math retargeter (also works directly in Node unit tests without WebGL).
 * Maps world-space rotation deltas from a Quaternius UAL clip onto the ZM27 target rig hierarchy,
 * converting T-pose arms cleanly onto the target rig's arms-down bind pose.
 */
export function retargetQuaterniusClip(
  sourceRoot: THREE.Object3D,
  sourceClip: THREE.AnimationClip,
  targetRoot: THREE.Object3D,
  targetClipName: string,
  sampleRateHz = 24,
): THREE.AnimationClip | null {
  const srcRest = collectSkeletonRestWorld(sourceRoot);
  const tgtRest = collectSkeletonRestWorld(targetRoot);

  // Verify core bones exist in both skeletons
  if (!srcRest.nodes.has('pelvis') || !tgtRest.nodes.has('Hips')) {
    return null;
  }

  // Build an isolated scratch clone of the source hierarchy so we never mutate the loaded GLTF scene
  const srcScratch = sourceRoot.clone(true);
  const srcScratchRest = collectSkeletonRestWorld(srcScratch);
  const mixer = new THREE.AnimationMixer(srcScratch);
  const action = mixer.clipAction(sourceClip);
  action.play();

  const duration = Math.max(0.05, sourceClip.duration);
  const frameCount = Math.max(2, Math.min(120, Math.ceil(duration * sampleRateHz) + 1));
  const times: number[] = [];

  const qTracks = new Map<string, number[]>();
  const resolvedSourceNames = new Map<string, string>();
  for (const entry of TARGET_BONE_CHAIN) {
    const srcName = srcScratchRest.nodes.has(entry.source)
      ? entry.source
      : entry.altSource && srcScratchRest.nodes.has(entry.altSource)
        ? entry.altSource
        : null;
    if (srcName && tgtRest.nodes.has(entry.target)) {
      qTracks.set(entry.target, []);
      resolvedSourceNames.set(entry.target, srcName);
    }
  }
  const hipPositions: number[] = [];

  const srcPelvisRestY = Math.max(0.1, srcRest.worldPos.get('pelvis')?.y ?? 0.917);
  const tgtHipRestPos = tgtRest.worldPos.get('Hips') ?? new THREE.Vector3(0, 0.95, 0);
  const tgtHipLocalRest = tgtRest.nodes.get('Hips')?.position.clone() ?? new THREE.Vector3(0, 0.95, 0);
  const hipScale = tgtHipRestPos.y / srcPelvisRestY;

  const qAlignCache = new Map<string, THREE.Quaternion>();
  const zAxis = new THREE.Vector3(0, 0, 1);
  for (const entry of TARGET_BONE_CHAIN) {
    qAlignCache.set(
      entry.target,
      entry.alignZ ? new THREE.Quaternion().setFromAxisAngle(zAxis, entry.alignZ) : new THREE.Quaternion(),
    );
  }

  const tmpSrcWorldQ = new THREE.Quaternion();
  const tmpSrcRestInv = new THREE.Quaternion();
  const tmpDelta = new THREE.Quaternion();
  const tmpTgtWorldQ = new THREE.Quaternion();
  const tmpParentInv = new THREE.Quaternion();
  const tmpLocalQ = new THREE.Quaternion();
  const tmpHipWorldPos = new THREE.Vector3();
  const frameWorldQ = new Map<string, THREE.Quaternion>();

  for (let i = 0; i < frameCount; i++) {
    const t = i === frameCount - 1 ? duration : (i / (frameCount - 1)) * duration;
    times.push(t);

    action.time = t;
    mixer.update(0);
    srcScratch.updateMatrixWorld(true);

    frameWorldQ.clear();

    // Retarget vertical hip bounce (keep X/Z in-place so physics engine owns world velocity)
    const srcPelvisNode = srcScratchRest.nodes.get('pelvis');
    if (srcPelvisNode) {
      srcPelvisNode.getWorldPosition(tmpHipWorldPos);
      const bobY = (tmpHipWorldPos.y - srcPelvisRestY) * hipScale;
      // Clamp extreme root drops from Death/LayToIdle so feet never disappear far below pitch
      const clampedY = Math.max(0.18, tgtHipLocalRest.y + bobY);
      hipPositions.push(tgtHipLocalRest.x, clampedY, tgtHipLocalRest.z);
    }

    for (const entry of TARGET_BONE_CHAIN) {
      const out = qTracks.get(entry.target);
      const srcName = resolvedSourceNames.get(entry.target);
      if (!out || !srcName) continue;
      const srcNode = srcScratchRest.nodes.get(srcName);
      const srcRestQ = srcRest.worldQuat.get(srcName);
      const tgtRestQ = tgtRest.worldQuat.get(entry.target);
      if (!srcNode || !srcRestQ || !tgtRestQ) continue;

      srcNode.getWorldQuaternion(tmpSrcWorldQ).normalize();
      tmpSrcRestInv.copy(srcRestQ).invert();
      // Pure world-space delta rotation from source rest pose
      tmpDelta.multiplyQuaternions(tmpSrcWorldQ, tmpSrcRestInv).normalize();

      // Apply delta onto aligned target rest world orientation
      const alignQ = qAlignCache.get(entry.target)!;
      tmpTgtWorldQ.multiplyQuaternions(tmpDelta, alignQ).multiply(tgtRestQ).normalize();
      frameWorldQ.set(entry.target, tmpTgtWorldQ.clone());

      // Convert back to local quaternion relative to retargeted parent world orientation
      const parentQ = entry.parent ? frameWorldQ.get(entry.parent) : undefined;
      if (parentQ) {
        tmpParentInv.copy(parentQ).invert();
        tmpLocalQ.multiplyQuaternions(tmpParentInv, tmpTgtWorldQ).normalize();
      } else {
        tmpLocalQ.copy(tmpTgtWorldQ);
      }

      out.push(tmpLocalQ.x, tmpLocalQ.y, tmpLocalQ.z, tmpLocalQ.w);
    }
  }

  mixer.stopAllAction();

  const tracks: THREE.KeyframeTrack[] = [];
  for (const [targetName, values] of qTracks.entries()) {
    if (values.length === frameCount * 4) {
      tracks.push(new THREE.QuaternionKeyframeTrack(`${targetName}.quaternion`, times, values));
    }
  }
  if (hipPositions.length === frameCount * 3) {
    tracks.push(new THREE.VectorKeyframeTrack('Hips.position', times, hipPositions));
  }

  if (tracks.length === 0) return null;
  return new THREE.AnimationClip(targetClipName, duration, tracks);
}

/**
 * Loads the Quaternius CC0 animation library (21 clips) plus extra Mesh2Motion CC0 clips
 * (victory fist pump, two-arm cheer, clapping, injured walk, tired hunched) and retargets
 * all available clips onto the provided target rig GLTF scene.
 */
export async function loadAndRetargetCc0Animations(targetGltf: GLTF): Promise<Cc0RetargetResult> {
  const loader = new GLTFLoader();
  loader.setMeshoptDecoder(MeshoptDecoder);

  const extraEntries = Object.entries(CC0_ASSET_URLS.extraAnims);
  const [mainRes, ...extraResults] = await Promise.allSettled([
    loader.loadAsync(CC0_ASSET_URLS.anims),
    ...extraEntries.map(([, url]) => loader.loadAsync(url)),
  ]);

  const retargeted: THREE.AnimationClip[] = [];
  let sourceClipCount = 0;

  if (mainRes.status === 'fulfilled') {
    const animGltf = mainRes.value;
    sourceClipCount += animGltf.animations.length;
    for (const srcClip of animGltf.animations) {
      const alias = CC0_CLIP_ALIASES[srcClip.name] ?? `cc0_${srcClip.name.toLowerCase()}`;
      const clip = retargetQuaterniusClip(animGltf.scene, srcClip, targetGltf.scene, alias);
      if (clip) retargeted.push(clip);
    }
  }

  extraResults.forEach((res, idx) => {
    if (res.status !== 'fulfilled') return;
    const [alias] = extraEntries[idx];
    const srcClip = res.value.animations[0];
    if (!srcClip) return;
    sourceClipCount += 1;
    const clip = retargetQuaterniusClip(res.value.scene, srcClip, targetGltf.scene, alias);
    if (clip) retargeted.push(clip);
  });

  return {
    clips: retargeted,
    sourceClipCount,
  };
}

/**
 * Helper to load a GLB/GLTF with MeshoptDecoder enabled (for player.glb & hair.glb).
 */
export async function loadCc0MeshoptGltf(url: string): Promise<GLTF> {
  const loader = new GLTFLoader();
  loader.setMeshoptDecoder(MeshoptDecoder);
  return loader.loadAsync(url);
}

/**
 * Loads ambientCG Grass005 CC0 PBR turf detail textures for the 3D match pitch.
 * Configures RepeatWrapping so turf blade detail stays crisp across the 74×113m field.
 */
export async function loadCc0TurfTextures(maxAnisotropy = 4): Promise<Cc0TurfTextures> {
  const loader = new THREE.TextureLoader();
  const configure = (tex: THREE.Texture, isColor: boolean) => {
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(16, 24);
    tex.anisotropy = Math.max(1, Math.min(8, maxAnisotropy));
    tex.colorSpace = isColor ? THREE.SRGBColorSpace : THREE.NoColorSpace;
    tex.needsUpdate = true;
    return tex;
  };

  const [normalRes, roughRes, colorRes] = await Promise.allSettled([
    loader.loadAsync(CC0_ASSET_URLS.grassNormal).then((t) => configure(t, false)),
    loader.loadAsync(CC0_ASSET_URLS.grassRough).then((t) => configure(t, false)),
    loader.loadAsync(CC0_ASSET_URLS.grassColor).then((t) => configure(t, true)),
  ]);

  const normalMap = normalRes.status === 'fulfilled' ? normalRes.value : null;
  const roughnessMap = roughRes.status === 'fulfilled' ? roughRes.value : null;
  const colorMap = colorRes.status === 'fulfilled' ? colorRes.value : null;

  return {
    normalMap,
    roughnessMap,
    colorMap,
    dispose: () => {
      normalMap?.dispose();
      roughnessMap?.dispose();
      colorMap?.dispose();
    },
  };
}

/**
 * Pure helper (for tests & verification) to convert a GLTF JSON skeleton rest pose into
 * a THREE.Group tree so Node tests can run retargetQuaterniusClip without a DOM.
 */
export function buildNodeHierarchyFromGlbJson(glbJson: {
  nodes?: Array<{
    name?: string;
    translation?: Vec3Tuple;
    rotation?: QuatTuple;
    scale?: Vec3Tuple;
    children?: number[];
  }>;
  scenes?: Array<{ nodes?: number[] }>;
}): THREE.Group {
  const root = new THREE.Group();
  const nodes = glbJson.nodes ?? [];
  const objs = nodes.map((n, i) => {
    const o = new THREE.Object3D();
    o.name = n.name ?? `node_${i}`;
    if (n.translation) o.position.set(n.translation[0], n.translation[1], n.translation[2]);
    if (n.rotation) o.quaternion.set(n.rotation[0], n.rotation[1], n.rotation[2], n.rotation[3]);
    if (n.scale) o.scale.set(n.scale[0], n.scale[1], n.scale[2]);
    return o;
  });

  nodes.forEach((n, i) => {
    (n.children ?? []).forEach((ci) => {
      if (objs[ci]) objs[i].add(objs[ci]);
    });
  });

  const sceneRoots = glbJson.scenes?.[0]?.nodes ?? [];
  sceneRoots.forEach((ri) => {
    if (objs[ri]) root.add(objs[ri]);
  });
  root.updateMatrixWorld(true);
  return root;
}

/**
 * Pure helper to merge new CC0 AnimationClips into a rig GLTF without mutating duplicate names.
 */
export function mergeUniqueAnimationClips(
  existing: THREE.AnimationClip[],
  incoming: THREE.AnimationClip[],
): THREE.AnimationClip[] {
  const names = new Set(existing.map((c) => c.name));
  const merged = [...existing];
  for (const clip of incoming) {
    if (!names.has(clip.name)) {
      merged.push(clip);
      names.add(clip.name);
    }
  }
  return merged;
}

/**
 * Picks the best available animation clip name: prefers retargeted Quaternius CC0 clip if present.
 */
export function pickPreferredClip(clips: ReadonlySet<string>, preferred: string, fallback: string): string {
  return clips.has(preferred) ? preferred : fallback;
}
