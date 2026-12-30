import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { soundEngine } from '../engine/audio';
import { createRng } from '../engine/rng';
import { shotModifiers } from '../engine/matchEngine';
import {
  buildKickoffCommentary,
  computeMatchEnergyDrainPerSimSec,
  computeTacticalTargetPosition,
  evaluateCarrierDecision,
  evaluateShotDistanceModifiers,
  getKickoffPosition,
  resolveKickoffFormation,
  type AiActorRef,
} from '../engine/matchAi3d';
import { createEmptyHeatGrid, createEmptyHeatMapData, recordHeatPoint, type HeatMapData, type PlayerMatchStats, type ShotRecord } from '../engine/matchAnalysis';
import { buildKeyMomentPrompt, resolveKeyMomentChoice } from '../engine/playerCareerEngine';
import { AutoDirector, DEFAULT_CAMERA_SETTINGS, applyDistance, cameraRig, lookRate, posRate, type CameraSettings } from './cameraDirector';
import { PERF_TIERS, PerfGovernor, qualityToTier } from './perfGovernor';
import { FOUL_TARGET_PER_MATCH, PENALTY_XG, aggressionOf, decideCard, isInPenaltyArea, nextFoulDelay } from './refereeModel';
import { ACTOR_FLOATS, HEADER_FLOATS, ReplayBuffer, sampleClip, type ReplayClip, type SavedGoalReplayClip } from './replayBuffer';
import {
  computeDribbleBallTarget,
  dampVelocity2D,
  shouldKeepDribbleLock,
  shouldOverrideDribbleForShot,
  stepDribbledBall,
} from '../engine/carrierMotion';
import {
  KICK_DUR, REST, angleDiff, approachPose, blendTargets, celebrateTarget, clonePose, dampAngle, diveTarget, gaitTarget,
  arrayToPose, poseToArray, groundOffset, headerTarget, idleTarget, kickTarget, limpTarget, styleFromSeed, tackleTarget, type GaitStyle, type Pose, type Target,
} from './humanoidPose';
import {
  calculateTacticalStrength,
  getClubDisplayName,
  getClubShortName,
  getPlayerDisplayName,
} from '../engine/hardcoreRules';
import {
  CameraAngle,
  Club,
  CompetitionId,
  GraphicsQuality,
  LicenseMode,
  ManagerProfile,
  MatchEventLog,
  Player,
  PlayerKeyMomentKind,
  PlayerKeyMomentPrompt,
  TacticsConfig,
} from '../engine/types';
import {
  buildArticulatedHumanoid,
  createSharedHumanoidGeometries,
  HumanoidGltfController,
  HumanoidGltfRigHandle,
  type ArticulatedHumanoidParts,
} from './humanoidBuilder';
import {
  BALL_RADIUS,
  HALF_PITCH_L,
  HALF_PITCH_W,
  PITCH_L,
  PITCH_W,
  TURF_MESH_L,
  TURF_MESH_W,
} from './pitchConstants';
import { buildColossalNightStadium } from './stadiumBuilder';
import { createRig } from '../rig';
import {
  buildGlbGoals,
  buildGlbPitchProps,
  buildModularGlbStadium,
  getGltfClipSet,
  loadMatchGlbBundle,
  safePlayRigAction,
  type BuiltGlbGoals,
  type BuiltGlbProps,
  type BuiltGlbStadium,
  type RigInstance,
} from './glbMatchAssets';
import {
  loadAndRetargetCc0Animations,
  loadCc0TurfTextures,
  mergeUniqueAnimationClips,
  pickPreferredClip,
  type Cc0TurfTextures,
} from './cc0AnimAssets';
import { createMatchFx, type MatchFxBundle } from './matchFx';
import {
  createManagerRig,
  generateDeterministicManagerLook,
  loadManagerGlb,
  type ManagerRigInstance,
} from './managerRig';
import {
  afterDraw,
  applyStudioEnvironment,
  createFootballTextures,
  createKitTexture,
  createPitchTextures,
  createPlayerFaceTexture,
  detectSoftwareWebGL,
  disposeStudioRenderer,
  isWebGLAvailable,
  tryCreateStudioRenderer,
} from './webglUtils';

export interface LiveMatchSnapshot {
  minute: number;
  homeGoals: number;
  awayGoals: number;
  homeXg: number;
  awayXg: number;
  homeShots: number;
  awayShots: number;
  homePossession: number;
  phase: 'FIRST_HALF' | 'HALF_TIME' | 'SECOND_HALF' | 'FULL_TIME';
  bannerText: string | null;
  events: MatchEventLog[];
  playerConditions: Record<string, number>;
  injuredIds: string[];
  yellowCardIds: string[];
  redCardIds?: string[];
  /** Oyuncu bazlı maç istatistikleri ve şut kaydı (maç analizi için). */
  playerStats?: PlayerMatchStats[];
  shots?: ShotRecord[];
  heatMaps?: HeatMapData;
  savedGoalReplays?: SavedGoalReplayClip[];
  /** -1 (deplasman) … +1 (ev sahibi). */
  momentum?: number;
  homePpda?: number;
  awayPpda?: number;
}

export interface Live2DTelemetry {
  ball: { x: number; y: number; z: number; vx?: number; vz?: number };
  actors: Array<{
    playerId: string;
    x: number;
    z: number;
    team: 'HOME' | 'AWAY';
    role: string;
    name: string;
    shirtNumber: number;
    hasBall: boolean;
    condition: number;
    yellowCard?: boolean;
    redCard?: boolean;
  }>;
  referee: { x: number; z: number };
  homeColor: string;
  awayColor: string;
  homeShort: string;
  awayShort: string;
  possessionTeam: 'HOME' | 'AWAY';
  homePossession: number;
  momentum: number;
  homeShots: number;
  awayShots: number;
  minute: number;
}

interface Match3DEngineCanvasProps {
  /** Maç tohumu: aynı tohum + aynı kadro = aynı karar dizisi. */
  matchSeed?: string;
  homeClub: Club;
  awayClub: Club;
  myClubId: string;
  homeTactics: TacticsConfig;
  awayTactics: TacticsConfig;
  licenseMode: LicenseMode;
  cameraAngle: CameraAngle;
  cameraSettings?: CameraSettings;
  speedMultiplier: 1 | 2 | 4;
  paused: boolean;
  hidden2D?: boolean;
  crowdDensity: 'HIGH' | 'MEDIUM';
  graphicsQuality?: GraphicsQuality;
  showPlayerNamesIn3D: boolean;
  preMatchBoost: number;
  halfTimeBoost: number;
  competitionId?: CompetitionId;
  managerProfile?: ManagerProfile;
  gltfModelUrl?: string;
  liveTelemetryRef?: React.MutableRefObject<Live2DTelemetry | null>;
  focusPlayerId?: string | null;
  focusPlayerStartOnBenchMinute?: number | null;
  playerCareerActive?: boolean;
  onFocusPlayerSubbedIn?: () => void;
  onKeyMomentPrompt?: (prompt: PlayerKeyMomentPrompt) => void;
  pendingKeyMomentResolutionRef?: React.MutableRefObject<{ prompt: PlayerKeyMomentPrompt; optionId: string } | null>;
  onHalfTimeReached: () => void;
  onUpdateSnapshot: (snap: LiveMatchSnapshot) => void;
  onFinishMatch: (finalSnap: LiveMatchSnapshot) => void;
  onWebGLUnavailable?: () => void;
}

// Pre-allocated scratch math objects (Zero GC inside render loop)
const _v1 = new THREE.Vector3();
const _camTargetPos = new THREE.Vector3();
const _camLookTarget = new THREE.Vector3();
const _camLookSmooth = new THREE.Vector3();
const _dummy = new THREE.Object3D();
const _spinAxis = new THREE.Vector3();
const _spinQuat = new THREE.Quaternion();

interface SimActor {
  slotIndex: number;
  playerId: string;
  name: string;
  team: 'HOME' | 'AWAY';
  role: string;
  ovr: number;
  stamina: number;
  squadNumber: number;
  baseX: number;
  baseZ: number;
  x: number;
  z: number;
  vx: number;
  vz: number;
  stridePhase: number;
  kickTimer: number;
  dribbleTouchTimer: number;
  diveTimer: number;
  diveDir: number;
  tackleTimer: number;
  headerTimer: number;
  celebrateTimer: number;
  celebrateStyle: 'KNEE_SLIDE' | 'ARM_JUMP';
  condition: number;
  injured: boolean;
  yellowCard: boolean;
  /** Kırmızı kart gördü: sahada değil. */
  sentOff?: boolean;
  group: THREE.Group;
  bodyGroup: THREE.Group;
  armLPivot: THREE.Group;
  armRPivot: THREE.Group;
  thighLPivot: THREE.Group;
  thighRPivot: THREE.Group;
  calfLPivot: THREE.Group;
  calfRPivot: THREE.Group;
  spinePivot?: THREE.Group;
  foreLPivot?: THREE.Group;
  foreRPivot?: THREE.Group;
  headPivot?: THREE.Group;
  /** Sönümlenmiş anlık poz (eklem açıları) ve zemin yüksekliği. */
  pose: Pose;
  groundY: number;
  animT: number;
  style: GaitStyle;
  carrierRing: THREE.Mesh;
  headMat: THREE.MeshStandardMaterial;
  skinMat: THREE.MeshStandardMaterial;
  hairMat: THREE.MeshStandardMaterial;
  bootMat: THREE.MeshStandardMaterial;
  torsoMat: THREE.MeshStandardMaterial;
  hairMesh: THREE.Mesh;
  nameSprite: THREE.Sprite;
  kitHex: string;
  shortsHex: string;
  gltfRig?: HumanoidGltfRigHandle;
  rig?: RigInstance;
  rigClips?: Set<string>;
  lastYaw?: number;
  rigBank?: number;
  wasKickActive?: boolean;
  wasTackleActive?: boolean;
  wasHeaderActive?: boolean;
  wasDiveActive?: boolean;
  wasCelebrateActive?: boolean;
  wasGkActionActive?: boolean;
  turfCooldown?: number;
  lastKickKind?: 'PASS' | 'SHOOT';
  gkActionTimer?: number;
  gkActionName?: string;
}

type PosableRig = Pick<
  ArticulatedHumanoidParts,
  'bodyGroup' | 'armLPivot' | 'armRPivot' | 'thighLPivot' | 'thighRPivot' | 'calfLPivot' | 'calfRPivot' | 'spinePivot' | 'foreLPivot' | 'foreRPivot' | 'headPivot'
>;

