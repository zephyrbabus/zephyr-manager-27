import * as THREE from "three";
import type { GLTF } from "three/examples/jsm/loaders/GLTFLoader.js";
import { clone } from "three/examples/jsm/utils/SkeletonUtils.js";

export type Slot =
  | "kit_jersey" | "kit_shorts" | "kit_socks" | "skin" | "hair" | "boots" | "gloves";

const ONE_SHOT = new Set([
  "pass", "shoot", "tackle", "header",
  "gk_dive_left", "gk_dive_right", "gk_catch_high", "gk_parry_low", "gk_throw", "gk_punt",
  "cc0_slide_start", "cc0_slide_exit", "cc0_jump_start", "cc0_jump_land",
  "cc0_throw", "cc0_hit_chest", "cc0_hit_knockback", "cc0_roll", "cc0_lay_to_idle",
  "cc0_celebrate_yes", "cc0_fall",
  "cc0_victory_fist_pump", "cc0_cheer_two_arms", "cc0_clapping",
]);

export function createRig(gltf: GLTF) {
  const root = clone(gltf.scene);
  const materials = new Map<string, THREE.MeshStandardMaterial>();

  root.traverse((o) => {
    if (!(o instanceof THREE.SkinnedMesh)) return;
    const src = o.material as THREE.MeshStandardMaterial;
    // her oyuncunun kendi materyali olsun
    if (!materials.has(src.name)) materials.set(src.name, src.clone());
    o.material = materials.get(src.name)!;
    o.frustumCulled = false; // dalış pozları bind-pose sınırlarını aşar
  });

  const mixer = new THREE.AnimationMixer(root);
  const actions = new Map(gltf.animations.map((c) => [c.name, mixer.clipAction(c)]));
  let current: THREE.AnimationAction | undefined;
  let base = actions.has("gk_ready") ? "gk_ready" : "idle";

  let fadeTime = 0.15;

  function play(name: string, fade = 0.15) {
    const next = actions.get(name);
    if (!next) throw new Error(`Animasyon yok: ${name}`);
    const once = ONE_SHOT.has(name);
    if (!once) base = name;
    // çalan klibi yeniden başlatmak pozu sıçratır
    if (next === current) return;
    fadeTime = fade;
    // sönmekte olan döngü kaldığı yerden devam eder
    if (once || !next.isRunning()) {
      next.reset();
      next.setLoop(once ? THREE.LoopOnce : THREE.LoopRepeat, once ? 1 : Infinity);
      next.clampWhenFinished = once;
      next.setEffectiveWeight(current ? 0 : 1);
      next.play();
    }
    current = next;
    if (!fade) update(0);
  }

  /** ağırlık toplamı hep 1: yarıda kesilen geçişte bind pose karışmaz */
  function update(dt: number) {
    const step = fadeTime > 0 ? dt / fadeTime : 1;
    const weights: [THREE.AnimationAction, number][] = [];
    let sum = 0;
    for (const a of actions.values()) {
      const old = a.getEffectiveWeight();
      // clampWhenFinished aksiyonu "running" sayılmaz, ağırlığına da bak
      if (a !== current && !a.isRunning() && !a.paused) continue;
      const w = a === current ? Math.min(1, old + step) : Math.max(0, old - step);
      weights.push([a, w]);
      sum += w;
    }
    for (const [a, w] of weights) {
      if (w === 0 && a !== current) a.stop().setEffectiveWeight(0);
      else a.setEffectiveWeight(sum > 0 ? w / sum : 1);
    }
    mixer.update(dt);
  }

  mixer.addEventListener("finished", (e) => {
    if (e.action === current) play(base, 0.2);
  });

  return {
    root,
    mixer,
    play,
    /** dribble ve shoot aynı pozla başlar; kısa fade yeterli */
    shoot: () => play("shoot", 0.1),
    setColors(colors: Partial<Record<Slot, THREE.ColorRepresentation>>) {
      for (const [slot, color] of Object.entries(colors))
        materials.get(slot)?.color.set(color!);
    },
    update,
    dispose() {
      mixer.stopAllAction();
      materials.forEach((m) => m.dispose());
    },
  };
}
