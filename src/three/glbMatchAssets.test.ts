import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';
import { GLB_MODEL_URLS, safePlayRigAction, type RigInstance } from './glbMatchAssets';

function readGlbJson(relPath: string): {
  animations?: Array<{ name: string }>;
  materials?: Array<{ name: string }>;
  nodes?: Array<{ name: string }>;
} {
  const fullPath = join(process.cwd(), 'public', relPath.replace(/^\//, ''));
  const buf = readFileSync(fullPath);
  const magic = buf.toString('ascii', 0, 4);
  assert.equal(magic, 'glTF', `${relPath} geçerli GLB olmalı`);
  const jsonLen = buf.readUInt32LE(12);
  return JSON.parse(buf.slice(20, 20 + jsonLen).toString('utf8'));
}

test('tüm 5 GLB dosyası public/models altında mevcut', () => {
  Object.values(GLB_MODEL_URLS).forEach((url) => {
    const fullPath = join(process.cwd(), 'public', url.replace(/^\//, ''));
    assert.ok(existsSync(fullPath), `${url} bulunamadı`);
  });
});

test('player_rig.glb 10 animasyon ve 6 materyal slotunu içerir', () => {
  const json = readGlbJson(GLB_MODEL_URLS.player);
  const anims = new Set((json.animations ?? []).map((a) => a.name));
  const mats = new Set((json.materials ?? []).map((m) => m.name));

  ['idle', 'walk', 'jog', 'sprint', 'dribble', 'pass', 'shoot', 'tackle', 'header', 'celebrate'].forEach((clip) => {
    assert.ok(anims.has(clip), `player_rig.glb içinde '${clip}' eksik`);
  });
  ['kit_jersey', 'kit_shorts', 'kit_socks', 'skin', 'hair', 'boots'].forEach((slot) => {
    assert.ok(mats.has(slot), `player_rig.glb içinde '${slot}' materyali eksik`);
  });
});

test('goalkeeper_rig.glb 8 animasyon ve gloves dahil 7 materyal slotunu içerir', () => {
  const json = readGlbJson(GLB_MODEL_URLS.goalkeeper);
  const anims = new Set((json.animations ?? []).map((a) => a.name));
  const mats = new Set((json.materials ?? []).map((m) => m.name));

  [
    'gk_ready',
    'gk_sidestep',
    'gk_dive_left',
    'gk_dive_right',
    'gk_catch_high',
    'gk_parry_low',
    'gk_throw',
    'gk_punt',
  ].forEach((clip) => {
    assert.ok(anims.has(clip), `goalkeeper_rig.glb içinde '${clip}' eksik`);
  });
  ['kit_jersey', 'kit_shorts', 'kit_socks', 'skin', 'hair', 'boots', 'gloves'].forEach((slot) => {
    assert.ok(mats.has(slot), `goalkeeper_rig.glb içinde '${slot}' materyali eksik`);
  });
});

test('stadium_modular.glb ve goal_net.glb beklenen modüler düğümleri içerir', () => {
  const stadiumNodes = new Set((readGlbJson(GLB_MODEL_URLS.stadium).nodes ?? []).map((n) => n.name));
  ['stand_straight', 'stand_corner', 'roof_straight', 'floodlight', 'ad_board'].forEach((name) => {
    assert.ok(stadiumNodes.has(name), `stadium_modular.glb içinde '${name}' eksik`);
  });

  const goalNodes = new Set((readGlbJson(GLB_MODEL_URLS.goal).nodes ?? []).map((n) => n.name));
  ['goal_frame', 'goal_net'].forEach((name) => {
    assert.ok(goalNodes.has(name), `goal_net.glb içinde '${name}' eksik`);
  });
});

test('safePlayRigAction eksik animasyonda hata fırlatmaz ve mevcut animasyonu oynatır', () => {
  const played: string[] = [];
  const fakeRig = {
    play: (name: string) => {
      played.push(name);
    },
  } as unknown as RigInstance;

  const clips = new Set(['idle', 'sprint']);
  safePlayRigAction(fakeRig, clips, 'non_existent_clip', 0.1);
  safePlayRigAction(fakeRig, clips, 'sprint', 0.15);
  assert.deepEqual(played, ['sprint']);
});