/** Anatomik pozu rig eklemlerine yazar (işaret kuralları için bkz. humanoidPose.ts). */
function applyPoseToRig(r: PosableRig, p: Pose, groundY: number): void {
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

function createNameplateTexture(text: string): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 52;
  const ctx = canvas.getContext('2d')!;
  ctx.clearRect(0, 0, 256, 52);
  ctx.fillStyle = 'rgba(8, 13, 17, 0.88)';
  ctx.beginPath();
  ctx.roundRect(12, 6, 232, 38, 10);
  ctx.fill();
  ctx.strokeStyle = '#00e5ff';
  ctx.lineWidth = 2.5;
  ctx.stroke();
  ctx.fillStyle = '#ffffff';
  ctx.font = '700 20px sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text.slice(0, 18), 128, 25);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export const Match3DEngineCanvas = React.memo<Match3DEngineCanvasProps>(({
  matchSeed,
  homeClub,
  awayClub,
  myClubId,
  homeTactics,
  awayTactics,
  licenseMode,
  cameraAngle,
  cameraSettings,
  speedMultiplier,
  paused,
  hidden2D = false,
  crowdDensity,
  graphicsQuality = 'MEDIUM',
  showPlayerNamesIn3D,
  preMatchBoost,
  halfTimeBoost,
  competitionId,
  managerProfile,
  gltfModelUrl,
  liveTelemetryRef,
  focusPlayerId,
  focusPlayerStartOnBenchMinute,
  playerCareerActive,
  onFocusPlayerSubbedIn,
  onKeyMomentPrompt,
  pendingKeyMomentResolutionRef,
  onHalfTimeReached,
  onUpdateSnapshot,
  onFinishMatch,
  onWebGLUnavailable,
}) => {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const propsRef = useRef({
    matchSeed,
    homeClub,
    awayClub,
    myClubId,
    homeTactics,
    awayTactics,
    licenseMode,
    cameraAngle,
    cameraSettings,
    speedMultiplier,
    paused,
    hidden2D,
    graphicsQuality,
    showPlayerNamesIn3D,
    preMatchBoost,
    halfTimeBoost,
    managerProfile,
    liveTelemetryRef,
    focusPlayerId,
    focusPlayerStartOnBenchMinute,
    playerCareerActive,
    onFocusPlayerSubbedIn,
    onKeyMomentPrompt,
    pendingKeyMomentResolutionRef,
    onHalfTimeReached,
    onUpdateSnapshot,
    onFinishMatch,
    onWebGLUnavailable,
  });
  propsRef.current = {
    matchSeed,
    homeClub,
    awayClub,
    myClubId,
    homeTactics,
    awayTactics,
    licenseMode,
    cameraAngle,
    cameraSettings,
    speedMultiplier,
    paused,
    hidden2D,
    graphicsQuality,
    showPlayerNamesIn3D,
    preMatchBoost,
    halfTimeBoost,
    managerProfile,
    liveTelemetryRef,
    focusPlayerId,
    focusPlayerStartOnBenchMinute,
    playerCareerActive,
    onFocusPlayerSubbedIn,
    onKeyMomentPrompt,
    pendingKeyMomentResolutionRef,
    onHalfTimeReached,
    onUpdateSnapshot,
    onFinishMatch,
    onWebGLUnavailable,
  };

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    // Oyun kararları (şut/gol/pas/sakatlık) için tohumlu RNG; kamera sarsıntısı gibi görsel efektler ayrı akış.
    const seedBase = `${matchSeed ?? 'nomatch'}|${homeClub.id}|${awayClub.id}`;
    const rand = createRng(seedBase);
    const vfx = createRng(`${seedBase}|vfx`);

    soundEngine.startCrowdAmbience();

    const webglOk = isWebGLAvailable();
    const isSoftwareGl = webglOk ? detectSoftwareWebGL() : true;
    let renderer: THREE.WebGLRenderer | null = webglOk
      ? tryCreateStudioRenderer(container, isSoftwareGl, graphicsQuality === 'LOW')
      : null;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#040a14');
    scene.fog = new THREE.FogExp2('#071220', 0.0034);
    let envTex: THREE.Texture | null = null;
    if (renderer) {
      try {
        container.appendChild(renderer.domElement);
        envTex = applyStudioEnvironment(renderer, scene);
      } catch {
        envTex?.dispose();
        envTex = null;
        disposeStudioRenderer(renderer, container);
        renderer = null;
      }
    }
    if (!renderer) {
      propsRef.current.onWebGLUnavailable?.();
    }

    // True TV Broadcast Telephoto Lens (FOV 36°) showing full 68x105m pitch + towering stands + roof & floodlights
    const camera = new THREE.PerspectiveCamera(
      36,
      (container.clientWidth || 1280) / (container.clientHeight || 720),
      0.4,
      360
    );
    camera.position.set(62, 21.8, 0);
    camera.lookAt(-3, 5.0, 0);

    // Night Stadium Floodlight Lighting Rig (Dramatic Roof & Player Shadows + Corner Mast Floodlights)
    const hemi = new THREE.HemisphereLight('#4f9cf9', '#05150b', 0.36);
    scene.add(hemi);

    const quality: GraphicsQuality = graphicsQuality;
    const maxPixelRatio = quality === 'LOW' ? 1 : quality === 'MEDIUM' ? 1.25 : 2;
    renderer?.setPixelRatio(Math.min(window.devicePixelRatio || 1, maxPixelRatio));

    const primaryFlood = new THREE.DirectionalLight('#fff8eb', 2.35);
    primaryFlood.position.set(34, 82, 24);
    primaryFlood.castShadow = quality !== 'LOW';
    const shadowRes = quality === 'LOW' ? 512 : isSoftwareGl || quality === 'MEDIUM' ? 1024 : 2048;
    primaryFlood.shadow.mapSize.set(shadowRes, shadowRes);
    primaryFlood.shadow.camera.left = -78;
    primaryFlood.shadow.camera.right = 78;
    primaryFlood.shadow.camera.top = 84;
    primaryFlood.shadow.camera.bottom = -84;
    primaryFlood.shadow.camera.near = 10;
    primaryFlood.shadow.camera.far = 205;
    primaryFlood.shadow.bias = -0.0005;
    primaryFlood.shadow.normalBias = 0.025;
    scene.add(primaryFlood);

    const oppFlood = new THREE.DirectionalLight('#93c5fd', 0.98);
    oppFlood.position.set(-44, 66, -34);
    scene.add(oppFlood);

    const spotLights: THREE.SpotLight[] = [];
    // 4 Corner Tower Floodlight SpotLights (skipped on LOW mobile preset for 60 FPS)
    if (quality !== 'LOW') {
      const spotCoords: Array<[number, number, number, number]> = [
        [-62, -82, -14, -20],
        [62, -82, 14, -20],
        [-62, 82, -14, 20],
        [62, 82, 14, 20],
      ];
      spotCoords.forEach(([sx, sz, tx, tz]) => {
        const spot = new THREE.SpotLight('#fffbeb', 320, 225, 0.58, 0.78, 1.22);
        spot.position.set(sx, 55, sz);
        spot.target.position.set(tx, 0, tz);
        scene.add(spot, spot.target);
        spotLights.push(spot);
      });
    }

    // Kendini ayarlayan performans: kare süresi 60 FPS'i tutmuyorsa kalite kademeli düşer, rahatsa geri çıkar.
    const gov = new PerfGovernor({ bestTier: isSoftwareGl ? PERF_TIERS.length - 1 : qualityToTier(quality) });
    let lastRequestedQuality: GraphicsQuality = quality;
    let shadowEvery = 1;
    let crowdStride = 1;
    let frameNo = 0;
    let homeGlbManager: ManagerRigInstance | null = null;
    let awayGlbManager: ManagerRigInstance | null = null;
    const applyTier = (tier: number) => {
      if (!renderer) return;
      const activeQuality = propsRef.current.graphicsQuality ?? 'MEDIUM';
      const T = PERF_TIERS[tier];
      const effMaxPr = activeQuality === 'LOW' ? 1 : activeQuality === 'MEDIUM' ? 1.25 : 2;
      const effBasePr = Math.min(window.devicePixelRatio || 1, effMaxPr);
      renderer.setPixelRatio(effBasePr * (activeQuality === 'LOW' ? 0.85 : T.pixelScale));
      const shadowsOn = activeQuality !== 'LOW' && T.shadows;
      renderer.shadowMap.enabled = shadowsOn;
      primaryFlood.castShadow = shadowsOn;
      renderer.shadowMap.autoUpdate = shadowsOn && T.shadowEvery === 1;
      shadowEvery = T.shadowEvery;
      crowdStride = activeQuality === 'LOW' ? Math.max(3, T.crowdStride) : T.crowdStride;
      spotLights.forEach((sp, i) => {
        sp.visible = activeQuality !== 'LOW' && i < T.spots;
      });
      homeGlbManager?.setShadows(shadowsOn);
      awayGlbManager?.setShadows(shadowsOn);
    };
    applyTier(gov.tier);

    // FPS göstergesi (Kamera Ayarı > FPS): DOM'a doğrudan yazılır, React'i yeniden çizdirmez.
    let fpsEl: HTMLDivElement | null = null;
    let fpsFrames = 0;
    let fpsAcc = 0;
    const updateFps = (rawDtSec: number) => {
      fpsFrames++;
      fpsAcc += rawDtSec;
      if (fpsAcc < 0.5) return;
      const on = Boolean(renderer) && propsRef.current.cameraSettings?.showFps === true;
      if (on && renderer) {
        if (!fpsEl) {
          fpsEl = document.createElement('div');
          fpsEl.setAttribute('aria-hidden', 'true');
          Object.assign(fpsEl.style, {
            position: 'absolute', top: '8px', left: '8px', zIndex: '5', padding: '3px 8px', borderRadius: '6px',
            background: 'rgba(8,13,17,0.72)', color: '#b7ff4a', font: '600 11px ui-monospace, monospace', pointerEvents: 'none',
          });
          container.appendChild(fpsEl);
        }
        fpsEl.style.display = 'block';
        const fps = fpsFrames / fpsAcc;
        fpsEl.style.color = fps >= 55 ? '#b7ff4a' : fps >= 40 ? '#ffd24a' : '#ff6b5e';
        fpsEl.textContent = `${Math.round(fps)} FPS · ${((1000 * fpsAcc) / fpsFrames).toFixed(1)} ms · K${gov.tier} · x${renderer.getPixelRatio().toFixed(2)}`;
      } else if (fpsEl) {
        fpsEl.style.display = 'none';
      }
      fpsFrames = 0;
      fpsAcc = 0;
    };

    // 1. High-Res PBR Mowed Grass Turf Pitch (FIFA 68x105m inside 74x113m turf)
    const maxAniso = renderer ? renderer.capabilities.getMaxAnisotropy() : 1;
    const { map: pitchMap, bumpMap: pitchBump, roughnessMap: pitchRough } = createPitchTextures(maxAniso);
    const pitchGeo = new THREE.PlaneGeometry(TURF_MESH_W, TURF_MESH_L);
    pitchGeo.rotateX(-Math.PI / 2);
    const pitchMat = new THREE.MeshStandardMaterial({
      color: '#ffffff',
      map: pitchMap,
      bumpMap: pitchBump,
      bumpScale: 0.06,
      roughnessMap: pitchRough,
      roughness: 0.88,
      metalness: 0.01,
    });
    const pitchMesh = new THREE.Mesh(pitchGeo, pitchMat);
    pitchMesh.receiveShadow = true;
    scene.add(pitchMesh);

    const resolvedAwayKitHex = (() => {
      const cDist = (aHex: string, bHex: string) => {
        const ca = new THREE.Color(aHex);
        const cb = new THREE.Color(bHex);
        return Math.hypot(ca.r - cb.r, ca.g - cb.g, ca.b - cb.b);
      };
      if (cDist(homeClub.primaryColor, awayClub.primaryColor) >= 0.42) {
        return awayClub.primaryColor;
      }
      if (cDist(homeClub.primaryColor, awayClub.secondaryColor) >= 0.42) {
        return awayClub.secondaryColor;
      }
      if (cDist(homeClub.primaryColor, awayClub.accentColor) >= 0.42) {
        return awayClub.accentColor;
      }
      return '#dc2626';
    })();
    const resolvedAwaySecHex =
      resolvedAwayKitHex === awayClub.secondaryColor ? awayClub.primaryColor : awayClub.secondaryColor;

    const homeDispName = getClubDisplayName(homeClub, licenseMode);
    const awayDispName = getClubDisplayName(awayClub, licenseMode);
    const homeDispShort = getClubShortName(homeClub, licenseMode);
    const awayDispShort = getClubShortName(awayClub, licenseMode);

    // 2. Colossal Two-Tier Night Stadium, Regulation Goals, Floodlight Towers & InstancedMesh Crowd
    const stadium = renderer
      ? buildColossalNightStadium(scene, {
          homeName: homeDispName,
          awayName: awayDispName,
          homeShort: homeDispShort,
          awayShort: awayDispShort,
          homePrimary: homeClub.primaryColor,
          homeSecondary: homeClub.secondaryColor,
          awayPrimary: resolvedAwayKitHex,
          awaySecondary: resolvedAwaySecHex,
          crowdDensity,
          maxAnisotropy: maxAniso,
          competitionId,
        })
      : null;

    // 2.1 Next-level zero-GC broadcast VFX (sky dome, floodlight cones, ball trail, turf/goal particles, target ring)
    const fx: MatchFxBundle | null = renderer
      ? createMatchFx(scene, {
          highQuality: graphicsQuality === 'HIGH' && !isSoftwareGl,
          lowQuality: graphicsQuality === 'LOW' || isSoftwareGl,
          rand: vfx,
        })
      : null;

    // 3. Shared Zero-Box Anatomical Humanoid Geometries & GLTFLoader Controller
    const humanGeos = createSharedHumanoidGeometries();
    const gltfController = new HumanoidGltfController();
    const extraMaterials: THREE.Material[] = [];
    const extraTextures: THREE.Texture[] = [];

    const ringMat = new THREE.MeshBasicMaterial({ color: '#b7ff4a', side: THREE.DoubleSide });
    const gkGloveMat = new THREE.MeshStandardMaterial({ color: '#b7ff4a', roughness: 0.45 });
    const ballShadowGeo = new THREE.CircleGeometry(0.32, 16);
    ballShadowGeo.rotateX(-Math.PI / 2);
    const ballShadowMat = new THREE.MeshBasicMaterial({
      color: '#02060a',
      transparent: true,
      opacity: 0.56,
      depthWrite: false,
    });
    extraMaterials.push(ringMat, gkGloveMat, ballShadowMat);

    // Touchline Technical Area: Non-Box Anatomical Manager + 3 Warming-Up Bench Substitutes
    const managerHuman = buildArticulatedHumanoid(humanGeos, {
      kitPrimaryHex: '#0f172a',
      kitSecondaryHex: '#1e293b',
      kitAccentHex: '#00e5ff',
      shortsHex: '#0f172a',
      sockHex: '#0f172a',
      squadNumber: 0,
      clubShort: homeDispShort,
      skinToneHex: '#e5b895',
      hairColorHex: '#2c221e',
      bootColorHex: '#111827',
      hairStyle: 'SHORT',
      facialHair: 'STUBBLE',
      isGK: false,
      seed: 99,
      extraMaterials,
      extraTextures,
    });
    const managerGroup = new THREE.Group();
    managerGroup.add(managerHuman.bodyGroup);
    managerGroup.position.set(HALF_PITCH_W + 2.4, 0, -9.5);
    managerGroup.rotation.y = -Math.PI / 2;
    scene.add(managerGroup);

    const awayManagerGroup = new THREE.Group();
    awayManagerGroup.position.set(HALF_PITCH_W + 2.4, 0, 9.5);
    awayManagerGroup.rotation.y = -Math.PI / 2;
    awayManagerGroup.visible = false;
    scene.add(awayManagerGroup);

    const warmupSubs: Array<{
      group: THREE.Group;
      parts: ReturnType<typeof buildArticulatedHumanoid>;
      phase: number;
      baseZ: number;
    }> = [];
    for (let sIdx = 0; sIdx < 3; sIdx++) {
      const subParts = buildArticulatedHumanoid(humanGeos, {
        kitPrimaryHex: '#b7ff4a',
        kitSecondaryHex: '#0f172a',
        kitAccentHex: '#ffffff',
        shortsHex: '#0f172a',
        sockHex: '#0f172a',
        squadNumber: 12 + sIdx,
        clubShort: homeDispShort,
        skinToneHex: sIdx === 1 ? '#b97b4c' : '#e2b28e',
        hairColorHex: sIdx === 2 ? '#8c6239' : '#1b1412',
        bootColorHex: '#00e5ff',
        hairStyle: sIdx === 1 ? 'CURLY' : 'SHORT',
        facialHair: sIdx === 0 ? 'STUBBLE' : 'NONE',
        isGK: false,
        seed: 40 + sIdx,
        extraMaterials,
        extraTextures,
      });
      const subG = new THREE.Group();
      subG.add(subParts.bodyGroup);
      const bz = -20 - sIdx * 2.4;
      subG.position.set(HALF_PITCH_W + 2.5, 0, bz);
      subG.rotation.y = -Math.PI / 2;
      scene.add(subG);
      warmupSubs.push({ group: subG, parts: subParts, phase: sIdx * 1.9, baseZ: bz });
    }

    // 4. 3D Match Ball + Contact Shadow
    const { map: ballMap, bumpMap: ballBump } = createFootballTextures(maxAniso);
    const ballGeo = new THREE.SphereGeometry(BALL_RADIUS, 24, 18);
    const ballMat = new THREE.MeshStandardMaterial({
      color: '#ffffff',
      map: ballMap,
      bumpMap: ballBump,
      bumpScale: 0.015,
      roughness: 0.34,
    });
    const ballMesh = new THREE.Mesh(ballGeo, ballMat);
    ballMesh.castShadow = true;
    ballMesh.position.set(0, BALL_RADIUS, 0);
    scene.add(ballMesh);

    const ballShadow = new THREE.Mesh(ballShadowGeo, ballShadowMat);
    ballShadow.position.y = 0.025;
    scene.add(ballShadow);

    // 5. Spawn 22 Articulated Humanoid Footballers (Textured Faces, Kit Numbers, Non-Box Limbs)
    const actors: SimActor[] = [];

    // ── Maç analizi için oyuncu istatistikleri ve şut kaydı ──
    const matchStats = new Map<string, PlayerMatchStats>();
    const statStart = new Map<string, number>();
    const shotLog: ShotRecord[] = [];
    let liveMinute = 0;
    let lastPass: { team: 'HOME' | 'AWAY'; from: string; to: string; t: number } | null = null;
    const openStat = (a: SimActor, minute: number) => {
      matchStats.set(a.playerId, {
        id: a.playerId, name: a.name, team: a.team, role: a.role, minutes: 0, goals: 0, assists: 0,
        shots: 0, onTarget: 0, xg: 0, passes: 0, passesOk: 0, defActions: 0, saves: 0,
      });
      statStart.set(a.playerId, minute);
    };
    const closeStat = (playerId: string, minute: number) => {
      const st = matchStats.get(playerId);
      if (st) st.minutes += Math.max(0, minute - (statStart.get(playerId) ?? 0));
      statStart.delete(playerId);
    };
    const statOf = (a: SimActor) => matchStats.get(a.playerId);
    const collectStats = (minuteNow: number): PlayerMatchStats[] =>
      [...matchStats.values()].map((st) => ({
        ...st,
        xg: Math.round(st.xg * 100) / 100,
        minutes: st.minutes + (statStart.has(st.id) ? Math.max(0, minuteNow - (statStart.get(st.id) ?? 0)) : 0),
      }));

    const getSlotPitchBase = (slotX: number, slotZ: number, role: string, team: 'HOME' | 'AWAY') => {
      const sign = team === 'HOME' ? 1 : -1;
      if (role === 'GK') {
        return {
          bx: 0,
          bz: team === 'HOME' ? -(HALF_PITCH_L - 2.2) : HALF_PITCH_L - 2.2,
        };
      }
      return {
        bx: slotX * (PITCH_W * 0.44) * sign,
        bz: slotZ * (PITCH_L * 0.45) * sign,
      };
    };

    const applyActorAppearance = (actor: SimActor, player: Player) => {
      const app = player.appearance;
      const newFaceTex = createPlayerFaceTexture(
        app.skinTone,
        app.hairColor,
        app.facialHair,
        actor.slotIndex + Math.round(player.ovr),
      );
      extraTextures.push(newFaceTex);
      actor.headMat.map = newFaceTex;
      actor.headMat.needsUpdate = true;
      actor.skinMat.color.set(app.skinTone);
      actor.hairMat.color.set(app.hairColor);
      actor.bootMat.color.set(app.bootColor);

      const isHome = actor.team === 'HOME';
      const kitPri = actor.role === 'GK' ? (isHome ? '#f59e0b' : '#22c55e') : isHome ? homeClub.primaryColor : resolvedAwayKitHex;
      const kitSec = actor.role === 'GK' ? '#0f172a' : isHome ? homeClub.secondaryColor : resolvedAwaySecHex;
      const kitAcc = actor.role === 'GK' ? '#ffffff' : isHome ? homeClub.accentColor : awayClub.accentColor;
      const newKitTex = createKitTexture(
        kitPri,
        kitSec,
        kitAcc,
        actor.squadNumber,
        isHome ? homeDispShort : awayDispShort,
        actor.slotIndex,
      );
      extraTextures.push(newKitTex);
      actor.torsoMat.map = newKitTex;
      actor.torsoMat.needsUpdate = true;

      actor.hairMesh.visible = app.hairStyle !== 'BALD';
      actor.hairMesh.geometry =
        app.hairStyle === 'AFRO'
          ? humanGeos.hairAfroGeo
          : app.hairStyle === 'CURLY'
          ? humanGeos.hairCurlyGeo
          : app.hairStyle === 'MOHAWK'
          ? humanGeos.hairMohawkGeo
          : humanGeos.hairShortGeo;
      actor.hairMesh.position.y = app.hairStyle === 'AFRO' ? 0.02 : 0.006;

      const buildScaleX = app.build === 'STOCKY' ? 1.13 : app.build === 'SLIM' ? 0.92 : 1.0;
      actor.bodyGroup.scale.set(buildScaleX, 1.0, buildScaleX);

      const newTex = createNameplateTexture(getPlayerDisplayName(player, propsRef.current.licenseMode));
      extraTextures.push(newTex);
      (actor.nameSprite.material as THREE.SpriteMaterial).map = newTex;
      (actor.nameSprite.material as THREE.SpriteMaterial).needsUpdate = true;

      if (actor.rig) {
        const shortsHex = actor.role === 'GK' ? '#0f172a' : isHome ? homeClub.secondaryColor : resolvedAwaySecHex;
        const sockHex = actor.role === 'GK' ? (isHome ? '#f59e0b' : '#0f172a') : isHome ? homeClub.primaryColor : '#0f172a';
        actor.rig.setColors({
          kit_jersey: kitPri,
          kit_shorts: shortsHex,
          kit_socks: sockHex,
          skin: app.skinTone,
          hair: app.hairColor,
          boots: app.bootColor,
          ...(actor.role === 'GK' ? { gloves: isHome ? '#b7ff4a' : '#f8fafc' } : {}),
        });
      }
    };

    const spawnTeam = (club: Club, tactics: TacticsConfig, team: 'HOME' | 'AWAY') => {
      tactics.slots.forEach((slot, idx) => {
        const player = club.players.find((p) => p.id === slot.playerId) ?? club.players[idx];
        const isGK = slot.role === 'GK';
        const isHome = team === 'HOME';
        const squadNum = isGK ? 1 : idx + 1;
        const kitPri = isGK ? (isHome ? '#f59e0b' : '#22c55e') : isHome ? homeClub.primaryColor : resolvedAwayKitHex;
        const kitSec = isGK ? '#0f172a' : isHome ? homeClub.secondaryColor : resolvedAwaySecHex;
        const kitAcc = isGK ? '#ffffff' : isHome ? homeClub.accentColor : awayClub.accentColor;
        const shortsHex = isGK ? '#0f172a' : isHome ? homeClub.secondaryColor : resolvedAwaySecHex;
        const sockHex = isHome ? homeClub.primaryColor : '#0f172a';

        const grp = new THREE.Group();

        const shadow = new THREE.Mesh(humanGeos.shadowGeo, ballShadowMat);
        shadow.position.y = 0.025;
        grp.add(shadow);

        const cRing = new THREE.Mesh(humanGeos.ringGeo, ringMat);
        cRing.position.y = 0.035;
        cRing.visible = false;
        grp.add(cRing);

        const parts = buildArticulatedHumanoid(humanGeos, {
          kitPrimaryHex: kitPri,
          kitSecondaryHex: kitSec,
          kitAccentHex: kitAcc,
          shortsHex,
          sockHex,
          squadNumber: squadNum,
          clubShort: getClubShortName(club, licenseMode),
          skinToneHex: player.appearance.skinTone,
          hairColorHex: player.appearance.hairColor,
          bootColorHex: player.appearance.bootColor,
          hairStyle: player.appearance.hairStyle,
          facialHair: player.appearance.facialHair,
          isGK,
          seed: idx + (isHome ? 0 : 17),
          gloveMat: gkGloveMat,
          extraMaterials,
          extraTextures,
        });

        const buildScaleX =
          player.appearance.build === 'STOCKY'
            ? 1.13
            : player.appearance.build === 'SLIM'
            ? 0.92
            : 1.0;
        parts.bodyGroup.scale.set(buildScaleX, 1.0, buildScaleX);
        grp.add(parts.bodyGroup);

        // Floating Carrier Nameplate Sprite
        const nameTex = createNameplateTexture(getPlayerDisplayName(player, propsRef.current.licenseMode));
        extraTextures.push(nameTex);
        const spriteMat = new THREE.SpriteMaterial({
          map: nameTex,
          transparent: true,
          depthTest: false,
        });
        extraMaterials.push(spriteMat);
        const nameSprite = new THREE.Sprite(spriteMat);
        nameSprite.position.set(0, 2.45, 0);
        nameSprite.scale.set(3.5, 0.7, 1);
        nameSprite.visible = false;
        grp.add(nameSprite);

        const { bx, bz } = getSlotPitchBase(slot.x, slot.z, slot.role, team);
        const isKickoffTaker = team === 'HOME' && idx === 9;
        const ko = getKickoffPosition({
          baseX: bx,
          baseZ: bz,
          role: slot.role,
          team,
          isKickoffTaker,
          halfPitchL: HALF_PITCH_L,
          halfPitchW: HALF_PITCH_W,
        });
        grp.position.set(ko.x, 0, ko.z);
        scene.add(grp);

        const actor: SimActor = {
          slotIndex: idx,
          playerId: player.id,
          name: getPlayerDisplayName(player, propsRef.current.licenseMode),
          team,
          role: slot.role,
          ovr: player.ovr,
          stamina: player.attributes?.stamina ?? 72,
          squadNumber: squadNum,
          baseX: bx,
          baseZ: bz,
          x: ko.x,
          z: ko.z,
          vx: 0,
          vz: 0,
          stridePhase: idx * 0.7,
          kickTimer: 0,
          dribbleTouchTimer: 0,
          diveTimer: 0,
          diveDir: 1,
          tackleTimer: 0,
          headerTimer: 0,
          celebrateTimer: 0,
          celebrateStyle: 'ARM_JUMP',
          condition: player.condition,
          injured: false,
          yellowCard: false,
          group: grp,
          bodyGroup: parts.bodyGroup,
          armLPivot: parts.armLPivot,
          armRPivot: parts.armRPivot,
          thighLPivot: parts.thighLPivot,
          thighRPivot: parts.thighRPivot,
          calfLPivot: parts.calfLPivot,
          calfRPivot: parts.calfRPivot,
          spinePivot: parts.spinePivot,
          foreLPivot: parts.foreLPivot,
          foreRPivot: parts.foreRPivot,
          headPivot: parts.headPivot,
          pose: clonePose(REST),
          groundY: 0,
          animT: idx * 1.37,
          style: styleFromSeed(rand(), rand(), rand()),
          carrierRing: cRing,
          headMat: parts.headMat,
          skinMat: parts.skinMat,
          hairMat: parts.hairMat,
          bootMat: parts.bootMat,
          torsoMat: parts.torsoMat,
          hairMesh: parts.hairMesh,
          nameSprite,
          kitHex: kitPri,
          shortsHex,
        };
        actors.push(actor);
      });
    };

    spawnTeam(homeClub, homeTactics, 'HOME');
    spawnTeam(awayClub, awayTactics, 'AWAY');

    // 6. Match Referee Actor (Unified Zero-Box Anatomical Official)
    const refParts = buildArticulatedHumanoid(humanGeos, {
      kitPrimaryHex: '#eab308',
      kitSecondaryHex: '#0f172a',
      kitAccentHex: '#ffffff',
      shortsHex: '#0f172a',
      sockHex: '#0f172a',
      squadNumber: 99,
      clubShort: 'REF',
      skinToneHex: '#e2b28e',
      hairColorHex: '#1c1614',
      bootColorHex: '#090d14',
      hairStyle: 'SHORT',
      facialHair: 'STUBBLE',
      isGK: false,
      seed: 77,
      extraMaterials,
      extraTextures,
    });
    const refGroup = new THREE.Group();
    const refShadow = new THREE.Mesh(humanGeos.shadowGeo, ballShadowMat);
    refShadow.position.y = 0.025;
    refGroup.add(refShadow, refParts.bodyGroup);
    refGroup.position.set(-12.5, 0, -3.8);
    scene.add(refGroup);
    const refState: {
      x: number;
      z: number;
      stride: number;
      animT: number;
      groundY: number;
      pose: Pose;
      parts: ReturnType<typeof buildArticulatedHumanoid>;
      rig?: RigInstance;
      rigClips?: Set<string>;
    } = { x: -12.5, z: -3.8, stride: 0, animT: 0, groundY: 0, pose: clonePose(REST), parts: refParts };

    // 7. Load 5 Modular GLB Assets (player_rig, goalkeeper_rig, stadium_modular, goal_net, pitch_props)
    //    plus CC0 Quaternius animation library (21 clips) & ambientCG Grass005 PBR turf maps.
    let disposed = false;
    let glbStadium: BuiltGlbStadium | null = null;
    let glbGoals: BuiltGlbGoals | null = null;
    let glbProps: BuiltGlbProps | null = null;
    let cc0Turf: Cc0TurfTextures | null = null;
    let managerRig: RigInstance | null = null;
    let managerRigClips: Set<string> | null = null;
    const subRigs: Array<{ rig: RigInstance; clips: Set<string> }> = [];

    // 7.0 Upgrade pitch PBR micro-detail with CC0 ambientCG Grass005 normal & roughness maps
    if (renderer && !isSoftwareGl) {
      loadCc0TurfTextures(maxAniso)
        .then((turf) => {
          if (disposed) {
            turf.dispose();
            return;
          }
          cc0Turf = turf;
          if (turf.normalMap) {
            pitchMat.normalMap = turf.normalMap;
            pitchMat.normalScale.set(0.32, 0.32);
          }
          if (turf.roughnessMap) {
            pitchMat.roughnessMap = turf.roughnessMap;
          }
          pitchMat.needsUpdate = true;
        })
        .catch(() => {
          // Keep procedural turf textures on load failure
        });
    }

    // 7.1 Load modular 3D touchline managers (manager_rig_opt.glb) for home & away technical areas
    if (renderer) {
      loadManagerGlb()
        .then((gltf) => {
          if (disposed || !gltf) return;
          const activeQuality = propsRef.current.graphicsQuality ?? 'MEDIUM';
          const shadowsOn = !isSoftwareGl && activeQuality !== 'LOW' && PERF_TIERS[gov.tier].shadows;
          const userProfile = propsRef.current.managerProfile;
          const seedBase = propsRef.current.matchSeed ?? `${homeClub.id}_vs_${awayClub.id}`;
          const isUserHome = propsRef.current.myClubId === homeClub.id;
          const isUserAway = propsRef.current.myClubId === awayClub.id;

          const homeLook =
            isUserHome && userProfile
              ? { appearance: userProfile.appearance, age: userProfile.age }
              : generateDeterministicManagerLook(
                  `${seedBase}:home:${homeClub.id}`,
                  isUserAway && userProfile ? userProfile.appearance : undefined,
                );
          const awayLook =
            isUserAway && userProfile
              ? { appearance: userProfile.appearance, age: userProfile.age }
              : generateDeterministicManagerLook(
                  `${seedBase}:away:${awayClub.id}`,
                  homeLook.appearance,
                );

          try {
            const hInst = createManagerRig(gltf, { castShadow: shadowsOn, receiveShadow: shadowsOn });
            hInst.applyAppearance(homeLook.appearance, homeLook.age, {
              tie: homeClub.primaryColor,
              pocketSquare: homeClub.secondaryColor,
              tracksuitSecondary: homeClub.primaryColor,
            });
            const aInst = createManagerRig(gltf, { castShadow: shadowsOn, receiveShadow: shadowsOn });
            aInst.applyAppearance(awayLook.appearance, awayLook.age, {
              tie: awayClub.primaryColor,
              pocketSquare: awayClub.secondaryColor,
              tracksuitSecondary: awayClub.primaryColor,
            });

            homeGlbManager = hInst;
            awayGlbManager = aInst;

            managerHuman.bodyGroup.visible = false;
            if (managerRig) managerRig.root.visible = false;
            managerGroup.add(hInst.root);
            awayManagerGroup.add(aInst.root);
            awayManagerGroup.visible = true;
          } catch {
            // Silent fallback keeps existing procedural / player_rig manager visible
          }
        })
        .catch(() => {});
    }
    const compAccentHex =
      competitionId === 'UCL'
        ? '#60a5fa'
        : competitionId === 'UEL'
          ? '#f97316'
          : competitionId === 'UECL'
            ? '#10b981'
            : competitionId === 'UNL'
              ? '#22d3ee'
              : competitionId === 'WORLD_CUP'
                ? '#facc15'
                : '#b7ff4a';

    const enableRigShadows = (root: THREE.Object3D) => {
      if (isSoftwareGl) return;
      root.traverse((o) => {
        if (o instanceof THREE.SkinnedMesh || o instanceof THREE.Mesh) {
          o.castShadow = true;
          o.receiveShadow = false;
        }
      });
    };

    const applyCustomPlayerGlb = (url: string) => {
      gltfController.loadGltfTemplate(url).then((gltf) => {
        if (!gltf || disposed) return;
        actors.forEach((act) => {
          const club = act.team === 'HOME' ? propsRef.current.homeClub : propsRef.current.awayClub;
          const player = club.players.find((p) => p.id === act.playerId) ?? club.players[act.slotIndex];
          const isHome = act.team === 'HOME';
          const isGK = act.role === 'GK';
          const kitPri = isGK ? (isHome ? '#f59e0b' : '#22c55e') : isHome ? homeClub.primaryColor : resolvedAwayKitHex;
          const kitSec = isGK ? '#0f172a' : isHome ? homeClub.secondaryColor : resolvedAwaySecHex;
          const kitAcc = isGK ? '#ffffff' : isHome ? homeClub.accentColor : awayClub.accentColor;
          const shortsHex = isGK ? '#0f172a' : isHome ? homeClub.secondaryColor : resolvedAwaySecHex;
          const sockHex = isHome ? homeClub.primaryColor : '#0f172a';
          const rig = gltfController.instantiateClone(gltf, humanGeos, {
            kitPrimaryHex: kitPri,
            kitSecondaryHex: kitSec,
            kitAccentHex: kitAcc,
            shortsHex,
            sockHex,
            squadNumber: act.squadNumber,
            clubShort: isHome ? homeDispShort : awayDispShort,
            skinToneHex: player.appearance.skinTone,
            hairColorHex: player.appearance.hairColor,
            bootColorHex: player.appearance.bootColor,
            hairStyle: player.appearance.hairStyle,
            facialHair: player.appearance.facialHair,
            isGK,
            seed: act.slotIndex + (isHome ? 0 : 17),
            gloveMat: gkGloveMat,
            extraMaterials,
            extraTextures,
          });
          act.bodyGroup.visible = false;
          act.group.add(rig.modelRoot);
          act.gltfRig = rig;
          const runClip = rig.actions['run'] || rig.actions['walk'] || Object.values(rig.actions)[0];
          runClip?.play();
        });
      });
    };

    if (gltfModelUrl) {
      applyCustomPlayerGlb(gltfModelUrl);
    }

    loadMatchGlbBundle().then(async (bundle) => {
      if (disposed) return;

      // 7a. Modular Night Stadium (stadium_modular.glb)
      if (bundle.stadium && renderer) {
        glbStadium = buildModularGlbStadium(bundle.stadium, {
          homePrimary: homeClub.primaryColor,
          awayPrimary: resolvedAwayKitHex,
          competitionAccent: compAccentHex,
          isSoftwareGl,
        });
        scene.add(glbStadium.group);
        if (stadium) stadium.proceduralBowlGroup.visible = false;
      }

      // 7b. Regulation 7.32x2.44m Goal & Net (goal_net.glb)
      if (bundle.goal && renderer) {
        glbGoals = buildGlbGoals(bundle.goal, isSoftwareGl);
        scene.add(glbGoals.group);
        if (stadium) stadium.proceduralGoalsGroup.visible = false;
      }

      // 7c. Pitch Props (pitch_props.glb)
      if (bundle.props && renderer) {
        glbProps = buildGlbPitchProps(bundle.props, {
          competitionAccent: compAccentHex,
          isSoftwareGl,
        });
        scene.add(glbProps.group);
        if (stadium) stadium.proceduralPropsGroup.visible = false;
      }

      if (gltfModelUrl) return;

      // 7c.5 Retarget 21 Quaternius CC0 motion clips onto player_rig / goalkeeper_rig (safe fallback if offline)
      if (bundle.player) {
        try {
          const cc0Res = await loadAndRetargetCc0Animations(bundle.player);
          if (!disposed && cc0Res.clips.length > 0) {
            bundle.player.animations = mergeUniqueAnimationClips(bundle.player.animations, cc0Res.clips);
            if (bundle.goalkeeper) {
              bundle.goalkeeper.animations = mergeUniqueAnimationClips(bundle.goalkeeper.animations, cc0Res.clips);
            }
          }
        } catch {
          // Keep native player_rig.glb / goalkeeper_rig.glb animations if CC0 pack unavailable
        }
      }
      if (disposed) return;

      // 7d. Rigged Players & Goalkeepers (player_rig.glb + goalkeeper_rig.glb via src/rig.ts)
      const playerClips = bundle.player ? getGltfClipSet(bundle.player) : null;
      const gkClips = bundle.goalkeeper ? getGltfClipSet(bundle.goalkeeper) : null;

      actors.forEach((act) => {
        const isGK = act.role === 'GK';
        const gltf = isGK ? (bundle.goalkeeper ?? bundle.player) : bundle.player;
        const clips = isGK ? (bundle.goalkeeper ? gkClips : playerClips) : playerClips;
        if (!gltf || !clips) return;

        const club = act.team === 'HOME' ? propsRef.current.homeClub : propsRef.current.awayClub;
        const player = club.players.find((p) => p.id === act.playerId) ?? club.players[act.slotIndex];
        const isHome = act.team === 'HOME';
        const kitPri = isGK ? (isHome ? '#f59e0b' : '#22c55e') : isHome ? homeClub.primaryColor : resolvedAwayKitHex;
        const shortsHex = isGK ? '#0f172a' : isHome ? homeClub.secondaryColor : resolvedAwaySecHex;
        const sockHex = isGK ? (isHome ? '#f59e0b' : '#0f172a') : isHome ? homeClub.primaryColor : '#0f172a';

        const rig = createRig(gltf);
        rig.setColors({
          kit_jersey: kitPri,
          kit_shorts: shortsHex,
          kit_socks: sockHex,
          skin: player.appearance.skinTone,
          hair: player.appearance.hairColor,
          boots: player.appearance.bootColor,
          ...(isGK ? { gloves: isHome ? '#b7ff4a' : '#f8fafc' } : {}),
        });
        const buildScaleX =
          player.appearance.build === 'STOCKY'
            ? 1.09
            : player.appearance.build === 'SLIM'
              ? 0.94
              : 1.0;
        rig.root.scale.set(buildScaleX, 1.0, buildScaleX);
        enableRigShadows(rig.root);

        safePlayRigAction(
          rig,
          clips,
          isGK ? 'gk_ready' : 'idle',
          0,
          { timeScale: 0.92 + (act.slotIndex % 5) * 0.04 },
        );
        // Stagger starting phase so players never move in robotic unison
        rig.setPhaseOffset(((act.slotIndex * 0.37) % 1));
        rig.update(0);

        act.bodyGroup.visible = false;
        act.group.add(rig.root);
        act.rig = rig;
        act.rigClips = clips;
        act.lastYaw = act.group.rotation.y;
        act.rigBank = 0;
      });

      // Upgrade Referee, Manager & Warming-Up Substitutes with player_rig.glb
      if (bundle.player && playerClips) {
        const refRig = createRig(bundle.player);
        refRig.setColors({
          kit_jersey: '#eab308',
          kit_shorts: '#0f172a',
          kit_socks: '#0f172a',
          skin: '#e2b28e',
          hair: '#1c1614',
          boots: '#090d14',
        });
        enableRigShadows(refRig.root);
        safePlayRigAction(refRig, playerClips, 'idle', 0);
        refRig.update(0);
        refState.parts.bodyGroup.visible = false;
        refGroup.add(refRig.root);
        refState.rig = refRig;
        refState.rigClips = playerClips;

        managerRig = createRig(bundle.player);
        managerRigClips = playerClips;
        managerRig.setColors({
          kit_jersey: '#0f172a',
          kit_shorts: '#0f172a',
          kit_socks: '#0f172a',
          skin: '#e5b895',
          hair: '#2c221e',
          boots: '#111827',
        });
        enableRigShadows(managerRig.root);
        safePlayRigAction(managerRig, playerClips, pickPreferredClip(playerClips, 'cc0_fold_arms', 'idle'), 0);
        managerRig.update(0);
        managerHuman.bodyGroup.visible = false;
        managerRig.root.visible = !homeGlbManager;
        managerGroup.add(managerRig.root);

        warmupSubs.forEach((ws, sIdx) => {
          const sRig = createRig(bundle.player!);
          sRig.setColors({
            kit_jersey: '#b7ff4a',
            kit_shorts: '#0f172a',
            kit_socks: '#0f172a',
            skin: sIdx === 1 ? '#b97b4c' : '#e2b28e',
            hair: sIdx === 2 ? '#8c6239' : '#1b1412',
            boots: '#00e5ff',
          });
          enableRigShadows(sRig.root);
          safePlayRigAction(sRig, playerClips, 'jog', 0, { timeScale: 0.85 + sIdx * 0.08 });
          sRig.setPhaseOffset(sIdx * 0.33);
          sRig.update(0);
          ws.parts.bodyGroup.visible = false;
          ws.group.add(sRig.root);
          subRigs.push({ rig: sRig, clips: playerClips });
        });
      }
    });

    if (renderer && !isSoftwareGl) {
      try {
        renderer.compile(scene, camera);
      } catch {
        disposeStudioRenderer(renderer, container);
        renderer = null;
        propsRef.current.onWebGLUnavailable?.();
      }
    }

    const ball = {
      x: 0,
      y: BALL_RADIUS,
      z: 0,
      vx: 0,
      vy: 0,
      vz: 0,
    };

    interface PendingShotState {
      active: boolean;
      outcome: 'GOAL' | 'SAVE' | 'WOODWORK';
      team: 'HOME' | 'AWAY';
      scorerName: string;
      minute: number;
      startX: number;
      startZ: number;
      targetX: number;
      targetY: number;
      goalZ: number;
      elapsed: number;
      duration: number;
      gkIdx: number;
      isLongRange: boolean;
    }

    const pickKickoffTakerIdx = (team: 'HOME' | 'AWAY'): number => {
      const stIdx = actors.findIndex(
        (a) => a.team === team && !a.sentOff && (a.role === 'ST' || a.role === 'CAM')
      );
      if (stIdx >= 0) return stIdx;
      const anyOut = actors.findIndex((a) => a.team === team && a.role !== 'GK' && !a.sentOff);
      return anyOut >= 0 ? anyOut : team === 'HOME' ? 9 : 20;
    };

    const pickKickoffSupportIdx = (team: 'HOME' | 'AWAY', takerIdx: number): number | null => {
      const idx = actors.findIndex(
        (a, i) => a.team === team && i !== takerIdx && a.role !== 'GK' && !a.sentOff && /^(CAM|ST|CF|CM|CDM)$/.test(a.role)
      );
      if (idx >= 0) return idx;
      const fallback = actors.findIndex((a, i) => a.team === team && i !== takerIdx && a.role !== 'GK' && !a.sentOff);
      return fallback >= 0 ? fallback : null;
    };

    let pendingShot: PendingShotState | null = null;
    let kickoffResetTimer = 0.55;
    let justKickedOff = true;

    let possessionTeam: 'HOME' | 'AWAY' = 'HOME';
    let carrierIdx = pickKickoffTakerIdx('HOME');
    let passCooldown = 0.55;
    let ballInFlightTimer = 0;
    let dribbleLockTimer = 0;
    let dribbleTargetX = 0;
    let dribbleTargetZ = 0;
    let hasDribbleTarget = false;
    const resetCarrierLock = () => {
      dribbleLockTimer = 0;
      hasDribbleTarget = false;
    };
    let matchSeconds = 0;
    const MATCH_DURATION_SIM_SEC = 54;

    const snapAllActorsToKickoff = (kickoffTeam: 'HOME' | 'AWAY', takerIdx: number) => {
      const supportIdx = pickKickoffSupportIdx(kickoffTeam, takerIdx);
      const koMap = resolveKickoffFormation(
        actors.map((a, idx) => ({
          idx,
          baseX: a.baseX,
          baseZ: a.baseZ,
          role: a.role,
          team: a.team,
          sentOff: a.sentOff,
        })),
        kickoffTeam,
        takerIdx,
        supportIdx,
        HALF_PITCH_L,
        HALF_PITCH_W
      );
      for (let i = 0; i < actors.length; i++) {
        const a = actors[i];
        const pos = koMap[i];
        if (!pos) continue;
        a.x = pos.x;
        a.z = pos.z;
        a.vx = 0;
        a.vz = 0;
        a.kickTimer = 0;
        a.dribbleTouchTimer = 0;
        a.group.position.set(a.x, 0, a.z);
        a.group.rotation.y = a.team === 'HOME' ? 0 : Math.PI;
      }
      ballInFlightTimer = 0;
      resetCarrierLock();
      ball.x = 0;
      ball.y = BALL_RADIUS;
      ball.z = 0;
      ball.vx = 0;
      ball.vy = 0;
      ball.vz = 0;
      ballMesh.position.set(0, BALL_RADIUS, 0);
      ballShadow.position.set(0, 0.025, 0);
      refState.x = -12.5;
      refState.z = -3.8;
      refGroup.position.set(refState.x, 0, refState.z);
    };

    snapAllActorsToKickoff('HOME', carrierIdx);

    let homeGoals = 0;
    let awayGoals = 0;
    let homeXg = 0;
    let awayXg = 0;
    let homeShots = 0;
    let awayShots = 0;
    let homePossTicks = 1;
    let awayPossTicks = 1;
    // Momentum (ev sahibi pozitif) ve PPDA sayaçları
    let momentum = 0;
    let lastMomMinute = 0;
    let homePasses = 0;
    let awayPasses = 0;
    let homeDefActs = 1;
    let awayDefActs = 1;
    let crowdExcitement = 0;
    let netRippleHomeTimer = 0;
    let netRippleAwayTimer = 0;
    let trauma = 0;
    let hitstopTimer = 0;
    let bannerTimer = 1.6;
    let bannerText: string | null = 'MAÇ BAŞLADI';
    let lastMinuteReported = -1;
    let finished = false;
    let halfTimeTriggered = false;
    let halfTimeHold = false;
    let sawPauseAfterHalfTime = false;

    const events: MatchEventLog[] = [
      {
        minute: 1,
        type: 'KICKOFF',
        teamId: homeClub.id,
        playerName: actors[carrierIdx]?.name ?? 'Santra',
        detail: buildKickoffCommentary({
          homeClubId: homeClub.id,
          awayClubId: awayClub.id,
          homeName: homeDispName,
          awayName: awayDispName,
        }),
      },
    ];
    const injuredIds: string[] = [];
    const yellowCardIds: string[] = [];
    const redCardIds: string[] = [];
    const redsCount = { HOME: 0, AWAY: 0 };

    soundEngine.playWhistle(false);

    const heatMaps: HeatMapData = createEmptyHeatMapData();
    const savedGoalReplays: SavedGoalReplayClip[] = [];
    const focusRingMat = new THREE.MeshBasicMaterial({
      color: 0x10b981,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.92,
      polygonOffset: true,
      polygonOffsetFactor: -1,
    });
    extraMaterials.push(focusRingMat);
    const focusRingMesh = new THREE.Mesh(new THREE.RingGeometry(0.68, 0.92, 24), focusRingMat);
    focusRingMesh.rotation.x = -Math.PI / 2;
    focusRingMesh.position.y = 0.04;
    focusRingMesh.visible = false;
    scene.add(focusRingMesh);

    let focusSubTriggered = false;
    const keyMomentSchedule = [18, 41, 66, 82];
    const firedKeyMinutes = new Set<number>();
    let activeKeyPrompt: PlayerKeyMomentPrompt | null = null;

    const emitSnapshot = (phase: LiveMatchSnapshot['phase']) => {
      const minute = Math.min(90, Math.max(1, Math.round((matchSeconds / MATCH_DURATION_SIM_SEC) * 90)));
      const conds: Record<string, number> = {};
      const mySide = propsRef.current.myClubId === homeClub.id ? 'HOME' : 'AWAY';
      for (const a of actors) {
        if (a.team === mySide) conds[a.playerId] = Math.round(a.condition);
      }
      const totalTicks = homePossTicks + awayPossTicks;
      const includeHeavy = phase === 'FULL_TIME' || phase === 'HALF_TIME' || minute % 10 === 0;
      const snap: LiveMatchSnapshot = {
        minute,
        homeGoals,
        awayGoals,
        homeXg: Math.round(homeXg * 100) / 100,
        awayXg: Math.round(awayXg * 100) / 100,
        homeShots,
        awayShots,
        homePossession: Math.round((homePossTicks / totalTicks) * 100),
        momentum: Math.round(momentum * 100) / 100,
        homePpda: Math.round((awayPasses / homeDefActs) * 10) / 10,
        awayPpda: Math.round((homePasses / awayDefActs) * 10) / 10,
        phase,
        bannerText,
        events: [...events].slice(-14).reverse(),
        playerConditions: conds,
        injuredIds: [...injuredIds],
        yellowCardIds: [...yellowCardIds],
        redCardIds: [...redCardIds],
        playerStats: collectStats(phase === 'FULL_TIME' ? 90 : liveMinute),
        shots: [...shotLog],
        heatMaps: includeHeavy ? heatMaps : undefined,
        savedGoalReplays: phase === 'FULL_TIME' || savedGoalReplays.length > 0 ? [...savedGoalReplays] : undefined,
      };
      if (phase === 'FULL_TIME') {
        propsRef.current.onFinishMatch(snap);
      } else {
        propsRef.current.onUpdateSnapshot(snap);
      }
    };

    const aiSubbedSlotIndices = new Set<number>();
    const aiUsedPlayerIds = new Set<string>();
    const initialOppSide: 'HOME' | 'AWAY' = propsRef.current.myClubId === homeClub.id ? 'AWAY' : 'HOME';
    actors.forEach((a) => {
      if (a.team === initialOppSide) aiUsedPlayerIds.add(a.playerId);
    });
    let aiSubsMade = 0;
    let nextAiSubMinute = 58 + Math.floor(rand() * 8);

    const roleGroup = (role: string): 'GK' | 'DEF' | 'MID' | 'FWD' => {
      if (role === 'GK') return 'GK';
      if (['CB', 'LB', 'RB', 'LWB', 'RWB', 'DEF'].includes(role)) return 'DEF';
      if (['ST', 'CF', 'LW', 'RW', 'FWD'].includes(role)) return 'FWD';
      return 'MID';
    };

    const runOpponentAutoSubs = (minute: number) => {
      if (aiSubsMade >= 5) return;
      const { homeClub: hc, awayClub: ac, myClubId: mcid, licenseMode: lm } = propsRef.current;
      const oppSide: 'HOME' | 'AWAY' = mcid === hc.id ? 'AWAY' : 'HOME';
      const oppClub = oppSide === 'HOME' ? hc : ac;
      const oppShort = oppSide === 'HOME' ? homeDispShort : awayDispShort;

      const oppOutfield = actors.filter((a) => a.team === oppSide && a.role !== 'GK' && !a.sentOff);
      const injuredActor = oppOutfield.find((a) => a.injured);
      const shouldSubByTime = minute >= nextAiSubMinute && minute <= 87;
      if (!injuredActor && !shouldSubByTime) return;

      let outActor = injuredActor;
      if (!outActor) {
        const sortedByFatigue = [...oppOutfield].sort((a, b) => a.condition - b.condition);
        outActor = sortedByFatigue[0];
        if (!outActor || (outActor.condition > 76 && minute < 72)) {
          nextAiSubMinute = minute + 5;
          return;
        }
      }

      const targetGroup = roleGroup(outActor.role);
      const availableBench = oppClub.players.filter(
        (p) =>
          !aiUsedPlayerIds.has(p.id) &&
          p.positionGroup !== 'GK' &&
          p.injuredWeeks === 0
      );
      if (availableBench.length === 0) {
        aiSubsMade = 5;
        return;
      }

      availableBench.sort((a, b) => {
        const aMatch = a.positionGroup === targetGroup ? 12 : 0;
        const bMatch = b.positionGroup === targetGroup ? 12 : 0;
        return b.ovr + b.condition * 0.25 + bMatch - (a.ovr + a.condition * 0.25 + aMatch);
      });

      const incoming = availableBench[0];
      const outName = outActor.name;
      closeStat(outActor.playerId, liveMinute);
      outActor.playerId = incoming.id;
      outActor.name = getPlayerDisplayName(incoming, lm);
      outActor.squadNumber = incoming.shirtNumber;
      outActor.ovr = incoming.ovr;
      outActor.stamina = incoming.attributes?.stamina ?? 72;
      outActor.condition = Math.max(82, incoming.condition);
      outActor.injured = false;
      outActor.yellowCard = false;
      applyActorAppearance(outActor, incoming);
      openStat(outActor, liveMinute);

      aiSubbedSlotIndices.add(outActor.slotIndex);
      aiUsedPlayerIds.add(incoming.id);
      aiSubsMade += 1;
      nextAiSubMinute = minute + 6 + Math.floor(rand() * 5);

      bannerText = `RAKİP DEĞİŞİKLİK (${oppShort}): ${outActor.name}`;
      bannerTimer = 2.0;
      soundEngine.playSubWhistle();
      events.push({
        minute,
        type: 'SUB',
        teamId: oppClub.id,
        playerName: outActor.name,
        detail: `${outName} kenara geldi, ${outActor.name} oyuna girdi (${oppShort}).`,
      });
    };

    const syncLiveSubstitutions = () => {
      const { homeTactics: ht, awayTactics: at, homeClub: hc, awayClub: ac, licenseMode: lm, myClubId: mcid } = propsRef.current;
      const oppSide: 'HOME' | 'AWAY' = mcid === hc.id ? 'AWAY' : 'HOME';
      const syncSide = (tactics: TacticsConfig, club: Club, team: 'HOME' | 'AWAY') => {
        tactics.slots.forEach((slot, idx) => {
          const actor = actors.find((a) => a.team === team && a.slotIndex === idx);
          if (!actor || actor.sentOff) return; // kırmızı kartlı oyuncunun yerine kimse girmez
          const { bx, bz } = getSlotPitchBase(slot.x, slot.z, slot.role, team);
          actor.baseX = bx;
          actor.baseZ = bz;
          actor.role = slot.role;
          if (team === oppSide && aiSubbedSlotIndices.has(idx)) return;
          if (slot.playerId && actor.playerId !== slot.playerId) {
            const incoming = club.players.find((p) => p.id === slot.playerId);
            if (incoming) {
              const outName = actor.name;
              closeStat(actor.playerId, liveMinute);
              actor.playerId = incoming.id;
              actor.name = getPlayerDisplayName(incoming, lm);
              actor.squadNumber = incoming.shirtNumber;
              actor.ovr = incoming.ovr;
              actor.stamina = incoming.attributes?.stamina ?? 72;
              actor.condition = incoming.condition;
              actor.injured = false;
              actor.yellowCard = false;
              applyActorAppearance(actor, incoming);
              openStat(actor, liveMinute);
              const minute = Math.min(90, Math.max(1, Math.round((matchSeconds / MATCH_DURATION_SIM_SEC) * 90)));
              bannerText = `OYUNCU DEĞİŞİKLİĞİ: ${actor.name}`;
              bannerTimer = 2.0;
              soundEngine.playSubWhistle();
              events.push({
                minute,
                type: 'SUB',
                teamId: club.id,
                playerName: actor.name,
                detail: `${outName} kenara geldi, ${actor.name} oyuna girdi.`,
              });
            }
          }
        });
      };
      syncSide(ht, hc, 'HOME');
      syncSide(at, ac, 'AWAY');
    };

    const pickTargetActor = (team: 'HOME' | 'AWAY', excludeIdx: number, preferForward = true): number => {
      const dir = team === 'HOME' ? 1 : -1;
      const refZ = excludeIdx >= 0 && actors[excludeIdx] ? actors[excludeIdx].z : 0;
      const forward: number[] = [];
      const allOutfield: number[] = [];
      for (let i = 0; i < actors.length; i++) {
        if (actors[i].team === team && i !== excludeIdx && actors[i].role !== 'GK' && !actors[i].sentOff) {
          allOutfield.push(i);
          if (actors[i].z * dir > refZ * dir - 4) {
            forward.push(i);
          }
        }
      }
      const pool = preferForward && forward.length > 0 && rand() < 0.72 ? forward : allOutfield;
      return pool[Math.floor(rand() * pool.length)] ?? (team === 'HOME' ? 9 : 20);
    };

    // ── Hakem: faul sıklığı zamana yayılır (maç başına ~FOUL_TARGET_PER_MATCH), kart, kırmızı ve penaltı ──
    let nextFoulAt = nextFoulDelay(rand(), MATCH_DURATION_SIM_SEC / FOUL_TARGET_PER_MATCH);
    let forcedPenalty = false;
    const clubIdOf = (team: 'HOME' | 'AWAY') => (team === 'HOME' ? homeClub.id : awayClub.id);
    const sendOff = (a: SimActor) => {
      a.sentOff = true;
      a.group.visible = false;
      a.carrierRing.visible = false;
      a.nameSprite.visible = false;
      redCardIds.push(a.playerId);
      redsCount[a.team]++;
      closeStat(a.playerId, liveMinute);
      const st = matchStats.get(a.playerId);
      if (st) st.reds = (st.reds ?? 0) + 1;
      events.push({ minute: liveMinute, type: 'RED', teamId: clubIdOf(a.team), playerName: a.name, detail: `${a.name} kırmızı kart gördü ve oyundan atıldı!` });
      bannerText = `KIRMIZI KART: ${a.name}`;
      bannerTimer = 2.8;
      soundEngine.playWhistle(true);
    };
    const doFoul = (victim: SimActor) => {
      const foulerTeam: 'HOME' | 'AWAY' = victim.team === 'HOME' ? 'AWAY' : 'HOME';
      let fouler: SimActor | null = null;
      let best = Infinity;
      for (const x of actors) {
        if (x.team !== foulerTeam || x.role === 'GK' || x.sentOff) continue;
        const d = Math.hypot(x.x - victim.x, x.z - victim.z);
        if (d < best) {
          best = d;
          fouler = x;
        }
      }
      nextFoulAt = matchSeconds + nextFoulDelay(rand(), MATCH_DURATION_SIM_SEC / FOUL_TARGET_PER_MATCH);
      if (!fouler) return;
      const attackDir: 1 | -1 = victim.team === 'HOME' ? 1 : -1;
      const inBox = isInPenaltyArea(victim.x, victim.z, attackDir, HALF_PITCH_L);
      const card = decideCard({ alreadyYellow: fouler.yellowCard, inBox, u1: rand(), u2: rand(), aggression: aggressionOf(fouler.role) });
      // Sahne: faulcü mağdurun arkasına girip müdahale eder; top mağdurda kalır (serbest vuruş)
      fouler.x = victim.x + 0.9;
      fouler.z = victim.z - attackDir * 1.1;
      fouler.tackleTimer = 0.48;
      possessionTeam = victim.team;
      ball.vx = 0;
      ball.vz = 0;
      ball.vy = 0;
      ballInFlightTimer = 0;
      resetCarrierLock();
      passCooldown += 1.2;
      soundEngine.playWhistle(false);
      events.push({ minute: liveMinute, type: 'FOUL', teamId: clubIdOf(foulerTeam), playerName: fouler.name, detail: `Faul: ${fouler.name} → ${victim.name}${inBox ? ' (ceza sahası)' : ''}` });
      if (card === 'YELLOW' || card === 'SECOND_YELLOW') {
        const st = matchStats.get(fouler.playerId);
        if (st) st.yellows = (st.yellows ?? 0) + 1;
        if (card === 'YELLOW') {
          fouler.yellowCard = true;
          yellowCardIds.push(fouler.playerId);
          events.push({ minute: liveMinute, type: 'YELLOW', teamId: clubIdOf(foulerTeam), playerName: fouler.name, detail: `${fouler.name} sarı kart gördü.` });
          bannerText = `SARI KART: ${fouler.name}`;
          bannerTimer = 2.0;
        } else {
          sendOff(fouler);
        }
      } else if (card === 'RED') {
        sendOff(fouler);
      }
      if (inBox) {
        // Penaltı: mağdur takımın en iyi hücumcusu noktaya geçer, sonraki şut %76 xG ile kullanılır
        let taker = -1;
        let bestOvr = -1;
        actors.forEach((x, i) => {
          if (x.team === victim.team && x.role !== 'GK' && !x.sentOff) {
            const score = x.ovr + (/(ST|CF|FW|SS)/.test(x.role) ? 6 : 0);
            if (score > bestOvr) {
              bestOvr = score;
              taker = i;
            }
          }
        });
        if (taker >= 0) {
          const t = actors[taker];
          t.x = 0;
          t.z = attackDir * (HALF_PITCH_L - 11);
          t.group.position.set(t.x, 0, t.z);
          ball.x = t.x;
          ball.z = t.z;
          ball.y = BALL_RADIUS;
          carrierIdx = taker;
          forcedPenalty = true;
          ballInFlightTimer = 0;
          resetCarrierLock();
          passCooldown += 0.9;
          bannerText = `PENALTI! ${t.name}`;
          bannerTimer = 2.4;
        }
      }
    };

    let strCache: { at: number; homeT: TacticsConfig; awayT: TacticsConfig; home: ReturnType<typeof calculateTacticalStrength>; away: ReturnType<typeof calculateTacticalStrength> } | null = null;
    const director = new AutoDirector();
    actors.forEach((a) => openStat(a, 0));

    // ── Gol tekrarı: son birkaç saniyeyi kaydet, gol sonrası yavaş çekimde oynat ──
    const REPLAY_SECONDS = 3.6;
    const REPLAY_SPEED = 0.7;
    const replayBuf = new ReplayBuffer(actors.length, 600);
    const replayFrame = new Float32Array(replayBuf.stride);
    const replayPose = clonePose(REST);
    let replayClip: ReplayClip | null = null;
    let replayCountdown = -1;
    let replay: { clip: ReplayClip; t: number } | null = null;
    // Tekrar sırasında ekrana dokunmak tekrarı atlar
    const skipReplayOnTap = () => {
      if (replay) endReplay();
    };
    container.addEventListener('pointerdown', skipReplayOnTap);
    const endReplay = () => {
      replay = null;
      replayClip = null;
      bannerText = null;
      bannerTimer = 0;
    };
    const advanceReplay = (dtReal: number) => {
      if (!replay) return;
      replay.t += dtReal * REPLAY_SPEED;
      const over = sampleClip(replay.clip, replay.t, replayFrame);
      ballMesh.position.set(replayFrame[1], replayFrame[2], replayFrame[3]);
      actors.forEach((a, i) => {
        const o = HEADER_FLOATS + i * ACTOR_FLOATS;
        a.group.position.set(replayFrame[o], 0, replayFrame[o + 1]);
        a.group.rotation.y = replayFrame[o + 2];
        arrayToPose(replayFrame, o + 4, replayPose);
        applyPoseToRig(a, replayPose, replayFrame[o + 3]);
      });
      if (over) endReplay();
    };
    const recordReplayFrame = (dtReal: number) => {
      const f = replayBuf.begin();
      f[0] = dtReal;
      f[1] = ball.x;
      f[2] = ball.y;
      f[3] = ball.z;
      actors.forEach((a, i) => {
        const o = HEADER_FLOATS + i * ACTOR_FLOATS;
        f[o] = a.x;
        f[o + 1] = a.z;
        f[o + 2] = a.group.rotation.y;
        f[o + 3] = a.groundY;
        poseToArray(a.pose, f, o + 4);
      });
      replayBuf.commit();
    };
    let camInit = false;
    const startTimeMs = performance.now();
    let lastTimeMs = startTimeMs;
    let frameId = 0;

    const tick = () => {
      if (disposed) return;
      const nowMs = performance.now();
      const rawDt = Math.max(0.001, (nowMs - lastTimeMs) / 1000);
      lastTimeMs = nowMs;
      const elapsedTimeSec = (nowMs - startTimeMs) / 1000;
      const dt = Math.min(rawDt, isSoftwareGl ? 0.45 : 0.05);
      const nextRequestedQuality = propsRef.current.graphicsQuality ?? 'MEDIUM';
      if (nextRequestedQuality !== lastRequestedQuality) {
        lastRequestedQuality = nextRequestedQuality;
        const targetTier = isSoftwareGl ? PERF_TIERS.length - 1 : qualityToTier(nextRequestedQuality);
        applyTier(targetTier);
      }
      const perfChange = gov.push(rawDt * 1000);
      updateFps(rawDt);
      if (perfChange !== null) applyTier(perfChange);
      frameNo++;
      if (renderer && shadowEvery > 1 && frameNo % shadowEvery === 0) renderer.shadowMap.needsUpdate = true;

      syncLiveSubstitutions();

      const {
        paused: isPaused,
        speedMultiplier: spd,
        cameraAngle: camMode,
        homeTactics: ht,
        awayTactics: at,
        myClubId: mcid,
        showPlayerNamesIn3D: showNames,
        preMatchBoost: pmBoost,
        halfTimeBoost: htBoost,
      } = propsRef.current;

      if (halfTimeHold) {
        if (isPaused) sawPauseAfterHalfTime = true;
        else if (sawPauseAfterHalfTime) halfTimeHold = false;
      }

      const sync2DTelemetry = () => {
        if (!propsRef.current.liveTelemetryRef) return;
        const totPoss = Math.max(1, homePossTicks + awayPossTicks);
        const liveMin = Math.min(90, Math.max(1, Math.round((matchSeconds / MATCH_DURATION_SIM_SEC) * 90)));
        propsRef.current.liveTelemetryRef.current = {
          ball: { x: ball.x, y: ball.y, z: ball.z, vx: ball.vx, vz: ball.vz },
          actors: actors.map((act, idx) => ({
            playerId: act.playerId,
            x: act.x,
            z: act.z,
            team: act.team,
            role: act.role,
            name: act.name,
            shirtNumber: act.squadNumber ?? idx + 1,
            hasBall: !pendingShot && kickoffResetTimer <= 0 && idx === carrierIdx,
            condition: act.condition,
            yellowCard: yellowCardIds.includes(act.playerId),
            redCard: redCardIds.includes(act.playerId),
          })),
          referee: { x: refState.x, z: refState.z },
          homeColor: homeClub.primaryColor,
          awayColor: resolvedAwayKitHex,
          homeShort: homeDispShort,
          awayShort: awayDispShort,
          possessionTeam,
          homePossession: Math.round((homePossTicks / totPoss) * 100),
          momentum: Math.round(momentum * 100) / 100,
          homeShots,
          awayShots,
          minute: liveMin,
        };
      };

      const mySide = mcid === homeClub.id ? 'HOME' : 'AWAY';
      // Pahalı hesap: kare başına değil, 4 Hz veya taktik değişince yenilenir.
      if (!strCache || nowMs - strCache.at > 250 || strCache.homeT !== ht || strCache.awayT !== at) {
        strCache = {
          at: nowMs,
          homeT: ht,
          awayT: at,
          home: calculateTacticalStrength(homeClub, ht, at),
          away: calculateTacticalStrength(awayClub, at, ht),
        };
      }
      const baseHomeStr = strCache.home;
      const baseAwayStr = strCache.away;
      const talkBonus = pmBoost + (halfTimeTriggered ? htBoost : 0);
      const homeOverall = baseHomeStr.overall + (mySide === 'HOME' ? talkBonus : 0);
      const awayOverall = baseAwayStr.overall + (mySide === 'AWAY' ? talkBonus : 0);
      const homeDefense = baseHomeStr.defense + (mySide === 'HOME' ? talkBonus * 0.6 : 0);
      const awayDefense = baseAwayStr.defense + (mySide === 'AWAY' ? talkBonus * 0.6 : 0);

      // Tekrar: kutlama bitince başlar
      if (!replay && replayCountdown > 0 && !isPaused && !finished) {
        replayCountdown -= dt;
        if (replayCountdown <= 0) {
          replayCountdown = -1;
          if (replayClip && replayClip.frames > 20) {
            replay = { clip: replayClip, t: 0 };
            bannerText = 'TEKRAR · atlamak için dokun';
            bannerTimer = 999;
          }
        }
      }

      if (replay) {
        if (!isPaused) advanceReplay(dt);
      } else if (activeKeyPrompt) {
        const res = propsRef.current.pendingKeyMomentResolutionRef?.current;
        if (res && res.prompt.id === activeKeyPrompt.id) {
          propsRef.current.pendingKeyMomentResolutionRef!.current = null;
          const focusActor = actors.find((a) => a.playerId === propsRef.current.focusPlayerId);
          const outcome = resolveKeyMomentChoice(
            res.prompt,
            res.optionId,
            `${propsRef.current.matchSeed ?? 'km'}_${res.prompt.minute}`
          );
          activeKeyPrompt = null;
          if (focusActor) {
            const fStat = statOf(focusActor);
            const fTeamClubId = focusActor.team === 'HOME' ? homeClub.id : awayClub.id;
            if (outcome.scoredGoal) {
              if (focusActor.team === 'HOME') homeGoals++;
              else awayGoals++;
              if (fStat) {
                fStat.goals++;
                fStat.shots++;
                fStat.onTarget++;
                fStat.xg += 0.48;
              }
              if (focusActor.team === 'HOME') homeShots++;
              else awayShots++;
              focusActor.kickTimer = 0.42;
              focusActor.celebrateTimer = 2.2;
              focusActor.celebrateStyle = 'KNEE_SLIDE';
              soundEngine.playGoalRoar();
              crowdExcitement = 1.65;
              const goalClip = replayBuf.snapshotLast(REPLAY_SECONDS);
              if (goalClip && goalClip.frames > 12) {
                savedGoalReplays.push({
                  id: `goal_${res.prompt.minute}_${savedGoalReplays.length}`,
                  minute: res.prompt.minute,
                  scorerName: focusActor.name,
                  team: focusActor.team,
                  homeGoals,
                  awayGoals,
                  clip: goalClip,
                  actorsMeta: actors.map((act) => ({
                    name: act.name,
                    team: act.team,
                    role: act.role,
                    kitHex: act.kitHex,
                    shortsHex: act.shortsHex,
                  })),
                });
              }
              events.push({
                minute: res.prompt.minute,
                type: 'GOAL',
                teamId: fTeamClubId,
                playerName: focusActor.name,
                detail: `${focusActor.name} kritik anda GOOOL attı!`,
              });
              bannerText = `KRİTİK GOL! ${focusActor.name} (${res.prompt.minute}')`;
              bannerTimer = 2.4;
            } else if (outcome.assisted) {
              if (focusActor.team === 'HOME') homeGoals++;
              else awayGoals++;
              if (fStat) {
                fStat.assists++;
                fStat.passes++;
                fStat.passesOk++;
              }
              const partnerIdx = pickTargetActor(focusActor.team, actors.indexOf(focusActor), true);
              const partner = actors[partnerIdx];
              const pStat = partner ? statOf(partner) : null;
              if (pStat) {
                pStat.goals++;
                pStat.shots++;
                pStat.onTarget++;
              }
              soundEngine.playGoalRoar();
              crowdExcitement = 1.5;
              const goalClip = replayBuf.snapshotLast(REPLAY_SECONDS);
              if (goalClip && goalClip.frames > 12) {
                savedGoalReplays.push({
                  id: `goal_${res.prompt.minute}_${savedGoalReplays.length}`,
                  minute: res.prompt.minute,
                  scorerName: partner?.name ?? focusActor.name,
                  team: focusActor.team,
                  homeGoals,
                  awayGoals,
                  clip: goalClip,
                  actorsMeta: actors.map((act) => ({
                    name: act.name,
                    team: act.team,
                    role: act.role,
                    kitHex: act.kitHex,
                    shortsHex: act.shortsHex,
                  })),
                });
              }
              events.push({
                minute: res.prompt.minute,
                type: 'GOAL',
                teamId: fTeamClubId,
                playerName: partner?.name ?? focusActor.name,
                detail: `${focusActor.name} harika asist yaptı, ${partner?.name ?? 'forvet'} tamamladı!`,
              });
              bannerText = `KRİTİK ASİST! ${focusActor.name} → ${partner?.name ?? 'Gol'}`;
              bannerTimer = 2.2;
            } else {
              if (outcome.defAction && fStat) fStat.defActions += 2;
              else if (outcome.cue === 'PASS_OK' && fStat) {
                fStat.passes++;
                fStat.passesOk++;
              } else if (outcome.cue === 'SAVE' && fStat) {
                fStat.shots++;
                fStat.onTarget++;
                fStat.xg += 0.28;
              }
              focusActor.kickTimer = 0.35;
              bannerText = outcome.summaryTr;
              bannerTimer = 2.0;
            }
          }
        }
      } else if (hitstopTimer > 0) {
        hitstopTimer = Math.max(0, hitstopTimer - dt);
      } else if (!isPaused && !finished && !halfTimeHold) {
        const simDt = dt * spd;
        matchSeconds += simDt;
        const currentMinute = Math.min(90, Math.floor((matchSeconds / MATCH_DURATION_SIM_SEC) * 90));
        liveMinute = currentMinute;
        if (currentMinute > lastMomMinute) {
          momentum *= Math.pow(0.93, currentMinute - lastMomMinute);
          lastMomMinute = currentMinute;
        }

        if (bannerTimer > 0) {
          bannerTimer -= dt;
          if (bannerTimer <= 0) bannerText = null;
        }

        let justTriggeredHalfTime = false;
        if (!halfTimeTriggered && currentMinute >= 45) {
          halfTimeTriggered = true;
          halfTimeHold = true;
          sawPauseAfterHalfTime = false;
          justTriggeredHalfTime = true;
          bannerText = 'DEVRE ARASI';
          bannerTimer = 2.0;
          soundEngine.playWhistle(false);
          pendingShot = null;
          possessionTeam = 'AWAY';
          carrierIdx = pickKickoffTakerIdx('AWAY');
          justKickedOff = true;
          kickoffResetTimer = 0.85;
          passCooldown = 0.9;
          ballInFlightTimer = 0;
          resetCarrierLock();
          snapAllActorsToKickoff('AWAY', carrierIdx);
          fx?.resetBallTrail();
          emitSnapshot('HALF_TIME');
          sync2DTelemetry();
          propsRef.current.onHalfTimeReached();
        }

        // Player Career Bench Sub-In
        const benchSubMin = propsRef.current.focusPlayerStartOnBenchMinute;
        const focusPid = propsRef.current.focusPlayerId;
        if (
          propsRef.current.playerCareerActive &&
          focusPid &&
          !focusSubTriggered &&
          typeof benchSubMin === 'number' &&
          currentMinute >= benchSubMin
        ) {
          focusSubTriggered = true;
          const myClubObj = mySide === 'HOME' ? homeClub : awayClub;
          const fp = myClubObj.players.find((p) => p.id === focusPid);
          if (fp && !actors.some((a) => a.playerId === focusPid)) {
            const candidateOut =
              actors
                .filter((a) => a.team === mySide && a.role !== 'GK' && !a.sentOff)
                .sort((a, b) => a.condition - b.condition)[0] ??
              actors.find((a) => a.team === mySide && a.role !== 'GK');
            if (candidateOut) {
              closeStat(candidateOut.playerId, currentMinute);
              candidateOut.playerId = fp.id;
              candidateOut.name = getPlayerDisplayName(fp, propsRef.current.licenseMode);
              candidateOut.squadNumber = fp.shirtNumber;
              candidateOut.ovr = fp.ovr;
              candidateOut.stamina = fp.attributes?.stamina ?? 72;
              candidateOut.condition = fp.condition;
              applyActorAppearance(candidateOut, fp);
              openStat(candidateOut, currentMinute);
              bannerText = `OYUNA GİRDİN! ${candidateOut.name} (${currentMinute}')`;
              bannerTimer = 2.4;
              soundEngine.playSubWhistle();
              events.push({
                minute: currentMinute,
                type: 'SUB',
                teamId: myClubObj.id,
                playerName: candidateOut.name,
                detail: `${candidateOut.name} kenardan alkışlarla oyuna dahil oldu!`,
              });
              propsRef.current.onFocusPlayerSubbedIn?.();
            }
          }
        }

        // Player Career Hybrid Key Moments trigger
        if (propsRef.current.playerCareerActive && focusPid && propsRef.current.onKeyMomentPrompt) {
          const focusActor = actors.find((a) => a.playerId === focusPid && !a.sentOff);
          const triggerMinute = keyMomentSchedule.find(
            (m) => currentMinute >= m && !firedKeyMinutes.has(m)
          );
          if (focusActor && triggerMinute !== undefined && !pendingShot && kickoffResetTimer <= 0) {
            firedKeyMinutes.add(triggerMinute);
            const myClubObj = mySide === 'HOME' ? homeClub : awayClub;
            const oppClubObj = mySide === 'HOME' ? awayClub : homeClub;
            const fp = myClubObj.players.find((p) => p.id === focusPid);
            if (fp) {
              const kind: PlayerKeyMomentKind =
                fp.positionGroup === 'DEF' || fp.positionGroup === 'GK'
                  ? triggerMinute === 82
                    ? 'ATTACKING_BUILDUP'
                    : 'DEFENSIVE_DUEL'
                  : fp.positionGroup === 'MID'
                  ? triggerMinute % 2 === 0
                    ? 'ATTACKING_BUILDUP'
                    : 'FINISHING_1V1'
                  : triggerMinute === 41
                  ? 'ATTACKING_BUILDUP'
                  : 'FINISHING_1V1';
              const sDiff = mySide === 'HOME' ? homeGoals - awayGoals : awayGoals - homeGoals;
              const prompt = buildKeyMomentPrompt(
                kind,
                currentMinute,
                fp,
                getClubDisplayName(oppClubObj, propsRef.current.licenseMode),
                sDiff,
                `${propsRef.current.matchSeed ?? 'km'}_${triggerMinute}`
              );
              activeKeyPrompt = prompt;
              propsRef.current.onKeyMomentPrompt(prompt);
            }
          }
        }

        if (currentMinute >= 46) {
          runOpponentAutoSubs(currentMinute);
        }

        if (justTriggeredHalfTime) {
          // Devre arası santrası için pozisyonlar korunsun; simülasyon ikinci yarı başlarken aksın.
        } else if (kickoffResetTimer > 0) {
          kickoffResetTimer -= simDt;
          if (kickoffResetTimer <= 0) {
            snapAllActorsToKickoff(possessionTeam, carrierIdx);
            fx?.resetBallTrail();
            passCooldown = 0.7;
          }
        } else if (pendingShot && pendingShot.active) {
          pendingShot.elapsed += simDt;
          const t = Math.min(1, pendingShot.elapsed / pendingShot.duration);
          ball.x = THREE.MathUtils.lerp(pendingShot.startX, pendingShot.targetX, t);
          ball.z = THREE.MathUtils.lerp(pendingShot.startZ, pendingShot.goalZ, t);
          ball.y = BALL_RADIUS + Math.sin(t * Math.PI) * pendingShot.targetY + t * (pendingShot.targetY * 0.42);

          const gk = actors[pendingShot.gkIdx];
          if (gk) {
            const defendGoalZ = pendingShot.team === 'HOME' ? HALF_PITCH_L - 1.5 : -(HALF_PITCH_L - 1.5);
            gk.x = THREE.MathUtils.lerp(gk.x, THREE.MathUtils.clamp(pendingShot.targetX * 0.85, -3.3, 3.3), 0.22);
            gk.z = defendGoalZ;
            if (t >= 0.45 && gk.diveTimer <= 0) {
              gk.diveTimer = 0.56;
              gk.diveDir = pendingShot.targetX >= gk.x ? -1 : 1;
            }
          }

          if (t >= 1) {
            const shot = pendingShot;
            pendingShot = null;

            if (shot.outcome === 'GOAL') {
              if (shot.team === 'HOME') {
                homeGoals++;
                momentum = Math.max(-1, Math.min(1, momentum + 0.45));
                netRippleAwayTimer = 0.95;
              } else {
                awayGoals++;
                momentum = Math.max(-1, Math.min(1, momentum - 0.45));
                netRippleHomeTimer = 0.95;
              }

              const dir = shot.team === 'HOME' ? 1 : -1;
              ball.z = shot.goalZ + dir * 1.15;
              ball.y = 0.35;
              ball.vx = 0;
              ball.vy = 0;
              ball.vz = 0;

              bannerText = `GOOOL! ${shot.scorerName} (${shot.minute}')`;
              bannerTimer = 2.6;
              crowdExcitement = 1.8;
              const capturedGoalClip = replayBuf.snapshotLast(REPLAY_SECONDS);
              if (capturedGoalClip && capturedGoalClip.frames > 12) {
                savedGoalReplays.push({
                  id: `goal_${shot.minute}_${savedGoalReplays.length}`,
                  minute: shot.minute,
                  scorerName: shot.scorerName,
                  team: shot.team,
                  homeGoals,
                  awayGoals,
                  clip: capturedGoalClip,
                  actorsMeta: actors.map((act) => ({
                    name: act.name,
                    team: act.team,
                    role: act.role,
                    kitHex: act.kitHex,
                    shortsHex: act.shortsHex,
                  })),
                });
              }
              if ((propsRef.current.cameraSettings?.replay ?? true) && spd < 4 && currentMinute < 89) {
                replayClip = capturedGoalClip;
                replayCountdown = 3.4;
              }
              trauma = 0.46;
              hitstopTimer = 0.06;
              soundEngine.playGoalRoar();
              fx?.spawnGoalCelebration(
                shot.goalZ,
                shot.team === 'HOME' ? homeClub.primaryColor : resolvedAwayKitHex,
                shot.team === 'HOME' ? homeClub.secondaryColor : resolvedAwaySecHex,
              );

              for (let ai = 0; ai < actors.length; ai++) {
                const act = actors[ai];
                if (act.team === shot.team) {
                  act.celebrateTimer = 2.2;
                  act.celebrateStyle = act.name === shot.scorerName ? 'KNEE_SLIDE' : 'ARM_JUMP';
                }
              }

              events.push({
                minute: shot.minute,
                type: 'GOAL',
                teamId: shot.team === 'HOME' ? homeClub.id : awayClub.id,
                playerName: shot.scorerName,
                detail: `${shot.scorerName} köşeden ağları sarstı!`,
              });

              possessionTeam = shot.team === 'HOME' ? 'AWAY' : 'HOME';
              carrierIdx = pickKickoffTakerIdx(possessionTeam);
              justKickedOff = true;
              kickoffResetTimer = 0.9;
              passCooldown = 1.05;
              ballInFlightTimer = 0;
              resetCarrierLock();
            } else if (shot.outcome === 'WOODWORK') {
              soundEngine.playPostHit();
              soundEngine.playOoh();
              bannerText = `DİREKTEN DÖNDÜ! (${shot.scorerName})`;
              bannerTimer = 1.7;
              trauma = 0.24;
              const dir = shot.team === 'HOME' ? 1 : -1;
              ball.vx = -Math.sign(shot.targetX || 1) * 7.5;
              ball.vz = -dir * 12.5;
              ball.vy = 3.2;

              events.push({
                minute: shot.minute,
                type: 'WOODWORK',
                teamId: shot.team === 'HOME' ? homeClub.id : awayClub.id,
                playerName: shot.scorerName,
                detail: `${shot.scorerName}'in sert şutu direkte patladı!`,
              });

              possessionTeam = shot.team === 'HOME' ? 'AWAY' : 'HOME';
              carrierIdx = possessionTeam === 'HOME' ? 2 : 13;
              passCooldown = 0.95;
              ballInFlightTimer = 0.45;
              resetCarrierLock();
            } else {
              soundEngine.playKick(1.0);
              if (!shot.isLongRange) soundEngine.playApplause();
              bannerText = shot.isLongRange
                ? `KALECİ RAHAT KONTROL ETTİ! (${actors[shot.gkIdx]?.name ?? 'Kaleci'})`
                : `HARİKA KURTARIŞ! (${actors[shot.gkIdx]?.name ?? 'Kaleci'})`;
              bannerTimer = 1.45;
              const dir = shot.team === 'HOME' ? 1 : -1;
              const gkActor = actors[shot.gkIdx];
              if (gkActor) {
                gkActor.gkActionName = shot.isLongRange ? 'gk_catch_high' : 'gk_parry_low';
                gkActor.gkActionTimer = shot.isLongRange ? 0.65 : 0.55;
              }
              if (shot.isLongRange && gkActor) {
                ball.x = gkActor.x;
                ball.z = gkActor.z;
                ball.vx = 0;
                ball.vz = 0;
                ball.vy = 0;
              } else {
                ball.vx = (rand() - 0.5) * 5.2;
                ball.vz = -dir * 6.5;
                ball.vy = 1.6;
              }

              events.push({
                minute: shot.minute,
                type: 'SAVE',
                teamId: shot.team === 'HOME' ? homeClub.id : awayClub.id,
                playerName: shot.scorerName,
                detail: shot.isLongRange
                  ? `Kaleci ${shot.scorerName}'in uzaktan şutunu rahatça kontrol etti.`
                  : `Kaleci uçarak ${shot.scorerName}'in şutunu çıkardı!`,
              });

              possessionTeam = shot.team === 'HOME' ? 'AWAY' : 'HOME';
              carrierIdx = shot.gkIdx;
              passCooldown = 0.85;
              ballInFlightTimer = shot.isLongRange ? 0.15 : 0.35;
              resetCarrierLock();
            }
          }
        } else {
          if (ballInFlightTimer > 0) {
            ballInFlightTimer = Math.max(0, ballInFlightTimer - simDt);
          }
          const activeBallCarrier =
            kickoffResetTimer <= 0 && ballInFlightTimer <= 0 && !forcedPenalty
              ? actors[carrierIdx]
              : null;

          if (activeBallCarrier && !activeBallCarrier.sentOff) {
            const cAttackDir = activeBallCarrier.team === 'HOME' ? 1 : -1;
            const lead = computeDribbleBallTarget(
              activeBallCarrier.x,
              activeBallCarrier.z,
              activeBallCarrier.vx,
              activeBallCarrier.vz,
              0,
              cAttackDir,
              activeBallCarrier.stridePhase,
              HALF_PITCH_W,
              HALF_PITCH_L
            );
            const synced = stepDribbledBall(
              ball.x,
              ball.z,
              ball.vx,
              ball.vz,
              lead.x,
              lead.z,
              activeBallCarrier.vx,
              activeBallCarrier.vz,
              simDt,
              12.5
            );
            ball.x = synced.x;
            ball.z = synced.z;
            ball.vx = synced.vx;
            ball.vz = synced.vz;
            if (ball.y > BALL_RADIUS + 0.02) {
              ball.y += (BALL_RADIUS - ball.y) * (1 - Math.exp(-12 * simDt));
            } else {
              ball.y = BALL_RADIUS;
            }
            ball.vy = 0;
          } else {
            const subSteps = Math.max(1, Math.ceil(simDt / 0.04));
            const subDt = simDt / subSteps;
            for (let s = 0; s < subSteps; s++) {
              ball.vy -= 19.5 * subDt;
              ball.x += ball.vx * subDt;
              ball.y += ball.vy * subDt;
              ball.z += ball.vz * subDt;

              if (ball.y <= BALL_RADIUS) {
                ball.y = BALL_RADIUS;
                if (Math.abs(ball.vy) > 1.8) {
                  ball.vy = -ball.vy * 0.6;
                } else {
                  ball.vy = 0;
                }
                const friction = Math.exp(-1.75 * subDt);
                ball.vx *= friction;
                ball.vz *= friction;
              }
            }
          }

          if (Math.abs(ball.x) > HALF_PITCH_W * 0.96) {
            ball.x = Math.sign(ball.x) * HALF_PITCH_W * 0.95;
            ball.vx *= -0.5;
          }
          if (Math.abs(ball.z) > HALF_PITCH_L * 0.965) {
            ball.z = Math.sign(ball.z) * HALF_PITCH_L * 0.95;
            ball.vz *= -0.5;
          }
        }

        const speedHoriz = Math.hypot(ball.vx, ball.vz);
        if (speedHoriz > 0.15) {
          _spinAxis.set(ball.vz, 0, -ball.vx).normalize();
          _spinQuat.setFromAxisAngle(_spinAxis, (speedHoriz / BALL_RADIUS) * simDt);
          ballMesh.quaternion.premultiply(_spinQuat);
        }

        ballMesh.position.set(ball.x, ball.y, ball.z);
        ballShadow.position.set(ball.x, 0.025, ball.z);
        const heightDelta = Math.max(0, ball.y - BALL_RADIUS);
        const shadowScale = Math.max(0.38, 1 - heightDelta * 0.1);
        ballShadow.scale.setScalar(shadowScale);
        ballShadowMat.opacity = Math.max(0.16, 0.56 - heightDelta * 0.075);
        fx?.updateBallTrail(ball.x, ball.y, ball.z, Math.hypot(ball.vx, ball.vy, ball.vz), simDt);

        if (possessionTeam === 'HOME') homePossTicks++;
        else awayPossTicks++;

        if (!pendingShot && kickoffResetTimer <= 0) {
          passCooldown -= simDt;
          if (dribbleLockTimer > 0) {
            dribbleLockTimer = Math.max(0, dribbleLockTimer - simDt);
          }
        }
        const aiCarrierNow = actors[carrierIdx];
        const shotWindowOverride =
          !pendingShot &&
          kickoffResetTimer <= 0 &&
          ballInFlightTimer <= 0 &&
          !justKickedOff &&
          !forcedPenalty &&
          hasDribbleTarget &&
          aiCarrierNow &&
          shouldOverrideDribbleForShot({
            carrierX: aiCarrierNow.x,
            carrierZ: aiCarrierNow.z,
            team: aiCarrierNow.team,
            role: aiCarrierNow.role,
            opponents: actors.filter((a) => a.team !== aiCarrierNow.team),
            halfPitchL: HALF_PITCH_L,
          });
        const dribbleLocked =
          !pendingShot &&
          kickoffResetTimer <= 0 &&
          ballInFlightTimer <= 0 &&
          !justKickedOff &&
          !forcedPenalty &&
          hasDribbleTarget &&
          aiCarrierNow &&
          shouldKeepDribbleLock({
            lockTimer: dribbleLockTimer,
            carrierX: aiCarrierNow.x,
            carrierZ: aiCarrierNow.z,
            targetX: dribbleTargetX,
            targetZ: dribbleTargetZ,
            shotWindowOpen: Boolean(shotWindowOverride),
          });
        let aiSteps = 0;
        while (
          !pendingShot &&
          kickoffResetTimer <= 0 &&
          !dribbleLocked &&
          (passCooldown <= 0 || shotWindowOverride) &&
          aiSteps < 6
        ) {
          aiSteps++;
          const carrier = actors[carrierIdx];
          if (!carrier) break;

          const attackDir = carrier.team === 'HOME' ? 1 : -1;
          const teamPower = (carrier.team === 'HOME' ? homeOverall : awayOverall) * (1 - 0.06 * redsCount[carrier.team]);
          const oppPower = (carrier.team === 'HOME' ? awayDefense : homeDefense) * (1 - 0.06 * redsCount[carrier.team === 'HOME' ? 'AWAY' : 'HOME']);

          const actorRefs: AiActorRef[] = actors.map((act, idx) => ({
            idx,
            x: act.x,
            z: act.z,
            role: act.role,
            team: act.team,
            ovr: act.ovr,
            sentOff: act.sentOff,
          }));
          const rawDecision = evaluateCarrierDecision({
            carrier: actorRefs[carrierIdx],
            teammates: actorRefs.filter((a) => a.team === carrier.team),
            opponents: actorRefs.filter((a) => a.team !== carrier.team),
            halfPitchL: HALF_PITCH_L,
            halfPitchW: HALF_PITCH_W,
            justKickedOff,
            forcedPenalty,
            roll: rand(),
          });
          // Prime shooting window overrides dribble hesitation directly into shot prep
          const decision = shotWindowOverride ? { type: 'SHOOT' as const } : rawDecision;

          if (decision.type === 'SHOOT') {
            const goalZ = attackDir * HALF_PITCH_L;
            const distToGoal = Math.hypot(ball.x, goalZ - ball.z);
            const oppGk = actors.find((a) => a.team !== carrier.team && a.role === 'GK');
            const oppGkIdx = actors.findIndex((a) => a.team !== carrier.team && a.role === 'GK');
            const mods = shotModifiers({
              shooterOvr: carrier.ovr,
              shooterCondition: carrier.condition,
              gkRating: oppGk ? oppGk.ovr : null,
              momentum: carrier.team === 'HOME' ? momentum : -momentum,
            });
            const distMod = evaluateShotDistanceModifiers(distToGoal, oppGk?.ovr ?? 75);
            const rawXg = (0.09 + (teamPower - oppPower) * 0.012 + rand() * 0.24) * mods.xgMul * distMod.xgMul;
            const shotXg = forcedPenalty ? PENALTY_XG : THREE.MathUtils.clamp(rawXg, 0.01, distMod.maxXgCap);

            momentum = Math.max(-1, Math.min(1, momentum + (carrier.team === 'HOME' ? 0.05 : -0.05)));
            forcedPenalty = false;
            justKickedOff = false;
            if (carrier.team === 'HOME') {
              homeShots++;
              homeXg += shotXg;
            } else {
              awayShots++;
              awayXg += shotXg;
            }

            resetCarrierLock();
            ballInFlightTimer = 0;
            carrier.dribbleTouchTimer = 0;
            carrier.kickTimer = 0.34;
            carrier.lastKickKind = 'SHOOT';
            soundEngine.playKick(distMod.isLongRange ? 1.15 : 1.3);
            soundEngine.boostCrowdAmbience('SHOT');
            crowdExcitement = distMod.isLongRange ? 0.35 : 0.78;
            fx?.spawnShotRing(ball.x, ball.z, carrier.team === 'HOME' ? '#b7ff4a' : '#fbbf24');
            fx?.spawnTurfBurst(ball.x, ball.z, 6, '#4d7c0f');

            const longRangeBlockedByGk = distMod.isLongRange && rand() < distMod.gkCatchSaveBonus;
            const isGoal = !longRangeBlockedByGk && rand() < shotXg * 0.88 * mods.convMul * distMod.convMul;
            const isPost = !isGoal && !distMod.isLongRange && rand() < 0.22;
            const outcome: PendingShotState['outcome'] = isGoal ? 'GOAL' : isPost ? 'WOODWORK' : 'SAVE';
            const shooterStat = statOf(carrier);
            if (shooterStat) {
              shooterStat.shots++;
              shooterStat.xg += shotXg;
              if (outcome !== 'WOODWORK') shooterStat.onTarget++;
              if (outcome === 'GOAL') shooterStat.goals++;
            }
            if (outcome === 'SAVE' && oppGkIdx >= 0) {
              const gkStat = statOf(actors[oppGkIdx]);
              if (gkStat) gkStat.saves++;
            }
            if (outcome === 'GOAL' && lastPass && lastPass.to === carrier.playerId && lastPass.team === carrier.team && matchSeconds - lastPass.t < 2.5) {
              const assistStat = matchStats.get(lastPass.from);
              if (assistStat) assistStat.assists++;
            }
            shotLog.push({
              minute: currentMinute,
              team: carrier.team,
              x: Math.round(ball.x * 10) / 10,
              z: Math.round(ball.z * 10) / 10,
              xg: Math.round(shotXg * 100) / 100,
              outcome,
              playerId: carrier.playerId,
              name: carrier.name,
            });

            const targetX =
              outcome === 'WOODWORK'
                ? (rand() < 0.5 ? -3.55 : 3.55)
                : outcome === 'GOAL'
                ? (rand() < 0.5 ? -1 : 1) * (1.85 + rand() * 1.35)
                : distMod.isLongRange
                ? (rand() - 0.5) * 1.8
                : (rand() - 0.5) * 3.8;
            const targetY =
              outcome === 'WOODWORK'
                ? 2.28
                : outcome === 'GOAL'
                ? 0.55 + rand() * 1.35
                : distMod.isLongRange
                ? 1.05 + rand() * 0.5
                : 0.75 + rand() * 1.05;

            pendingShot = {
              active: true,
              outcome,
              team: carrier.team,
              scorerName: carrier.name,
              minute: currentMinute,
              startX: ball.x,
              startZ: ball.z,
              targetX,
              targetY,
              goalZ,
              elapsed: 0,
              duration: distMod.flightDurationSec,
              gkIdx: oppGkIdx >= 0 ? oppGkIdx : 0,
              isLongRange: distMod.isLongRange,
            };
            break;
          } else if (decision.type === 'DRIBBLE') {
            justKickedOff = false;
            const tackleRisk = THREE.MathUtils.clamp(0.14 - (teamPower - oppPower) * 0.008, 0.05, 0.24);
            if (rand() < tackleRisk && matchSeconds >= nextFoulAt) {
              doFoul(carrier);
            } else if (rand() < tackleRisk * 0.65) {
              possessionTeam = carrier.team === 'HOME' ? 'AWAY' : 'HOME';
              carrierIdx = pickTargetActor(possessionTeam, -1, true);
              const interceptor = actors[carrierIdx];
              const interceptStat = statOf(interceptor);
              if (interceptStat) interceptStat.defActions++;
              if (interceptor.team === 'HOME') homeDefActs++;
              else awayDefActs++;
              interceptor.tackleTimer = 0.44;
              ball.vx = (interceptor.x - ball.x) * 1.2;
              ball.vz = (interceptor.z - ball.z) * 1.2;
              ball.vy = 0.8;
              ballInFlightTimer = 0.35;
              resetCarrierLock();
              passCooldown = 0.58;
              soundEngine.playKick(0.8);
            } else {
              const dx = decision.targetX - carrier.x;
              const dz = decision.targetZ - carrier.z;
              const dDist = Math.max(2.0, Math.hypot(dx, dz));
              const carryTime = THREE.MathUtils.clamp(dDist / 8.2, 0.34, 0.72);
              dribbleTargetX = decision.targetX;
              dribbleTargetZ = decision.targetZ;
              hasDribbleTarget = true;
              dribbleLockTimer = carryTime;
              // Non-blocking light foot touch animation blended with running gait (no movement freeze)
              carrier.dribbleTouchTimer = 0.2;
              passCooldown = carryTime;
              soundEngine.playKick(0.45);
              break;
            }
          } else {
            const isKickoffPass = decision.type === 'KICKOFF_PASS';
            const passSuccessProb = isKickoffPass
              ? 1.0
              : THREE.MathUtils.clamp(0.78 + (teamPower - oppPower) * 0.012, 0.58, 0.92);
            justKickedOff = false;
            if (rand() < passSuccessProb) {
              carrier.dribbleTouchTimer = 0;
              carrier.kickTimer = 0.24;
              carrier.lastKickKind = 'PASS';
              if (carrier.role === 'GK') {
                const targetAct = actors[decision.targetIdx];
                const distToTarget = targetAct ? Math.hypot(targetAct.x - carrier.x, targetAct.z - carrier.z) : 30;
                carrier.gkActionName = distToTarget > 22 ? 'gk_punt' : 'gk_throw';
                carrier.gkActionTimer = 0.55;
              }
              resetCarrierLock();
              if (carrier.team === 'HOME') homePasses++;
              else awayPasses++;
              const nextIdx = decision.targetIdx;
              const receiver = actors[nextIdx] ?? actors[pickTargetActor(carrier.team, carrierIdx, true)];
              const passerStat = statOf(carrier);
              if (passerStat) {
                passerStat.passes++;
                passerStat.passesOk++;
              }
              lastPass = { team: carrier.team, from: carrier.playerId, to: receiver.playerId, t: matchSeconds };
              const dx = receiver.x - ball.x;
              const dz = receiver.z - ball.z;
              const passDist = Math.hypot(dx, dz);
              const flightTime = THREE.MathUtils.clamp(passDist / 24, 0.38, 0.95);
              const frictionComp = 1.38;
              ball.vx = (dx / flightTime) * frictionComp;
              ball.vz = (dz / flightTime) * frictionComp;
              ball.vy = isKickoffPass ? 0.65 : 1.5 + Math.min(2.8, passDist * 0.055);
              if (ball.vy > 2.6 && rand() < 0.42) {
                receiver.headerTimer = 0.42;
              }
              carrierIdx = actors.indexOf(receiver) >= 0 ? actors.indexOf(receiver) : nextIdx;
              ballInFlightTimer = flightTime * 0.85;
              passCooldown = flightTime * 0.88 + (isKickoffPass ? 0.14 : rand() * 0.18);
              soundEngine.playKick(0.75);
              break;
            } else if (matchSeconds >= nextFoulAt) {
              doFoul(carrier);
            } else {
              possessionTeam = carrier.team === 'HOME' ? 'AWAY' : 'HOME';
              carrierIdx = pickTargetActor(possessionTeam, -1, true);
              const interceptor = actors[carrierIdx];
              const lostPasser = statOf(carrier);
              if (lostPasser) lostPasser.passes++;
              const interceptStat = statOf(interceptor);
              if (interceptStat) interceptStat.defActions++;
              if (interceptor.team === 'HOME') homeDefActs++;
              else awayDefActs++;
              interceptor.tackleTimer = 0.48;
              fx?.spawnTurfBurst(interceptor.x, interceptor.z, 10, '#4d7c0f');
              ball.vx = (interceptor.x - ball.x) * 1.25;
              ball.vz = (interceptor.z - ball.z) * 1.25;
              ball.vy = 1.2;
              ballInFlightTimer = 0.38;
              resetCarrierLock();
              passCooldown = 0.65;
              soundEngine.playKick(0.85);
            }
          }
        }

        if (!justTriggeredHalfTime) {
          // Move & Animate Referee smoothly alongside active play
          const refTx = THREE.MathUtils.clamp(ball.x * 0.45 - 6.8, -HALF_PITCH_W * 0.72, HALF_PITCH_W * 0.72);
          const refTz = THREE.MathUtils.clamp(ball.z * 0.62, -HALF_PITCH_L * 0.68, HALF_PITCH_L * 0.68);
          const rdx = refTx - refState.x;
          const rdz = refTz - refState.z;
          const rdist = Math.hypot(rdx, rdz);
          refState.x = THREE.MathUtils.lerp(refState.x, refTx, Math.min(1, simDt * 3.5));
          refState.z = THREE.MathUtils.lerp(refState.z, refTz, Math.min(1, simDt * 3.5));
          refGroup.position.set(refState.x, 0, refState.z);
          refGroup.rotation.y = Math.atan2(ball.x - refState.x, ball.z - refState.z);
          {
            const moving = rdist > 0.25;
            const rSpeed = Math.min(5, rdist * 3.5);
            let rTarget: Target;
            if (moving) {
              refState.stride += (rSpeed * simDt * Math.PI * 2) / 1.5;
              rTarget = gaitTarget(refState.stride, Math.max(1.8, rSpeed));
            } else {
              rTarget = idleTarget(refState.animT, 0, false);
            }
            refState.animT += dt;
            approachPose(refState.pose, rTarget.pose, rTarget.rate, dt);
            refState.groundY += (groundOffset(refState.pose, rTarget.ground) - refState.groundY) * (1 - Math.exp(-25 * dt));
            applyPoseToRig(refState.parts, refState.pose, refState.groundY);
            if (refState.rig && refState.rigClips) {
              const rClip = moving ? (rSpeed > 3.6 ? 'jog' : 'walk') : 'idle';
              const rScale = moving
                ? Math.max(0.6, Math.min(1.5, rSpeed / (rClip === 'jog' ? 4.2 : 2.1)))
                : 1.0;
              safePlayRigAction(refState.rig, refState.rigClips, rClip, 0.16, { timeScale: rScale });
              refState.rig.setTimeScale(rScale);
              refState.rig.update(Math.min(0.05, dt));
            }
          }

          // Move & Animate 22 Articulated Humanoid Athletes
          const kickoffSupportIdx = kickoffResetTimer > 0 ? pickKickoffSupportIdx(possessionTeam, carrierIdx) : null;
          const koAllPos =
            kickoffResetTimer > 0
              ? resolveKickoffFormation(
                  actors.map((act, idx) => ({
                    idx,
                    baseX: act.baseX,
                    baseZ: act.baseZ,
                    role: act.role,
                    team: act.team,
                    sentOff: act.sentOff,
                  })),
                  possessionTeam,
                  carrierIdx,
                  kickoffSupportIdx,
                  HALF_PITCH_L,
                  HALF_PITCH_W
                )
              : null;

          const homeMates = actors.filter((x) => x.team === 'HOME');
          const awayMates = actors.filter((x) => x.team === 'AWAY');

          for (let i = 0; i < actors.length; i++) {
            const a = actors[i];
            if (a.sentOff) {
              a.group.visible = false;
              a.carrierRing.visible = false;
              a.nameSprite.visible = false;
              continue;
            }
            const isCarrier = !pendingShot && kickoffResetTimer <= 0 && i === carrierIdx;
            a.carrierRing.visible = isCarrier;
            if (isCarrier) {
              const pulse = 1.0 + Math.sin(elapsedTimeSec * 8.5) * 0.1;
              a.carrierRing.scale.setScalar(pulse);
            }
            a.nameSprite.visible = showNames && (isCarrier || a.celebrateTimer > 0);

            if (!a.injured && kickoffResetTimer <= 0) {
              const teamPressing = a.team === 'HOME' ? ht.pressing : at.pressing;
              const drainPerSimSec = computeMatchEnergyDrainPerSimSec({
                role: a.role,
                stamina: a.stamina,
                pressing: teamPressing,
                hasBall: isCarrier,
              });
              a.condition = Math.max(18, a.condition - drainPerSimSec * simDt);
              if (a.team === mySide && injuredIds.length === 0 && a.condition < 50 && rand() < 0.00022 * simDt) {
                a.injured = true;
                injuredIds.push(a.playerId);
                bannerText = `SAKATLANDI: ${a.name} — Değişiklik Önerilir!`;
                bannerTimer = 2.4;
                events.push({
                  minute: currentMinute,
                  type: 'INJURY',
                  teamId: myClubId,
                  playerName: a.name,
                  detail: `${a.name} yüksek yorgunluk nedeniyle sakatlandı! Kenardan değişiklik bekleniyor.`,
                });
              }
            }

            const koTarget = koAllPos ? koAllPos[i] : null;
            let tx: number;
            let tz: number;
            if (koTarget) {
              tx = koTarget.x;
              tz = koTarget.z;
            } else if (isCarrier) {
              if (ballInFlightTimer > 0) {
                tx = THREE.MathUtils.clamp(ball.x + ball.vx * 0.14, -HALF_PITCH_W * 0.94, HALF_PITCH_W * 0.94);
                tz = THREE.MathUtils.clamp(ball.z + ball.vz * 0.14, -HALF_PITCH_L * 0.96, HALF_PITCH_L * 0.96);
              } else if (hasDribbleTarget) {
                tx = THREE.MathUtils.clamp(dribbleTargetX, -HALF_PITCH_W * 0.92, HALF_PITCH_W * 0.92);
                tz = THREE.MathUtils.clamp(dribbleTargetZ, -HALF_PITCH_L * 0.94, HALF_PITCH_L * 0.94);
              } else {
                const cAttackDir = a.team === 'HOME' ? 1 : -1;
                tx = THREE.MathUtils.clamp(a.x * 0.85, -HALF_PITCH_W * 0.82, HALF_PITCH_W * 0.82);
                tz = cAttackDir * (HALF_PITCH_L - 8.5);
              }
            } else {
              const pos = computeTacticalTargetPosition({
                role: a.role,
                team: a.team,
                baseX: a.baseX,
                baseZ: a.baseZ,
                ballX: ball.x,
                ballZ: ball.z,
                teamHasPossession: possessionTeam === a.team,
                teammates: a.team === 'HOME' ? homeMates : awayMates,
                halfPitchL: HALF_PITCH_L,
                halfPitchW: HALF_PITCH_W,
              });
              tx = pos.tx;
              tz = pos.tz;
            }

            const dx = tx - a.x;
            const dz = tz - a.z;
            const dist = Math.hypot(dx, dz);
            // True pro sprint speed scaled for 68x105m FIFA pitch (~7.5 - 9.8 m/s)
            const maxSpd = (a.injured ? 3.1 : 7.5 + (a.ovr - 70) * 0.1) * (a.condition < 55 ? 0.78 : 1.0);
            const isActivelyDribbling = isCarrier && ballInFlightTimer <= 0 && !forcedPenalty;

            if (a.gltfRig && !a.gltfRig.isNamedMultiPartRig) {
              a.gltfRig.mixer.update(dt);
            }

            // Durum → hedef poz. Pozlar sönümlenerek uygulanır: geçişlerde sıçrama olmaz.
            let target: Target;
            if (a.celebrateTimer > 0) {
              a.celebrateTimer = Math.max(0, a.celebrateTimer - dt);
              const damped = dampVelocity2D(a.vx, a.vz, 0, 0, simDt, 8, 6);
              a.vx = damped.vx;
              a.vz = damped.vz;
              target = celebrateTarget(a.celebrateStyle, a.celebrateTimer);
            } else if (a.diveTimer > 0) {
              a.diveTimer = Math.max(0, a.diveTimer - dt);
              const damped = dampVelocity2D(a.vx, a.vz, 0, 0, simDt, 8, 7);
              a.vx = damped.vx;
              a.vz = damped.vz;
              target = diveTarget(1 - a.diveTimer / 0.55, a.diveDir);
            } else if (a.tackleTimer > 0) {
              a.tackleTimer = Math.max(0, a.tackleTimer - dt);
              const damped = dampVelocity2D(a.vx, a.vz, 0, 0, simDt, 8, 5);
              a.vx = damped.vx;
              a.vz = damped.vz;
              a.x = THREE.MathUtils.clamp(a.x + a.vx * simDt * 0.35, -HALF_PITCH_W * 0.96, HALF_PITCH_W * 0.96);
              a.z = THREE.MathUtils.clamp(a.z + a.vz * simDt * 0.35, -HALF_PITCH_L * 0.96, HALF_PITCH_L * 0.96);
              target = tackleTarget(1 - a.tackleTimer / 0.48);
            } else if (a.headerTimer > 0) {
              a.headerTimer = Math.max(0, a.headerTimer - dt);
              const damped = dampVelocity2D(a.vx, a.vz, a.vx * 0.35, a.vz * 0.35, simDt, 8, 5);
              a.vx = damped.vx;
              a.vz = damped.vz;
              a.x = THREE.MathUtils.clamp(a.x + a.vx * simDt * 0.5, -HALF_PITCH_W * 0.96, HALF_PITCH_W * 0.96);
              a.z = THREE.MathUtils.clamp(a.z + a.vz * simDt * 0.5, -HALF_PITCH_L * 0.96, HALF_PITCH_L * 0.96);
              target = headerTarget(1 - a.headerTimer / 0.42);
            } else {
              // Continuous velocity-smoothed movement (carrier never freezes during dribble touches or shot follow-through)
              let targetVx = 0;
              let targetVz = 0;
              if (a.kickTimer > 0) {
                // Smooth inertial follow-through instead of halting dead on kick frame
                targetVx = a.vx * 0.25;
                targetVz = a.vz * 0.25;
              } else if (isActivelyDribbling) {
                // Maintain forward momentum toward goal even if close to the current waypoint
                const dirLen = dist > 0.25 ? dist : 1;
                const carryDirX = dist > 0.25 ? dx / dirLen : 0;
                const carryDirZ = dist > 0.25 ? dz / dirLen : a.team === 'HOME' ? 1 : -1;
                const carrySpeed = maxSpd * 0.94;
                targetVx = carryDirX * carrySpeed;
                targetVz = carryDirZ * carrySpeed;
              } else if (dist > 0.2) {
                const approachScale = Math.min(1, dist / 1.4);
                const desiredSpeed = maxSpd * (0.28 + 0.72 * approachScale);
                targetVx = (dx / dist) * desiredSpeed;
                targetVz = (dz / dist) * desiredSpeed;
              }

              const damped = dampVelocity2D(
                a.vx,
                a.vz,
                targetVx,
                targetVz,
                simDt,
                isCarrier ? 10.5 : 8.5,
                a.kickTimer > 0 ? 4.2 : isCarrier ? 7.2 : 6.2
              );
              a.vx = damped.vx;
              a.vz = damped.vz;
              const stepX = a.vx * simDt;
              const stepZ = a.vz * simDt;
              a.x = THREE.MathUtils.clamp(a.x + stepX, -HALF_PITCH_W * 0.96, HALF_PITCH_W * 0.96);
              a.z = THREE.MathUtils.clamp(a.z + stepZ, -HALF_PITCH_L * 0.96, HALF_PITCH_L * 0.96);

              const moveStep = Math.hypot(stepX, stepZ);
              const curSpeed = Math.hypot(a.vx, a.vz);

              if (curSpeed > 0.45) {
                const moveYaw = Math.atan2(a.vx, a.vz);
                a.group.rotation.y = dampAngle(a.group.rotation.y, moveYaw, isCarrier ? 12 : 10, dt);
                const strideLen = a.injured ? 1.2 : 1.25 + 1.35 * Math.min(1, Math.max(0, (curSpeed - 1) / 7));
                a.stridePhase += (moveStep * Math.PI * 2) / strideLen;
              } else {
                const toBall = Math.atan2(ball.x - a.x, ball.z - a.z);
                a.group.rotation.y = dampAngle(a.group.rotation.y, toBall, 2.5, dt);
              }

              const baseGait =
                curSpeed > 0.45 || isActivelyDribbling
                  ? a.injured
                    ? limpTarget(a.stridePhase)
                    : gaitTarget(a.stridePhase, Math.max(1.8, curSpeed), a.style)
                  : idleTarget(a.animT, angleDiff(Math.atan2(ball.x - a.x, ball.z - a.z), a.group.rotation.y), a.role === 'GK');

              if (a.kickTimer > 0) {
                const kickDt = dt * Math.min(2.2, Math.max(1, spd * 0.55));
                a.kickTimer = Math.max(0, a.kickTimer - kickDt);
                const u = Math.min(1, 1 - a.kickTimer / KICK_DUR);
                const kickPose = kickTarget(u);
                // Smoothly blend follow-through tail back into running stride
                const blendOut = u > 0.65 ? 1 - (u - 0.65) / 0.35 : 1;
                target = blendTargets(baseGait, kickPose, 0.92 * blendOut);
              } else if (a.dribbleTouchTimer > 0) {
                const touchDt = dt * Math.min(2.2, Math.max(1, spd * 0.55));
                a.dribbleTouchTimer = Math.max(0, a.dribbleTouchTimer - touchDt);
                const u = Math.min(1, 1 - a.dribbleTouchTimer / 0.2);
                // Light running dribble tap without breaking stride momentum
                const tapWeight = Math.sin(u * Math.PI) * 0.34;
                target = blendTargets(baseGait, kickTarget(0.28 + u * 0.36), tapWeight);
              } else {
                target = baseGait;
              }
            }
            a.animT += dt;
            approachPose(a.pose, target.pose, target.rate, dt);
            a.groundY += (groundOffset(a.pose, target.ground) - a.groundY) * (1 - Math.exp(-25 * dt));
            applyPoseToRig(a, a.pose, a.groundY);

            if (a.gkActionTimer && a.gkActionTimer > 0) {
              a.gkActionTimer = Math.max(0, a.gkActionTimer - dt);
            }
            if (a.rig && a.rigClips) {
              const actorSpeed = Math.hypot(a.vx, a.vz);
              const spdMul = spd === 4 ? 1.55 : spd === 2 ? 1.28 : 1.0;
              const isKickNow = a.kickTimer > 0;
              const isTackleNow = a.tackleTimer > 0;
              const isHeaderNow = a.headerTimer > 0;
              const isDiveNow = a.diveTimer > 0;
              const isCelebrateNow = a.celebrateTimer > 0;
              const isGkActionNow = Boolean(a.gkActionTimer && a.gkActionTimer > 0 && a.gkActionName);

              // Subtle athletic banking on turns + lean on sprint/injury/fatigue (zero twisted limbs!)
              const curYaw = a.group.rotation.y;
              const yawRate = dt > 0.001 ? angleDiff(curYaw, a.lastYaw ?? curYaw) / dt : 0;
              a.lastYaw = curYaw;
              const targetBank = isDiveNow || isTackleNow ? 0 : THREE.MathUtils.clamp(-yawRate * 0.025, -0.11, 0.11);
              a.rigBank = THREE.MathUtils.lerp(a.rigBank ?? 0, targetBank, Math.min(1, dt * 8));
              a.rig.root.rotation.z = a.rigBank;
              const targetPitch = isCelebrateNow && a.celebrateStyle === 'KNEE_SLIDE'
                ? -0.26
                : a.injured
                  ? 0.09
                  : a.condition < 42 && actorSpeed < 0.8
                    ? 0.08
                    : 0;
              a.rig.root.rotation.x = THREE.MathUtils.lerp(a.rig.root.rotation.x, targetPitch, Math.min(1, dt * 7));

              // Kick up subtle turf dust on slide tackles and sharp sprint cuts
              a.turfCooldown = Math.max(0, (a.turfCooldown ?? 0) - dt);
              if ((isTackleNow && !a.wasTackleActive) || (actorSpeed > 6.5 && Math.abs(yawRate) > 3.2 && a.turfCooldown <= 0)) {
                fx?.spawnTurfBurst(a.x, a.z, isTackleNow ? 9 : 4, '#4d7c0f');
                a.turfCooldown = 0.32;
              }

              // Always prefer anatomically validated native football clips (0.09m ground contact, zero twist)
              if (a.role === 'GK') {
                if (isDiveNow) {
                  safePlayRigAction(
                    a.rig,
                    a.rigClips,
                    a.diveDir < 0 ? 'gk_dive_left' : 'gk_dive_right',
                    0.06,
                    { restart: !a.wasDiveActive, timeScale: 1.15 },
                  );
                } else if (isGkActionNow && a.gkActionName) {
                  safePlayRigAction(
                    a.rig,
                    a.rigClips,
                    a.gkActionName,
                    0.08,
                    { restart: !a.wasGkActionActive, timeScale: 1.1 },
                  );
                } else if (actorSpeed > 0.55) {
                  const s = THREE.MathUtils.clamp((actorSpeed / 2.6) * spdMul, 0.65, 1.85);
                  safePlayRigAction(a.rig, a.rigClips, 'gk_sidestep', 0.14, { timeScale: s });
                  a.rig.setTimeScale(s);
                } else {
                  safePlayRigAction(a.rig, a.rigClips, 'gk_ready', 0.18, { timeScale: 1.0 });
                  a.rig.setTimeScale(1.0);
                }
              } else if (isCelebrateNow) {
                const celebClip = a.celebrateStyle === 'KNEE_SLIDE' ? 'tackle' : 'celebrate';
                safePlayRigAction(
                  a.rig,
                  a.rigClips,
                  celebClip,
                  0.14,
                  { restart: !a.wasCelebrateActive, timeScale: a.celebrateStyle === 'KNEE_SLIDE' ? 0.9 : 1.08 },
                );
              } else if (isTackleNow) {
                safePlayRigAction(a.rig, a.rigClips, 'tackle', 0.08, { restart: !a.wasTackleActive, timeScale: 1.18 });
              } else if (isHeaderNow) {
                safePlayRigAction(a.rig, a.rigClips, 'header', 0.08, { restart: !a.wasHeaderActive, timeScale: 1.12 });
              } else if (isKickNow) {
                safePlayRigAction(
                  a.rig,
                  a.rigClips,
                  a.lastKickKind === 'PASS' ? 'pass' : 'shoot',
                  0.07,
                  { restart: !a.wasKickActive, timeScale: a.lastKickKind === 'PASS' ? 1.25 : 1.18 },
                );
              } else if (isActivelyDribbling && actorSpeed > 0.9) {
                const s = THREE.MathUtils.clamp((actorSpeed / 4.6) * spdMul, 0.72, 1.85);
                safePlayRigAction(a.rig, a.rigClips, 'dribble', 0.12, { timeScale: s });
                a.rig.setTimeScale(s);
              } else if (actorSpeed > 6.0) {
                const s = THREE.MathUtils.clamp((actorSpeed / 7.8) * spdMul, 0.8, 1.95);
                safePlayRigAction(a.rig, a.rigClips, 'sprint', 0.15, { timeScale: s });
                a.rig.setTimeScale(s);
              } else if (actorSpeed > 2.3) {
                const s = THREE.MathUtils.clamp((actorSpeed / 4.6) * spdMul, 0.68, 1.75);
                safePlayRigAction(a.rig, a.rigClips, 'jog', 0.15, { timeScale: s });
                a.rig.setTimeScale(s);
              } else if (actorSpeed > 0.42) {
                const s = THREE.MathUtils.clamp((actorSpeed / 2.2) * spdMul, 0.6, 1.6);
                safePlayRigAction(a.rig, a.rigClips, 'walk', 0.16, { timeScale: s });
                a.rig.setTimeScale(s);
              } else {
                safePlayRigAction(a.rig, a.rigClips, 'idle', 0.2, { timeScale: a.condition < 42 ? 1.35 : 1.0 });
                a.rig.setTimeScale(a.condition < 42 ? 1.35 : 1.0);
              }

              a.wasKickActive = isKickNow;
              a.wasTackleActive = isTackleNow;
              a.wasHeaderActive = isHeaderNow;
              a.wasDiveActive = isDiveNow;
              a.wasCelebrateActive = isCelebrateNow;
              a.wasGkActionActive = isGkActionNow;

              a.rig.update(Math.min(0.05, dt));
            }

            a.group.position.set(a.x, 0, a.z);

            if (frameNo % 6 === 0) {
              recordHeatPoint(a.team === 'HOME' ? heatMaps.home : heatMaps.away, a.x, a.z, HALF_PITCH_W, HALF_PITCH_L, 1);
              if (!heatMaps.byPlayer[a.playerId]) {
                heatMaps.byPlayer[a.playerId] = createEmptyHeatGrid();
              }
              recordHeatPoint(heatMaps.byPlayer[a.playerId], a.x, a.z, HALF_PITCH_W, HALF_PITCH_L, 1);
            }
          }

          const focusActorNow = propsRef.current.focusPlayerId
            ? actors.find((a) => a.playerId === propsRef.current.focusPlayerId && !a.sentOff)
            : null;
          if (focusActorNow) {
            focusRingMesh.visible = true;
            focusRingMesh.position.set(focusActorNow.x, 0.04, focusActorNow.z);
            focusActorNow.nameSprite.visible = showNames;
          } else {
            focusRingMesh.visible = false;
          }

          if (currentMinute !== lastMinuteReported) {
            lastMinuteReported = currentMinute;
            emitSnapshot(currentMinute < 45 ? 'FIRST_HALF' : 'SECOND_HALF');
          }
        }

        if (matchSeconds >= MATCH_DURATION_SIM_SEC) {
          finished = true;
          bannerText = 'MAÇ SONA ERDİ';
          soundEngine.playWhistle(true);
          soundEngine.playCheer();
          emitSnapshot('FULL_TIME');
        }
      }

      // Independent Goal Net Ripple effect ONLY on the scored end
      const activeNets = glbGoals ? glbGoals.netGroups : stadium?.goalNetGroups;
      if (activeNets) {
        if (netRippleHomeTimer > 0) {
          netRippleHomeTimer = Math.max(0, netRippleHomeTimer - dt);
          const sZ = 1 + Math.sin(netRippleHomeTimer * 26) * 0.14 * netRippleHomeTimer;
          activeNets[0]?.scale.set(1, 1, sZ);
        } else {
          activeNets[0]?.scale.set(1, 1, 1);
        }
        if (netRippleAwayTimer > 0) {
          netRippleAwayTimer = Math.max(0, netRippleAwayTimer - dt);
          const sZ = 1 + Math.sin(netRippleAwayTimer * 26) * 0.14 * netRippleAwayTimer;
          activeNets[1]?.scale.set(1, 1, sZ);
        } else {
          activeNets[1]?.scale.set(1, 1, 1);
        }
      }

      // Sync real-time 2D Radar Telemetry
      sync2DTelemetry();

      // Corner flags, LED ad & ribbon scroll, touchline manager & warming-up subs
      const tAnim = elapsedTimeSec;
      if (glbProps) {
        for (let cf = 0; cf < glbProps.flagGroups.length; cf++) {
          glbProps.flagGroups[cf].rotation.y = Math.sin(tAnim * 4.5 + cf) * 0.18;
        }
      } else if (stadium) {
        for (let cf = 0; cf < stadium.cornerFlags.length; cf++) {
          stadium.cornerFlags[cf].rotation.y = Math.sin(tAnim * 4.5 + cf) * 0.28;
        }
      }
      if (glbStadium) {
        const pulse = 0.18 + crowdExcitement * 0.28;
        for (let ai = 0; ai < glbStadium.adMaterials.length; ai++) {
          glbStadium.adMaterials[ai].emissiveIntensity = pulse;
        }
      } else if (stadium) {
        stadium.ledTex.offset.x = (tAnim * 0.08) % 1;
        stadium.ribbonTex.offset.x = (tAnim * 0.04) % 1;
        stadium.adMat.emissiveIntensity = 0.45 + crowdExcitement * 0.5;
      }

      managerGroup.position.z = -9.5 + Math.sin(tAnim * 0.9) * 1.6;
      awayManagerGroup.position.z = 9.5 + Math.cos(tAnim * 0.78) * 1.4;
      managerHuman.armRPivot.rotation.x = -0.45 - Math.abs(Math.sin(tAnim * 2.4)) * 0.7;
      if (homeGlbManager || awayGlbManager) {
        const clampedDt = Math.min(0.05, dt);
        homeGlbManager?.update(clampedDt);
        awayGlbManager?.update(clampedDt);
      } else if (managerRig && managerRigClips) {
        safePlayRigAction(managerRig, managerRigClips, 'walk', 0.25, { timeScale: 0.78 });
        managerRig.update(Math.min(0.05, dt));
      }

      for (let wIdx = 0; wIdx < warmupSubs.length; wIdx++) {
        const ws = warmupSubs[wIdx];
        const prevZ = ws.group.position.z;
        const nextZ = ws.baseZ + Math.sin(tAnim * 1.45 + ws.phase) * 2.4;
        const velZ = nextZ - prevZ;
        ws.group.position.z = nextZ;
        if (Math.abs(velZ) > 0.002) {
          const targetSubYaw = velZ >= 0 ? 0 : Math.PI;
          ws.group.rotation.y = dampAngle(ws.group.rotation.y, targetSubYaw, 8, Math.min(0.05, dt));
        }
        if (subRigs[wIdx]) {
          // Rigged subs already have authentic hip bounce in native 'jog' clip
          ws.group.position.y = 0;
          subRigs[wIdx].rig.setTimeScale(0.85 + wIdx * 0.06);
          subRigs[wIdx].rig.update(Math.min(0.05, dt));
        } else {
          ws.group.position.y = Math.abs(Math.sin(tAnim * 6.5 + ws.phase)) * 0.09;
          const wSwing = Math.sin(tAnim * 7.2 + ws.phase);
          ws.parts.thighLPivot.rotation.x = wSwing * 0.55;
          ws.parts.thighRPivot.rotation.x = -wSwing * 0.55;
        }
      }

      // Advance zero-GC broadcast VFX particles, shockwave ring & pass-target indicator
      if (fx) {
        fx.updateParticles(dt);
        const recv = ballInFlightTimer > 0 && carrierIdx >= 0 ? actors[carrierIdx] : null;
        fx.updatePassTargetRing(
          Boolean(recv && !pendingShot && !replay),
          recv?.x ?? 0,
          recv?.z ?? 0,
          recv?.team === 'HOME' ? '#b7ff4a' : '#38bdf8',
          tAnim,
        );
      }

      // InstancedMesh 3D Seated Spectator Crowd Wave Animation (bolted seats stay still, fans jump on excitement!)
      crowdExcitement = THREE.MathUtils.damp(crowdExcitement, 0, 1.4, dt);
      if (stadium && crowdExcitement > 0.04 && frameNo % crowdStride === 0) {
        const waveAmp = 0.08 + crowdExcitement * 0.36;
        const { torsoMesh, headMesh, entries } = stadium.crowdGroup;
        for (let i = 0; i < entries.length; i++) {
          const bp = entries[i];
          const bounce = Math.abs(Math.sin(tAnim * (3.2 + crowdExcitement * 4) + bp.phase)) * waveAmp;
          _dummy.position.set(bp.x, bp.y + bounce, bp.z);
          _dummy.rotation.set(0, bp.rotY, 0);
          _dummy.scale.setScalar(bp.scale);
          _dummy.updateMatrix();
          torsoMesh.setMatrixAt(i, _dummy.matrix);

          _dummy.position.set(bp.x, bp.y + bounce + 0.58 * bp.scale, bp.z);
          _dummy.updateMatrix();
          headMesh.setMatrixAt(i, _dummy.matrix);
        }
        torsoMesh.instanceMatrix.needsUpdate = true;
        headMesh.instanceMatrix.needsUpdate = true;
      }

      if (!replay && !isPaused && !finished && hitstopTimer <= 0) recordReplayFrame(dt);

      // Kamera: kurgu → hedef konum/bakış → uzaklık ve FOV ayarı → sönümlü takip (bakış noktası da yumuşatılır).
      const cs = propsRef.current.cameraSettings ?? DEFAULT_CAMERA_SETTINGS;
      const carrierActor = carrierIdx >= 0 ? actors[carrierIdx] : null;
      const focusFollowActor =
        camMode === 'follow' && propsRef.current.focusPlayerId
          ? actors.find((a) => a.playerId === propsRef.current.focusPlayerId && !a.sentOff) ?? carrierActor
          : carrierActor;
      const effMode =
        replay
          ? 'sideline'
          : camMode === 'auto'
          ? director.pick({ pendingShot: pendingShot !== null, celebrating: actors.some((x) => x.celebrateTimer > 0) }, elapsedTimeSec)
          : camMode;
      const rig = applyDistance(
        cameraRig(effMode, {
          ball: replay ? { x: replayFrame[1], z: replayFrame[3] } : ball,
          carrier: focusFollowActor
            ? { x: focusFollowActor.x, z: focusFollowActor.z, vx: focusFollowActor.vx, vz: focusFollowActor.vz }
            : null,
          t: elapsedTimeSec,
          halfW: HALF_PITCH_W,
          halfL: HALF_PITCH_L,
        }),
        replay ? cs.distance * 0.85 : cs.distance
      );
      _camTargetPos.set(rig.pos[0], rig.pos[1], rig.pos[2]);
      _camLookTarget.set(rig.look[0], rig.look[1], rig.look[2]);
      if (!camInit) {
        camInit = true;
        _camLookSmooth.copy(_camLookTarget);
      }
      camera.position.lerp(_camTargetPos, 1 - Math.exp(-posRate(cs.smoothing) * dt));
      _camLookSmooth.lerp(_camLookTarget, 1 - Math.exp(-lookRate(cs.smoothing) * dt));
      const desiredFov = cs.fov + (pendingShot ? 2.2 : Math.hypot(ball.vx, ball.vz) > 21 ? 1.4 : 0);
      if (Math.abs(camera.fov - desiredFov) > 0.05) {
        camera.fov += (desiredFov - camera.fov) * (1 - Math.exp(-5.5 * dt));
        camera.updateProjectionMatrix();
      }
      _v1.copy(_camLookSmooth);
      if (trauma > 0.01) {
        trauma = Math.max(0, trauma - dt * 1.4);
        if (cs.shake) {
          const shake = trauma * trauma * 0.95;
          _v1.x += (vfx() - 0.5) * shake;
          _v1.y += (vfx() - 0.5) * shake;
        }
      }
      camera.lookAt(_v1);

      if (renderer && !propsRef.current.hidden2D) {
        try {
          renderer.render(scene, camera);
        } catch {
          disposeStudioRenderer(renderer, container);
          renderer = null;
          propsRef.current.onWebGLUnavailable?.();
        }
      }

      if (renderer && !propsRef.current.hidden2D && isSoftwareGl) {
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
      const w = container.clientWidth || 1280;
      const h = container.clientHeight || 720;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer?.setSize(w, h);
    };
    window.addEventListener('resize', onResize);

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      window.removeEventListener('resize', onResize);
      soundEngine.stopCrowdAmbience();

      pitchMap.dispose();
      pitchBump.dispose();
      pitchRough.dispose();
      pitchGeo.dispose();
      pitchMat.dispose();
      stadium?.dispose();
      fx?.dispose();
      glbStadium?.dispose();
      glbGoals?.dispose();
      glbProps?.dispose();
      cc0Turf?.dispose();
      actors.forEach((a) => a.rig?.dispose());
      refState.rig?.dispose();
      managerRig?.dispose();
      homeGlbManager?.dispose();
      awayGlbManager?.dispose();
      subRigs.forEach((s) => s.rig.dispose());
      humanGeos.dispose();
      ballMap.dispose();
      ballBump.dispose();
      ballGeo.dispose();
      ballMat.dispose();
      ballShadowGeo.dispose();
      focusRingMesh.geometry.dispose();
      extraMaterials.forEach((m) => m.dispose());
      extraTextures.forEach((t) => t.dispose());
      envTex?.dispose();
      disposeStudioRenderer(renderer, container);
      container.removeEventListener('pointerdown', skipReplayOnTap);
      fpsEl?.remove();
    };
  }, [homeClub.id, awayClub.id, crowdDensity, gltfModelUrl]);

  return <div ref={mountRef} data-testid="match-3d-canvas" className="absolute inset-0 w-full h-full" />;
});
