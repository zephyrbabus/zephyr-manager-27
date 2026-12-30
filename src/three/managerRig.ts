import * as THREE from 'three';
import { GLTFLoader, type GLTF } from 'three/examples/jsm/loaders/GLTFLoader.js';
import * as SkeletonUtils from 'three/examples/jsm/utils/SkeletonUtils.js';
import { createRng } from '../engine/rng';
import type {
  FacialHair,
  ManagerAppearance,
  ManagerOutfit,
  PlayerHairStyle,
} from '../engine/types';

/** Capacitor Android APK ve web yollarıyla uyumlu göreceli GLB yolu. */
export const MANAGER_GLB_URL = './models/manager_rig_opt.glb';

/** Yaş (kırlaşma) lerp hedef rengi. */
export const MANAGER_GREY_HAIR_HEX = '#b8bcc2';

export const MANAGER_SKIN_TONES = [
  '#f4ccb0',
  '#eac09e',
  '#d9a67c',
  '#b88258',
  '#8d5524',
  '#5c3416',
] as const;

export const MANAGER_HAIR_COLORS = [
  '#111827',
  '#3b2416',
  '#784822',
  '#caa14b',
  '#94a3b8',
] as const;

export const ALWAYS_VISIBLE_MANAGER_NODES = [
  'Manager_Body',
  'Eyebrows',
  'Tactic_Tablet',
] as const;

export const HAIR_NODE_MAP: Record<Exclude<PlayerHairStyle, 'BALD'>, string> = {
  SHORT: 'Hair_Short',
  FADE: 'Hair_Fade',
  CURLY: 'Hair_Curly',
  MOHAWK: 'Hair_Mohawk',
  PONYTAIL: 'Hair_Ponytail',
  AFRO: 'Hair_Afro',
};

export const ALL_HAIR_NODES: readonly string[] = Object.values(HAIR_NODE_MAP);

export const BEARD_NODE_MAP: Record<Exclude<FacialHair, 'NONE'>, string> = {
  STUBBLE: 'Beard_Stubble',
  BEARD: 'Beard_Full',
};

export const ALL_BEARD_NODES: readonly string[] = Object.values(BEARD_NODE_MAP);

export const GLASSES_NODE_NAME = 'Glasses';

export const OUTFIT_NODE_MAP: Record<ManagerOutfit, string> = {
  SUIT: 'Outfit_Suit',
  TRACKSUIT: 'Outfit_Tracksuit',
  TURTLENECK: 'Outfit_Turtleneck',
};

export const ALL_OUTFIT_NODES: readonly string[] = Object.values(OUTFIT_NODE_MAP);

export interface ManagerClubColors {
  suit?: string;
  tie?: string;
  pocketSquare?: string;
  tracksuit?: string;
  tracksuitSecondary?: string;
  turtleneck?: string;
}

export interface ManagerLook {
  appearance: ManagerAppearance;
  age: number;
}

/** Sürüklenen yaş (28–68) değerine göre kırlaşma oranını [0..0.72] aralığında hesaplar. */
export function computeGreyingFactor(age: number): number {
  if (!Number.isFinite(age) || age <= 42) return 0;
  return Math.min(0.72, Math.max(0, ((age - 42) / 26) * 0.72));
}

/** Seçilen saç/sakal rengini yaşa bağlı olarak #b8bcc2 gümüş/gri tonuna doğru lerp eder. */
export function computeGreyingHairColor(baseHex: string, age: number): THREE.Color {
  const color = new THREE.Color(baseHex || '#111827');
  const t = computeGreyingFactor(age);
  if (t > 0) {
    color.lerp(new THREE.Color(MANAGER_GREY_HAIR_HEX), t);
  }
  return color;
}

export interface MinimalVisNode {
  name: string;
  visible: boolean;
}

export interface MinimalColorMaterial {
  name: string;
  color: THREE.Color;
}

