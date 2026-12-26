import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';
import * as THREE from 'three';
import {
  CC0_ASSET_URLS,
  CC0_CLIP_ALIASES,
  buildNodeHierarchyFromGlbJson,
  mergeUniqueAnimationClips,
  pickPreferredClip,
  retargetQuaterniusClip,
} from './cc0AnimAssets';

function readGlbJson(url: string) {
  const fullPath = join(process.cwd(), 'public', url.replace(/^\//, ''));
  const buf = readFileSync(fullPath);
  assert.equal(buf.toString('ascii', 0, 4), 'glTF', `${url} geçerli GLB olmalı`);
  const jsonLen = buf.readUInt32LE(12);
  return JSON.parse(buf.slice(20, 20 + jsonLen).toString('utf8'));
}

test('CC0 animasyon, model, doku ve gerçek ses dosyalarının tümü public/assets/cc0 altında mevcut', () => {
  const allUrls = [
    CC0_ASSET_URLS.anims,
    ...Object.values(CC0_ASSET_URLS.extraAnims),
    CC0_ASSET_URLS.player,
    CC0_ASSET_URLS.hair,
    CC0_ASSET_URLS.grassColor,
    CC0_ASSET_URLS.grassNormal,
    CC0_ASSET_URLS.grassRough,
    ...Object.values(CC0_ASSET_URLS.audio),
  ];
  for (const url of allUrls) {
    const full = join(process.cwd(), 'public', url.replace(/^\//, ''));
    assert.ok(existsSync(full), `Eksik CC0 dosya: ${url}`);
  }
  assert.ok(existsSync(join(process.cwd(), 'public/assets/cc0/NOTICE.txt')), 'NOTICE.txt olmalı');
});

test('Mesh2Motion ek CC0 animasyon GLB dosyaları head/Head uyumuyla NaN içermeden retarget edilir', () => {
  const rigJson = readGlbJson('/models/player_rig.glb');
  const tgtRoot = buildNodeHierarchyFromGlbJson(rigJson);

  for (const [alias, url] of Object.entries(CC0_ASSET_URLS.extraAnims)) {
    const json = readGlbJson(url);
    assert.ok((json.animations ?? []).length >= 1, `${url} en az 1 klip içermeli`);
    const srcRoot = buildNodeHierarchyFromGlbJson(json);
    const headNode = srcRoot.getObjectByName('head') ?? srcRoot.getObjectByName('Head');
    assert.ok(headNode, `${url} içinde head düğümü olmalı`);

    const q = headNode.quaternion;
    const clip = new THREE.AnimationClip(alias, 0.5, [
      new THREE.QuaternionKeyframeTrack(`${headNode.name}.quaternion`, [0, 0.5], [
        q.x, q.y, q.z, q.w, q.x, q.y, q.z, q.w,
      ]),
    ]);
    const retargeted = retargetQuaterniusClip(srcRoot, clip, tgtRoot, alias, 10);
    assert.ok(retargeted, `${alias} retarget edilemedi`);
    assert.ok(retargeted.tracks.length >= 19, `${alias} eksik kemik kanalı: ${retargeted.tracks.length}`);
    for (const track of retargeted.tracks) {
      for (let i = 0; i < track.values.length; i++) {
        assert.ok(Number.isFinite(track.values[i]), `NaN tespit edildi (${alias}/${track.name})`);
      }
    }
  }
});

test('Quaternius anims.glb 21 hareket klibi içerir ve tümü CC0_CLIP_ALIASES içinde eşlenir', () => {
  const json = readGlbJson(CC0_ASSET_URLS.anims);
  const animNames = (json.animations ?? []).map((a: { name: string }) => a.name);
  assert.equal(animNames.length, 21);
  for (const name of animNames) {
    assert.ok(CC0_CLIP_ALIASES[name], `Alias eksik: ${name}`);
  }
});

test('retargetQuaterniusClip T-pose kolları aşağı doğru indirir ve NaN içermeyen birim kuaterniyon üretir', () => {
  const animsJson = readGlbJson(CC0_ASSET_URLS.anims);
  const rigJson = readGlbJson('/models/player_rig.glb');

  const srcRoot = buildNodeHierarchyFromGlbJson(animsJson);
  const tgtRoot = buildNodeHierarchyFromGlbJson(rigJson);

  // Sentetik sabit rest klip: kaynak iskelet T-pose'da iken hedef kollar alignZ nedeniyle T-pose'a açılır,
  // bacaklar/omurga ise birim kuaterniyonda (dik) kalır.
  const restClip = new THREE.AnimationClip('Idle_Rest', 0.5, [
    new THREE.QuaternionKeyframeTrack('pelvis.quaternion', [0, 0.5], [
      srcRoot.getObjectByName('pelvis')!.quaternion.x,
      srcRoot.getObjectByName('pelvis')!.quaternion.y,
      srcRoot.getObjectByName('pelvis')!.quaternion.z,
      srcRoot.getObjectByName('pelvis')!.quaternion.w,
      srcRoot.getObjectByName('pelvis')!.quaternion.x,
      srcRoot.getObjectByName('pelvis')!.quaternion.y,
      srcRoot.getObjectByName('pelvis')!.quaternion.z,
      srcRoot.getObjectByName('pelvis')!.quaternion.w,
    ]),
  ]);

  const retargeted = retargetQuaterniusClip(srcRoot, restClip, tgtRoot, 'cc0_test_rest', 10);
  assert.ok(retargeted, 'retarget sonucu null olmamalı');
  assert.ok(retargeted.tracks.length >= 19, `En az 19 kanal üretilmeli, gelen: ${retargeted.tracks.length}`);

  for (const track of retargeted.tracks) {
    for (let i = 0; i < track.values.length; i++) {
      assert.ok(Number.isFinite(track.values[i]), `NaN/Infinity tespit edildi: ${track.name}`);
    }
    if (track instanceof THREE.QuaternionKeyframeTrack) {
      for (let i = 0; i < track.values.length; i += 4) {
        const len = Math.hypot(
          track.values[i],
          track.values[i + 1],
          track.values[i + 2],
          track.values[i + 3],
        );
        assert.ok(Math.abs(len - 1) < 1e-3, `Birim kuaterniyon bozuk (${track.name}): ${len}`);
      }
    }
  }

  // Hips dikey durmalı (kimlik rotasyonu)
  const hipsTrack = retargeted.tracks.find((t) => t.name === 'Hips.quaternion')!;
  assert.ok(Math.abs(hipsTrack.values[3]) > 0.999, 'Hips dikey kalmalı');

  // Üst bacak dikey durmalı (kimlik rotasyonu)
  const legTrack = retargeted.tracks.find((t) => t.name === 'UpperLeg_L.quaternion')!;
  assert.ok(Math.abs(legTrack.values[3]) > 0.999, 'UpperLeg_L dikey kalmalı');
});

test('mergeUniqueAnimationClips ve pickPreferredClip fallback güvenliğini korur', () => {
  const existing = [new THREE.AnimationClip('idle', 1, [])];
  const incoming = [
    new THREE.AnimationClip('idle', 2, []),
    new THREE.AnimationClip('cc0_idle', 2, []),
  ];
  const merged = mergeUniqueAnimationClips(existing, incoming);
  assert.equal(merged.length, 2);
  assert.equal(merged[0].duration, 1);

  const set = new Set(merged.map((c) => c.name));
  assert.equal(pickPreferredClip(set, 'cc0_idle', 'idle'), 'cc0_idle');
  assert.equal(pickPreferredClip(set, 'cc0_sprint', 'sprint'), 'sprint');
});
