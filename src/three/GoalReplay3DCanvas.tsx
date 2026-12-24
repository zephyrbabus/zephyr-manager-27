import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { CameraAngle } from '../engine/types';
import { applyDistance, cameraRig, lookRate, posRate } from './cameraDirector';
import {
  buildArticulatedHumanoid,
  createSharedHumanoidGeometries,
  type ArticulatedHumanoidParts,
} from './humanoidBuilder';
import { REST, arrayToPose, clonePose, type Pose } from './humanoidPose';
import {
  BALL_RADIUS,
  GOAL_DEPTH,
  GOAL_HEIGHT,
  GOAL_WIDTH,
  HALF_PITCH_L,
  HALF_PITCH_W,
  TURF_MESH_L,
  TURF_MESH_W,
} from './pitchConstants';
import { ACTOR_FLOATS, HEADER_FLOATS, sampleClip, type SavedGoalReplayClip } from './replayBuffer';
import {
  afterDraw,
  createFootballTextures,
  createPitchTextures,
  detectSoftwareWebGL,
  disposeStudioRenderer,
  isWebGLAvailable,
  tryCreateStudioRenderer,
} from './webglUtils';
import { WebGLFallbackBadge } from '../components/WebGLFallbackBadge';

interface GoalReplay3DCanvasProps {
  goalClip: SavedGoalReplayClip;
  playing: boolean;
  speed: 0.25 | 0.5 | 1;
  cameraAngle: CameraAngle;
  replayNonce: number;
  language?: string;
  onProgress?: (t: number, duration: number) => void;
}

function applyPose(r: ArticulatedHumanoidParts, p: Pose, groundY: number): void {
  r.bodyGroup.position.y = groundY + p.air;
  r.bodyGroup.rotation.set(p.rootPitch + (r.spinePivot ? 0 : p.lean), 0, p.rootRoll);
  r.spinePivot?.rotation.set(p.lean, p.twist, p.roll);
  r.headPivot?.rotation.set(p.headPitch, p.headYaw, 0);
  r.thighLPivot.rotation.x = -p.hipL;
  r.thighRPivot.rotation.x = -p.hipR;
  r.calfLPivot.rotation.x = p.kneeL;
  r.calfRPivot.rotation.x = p.kneeR;
  r.armLPivot.rotation.set(-p.shL, 0, -p.abdL);
  r.armRPivot.rotation.set(-p.shR, 0, p.abdR);
  if (r.foreLPivot) r.foreLPivot.rotation.x = -p.elbL;
  if (r.foreRPivot) r.foreRPivot.rotation.x = -p.elbR;
}

const Fallback2DGoalReplay: React.FC<{
  goalClip: SavedGoalReplayClip;
  playing: boolean;
  speed: 0.25 | 0.5 | 1;
  replayNonce: number;
}> = ({ goalClip, playing, speed, replayNonce }) => {
  const [frameTick, setFrameTick] = useState(0);
  const frameBufRef = useRef(new Float32Array(goalClip.clip.stride));
  const timeRef = useRef(0);

  useEffect(() => {
    timeRef.current = 0;
  }, [goalClip.id, replayNonce]);

  useEffect(() => {
    if (!playing) return;
    const id = window.setInterval(() => {
      timeRef.current += 0.04 * speed;
      if (timeRef.current >= goalClip.clip.duration) timeRef.current = 0;
      sampleClip(goalClip.clip, timeRef.current, frameBufRef.current);
      setFrameTick((v) => v + 1);
    }, 40);
    return () => window.clearInterval(id);
  }, [playing, speed, goalClip]);

  sampleClip(goalClip.clip, timeRef.current, frameBufRef.current);
  const f = frameBufRef.current;
  const bx = f[1] + 34;
  const bz = f[3] + 52.5;

  return (
    <div data-testid="goal-replay-2d-fallback" className="w-full h-full flex items-center justify-center bg-[#080d11] p-2">
      <svg viewBox="-2 -2 72 109" className="h-full max-h-[260px] rounded-lg bg-[#0e3b25]" data-tick={frameTick}>
        <g fill="none" stroke="#ffffff66" strokeWidth={0.35}>
          <rect x={0} y={0} width={68} height={105} />
          <line x1={0} y1={52.5} x2={68} y2={52.5} />
          <rect x={(68 - 40.3) / 2} y={0} width={40.3} height={16.5} />
          <rect x={(68 - 40.3) / 2} y={105 - 16.5} width={40.3} height={16.5} />
        </g>
        {goalClip.actorsMeta.map((meta, idx) => {
          const o = HEADER_FLOATS + idx * ACTOR_FLOATS;
          return (
            <circle
              key={idx}
              cx={f[o] + 34}
              cy={f[o + 1] + 52.5}
              r={1.35}
              fill={meta.kitHex}
              stroke="#080d11"
              strokeWidth={0.35}
            />
          );
        })}
        <circle cx={bx} cy={bz} r={1.05} fill="#ffffff" stroke="#00e5ff" strokeWidth={0.4} />
      </svg>
    </div>
  );
};

