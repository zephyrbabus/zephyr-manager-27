import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';
import * as THREE from 'three';
import { GLTFLoader, type GLTF } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { createRig } from './rig';

async function loadPlayerRigGltf(): Promise<GLTF> {
  const buf = readFileSync(join(process.cwd(), 'public/models/player_rig.glb'));
  const loader = new GLTFLoader();
  return new Promise((resolve, reject) => {
    loader.parse(buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength), '', resolve, reject);
  });
}

test('createRig: rapid transitions normalize blend weights and never freeze on bind pose', async () => {
  const gltf = await loadPlayerRigGltf();
  const rig = createRig(gltf);

  rig.play('idle', 0);
  assert.equal(rig.getCurrentClip(), 'idle');
  rig.update(0.05);

  rig.play('sprint', 0.2, { timeScale: 1.4 });
  rig.update(0.05);
  rig.play('jog', 0.2, { timeScale: 1.0 });
  rig.update(0.05);

  // Sum of effective weights across RUNNING actions must always stay strictly 1.0
  let sum = 0;
  let runningCount = 0;
  for (const clip of gltf.animations) {
    const a = rig.mixer.clipAction(clip);
    if (a.isRunning()) {
      sum += a.getEffectiveWeight();
      runningCount++;
    }
  }
  assert.ok(runningCount >= 1, 'En az 1 animasyon aktif olmalı');
  assert.ok(Math.abs(sum - 1) < 0.02, `Ağırlık toplamı 1 olmalı, gelen: ${sum}`);
  rig.dispose();
});

test('createRig: ONE_SHOT clip does not restart to frame 0 on repeated play calls', async () => {
  const gltf = await loadPlayerRigGltf();
  const rig = createRig(gltf);

  rig.play('sprint', 0);
  rig.play('shoot', 0.08, { restart: true });
  const shootAction = rig.mixer.clipAction(gltf.animations.find((c) => c.name === 'shoot')!);

  rig.update(0.2);
  const t1 = shootAction.time;
  assert.ok(t1 > 0.15, `Şut animasyonu ilerlemeli, t1=${t1}`);

  // Calling play('shoot') again without restart must NOT reset time back to 0
  rig.play('shoot', 0.08);
  rig.update(0.05);
  assert.ok(shootAction.time > t1, `Tekrarlanan play() şutu sıfırlamamalı (${shootAction.time} <= ${t1})`);

  rig.dispose();
});

test('createRig: timeScale clamps safely and phase offset shifts stride cleanly', async () => {
  const gltf = await loadPlayerRigGltf();
  const rig = createRig(gltf);

  rig.play('sprint', 0);
  rig.setTimeScale(99);
  assert.equal(rig.getActionTimeScale(), 2.4);
  rig.setTimeScale(0.01);
  assert.equal(rig.getActionTimeScale(), 0.35);

  rig.setPhaseOffset(0.5);
  const sprintClip = gltf.animations.find((c) => c.name === 'sprint')!;
  const sprintAction = rig.mixer.clipAction(sprintClip);
  assert.ok(
    Math.abs(sprintAction.time - sprintClip.duration * 0.5) < 0.02,
    `Faz kayması yarı döngüye ayarlanmalı: ${sprintAction.time}`,
  );
  rig.dispose();
});

test('createRig: shoot animation advances and returns smoothly to base locomotion after finish', async () => {
  const gltf = await loadPlayerRigGltf();
  const rig = createRig(gltf);

  rig.play('jog', 0);
  rig.play('pass', 0.05, { restart: true });
  assert.equal(rig.getCurrentClip(), 'pass');

  for (let i = 0; i < 30; i++) {
    rig.update(0.05);
  }
  assert.equal(rig.getCurrentClip(), 'jog', 'Tek seferlik pas bitince temel koşuya dönmeli');
  rig.dispose();
});
