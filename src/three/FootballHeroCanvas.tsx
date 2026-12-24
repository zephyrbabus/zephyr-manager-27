import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { Stadium2DBackdrop } from '../components/Stadium2DBackdrop';
import {
  afterDraw,
  applyStudioEnvironment,
  createBowlSeatRowsTexture,
  createHeroFootballTextures,
  detectSoftwareWebGL,
  disposeStudioRenderer,
  isWebGLAvailable,
  tryCreateStudioRenderer,
} from './webglUtils';

interface FootballHeroCanvasProps {
  onInteractSpin?: () => void;
  lowPerf?: boolean;
}

const _camTarget = new THREE.Vector3();
const _lookTarget = new THREE.Vector3();
const _moteObj = new THREE.Object3D();

function createSoftGlowTexture(
  innerColor: string,
  midColor: string,
  size = 256
): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const ctx = c.getContext('2d')!;
  const half = size / 2;
  const g = ctx.createRadialGradient(half, half, 2, half, half, half);
  g.addColorStop(0, innerColor);
  g.addColorStop(0.38, midColor);
  g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, size, size);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createVolumetricBeamTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 128;
  c.height = 256;
  const ctx = c.getContext('2d')!;
  const vGrad = ctx.createLinearGradient(0, 0, 0, 256);
  vGrad.addColorStop(0, 'rgba(210, 245, 255, 0.72)');
  vGrad.addColorStop(0.35, 'rgba(56, 189, 248, 0.28)');
  vGrad.addColorStop(1, 'rgba(0, 229, 255, 0)');
  ctx.fillStyle = vGrad;
  ctx.fillRect(0, 0, 128, 256);

  ctx.globalCompositeOperation = 'destination-in';
  const hGrad = ctx.createLinearGradient(0, 0, 128, 0);
  hGrad.addColorStop(0, 'rgba(0,0,0,0)');
  hGrad.addColorStop(0.28, 'rgba(0,0,0,0.85)');
  hGrad.addColorStop(0.5, 'rgba(0,0,0,1)');
  hGrad.addColorStop(0.72, 'rgba(0,0,0,0.85)');
  hGrad.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = hGrad;
  ctx.fillRect(0, 0, 128, 256);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createWetTurfTextures(maxAnisotropy: number): {
  map: THREE.CanvasTexture;
  roughnessMap: THREE.CanvasTexture;
  bumpMap: THREE.CanvasTexture;
} {
  const w = 1024;
  const h = 1024;
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d')!;

  const rc = document.createElement('canvas');
  rc.width = 512;
  rc.height = 512;
  const rctx = rc.getContext('2d')!;

  const bc = document.createElement('canvas');
  bc.width = 512;
  bc.height = 512;
  const bctx = bc.getContext('2d')!;

  // Moody dark wet night turf base
  const grad = ctx.createLinearGradient(0, 0, 0, h);
  grad.addColorStop(0, '#02070d');
  grad.addColorStop(0.45, '#051520');
  grad.addColorStop(0.78, '#07222b');
  grad.addColorStop(1, '#030a12');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);

  // Subtle mowed grass sheen bands
  for (let i = 0; i < 16; i++) {
    ctx.fillStyle = i % 2 === 0 ? 'rgba(0, 229, 255, 0.018)' : 'rgba(2, 10, 18, 0.08)';
    ctx.fillRect(0, (i / 16) * h, w, h / 16);
  }

  // Micro wet-turf grass blades
  for (let i = 0; i < 36000; i++) {
    const x = (i * 157 + Math.floor(i / 260) * 41) % w;
    const y = (i * 293 + Math.floor(i / 190) * 67) % h;
    ctx.fillStyle = i % 4 === 0 ? 'rgba(125, 211, 252, 0.055)' : 'rgba(1, 7, 12, 0.22)';
    ctx.fillRect(x, y, 2, 4);
  }

  // Crisp glowing white curved center-circle / pitch line sweeping beneath the ball
  ctx.strokeStyle = 'rgba(226, 244, 255, 0.85)';
  ctx.lineWidth = 4;
  ctx.shadowColor = 'rgba(0, 229, 255, 0.65)';
  ctx.shadowBlur = 10;
  ctx.beginPath();
  ctx.ellipse(w * 0.42, h * 0.68, w * 0.44, h * 0.16, -0.06, 0, Math.PI * 2);
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(0, h * 0.54);
  ctx.lineTo(w, h * 0.56);
  ctx.stroke();
  ctx.shadowBlur = 0;

  // Wet puddle roughness patches so stadium floodlights shimmer across the pitch
  rctx.fillStyle = '#484848';
  rctx.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 160; i++) {
    const px = (i * 173) % 512;
    const py = (i * 97) % 512;
    const rx = 18 + ((i * 23) % 44);
    const ry = 8 + ((i * 13) % 18);
    const pg = rctx.createRadialGradient(px, py, 2, px, py, rx);
    pg.addColorStop(0, i % 2 === 0 ? '#1b1b1b' : '#707070');
    pg.addColorStop(1, 'rgba(72,72,72,0)');
    rctx.fillStyle = pg;
    rctx.beginPath();
    rctx.ellipse(px, py, rx, ry, 0, 0, Math.PI * 2);
    rctx.fill();
  }

  bctx.fillStyle = '#808080';
  bctx.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 14000; i++) {
    const x = (i * 71) % 512;
    const y = (i * 113) % 512;
    const v = 90 + ((i * 37) % 85);
    bctx.fillStyle = `rgb(${v},${v},${v})`;
    bctx.fillRect(x, y, 2, 3);
  }

  const map = new THREE.CanvasTexture(c);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = maxAnisotropy;

  const roughnessMap = new THREE.CanvasTexture(rc);
  roughnessMap.anisotropy = maxAnisotropy;

  const bumpMap = new THREE.CanvasTexture(bc);
  bumpMap.wrapS = THREE.RepeatWrapping;
  bumpMap.wrapT = THREE.RepeatWrapping;
  bumpMap.repeat.set(6, 6);

  return { map, roughnessMap, bumpMap };
}

