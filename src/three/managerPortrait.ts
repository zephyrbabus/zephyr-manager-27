import * as THREE from 'three';
import type { ManagerAppearance } from '../engine/types';
import { createManagerRig, loadManagerGlb, type ManagerRigInstance } from './managerRig';
import { detectSoftwareWebGL, isWebGLAvailable } from './webglUtils';

const PORTRAIT_SIZE = 256;
const MAX_CACHE_ENTRIES = 24;

export function getManagerPortraitKey(appearance: ManagerAppearance, age: number): string {
  const safeAge = Number.isFinite(age) ? Math.round(age) : 40;
  return [
    appearance.skinTone,
    appearance.hairStyle,
    appearance.hairColor,
    appearance.facialHair,
    appearance.outfit,
    appearance.glasses ? '1' : '0',
    safeAge,
  ].join('|');
}

const portraitCache = new Map<string, string>();
const inFlightPromises = new Map<string, Promise<string | null>>();

let studioCtx: {
  renderer: THREE.WebGLRenderer;
  scene: THREE.Scene;
  camera: THREE.PerspectiveCamera;
  bgTex: THREE.CanvasTexture;
  rig: ManagerRigInstance;
} | null = null;
let studioFailed = false;

function buildStadiumBackdropTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = PORTRAIT_SIZE;
  canvas.height = PORTRAIT_SIZE;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    // Deep navy stadium base gradient
    const bg = ctx.createLinearGradient(0, 0, 0, PORTRAIT_SIZE);
    bg.addColorStop(0, '#09182e');
    bg.addColorStop(0.55, '#071222');
    bg.addColorStop(1, '#04080f');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, PORTRAIT_SIZE, PORTRAIT_SIZE);

    // Soft cyan stadium halo behind shoulders/head
    const halo = ctx.createRadialGradient(
      PORTRAIT_SIZE * 0.52,
      PORTRAIT_SIZE * 0.42,
      PORTRAIT_SIZE * 0.04,
      PORTRAIT_SIZE * 0.52,
      PORTRAIT_SIZE * 0.42,
      PORTRAIT_SIZE * 0.58,
    );
    halo.addColorStop(0, 'rgba(0, 229, 255, 0.32)');
    halo.addColorStop(0.45, 'rgba(14, 116, 144, 0.14)');
    halo.addColorStop(1, 'rgba(5, 11, 22, 0)');
    ctx.fillStyle = halo;
    ctx.fillRect(0, 0, PORTRAIT_SIZE, PORTRAIT_SIZE);

    // Subtle lime accent rim glow from bottom-right
    const rim = ctx.createRadialGradient(
      PORTRAIT_SIZE * 0.9,
      PORTRAIT_SIZE * 0.18,
      2,
      PORTRAIT_SIZE * 0.9,
      PORTRAIT_SIZE * 0.18,
      PORTRAIT_SIZE * 0.48,
    );
    rim.addColorStop(0, 'rgba(183, 255, 74, 0.16)');
    rim.addColorStop(1, 'rgba(183, 255, 74, 0)');
    ctx.fillStyle = rim;
    ctx.fillRect(0, 0, PORTRAIT_SIZE, PORTRAIT_SIZE);

    // Soft stadium floodlight bokeh hints in the background
    const lights: Array<[number, number, number, string]> = [
      [0.14, 0.22, 16, 'rgba(186, 230, 253, 0.12)'],
      [0.24, 0.18, 10, 'rgba(0, 229, 255, 0.14)'],
      [0.82, 0.2, 14, 'rgba(186, 230, 253, 0.11)'],
      [0.74, 0.28, 9, 'rgba(183, 255, 74, 0.1)'],
      [0.1, 0.56, 20, 'rgba(14, 165, 233, 0.08)'],
      [0.92, 0.54, 18, 'rgba(0, 229, 255, 0.07)'],
    ];
    for (const [nx, ny, r, col] of lights) {
      const g = ctx.createRadialGradient(
        PORTRAIT_SIZE * nx,
        PORTRAIT_SIZE * ny,
        0,
        PORTRAIT_SIZE * nx,
        PORTRAIT_SIZE * ny,
        r,
      );
      g.addColorStop(0, col);
      g.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(PORTRAIT_SIZE * nx, PORTRAIT_SIZE * ny, r, 0, Math.PI * 2);
      ctx.fill();
    }

    // Diagonal glass stadium ribbon accents
    ctx.strokeStyle = 'rgba(0, 229, 255, 0.08)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, PORTRAIT_SIZE * 0.78);
    ctx.lineTo(PORTRAIT_SIZE, PORTRAIT_SIZE * 0.52);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(183, 255, 74, 0.06)';
    ctx.beginPath();
    ctx.moveTo(0, PORTRAIT_SIZE * 0.86);
    ctx.lineTo(PORTRAIT_SIZE, PORTRAIT_SIZE * 0.6);
    ctx.stroke();
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function disposeStudioCtx() {
  if (!studioCtx) return;
  try {
    studioCtx.rig.dispose();
    studioCtx.bgTex.dispose();
    studioCtx.renderer.dispose();
  } catch {
    // Ignore cleanup errors
  }
  studioCtx = null;
}

