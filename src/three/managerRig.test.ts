import assert from 'node:assert/strict';
import test from 'node:test';
import * as THREE from 'three';
import type { GLTF } from 'three/examples/jsm/loaders/GLTFLoader.js';
import type { ManagerAppearance, PlayerHairStyle } from '../engine/types';
import {
  ALL_BEARD_NODES,
  ALL_HAIR_NODES,
  ALL_OUTFIT_NODES,
  ALWAYS_VISIBLE_MANAGER_NODES,
  GLASSES_NODE_NAME,
  HAIR_NODE_MAP,
  MANAGER_GLB_URL,
  MANAGER_GREY_HAIR_HEX,
  applyManagerMaterials,
  applyManagerVisibility,
  computeGreyingFactor,
  computeGreyingHairColor,
  createManagerRig,
  generateDeterministicManagerLook,
  type MinimalColorMaterial,
  type MinimalVisNode,
} from './managerRig';

function buildMockNodes() {
  const names = [
    ...ALWAYS_VISIBLE_MANAGER_NODES,
    ...ALL_HAIR_NODES,
    ...ALL_BEARD_NODES,
    ...ALL_OUTFIT_NODES,
    GLASSES_NODE_NAME,
  ];
  const map = new Map<string, MinimalVisNode[]>();
  for (const name of names) {
    map.set(name, [{ name, visible: true }]);
  }
  return map;
}

const baseAppearance: ManagerAppearance = {
  skinTone: '#d9a67c',
  hairStyle: 'SHORT',
  hairColor: '#111827',
  facialHair: 'NONE',
  outfit: 'SUIT',
  glasses: false,
};

test('manager GLB yolu Capacitor ve web uyumlu göreceli yoldur', () => {
  assert.equal(MANAGER_GLB_URL, './models/manager_rig_opt.glb');
});

test('saç, sakal, gözlük ve kıyafet görünürlük eşleştirmesi (BALD iken Eyebrows açık kalır)', () => {
  const nodes = buildMockNodes();
  const styles: PlayerHairStyle[] = ['SHORT', 'FADE', 'CURLY', 'MOHAWK', 'PONYTAIL', 'AFRO', 'BALD'];

  for (const style of styles) {
    applyManagerVisibility(nodes, { ...baseAppearance, hairStyle: style });
    for (const always of ALWAYS_VISIBLE_MANAGER_NODES) {
      assert.equal(nodes.get(always)![0].visible, true, `${always} her zaman açık olmalı (${style})`);
    }
    for (const hName of ALL_HAIR_NODES) {
      const expected = style !== 'BALD' && HAIR_NODE_MAP[style] === hName;
      assert.equal(nodes.get(hName)![0].visible, expected, `${style} -> ${hName}`);
    }
  }

  applyManagerVisibility(nodes, { ...baseAppearance, facialHair: 'STUBBLE', glasses: true, outfit: 'TRACKSUIT' });
  assert.equal(nodes.get('Beard_Stubble')![0].visible, true);
  assert.equal(nodes.get('Beard_Full')![0].visible, false);
  assert.equal(nodes.get('Glasses')![0].visible, true);
  assert.equal(nodes.get('Outfit_Tracksuit')![0].visible, true);
  assert.equal(nodes.get('Outfit_Suit')![0].visible, false);
  assert.equal(nodes.get('Outfit_Turtleneck')![0].visible, false);

  applyManagerVisibility(nodes, { ...baseAppearance, facialHair: 'BEARD', glasses: false, outfit: 'TURTLENECK' });
  assert.equal(nodes.get('Beard_Stubble')![0].visible, false);
  assert.equal(nodes.get('Beard_Full')![0].visible, true);
  assert.equal(nodes.get('Glasses')![0].visible, false);
  assert.equal(nodes.get('Outfit_Turtleneck')![0].visible, true);
  assert.equal(nodes.get('Outfit_Tracksuit')![0].visible, false);
});