function createFloodlightRowTexture(): THREE.CanvasTexture {
  const w = 512;
  const h = 128;
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#07101c';
  ctx.fillRect(0, 0, w, h);

  const cols = 16;
  const rows = 3;
  for (let r = 0; r < rows; r++) {
    for (let col = 0; col < cols; col++) {
      const cx = (col + 0.5) * (w / cols);
      const cy = (r + 0.5) * (h / rows);
      const g = ctx.createRadialGradient(cx, cy, 1, cx, cy, 16);
      g.addColorStop(0, '#ffffff');
      g.addColorStop(0.35, '#bae6fd');
      g.addColorStop(0.7, 'rgba(0, 229, 255, 0.32)');
      g.addColorStop(1, 'rgba(0, 229, 255, 0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(cx, cy, 16, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export const FootballHeroCanvas: React.FC<FootballHeroCanvasProps> = ({
  onInteractSpin,
  lowPerf = false,
}) => {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const spinCallbackRef = useRef(onInteractSpin);
  spinCallbackRef.current = onInteractSpin;
  const [use2DFallback, setUse2DFallback] = useState(() => !isWebGLAvailable());

  useEffect(() => {
    if (use2DFallback) return;
    const container = mountRef.current;
    if (!container) return;

    if (!isWebGLAvailable()) {
      setUse2DFallback(true);
      return;
    }

    const isSoftwareGl = detectSoftwareWebGL();
    const renderer = tryCreateStudioRenderer(container, isSoftwareGl, lowPerf);
    if (!renderer) {
      setUse2DFallback(true);
      return;
    }

    let envTex: THREE.Texture | null = null;
    try {
      renderer.toneMappingExposure = 1.08;
      container.appendChild(renderer.domElement);

      const scene = new THREE.Scene();
      scene.background = new THREE.Color('#030812');
      scene.fog = new THREE.FogExp2('#040a16', 0.036);

      envTex = lowPerf ? null : applyStudioEnvironment(renderer, scene);
      scene.environmentIntensity = 0.24;

      const initW = container.clientWidth || window.innerWidth;
      const initH = container.clientHeight || window.innerHeight;
      const camera = new THREE.PerspectiveCamera(38, initW / initH, 0.1, 160);
    const isNarrowViewport = () => (container.clientWidth || window.innerWidth) < 820;

    // 3-point + dramatic stadium floodlight rig
    const hemi = new THREE.HemisphereLight('#38bdf8', '#040a12', 1.05);
    scene.add(hemi);

    const keyLight = new THREE.DirectionalLight('#e0f2fe', 2.6);
    keyLight.position.set(6.5, 9.5, 5.5);
    keyLight.castShadow = !isSoftwareGl && !lowPerf;
    keyLight.shadow.mapSize.set(1024, 1024);
    keyLight.shadow.camera.left = -5.5;
    keyLight.shadow.camera.right = 5.5;
    keyLight.shadow.camera.top = 5.5;
    keyLight.shadow.camera.bottom = -5.5;
    keyLight.shadow.bias = -0.0005;
    scene.add(keyLight);

    const rimLeftLight = new THREE.DirectionalLight('#00e5ff', 2.2);
    rimLeftLight.position.set(-7.5, 5.2, -4.5);
    scene.add(rimLeftLight);

    const underGlowLight = new THREE.PointLight('#00e5ff', 3.4, 7.5, 1.8);
    scene.add(underGlowLight);

    const maxAniso = renderer.capabilities.getMaxAnisotropy();

    // Wet reflective stadium pitch ground plane
    const groundY = -1.62;
    const {
      map: turfMap,
      roughnessMap: turfRough,
      bumpMap: turfBump,
    } = createWetTurfTextures(maxAniso);
    const groundGeo = new THREE.PlaneGeometry(52, 34);
    groundGeo.rotateX(-Math.PI / 2);
    const groundMat = new THREE.MeshPhysicalMaterial({
      map: turfMap,
      roughnessMap: turfRough,
      bumpMap: turfBump,
      bumpScale: 0.015,
      roughness: 0.28,
      metalness: 0.1,
      clearcoat: 0.72,
      clearcoatRoughness: 0.16,
    });
    const groundMesh = new THREE.Mesh(groundGeo, groundMat);
    groundMesh.position.set(0, groundY, -3.5);
    groundMesh.receiveShadow = true;
    scene.add(groundMesh);

    // Curved night stadium seating bowl + glowing cyan ribbon + roof fascia
    const bowlTex = createBowlSeatRowsTexture();
    bowlTex.repeat.set(14, 4);
    const bowlGeo = new THREE.CylinderGeometry(24, 19.5, 9.5, 48, 1, true, Math.PI * 0.56, Math.PI * 0.88);
    const bowlMat = new THREE.MeshStandardMaterial({
      map: bowlTex,
      color: '#29486b',
      roughness: 0.82,
      metalness: 0.14,
      side: THREE.BackSide,
    });
    const bowlMesh = new THREE.Mesh(bowlGeo, bowlMat);
    bowlMesh.position.set(0.6, groundY + 4.4, 2);
    scene.add(bowlMesh);

    const ribbonGeo = new THREE.CylinderGeometry(20.9, 20.9, 0.34, 48, 1, true, Math.PI * 0.58, Math.PI * 0.84);
    const ribbonMat = new THREE.MeshBasicMaterial({
      color: '#00e5ff',
      transparent: true,
      opacity: 0.72,
      side: THREE.BackSide,
    });
    const ribbonMesh = new THREE.Mesh(ribbonGeo, ribbonMat);
    ribbonMesh.position.set(0.6, groundY + 3.0, 2);
    scene.add(ribbonMesh);

    const roofGeo = new THREE.CylinderGeometry(23.5, 25.5, 1.4, 48, 1, true, Math.PI * 0.54, Math.PI * 0.92);
    const roofMat = new THREE.MeshStandardMaterial({
      color: '#07111e',
      roughness: 0.65,
      metalness: 0.4,
      side: THREE.BackSide,
    });
    const roofMesh = new THREE.Mesh(roofGeo, roofMat);
    roofMesh.position.set(0.6, groundY + 9.4, 2);
    scene.add(roofMesh);

    // Stadium floodlight banks & volumetric light beams
    const floodTex = createFloodlightRowTexture();
    const floodBankGeo = new THREE.PlaneGeometry(7.2, 1.35);
    const floodBankMat = new THREE.MeshBasicMaterial({
      map: floodTex,
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });

    const beamTex = createVolumetricBeamTexture();
    const beamGeo = new THREE.PlaneGeometry(6.8, 13.5);
    const beamMat = new THREE.MeshBasicMaterial({
      map: beamTex,
      transparent: true,
      opacity: 0.28,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      side: THREE.DoubleSide,
    });

    const glareTex = createSoftGlowTexture('rgba(224, 248, 255, 0.85)', 'rgba(0, 229, 255, 0.28)');
    const glareGeo = new THREE.PlaneGeometry(11, 5.5);
    const glareMat = new THREE.MeshBasicMaterial({
      map: glareTex,
      transparent: true,
      opacity: 0.72,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });

    const floodPositions: Array<{ pos: [number, number, number]; rotZ: number; rotY: number }> = [
      { pos: [-7.2, 6.2, -16.5], rotZ: -0.34, rotY: 0.28 },
      { pos: [1.4, 5.8, -18.5], rotZ: -0.06, rotY: -0.04 },
      { pos: [9.4, 6.3, -15.2], rotZ: 0.32, rotY: -0.32 },
    ];

    const floodBeams: THREE.Mesh[] = [];
    floodPositions.forEach(({ pos, rotZ, rotY }) => {
      const bank = new THREE.Mesh(floodBankGeo, floodBankMat);
      bank.position.set(pos[0], pos[1], pos[2]);
      bank.rotation.set(0.18, rotY, rotZ * 0.4);
      scene.add(bank);

      const glare = new THREE.Mesh(glareGeo, glareMat);
      glare.position.set(pos[0], pos[1], pos[2] + 0.15);
      glare.rotation.copy(bank.rotation);
      scene.add(glare);

      const beam = new THREE.Mesh(beamGeo, beamMat);
      beam.position.set(pos[0] * 0.72, pos[1] - 4.4, pos[2] + 3.2);
      beam.rotation.set(-0.22, rotY, rotZ);
      scene.add(beam);
      floodBeams.push(beam);
    });

    // Hero Anchor holding the grounded 3D football + contact shadow + turquoise underglow
    const heroAnchor = new THREE.Group();
    scene.add(heroAnchor);

    const ballRadius = 1.56;
    const ballGroup = new THREE.Group();
    ballGroup.position.set(0, groundY + ballRadius - 0.02, 0);
    // Align front pentagon (index 5 with Z-shield) directly toward camera
    ballGroup.rotation.set(0.38, -0.22, -0.04);
    heroAnchor.add(ballGroup);

    const {
      map: ballMap,
      bumpMap: ballBump,
      roughnessMap: ballRough,
    } = createHeroFootballTextures(maxAniso, lowPerf);

    const ballCoreGeo = new THREE.SphereGeometry(ballRadius, lowPerf ? 48 : 72, lowPerf ? 36 : 56);
    const ballCoreMat = new THREE.MeshPhysicalMaterial({
      color: '#ffffff',
      map: ballMap,
      bumpMap: ballBump,
      bumpScale: 0.036,
      roughnessMap: ballRough,
      roughness: 0.42,
      metalness: 0.08,
      clearcoat: 0.46,
      clearcoatRoughness: 0.24,
    });
    const ballMesh = new THREE.Mesh(ballCoreGeo, ballCoreMat);
    ballMesh.castShadow = true;
    ballGroup.add(ballMesh);

    // Grounded contact shadow disc + turquoise stadium underglow directly beneath ball
    const shadowTex = createSoftGlowTexture('rgba(2, 6, 12, 0.94)', 'rgba(2, 6, 12, 0.55)');
    const shadowDiscGeo = new THREE.PlaneGeometry(3.4, 2.8);
    shadowDiscGeo.rotateX(-Math.PI / 2);
    const shadowDiscMat = new THREE.MeshBasicMaterial({
      map: shadowTex,
      transparent: true,
      opacity: 0.92,
      depthWrite: false,
    });
    const shadowDisc = new THREE.Mesh(shadowDiscGeo, shadowDiscMat);
    shadowDisc.position.set(0, groundY + 0.012, 0);
    heroAnchor.add(shadowDisc);

    const cyanFloorTex = createSoftGlowTexture('rgba(0, 229, 255, 0.62)', 'rgba(56, 189, 248, 0.16)');
    const cyanFloorGeo = new THREE.PlaneGeometry(5.6, 3.8);
    cyanFloorGeo.rotateX(-Math.PI / 2);
    const cyanFloorMat = new THREE.MeshBasicMaterial({
      map: cyanFloorTex,
      transparent: true,
      opacity: 0.72,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const cyanFloorGlow = new THREE.Mesh(cyanFloorGeo, cyanFloorMat);
    cyanFloorGlow.position.set(0, groundY + 0.018, -0.15);
    heroAnchor.add(cyanFloorGlow);

    // Atmospheric low stadium mist drifting behind the ball
    const mistTex = createSoftGlowTexture('rgba(165, 243, 252, 0.18)', 'rgba(14, 116, 144, 0.06)');
    const mistGeo = new THREE.PlaneGeometry(9.5, 4.2);
    const mistMat = new THREE.MeshBasicMaterial({
      map: mistTex,
      transparent: true,
      opacity: 0.65,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const mistA = new THREE.Mesh(mistGeo, mistMat);
    mistA.position.set(-1.5, groundY + 1.25, -4.2);
    const mistB = new THREE.Mesh(mistGeo, mistMat);
    mistB.position.set(3.2, groundY + 1.45, -5.6);
    scene.add(mistA, mistB);

    // Floating stadium light dust motes (pre-allocated InstancedMesh)
    const moteCount = lowPerf ? 40 : 85;
    const moteGeo = new THREE.PlaneGeometry(0.055, 0.055);
    const moteMat = new THREE.MeshBasicMaterial({
      map: glareTex,
      color: '#7dd3fc',
      transparent: true,
      opacity: 0.65,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const motes = new THREE.InstancedMesh(moteGeo, moteMat, moteCount);
    const moteBase = new Float32Array(moteCount * 3);
    for (let i = 0; i < moteCount; i++) {
      const mx = ((i * 19) % 18) - 8.5;
      const my = ((i * 13) % 7) - 1.3;
      const mz = ((i * 29) % 12) - 8.5;
      moteBase[i * 3] = mx;
      moteBase[i * 3 + 1] = my;
      moteBase[i * 3 + 2] = mz;
      _moteObj.position.set(mx, my, mz);
      _moteObj.updateMatrix();
      motes.setMatrixAt(i, _moteObj.matrix);
    }
    motes.computeBoundingSphere();
    scene.add(motes);

    const syncLayoutToViewport = (snapCamera = false) => {
      const w = container.clientWidth || window.innerWidth;
      const h = container.clientHeight || window.innerHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);

      const narrow = isNarrowViewport();
      if (narrow) {
        // Mobile / tablet portrait: keep ball centered upper-right/background cleanly without crowding buttons
        heroAnchor.position.set(0.35, 0.65, -1.6);
        heroAnchor.scale.setScalar(0.78);
        underGlowLight.position.set(0.35, groundY + 0.6, 0.2);
      } else {
        // Widescreen desktop: majestic hero ball anchored cleanly on right third matching FM27 reference
        heroAnchor.position.set(2.05, 0, 0);
        heroAnchor.scale.setScalar(1);
        underGlowLight.position.set(2.05, groundY + 0.55, 1.5);
      }

      if (snapCamera) {
        camera.position.set(narrow ? 0 : -0.35, narrow ? 0.55 : 0.42, narrow ? 7.6 : 6.8);
        _lookTarget.set(narrow ? 0.15 : 0.48, narrow ? 0.1 : -0.14, 0);
        camera.lookAt(_lookTarget);
      }
    };
    syncLayoutToViewport(true);

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    // Drag-to-spin interaction with inertia + subtle showcase drift
    let isDragging = false;
    let lastX = 0;
    let lastY = 0;
    let velX = 0;
    let velY = 0;
    let pointerNormX = 0;
    let pointerNormY = 0;
    let contextLost = false;

    const domEl = renderer.domElement;

    const onContextLost = (e: Event) => {
      e.preventDefault();
      contextLost = true;
    };
    const onContextRestored = () => {
      contextLost = false;
    };
    domEl.addEventListener('webglcontextlost', onContextLost);
    domEl.addEventListener('webglcontextrestored', onContextRestored);

    const onPointerDown = (e: PointerEvent) => {
      isDragging = true;
      lastX = e.clientX;
      lastY = e.clientY;
    };
    const onPointerMove = (e: PointerEvent) => {
      const rect = domEl.getBoundingClientRect();
      pointerNormX = ((e.clientX - rect.left) / Math.max(1, rect.width)) * 2 - 1;
      pointerNormY = ((e.clientY - rect.top) / Math.max(1, rect.height)) * 2 - 1;
      if (!isDragging) return;
      const dx = e.clientX - lastX;
      const dy = e.clientY - lastY;
      lastX = e.clientX;
      lastY = e.clientY;
      velY = dx * 0.045;
      velX = dy * 0.038;
      ballGroup.rotation.y += dx * 0.009;
      ballGroup.rotation.x += dy * 0.009;
      spinCallbackRef.current?.();
    };
    const onPointerUp = () => {
      isDragging = false;
    };

    const onResize = () => syncLayoutToViewport(true);
    domEl.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);
    window.addEventListener('resize', onResize);

    let lastTime = performance.now();
    const startTime = lastTime;
    let frameId = 0;
    let disposed = false;

    const tick = () => {
      if (disposed) return;
      const now = performance.now();
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      const elapsed = (now - startTime) / 1000;
      lastTime = now;

      if (!isDragging) {
        // Damp inertia smoothly into a gentle showcase drift so the Z-shield stays prominent yet alive
        velY = THREE.MathUtils.damp(velY, 0.14, 2.2, dt);
        velX = THREE.MathUtils.damp(velX, 0.0, 2.6, dt);
        ballGroup.rotation.y += velY * dt;
        ballGroup.rotation.x += velX * dt;
      }

      // Subtle atmospheric stadium mist & floodlight pulse
      mistA.position.x = -1.5 + Math.sin(elapsed * 0.25) * 0.9;
      mistB.position.x = 3.2 - Math.cos(elapsed * 0.2) * 0.85;
      cyanFloorMat.opacity = 0.66 + Math.sin(elapsed * 1.4) * 0.08;
      for (let i = 0; i < floodBeams.length; i++) {
        floodBeams[i].rotation.z =
          floodPositions[i].rotZ + Math.sin(elapsed * 0.45 + i * 1.7) * 0.035;
      }

      // Drift light dust motes cleanly without allocations
      for (let i = 0; i < moteCount; i++) {
        const bx = moteBase[i * 3];
        const by = moteBase[i * 3 + 1];
        const bz = moteBase[i * 3 + 2];
        _moteObj.position.set(
          bx + Math.sin(elapsed * 0.55 + i) * 0.25,
          by + ((elapsed * 0.18 + i * 0.37) % 3.2) - 1.2,
          bz
        );
        _moteObj.updateMatrix();
        motes.setMatrixAt(i, _moteObj.matrix);
      }
      motes.instanceMatrix.needsUpdate = true;

      // Subtle camera parallax
      const narrow = isNarrowViewport();
      const baseCamX = narrow ? 0 : -0.35;
      const baseCamY = narrow ? 0.55 : 0.42;
      const baseCamZ = narrow ? 7.6 : 6.8;
      _camTarget.set(
        baseCamX + pointerNormX * 0.28,
        baseCamY - pointerNormY * 0.15,
        baseCamZ
      );
      camera.position.lerp(_camTarget, 1 - Math.exp(-3.5 * dt));
      _lookTarget.set(narrow ? 0.15 : 0.48, narrow ? 0.1 : -0.14, 0);
      camera.lookAt(_lookTarget);

      if (!contextLost) {
        try {
          renderer.render(scene, camera);
        } catch {
          disposed = true;
          cancelAnimationFrame(frameId);
          clearTimeout(frameId);
          disposeStudioRenderer(renderer, container);
          setUse2DFallback(true);
          return;
        }
      }

      if (isSoftwareGl) {
        afterDraw(renderer, tick, (id) => {
          frameId = id;
        });
      } else {
        frameId = requestAnimationFrame(tick);
      }
    };

    tick();

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      domEl.removeEventListener('pointerdown', onPointerDown);
      domEl.removeEventListener('webglcontextlost', onContextLost);
      domEl.removeEventListener('webglcontextrestored', onContextRestored);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      window.removeEventListener('resize', onResize);

      ballMap.dispose();
      ballBump.dispose();
      ballRough.dispose();
      ballCoreGeo.dispose();
      ballCoreMat.dispose();
      turfMap.dispose();
      turfRough.dispose();
      turfBump.dispose();
      groundGeo.dispose();
      groundMat.dispose();
      bowlTex.dispose();
      bowlGeo.dispose();
      bowlMat.dispose();
      ribbonGeo.dispose();
      ribbonMat.dispose();
      roofGeo.dispose();
      roofMat.dispose();
      floodTex.dispose();
      floodBankGeo.dispose();
      floodBankMat.dispose();
      beamTex.dispose();
      beamGeo.dispose();
      beamMat.dispose();
      glareTex.dispose();
      glareGeo.dispose();
      glareMat.dispose();
      shadowTex.dispose();
      shadowDiscGeo.dispose();
      shadowDiscMat.dispose();
      cyanFloorTex.dispose();
      cyanFloorGeo.dispose();
      cyanFloorMat.dispose();
      mistTex.dispose();
      mistGeo.dispose();
      mistMat.dispose();
      moteGeo.dispose();
      moteMat.dispose();
      envTex?.dispose();
      disposeStudioRenderer(renderer, container);
    };
    } catch {
      envTex?.dispose();
      disposeStudioRenderer(renderer, container);
      setUse2DFallback(true);
      return;
    }
  }, [lowPerf, use2DFallback]);

  if (use2DFallback) {
    return <Stadium2DBackdrop lowPerf={lowPerf} />;
  }

  return (
    <div
      ref={mountRef}
      data-testid="hero-3d-canvas"
      className="absolute inset-0 w-full h-full cursor-grab active:cursor-grabbing"
    />
  );
};