export const GoalReplay3DCanvas: React.FC<GoalReplay3DCanvasProps> = ({
  goalClip,
  playing,
  speed,
  cameraAngle,
  replayNonce,
  language = 'tr',
  onProgress,
}) => {
  const mountRef = useRef<HTMLDivElement>(null);
  const [webglFailed, setWebglFailed] = useState(() => !isWebGLAvailable());

  const stateRef = useRef({
    playing,
    speed,
    cameraAngle,
    t: 0,
    onProgress,
  });
  stateRef.current.playing = playing;
  stateRef.current.speed = speed;
  stateRef.current.cameraAngle = cameraAngle;
  stateRef.current.onProgress = onProgress;

  useEffect(() => {
    stateRef.current.t = 0;
  }, [goalClip.id, replayNonce]);

  useEffect(() => {
    if (webglFailed) return;
    const container = mountRef.current;
    if (!container) return;

    if (!isWebGLAvailable()) {
      setWebglFailed(true);
      return;
    }

    const isSw = detectSoftwareWebGL();
    const renderer = tryCreateStudioRenderer(container, isSw, true);
    if (!renderer) {
      setWebglFailed(true);
      return;
    }

    try {
      renderer.setSize(container.clientWidth || 640, container.clientHeight || 280);
      container.innerHTML = '';
      container.appendChild(renderer.domElement);
      renderer.domElement.style.display = 'block';
      renderer.domElement.style.width = '100%';
      renderer.domElement.style.height = '100%';

      const handleContextLost = (e: Event) => {
        e.preventDefault();
      };
      renderer.domElement.addEventListener('webglcontextlost', handleContextLost);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#09131d');
    scene.fog = new THREE.Fog('#09131d', 65, 165);

    const camera = new THREE.PerspectiveCamera(
      40,
      (container.clientWidth || 640) / Math.max(1, container.clientHeight || 280),
      0.5,
      260
    );

    const hemi = new THREE.HemisphereLight(0xdbeafe, 0x0f291e, 1.35);
    scene.add(hemi);
    const sun = new THREE.DirectionalLight(0xfffbeb, 1.7);
    sun.position.set(22, 40, -18);
    scene.add(sun);

    const { map: pitchMap, bumpMap: pitchBump, roughnessMap: pitchRough } = createPitchTextures(2);
    const pitchGeo = new THREE.PlaneGeometry(TURF_MESH_W, TURF_MESH_L);
    pitchGeo.rotateX(-Math.PI / 2);
    const pitchMat = new THREE.MeshStandardMaterial({
      map: pitchMap,
      bumpMap: pitchBump,
      bumpScale: 0.04,
      roughnessMap: pitchRough,
      roughness: 0.85,
      metalness: 0.02,
    });
    scene.add(new THREE.Mesh(pitchGeo, pitchMat));

    // Simple crisp cylindrical goal frames at both ends (no boxes)
    const postGeo = new THREE.CylinderGeometry(0.08, 0.08, GOAL_HEIGHT, 12);
    const barGeo = new THREE.CylinderGeometry(0.08, 0.08, GOAL_WIDTH, 12);
    barGeo.rotateZ(Math.PI / 2);
    const postMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, metalness: 0.5, roughness: 0.25 });
    const netMat = new THREE.MeshBasicMaterial({ color: 0xe2e8f0, wireframe: true, transparent: true, opacity: 0.28 });
    const netGeo = new THREE.PlaneGeometry(GOAL_WIDTH, GOAL_HEIGHT, 10, 5);
    const goalMeshes: THREE.Object3D[] = [];
    for (const dir of [-1, 1]) {
      const z = dir * HALF_PITCH_L;
      const g = new THREE.Group();
      const lp = new THREE.Mesh(postGeo, postMat);
      lp.position.set(-GOAL_WIDTH / 2, GOAL_HEIGHT / 2, z);
      const rp = new THREE.Mesh(postGeo, postMat);
      rp.position.set(GOAL_WIDTH / 2, GOAL_HEIGHT / 2, z);
      const bar = new THREE.Mesh(barGeo, postMat);
      bar.position.set(0, GOAL_HEIGHT, z);
      const net = new THREE.Mesh(netGeo, netMat);
      net.position.set(0, GOAL_HEIGHT / 2, z + dir * GOAL_DEPTH * 0.75);
      g.add(lp, rp, bar, net);
      scene.add(g);
      goalMeshes.push(g);
    }

    const { map: ballMap, bumpMap: ballBump } = createFootballTextures(2);
    const ballGeo = new THREE.SphereGeometry(BALL_RADIUS * 1.25, 18, 14);
    const ballMat = new THREE.MeshStandardMaterial({ map: ballMap, bumpMap: ballBump, bumpScale: 0.025, roughness: 0.4 });
    const ballMesh = new THREE.Mesh(ballGeo, ballMat);
    scene.add(ballMesh);

    const extraMaterials: THREE.Material[] = [];
    const extraTextures: THREE.Texture[] = [];
    const humanGeos = createSharedHumanoidGeometries();
    const gkGloveMat = new THREE.MeshStandardMaterial({ color: 0xfef08a, roughness: 0.5 });
    extraMaterials.push(gkGloveMat);

    const rigs: Array<{ grp: THREE.Group; parts: ArticulatedHumanoidParts }> = [];
    for (let i = 0; i < goalClip.clip.actorCount; i++) {
      const meta = goalClip.actorsMeta[i] ?? {
        name: `Oyuncu ${i + 1}`,
        team: i < 11 ? 'HOME' : 'AWAY',
        role: i === 0 || i === 11 ? 'GK' : 'CM',
        kitHex: i < 11 ? '#00e5ff' : '#ffb020',
      };
      const grp = new THREE.Group();
      const parts = buildArticulatedHumanoid(humanGeos, {
        kitPrimaryHex: meta.kitHex,
        kitSecondaryHex: '#ffffff',
        kitAccentHex: '#b7ff4a',
        shortsHex: meta.shortsHex ?? '#0f172a',
        sockHex: meta.kitHex,
        squadNumber: (i % 11) + 1,
        clubShort: meta.team === 'HOME' ? 'EV' : 'DEP',
        skinToneHex: '#e2a984',
        hairColorHex: '#1f2937',
        bootColorHex: '#b7ff4a',
        hairStyle: 'SHORT',
        facialHair: 'NONE',
        isGK: meta.role === 'GK',
        seed: i + 3,
        gloveMat: gkGloveMat,
        extraMaterials,
        extraTextures,
      });
      grp.add(parts.bodyGroup);
      scene.add(grp);
      rigs.push({ grp, parts });
    }

    const frame = new Float32Array(goalClip.clip.stride);
    const pose = clonePose(REST);
    const camPos = new THREE.Vector3();
    const camLook = new THREE.Vector3();
    const camSmooth = new THREE.Vector3();
    let camInit = false;
    let lastMs = performance.now();
    let frameId = 0;
    let disposed = false;

    const tick = () => {
      if (disposed) return;
      const now = performance.now();
      const dt = Math.min(0.1, Math.max(0.004, (now - lastMs) / 1000));
      lastMs = now;

      if (stateRef.current.playing) {
        stateRef.current.t += dt * stateRef.current.speed;
        if (stateRef.current.t >= goalClip.clip.duration) {
          stateRef.current.t = 0;
        }
        stateRef.current.onProgress?.(stateRef.current.t, goalClip.clip.duration);
      }

      sampleClip(goalClip.clip, stateRef.current.t, frame);
      ballMesh.position.set(frame[1], Math.max(BALL_RADIUS, frame[2]), frame[3]);
      rigs.forEach((rig, idx) => {
        const o = HEADER_FLOATS + idx * ACTOR_FLOATS;
        rig.grp.position.set(frame[o], 0, frame[o + 1]);
        rig.grp.rotation.y = frame[o + 2];
        arrayToPose(frame, o + 4, pose);
        applyPose(rig.parts, pose, frame[o + 3]);
      });

      const angle = stateRef.current.cameraAngle;
      const rig = applyDistance(
        cameraRig(angle === 'auto' ? 'sideline' : angle, {
          ball: { x: frame[1], z: frame[3] },
          carrier: { x: frame[1], z: frame[3], vx: 0, vz: 0 },
          t: stateRef.current.t,
          halfW: HALF_PITCH_W,
          halfL: HALF_PITCH_L,
        }),
        0.82
      );
      camPos.set(rig.pos[0], rig.pos[1], rig.pos[2]);
      camLook.set(rig.look[0], rig.look[1], rig.look[2]);
      if (!camInit) {
        camInit = true;
        camera.position.copy(camPos);
        camSmooth.copy(camLook);
      } else {
        camera.position.lerp(camPos, 1 - Math.exp(-posRate(0.45) * dt));
        camSmooth.lerp(camLook, 1 - Math.exp(-lookRate(0.45) * dt));
      }
      camera.lookAt(camSmooth);
      try {
        renderer.render(scene, camera);
      } catch {
        disposed = true;
        cancelAnimationFrame(frameId);
        clearTimeout(frameId);
        disposeStudioRenderer(renderer, container);
        setWebglFailed(true);
        return;
      }

      if (isSw) {
        afterDraw(renderer, tick, (id) => {
          frameId = id;
        });
      } else {
        frameId = requestAnimationFrame(tick);
      }
    };

    tick();

    const onResize = () => {
      if (!container) return;
      const w = container.clientWidth || 640;
      const h = Math.max(180, container.clientHeight || 280);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', onResize);

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      window.removeEventListener('resize', onResize);
      renderer.domElement.removeEventListener('webglcontextlost', handleContextLost);
      pitchMap.dispose();
      pitchBump.dispose();
      pitchRough.dispose();
      pitchGeo.dispose();
      pitchMat.dispose();
      postGeo.dispose();
      barGeo.dispose();
      postMat.dispose();
      netMat.dispose();
      netGeo.dispose();
      ballMap.dispose();
      ballBump.dispose();
      ballGeo.dispose();
      ballMat.dispose();
      humanGeos.dispose();
      extraMaterials.forEach((m) => m.dispose());
      extraTextures.forEach((t) => t.dispose());
      disposeStudioRenderer(renderer, container);
    };
    } catch {
      disposeStudioRenderer(renderer, container);
      setWebglFailed(true);
      return;
    }
  }, [goalClip.id, webglFailed]);

  if (webglFailed) {
    return (
      <div className="relative w-full h-full">
        <WebGLFallbackBadge language={language === 'en' ? 'en' : 'tr'} className="top-2 right-2" />
        <Fallback2DGoalReplay
          goalClip={goalClip}
          playing={playing}
          speed={speed}
          replayNonce={replayNonce}
        />
      </div>
    );
  }

  return (
    <div
      ref={mountRef}
      data-testid="goal-replay-3d-canvas"
      className="w-full h-full min-h-[240px] rounded-lg overflow-hidden bg-[#080d11]"
    />
  );
};
