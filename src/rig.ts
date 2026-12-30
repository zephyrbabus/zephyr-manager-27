import * as THREE from "three";
import type { GLTF } from "three/examples/jsm/loaders/GLTFLoader.js";
import { clone } from "three/examples/jsm/utils/SkeletonUtils.js";

export type Slot =
  | "kit_jersey" | "kit_shorts" | "kit_socks" | "skin" | "hair" | "boots" | "gloves";

export const ONE_SHOT_CLIPS = new Set([
  "pass", "shoot", "tackle", "header",
  "gk_dive_left", "gk_dive_right", "gk_catch_high", "gk_parry_low", "gk_throw", "gk_punt",
  "cc0_slide_start", "cc0_slide_exit", "cc0_jump_start", "cc0_jump_land",
  "cc0_throw", "cc0_hit_chest", "cc0_hit_knockback", "cc0_roll", "cc0_lay_to_idle",
  "cc0_celebrate_yes", "cc0_fall",
  "cc0_victory_fist_pump", "cc0_cheer_two_arms", "cc0_clapping",
]);

export interface PlayOptions {
  /** Override playback speed multiplier (clamped to [0.35, 2.4]). */
  timeScale?: number;
  /** Force restart even if the same clip is already active/finished (use for new kicks/dives). */
  restart?: boolean;
}

const clampScale = (v: number) => Math.max(0.35, Math.min(2.4, Number.isFinite(v) ? v : 1));

export function createRig(gltf: GLTF) {
  const root = clone(gltf.scene);
  const materials = new Map<string, THREE.MeshStandardMaterial>();

  root.traverse((o) => {
    if (!(o instanceof THREE.SkinnedMesh)) return;
    const src = o.material as THREE.MeshStandardMaterial;
    // Ensure each player owns independent kit/skin/hair material clones
    if (!materials.has(src.name)) materials.set(src.name, src.clone());
    o.material = materials.get(src.name)!;
    o.frustumCulled = false; // Dive/jump/header poses can exceed rest bind-pose bounds
  });

  const mixer = new THREE.AnimationMixer(root);
  const actions = new Map(gltf.animations.map((c) => [c.name, mixer.clipAction(c)]));
  const weights = new Map<THREE.AnimationAction, number>();
  const actionByName = actions;

  let currentName: string | null = null;
  let current: THREE.AnimationAction | undefined;
  let baseName: string = actionByName.has("gk_ready")
    ? "gk_ready"
    : actionByName.has("idle")
      ? "idle"
      : (gltf.animations[0]?.name ?? "idle");

  let fadeTime = 0.14;
  let currentScale = 1.0;

  function ensureRunning(action: THREE.AnimationAction, name: string, restart: boolean) {
    const once = ONE_SHOT_CLIPS.has(name);
    if (restart || (!action.isRunning() && !action.paused)) {
      action.reset();
      action.setLoop(once ? THREE.LoopOnce : THREE.LoopRepeat, once ? 1 : Infinity);
      action.clampWhenFinished = once;
      action.play();
    } else if (action.paused) {
      action.paused = false;
      action.play();
    }
  }

  function play(name: string, fade = 0.14, options?: PlayOptions) {
    const next = actionByName.get(name);
    if (!next) throw new Error(`Animasyon yok: ${name}`);

    const once = ONE_SHOT_CLIPS.has(name);
    const restart = Boolean(options?.restart);
    if (!once) baseName = name;

    if (options?.timeScale !== undefined) {
      currentScale = clampScale(options.timeScale);
      next.timeScale = currentScale;
    }

    // Never restart an active or clamped one-shot unless explicitly requested (prevents frame-0 freeze!)
    if (next === current && !restart) {
      return;
    }

    fadeTime = Math.max(0, fade);
    const hadPrevious = Boolean(current && current !== next);
    ensureRunning(next, name, once || restart || !next.isRunning());
    if (!hadPrevious || fadeTime <= 0.0001) {
      // Snap cleanly when there is no prior action or instant cut requested
      weights.forEach((_, a) => {
        if (a !== next) {
          a.stop();
          a.setEffectiveWeight(0);
          weights.set(a, 0);
        }
      });
      next.setEffectiveWeight(1);
      weights.set(next, 1);
    } else if (!weights.has(next)) {
      weights.set(next, 0);
      next.setEffectiveWeight(0);
    }

    current = next;
    currentName = name;
    if (fadeTime <= 0.0001) {
      mixer.update(0);
    }
  }

  function setTimeScale(scale: number) {
    currentScale = clampScale(scale);
    if (current) {
      current.timeScale = currentScale;
    }
  }

  function setPhaseOffset(fraction: number) {
    if (!current) return;
    const clip = current.getClip();
    if (!clip || clip.duration <= 0) return;
    const wrapped = ((fraction % 1) + 1) % 1;
    current.time = wrapped * clip.duration;
    mixer.update(0);
  }

  /** Normalized blend weights always sum strictly to 1.0 (zero bind-pose flash during crossfades). */
  function update(dt: number) {
    const safeDt = Math.max(0, Number.isFinite(dt) ? dt : 0);
    if (safeDt === 0) {
      mixer.update(0);
      return;
    }
    const step = fadeTime > 0.0001 ? safeDt / fadeTime : 1;
    const active: Array<[THREE.AnimationAction, number]> = [];
    let sum = 0;

    for (const [a, prevW] of weights.entries()) {
      const targetW = a === current ? 1 : 0;
      const nextW = targetW > prevW ? Math.min(1, prevW + step) : Math.max(0, prevW - step);
      if (nextW <= 0.0001 && a !== current) {
        a.stop();
        a.setEffectiveWeight(0);
        weights.delete(a);
        continue;
      }
      weights.set(a, nextW);
      active.push([a, nextW]);
      sum += nextW;
    }

    // Safety net: ensure current action always has positive weight
    if (current && !weights.has(current)) {
      weights.set(current, 1);
      active.push([current, 1]);
      sum += 1;
    }

    for (const [a, w] of active) {
      a.setEffectiveWeight(sum > 0 ? w / sum : (a === current ? 1 : 0));
    }

    mixer.update(safeDt);
  }

  mixer.addEventListener("finished", (e) => {
    if (e.action === current && currentName && ONE_SHOT_CLIPS.has(currentName)) {
      // Smoothly return to base locomotion after a one-shot completes
      if (actionByName.has(baseName)) {
        play(baseName, 0.18, { restart: false });
      }
    }
  });

  return {
    root,
    mixer,
    play,
    setTimeScale,
    setPhaseOffset,
    getCurrentClip: () => currentName,
    getActionTimeScale: () => currentScale,
    /** Trigger a fresh shot animation (short blend for snappy boot contact). */
    shoot: () => play("shoot", 0.08, { restart: true, timeScale: 1.15 }),
    setColors(colors: Partial<Record<Slot, THREE.ColorRepresentation>>) {
      for (const [slot, color] of Object.entries(colors)) {
        if (color !== undefined) {
          materials.get(slot as Slot)?.color.set(color);
        }
      }
    },
    update,
    dispose() {
      mixer.stopAllAction();
      weights.clear();
      materials.forEach((m) => m.dispose());
    },
  };
}
