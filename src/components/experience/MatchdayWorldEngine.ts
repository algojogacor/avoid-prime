import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import {
  CHARACTER_3D_ORDER,
  CHARACTER_3D_SPECS,
  DIVISION_3D_LINEUPS,
  WORLD_3D_ASSETS,
  type ExperienceBeatId,
  type Playable3DDivisionId,
} from '@/data/experience';
import type { CharacterKey } from '@/types/roster';

export type InspectCameraPreset = 'full' | 'closeup' | 'side' | 'reset';

export interface LoadProgressSnapshot {
  readonly stage: 'initial' | 'streaming' | 'ready';
  readonly loadedCount: number;
  readonly totalInitialCount: number;
  readonly percent: number;
  readonly currentLabel: string;
  readonly loadedCharacters: readonly CharacterKey[];
}

export interface EngineCallbacks {
  readonly onProgress: (snapshot: LoadProgressSnapshot) => void;
  readonly onInitialReady: () => void;
  readonly onCharacterSelect: (characterKey: CharacterKey) => void;
  readonly onContextLost: () => void;
  readonly onFatalError: (message: string) => void;
  readonly onFpsSample?: (fps: number) => void;
}

interface LoadedCharacterRig {
  readonly key: CharacterKey;
  readonly group: THREE.Group;
  readonly mixer: THREE.AnimationMixer | null;
  readonly action: THREE.AnimationAction | null;
  readonly basePosition: THREE.Vector3;
  readonly baseRotationY: number;
}

interface CameraPose {
  readonly position: THREE.Vector3;
  readonly target: THREE.Vector3;
}

const BEAT_CAMERAS_DESKTOP: Readonly<Record<ExperienceBeatId, CameraPose>> = {
  tunnel: {
    position: new THREE.Vector3(0, 2.05, 6.4),
    target: new THREE.Vector3(0, 1.05, -0.2),
  },
  squad: {
    position: new THREE.Vector3(0, 2.45, 9.6),
    target: new THREE.Vector3(0, 1.05, 0.1),
  },
  honours: {
    position: new THREE.Vector3(4.6, 2.05, 3.3),
    target: new THREE.Vector3(11.6, 1.85, -3.6),
  },
  archive: {
    position: new THREE.Vector3(0, 3.3, -1.6),
    target: new THREE.Vector3(0, 3.4, -12.2),
  },
  community: {
    position: new THREE.Vector3(-3.8, 1.65, 9.2),
    target: new THREE.Vector3(-0.6, 1.15, 0.2),
  },
};

const TUNNEL_START_POSE: CameraPose = {
  position: new THREE.Vector3(0, 2.5, 13.8),
  target: new THREE.Vector3(0, 1.1, -1.5),
};