/** Node görünürlüklerini önce hepsini false yapıp sonra seçilen varyantı true yaparak günceller. */
export function applyManagerVisibility(
  nodesByName: Map<string, MinimalVisNode[]>,
  appearance: ManagerAppearance,
): void {
  const setVisible = (name: string, visible: boolean) => {
    const list = nodesByName.get(name);
    if (!list) return;
    for (let i = 0; i < list.length; i++) {
      list[i].visible = visible;
    }
  };

  // 1. Önce tüm varyantları gizle
  for (let i = 0; i < ALL_HAIR_NODES.length; i++) setVisible(ALL_HAIR_NODES[i], false);
  for (let i = 0; i < ALL_BEARD_NODES.length; i++) setVisible(ALL_BEARD_NODES[i], false);
  for (let i = 0; i < ALL_OUTFIT_NODES.length; i++) setVisible(ALL_OUTFIT_NODES[i], false);
  setVisible(GLASSES_NODE_NAME, false);

  // 2. Her zaman açık parçalar (Kel seçilince Eyebrows dahil kesinlikle gizlenmez)
  for (let i = 0; i < ALWAYS_VISIBLE_MANAGER_NODES.length; i++) {
    setVisible(ALWAYS_VISIBLE_MANAGER_NODES[i], true);
  }

  // 3. Seçili saç (BALD => tüm saç varyantları false, Eyebrows true)
  if (appearance.hairStyle !== 'BALD') {
    const hairNode = HAIR_NODE_MAP[appearance.hairStyle];
    if (hairNode) setVisible(hairNode, true);
  }

  // 4. Seçili sakal
  if (appearance.facialHair === 'STUBBLE') {
    setVisible(BEARD_NODE_MAP.STUBBLE, true);
  } else if (appearance.facialHair === 'BEARD') {
    setVisible(BEARD_NODE_MAP.BEARD, true);
  }

  // 5. Bağımsız gözlük toggle
  setVisible(GLASSES_NODE_NAME, Boolean(appearance.glasses));

  // 6. Seçili kıyafet
  const outfitNode = OUTFIT_NODE_MAP[appearance.outfit];
  if (outfitNode) setVisible(outfitNode, true);
}

/**
 * Klonlanan materyal haritasına cilt, saç/sakal/kaş (kırlaşmalı) ve isteğe bağlı kulüp renklerini uygular.
 * GLB içinde 'Hair' adını taşıyan 2 ayrı materyal olduğu için dizi içindeki TÜM eşleşmeler güncellenir.
 */
export function applyManagerMaterials(
  materialsByName: Map<string, MinimalColorMaterial[]>,
  appearance: ManagerAppearance,
  age: number,
  clubColors?: ManagerClubColors,
): void {
  const applyColor = (matName: string, color: THREE.Color) => {
    const list = materialsByName.get(matName);
    if (!list) return;
    for (let i = 0; i < list.length; i++) {
      list[i].color.copy(color);
    }
  };

  const applyHex = (matName: string, hex?: string) => {
    if (!hex) return;
    applyColor(matName, new THREE.Color(hex));
  };

  if (appearance.skinTone) {
    applyColor('Skin', new THREE.Color(appearance.skinTone));
  }

  const hairColor = computeGreyingHairColor(appearance.hairColor, age);
  applyColor('Hair', hairColor);
  applyColor('Beard', hairColor);
  applyColor('Eyebrows', hairColor);

  if (clubColors) {
    applyHex('Suit', clubColors.suit);
    applyHex('Tie', clubColors.tie);
    applyHex('PocketSquare', clubColors.pocketSquare);
    applyHex('Tracksuit', clubColors.tracksuit);
    applyHex('Tracksuit_Secondary', clubColors.tracksuitSecondary);
    applyHex('Turtleneck', clubColors.turtleneck);
  }
}

/** createRng() ile deterministik teknik direktör görünümü üretir (saha kenarı rakip/yedek hoca için). */
export function generateDeterministicManagerLook(
  seed: string,
  excludeAppearance?: ManagerAppearance,
): ManagerLook {
  const rng = createRng(seed);
  const pick = <T,>(arr: readonly T[]): T => arr[Math.floor(rng() * arr.length) % arr.length];

  const hairStyles: readonly PlayerHairStyle[] = [
    'SHORT',
    'FADE',
    'CURLY',
    'MOHAWK',
    'PONYTAIL',
    'AFRO',
    'BALD',
  ];
  const facialHairs: readonly FacialHair[] = ['NONE', 'STUBBLE', 'BEARD'];
  const outfits: readonly ManagerOutfit[] = ['SUIT', 'TRACKSUIT', 'TURTLENECK'];

  const pickDifferent = <T,>(arr: readonly T[], exclude?: T): T => {
    const candidate = pick(arr);
    if (exclude !== undefined && candidate === exclude && arr.length > 1) {
      return arr[(arr.indexOf(candidate) + 1) % arr.length];
    }
    return candidate;
  };

  const appearance: ManagerAppearance = {
    skinTone: pick(MANAGER_SKIN_TONES),
    hairColor: pickDifferent(MANAGER_HAIR_COLORS, excludeAppearance?.hairColor),
    hairStyle: pickDifferent(hairStyles, excludeAppearance?.hairStyle),
    facialHair: pick(facialHairs),
    outfit: pickDifferent(outfits, excludeAppearance?.outfit),
    glasses: rng() > 0.62,
  };
  const age = 34 + Math.floor(rng() * 31);

  return { appearance, age };
}

let cachedManagerGltfPromise: Promise<GLTF | null> | null = null;