test('Hair adını taşıyan 2 ayrı materyal de güncellenir ve yaş kırlaşması #b8bcc2 yönüne lerp eder', () => {
  const hairA: MinimalColorMaterial = { name: 'Hair', color: new THREE.Color('#000000') };
  const hairB: MinimalColorMaterial = { name: 'Hair', color: new THREE.Color('#000000') };
  const beard: MinimalColorMaterial = { name: 'Beard', color: new THREE.Color('#000000') };
  const brows: MinimalColorMaterial = { name: 'Eyebrows', color: new THREE.Color('#000000') };
  const skin: MinimalColorMaterial = { name: 'Skin', color: new THREE.Color('#ffffff') };
  const tie: MinimalColorMaterial = { name: 'Tie', color: new THREE.Color('#123456') };

  const mats = new Map<string, MinimalColorMaterial[]>([
    ['Hair', [hairA, hairB]],
    ['Beard', [beard]],
    ['Eyebrows', [brows]],
    ['Skin', [skin]],
    ['Tie', [tie]],
  ]);

  assert.equal(computeGreyingFactor(30), 0);
  assert.ok(computeGreyingFactor(68) > 0.6);

  const expectedHair = computeGreyingHairColor('#111827', 68);
  const greyTarget = new THREE.Color(MANAGER_GREY_HAIR_HEX);
  assert.ok(expectedHair.r > new THREE.Color('#111827').r && expectedHair.r <= greyTarget.r + 0.001);

  applyManagerMaterials(mats, { ...baseAppearance, skinTone: '#8d5524', hairColor: '#111827' }, 68, {
    tie: '#ef4444',
  });

  assert.equal(skin.color.getHexString(), new THREE.Color('#8d5524').getHexString());
  assert.equal(hairA.color.getHexString(), expectedHair.getHexString());
  assert.equal(hairB.color.getHexString(), expectedHair.getHexString());
  assert.equal(beard.color.getHexString(), expectedHair.getHexString());
  assert.equal(brows.color.getHexString(), expectedHair.getHexString());
  assert.equal(tie.color.getHexString(), new THREE.Color('#ef4444').getHexString());
});

test('createManagerRig iki klonda materyalleri izole eder ve çift Hair materyalini ayrı ayrı boyar', () => {
  const root = new THREE.Group();
  const geo = new THREE.BoxGeometry(0.1, 0.1, 0.1);
  const skinMat = new THREE.MeshStandardMaterial({ name: 'Skin', color: '#f4ccb0' });
  const hairMat1 = new THREE.MeshStandardMaterial({ name: 'Hair', color: '#111827' });
  const hairMat2 = new THREE.MeshStandardMaterial({ name: 'Hair', color: '#111827' });

  const body = new THREE.Mesh(geo, skinMat);
  body.name = 'Manager_Body';
  const brows = new THREE.Mesh(geo, hairMat1);
  brows.name = 'Eyebrows';
  const tablet = new THREE.Mesh(geo, skinMat);
  tablet.name = 'Tactic_Tablet';
  const mohawk = new THREE.Mesh(geo, hairMat2);
  mohawk.name = 'Hair_Mohawk';
  const shortHair = new THREE.Mesh(geo, hairMat1);
  shortHair.name = 'Hair_Short';
  const suit = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ name: 'Suit', color: '#0f172a' }));
  suit.name = 'Outfit_Suit';

  root.add(body, brows, tablet, mohawk, shortHair, suit);

  const mockGltf = { scene: root, animations: [] } as unknown as GLTF;
  const home = createManagerRig(mockGltf, { castShadow: false, receiveShadow: false });
  const away = createManagerRig(mockGltf, { castShadow: true, receiveShadow: true });

  home.applyAppearance({ ...baseAppearance, hairStyle: 'MOHAWK', hairColor: '#caa14b', skinTone: '#f4ccb0' }, 30);
  away.applyAppearance({ ...baseAppearance, hairStyle: 'BALD', hairColor: '#111827', skinTone: '#5c3416' }, 65);

  const homeMohawk = home.root.getObjectByName('Hair_Mohawk') as THREE.Mesh;
  const awayBrows = away.root.getObjectByName('Eyebrows') as THREE.Mesh;
  const awayBody = away.root.getObjectByName('Manager_Body') as THREE.Mesh;
  const homeBody = home.root.getObjectByName('Manager_Body') as THREE.Mesh;

  assert.equal(homeMohawk.visible, true);
  assert.equal(awayBrows.visible, true);
  assert.equal((away.root.getObjectByName('Hair_Mohawk') as THREE.Mesh).visible, false);
  assert.notEqual(
    (homeBody.material as THREE.MeshStandardMaterial).color.getHexString(),
    (awayBody.material as THREE.MeshStandardMaterial).color.getHexString(),
  );
  assert.equal(
    (homeMohawk.material as THREE.MeshStandardMaterial).color.getHexString(),
    new THREE.Color('#caa14b').getHexString(),
  );

  home.setShadows(true);
  assert.equal(homeBody.castShadow, true);
  home.setShadows(false);
  assert.equal(homeBody.castShadow, false);

  home.dispose();
  away.dispose();
  geo.dispose();
  skinMat.dispose();
  hairMat1.dispose();
  hairMat2.dispose();
  (suit.material as THREE.Material).dispose();
});

test('generateDeterministicManagerLook aynı tohumla aynı, farklı tohumla farklı görünüm üretir', () => {
  const a1 = generateDeterministicManagerLook('match-123:away', baseAppearance);
  const a2 = generateDeterministicManagerLook('match-123:away', baseAppearance);
  assert.deepEqual(a1, a2);
  assert.notEqual(a1.appearance.hairStyle, baseAppearance.hairStyle);
  assert.notEqual(a1.appearance.outfit, baseAppearance.outfit);
  assert.notEqual(a1.appearance.hairColor, baseAppearance.hairColor);
});