function createArchivalPlaqueTexture(options: {
  readonly placement: string;
  readonly title: string;
  readonly subtitle: string;
  readonly footer: string;
  readonly accentHex: string;
}): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 768;
  canvas.height = 1024;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    // Obsidian slate plate
    ctx.fillStyle = '#12151B';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Subtle diagonal architectural sheen
    const grad = ctx.createLinearGradient(0, 0, canvas.width, canvas.height);
    grad.addColorStop(0, 'rgba(255,255,255,0.05)');
    grad.addColorStop(0.5, 'rgba(255,255,255,0.00)');
    grad.addColorStop(1, 'rgba(0,0,0,0.28)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Outer metallic border & hairline inner frame
    ctx.strokeStyle = options.accentHex;
    ctx.lineWidth = 10;
    ctx.strokeRect(24, 24, canvas.width - 48, canvas.height - 48);

    ctx.strokeStyle = 'rgba(242, 239, 233, 0.16)';
    ctx.lineWidth = 2;
    ctx.strokeRect(48, 48, canvas.width - 96, canvas.height - 96);

    // Top bar accent
    ctx.fillStyle = options.accentHex;
    ctx.fillRect(96, 118, 120, 8);

    // Club header
    ctx.fillStyle = '#A39E95';
    ctx.font = '700 28px "Barlow Condensed", "Arial Narrow", sans-serif';
    ctx.fillText('AVOID CITY · ARSIP PRESTASI PRIME', 96, 174);

    // Placement numeral/title
    ctx.fillStyle = options.accentHex;
    ctx.font = '700 84px "Chakra Petch", sans-serif';
    ctx.fillText(options.placement, 96, 320);

    // Tournament Name
    ctx.fillStyle = '#F2EFE9';
    ctx.font = '700 94px "Chakra Petch", sans-serif';
    ctx.fillText(options.title, 96, 446);

    // Divider
    ctx.fillStyle = 'rgba(242, 239, 233, 0.22)';
    ctx.fillRect(96, 496, canvas.width - 192, 2);

    // Subtitle
    ctx.fillStyle = '#C2BEB6';
    ctx.font = '600 34px "Barlow", sans-serif';
    ctx.fillText(options.subtitle, 96, 566);

    // Honest archival footer
    ctx.fillStyle = '#A39E95';
    ctx.font = '500 28px "Barlow", sans-serif';
    ctx.fillText(options.footer, 96, 860);
    ctx.fillText('AVOID CITY · SECOND WAVE · FLASH PEAK', 96, 910);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

function createScoreboardCanvasTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 1280;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#0F1218';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Top amber bar
    ctx.fillStyle = '#F5A623';
    ctx.fillRect(0, 0, canvas.width, 10);

    // Border
    ctx.strokeStyle = '#2A303B';
    ctx.lineWidth = 4;
    ctx.strokeRect(18, 22, canvas.width - 36, canvas.height - 40);

    ctx.fillStyle = '#F7B94B';
    ctx.font = '700 30px "Barlow Condensed", sans-serif';
    ctx.fillText('AVOID CITY · MATCHDAY & TOURNAMENT S1 HUB', 64, 90);

    ctx.fillStyle = '#F2EFE9';
    ctx.font = '700 112px "Chakra Petch", sans-serif';
    ctx.fillText('16W  1D  2L', 64, 236);

    ctx.fillStyle = '#34D399';
    ctx.font = '700 38px "Barlow Condensed", sans-serif';
    ctx.fillText('PRIME 84% WIN RATE · IMPACT 6W-0L (100%)', 64, 314);

    ctx.fillStyle = '#C2BEB6';
    ctx.font = '600 28px "Barlow Condensed", sans-serif';
    ctx.fillText(
      'TURNAMEN S1: 6 / 24 TIM TERISI · PRIZEPOOL RP 300.000 · INFINITY S2 CHAMPION',
      64,
      392
    );

    // Right side summary blocks (Prime 15-opponent results)
    const pills: readonly [string, 'W' | 'D' | 'L'][] = [
      ['W', 'W'], ['W', 'W'], ['W', 'W'], ['D', 'D'], ['W', 'W'], ['L', 'L'],
      ['W', 'W'], ['W', 'W'], ['L', 'L'], ['W', 'W'], ['W', 'W'], ['W', 'W'],
    ];
    pills.forEach(([label, outcome], idx) => {
      const col = idx % 6;
      const row = Math.floor(idx / 6);
      const x = 860 + col * 62;
      const y = 148 + row * 68;
      ctx.fillStyle = outcome === 'W' ? '#112820' : outcome === 'D' ? '#2A2113' : '#2B1616';
      ctx.fillRect(x, y, 50, 52);
      ctx.strokeStyle = outcome === 'W' ? '#34D399' : outcome === 'D' ? '#F7B94B' : '#F58478';
      ctx.lineWidth = 2;
      ctx.strokeRect(x, y, 50, 52);
      ctx.fillStyle = outcome === 'W' ? '#34D399' : outcome === 'D' ? '#F7B94B' : '#F58478';
      ctx.font = '700 28px "Barlow Condensed", sans-serif';
      ctx.fillText(label, x + (outcome === 'W' ? 14 : 18), y + 36);
    });
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

export class MatchdayWorldEngine {
  private readonly container: HTMLElement;
  private readonly callbacks: EngineCallbacks;
  private readonly reducedMotion: boolean;

  private renderer: THREE.WebGLRenderer;
  private scene: THREE.Scene;
  private camera: THREE.PerspectiveCamera;
  private controls: OrbitControls;
  private readonly gltfLoader = new GLTFLoader();
  private readonly texLoader = new THREE.TextureLoader();

  private readonly characterRigs = new Map<CharacterKey, LoadedCharacterRig>();
  private readonly loadingChars = new Set<CharacterKey>();
  private footballGroup: THREE.Group | null = null;
  private activeRingMesh: THREE.Mesh | null = null;
  private dustPoints: THREE.Points | null = null;
  private inspectSpotlight: THREE.SpotLight | null = null;
  private inspectSpotTarget: THREE.Object3D | null = null;

  private activeBeat: ExperienceBeatId = 'tunnel';
  private activeDivision: Playable3DDivisionId = 'prime';
  private inspectedCharacter: CharacterKey | null = null;
  private animationsPaused = false;
  private introActive = false;
  private introElapsed = 0;
  private readonly introDuration = 2.1;

  // Smooth camera transition state
  private transitionActive = false;
  private transitionElapsed = 0;
  private transitionDuration = 0.85;
  private camStartPos = new THREE.Vector3();
  private camEndPos = new THREE.Vector3();
  private targetStart = new THREE.Vector3();
  private targetEnd = new THREE.Vector3();

  // Pointer raycast for clicking 3D players
  private readonly raycaster = new THREE.Raycaster();
  private readonly pointerNdc = new THREE.Vector2();
  private pointerDownPos = { x: 0, y: 0 };

  // Lifecycle & performance monitoring
  private rafId: number | null = null;
  private disposed = false;
  private tabHidden = false;
  private lastFrameTime = 0;
  private fpsFrames = 0;
  private fpsWindowStart = 0;
  private resizeObserver: ResizeObserver | null = null;

  public constructor(
    container: HTMLElement,
    initialBeat: ExperienceBeatId,
    reducedMotion: boolean,
    callbacks: EngineCallbacks
  ) {
    this.container = container;
    this.activeBeat = initialBeat;
    this.reducedMotion = reducedMotion;
    this.animationsPaused = reducedMotion;
    this.callbacks = callbacks;

    const width = Math.max(container.clientWidth, 320);
    const height = Math.max(container.clientHeight, 320);
    const isMobile = width < 768;

    this.renderer = new THREE.WebGLRenderer({
      antialias: true,
      powerPreference: 'high-performance',
      alpha: false,
    });
    this.renderer.setSize(width, height);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, isMobile ? 1.5 : 2));
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.12;
    this.renderer.shadowMap.enabled = false; // Soft contact discs avoid expensive shadow-map overhead on mobile
    this.renderer.domElement.style.display = 'block';
    this.renderer.domElement.style.width = '100%';
    this.renderer.domElement.style.height = '100%';
    this.renderer.domElement.setAttribute(
      'aria-label',
      'Kanvas interaktif 3D AVOID Prime Matchday World'
    );
    container.appendChild(this.renderer.domElement);

    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color('#0D0F12');
    this.scene.fog = new THREE.FogExp2('#0D0F12', 0.026);

    this.camera = new THREE.PerspectiveCamera(
      isMobile ? 46 : 36,
      width / height,
      0.1,
      120
    );

    this.controls = new OrbitControls(this.camera, this.renderer.domElement);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.08;
    this.controls.enablePan = false;
    this.controls.minPolarAngle = Math.PI * 0.18;
    this.controls.maxPolarAngle = Math.PI * 0.49;
    this.controls.minDistance = 1.8;
    this.controls.maxDistance = 5.4;
    this.controls.enabled = false; // Enabled deliberately during Player Inspection

    this.setupLighting();
    this.buildArenaArchitecture();
    this.bindEvents();
    this.applyBeatCameraImmediate(initialBeat);
    this.startLoop();
    void this.loadWorldProgressive();
  }

  private setupLighting(): void {
    const hemi = new THREE.HemisphereLight('#E8EDF5', '#1F1B15', 1.05);
    this.scene.add(hemi);

    const key = new THREE.DirectionalLight('#FFF3E0', 2.05);
    key.position.set(5, 9, 8);
    this.scene.add(key);

    const fill = new THREE.DirectionalLight('#9BB4D4', 0.65);
    fill.position.set(-8, 6, 4);
    this.scene.add(fill);

    // Signature AVOID Prime warm amber stadium rim light
    const rim = new THREE.DirectionalLight('#F5A623', 1.45);
    rim.position.set(-4, 5.5, -7);
    this.scene.add(rim);

    // Dedicated inspection spotlight that tracks active character
    this.inspectSpotTarget = new THREE.Object3D();
    this.inspectSpotTarget.position.set(0, 1.0, 0);
    this.scene.add(this.inspectSpotTarget);

    this.inspectSpotlight = new THREE.SpotLight('#FFD27D', 0, 16, Math.PI * 0.24, 0.65, 1.2);
    this.inspectSpotlight.position.set(0, 5.5, 3.2);
    this.inspectSpotlight.target = this.inspectSpotTarget;
    this.scene.add(this.inspectSpotlight);
  }

  private buildArenaArchitecture(): void {
    // 1. Regulation Pitch Turf textured with authentic Flash Peak TEX_Grass01_CA
    const grassTex = this.texLoader.load(WORLD_3D_ASSETS.pantaiGrass);
    grassTex.colorSpace = THREE.SRGBColorSpace;
    grassTex.wrapS = THREE.RepeatWrapping;
    grassTex.wrapT = THREE.RepeatWrapping;
    grassTex.repeat.set(9, 7);

    const pitchGeo = new THREE.PlaneGeometry(34, 26);
    const pitchMat = new THREE.MeshStandardMaterial({
      map: grassTex,
      color: '#465448', // Grounded twilight stadium tone matching warm obsidian palette
      roughness: 0.92,
      metalness: 0.02,
    });
    const pitch = new THREE.Mesh(pitchGeo, pitchMat);
    pitch.rotation.x = -Math.PI / 2;
    this.scene.add(pitch);

    // 2. Concrete perimeter apron using authentic Marrakech street-court texture
    const courtTex = this.texLoader.load(WORLD_3D_ASSETS.pantaiFloor);
    courtTex.colorSpace = THREE.SRGBColorSpace;
    courtTex.wrapS = THREE.RepeatWrapping;
    courtTex.wrapT = THREE.RepeatWrapping;
    courtTex.repeat.set(16, 16);

    const apron = new THREE.Mesh(
      new THREE.PlaneGeometry(80, 80),
      new THREE.MeshStandardMaterial({
        map: courtTex,
        color: '#20242B',
        roughness: 0.9,
        metalness: 0.08,
      })
    );
    apron.rotation.x = -Math.PI / 2;
    apron.position.y = -0.02;
    this.scene.add(apron);

    // 3. Crisp Chalk Pitch Markings (center circle, halfway line, touchline rectangle)
    const chalkMat = new THREE.MeshBasicMaterial({
      color: '#EAE5DC',
      transparent: true,
      opacity: 0.32,
    });
    const centerRing = new THREE.Mesh(new THREE.RingGeometry(2.65, 2.74, 64), chalkMat);
    centerRing.rotation.x = -Math.PI / 2;
    centerRing.position.set(0, 0.008, 0.6);
    this.scene.add(centerRing);

    const halfLine = new THREE.Mesh(new THREE.PlaneGeometry(32, 0.08), chalkMat);
    halfLine.rotation.x = -Math.PI / 2;
    halfLine.position.set(0, 0.008, 0.6);
    this.scene.add(halfLine);

    // 4. Authentic Flash Peak VFX Floor Ring under Center / Active Character
    const ringTex = this.texLoader.load(WORLD_3D_ASSETS.vfxGoalRing);
    ringTex.colorSpace = THREE.SRGBColorSpace;
    this.activeRingMesh = new THREE.Mesh(
      new THREE.RingGeometry(0.55, 1.05, 48),
      new THREE.MeshBasicMaterial({
        map: ringTex,
        color: '#F5A623',
        transparent: true,
        opacity: 0.62,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        side: THREE.DoubleSide,
      })
    );
    this.activeRingMesh.rotation.x = -Math.PI / 2;
    this.activeRingMesh.position.set(0, 0.015, -0.35);
    this.scene.add(this.activeRingMesh);

    // 5. Heritage Wall (Origin Zone — West Wing) featuring authentic Marrakech mural + Lobby art
    const originGroup = new THREE.Group();
    originGroup.position.set(-12.2, 0, -4.0);
    originGroup.rotation.y = Math.PI * 0.28;

    const wallBacking = new THREE.Mesh(
      new THREE.BoxGeometry(7.2, 4.0, 0.35),
      new THREE.MeshStandardMaterial({ color: '#151920', roughness: 0.85, metalness: 0.15 })
    );
    wallBacking.position.y = 2.0;
    originGroup.add(wallBacking);

    const muralTex = this.texLoader.load(WORLD_3D_ASSETS.marrakechMural);
    muralTex.colorSpace = THREE.SRGBColorSpace;
    const muralPlane = new THREE.Mesh(
      new THREE.PlaneGeometry(6.6, 3.2),
      new THREE.MeshStandardMaterial({
        map: muralTex,
        roughness: 0.72,
        metalness: 0.06,
      })
    );
    muralPlane.position.set(0, 2.05, 0.19);
    originGroup.add(muralPlane);

    const goldBar = new THREE.Mesh(
      new THREE.BoxGeometry(6.6, 0.08, 0.08),
      new THREE.MeshBasicMaterial({ color: '#F5A623' })
    );
    goldBar.position.set(0, 3.74, 0.19);
    originGroup.add(goldBar);
    this.scene.add(originGroup);

    // 6. Honours Gallery (East Wing) — Two bespoke architectural typographic plaques (NO fake 3D trophies!)
    const honoursGroup = new THREE.Group();
    honoursGroup.position.set(12.2, 0, -4.0);
    honoursGroup.rotation.y = -Math.PI * 0.28;

    const plaqueSpecs = [
      {
        x: -2.4,
        placement: 'JUARA 1',
        title: 'INFINITY S2',
        subtitle: '04-12-2026 · 2-0 vs Luminous (6-3, 5-4)',
        footer: 'Back-to-Back Champion Flash Peak',
        accentHex: '#F5A623',
      },
      {
        x: 0,
        placement: 'JUARA 1',
        title: 'INFINITY S1',
        subtitle: '15-11-2026 · Gelar Juara Perdana',
        footer: 'Dokumentasi Live Leozeo Gaming',
        accentHex: '#F5A623',
      },
      {
        x: 2.4,
        placement: 'JUARA 2',
        title: 'ONELIGA S1',
        subtitle: '19-10-2026 · Podium Perdana',
        footer: 'Arsip Turnamen Second Wave',
        accentHex: '#CBD5E1',
      },
    ];
    for (const ps of plaqueSpecs) {
      const pedestal = new THREE.Mesh(
        new THREE.BoxGeometry(2.15, 0.45, 0.7),
        new THREE.MeshStandardMaterial({ color: '#181C23', roughness: 0.7, metalness: 0.25 })
      );
      pedestal.position.set(ps.x, 0.225, 0);
      honoursGroup.add(pedestal);

      const slab = new THREE.Mesh(
        new THREE.BoxGeometry(1.98, 2.75, 0.18),
        new THREE.MeshStandardMaterial({ color: '#101318', roughness: 0.55, metalness: 0.35 })
      );
      slab.position.set(ps.x, 1.85, 0);
      honoursGroup.add(slab);

      const faceTex = createArchivalPlaqueTexture(ps);
      const face = new THREE.Mesh(
        new THREE.PlaneGeometry(1.86, 2.6),
        new THREE.MeshStandardMaterial({
          map: faceTex,
          roughness: 0.45,
          metalness: 0.18,
        })
      );
      face.position.set(ps.x, 1.85, 0.1);
      honoursGroup.add(face);
    }
    this.scene.add(honoursGroup);

    // 7. Matchday Stadium Scoreboard Wall (North Backstage)
    const boardGroup = new THREE.Group();
    boardGroup.position.set(0, 0, -12.6);

    const frame = new THREE.Mesh(
      new THREE.BoxGeometry(11.8, 5.2, 0.6),
      new THREE.MeshStandardMaterial({ color: '#13161B', roughness: 0.7, metalness: 0.3 })
    );
    frame.position.y = 3.6;
    boardGroup.add(frame);

    const sbTex = createScoreboardCanvasTexture();
    const sbFace = new THREE.Mesh(
      new THREE.PlaneGeometry(11.1, 4.44),
      new THREE.MeshStandardMaterial({
        map: sbTex,
        emissiveMap: sbTex,
        emissive: new THREE.Color('#ffffff'),
        emissiveIntensity: 0.35,
        roughness: 0.35,
        metalness: 0.1,
      })
    );
    sbFace.position.set(0, 3.6, 0.32);
    boardGroup.add(sbFace);

    // Twin architectural floodlight pylons flanking the scoreboard
    const pylonMat = new THREE.MeshStandardMaterial({ color: '#1C212A', roughness: 0.6, metalness: 0.45 });
    const lampMat = new THREE.MeshBasicMaterial({ color: '#FFE4A8' });
    for (const px of [-7.8, 7.8]) {
      const pylon = new THREE.Mesh(new THREE.BoxGeometry(0.45, 9.5, 0.45), pylonMat);
      pylon.position.set(px, 4.75, 0);
      boardGroup.add(pylon);

      const lamp = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.35, 0.25), lampMat);
      lamp.position.set(px, 9.2, 0.25);
      boardGroup.add(lamp);
    }
    this.scene.add(boardGroup);

    // 8. Authentic Flash Peak Dugout Backdrop (South-West Community Zone)
    const dugoutTex = this.texLoader.load(WORLD_3D_ASSETS.bgDugout);
    dugoutTex.colorSpace = THREE.SRGBColorSpace;
    const dugoutPanel = new THREE.Mesh(
      new THREE.PlaneGeometry(8.5, 4.25),
      new THREE.MeshStandardMaterial({
        map: dugoutTex,
        roughness: 0.78,
        metalness: 0.05,
      })
    );
    dugoutPanel.position.set(-10.2, 2.2, 8.2);
    dugoutPanel.rotation.y = Math.PI * 0.72;
    this.scene.add(dugoutPanel);

    // 9. Restrained Atmospheric Floodlight Dust Motes using authentic VFX_T_GLow_003_4
    const glowTex = this.texLoader.load(WORLD_3D_ASSETS.vfxGlow);
    const count = 140;
    const posArr = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      posArr[i * 3] = (Math.sin(i * 12.9898) * 43758.5453 % 1) * 24;
      posArr[i * 3 + 1] = Math.abs((Math.sin(i * 78.233) * 12345.678 % 1)) * 6.5 + 0.4;
      posArr[i * 3 + 2] = (Math.cos(i * 39.425) * 24681.357 % 1) * 20;
    }
    const dustGeo = new THREE.BufferGeometry();
    dustGeo.setAttribute('position', new THREE.BufferAttribute(posArr, 3));
    const dustMat = new THREE.PointsMaterial({
      map: glowTex,
      color: '#F5A623',
      size: 0.16,
      transparent: true,
      opacity: 0.22,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    this.dustPoints = new THREE.Points(dustGeo, dustMat);
    this.scene.add(this.dustPoints);
  }

  private async loadWorldProgressive(): Promise<void> {
    const priorityChars: CharacterKey[] = ['ford', 'rafael', 'andrew', 'orion'];
    const secondaryChars: CharacterKey[] = [
      'homer',
      'kelly',
      'steffie',
      'maxim',
      'hayato',
      'shirou',
      'tatsuya',
    ];
    const totalInitial = priorityChars.length + 1;
    let loadedInitial = 0;

    const emitProgress = (stage: LoadProgressSnapshot['stage'], label: string) => {
      if (this.disposed) return;
      this.callbacks.onProgress({
        stage,
        loadedCount: loadedInitial,
        totalInitialCount: totalInitial,
        percent: Math.min(100, Math.round((loadedInitial / totalInitial) * 100)),
        currentLabel: label,
        loadedCharacters: Array.from(this.characterRigs.keys()),
      });
    };

    try {
      emitProgress('initial', 'Memuat bola resmi Flash Peak...');
      await this.loadFootballProp();
      loadedInitial += 1;
      emitProgress('initial', 'Memuat model 3D utama (Ford, Rafael, Andrew, Orion)...');

      for (const key of priorityChars) {
        if (this.disposed) return;
        await this.ensureCharacterLoaded(key);
        loadedInitial += 1;
        emitProgress('initial', `Model 3D ${key.toUpperCase()} siap`);
      }

      if (this.disposed) return;
      if (this.activeBeat === 'tunnel' && !this.reducedMotion) {
        this.camera.position.copy(TUNNEL_START_POSE.position);
        this.controls.target.copy(TUNNEL_START_POSE.target);
        this.camera.lookAt(TUNNEL_START_POSE.target);
        this.introActive = true;
        this.introElapsed = 0;
      }

      this.callbacks.onInitialReady();

      for (const key of secondaryChars) {
        if (this.disposed) return;
        emitProgress('streaming', `Memuat karakter 3D ${key.toUpperCase()}...`);
        await this.ensureCharacterLoaded(key);
      }

      this.applyDivisionFormation(this.activeDivision);
      emitProgress('ready', 'Seluruh 11 karakter 3D Flash Peak siap');
    } catch (err) {
      if (!this.disposed) {
        const msg =
          err instanceof Error
            ? err.message
            : 'Gagal memuat aset 3D Flash Peak.';
        this.callbacks.onFatalError(msg);
      }
    }
  }

  private async loadFootballProp(): Promise<void> {
    if (this.footballGroup || this.disposed) return;
    const gltf = await this.gltfLoader.loadAsync(WORLD_3D_ASSETS.footballGlb);
    if (this.disposed) return;
    const group = new THREE.Group();
    group.name = 'AVO_Football';
    group.add(gltf.scene);
    group.position.set(0, 0.13, 1.35);
    this.scene.add(group);
    this.footballGroup = group;
  }

  public async ensureCharacterLoaded(key: CharacterKey): Promise<boolean> {
    if (this.disposed) return false;
    if (this.characterRigs.has(key)) return true;
    if (this.loadingChars.has(key)) {
      // Poll briefly until concurrent load completes
      for (let i = 0; i < 60 && !this.disposed; i++) {
        await new Promise((r) => window.setTimeout(r, 100));
        if (this.characterRigs.has(key)) return true;
      }
      return this.characterRigs.has(key);
    }

    this.loadingChars.add(key);
    try {
      const spec = CHARACTER_3D_SPECS[key];
      const gltf = await this.gltfLoader.loadAsync(spec.modelSrc);
      if (this.disposed) return false;

      const root = gltf.scene;
      root.traverse((obj) => {
        obj.userData.characterKey = key;
        if ((obj as THREE.Mesh).isMesh) {
          const mesh = obj as THREE.Mesh;
          mesh.frustumCulled = false; // Prevent skinned bounding box flicker
        }
      });

      const group = new THREE.Group();
      group.name = `CharGroup_${key}`;
      group.userData.characterKey = key;
      group.add(root);

      // Subtle grounded contact disc beneath cleats
      const contactDisc = new THREE.Mesh(
        new THREE.CircleGeometry(0.46, 32),
        new THREE.MeshBasicMaterial({
          color: '#060709',
          transparent: true,
          opacity: 0.55,
          depthWrite: false,
        })
      );
      contactDisc.rotation.x = -Math.PI / 2;
      contactDisc.position.y = 0.011;
      group.add(contactDisc);

      const basePos = new THREE.Vector3(...spec.lineupPosition);
      group.position.copy(basePos);
      group.rotation.y = spec.lineupRotationY;

      let mixer: THREE.AnimationMixer | null = null;
      let action: THREE.AnimationAction | null = null;
      const firstClip = gltf.animations[0];
      if (firstClip) {
        mixer = new THREE.AnimationMixer(root);
        action = mixer.clipAction(firstClip);
        action.play();
        // Stagger initial idle phase per character for natural live team presence
        const phaseOffset = CHARACTER_3D_ORDER.indexOf(key) * 0.45;
        mixer.setTime(phaseOffset % Math.max(0.5, firstClip.duration));
      }

      this.scene.add(group);
      this.characterRigs.set(key, {
        key,
        group,
        mixer,
        action,
        basePosition: basePos,
        baseRotationY: spec.lineupRotationY,
      });
      this.applyDivisionFormation(this.activeDivision);

      this.callbacks.onProgress({
        stage: this.characterRigs.size >= 11 ? 'ready' : 'streaming',
        loadedCount: this.characterRigs.size,
        totalInitialCount: 11,
        percent: Math.round((this.characterRigs.size / 11) * 100),
        currentLabel: `${spec.key.toUpperCase()} siap`,
        loadedCharacters: Array.from(this.characterRigs.keys()),
      });
      return true;
    } finally {
      this.loadingChars.delete(key);
    }
  }

  public setActiveDivision(divisionId: Playable3DDivisionId): void {
    this.activeDivision = divisionId;
    this.applyDivisionFormation(divisionId);
  }

  private applyDivisionFormation(divisionId: Playable3DDivisionId): void {
    const lineup = DIVISION_3D_LINEUPS[divisionId];
    const slotByKey = new Map(lineup.map((item) => [item.key, item]));

    for (const [key, rig] of this.characterRigs.entries()) {
      const slot = slotByKey.get(key);
      if (slot) {
        rig.group.visible = true;
        rig.group.position.set(slot.position[0], slot.position[1], slot.position[2]);
        rig.group.rotation.y = slot.rotationY;
        rig.basePosition.set(slot.position[0], slot.position[1], slot.position[2]);
      } else {
        rig.group.visible = false;
      }
    }
  }

  private getCharacterSlotPose(key: CharacterKey): {
    position: readonly [number, number, number];
    rotationY: number;
  } {
    const lineup = DIVISION_3D_LINEUPS[this.activeDivision];
    const slot = lineup.find((item) => item.key === key);
    if (slot) {
      return { position: slot.position, rotationY: slot.rotationY };
    }
    const fallback = CHARACTER_3D_SPECS[key];
    return {
      position: fallback.lineupPosition,
      rotationY: fallback.lineupRotationY,
    };
  }

  public skipIntro(): void {
    if (!this.introActive) return;
    this.introActive = false;
    this.applyBeatCameraImmediate('tunnel');
  }

  public navigateToBeat(beat: ExperienceBeatId): void {
    this.activeBeat = beat;
    this.inspectedCharacter = null;
    this.introActive = false;
    this.controls.enabled = false;
    if (this.inspectSpotlight) {
      this.inspectSpotlight.intensity = 0;
    }

    if (this.activeRingMesh) {
      const capPos = DIVISION_3D_LINEUPS[this.activeDivision][0]?.position ?? [0, 0, -0.35];
      this.activeRingMesh.position.set(capPos[0], 0.015, capPos[2]);
    }

    const pose = this.getResponsiveBeatPose(beat);
    this.transitionToPose(pose);
  }

  public async inspectCharacter(key: CharacterKey): Promise<void> {
    this.activeBeat = 'squad';
    this.inspectedCharacter = key;
    this.introActive = false;
    await this.ensureCharacterLoaded(key);
    if (this.disposed) return;

    const rig = this.characterRigs.get(key);
    if (rig) {
      rig.group.visible = true;
    }
    const { position: posTuple, rotationY: angle } = this.getCharacterSlotPose(key);
    const [cx, , cz] = posTuple;
    const isMobile = this.container.clientWidth < 768;

    if (this.activeRingMesh) {
      this.activeRingMesh.position.set(cx, 0.016, cz);
    }
    if (this.inspectSpotlight && this.inspectSpotTarget) {
      this.inspectSpotTarget.position.set(cx, 1.05, cz);
      this.inspectSpotlight.position.set(cx + 1.4, 4.6, cz + 2.8);
      this.inspectSpotlight.intensity = 18;
    }

    const dist = isMobile ? 3.85 : 3.25;
    const camPos = new THREE.Vector3(
      cx + Math.sin(angle) * dist + (isMobile ? 0 : 0.45),
      isMobile ? 1.28 : 1.18,
      cz + Math.cos(angle) * dist
    );
    const target = new THREE.Vector3(cx, isMobile ? 0.92 : 1.02, cz);

    this.controls.enabled = true;
    this.transitionToPose({ position: camPos, target });
  }

  public setInspectCameraPreset(preset: InspectCameraPreset): void {
    if (!this.inspectedCharacter) return;
    const { position: posTuple, rotationY: angle } = this.getCharacterSlotPose(
      this.inspectedCharacter
    );
    const [cx, , cz] = posTuple;
    const isMobile = this.container.clientWidth < 768;

    if (preset === 'closeup') {
      this.transitionToPose({
        position: new THREE.Vector3(
          cx + Math.sin(angle) * 1.95,
          1.52,
          cz + Math.cos(angle) * 1.95
        ),
        target: new THREE.Vector3(cx, 1.44, cz),
      });
      return;
    }
    if (preset === 'side') {
      const sideAngle = angle + Math.PI * 0.38;
      this.transitionToPose({
        position: new THREE.Vector3(
          cx + Math.sin(sideAngle) * 3.1,
          1.22,
          cz + Math.cos(sideAngle) * 3.1
        ),
        target: new THREE.Vector3(cx, 1.0, cz),
      });
      return;
    }

    // 'full' or 'reset'
    const dist = isMobile ? 3.85 : 3.25;
    this.transitionToPose({
      position: new THREE.Vector3(
        cx + Math.sin(angle) * dist + (isMobile ? 0 : 0.45),
        isMobile ? 1.28 : 1.18,
        cz + Math.cos(angle) * dist
      ),
      target: new THREE.Vector3(cx, isMobile ? 0.92 : 1.02, cz),
    });
  }

  /** Single-pointer / keyboard orbit rotation for WCAG 2.5.7 compliance */
  public rotateInspectBy(deltaRadians: number): void {
    if (!this.inspectedCharacter) return;
    this.transitionActive = false;
    const offset = this.camera.position.clone().sub(this.controls.target);
    offset.applyAxisAngle(new THREE.Vector3(0, 1, 0), deltaRadians);
    this.camera.position.copy(this.controls.target).add(offset);
    this.camera.lookAt(this.controls.target);
    this.controls.update();
  }

  public setAnimationsPaused(paused: boolean): void {
    this.animationsPaused = paused;
  }

  private getResponsiveBeatPose(beat: ExperienceBeatId): CameraPose {
    const base = BEAT_CAMERAS_DESKTOP[beat];
    const isMobile = this.container.clientWidth < 768;
    if (!isMobile) {
      return {
        position: base.position.clone(),
        target: base.target.clone(),
      };
    }

    // Pull back slightly on portrait mobile so all 7 characters & monuments remain visible above bottom sheet
    const dir = base.position.clone().sub(base.target);
    const scale = beat === 'squad' ? 1.28 : beat === 'tunnel' ? 1.22 : 1.15;
    const pos = base.target.clone().add(dir.multiplyScalar(scale));
    pos.y += 0.25;
    const target = base.target.clone();
    target.y -= 0.18;
    return { position: pos, target };
  }

  private applyBeatCameraImmediate(beat: ExperienceBeatId): void {
    const pose = this.getResponsiveBeatPose(beat);
    this.camera.position.copy(pose.position);
    this.controls.target.copy(pose.target);
    this.camera.lookAt(pose.target);
    this.transitionActive = false;
  }

  private transitionToPose(pose: CameraPose): void {
    if (this.reducedMotion) {
      this.camera.position.copy(pose.position);
      this.controls.target.copy(pose.target);
      this.camera.lookAt(pose.target);
      this.transitionActive = false;
      return;
    }

    this.camStartPos.copy(this.camera.position);
    this.camEndPos.copy(pose.position);
    this.targetStart.copy(this.controls.target);
    this.targetEnd.copy(pose.target);
    this.transitionElapsed = 0;
    this.transitionActive = true;
  }

  private readonly handleVisibilityChange = (): void => {
    this.tabHidden = document.hidden;
    if (!this.tabHidden && !this.disposed) {
      this.lastFrameTime = performance.now();
    }
  };

  private readonly handleContextLost = (event: Event): void => {
    event.preventDefault();
    this.tabHidden = true;
    this.callbacks.onContextLost();
  };

  private readonly handlePointerDown = (event: PointerEvent): void => {
    this.pointerDownPos = { x: event.clientX, y: event.clientY };
  };

  private readonly handlePointerUp = (event: PointerEvent): void => {
    // Only treat short taps/clicks (not orbit drags) as 3D character selection
    const dx = event.clientX - this.pointerDownPos.x;
    const dy = event.clientY - this.pointerDownPos.y;
    if (Math.hypot(dx, dy) > 8) return;
    if (this.activeBeat !== 'tunnel' && this.activeBeat !== 'squad') return;

    const hit = this.raycastCharacter(event.clientX, event.clientY);
    if (hit) {
      this.callbacks.onCharacterSelect(hit);
    }
  };

  private readonly handlePointerMove = (event: PointerEvent): void => {
    if (this.activeBeat !== 'tunnel' && this.activeBeat !== 'squad') {
      this.renderer.domElement.style.cursor = this.inspectedCharacter ? 'grab' : 'default';
      return;
    }
    const hit = this.raycastCharacter(event.clientX, event.clientY);
    this.renderer.domElement.style.cursor = hit
      ? 'pointer'
      : this.inspectedCharacter
        ? 'grab'
        : 'default';
  };

  private raycastCharacter(clientX: number, clientY: number): CharacterKey | null {
    const rect = this.renderer.domElement.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return null;
    this.pointerNdc.x = ((clientX - rect.left) / rect.width) * 2 - 1;
    this.pointerNdc.y = -((clientY - rect.top) / rect.height) * 2 + 1;
    this.raycaster.setFromCamera(this.pointerNdc, this.camera);

    const groups = Array.from(this.characterRigs.values())
      .filter((r) => r.group.visible)
      .map((r) => r.group);
    const hits = this.raycaster.intersectObjects(groups, true);
    for (const hit of hits) {
      let cur: THREE.Object3D | null = hit.object;
      while (cur) {
        if (cur.userData.characterKey) {
          return cur.userData.characterKey as CharacterKey;
        }
        cur = cur.parent;
      }
    }
    return null;
  }

  private bindEvents(): void {
    document.addEventListener('visibilitychange', this.handleVisibilityChange);
    this.renderer.domElement.addEventListener('webglcontextlost', this.handleContextLost);
    this.renderer.domElement.addEventListener('pointerdown', this.handlePointerDown);
    this.renderer.domElement.addEventListener('pointerup', this.handlePointerUp);
    this.renderer.domElement.addEventListener('pointermove', this.handlePointerMove);

    this.resizeObserver = new ResizeObserver(() => {
      if (this.disposed) return;
      const w = Math.max(this.container.clientWidth, 320);
      const h = Math.max(this.container.clientHeight, 320);
      const isMobile = w < 768;
      this.camera.fov = isMobile ? 46 : 36;
      this.camera.aspect = w / h;
      this.camera.updateProjectionMatrix();
      this.renderer.setSize(w, h);
      this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, isMobile ? 1.5 : 2));
    });
    this.resizeObserver.observe(this.container);
  }

  private startLoop(): void {
    this.lastFrameTime = performance.now();
    this.fpsWindowStart = this.lastFrameTime;

    const tick = (now: number) => {
      if (this.disposed) return;
      this.rafId = window.requestAnimationFrame(tick);

      if (this.tabHidden) return;

      const delta = Math.min(0.05, Math.max(0.001, (now - this.lastFrameTime) / 1000));
      this.lastFrameTime = now;

      // FPS sampling for telemetry/QA
      this.fpsFrames += 1;
      if (now - this.fpsWindowStart >= 1000) {
        const fps = Math.round((this.fpsFrames * 1000) / (now - this.fpsWindowStart));
        this.callbacks.onFpsSample?.(fps);
        this.fpsFrames = 0;
        this.fpsWindowStart = now;
      }

      // 1. Tunnel Reveal Intro Glide
      if (this.introActive) {
        this.introElapsed += delta;
        const u = Math.min(1, this.introElapsed / this.introDuration);
        const eased = 1 - Math.pow(1 - u, 3);
        const endPose = this.getResponsiveBeatPose('tunnel');
        this.camera.position.lerpVectors(TUNNEL_START_POSE.position, endPose.position, eased);
        this.controls.target.lerpVectors(TUNNEL_START_POSE.target, endPose.target, eased);
        this.camera.lookAt(this.controls.target);
        if (u >= 1) {
          this.introActive = false;
        }
      }

      // 2. Smooth Cubic-Out Camera Choreography between beats / inspection
      if (this.transitionActive) {
        this.transitionElapsed += delta;
        const u = Math.min(1, this.transitionElapsed / this.transitionDuration);
        const eased = 1 - Math.pow(1 - u, 3);
        this.camera.position.lerpVectors(this.camStartPos, this.camEndPos, eased);
        this.controls.target.lerpVectors(this.targetStart, this.targetEnd, eased);
        this.camera.lookAt(this.controls.target);
        if (u >= 1) {
          this.transitionActive = false;
        }
      } else if (this.controls.enabled) {
        this.controls.update();
      }

      // 3. Authentic Unity Humanoid Idle Animations
      if (!this.animationsPaused) {
        for (const rig of this.characterRigs.values()) {
          rig.mixer?.update(delta);
        }
        if (this.footballGroup) {
          this.footballGroup.rotation.y += delta * 0.55;
        }
        if (this.activeRingMesh) {
          this.activeRingMesh.rotation.z += delta * 0.35;
        }
        if (this.dustPoints) {
          this.dustPoints.rotation.y += delta * 0.025;
        }
      }

      this.renderer.render(this.scene, this.camera);
    };

    this.rafId = window.requestAnimationFrame(tick);
  }

  public dispose(): void {
    if (this.disposed) return;
    this.disposed = true;

    if (this.rafId !== null) {
      window.cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }

    document.removeEventListener('visibilitychange', this.handleVisibilityChange);
    this.renderer.domElement.removeEventListener('webglcontextlost', this.handleContextLost);
    this.renderer.domElement.removeEventListener('pointerdown', this.handlePointerDown);
    this.renderer.domElement.removeEventListener('pointerup', this.handlePointerUp);
    this.renderer.domElement.removeEventListener('pointermove', this.handlePointerMove);

    this.resizeObserver?.disconnect();
    this.resizeObserver = null;

    this.controls.dispose();

    for (const rig of this.characterRigs.values()) {
      rig.mixer?.stopAllAction();
    }
    this.characterRigs.clear();

    this.scene.traverse((obj) => {
      if ((obj as THREE.Mesh).isMesh || (obj as THREE.Points).isPoints) {
        const mesh = obj as THREE.Mesh;
        mesh.geometry?.dispose();
        const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
        for (const mat of mats) {
          if (!mat) continue;
          const std = mat as THREE.MeshStandardMaterial;
          std.map?.dispose();
          std.normalMap?.dispose();
          std.emissiveMap?.dispose();
          std.roughnessMap?.dispose();
          std.metalnessMap?.dispose();
          mat.dispose();
        }
      }
    });

    this.renderer.dispose();
    try {
      this.renderer.forceContextLoss();
    } catch {
      // Safe fallback if context already released
    }
    if (this.renderer.domElement.parentElement === this.container) {
      this.container.removeChild(this.renderer.domElement);
    }
  }
}