/** manager_rig_opt.glb modelini tekil cache ile yükler; hata/404 durumunda sessizce null döner. */
export function loadManagerGlb(): Promise<GLTF | null> {
  if (!cachedManagerGltfPromise) {
    const loader = new GLTFLoader();
    cachedManagerGltfPromise = new Promise<GLTF | null>((resolve) => {
      loader.load(
        MANAGER_GLB_URL,
        (gltf) => resolve(gltf),
        undefined,
        () => resolve(null),
      );
    });
  }
  return cachedManagerGltfPromise;
}

export interface ManagerRigInstance {
  root: THREE.Object3D;
  mixer: THREE.AnimationMixer | null;
  applyAppearance: (
    appearance: ManagerAppearance,
    age: number,
    clubColors?: ManagerClubColors,
  ) => void;
  update: (dt: number) => void;
  setShadows: (enabled: boolean) => void;
  dispose: () => void;
}

export interface CreateManagerRigOptions {
  castShadow?: boolean;
  receiveShadow?: boolean;
}

function isColorMaterial(mat: THREE.Material): mat is THREE.Material & { color: THREE.Color } {
  return 'color' in mat && (mat as { color?: unknown }).color instanceof THREE.Color;
}

/**
 * GLTF sahnesini SkeletonUtils.clone() ile klonlar, tüm materyalleri bu klona özel .clone() ile ayırır,
 * Idle animasyonunu THREE.AnimationMixer ile döngüde başlatır ve node/materyal eşleştirmesi sağlar.
 */
export function createManagerRig(
  gltf: GLTF,
  options: CreateManagerRigOptions = {},
): ManagerRigInstance {
  const root = SkeletonUtils.clone(gltf.scene);
  const castShadow = Boolean(options.castShadow);
  const receiveShadow = Boolean(options.receiveShadow);

  const nodesByName = new Map<string, THREE.Object3D[]>();
  const materialsByName = new Map<string, Array<THREE.Material & { color: THREE.Color }>>();
  const clonedByOrigUuid = new Map<string, THREE.Material>();
  const ownedMaterials: THREE.Material[] = [];
  const meshes: THREE.Mesh[] = [];

  const registerNode = (obj: THREE.Object3D) => {
    if (!obj.name) return;
    let list = nodesByName.get(obj.name);
    if (!list) {
      list = [];
      nodesByName.set(obj.name, list);
    }
    list.push(obj);
  };

  const cloneAndRegisterMaterial = (mat: THREE.Material): THREE.Material => {
    const existing = clonedByOrigUuid.get(mat.uuid);
    if (existing) return existing;

    const cloned = mat.clone();
    clonedByOrigUuid.set(mat.uuid, cloned);
    ownedMaterials.push(cloned);

    if (cloned.name && isColorMaterial(cloned)) {
      let list = materialsByName.get(cloned.name);
      if (!list) {
        list = [];
        materialsByName.set(cloned.name, list);
      }
      list.push(cloned);
    }
    return cloned;
  };

  root.traverse((obj) => {
    registerNode(obj);
    if (obj instanceof THREE.Mesh) {
      obj.castShadow = castShadow;
      obj.receiveShadow = receiveShadow;
      meshes.push(obj);
      if (Array.isArray(obj.material)) {
        obj.material = obj.material.map(cloneAndRegisterMaterial);
      } else if (obj.material) {
        obj.material = cloneAndRegisterMaterial(obj.material);
      }
    }
  });

  // ManagerSkeleton Idle animasyonunu döngüde oynat
  let mixer: THREE.AnimationMixer | null = null;
  if (gltf.animations && gltf.animations.length > 0) {
    const idleClip =
      gltf.animations.find((c) => c.name === 'Idle') ??
      gltf.animations.find((c) => c.name.toLowerCase() === 'idle') ??
      gltf.animations.find((c) => c.name.toLowerCase().includes('idle')) ??
      gltf.animations[0];
    if (idleClip) {
      mixer = new THREE.AnimationMixer(root);
      const action = mixer.clipAction(idleClip);
      action.setLoop(THREE.LoopRepeat, Infinity);
      action.play();
      mixer.update(0);
    }
  }

  return {
    root,
    mixer,
    applyAppearance(appearance, age, clubColors) {
      applyManagerVisibility(nodesByName, appearance);
      applyManagerMaterials(materialsByName, appearance, age, clubColors);
    },
    update(dt) {
      if (mixer && dt > 0) {
        mixer.update(Math.min(0.05, dt));
      }
    },
    setShadows(enabled) {
      for (let i = 0; i < meshes.length; i++) {
        meshes[i].castShadow = enabled;
        meshes[i].receiveShadow = enabled;
      }
    },
    dispose() {
      if (mixer) {
        mixer.stopAllAction();
        mixer.uncacheRoot(root);
        mixer = null;
      }
      for (let i = 0; i < ownedMaterials.length; i++) {
        ownedMaterials[i].dispose();
      }
      ownedMaterials.length = 0;
      clonedByOrigUuid.clear();
      materialsByName.clear();
      nodesByName.clear();
    },
  };
}