async function ensurePortraitStudio() {
  if (studioCtx) return studioCtx;
  if (studioFailed || typeof document === 'undefined' || !isWebGLAvailable()) return null;

  const gltf = await loadManagerGlb();
  if (!gltf) return null;

  try {
    const isSoftwareGl = detectSoftwareWebGL();
    const renderer = new THREE.WebGLRenderer({
      antialias: !isSoftwareGl,
      alpha: false,
      preserveDrawingBuffer: true,
      powerPreference: 'default',
    });
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.16;
    renderer.setPixelRatio(1);
    renderer.setSize(PORTRAIT_SIZE, PORTRAIT_SIZE, false);
    renderer.shadowMap.enabled = false;

    const onContextLost = (e: Event) => {
      e.preventDefault();
      disposeStudioCtx();
    };
    renderer.domElement.addEventListener('webglcontextlost', onContextLost, false);

    const scene = new THREE.Scene();
    const bgTex = buildStadiumBackdropTexture();
    scene.background = bgTex;

    // Chest-up, gentle 3/4 portrait angle with generous headroom for Mohawk/Afro
    const camera = new THREE.PerspectiveCamera(34, 1, 0.1, 10);
    camera.position.set(0.28, 1.66, 0.98);
    camera.lookAt(0, 1.56, 0.02);

    // Soft 3-point studio lighting tailored for facial modeling
    const hemi = new THREE.HemisphereLight('#bae6fd', '#0f172a', 1.15);
    scene.add(hemi);

    const key = new THREE.DirectionalLight('#fff7ed', 2.05);
    key.position.set(1.6, 2.35, 1.9);
    scene.add(key);

    const fill = new THREE.DirectionalLight('#93c5fd', 0.9);
    fill.position.set(-1.5, 1.75, 1.4);
    scene.add(fill);

    const rim = new THREE.DirectionalLight('#00e5ff', 1.65);
    rim.position.set(-1.6, 2.0, -1.6);
    scene.add(rim);

    const accent = new THREE.DirectionalLight('#b7ff4a', 0.45);
    accent.position.set(1.5, 1.85, -1.4);
    scene.add(accent);

    const rig = createManagerRig(gltf, { castShadow: false, receiveShadow: false });
    scene.add(rig.root);

    studioCtx = { renderer, scene, camera, bgTex, rig };
    return studioCtx;
  } catch {
    studioFailed = true;
    return null;
  }
}

/** Senkron önbellek okuması — varsa anında yüksek kaliteli 3D→2D PNG döner. */
export function getCachedManagerPortrait(
  appearance: ManagerAppearance,
  age: number,
): string | null {
  return portraitCache.get(getManagerPortraitKey(appearance, age)) ?? null;
}

/**
 * Gizli/tekil portre kamerasından `manager_rig_opt.glb` için tek kare 256×256 PNG üretir.
 * WebGL yoksa veya GLB yüklenemezse sessizce null döner (UI gelişmiş 2D SVG'ye düşer).
 */
export function renderManagerPortrait(
  appearance: ManagerAppearance,
  age: number,
): Promise<string | null> {
  const key = getManagerPortraitKey(appearance, age);
  const cached = portraitCache.get(key);
  if (cached) return Promise.resolve(cached);

  const pending = inFlightPromises.get(key);
  if (pending) return pending;

  const task = (async (): Promise<string | null> => {
    const ctx = await ensurePortraitStudio();
    if (!ctx) return null;

    try {
      ctx.rig.applyAppearance(appearance, age);
      ctx.rig.update(0);
      ctx.renderer.render(ctx.scene, ctx.camera);
      const dataUrl = ctx.renderer.domElement.toDataURL('image/png');
      if (!dataUrl || !dataUrl.startsWith('data:image/png')) return null;

      if (portraitCache.size >= MAX_CACHE_ENTRIES) {
        const oldest = portraitCache.keys().next().value;
        if (oldest) portraitCache.delete(oldest);
      }
      portraitCache.set(key, dataUrl);
      return dataUrl;
    } catch {
      return null;
    } finally {
      inFlightPromises.delete(key);
    }
  })();

  inFlightPromises.set(key, task);
  return task;
}
