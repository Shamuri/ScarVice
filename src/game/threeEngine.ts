/**
 * 3D Open-World City Simulation & Vehicle Physics Engine
 * Vice Syndicate: The World Is Yours (1986)
 * - Precision zero-overlap 1980s Miami urban block grid + raised sidewalks & crosswalks
 * - Working 3-phase Traffic Lights, Stop Signs, AI traffic compliance & red-light violation stars
 * - Biscayne Bay + Star Island Causeway Bridge & Lagoon + Driveable Scarab Speedboats
 * - Vice International Airport (MIA '86) with Control Tower, Runway 09/27 & Smuggler Hangar
 * - Live Havana Sea & Air Smuggling Runs with Customs Heat
 * - Friendly Syndicate Gang Patrols + 3 Hostile Factions + 11 Playable Interiors
 */

import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';
import { gameState } from './gameState';
import { RADIO_STATIONS, soundEngine } from '../audio/soundEngine';
import { createProceduralTexturePack, ProceduralTexturePack } from './proceduralTextures';
import {
  ArticulatedCharacter,
  BoatRig,
  CharacterRole,
  HeliRig,
  InteriorSceneData,
  PlaneRig,
  SubmarineRig,
  TankRig,
  TrafficLightRig,
  VehicleRig,
  WatchtowerRig,
  animateCharacterPose,
  buildAllInteriors,
  createArticulatedCharacter,
  createCapitolioDomeRig,
  createCastilloMorroRig,
  createChinatownPoliceCruiser,
  createChinatownSportsCar,
  createColonialTownhouseRig,
  createCoralCluster,
  createCustomsPatrolBoatRig,
  createDiveBoatRig,
  createHelicopterRig,
  createLearjetRig,
  createMarineCreature,
  createMilitaryGunboatRig,
  createMilitaryJetRig,
  createRaceRunnerRig,
  createSeaplaneRig,
  createShipwreckRig,
  createSkiffRig,
  createSmugglerPlaneRig,
  createSpeedboatRig,
  createStopSignRig,
  createSubmarineRig,
  createSuvOrMilitaryRig,
  createTankRig,
  createTrafficLightRig,
  createTrafficVehicle,
  createWatchtowerRig,
  createYachtRig,
} from './chinatownModels';
import { GraphicsQuality, InteriorId, MocapPoseCue, NpcConversationPrompt, RadarBlip, VehicleHitZone, WeatherType } from './types';

// Pre-allocate reusable math helpers to avoid GC in the animation loop
const _vec3A = new THREE.Vector3();
const _vec3B = new THREE.Vector3();
const _vec3C = new THREE.Vector3();
const _dummyObj = new THREE.Object3D();

export interface ContextActionInfo {
  label: string;
  buttonText: string;
  kind: 'vehicle' | 'boat' | 'enter_building' | 'exit_building' | 'station' | 'talk' | 'dive' | 'raid';
}

export interface AimSnapshot {
  active: boolean;
  xPct: number;
  yPct: number;
  spreadPx: number;
  targetLocked: boolean;
  targetLabel?: string;
}

export interface DestructibleProp {
  id: string;
  type: 'barrel' | 'hydrant' | 'palm' | 'umbrella' | 'stall' | 'lamp';
  mesh: THREE.Group;
  rubbleMesh?: THREE.Mesh;
  colliderIndex?: number;
  health: number;
  maxHealth: number;
  destroyed: boolean;
  smoking: boolean;
  smokeTimer: number;
  rebuildTimer: number;
  position: THREE.Vector3;
}

export interface BulletTracer {
  mesh: THREE.Line;
  life: number;
}

export interface ParticleEffect {
  mesh: THREE.Points;
  velocities: Float32Array;
  life: number;
  gravityScale: number;
}

export interface BuildingCollider {
  minX: number;
  maxX: number;
  minZ: number;
  maxZ: number;
  active?: boolean;
}

export interface DoorwayTrigger {
  id: InteriorId;
  name: string;
  position: THREE.Vector3;
  ringMesh: THREE.Mesh;
}

export interface PoliceOfficer {
  id: string;
  rig: ArticulatedCharacter;
  pos: THREE.Vector3;
  heading: number;
  health: number;
  deployed: boolean;
  fireCooldown: number;
  muzzleTimer: number;
  respawnTimer: number;
}

export interface PoliceCruiser {
  rig: VehicleRig;
  pos: THREE.Vector3;
  heading: number;
  speed: number;
  sirenTime: number;
  officers: PoliceOfficer[];
  hp: number;
  maxHp: number;
  respawnTimer: number;
}

export interface GangGuard {
  rig: ArticulatedCharacter;
  faction: 'player' | 'diaz' | 'neon' | 'dockyard' | 'military';
  pos: THREE.Vector3;
  homePos: THREE.Vector3;
  heading: number;
  patrolTimer: number;
  health: number;
  alive: boolean;
  fireCooldown: number;
  muzzleTimer: number;
  respawnTimer: number;
}

export interface BodyguardActor {
  id: string;
  name: string;
  weaponType: 'pistol' | 'uzi' | 'shotgun' | 'm16';
  rig: ArticulatedCharacter;
  pos: THREE.Vector3;
  heading: number;
  fireCooldown: number;
  muzzleTimer: number;
}

export interface CivilianPed {
  rig: ArticulatedCharacter;
  pos: THREE.Vector3;
  heading: number;
  walkTimer: number;
  fleeTimer: number;
  poseMode: 'walk' | 'nightlife';
  npcName: string;
  npcRole: string;
  favorKind: NpcConversationPrompt['favorKind'];
  talkCooldown: number;
  gestureCue?: MocapPoseCue;
  gestureTimer?: number;
}

export interface TrafficCar {
  rig: VehicleRig;
  colorHex: number;
  variant: 'sedan' | 'muscle' | 'taxi';
  pos: THREE.Vector3;
  heading: number;
  baseSpeed: number;
  currentSpeed: number;
  axis: 'ns' | 'ew';
  laneCoord: number;
  dirSign: 1 | -1;
  stopSignPause: number;
  hp: number;
  destroyed: boolean;
  rebuildTimer: number;
  smokeTimer: number;
}

export interface BoatInstance {
  id: string;
  name: string;
  kind: 'speedboat' | 'yacht' | 'skiff' | 'dive' | 'gunboat';
  rig: BoatRig;
  pos: THREE.Vector3;
  dockPos: THREE.Vector3;
  heading: number;
  speed: number;
  maxSpeed: number;
  hp: number;
  maxHp: number;
  respawnTimer: number;
}

export interface PlaneInstance {
  id: string;
  name: string;
  kind: 'prop' | 'seaplane' | 'jet' | 'military_jet';
  rig: PlaneRig;
  pos: THREE.Vector3;
  dockPos: THREE.Vector3;
  heading: number;
  speed: number;
  verticalSpeed: number;
  maxSpeed: number;
  pitch: number;
  roll: number;
  amphibious: boolean;
  hp: number;
  maxHp: number;
  respawnTimer: number;
}

export interface HeliInstance {
  id: string;
  name: string;
  variant: 'police' | 'syndicate' | 'military';
  rig: HeliRig;
  pos: THREE.Vector3;
  dockPos: THREE.Vector3;
  heading: number;
  speed: number;
  verticalSpeed: number;
  maxSpeed: number;
  pitch: number;
  roll: number;
  rotorSpeed: number;
  hp: number;
  maxHp: number;
  respawnTimer: number;
}

export interface SubmarineInstance {
  id: string;
  name: string;
  variant: 'narco' | 'military';
  rig: SubmarineRig;
  pos: THREE.Vector3;
  dockPos: THREE.Vector3;
  heading: number;
  speed: number;
  verticalSpeed: number;
  maxSpeed: number;
  sonarTimer: number;
  hp: number;
  maxHp: number;
  respawnTimer: number;
}

export interface MilitaryVehicleInstance {
  id: string;
  name: string;
  rig: VehicleRig;
  pos: THREE.Vector3;
  homePos: THREE.Vector3;
  heading: number;
  speed: number;
  cooldown: number;
  patrolPhase: number;
  patrolRadius: number;
  hp: number;
  maxHp: number;
}

export interface TankInstance {
  id: string;
  name: string;
  rig: TankRig;
  pos: THREE.Vector3;
  homePos: THREE.Vector3;
  heading: number;
  turretHeading: number;
  speed: number;
  maxSpeed: number;
  hp: number;
  maxHp: number;
  cooldown: number;
}

export interface OrdnanceProjectile {
  mesh: THREE.Mesh;
  pos: THREE.Vector3;
  vel: THREE.Vector3;
  life: number;
  damage: number;
  splashRadius: number;
  isTorpedo: boolean;
}

export interface TrafficIntersection {
  x: number;
  z: number;
  kind: 'signal' | 'stop';
  rig?: TrafficLightRig;
  phaseOffset: number;
  playerCooldown: number;
}

export type InteriorModalAction =
  | 'casino'
  | 'poker'
  | 'empire'
  | 'stocks'
  | 'gun_shop'
  | 'car_dealer'
  | 'diner'
  | 'enforcement'
  | 'smuggle_sea'
  | 'smuggle_air'
  | 'politics'
  | 'bodyguards'
  | 'bedroom'
  | 'strip_club'
  | 'dive_gear'
  | 'side_business'
  | 'wardrobe_boutique'
  | 'bowling'
  | 'darts'
  | 'roller_skate'
  | 'gun_range'
  | 'race_bet'
  | 'football_bet'
  | 'bar_drink'
  | 'jail_desk'
  | 'tv_watch'
  | 'hangar'
  | 'cuba_palace';

export class CitySimulation {
  private container: HTMLElement;
  private renderer!: THREE.WebGLRenderer;
  private composer: EffectComposer | null = null;
  private bloomPass: UnrealBloomPass | null = null;
  private scene!: THREE.Scene;
  private camera!: THREE.PerspectiveCamera;
  private textures!: ProceduralTexturePack;
  private extraDisposableTextures: THREE.Texture[] = [];
  private isSoftwareGl: boolean = false;
  private contextLost: boolean = false;
  private frameId: number = 0;
  private clock = new THREE.Clock();

  // Adaptive Performance Telemetry
  private fpsSamples: number[] = [];
  private fpsCheckTimer: number = 0;
  private currentPixelRatio: number = 1;
  private lastAppliedQuality: GraphicsQuality = 'auto';

  // Orientation & 3-Mode Camera State
  private isPortrait: boolean = false;
  private camYawOffset: number = 0;
  private camPitchOffset: number = 0;
  private freeCamDist: number = 17;
  private cameraShake: number = 0;
  private modalOpen: boolean = false;

  // Environment, Sky & Weather Shaders
  private skyDome!: THREE.Mesh;
  private skyUniforms = {
    uTopColor: { value: new THREE.Color(0x090818) },
    uMidColor: { value: new THREE.Color(0x4c1d6e) },
    uHorizonColor: { value: new THREE.Color(0xf97316) },
    uSunDir: { value: new THREE.Vector3(0.45, 0.24, -0.86).normalize() },
    uSunColor: { value: new THREE.Color(0xfb923c) },
    uStarsAlpha: { value: 0.42 },
    uTime: { value: 0 },
  };
  private dirLight!: THREE.DirectionalLight;
  private rimLight!: THREE.DirectionalLight;
  private hemiLight!: THREE.HemisphereLight;
  private envRenderTarget: THREE.WebGLRenderTarget | null = null;
  private _tmpImpactPos = new THREE.Vector3();
  private waterUniforms = {
    uTime: { value: 0 },
    uSunDir: { value: new THREE.Vector3(0.45, 0.52, -0.72).normalize() },
    uTintDeep: { value: new THREE.Color(0x083358) },
    uTintShallow: { value: new THREE.Color(0x0e7490) },
    uSkyReflect: { value: new THREE.Color(0x38bdf8) },
  };
  private rainPoints?: THREE.Points;
  private lightningTimer: number = 0;
  private appliedWeather: WeatherType = 'sunset';

  // World Colliders, Doorways, Hangar Ring & Interiors
  private buildingColliders: BuildingCollider[] = [];
  private doorways: DoorwayTrigger[] = [];
  private interiors!: Record<InteriorId, InteriorSceneData>;
  private activeDoorway: DoorwayTrigger | null = null;
  private activeStationAction: InteriorSceneData['stations'][number] | null = null;
  private exteriorReturnPos = new THREE.Vector3(-50, 0.05, 62);
  private indoorNpcs: { rig: ArticulatedCharacter; isDancer: boolean }[] = [];

  // Airport, Fleet of Airplanes, Helicopters, Submarines & Boats, Customs Pursuit & Havana Smuggling
  private airportRadar?: THREE.Object3D;
  private planes: PlaneInstance[] = [];
  private activePlane: PlaneInstance | null = null;
  private nearbyPlane: PlaneInstance | null = null;
  private helis: HeliInstance[] = [];
  private activeHeli: HeliInstance | null = null;
  private nearbyHeli: HeliInstance | null = null;
  private submarines: SubmarineInstance[] = [];
  private activeSub: SubmarineInstance | null = null;
  private nearbySub: SubmarineInstance | null = null;
  private airCharterPos = new THREE.Vector3(-32, 0.08, 121);
  private airCharterRing?: THREE.Mesh;
  private nearAirCharter: boolean = false;
  private boats: BoatInstance[] = [];
  private activeBoat: BoatInstance | null = null;
  private nearbyBoat: BoatInstance | null = null;
  private customsBoat?: { rig: BoatRig; pos: THREE.Vector3; heading: number; active: boolean };
  private customsBumpCooldown: number = 0;
  private ambientSailboats: { mesh: THREE.Group; baseX: number; baseZ: number; phase: number }[] = [];
  private smuggleBeacon!: THREE.Group;
  private zonePromptCooldown: number = 0;

  // Precision Aiming & Raycasting
  private aimRaycaster = new THREE.Raycaster();
  private aimPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), -1.25);
  private aimWorldPoint = new THREE.Vector3(-50, 1.25, 72);
  private aimNdcX: number = 0;
  private aimNdcY: number = 0.08;
  private aimScreenXPct: number = 50;
  private aimScreenYPct: number = 46;
  private hasMouseAim: boolean = false;
  private pointerAiming: boolean = false;
  private currentRecoilSpread: number = 0;

  // Traffic Signals & Stop Signs
  private intersections: TrafficIntersection[] = [];
  private signalTimer: number = 0;

  // Articulated Player & Controls
  public playerRig!: ArticulatedCharacter;
  public playerPos = new THREE.Vector3(-50, 0.05, 65);
  public playerHeading: number = 0;
  private playerSpeed: number = 0;
  private playerMuzzleTimer: number = 0;
  public inVehicle: boolean = false;
  public keys: Record<string, boolean> = {};

  // Multi-Touch Analog & Action State
  private analogX: number = 0;
  private analogY: number = 0;
  private touchGas: boolean = false;
  private touchBrake: boolean = false;
  private touchSprint: boolean = false;
  private touchShooting: boolean = false;
  private touchNitro: boolean = false;
  private touchClimbInput: number = 0;
  private lastShotTime: number = 0;

  // Vehicle Physics
  public carRig!: VehicleRig;
  public carPos = new THREE.Vector3(-63, 0.05, 66);
  public carSpeed: number = 0;
  public carLateralSpeed: number = 0;
  public carHeading: number = Math.PI / 2;
  private carSteerAngle: number = 0;
  private driftSmokeCooldown: number = 0;
  private nitroParticleCooldown: number = 0;
  private nearbyTrafficCar: TrafficCar | null = null;
  private nearbyPoliceCruiser: PoliceCruiser | null = null;
  private hijackedCruiser: PoliceCruiser | null = null;
  private hijackedCruiserRespawnTimer: number = 0;
  private hijackedCruiserHome = new THREE.Vector3(-23.6, 0.05, -40);
  private militaryVehicles: MilitaryVehicleInstance[] = [];
  private nearbyMilitaryVeh: MilitaryVehicleInstance | null = null;
  private tanks: TankInstance[] = [];
  private activeTank: TankInstance | null = null;
  private nearbyTank: TankInstance | null = null;
  private ordnanceProjectiles: OrdnanceProjectile[] = [];
  private ordnanceCooldown: number = 0;
  private playerCarHp: number = 140;
  private playerCarMaxHp: number = 140;
  private damageSmokeTimer: number = 0;

  // Mission Waypoint Beacon, Gangs (Friendly + Hostile), Bodyguards, Companion, VHS Pickups, Traffic & Civilians
  private missionBeacon!: THREE.Group;
  private gangGuards: GangGuard[] = [];
  private bodyguardActors: BodyguardActor[] = [];
  private companionActor: {
    partnerId: string;
    rig: ArticulatedCharacter;
    pos: THREE.Vector3;
    heading: number;
    banterCooldown: number;
  } | null = null;
  private vhsPickups: Array<{
    tapeId: string;
    title: string;
    pos: THREE.Vector3;
    mesh: THREE.Group;
    collected: boolean;
  }> = [];
  private fxTickAccum: number = 0;
  private civilians: CivilianPed[] = [];
  private nearbyTalkNpc: CivilianPed | null = null;
  private trafficCars: TrafficCar[] = [];

  // Police System
  public policeCruisers: PoliceCruiser[] = [];
  public helicopterMesh?: THREE.Group;
  public heliSpotlight?: THREE.SpotLight;

  // Interactive Destructibles & Particles
  public destructibles: DestructibleProp[] = [];
  public bullets: BulletTracer[] = [];
  public particles: ParticleEffect[] = [];

  // Fort Biscayne Military Base, Scuba Reefs, Sports District & LOD Detail Culling
  private watchtowers: WatchtowerRig[] = [];
  private militaryCrates: Array<{ id: string; label: string; pos: THREE.Vector3; mesh: THREE.Group; cooldown: number }> = [];
  private militaryAlarmTimer: number = 0;
  private salvageCrates: Array<{
    id: string;
    label: string;
    pos: THREE.Vector3;
    mesh: THREE.Group;
    collected: boolean;
    respawnTimer: number;
  }> = [];
  private marineActors: Array<{
    mesh: THREE.Group;
    species: string;
    center: THREE.Vector3;
    radius: number;
    phase: number;
    speed: number;
    alive: boolean;
    respawnTimer: number;
  }> = [];
  private shipwreckNodes: Array<{
    id: string;
    name: string;
    pos: THREE.Vector3;
    cooldown: number;
  }> = [];
  private nearbyShipwreck: { id: string; name: string; pos: THREE.Vector3; cooldown: number } | null = null;
  private raceRunners: Array<{
    rig: { group: THREE.Group; legs: THREE.Mesh[] };
    kind: 'horse' | 'dog';
    angle: number;
    speed: number;
    rx: number;
    rz: number;
  }> = [];
  private footballPlayers: Array<{ rig: ArticulatedCharacter; baseX: number; baseZ: number; phase: number }> = [];
  private detailMeshes: THREE.Object3D[] = [];
  private nearbySalvage: {
    id: string;
    label: string;
    pos: THREE.Vector3;
    mesh: THREE.Group;
    collected: boolean;
    respawnTimer: number;
  } | null = null;
  private nearbyMilitaryCrate: { id: string; label: string; pos: THREE.Vector3; mesh: THREE.Group; cooldown: number } | null = null;
  private meleeSlashTimer: number = 0;
  private bubbleCooldown: number = 0;
  private duiCheckCooldown: number = 0;
  private underwaterModeActive: boolean = false;
  private carBodyVariant: 'car' | 'suv' | 'military_4x4' | 'police' = 'car';
  private carHeadSpot?: THREE.SpotLight;

  // Callbacks for HUD & App
  public onContextActionChange?: (action: ContextActionInfo | null) => void;
  public onInteriorStation?: (action: InteriorModalAction) => void;
  public mainlandGroup: THREE.Group = new THREE.Group();
  public havanaGroup: THREE.Group | null = null;
  public transitCutsceneTimer: number = 0;
  public onNpcTalk?: (prompt: NpcConversationPrompt) => void;
  public onTransitionEffect?: () => void;
  private lastContextKey: string = '';

  constructor(container: HTMLElement) {
    this.container = container;
    this.isPortrait = container.clientHeight > container.clientWidth;
    this.init();
  }

  private init() {
    // 1. Software WebGL Guard
    this.isSoftwareGl = (() => {
      const gl = document.createElement('canvas').getContext('webgl2');
      if (!gl) return true;
      const ext = gl.getExtension('WEBGL_debug_renderer_info');
      const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
      const gpu = String(gl.getParameter(param));
      gl.getExtension('WEBGL_lose_context')?.loseContext();
      return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
    })();

    // 2. Renderer Setup
    this.renderer = new THREE.WebGLRenderer({
      antialias: !this.isSoftwareGl,
      powerPreference: 'high-performance',
      alpha: false,
    });
    const w = this.container.clientWidth;
    const h = Math.max(1, this.container.clientHeight);
    this.renderer.setSize(w, h);
    this.currentPixelRatio = this.isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 1.75);
    this.renderer.setPixelRatio(this.currentPixelRatio);
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 0.92;
    this.renderer.shadowMap.enabled = !this.isSoftwareGl;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.container.appendChild(this.renderer.domElement);

    // 3. Procedural Texture Pack
    const maxAniso = this.renderer.capabilities.getMaxAnisotropy();
    this.textures = createProceduralTexturePack(maxAniso);

    // 4. Scene & Camera
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x160a24);
    this.scene.fog = new THREE.FogExp2(0x160a24, 0.0042);

    const aspect = Math.max(0.4, w / h);
    this.camera = new THREE.PerspectiveCamera(this.isPortrait ? 58 : 50, aspect, 0.5, 1350);
    this.camera.position.set(-50, 22, 82);

    // 5. Selective GPU Post-Processing (Warm 80s Neon Bloom over Gritty Urban Steel)
    if (!this.isSoftwareGl) {
      this.composer = new EffectComposer(this.renderer);
      this.composer.addPass(new RenderPass(this.scene, this.camera));
      this.bloomPass = new UnrealBloomPass(new THREE.Vector2(w, h), 0.22, 0.32, 0.78);
      this.composer.addPass(this.bloomPass);
      this.composer.addPass(new OutputPass());
    }

    // 6. Studio RoomEnvironment IBL Reflections (Every Device)
    const pmremGenerator = new THREE.PMREMGenerator(this.renderer);
    this.envRenderTarget = pmremGenerator.fromScene(new RoomEnvironment(), 0.04);
    this.scene.environment = this.envRenderTarget.texture;
    this.scene.environmentIntensity = 0.48;
    pmremGenerator.dispose();

    // 7. Build World, Landmarks, Airport, Fort Biscayne, Reefs, Interiors & Actors
    this.setupLightingAndSky();
    this.buildCityWorld();
    this.buildInteriorsInScene();
    this.buildPlayer();
    this.buildPlayerVehicle();
    this.syncPlayerVehicle();
    this.syncPlayerWeaponMesh();
    this.buildTrafficPool();
    this.buildPoliceFleet();
    this.buildDestructibles();
    this.buildGangPatrols();
    this.syncBodyguards();
    this.syncCompanionActor();
    this.buildVhsPickups();
    this.buildCivilians();
    this.buildMissionBeacon();
    this.buildSmuggleBeacon();
    this.buildRainSystem();

    this.applyWeather(gameState.weather);
    this.syncOutfitAppearance();

    // 8. Input Listeners & WebGL Context Guard
    this.setupInputListeners();
    this.renderer.domElement.addEventListener('webglcontextlost', this.onContextLost);
    this.renderer.domElement.addEventListener('webglcontextrestored', this.onContextRestored);
    window.addEventListener('resize', this.onResize);
    window.addEventListener('blur', this.onWindowBlur);

    if (!this.isSoftwareGl) {
      this.renderer.compile(this.scene, this.camera);
    }

    this.tick();
  }

  private setupLightingAndSky() {
    this.hemiLight = new THREE.HemisphereLight(0xb8c6db, 0x1a1e26, 0.72);
    this.scene.add(this.hemiLight);

    this.dirLight = new THREE.DirectionalLight(0xffb478, 1.22);
    this.dirLight.position.set(52, 94, -38);
    if (!this.isSoftwareGl) {
      this.dirLight.castShadow = true;
      this.dirLight.shadow.mapSize.width = 2048;
      this.dirLight.shadow.mapSize.height = 2048;
      this.dirLight.shadow.camera.near = 8;
      this.dirLight.shadow.camera.far = 260;
      const d = 84;
      this.dirLight.shadow.camera.left = -d;
      this.dirLight.shadow.camera.right = d;
      this.dirLight.shadow.camera.top = d;
      this.dirLight.shadow.camera.bottom = -d;
      this.dirLight.shadow.bias = -0.0004;
      this.dirLight.shadow.normalBias = 0.025;
    }
    this.scene.add(this.dirLight);
    this.scene.add(this.dirLight.target);

    // Three-point opposite neon/sky rim fill for crisp GTA character & vehicle silhouette separation
    this.rimLight = new THREE.DirectionalLight(0x38bdf8, 0.56);
    this.rimLight.position.set(-42, 28, 48);
    this.rimLight.castShadow = false;
    this.scene.add(this.rimLight);
    this.scene.add(this.rimLight.target);

    // Atmospheric Weather-Reactive Liberty Dusk + 1980s Neon Sky Dome Shader
    const skyGeo = new THREE.SphereGeometry(1100, 28, 18);
    const skyMat = new THREE.ShaderMaterial({
      uniforms: this.skyUniforms,
      side: THREE.BackSide,
      depthWrite: false,
      fog: false,
      vertexShader: `
        varying vec3 vLocalDir;
        void main() {
          vLocalDir = normalize(position);
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: `
        uniform vec3 uTopColor;
        uniform vec3 uMidColor;
        uniform vec3 uHorizonColor;
        uniform vec3 uSunDir;
        uniform vec3 uSunColor;
        uniform float uStarsAlpha;
        uniform float uTime;
        varying vec3 vLocalDir;

        float hash(vec2 p) {
          return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
        }

        void main() {
          vec3 dir = normalize(vLocalDir);
          float h = clamp(dir.y, 0.0, 1.0);
          vec3 col = mix(uHorizonColor, uMidColor, smoothstep(0.0, 0.28, h));
          col = mix(col, uTopColor, smoothstep(0.24, 0.85, h));

          // Soft solar/lunar disc & warm atmospheric halo (no harsh blowouts)
          float sunAmt = max(0.0, dot(dir, normalize(uSunDir)));
          float halo = pow(sunAmt, 14.0) * 0.38;
          float disc = smoothstep(0.9965, 0.9985, sunAmt) * 0.65;
          col += uSunColor * (halo + disc);

          // Twinkling stars in upper sky
          if (uStarsAlpha > 0.01 && dir.y > 0.12) {
            vec2 starUv = floor(dir.xz / (dir.y + 0.35) * 85.0);
            float n = hash(starUv);
            if (n > 0.992) {
              float twinkle = 0.65 + 0.35 * sin(uTime * 2.5 + n * 40.0);
              col += vec3(0.9, 0.94, 1.0) * uStarsAlpha * twinkle * smoothstep(0.12, 0.4, dir.y);
            }
          }

          gl_FragColor = vec4(col, 1.0);
        }
      `,
    });
    this.skyDome = new THREE.Mesh(skyGeo, skyMat);
    this.scene.add(this.skyDome);
  }

  private buildCityWorld() {
    // 1. Custom GLSL Biscayne Bay, Florida Straits & Havana Cove Water (Expanded Open-World Ocean)
    const waterGeo = new THREE.PlaneGeometry(2200, 1700, 72, 72);
    waterGeo.rotateX(-Math.PI / 2);
    const waterMat = new THREE.ShaderMaterial({
      uniforms: this.waterUniforms,
      vertexShader: `
        uniform float uTime;
        varying vec3 vWorldPos;
        varying float vWaveH;
        void main() {
          vec3 pos = position;
          vec4 wp = modelMatrix * vec4(pos, 1.0);
          float w1 = sin(wp.x * 0.09 + uTime * 1.55) * 0.16;
          float w2 = cos(wp.z * 0.11 + uTime * 1.25) * 0.14;
          float w3 = sin((wp.x + wp.z) * 0.06 - uTime * 1.1) * 0.08;
          pos.y += w1 + w2 + w3;
          vWaveH = w1 + w2;
          wp = modelMatrix * vec4(pos, 1.0);
          vWorldPos = wp.xyz;
          gl_Position = projectionMatrix * viewMatrix * wp;
        }
      `,
      fragmentShader: `
        uniform float uTime;
        uniform vec3 uSunDir;
        uniform vec3 uTintDeep;
        uniform vec3 uTintShallow;
        uniform vec3 uSkyReflect;
        varying vec3 vWorldPos;
        varying float vWaveH;

        void main() {
          float nx = cos(vWorldPos.x * 0.22 + uTime * 1.6) * 0.09 + cos((vWorldPos.x - vWorldPos.z) * 0.18 + uTime * 1.2) * 0.05;
          float nz = sin(vWorldPos.z * 0.24 + uTime * 1.3) * 0.09;
          vec3 N = normalize(vec3(nx, 1.0, nz));
          vec3 V = normalize(cameraPosition - vWorldPos);

          float coastDist = min(abs(vWorldPos.x - 120.0), abs(vWorldPos.x - 274.5));
          float channelBand = 1.0 - smoothstep(0.0, 26.0, abs(vWorldPos.z + 118.0));
          float shallowMix = clamp((1.0 - smoothstep(0.0, 44.0, coastDist)) * 0.85 + channelBand * 0.55, 0.0, 1.0);
          vec3 baseCol = mix(uTintDeep, uTintShallow, shallowMix);

          float fresnel = pow(1.0 - max(0.0, dot(N, V)), 3.2) * 0.42;
          vec3 col = mix(baseCol, uSkyReflect, fresnel);

          vec3 H = normalize(normalize(uSunDir) + V);
          float spec = pow(max(0.0, dot(N, H)), 48.0) * 0.18;
          col += vec3(0.95, 0.9, 0.82) * spec;

          float shoreWave = sin(vWorldPos.z * 0.25 + uTime * 2.2) * 0.8;
          float miamiFoam = (1.0 - smoothstep(0.0, 3.2, abs(vWorldPos.x - 120.8 + shoreWave))) * 0.42;
          float havanaFoam = (1.0 - smoothstep(0.0, 3.2, abs(vWorldPos.x - 273.5 + shoreWave))) * 0.42;
          float crestFoam = smoothstep(0.22, 0.30, vWaveH) * 0.16;
          col = mix(col, vec3(0.84, 0.94, 0.98), clamp(miamiFoam + havanaFoam + crestFoam, 0.0, 0.55));

          float camDist = length(cameraPosition - vWorldPos);
          float haze = smoothstep(280.0, 920.0, camDist);
          col = mix(col, uSkyReflect * 0.55, haze * 0.65);

          gl_FragColor = vec4(col, 0.86);
        }
      `,
      transparent: true,
      side: THREE.DoubleSide,
    });
    const water = new THREE.Mesh(waterGeo, waterMat);
    water.position.set(180, -0.55, 10);
    this.scene.add(water);

    this.mainlandGroup = new THREE.Group();
    this.mainlandGroup.visible = gameState.worldZone === 'mainland';
    this.scene.add(this.mainlandGroup);

    // 2. Mainland South Florida 2x Landmass (Main City + North Sports District + South Keys)
    const groundMat = new THREE.MeshStandardMaterial({
      map: this.textures.terrazzoMap,
      normalMap: this.textures.terrazzoNormal,
      normalScale: new THREE.Vector2(0.55, 0.55),
      roughness: 0.88,
      metalness: 0.06,
    });
    const mainlandGeo = new THREE.PlaneGeometry(390, 340);
    mainlandGeo.rotateX(-Math.PI / 2);
    const mainland = new THREE.Mesh(mainlandGeo, groundMat);
    mainland.position.set(-75, 0, 60);
    mainland.receiveShadow = !this.isSoftwareGl;
    this.mainlandGroup.add(mainland);

    // North Biscayne Sports & Racing Peninsula (z: -250..-176, x: -245..120)
    const northSportsPad = new THREE.Mesh(new THREE.PlaneGeometry(365, 84), groundMat);
    northSportsPad.rotation.x = -Math.PI / 2;
    northSportsPad.position.set(-62.5, 0.005, -214);
    northSportsPad.receiveShadow = !this.isSoftwareGl;
    this.mainlandGroup.add(northSportsPad);

    // Causeway bridges across z = -176..-108 connecting North Sports District & West Suburbs
    const bridgeDeckMat = new THREE.MeshStandardMaterial({ color: 0x64748b, roughness: 0.8 });
    [-165, 40].forEach((bx) => {
      const span = new THREE.Mesh(new THREE.BoxGeometry(17.5, 0.6, 70), bridgeDeckMat);
      span.position.set(bx, 0.01, -142);
      this.mainlandGroup.add(span);
    });

    // Expanded Star Island Private Landmass with Lush Grass Lawn + East Driveway Apron
    const islandGeo = new THREE.PlaneGeometry(118, 48);
    islandGeo.rotateX(-Math.PI / 2);
    const grassMat = new THREE.MeshStandardMaterial({
      map: this.textures.grassMedianMap,
      roughness: 0.92,
      metalness: 0.02,
    });
    const island = new THREE.Mesh(islandGeo, grassMat);
    island.position.set(-34, 0.01, -152);
    island.receiveShadow = !this.isSoftwareGl;
    this.mainlandGroup.add(island);

    const mansionDriveway = new THREE.Mesh(
      new THREE.PlaneGeometry(46, 10),
      new THREE.MeshStandardMaterial({
        map: this.textures.asphaltMap,
        roughnessMap: this.textures.asphaltRoughness,
        normalMap: this.textures.asphaltNormal,
        normalScale: new THREE.Vector2(0.65, 0.65),
        roughness: 0.56,
        metalness: 0.16,
      })
    );
    mansionDriveway.rotation.x = -Math.PI / 2;
    mansionDriveway.position.set(-43, 0.025, -140);
    mansionDriveway.receiveShadow = !this.isSoftwareGl;
    this.mainlandGroup.add(mansionDriveway);

    // Coastal & Airport Tropical Grass Medians
    const airportGrass = new THREE.Mesh(new THREE.PlaneGeometry(148, 12), grassMat);
    airportGrass.rotation.x = -Math.PI / 2;
    airportGrass.position.set(-60, 0.025, 169);
    this.mainlandGroup.add(airportGrass);

    // 3. Sandy South Beach Strip (x: 87.5..120, z: -107..+65) + Wooden Boardwalk (x = 84)
    const beachGeo = new THREE.PlaneGeometry(32.5, 172);
    beachGeo.rotateX(-Math.PI / 2);
    const beach = new THREE.Mesh(
      beachGeo,
      new THREE.MeshStandardMaterial({
        map: this.textures.sandMap,
        normalMap: this.textures.sandNormal,
        normalScale: new THREE.Vector2(0.75, 0.75),
        roughness: 0.95,
      })
    );
    beach.position.set(103.75, 0.02, -21);
    beach.receiveShadow = !this.isSoftwareGl;
    this.mainlandGroup.add(beach);

    const boardwalkGeo = new THREE.PlaneGeometry(7.0, 174);
    boardwalkGeo.rotateX(-Math.PI / 2);
    const boardwalk = new THREE.Mesh(
      boardwalkGeo,
      new THREE.MeshStandardMaterial({
        map: this.textures.boardwalkMap,
        normalMap: this.textures.boardwalkNormal,
        normalScale: new THREE.Vector2(0.85, 0.85),
        roughness: 0.78,
      })
    );
    boardwalk.position.set(84, 0.06, -20);
    boardwalk.receiveShadow = !this.isSoftwareGl;
    this.mainlandGroup.add(boardwalk);

    // Seawalls framing lagoon & bay
    const seawallMat = new THREE.MeshStandardMaterial({
      color: 0x94a3b8,
      normalMap: this.textures.terrazzoNormal,
      normalScale: new THREE.Vector2(0.4, 0.4),
      roughness: 0.82,
      metalness: 0.08,
    });
    const bayWall = new THREE.Mesh(new THREE.BoxGeometry(1.4, 1.2, 172), seawallMat);
    bayWall.position.set(119.5, 0.3, -21);
    this.mainlandGroup.add(bayWall);

    const lagoonNorthWall = new THREE.Mesh(new THREE.BoxGeometry(85, 1.2, 1.2), seawallMat);
    lagoonNorthWall.position.set(-17.5, 0.3, -128);
    this.mainlandGroup.add(lagoonNorthWall);

    // 4. Florida Straits Channel Marker Gate & Scenic Outer Keys Cays
    const gateGroup = new THREE.Group();
    [-12, 42].forEach((gz, idx) => {
      const pylon = new THREE.Mesh(
        new THREE.CylinderGeometry(0.9, 1.2, 7.5, 10),
        new THREE.MeshStandardMaterial({ color: idx === 0 ? 0xff2a85 : 0x00f0ff, roughness: 0.4, metalness: 0.35 })
      );
      pylon.position.set(198, 2.5, gz);
      const beacon = new THREE.Mesh(
        new THREE.SphereGeometry(0.75, 10, 10),
        new THREE.MeshBasicMaterial({ color: idx === 0 ? 0xff2a85 : 0x00f0ff })
      );
      beacon.position.set(198, 6.8, gz);
      gateGroup.add(pylon, beacon);
    });

    const caySandMat = new THREE.MeshStandardMaterial({
      map: this.textures.sandMap,
      normalMap: this.textures.sandNormal,
      normalScale: new THREE.Vector2(0.75, 0.75),
      roughness: 0.94,
    });
    const cayTrunkMat = new THREE.MeshStandardMaterial({ color: 0x7a5c4f, roughness: 0.88 });
    const cayFrondMat = new THREE.MeshStandardMaterial({ color: 0x16a34a, roughness: 0.65, side: THREE.DoubleSide });
    [
      { x: 182, z: 134, r: 15, shack: true },
      { x: 224, z: -108, r: 12, shack: false },
    ].forEach((cay) => {
      const islet = new THREE.Mesh(new THREE.CylinderGeometry(cay.r, cay.r + 3.5, 1.1, 20), caySandMat);
      islet.position.set(cay.x, -0.1, cay.z);
      gateGroup.add(islet);

      for (let t = 0; t < 4; t++) {
        const ang = (t / 4) * Math.PI * 2 + 0.5;
        const px = cay.x + Math.cos(ang) * (cay.r * 0.45);
        const pz = cay.z + Math.sin(ang) * (cay.r * 0.45);
        const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.36, 6.5, 6), cayTrunkMat);
        trunk.position.set(px, 3.4, pz);
        gateGroup.add(trunk);
        for (let f = 0; f < 5; f++) {
          const fGeo = new THREE.ConeGeometry(1.1, 3.4, 4);
          fGeo.rotateX(Math.PI / 2.7);
          const frond = new THREE.Mesh(fGeo, cayFrondMat);
          frond.position.set(px, 6.6, pz);
          frond.rotation.y = (f / 5) * Math.PI * 2;
          gateGroup.add(frond);
        }
      }

      if (cay.shack) {
        const shack = new THREE.Mesh(
          new THREE.BoxGeometry(6, 3.6, 5),
          new THREE.MeshStandardMaterial({ color: 0x9a3412, roughness: 0.82 })
        );
        shack.position.set(cay.x, 2.1, cay.z);
        gateGroup.add(shack);
        const jetty = new THREE.Mesh(
          new THREE.BoxGeometry(8, 0.55, 3.5),
          new THREE.MeshStandardMaterial({ map: this.textures.boardwalkMap, roughness: 0.82 })
        );
        jetty.position.set(cay.x - cay.r - 1.5, 0.35, cay.z);
        gateGroup.add(jetty);
      }
    });
    this.scene.add(gateGroup);

    // 5. Precision Asphalt Roads, Causeway Bridge, Sidewalks & Crosswalks
    this.buildRoadNetwork();

    // 6. 1980s Miami Traffic Lights & Stop Signs
    this.buildTrafficSignalsAndSigns();

    // 7. Street Lamps, Benches, Payphones, Beach Umbrellas & Horizon Skyline
    this.buildLandscapeProps();

    // 8. Detailed Miami Architecture, Sports Complex, Fort Biscayne, Havana & Underwater Reefs
    this.buildCommercialBlocks();
    this.buildDowntownSkyscrapers();
    this.buildStarIslandMansion();
    this.buildSportsAndEntertainmentDistrict();
    this.buildDockyardAndBoats();
    this.buildViceAirport();
    this.buildFortBiscayneMilitaryBase();
    this.buildHavanaDistrict();
    this.buildUnderwaterReefWorld();
    this.buildPalmTrees();
    this.buildArtBillboards();
  }

  private buildArtBillboards() {
    const maxAniso = Math.min(8, Math.max(1, this.renderer.capabilities.getMaxAnisotropy()));
    const loader = new THREE.TextureLoader();

    const frameMat = new THREE.MeshStandardMaterial({
      color: 0x1e293b,
      roughness: 0.38,
      metalness: 0.72,
    });
    const trimMat = new THREE.MeshStandardMaterial({
      color: 0xf43f5e,
      emissive: 0xff2a85,
      emissiveIntensity: 0.6,
      roughness: 0.3,
      metalness: 0.4,
    });

    const placements: Array<{
      x: number;
      z: number;
      rotY: number;
      width: number;
      height: number;
      elevation: number;
      title: string;
      accent: string;
      imageUrl: string;
    }> = [
      {
        x: 79,
        z: -32,
        rotY: -Math.PI / 2,
        width: 11.5,
        height: 6.4,
        elevation: 6.6,
        title: 'THE BABYLON VIP',
        accent: '#ff2a85',
        imageUrl: '/src/assets/images/babylon_club_casino_1796566809507.jpg',
      },
      {
        x: 24,
        z: -90,
        rotY: -0.35,
        width: 11.0,
        height: 6.2,
        elevation: 6.5,
        title: 'VICE COMMERCE',
        accent: '#00f0ff',
        imageUrl: '/src/assets/images/vice_commerce_strip_1796643897037.jpg',
      },
      {
        x: -66,
        z: -28,
        rotY: 0.45,
        width: 11.5,
        height: 6.4,
        elevation: 6.8,
        title: 'VICE SYNDICATE',
        accent: '#ff2a85',
        imageUrl: '/src/assets/images/title_vice_skyline_1796566805069.jpg',
      },
      {
        x: 114,
        z: -56,
        rotY: -Math.PI / 2,
        width: 11.0,
        height: 6.2,
        elevation: 6.4,
        title: 'BISCAYNE REEF',
        accent: '#00f0ff',
        imageUrl: '/src/assets/images/biscayne_marina_reef_1796643897008.jpg',
      },
      {
        x: -132,
        z: 68,
        rotY: Math.PI / 4,
        width: 12.0,
        height: 6.6,
        elevation: 7.0,
        title: 'FORT BISCAYNE',
        accent: '#f59e0b',
        imageUrl: '/src/assets/images/fort_biscayne_raid_1796643896599.jpg',
      },
      {
        x: 298,
        z: -6,
        rotY: -Math.PI / 2,
        width: 12.0,
        height: 6.6,
        elevation: 6.8,
        title: 'HAVANA 1986',
        accent: '#facc15',
        imageUrl: '/src/assets/images/havana_malecon_vista_1796643895814.jpg',
      },
      {
        x: 12,
        z: -133,
        rotY: -0.3,
        width: 6.2,
        height: 8.2,
        elevation: 6.6,
        title: 'THE WORLD IS YOURS',
        accent: '#f59e0b',
        imageUrl: '/src/assets/images/portrait_tony_montana_1796643896746.jpg',
      },
    ];

    placements.forEach((b) => {
      const board = new THREE.Group();

      // Twin architectural steel support pylons
      const pylonGeo = new THREE.CylinderGeometry(0.24, 0.3, b.elevation - b.height * 0.4, 8);
      const pylonOffset = b.width * 0.34;
      [-pylonOffset, pylonOffset].forEach((px) => {
        const pylon = new THREE.Mesh(pylonGeo, frameMat);
        pylon.position.set(px, (b.elevation - b.height * 0.4) / 2, 0);
        pylon.castShadow = !this.isSoftwareGl;
        board.add(pylon);
      });

      // Steel backing cabinet
      const cabinet = new THREE.Mesh(new THREE.BoxGeometry(b.width + 0.7, b.height + 0.7, 0.45), frameMat);
      cabinet.position.set(0, b.elevation, 0);
      cabinet.castShadow = !this.isSoftwareGl;
      board.add(cabinet);

      // Subtle neon rim bar at top & bottom of cabinet
      const neonTop = new THREE.Mesh(new THREE.BoxGeometry(b.width + 0.8, 0.16, 0.52), trimMat);
      neonTop.position.set(0, b.elevation + b.height / 2 + 0.38, 0);
      board.add(neonTop);

      // Instant crisp fallback canvas texture until JPEG finishes loading
      const fallbackTex = this.textures.createNeonSignTexture(b.title, b.accent);
      const panelMat = new THREE.MeshStandardMaterial({
        map: fallbackTex,
        emissiveMap: fallbackTex,
        emissive: 0xffffff,
        emissiveIntensity: 0.24,
        roughness: 0.42,
        metalness: 0.08,
      });

      loader.load(b.imageUrl, (loadedTex) => {
        loadedTex.colorSpace = THREE.SRGBColorSpace;
        loadedTex.anisotropy = maxAniso;
        loadedTex.needsUpdate = true;
        this.extraDisposableTextures.push(loadedTex);
        panelMat.map = loadedTex;
        panelMat.emissiveMap = loadedTex;
        panelMat.needsUpdate = true;
      });

      const frontArt = new THREE.Mesh(new THREE.PlaneGeometry(b.width, b.height), panelMat);
      frontArt.position.set(0, b.elevation, 0.24);
      board.add(frontArt);

      const backArt = new THREE.Mesh(new THREE.PlaneGeometry(b.width, b.height), panelMat);
      backArt.rotation.y = Math.PI;
      backArt.position.set(0, b.elevation, -0.24);
      board.add(backArt);

      board.position.set(b.x, 0.08, b.z);
      board.rotation.y = b.rotY;
      if (b.x > 250 && this.havanaGroup) {
        this.havanaGroup.add(board);
      } else {
        this.mainlandGroup.add(board);
      }
      this.addBuildingCollider(b.x, b.z, Math.max(2.0, b.width * 0.45), 1.4);
    });
  }

  private buildRoadNetwork() {
    const roadMat = new THREE.MeshStandardMaterial({
      map: this.textures.asphaltMap,
      roughnessMap: this.textures.asphaltRoughness,
      normalMap: this.textures.asphaltNormal,
      normalScale: new THREE.Vector2(0.7, 0.7),
      roughness: 0.5,
      metalness: 0.24,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1,
    });

    const createRoad = (x: number, z: number, w: number, l: number, rotate90 = false) => {
      const geo = new THREE.PlaneGeometry(w, l);
      geo.rotateX(-Math.PI / 2);
      if (rotate90) geo.rotateY(Math.PI / 2);
      const road = new THREE.Mesh(geo, roadMat);
      road.position.set(x, 0.04, z);
      road.receiveShadow = !this.isSoftwareGl;
      this.mainlandGroup.add(road);
    };

    // North-South Avenues (x = -165 Speedway, -80 Little Havana, -20 Biscayne, 40 Ocean Dr)
    createRoad(-165, -80, 16, 260, false); // West Speedway & Track Blvd
    createRoad(-80, -3.5, 16, 207, false); // Little Havana Blvd
    createRoad(-20, -50, 16, 300, false);  // Biscayne Ave + Star Island Causeway + Stadium
    createRoad(40, -52, 16, 304, false);   // Ocean Drive + North Sports Bridge
    createRoad(-45, 145, 14, 110, false);  // South Keys Waterfront Spur

    // East-West Cross Streets (z = -176 Stadium Way, -100, -40, 20, 85, 186 South Keys Way)
    createRoad(-55, -176, 14, 290, true);  // North Biscayne Stadium & Race Track Blvd
    createRoad(-22.5, -100, 14, 240, true); // N Causeway Blvd
    createRoad(-22.5, -40, 14, 205, true);  // Flagler Blvd
    createRoad(-22.5, 20, 14, 205, true);   // Calle Ocho / 8th St
    createRoad(-36, 85, 14, 296, true);     // Port, Airport & Fort Biscayne Expressway
    createRoad(-62, 186, 14, 180, true);    // South Keys Marina Way

    // Biscayne Causeway Bridge across Star Island Channel (z = -128..-108, x = -20)
    const bridgeDeck = new THREE.Mesh(
      new THREE.BoxGeometry(17.5, 0.6, 21),
      new THREE.MeshStandardMaterial({ color: 0x64748b, roughness: 0.8 })
    );
    bridgeDeck.position.set(-20, -0.05, -118);
    this.mainlandGroup.add(bridgeDeck);

    [-28.5, -11.5].forEach((rx) => {
      const rail = new THREE.Mesh(
        new THREE.BoxGeometry(0.7, 1.35, 21),
        new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.65 })
      );
      rail.position.set(rx, 0.7, -118);
      this.mainlandGroup.add(rail);
    });

    // Raised Concrete Sidewalk Blocks
    const curbMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.85, metalness: 0.06 });
    const sidewalkBlocks: Array<[number, number, number, number]> = [
      // West corridor (x = -122..-88)
      [-105, -70, 34, 46],
      [-105, -10, 34, 46],
      [-105, 52, 34, 50],
      // Little Havana / West-Central blocks (x = -72..-28)
      [-50, -70, 44, 46],
      [-50, -10, 44, 46],
      [-50, 52, 44, 50],
      // Downtown / Financial blocks (x = -12..+32)
      [10, -70, 44, 46],
      [10, -10, 44, 46],
      [10, 52, 44, 50],
      // Ocean Drive Strip blocks (x = +48..+80)
      [64, -70, 32, 46],
      [64, -10, 32, 46],
      [64, 52, 32, 50],
    ];
    sidewalkBlocks.forEach(([sx, sz, sw, sd]) => {
      const pad = new THREE.Mesh(new THREE.BoxGeometry(sw, 0.14, sd), curbMat);
      pad.position.set(sx, 0.07, sz);
      pad.receiveShadow = !this.isSoftwareGl;
      this.mainlandGroup.add(pad);
    });

    // White Zebra Crosswalk Stripes at Major Intersections
    const stripeMat = new THREE.MeshBasicMaterial({ color: 0xf8fafc });
    const stripeGeo = new THREE.PlaneGeometry(1.1, 3.2);
    stripeGeo.rotateX(-Math.PI / 2);

    const crossCoords: Array<[number, number]> = [];
    [-80, -20, 40].forEach((ix) => {
      [-100, -40, 20, 85].forEach((iz) => {
        crossCoords.push([ix, iz]);
      });
    });

    const totalStripes = crossCoords.length * 12;
    const crosswalks = new THREE.InstancedMesh(stripeGeo, stripeMat, totalStripes);
    let idx = 0;
    crossCoords.forEach(([ix, iz]) => {
      for (let s = -1; s <= 1; s++) {
        // North & South zebra bars
        _dummyObj.position.set(ix + s * 3.4, 0.055, iz - 9.2);
        _dummyObj.rotation.set(0, 0, 0);
        _dummyObj.updateMatrix();
        crosswalks.setMatrixAt(idx++, _dummyObj.matrix);

        _dummyObj.position.set(ix + s * 3.4, 0.055, iz + 9.2);
        _dummyObj.updateMatrix();
        crosswalks.setMatrixAt(idx++, _dummyObj.matrix);

        // East & West zebra bars
        _dummyObj.position.set(ix - 10.2, 0.055, iz + s * 3.0);
        _dummyObj.rotation.set(0, Math.PI / 2, 0);
        _dummyObj.updateMatrix();
        crosswalks.setMatrixAt(idx++, _dummyObj.matrix);

        _dummyObj.position.set(ix + 10.2, 0.055, iz + s * 3.0);
        _dummyObj.updateMatrix();
        crosswalks.setMatrixAt(idx++, _dummyObj.matrix);
      }
    });
    crosswalks.computeBoundingSphere();
    this.mainlandGroup.add(crosswalks);
  }

  private buildTrafficSignalsAndSigns() {
    const signalNodes: Array<[number, number, number]> = [
      [-80, -40, 0],
      [-20, -40, 12],
      [40, -40, 0],
      [-80, 20, 12],
      [-20, 20, 0],
      [40, 20, 12],
    ];

    signalNodes.forEach(([ix, iz, offset]) => {
      const rig = createTrafficLightRig();
      rig.group.position.set(ix, 0, iz);
      this.mainlandGroup.add(rig.group);
      this.intersections.push({
        x: ix,
        z: iz,
        kind: 'signal',
        rig,
        phaseOffset: offset,
        playerCooldown: 0,
      });
    });

    const stopNodes: Array<[number, number]> = [
      [-80, -100],
      [-20, -100],
      [40, -100],
      [-20, 85],
      [40, 85],
    ];

    stopNodes.forEach(([ix, iz]) => {
      this.intersections.push({
        x: ix,
        z: iz,
        kind: 'stop',
        phaseOffset: 0,
        playerCooldown: 0,
      });

      const s1 = createStopSignRig(this.textures.stopSignMap);
      s1.position.set(ix - 9.4, 0, iz + 8.6);
      this.mainlandGroup.add(s1);

      const s2 = createStopSignRig(this.textures.stopSignMap);
      s2.position.set(ix + 9.4, 0, iz - 8.6);
      s2.rotation.y = Math.PI;
      this.mainlandGroup.add(s2);
    });
  }

  private getIntersectionSignalState(inter: TrafficIntersection): {
    nsState: 'green' | 'yellow' | 'red';
    ewState: 'green' | 'yellow' | 'red';
  } {
    if (inter.kind === 'stop') {
      return { nsState: 'green', ewState: 'green' };
    }
    const t = (this.signalTimer + inter.phaseOffset) % 24;
    if (t < 10) return { nsState: 'green', ewState: 'red' };
    if (t < 12) return { nsState: 'yellow', ewState: 'red' };
    if (t < 22) return { nsState: 'red', ewState: 'green' };
    return { nsState: 'red', ewState: 'yellow' };
  }

  private buildLandscapeProps() {
    // 1. 1980s Cobra-Head Sodium Vapor Street Lamps along Avenues & Causeway Bridge
    const lampCoords: Array<[number, number, number]> = [];
    [-90, -70, -30, -10, 30, 50].forEach((lx) => {
      const armDir = lx === -90 || lx === -30 || lx === 30 ? 1 : -1;
      [-72, -12, 48].forEach((lz) => lampCoords.push([lx, lz, armDir]));
    });
    lampCoords.push([-28, -118, 1], [-12, -118, -1]);

    const poleGeo = new THREE.CylinderGeometry(0.13, 0.19, 6.6, 6);
    const poleMat = new THREE.MeshStandardMaterial({ color: 0x475569, metalness: 0.7, roughness: 0.38 });
    const poles = new THREE.InstancedMesh(poleGeo, poleMat, lampCoords.length);

    const armGeo = new THREE.BoxGeometry(2.0, 0.16, 0.18);
    const arms = new THREE.InstancedMesh(armGeo, poleMat, lampCoords.length);

    const bulbGeo = new THREE.BoxGeometry(0.65, 0.22, 0.36);
    const bulbMat = new THREE.MeshBasicMaterial({ color: 0xfef08a });
    const bulbs = new THREE.InstancedMesh(bulbGeo, bulbMat, lampCoords.length);

    lampCoords.forEach(([lx, lz, dir], i) => {
      _dummyObj.position.set(lx, 3.3, lz);
      _dummyObj.rotation.set(0, 0, 0);
      _dummyObj.scale.set(1, 1, 1);
      _dummyObj.updateMatrix();
      poles.setMatrixAt(i, _dummyObj.matrix);

      _dummyObj.position.set(lx + dir * 0.9, 6.5, lz);
      _dummyObj.updateMatrix();
      arms.setMatrixAt(i, _dummyObj.matrix);

      _dummyObj.position.set(lx + dir * 1.65, 6.36, lz);
      _dummyObj.updateMatrix();
      bulbs.setMatrixAt(i, _dummyObj.matrix);
    });
    poles.computeBoundingSphere();
    arms.computeBoundingSphere();
    bulbs.computeBoundingSphere();
    this.mainlandGroup.add(poles, arms, bulbs);

    // 2. Ocean Drive Boardwalk Globe Lamps, Benches & Payphones (with Solid Colliders!)
    const globeMat = new THREE.MeshBasicMaterial({ color: 0xfef9c3 });
    for (let bz = -90; bz <= 60; bz += 25) {
      const postGroup = new THREE.Group();
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.15, 3.6, 6), poleMat);
      post.position.set(0, 1.8, 0);
      const globe = new THREE.Mesh(new THREE.SphereGeometry(0.32, 8, 8), globeMat);
      globe.position.set(0, 3.7, 0);
      postGroup.add(post, globe);
      postGroup.position.set(81.5, 0, bz);
      this.mainlandGroup.add(postGroup);
      this.detailMeshes.push(postGroup);
      this.addBuildingCollider(81.5, bz, 0.55, 0.55);

      const bench = new THREE.Mesh(
        new THREE.BoxGeometry(0.8, 0.65, 2.4),
        new THREE.MeshStandardMaterial({ color: 0x78350f, roughness: 0.78 })
      );
      bench.position.set(79.5, 0.35, bz + 6);
      this.mainlandGroup.add(bench);
      this.detailMeshes.push(bench);
      this.addBuildingCollider(79.5, bz + 6, 0.85, 2.4);
    }

    [
      [-71, 46],
      [-11, -18],
      [49, 4],
    ].forEach(([px, pz], idx) => {
      const booth = new THREE.Group();
      const frame = new THREE.Mesh(
        new THREE.BoxGeometry(1.1, 2.4, 1.1),
        new THREE.MeshStandardMaterial({ color: 0x0284c7, roughness: 0.45, metalness: 0.35 })
      );
      frame.position.y = 1.2;
      const sign = new THREE.Mesh(new THREE.BoxGeometry(1.14, 0.32, 1.14), new THREE.MeshBasicMaterial({ color: 0xfef08a }));
      sign.position.y = 2.52;
      booth.add(frame, sign);
      booth.position.set(px, 0.14, pz);
      this.mainlandGroup.add(booth);
      this.detailMeshes.push(booth);
      const colIdx = this.addBuildingCollider(px, pz, 1.15, 1.15);
      this.registerDestructibleStructure(`booth_${idx}`, 'stall', booth, px, pz, 35, colIdx);
    });

    // 3. South Beach Umbrellas & Lifeguard Stand (Destructible + Solid Colliders!)
    const umbrellaColors = [0xe11d48, 0x0891b2, 0xd97706, 0x10b981];
    for (let i = 0; i < 8; i++) {
      const ux = 96 + (i % 2) * 11;
      const uz = -85 + i * 20;
      const umb = new THREE.Group();
      const stick = new THREE.Mesh(
        new THREE.CylinderGeometry(0.08, 0.08, 2.4, 6),
        new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.5 })
      );
      stick.position.y = 1.2;
      const canopy = new THREE.Mesh(
        new THREE.ConeGeometry(1.9, 0.85, 6),
        new THREE.MeshStandardMaterial({ color: umbrellaColors[i % umbrellaColors.length], roughness: 0.72 })
      );
      canopy.position.y = 2.4;
      umb.add(stick, canopy);
      umb.position.set(ux, 0, uz);
      this.mainlandGroup.add(umb);
      this.detailMeshes.push(umb);
      const colIdx = this.addBuildingCollider(ux, uz, 0.75, 0.75);
      this.registerDestructibleStructure(`umb_${i}`, 'umbrella', umb, ux, uz, 22, colIdx);
    }

    const stand = new THREE.Group();
    const deck = new THREE.Mesh(
      new THREE.BoxGeometry(3.2, 2.6, 3.2),
      new THREE.MeshStandardMaterial({ color: 0xf472b6, roughness: 0.65 })
    );
    deck.position.y = 1.8;
    const roof = new THREE.Mesh(
      new THREE.ConeGeometry(2.6, 1.4, 4),
      new THREE.MeshStandardMaterial({ color: 0x06b6d4, roughness: 0.6 })
    );
    roof.rotation.y = Math.PI / 4;
    roof.position.y = 3.8;
    stand.add(deck, roof);
    stand.position.set(106, 0, -14);
    this.mainlandGroup.add(stand);
    this.addBuildingCollider(106, -14, 3.2, 3.2);

    // 4. Distant Multi-Layer Liberty-Mood Miami Horizon Skyline (pushed back beyond 2x North Sports District)
    const horizonMat1 = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.75 });
    const horizonMat2 = new THREE.MeshStandardMaterial({ color: 0x312e81, roughness: 0.72 });
    for (let i = 0; i < 24; i++) {
      const h = 32 + (i % 5) * 16;
      const bx = -240 + i * 22;
      const block = new THREE.Mesh(new THREE.BoxGeometry(14, h, 14), i % 2 === 0 ? horizonMat1 : horizonMat2);
      block.position.set(bx, h / 2 - 1, -290);
      this.mainlandGroup.add(block);
    }
    for (let j = 0; j < 16; j++) {
      const h = 26 + (j % 4) * 13;
      const bz = -220 + j * 26;
      const wTower = new THREE.Mesh(new THREE.BoxGeometry(14, h, 14), horizonMat1);
      wTower.position.set(-295, h / 2 - 1, bz);
      this.mainlandGroup.add(wTower);
    }

    // 5. Everglades Marsh Backdrop & Elevated I-95 Coastal Freeway Pillars (Western Fringe)
    const evergladesMat = new THREE.MeshStandardMaterial({ color: 0x166534, roughness: 0.94 });
    const gladesFloor = new THREE.Mesh(new THREE.PlaneGeometry(180, 460), evergladesMat);
    gladesFloor.rotation.x = -Math.PI / 2;
    gladesFloor.position.set(-345, -0.1, 10);
    this.mainlandGroup.add(gladesFloor);

    const ridgeMat = new THREE.MeshStandardMaterial({ color: 0x1e3a2f, roughness: 0.9 });
    for (let k = 0; k < 10; k++) {
      const hill = new THREE.Mesh(new THREE.ConeGeometry(28 + (k % 3) * 10, 16 + (k % 4) * 6, 7), ridgeMat);
      hill.position.set(-375 + (k % 2) * 18, 7, -180 + k * 42);
      this.mainlandGroup.add(hill);
    }

    const i95Deck = new THREE.Mesh(
      new THREE.BoxGeometry(14, 1.2, 420),
      new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.72 })
    );
    i95Deck.position.set(-245, 7.2, -10);
    this.mainlandGroup.add(i95Deck);
    for (let pz = -180; pz <= 160; pz += 34) {
      const pier = new THREE.Mesh(
        new THREE.BoxGeometry(2.4, 7.2, 2.4),
        new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.8 })
      );
      pier.position.set(-245, 3.6, pz);
      this.mainlandGroup.add(pier);
    }
  }

  private addDoubleDoorPortal(
    parent: THREE.Object3D,
    x: number,
    y: number,
    z: number,
    neonHex: number,
    rotY = 0,
    colonial = false
  ) {
    const portal = new THREE.Group();
    const surround = new THREE.Mesh(
      new THREE.BoxGeometry(3.4, 3.1, 0.38),
      new THREE.MeshStandardMaterial({
        color: colonial ? 0x451a03 : 0x1e293b,
        roughness: 0.58,
        metalness: colonial ? 0.12 : 0.35,
      })
    );
    surround.position.set(0, 1.55, 0);
    portal.add(surround);

    const transom = new THREE.Mesh(
      new THREE.BoxGeometry(2.8, 0.5, 0.12),
      new THREE.MeshBasicMaterial({ color: neonHex })
    );
    transom.position.set(0, 2.7, 0.14);
    portal.add(transom);

    const doorMat = new THREE.MeshStandardMaterial({
      color: colonial ? 0x3b1c0b : 0x271c19,
      roughness: 0.65,
      metalness: 0.1,
    });
    const brassMat = new THREE.MeshStandardMaterial({ color: 0xfbbf24, metalness: 0.9, roughness: 0.2 });

    [-0.68, 0.68].forEach((dx) => {
      const leaf = new THREE.Mesh(new THREE.BoxGeometry(1.28, 2.3, 0.12), doorMat);
      leaf.position.set(dx, 1.18, 0.15);
      const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.72, 8), brassMat);
      handle.position.set(dx > 0 ? -0.42 : 0.42, 0, 0.11);
      leaf.add(handle);
      const kick = new THREE.Mesh(new THREE.BoxGeometry(1.22, 0.24, 0.02), brassMat);
      kick.position.set(0, -0.94, 0.07);
      leaf.add(kick);
      portal.add(leaf);
    });

    portal.position.set(x, y, z);
    portal.rotation.y = rotY;
    parent.add(portal);
  }

  private addBuildingCollider(cx: number, cz: number, w: number, d: number): number {
    this.buildingColliders.push({
      minX: cx - w / 2 - 0.85,
      maxX: cx + w / 2 + 0.85,
      minZ: cz - d / 2 - 0.85,
      maxZ: cz + d / 2 + 0.85,
      active: true,
    });
    return this.buildingColliders.length - 1;
  }

  private registerDestructibleStructure(
    id: string,
    type: DestructibleProp['type'],
    mesh: THREE.Group,
    x: number,
    z: number,
    maxHealth: number,
    colliderIndex?: number
  ) {
    const rubble = new THREE.Mesh(
      new THREE.CylinderGeometry(1.15, 1.35, 0.25, 8),
      new THREE.MeshStandardMaterial({ color: 0x1e1b18, roughness: 0.95 })
    );
    rubble.position.set(x, 0.14, z);
    rubble.visible = false;
    this.mainlandGroup.add(rubble);
    this.destructibles.push({
      id,
      type,
      mesh,
      rubbleMesh: rubble,
      colliderIndex,
      health: maxHealth,
      maxHealth,
      destroyed: false,
      smoking: false,
      smokeTimer: 0,
      rebuildTimer: 0,
      position: new THREE.Vector3(x, 0.14, z),
    });
  }

  private createDoorwayMarker(id: InteriorId, name: string, x: number, z: number, colorHex: number) {
    const ring = new THREE.Mesh(
      new THREE.RingGeometry(1.15, 1.6, 24),
      new THREE.MeshBasicMaterial({ color: colorHex, side: THREE.DoubleSide })
    );
    ring.rotation.x = -Math.PI / 2;
    ring.position.set(x, 0.17, z);
    if (x > 250 && this.havanaGroup) {
      this.havanaGroup.add(ring);
    } else {
      this.mainlandGroup.add(ring);
    }

    const pillar = new THREE.Mesh(
      new THREE.CylinderGeometry(0.95, 0.95, 2.8, 16, 1, true),
      new THREE.MeshBasicMaterial({
        color: colorHex,
        transparent: true,
        opacity: 0.22,
        side: THREE.DoubleSide,
        depthWrite: false,
      })
    );
    pillar.position.set(0, 1.4, 0);
    ring.add(pillar);

    this.doorways.push({
      id,
      name,
      position: new THREE.Vector3(x, 0.14, z),
      ringMesh: ring,
    });
  }

  private buildCommercialBlocks() {
    const buildings: Array<{
      name: string;
      color: number;
      neon: string;
      neonHex: number;
      x: number;
      z: number;
      w: number;
      d: number;
      h: number;
      interior: InteriorId;
      awningColor?: number;
      doorOffsetZ?: number;
      entranceSide?: 'south' | 'north' | 'west' | 'east';
      useBrick?: boolean;
    }> = [
      // Civic District (x = -105, z = -10): Miami City Hall
      { name: 'MIAMI CITY HALL', color: 0xd6d3cd, neon: '#facc15', neonHex: 0xfacc15, x: -105, z: -10, w: 20, d: 15, h: 17, interior: 'city_hall', awningColor: 0x1e3a8a, doorOffsetZ: 2.0 },

      // West Block (x = -50)
      { name: 'HAVANA BODEGA', color: 0xc2592b, neon: '#22c55e', neonHex: 0x22c55e, x: -50, z: 52, w: 18, d: 16, h: 9.5, interior: 'havana_bodega', awningColor: 0x16a34a, doorOffsetZ: 2.0, useBrick: true },
      { name: 'VICE BURGER', color: 0xe6dcc8, neon: '#f43f5e', neonHex: 0xf43f5e, x: -50, z: -10, w: 18, d: 14, h: 7.5, interior: 'diner_west', awningColor: 0xf43f5e, doorOffsetZ: 2.0 },
      { name: 'AMMU-VICE GUNS', color: 0x44403c, neon: '#ef4444', neonHex: 0xef4444, x: -50, z: -70, w: 18, d: 14, h: 8.5, interior: 'gun_shop', awningColor: 0x991b1b, doorOffsetZ: 2.0, useBrick: true },

      // Central Financial & Auto Block (x = 10)
      { name: 'SUNBANK MIAMI', color: 0x526071, neon: '#38bdf8', neonHex: 0x38bdf8, x: 10, z: -10, w: 20, d: 16, h: 16, interior: 'sun_bank', doorOffsetZ: 2.0 },
      { name: 'SUNSHINE MOTORS', color: 0xd1d8e0, neon: '#00f0ff', neonHex: 0x00f0ff, x: 10, z: -72, w: 20, d: 14, h: 9, interior: 'car_dealer', awningColor: 0x0284c7, doorOffsetZ: 2.0 },
      { name: 'TROPICANA TACOS', color: 0xe5be53, neon: '#14b8a6', neonHex: 0x14b8a6, x: 10, z: 52, w: 18, d: 14, h: 7.5, interior: 'diner_east', awningColor: 0x0d9488, doorOffsetZ: 2.0 },

      // Ocean Drive Strip (x = 65)
      { name: 'FLAMINGO HOTEL', color: 0x2c9f7e, neon: '#00f0ff', neonHex: 0x00f0ff, x: 65, z: -70, w: 18, d: 16, h: 15, interior: 'flamingo_hotel', awningColor: 0xec4899, doorOffsetZ: 1.5 },
      { name: 'THE BABYLON', color: 0xd1548e, neon: '#ff2a85', neonHex: 0xff2a85, x: 65, z: -10, w: 18, d: 16, h: 17, interior: 'babylon_club', awningColor: 0x7e22ce, doorOffsetZ: 1.5 },
      { name: 'COLONY STRIP CLUB', color: 0xd99b26, neon: '#f43f5e', neonHex: 0xf43f5e, x: 65, z: 52, w: 18, d: 16, h: 15, interior: 'colony_strip', awningColor: 0xbe123c, doorOffsetZ: 1.5 },

      // Enterable Side Businesses & City Venues (Street-Facing Doors + Zero Overlap)
      { name: 'NEON PALMS STUDIO', color: 0x7e3af2, neon: '#a855f7', neonHex: 0xa855f7, x: 26, z: 48, w: 11, d: 12, h: 11, interior: 'record_studio', awningColor: 0x581c87, doorOffsetZ: 2.0, useBrick: true },
      { name: 'BISCAYNE FREIGHT', color: 0x576370, neon: '#06b6d4', neonHex: 0x06b6d4, x: -65, z: 34, w: 12, d: 10, h: 9.5, interior: 'import_brokerage', awningColor: 0x0e7490, doorOffsetZ: 2.0, useBrick: true },
      { name: 'REEF DIVE MARINA', color: 0x0ea5e9, neon: '#00f0ff', neonHex: 0x00f0ff, x: 112, z: -36, w: 12, d: 12, h: 8.5, interior: 'dive_marina', awningColor: 0x0284c7, doorOffsetZ: 1.5 },
      { name: 'VICE COUTURE', color: 0xdb2777, neon: '#ff2a85', neonHex: 0xff2a85, x: 65, z: 34, w: 14, d: 10, h: 10.5, interior: 'couture_boutique', awningColor: 0x831843, doorOffsetZ: 2.0 },
      { name: 'BISCAYNE LANES BOWLING', color: 0x3730a3, neon: '#00f0ff', neonHex: 0x00f0ff, x: -5, z: 38, w: 11, d: 11, h: 8.5, interior: 'bowling_alley', awningColor: 0x0284c7, entranceSide: 'north' },
      { name: 'NEON PALMS ROLLER RINK', color: 0x6b21a8, neon: '#ff2a85', neonHex: 0xff2a85, x: 54, z: 68, w: 12, d: 11, h: 9.0, interior: 'roller_rink', awningColor: 0xdb2777, entranceSide: 'west' },
      { name: 'METRO-DADE PRECINCT', color: 0x475569, neon: '#38bdf8', neonHex: 0x38bdf8, x: -98, z: 41, w: 14, d: 13, h: 12.5, interior: 'police_station', awningColor: 0x1e3a8a, doorOffsetZ: 2.3, useBrick: true },
      { name: "MAC'S SALTY ANCHOR BAR", color: 0x7c2d12, neon: '#f97316', neonHex: 0xf97316, x: -45, z: 208, w: 18, d: 14, h: 8.2, interior: 'dive_bar', awningColor: 0x9a3412, entranceSide: 'north', useBrick: true },
    ];

    buildings.forEach((b) => {
      const group = new THREE.Group();

      const bMesh = new THREE.Mesh(
        new THREE.BoxGeometry(b.w, b.h, b.d),
        new THREE.MeshStandardMaterial({
          color: b.color,
          map: b.useBrick ? this.textures.brickFacadeMap : this.textures.facadeMap,
          normalMap: b.useBrick ? this.textures.brickFacadeNormal : this.textures.facadeNormal,
          normalScale: new THREE.Vector2(0.85, 0.85),
          roughness: b.useBrick ? 0.84 : 0.72,
          metalness: 0.08,
        })
      );
      bMesh.position.y = b.h / 2;
      bMesh.castShadow = !this.isSoftwareGl;
      bMesh.receiveShadow = !this.isSoftwareGl;
      group.add(bMesh);

      if (b.h >= 12) {
        const setback = new THREE.Mesh(
          new THREE.BoxGeometry(b.w * 0.68, 2.6, b.d * 0.68),
          new THREE.MeshStandardMaterial({ color: b.color, roughness: 0.74, metalness: 0.08 })
        );
        setback.position.y = b.h + 1.8;
        group.add(setback);
      }

      const hvac = new THREE.Mesh(
        new THREE.BoxGeometry(2.8, 1.1, 2.2),
        new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.6, metalness: 0.45 })
      );
      hvac.position.set(-b.w * 0.22, b.h + (b.h >= 12 ? 3.6 : 1.35), -b.d * 0.15);
      group.add(hvac);

      const lobby = new THREE.Mesh(
        new THREE.BoxGeometry(b.w * 0.78, 3.2, b.d + 0.3),
        new THREE.MeshStandardMaterial({
          color: 0x0f172a,
          emissive: b.neonHex,
          emissiveIntensity: 0.14,
          roughness: 0.38,
          metalness: 0.42,
        })
      );
      lobby.position.y = 1.6;
      group.add(lobby);

      const side = b.entranceSide || 'south';
      const faceDist = side === 'west' || side === 'east' ? b.w / 2 : b.d / 2;
      const portalRig = new THREE.Group();
      portalRig.rotation.y =
        side === 'north' ? Math.PI : side === 'west' ? -Math.PI / 2 : side === 'east' ? Math.PI / 2 : 0;

      if (b.awningColor) {
        const awning = new THREE.Mesh(
          new THREE.BoxGeometry(Math.min(b.w, b.d) * 0.72, 0.35, 2.2),
          new THREE.MeshStandardMaterial({ color: b.awningColor, roughness: 0.68, metalness: 0.06 })
        );
        awning.position.set(0, 3.45, faceDist + 1.05);
        awning.rotation.x = 0.22;
        portalRig.add(awning);
      }

      this.addDoubleDoorPortal(portalRig, 0, 0, faceDist + 0.14, b.neonHex, 0, false);

      const signTex = this.textures.createNeonSignTexture(b.name, b.neon);
      const signMesh = new THREE.Mesh(
        new THREE.PlaneGeometry(Math.min(14, Math.min(b.w, b.d) * 0.85), 3.0),
        new THREE.MeshBasicMaterial({ map: signTex })
      );
      signMesh.position.set(0, Math.max(4.8, b.h * 0.72), faceDist + 0.24);
      portalRig.add(signMesh);
      group.add(portalRig);

      const brow = new THREE.Mesh(
        new THREE.BoxGeometry(b.w + 1.8, 0.85, b.d + 1.8),
        new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.65, metalness: 0.12 })
      );
      brow.position.y = b.h + 0.42;
      group.add(brow);

      const trim = new THREE.Mesh(
        new THREE.BoxGeometry(b.w + 2.2, 0.32, b.d + 2.2),
        new THREE.MeshBasicMaterial({ color: b.neonHex })
      );
      trim.position.y = b.h + 0.95;
      group.add(trim);

      group.position.set(b.x, 0.14, b.z);
      this.mainlandGroup.add(group);
      this.addBuildingCollider(b.x, b.z, b.w, b.d);

      const doorZ =
        b.interior === 'bowling_alley'
          ? 30.2
          : b.interior === 'roller_rink'
          ? 68
          : b.interior === 'police_station'
          ? 49.8
          : b.interior === 'dive_bar'
          ? 198.5
          : side === 'north'
          ? b.z - b.d / 2 - (b.doorOffsetZ ?? 1.8)
          : side === 'west' || side === 'east'
          ? b.z
          : b.z + b.d / 2 + (b.doorOffsetZ ?? 1.8);
      const doorX =
        b.interior === 'bowling_alley'
          ? -5
          : b.interior === 'roller_rink'
          ? 45.5
          : b.interior === 'police_station'
          ? -98
          : side === 'west'
          ? b.x - b.w / 2 - (b.doorOffsetZ ?? 1.8)
          : side === 'east'
          ? b.x + b.w / 2 + (b.doorOffsetZ ?? 1.8)
          : b.x;
      this.createDoorwayMarker(b.interior, b.name, doorX, doorZ, b.neonHex);
    });

    // Sunshine Motors Outdoor Display Pad with 2 Showcase Sports Cars
    [
      { x: 24, z: -64, col: 0x00f0ff },
      { x: 28, z: -72, col: 0xff2a85 },
    ].forEach((sc) => {
      const showcase = createChinatownSportsCar(false);
      showcase.bodyMat.color.setHex(sc.col);
      showcase.root.position.set(sc.x, 0.14, sc.z);
      showcase.root.rotation.y = -0.35;
      this.mainlandGroup.add(showcase.root);
      this.addBuildingCollider(sc.x, sc.z, 2.6, 4.6);
    });

    // SunBank Armored Cash Van parked cleanly on side apron
    const armored = createTrafficVehicle('muscle', 0x334155, false);
    armored.root.position.set(25, 0.14, -10);
    this.mainlandGroup.add(armored.root);
    this.addBuildingCollider(25, -10, 2.4, 4.6);
  }

  private buildDowntownSkyscrapers() {
    const towers = [
      { x: -108, z: -70, w: 20, d: 18, h: 56, tint: 0xcbd5e1 },
      { x: -116, z: 54, w: 14, d: 16, h: 46, tint: 0x94a3b8 },
      { x: -108, z: -125, w: 18, d: 16, h: 62, tint: 0xdbeafe },
      { x: -138, z: -70, w: 16, d: 18, h: 48, tint: 0xfbbf24 },
      { x: -138, z: -12, w: 18, d: 16, h: 42, tint: 0x38bdf8 },
    ];

    const glassMat = new THREE.MeshStandardMaterial({
      map: this.textures.skyscraperMap,
      emissiveMap: this.textures.skyscraperEmissive,
      emissive: 0xffffff,
      emissiveIntensity: 0.48,
      roughness: 0.34,
      metalness: 0.58,
    });

    towers.forEach((t) => {
      const group = new THREE.Group();
      const mesh = new THREE.Mesh(new THREE.BoxGeometry(t.w, t.h, t.d), glassMat);
      mesh.position.y = t.h / 2;
      mesh.castShadow = !this.isSoftwareGl;
      mesh.receiveShadow = !this.isSoftwareGl;
      group.add(mesh);

      const crown = new THREE.Mesh(
        new THREE.BoxGeometry(t.w * 0.65, 4.5, t.d * 0.65),
        new THREE.MeshStandardMaterial({ color: t.tint, roughness: 0.45, metalness: 0.35 })
      );
      crown.position.y = t.h + 2.25;
      group.add(crown);

      const spire = new THREE.Mesh(
        new THREE.CylinderGeometry(0.18, 0.45, 7, 8),
        new THREE.MeshBasicMaterial({ color: 0xe2e8f0 })
      );
      spire.position.y = t.h + 7.5;
      group.add(spire);

      // Street-level lobby double doors on every downtown tower
      this.addDoubleDoorPortal(group, 0, 0, t.d / 2 + 0.14, t.tint, 0, false);

      group.position.set(t.x, 0.14, t.z);
      this.mainlandGroup.add(group);
      this.addBuildingCollider(t.x, t.z, t.w, t.d);
    });
  }

  private buildStarIslandMansion() {
    const mansion = new THREE.Group();

    const marbleMat = new THREE.MeshStandardMaterial({
      color: 0xf1eee7,
      map: this.textures.marbleMap,
      normalMap: this.textures.marbleNormal,
      normalScale: new THREE.Vector2(0.55, 0.55),
      roughness: 0.38,
      metalness: 0.1,
    });
    const mainBuilding = new THREE.Mesh(new THREE.BoxGeometry(30, 14, 20), marbleMat);
    mainBuilding.position.y = 7;
    mainBuilding.castShadow = !this.isSoftwareGl;
    mansion.add(mainBuilding);

    const upperWing = new THREE.Mesh(new THREE.BoxGeometry(18, 5, 12), marbleMat);
    upperWing.position.set(0, 16.5, -2);
    upperWing.castShadow = !this.isSoftwareGl;
    mansion.add(upperWing);

    const colGeo = new THREE.CylinderGeometry(0.65, 0.7, 13, 12);
    [-8, -4, 0, 4, 8].forEach((offset) => {
      const col = new THREE.Mesh(colGeo, marbleMat);
      col.position.set(offset, 6.5, 10.6);
      col.castShadow = !this.isSoftwareGl;
      mansion.add(col);
    });

    const fountainBase = new THREE.Mesh(
      new THREE.CylinderGeometry(3.8, 4.4, 1.0, 18),
      new THREE.MeshStandardMaterial({ color: 0xd4af37, roughness: 0.28, metalness: 0.78 })
    );
    fountainBase.position.set(0, 0.5, 18);
    mansion.add(fountainBase);

    const globe = new THREE.Mesh(
      new THREE.SphereGeometry(1.6, 16, 16),
      new THREE.MeshStandardMaterial({ color: 0xffd700, metalness: 0.92, roughness: 0.14 })
    );
    globe.position.set(0, 2.9, 18);
    mansion.add(globe);

    const ringGeo = new THREE.TorusGeometry(2.1, 0.1, 8, 28);
    ringGeo.rotateX(Math.PI / 4);
    const ring = new THREE.Mesh(ringGeo, new THREE.MeshBasicMaterial({ color: 0xff2a85 }));
    ring.position.set(0, 2.9, 18);
    mansion.add(ring);

    this.addDoubleDoorPortal(mansion, 0, 0.05, 10.12, 0xfbbf24, 0, false);

    mansion.position.set(-64, 0.01, -154);
    this.mainlandGroup.add(mansion);
    this.addBuildingCollider(-64, -154, 30, 20);
    this.createDoorwayMarker('star_mansion', 'STAR ISLAND MANSION', -64, -142, 0xfbbf24);

    // Private Star Island Yacht Pier extending east into water
    const islandPier = new THREE.Mesh(
      new THREE.BoxGeometry(10, 0.7, 5),
      new THREE.MeshStandardMaterial({
        color: 0x5c4033,
        map: this.textures.boardwalkMap,
        normalMap: this.textures.boardwalkNormal,
        normalScale: new THREE.Vector2(0.85, 0.85),
        roughness: 0.8,
      })
    );
    islandPier.position.set(27, 0.25, -150);
    this.mainlandGroup.add(islandPier);

    // Star Island Rooftop-Grade Helipad + Vice Syndicate Twin-Huey
    const starPad = new THREE.Mesh(
      new THREE.CylinderGeometry(5.8, 6.1, 0.25, 24),
      new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.72, metalness: 0.25 })
    );
    starPad.position.set(12, 0.14, -158);
    this.mainlandGroup.add(starPad);
    const starRing = new THREE.Mesh(
      new THREE.RingGeometry(4.2, 4.9, 24),
      new THREE.MeshBasicMaterial({ color: 0xff2a85, side: THREE.DoubleSide })
    );
    starRing.rotation.x = -Math.PI / 2;
    starRing.position.set(12, 0.28, -158);
    this.mainlandGroup.add(starRing);

    const starHeliRig = createHelicopterRig('syndicate', !this.isSoftwareGl);
    const starHeliPos = new THREE.Vector3(12, 0.26, -158);
    starHeliRig.root.position.copy(starHeliPos);
    starHeliRig.root.rotation.y = Math.PI / 2;
    this.mainlandGroup.add(starHeliRig.root);
    this.helis.push({
      id: 'heli_star_island',
      name: 'Vice Syndicate Twin-Huey',
      variant: 'syndicate',
      rig: starHeliRig,
      pos: starHeliPos,
      dockPos: starHeliPos.clone(),
      heading: Math.PI / 2,
      speed: 0,
      verticalSpeed: 0,
      maxSpeed: 84,
      pitch: 0,
      roll: 0,
      rotorSpeed: 3.5,
      hp: 240,
      maxHp: 240,
      respawnTimer: 0,
    });
  }

  private buildSportsAndEntertainmentDistrict() {
    const district = new THREE.Group();

    // 1. Orange Bowl Vice NFL Football Stadium (centered (18, -214))
    const turf = new THREE.Mesh(
      new THREE.PlaneGeometry(42, 26),
      new THREE.MeshStandardMaterial({ color: 0x15803d, roughness: 0.88 })
    );
    turf.rotation.x = -Math.PI / 2;
    turf.position.set(18, 0.04, -214);
    district.add(turf);

    const yardLineMat = new THREE.MeshBasicMaterial({ color: 0xf8fafc });
    for (let x = 0; x <= 36; x += 4) {
      const line = new THREE.Mesh(new THREE.PlaneGeometry(0.24, 24), yardLineMat);
      line.rotation.x = -Math.PI / 2;
      line.position.set(18 - 18 + x, 0.06, -214);
      district.add(line);
    }

    const bowlStandMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.72, metalness: 0.18 });
    [
      [18, -231, 50, 7, 10],
      [-8, -214, 7, 40, 10],
      [44, -214, 7, 40, 10],
      [4, -195, 20, 6, 8],
      [32, -195, 20, 6, 8],
    ].forEach(([sx, sz, sw, sd, sh]) => {
      const stand = new THREE.Mesh(new THREE.BoxGeometry(sw, sh, sd), bowlStandMat);
      stand.position.set(sx, sh / 2, sz);
      stand.castShadow = !this.isSoftwareGl;
      district.add(stand);
      this.addBuildingCollider(sx, sz, sw, sd);
    });

    // Stadium VIP Skybox Gatehouse Pavilion + Double Doors facing doorway at (18, -182)
    const gatehouse = new THREE.Mesh(new THREE.BoxGeometry(10, 8, 6), bowlStandMat);
    gatehouse.position.set(18, 4, -195);
    gatehouse.castShadow = !this.isSoftwareGl;
    district.add(gatehouse);
    this.addDoubleDoorPortal(district, 18, 0.05, -191.9, 0x00f0ff, 0, false);
    this.addBuildingCollider(18, -195, 10, 6);

    const stadiumSign = new THREE.Mesh(
      new THREE.PlaneGeometry(18, 3.6),
      new THREE.MeshBasicMaterial({ map: this.textures.createNeonSignTexture('ORANGE BOWL VICE STADIUM', '#00f0ff') })
    );
    stadiumSign.position.set(18, 9.2, -191.7);
    district.add(stadiumSign);

    [
      [-7, -232],
      [43, -232],
      [-7, -196],
      [43, -196],
    ].forEach(([lx, lz]) => {
      const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.45, 22, 8), bowlStandMat);
      mast.position.set(lx, 11, lz);
      const bank = new THREE.Mesh(new THREE.BoxGeometry(4.2, 1.6, 0.8), new THREE.MeshBasicMaterial({ color: 0xfef9c3 }));
      bank.position.set(lx, 22, lz);
      district.add(mast, bank);
    });

    // Scrimmaging 3D NFL Football Players (Miami Sharks vs New York Jets)
    for (let i = 0; i < 10; i++) {
      const isSharks = i < 5;
      const rig = createArticulatedCharacter('football_player', false, isSharks ? 0x06b6d4 : 0x16a34a, this.textures);
      const bx = 18 + (isSharks ? -4 : 4) + ((i % 3) - 1) * 2.2;
      const bz = -214 + (Math.floor(i / 2) - 2) * 3.4;
      rig.group.position.set(bx, 0.05, bz);
      rig.group.rotation.y = isSharks ? Math.PI / 2 : -Math.PI / 2;
      district.add(rig.group);
      this.footballPlayers.push({ rig, baseX: bx, baseZ: bz, phase: i * 0.8 });
    }
    this.createDoorwayMarker('football_stadium', 'ORANGE BOWL VICE STADIUM', 18, -182, 0x00f0ff);

    // 2. Biscayne Downs Horse & Greyhound Race Track (centered (-165, -208))
    const trackOval = new THREE.Mesh(
      new THREE.RingGeometry(15, 24, 36),
      new THREE.MeshStandardMaterial({ color: 0x92400e, roughness: 0.92, side: THREE.DoubleSide })
    );
    trackOval.rotation.x = -Math.PI / 2;
    trackOval.scale.set(1.45, 0.85, 1);
    trackOval.position.set(-165, 0.04, -208);
    district.add(trackOval);

    const infieldGrass = new THREE.Mesh(
      new THREE.CircleGeometry(15, 32),
      new THREE.MeshStandardMaterial({ color: 0x166534, roughness: 0.9 })
    );
    infieldGrass.rotation.x = -Math.PI / 2;
    infieldGrass.scale.set(1.45, 0.85, 1);
    infieldGrass.position.set(-165, 0.03, -208);
    district.add(infieldGrass);

    const clubhouse = new THREE.Mesh(
      new THREE.BoxGeometry(18, 9.5, 11),
      new THREE.MeshStandardMaterial({
        color: 0x78350f,
        map: this.textures.facadeMap,
        roughness: 0.72,
      })
    );
    clubhouse.position.set(-165, 4.75, -172);
    clubhouse.castShadow = !this.isSoftwareGl;
    district.add(clubhouse);
    this.addDoubleDoorPortal(district, -165, 0.05, -166.38, 0xfacc15, 0, false);
    const trackSign = new THREE.Mesh(
      new THREE.PlaneGeometry(14, 2.8),
      new THREE.MeshBasicMaterial({ map: this.textures.createNeonSignTexture('BISCAYNE DOWNS TRACK', '#facc15') })
    );
    trackSign.position.set(-165, 7.2, -166.3);
    district.add(trackSign);
    this.addBuildingCollider(-165, -172, 18, 11);
    this.createDoorwayMarker('race_track', 'BISCAYNE DOWNS RACE TRACK', -165, -162, 0xfacc15);

    // 4 Horses + 2 Greyhounds circling the oval live!
    const runnerCoats = [0x78350f, 0x111827, 0xd97706, 0xf8fafc, 0x94a3b8, 0xb45309];
    for (let r = 0; r < 6; r++) {
      const kind: 'horse' | 'dog' = r < 4 ? 'horse' : 'dog';
      const rig = createRaceRunnerRig(kind, runnerCoats[r]);
      const radiusScale = 16.5 + (r % 4) * 1.9;
      district.add(rig.group);
      this.raceRunners.push({
        rig,
        kind,
        angle: r * 1.05,
        speed: kind === 'horse' ? 0.52 + r * 0.04 : 0.78 + (r - 4) * 0.08,
        rx: radiusScale * 1.45,
        rz: radiusScale * 0.85,
      });
    }

    this.mainlandGroup.add(district);
  }

  private buildDockyardAndBoats() {
    const docks = new THREE.Group();

    const deckMat = new THREE.MeshStandardMaterial({
      color: 0x6b4b38,
      map: this.textures.boardwalkMap,
      normalMap: this.textures.boardwalkNormal,
      normalScale: new THREE.Vector2(0.85, 0.85),
      roughness: 0.82,
    });

    // Pier 4 Wooden Marina Deck extending over Biscayne Bay
    const marinaDeck = new THREE.Mesh(new THREE.BoxGeometry(28, 1.1, 38), deckMat);
    marinaDeck.position.set(126, 0.45, 85);
    docks.add(marinaDeck);

    // North Reef Dive Marina Pier (near dive_marina at x=112, z=-36)
    const divePier = new THREE.Mesh(new THREE.BoxGeometry(16, 0.9, 9), deckMat);
    divePier.position.set(126, 0.35, -30);
    docks.add(divePier);

    // Port Pier 4 Enterable Warehouse Building (zero overlap with z=85 expressway!)
    const warehouseBuilding = new THREE.Mesh(
      new THREE.BoxGeometry(14, 8, 12),
      new THREE.MeshStandardMaterial({
        color: 0x3f3f46,
        map: this.textures.brickFacadeMap,
        normalMap: this.textures.brickFacadeNormal,
        normalScale: new THREE.Vector2(0.85, 0.85),
        roughness: 0.78,
        metalness: 0.2,
      })
    );
    warehouseBuilding.position.set(106, 4.0, 70);
    docks.add(warehouseBuilding);
    this.addDoubleDoorPortal(docks, 106, 0.05, 76.12, 0xf59e0b, 0, false);

    const signTex = this.textures.createNeonSignTexture('PIER 4 WAREHOUSE', '#f59e0b');
    const sign = new THREE.Mesh(
      new THREE.PlaneGeometry(11, 2.4),
      new THREE.MeshBasicMaterial({ map: signTex })
    );
    sign.position.set(106, 6.0, 76.2);
    docks.add(sign);

    this.addBuildingCollider(106, 70, 14, 12);
    this.createDoorwayMarker('port_warehouse', 'PIER 4 WAREHOUSE', 106, 77.5, 0xf59e0b);

    // Shipping containers on south pier yard
    const containerColors = [0xb91c1c, 0x1d4ed8, 0x15803d, 0xd97706];
    [
      [100, 102],
      [110, 102],
      [105, 114],
    ].forEach(([cx, cz], i) => {
      const cont = new THREE.Mesh(
        new THREE.BoxGeometry(6, 4, 10),
        new THREE.MeshStandardMaterial({
          color: containerColors[i % containerColors.length],
          roughness: 0.62,
          metalness: 0.28,
        })
      );
      cont.position.set(cx, 2.0, cz);
      cont.castShadow = !this.isSoftwareGl;
      docks.add(cont);
      this.addBuildingCollider(cx, cz, 6, 10);
    });

    this.mainlandGroup.add(docks);

    // Full Pilotable Boat Fleet (Scarab, Yacht, Skiff, Reef Dive Boat, Navy Gunboat)
    const boatConfigs: Array<{
      id: string;
      name: string;
      kind: BoatInstance['kind'];
      x: number;
      z: number;
      heading: number;
      accent: number;
      maxSpeed: number;
    }> = [
      { id: 'boat_marina', name: "Scarab '86 Cigarette Boat", kind: 'speedboat', x: 143, z: 86, heading: Math.PI / 2, accent: 0xff2a85, maxSpeed: 64 },
      { id: 'boat_yacht', name: 'Biscayne Motor Yacht', kind: 'yacht', x: 145, z: 68, heading: Math.PI / 2, accent: 0xfacc15, maxSpeed: 46 },
      { id: 'boat_island', name: 'Harbor Interceptor Skiff', kind: 'skiff', x: 35, z: -150, heading: Math.PI / 2, accent: 0x00f0ff, maxSpeed: 58 },
      { id: 'boat_dive_rig', name: 'Reef Explorer Dive Boat', kind: 'dive', x: 136, z: -30, heading: Math.PI / 2, accent: 0x06b6d4, maxSpeed: 56 },
      { id: 'boat_gunboat', name: 'Fort Biscayne Patrol Gunboat', kind: 'gunboat', x: 146, z: 102, heading: Math.PI / 2, accent: 0xef4444, maxSpeed: 68 },
    ];

    boatConfigs.forEach((cfg) => {
      const rig =
        cfg.kind === 'yacht'
          ? createYachtRig(!this.isSoftwareGl)
          : cfg.kind === 'skiff'
          ? createSkiffRig(cfg.accent, !this.isSoftwareGl)
          : cfg.kind === 'dive'
          ? createDiveBoatRig(!this.isSoftwareGl)
          : cfg.kind === 'gunboat'
          ? createMilitaryGunboatRig(!this.isSoftwareGl)
          : createSpeedboatRig(cfg.accent, !this.isSoftwareGl);
      const pos = new THREE.Vector3(cfg.x, -0.15, cfg.z);
      rig.root.position.copy(pos);
      rig.root.rotation.y = cfg.heading;
      this.mainlandGroup.add(rig.root);
      this.boats.push({
        id: cfg.id,
        name: cfg.name,
        kind: cfg.kind,
        rig,
        pos,
        dockPos: pos.clone(),
        heading: cfg.heading,
        speed: 0,
        maxSpeed: cfg.maxSpeed,
        hp: cfg.kind === 'gunboat' ? 320 : cfg.kind === 'yacht' ? 280 : 180,
        maxHp: cfg.kind === 'gunboat' ? 320 : cfg.kind === 'yacht' ? 280 : 180,
        respawnTimer: 0,
      });
    });

    // USCG Customs Patrol Boat (spawned dynamically during active Havana sea runs)
    const customsRig = createCustomsPatrolBoatRig(!this.isSoftwareGl);
    customsRig.root.visible = false;
    this.scene.add(customsRig.root);
    this.customsBoat = {
      rig: customsRig,
      pos: new THREE.Vector3(185, -0.15, 25),
      heading: Math.PI,
      active: false,
    };

    // Diveable Submarines moored along Biscayne Reef Marina & Fort Biscayne Naval Slip
    [
      { id: 'sub_marina', name: 'Narco Stealth Mini-Sub', variant: 'narco' as const, x: 142, z: -16, heading: Math.PI / 2, maxSpeed: 48 },
      { id: 'sub_fort', name: 'Navy Triton Recon Sub', variant: 'military' as const, x: 148, z: 118, heading: Math.PI / 2, maxSpeed: 54 },
    ].forEach((scfg) => {
      const subRig = createSubmarineRig(scfg.variant, !this.isSoftwareGl);
      const spos = new THREE.Vector3(scfg.x, -0.35, scfg.z);
      subRig.root.position.copy(spos);
      subRig.root.rotation.y = scfg.heading;
      subRig.floodBeam.visible = false;
      this.mainlandGroup.add(subRig.root);
      this.submarines.push({
        id: scfg.id,
        name: scfg.name,
        variant: scfg.variant,
        rig: subRig,
        pos: spos,
        dockPos: spos.clone(),
        heading: scfg.heading,
        speed: 0,
        verticalSpeed: 0,
        maxSpeed: scfg.maxSpeed,
        sonarTimer: 0,
        hp: scfg.variant === 'military' ? 360 : 280,
        maxHp: scfg.variant === 'military' ? 360 : 280,
        respawnTimer: 0,
      });
    });

    // Ambient distant sailboats bobbing on Biscayne Bay
    const sailPositions: Array<[number, number]> = [
      [182, -55],
      [205, 25],
      [190, 115],
    ];
    sailPositions.forEach(([sx, sz], i) => {
      const sb = new THREE.Group();
      const hull = new THREE.Mesh(
        new THREE.BoxGeometry(2.6, 1.1, 7.2),
        new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.42 })
      );
      hull.position.y = 0.4;
      const mast = new THREE.Mesh(
        new THREE.CylinderGeometry(0.1, 0.1, 7.5, 6),
        new THREE.MeshBasicMaterial({ color: 0x94a3b8 })
      );
      mast.position.y = 4.2;
      const sail = new THREE.Mesh(
        new THREE.ConeGeometry(2.4, 5.8, 3),
        new THREE.MeshStandardMaterial({ color: i === 1 ? 0x00f0ff : 0xf472b6, roughness: 0.65, side: THREE.DoubleSide })
      );
      sail.position.set(0, 4.4, 0.5);
      sb.add(hull, mast, sail);
      sb.position.set(sx, -0.2, sz);
      this.scene.add(sb);
      this.ambientSailboats.push({ mesh: sb, baseX: sx, baseZ: sz, phase: i * 1.9 });
    });
  }

  private buildViceAirport() {
    const airport = new THREE.Group();

    const tarmac = new THREE.Mesh(
      new THREE.PlaneGeometry(150, 74),
      new THREE.MeshStandardMaterial({ color: 0x28313e, roughness: 0.85, metalness: 0.08 })
    );
    tarmac.rotation.x = -Math.PI / 2;
    tarmac.position.set(-60, 0.03, 135);
    tarmac.receiveShadow = !this.isSoftwareGl;
    airport.add(tarmac);

    const runway = new THREE.Mesh(
      new THREE.PlaneGeometry(140, 16),
      new THREE.MeshStandardMaterial({ map: this.textures.runwayMap, roughness: 0.78 })
    );
    runway.rotation.x = -Math.PI / 2;
    runway.position.set(-60, 0.06, 152);
    airport.add(runway);

    const rLightGeo = new THREE.SphereGeometry(0.28, 6, 6);
    const rLights = new THREE.InstancedMesh(rLightGeo, new THREE.MeshBasicMaterial({ color: 0xfacc15 }), 22);
    let li = 0;
    for (let rx = -125; rx <= 5; rx += 13) {
      _dummyObj.position.set(rx, 0.25, 143.5);
      _dummyObj.rotation.set(0, 0, 0);
      _dummyObj.scale.set(1, 1, 1);
      _dummyObj.updateMatrix();
      rLights.setMatrixAt(li++, _dummyObj.matrix);

      _dummyObj.position.set(rx, 0.25, 160.5);
      _dummyObj.updateMatrix();
      rLights.setMatrixAt(li++, _dummyObj.matrix);
    }
    rLights.computeBoundingSphere();
    airport.add(rLights);

    const towerBase = new THREE.Mesh(
      new THREE.BoxGeometry(9, 22, 9),
      new THREE.MeshStandardMaterial({ color: 0xd8dee9, roughness: 0.65, metalness: 0.14 })
    );
    towerBase.position.set(-105, 11, 112);
    airport.add(towerBase);
    this.addDoubleDoorPortal(airport, -105, 0.05, 116.6, 0x38bdf8, 0, false);

    const towerCab = new THREE.Mesh(
      new THREE.CylinderGeometry(6.5, 5.2, 4.2, 8),
      new THREE.MeshStandardMaterial({ color: 0x0ea5e9, emissive: 0x0284c7, emissiveIntensity: 0.16, roughness: 0.35, metalness: 0.45 })
    );
    towerCab.position.set(-105, 24, 112);
    airport.add(towerCab);

    const radarDish = new THREE.Mesh(
      new THREE.BoxGeometry(5.5, 0.9, 0.6),
      new THREE.MeshBasicMaterial({ color: 0x00f0ff })
    );
    radarDish.position.set(-105, 27.5, 112);
    this.airportRadar = radarDish;
    airport.add(radarDish);
    this.addBuildingCollider(-105, 112, 9, 9);

    const hangar = new THREE.Mesh(
      new THREE.BoxGeometry(18, 10, 14),
      new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.6, metalness: 0.35 })
    );
    hangar.position.set(-45, 5, 112);
    airport.add(hangar);
    this.addDoubleDoorPortal(airport, -45, 0.05, 119.12, 0x00f0ff, 0, false);

    const hangarSign = new THREE.Mesh(
      new THREE.PlaneGeometry(14, 2.8),
      new THREE.MeshBasicMaterial({ map: this.textures.createNeonSignTexture('MIA 86 PERSONAL HANGAR', '#00f0ff') })
    );
    hangarSign.position.set(-45, 8.0, 119.2);
    airport.add(hangarSign);
    this.addBuildingCollider(-45, 112, 18, 14);
    this.createDoorwayMarker('mia_hangar', "MIA '86 PERSONAL HANGAR", -45, 121.0, 0x00f0ff);

    const ring = new THREE.Mesh(
      new THREE.RingGeometry(1.3, 1.8, 24),
      new THREE.MeshBasicMaterial({ color: 0xfacc15, side: THREE.DoubleSide })
    );
    ring.rotation.x = -Math.PI / 2;
    ring.position.copy(this.airCharterPos);
    this.airCharterRing = ring;
    airport.add(ring);

    const planeConfigs: Array<{
      id: string;
      name: string;
      kind: PlaneInstance['kind'];
      x: number;
      z: number;
      heading: number;
      maxSpeed: number;
      amphibious: boolean;
    }> = [
      { id: 'plane_cessna', name: 'Cessna 310 Smuggler', kind: 'prop', x: -72, z: 134, heading: Math.PI / 2, maxSpeed: 68, amphibious: false },
      { id: 'plane_seaplane', name: 'Dodo Beaver Seaplane', kind: 'seaplane', x: -16, z: 132, heading: Math.PI / 2, maxSpeed: 62, amphibious: true },
      { id: 'plane_learjet', name: "Vice Learjet '86", kind: 'jet', x: -112, z: 136, heading: Math.PI / 2, maxSpeed: 98, amphibious: false },
    ];

    planeConfigs.forEach((cfg) => {
      const rig =
        cfg.kind === 'seaplane'
          ? createSeaplaneRig(!this.isSoftwareGl)
          : cfg.kind === 'jet'
          ? createLearjetRig(!this.isSoftwareGl)
          : createSmugglerPlaneRig(!this.isSoftwareGl);
      const pos = new THREE.Vector3(cfg.x, 0.05, cfg.z);
      rig.root.position.copy(pos);
      rig.root.rotation.y = cfg.heading;
      airport.add(rig.root);
      this.planes.push({
        id: cfg.id,
        name: cfg.name,
        kind: cfg.kind,
        rig,
        pos,
        dockPos: pos.clone(),
        heading: cfg.heading,
        speed: 0,
        verticalSpeed: 0,
        maxSpeed: cfg.maxSpeed,
        pitch: 0,
        roll: 0,
        amphibious: cfg.amphibious,
        hp: cfg.kind === 'jet' ? 250 : 180,
        maxHp: cfg.kind === 'jet' ? 250 : 180,
        respawnTimer: 0,
      });
    });

    this.mainlandGroup.add(airport);
  }

  private buildFortBiscayneMilitaryBase() {
    const fort = new THREE.Group();

    const basePad = new THREE.Mesh(
      new THREE.PlaneGeometry(90, 120),
      new THREE.MeshStandardMaterial({
        color: 0x3b4238,
        map: this.textures.asphaltMap,
        normalMap: this.textures.asphaltNormal,
        normalScale: new THREE.Vector2(0.65, 0.65),
        roughness: 0.85,
        metalness: 0.12,
      })
    );
    basePad.rotation.x = -Math.PI / 2;
    basePad.position.set(-190, 0.03, 105);
    basePad.receiveShadow = !this.isSoftwareGl;
    fort.add(basePad);

    // Perimeter concrete security walls with eastern gate opening at z: 75..95
    const wallMat = new THREE.MeshStandardMaterial({
      color: 0x4b5344,
      map: this.textures.camoMetalMap,
      normalMap: this.textures.camoMetalNormal,
      normalScale: new THREE.Vector2(0.8, 0.8),
      roughness: 0.78,
      metalness: 0.22,
    });
    const wallSegments: Array<[number, number, number, number]> = [
      [-190, 45, 90, 2.2],
      [-190, 165, 90, 2.2],
      [-235, 105, 2.2, 120],
      [-145, 60, 2.2, 30],
      [-145, 130, 2.2, 70],
    ];
    wallSegments.forEach(([wx, wz, ww, wd]) => {
      const wall = new THREE.Mesh(new THREE.BoxGeometry(ww, 4.2, wd), wallMat);
      wall.position.set(wx, 2.1, wz);
      wall.castShadow = !this.isSoftwareGl;
      fort.add(wall);
      this.addBuildingCollider(wx, wz, ww, wd);
    });

    // Gate sign post
    const gateSign = new THREE.Mesh(
      new THREE.PlaneGeometry(14, 2.8),
      new THREE.MeshBasicMaterial({ map: this.textures.createNeonSignTexture('FORT BISCAYNE RESTRICTED', '#ef4444') })
    );
    gateSign.rotation.y = Math.PI / 2;
    gateSign.position.set(-143.2, 6.2, 85);
    fort.add(gateSign);

    // 4 Corner Watchtowers with rotating searchlight cones
    [
      [-229, 51],
      [-151, 51],
      [-229, 159],
      [-151, 159],
    ].forEach(([tx, tz], idx) => {
      const tower = createWatchtowerRig(!this.isSoftwareGl);
      tower.group.position.set(tx, 0.03, tz);
      tower.conePivot.rotation.y = idx * 1.4;
      fort.add(tower.group);
      this.watchtowers.push(tower);
      this.addBuildingCollider(tx, tz, 4.2, 4.2);
    });

    // Command Bunker Building + Enterable Doorway
    const bunker = new THREE.Mesh(
      new THREE.BoxGeometry(18, 7.5, 12),
      new THREE.MeshStandardMaterial({
        color: 0x2e3528,
        map: this.textures.camoMetalMap,
        normalMap: this.textures.camoMetalNormal,
        normalScale: new THREE.Vector2(0.85, 0.85),
        roughness: 0.72,
        metalness: 0.25,
      })
    );
    bunker.position.set(-192, 3.75, 86);
    bunker.castShadow = !this.isSoftwareGl;
    fort.add(bunker);
    this.addDoubleDoorPortal(fort, -192, 0.05, 92.12, 0xf59e0b, 0, false);

    const bunkerSign = new THREE.Mesh(
      new THREE.PlaneGeometry(13, 2.5),
      new THREE.MeshBasicMaterial({ map: this.textures.createNeonSignTexture('FORT BISCAYNE BUNKER', '#f59e0b') })
    );
    bunkerSign.position.set(-192, 5.8, 92.2);
    fort.add(bunkerSign);
    this.addBuildingCollider(-192, 86, 18, 12);
    this.createDoorwayMarker('military_bunker', 'FORT BISCAYNE COMMAND BUNKER', -192, 96, 0xf59e0b);

    // Barracks + Double Doors + Parked Military 4x4 Prop
    const barracks = new THREE.Mesh(
      new THREE.BoxGeometry(20, 6.2, 10),
      new THREE.MeshStandardMaterial({ color: 0x3b4432, roughness: 0.76, metalness: 0.18 })
    );
    barracks.position.set(-166, 3.1, 64);
    fort.add(barracks);
    this.addDoubleDoorPortal(fort, -166, 0.05, 69.12, 0xf59e0b, 0, false);
    this.addBuildingCollider(-166, 64, 20, 10);

    // Interactive Hijackable Fort Biscayne Tactical 4x4 Vehicles
    [
      { id: 'mil_4x4_gate', name: 'Fort Biscayne Tactical 4x4', x: -164, z: 82, heading: Math.PI / 2, radius: 0 },
      { id: 'mil_4x4_patrol', name: 'Military Patrol Humvee', x: -198, z: 116, heading: 0, radius: 14 },
    ].forEach((mv, idx) => {
      const rig = createSuvOrMilitaryRig('military_4x4', 0x3f4d28, !this.isSoftwareGl);
      const pos = new THREE.Vector3(mv.x, 0.05, mv.z);
      rig.root.position.copy(pos);
      rig.root.rotation.y = mv.heading;
      fort.add(rig.root);
      this.militaryVehicles.push({
        id: mv.id,
        name: mv.name,
        rig,
        pos,
        homePos: pos.clone(),
        heading: mv.heading,
        speed: 0,
        cooldown: 0,
        patrolPhase: idx * 1.8,
        patrolRadius: mv.radius,
        hp: 260,
        maxHp: 260,
      });
    });

    // Fort Biscayne M1A1 Abrams Heavy Tank
    const fortTankRig = createTankRig(!this.isSoftwareGl);
    const fortTankPos = new THREE.Vector3(-162, 0.05, 118);
    fortTankRig.root.position.copy(fortTankPos);
    fortTankRig.root.rotation.y = Math.PI / 2;
    fort.add(fortTankRig.root);
    this.tanks.push({
      id: 'tank_fort_biscayne',
      name: 'M1A1 Fort Biscayne Heavy Tank',
      rig: fortTankRig,
      pos: fortTankPos,
      homePos: fortTankPos.clone(),
      heading: Math.PI / 2,
      turretHeading: 0,
      speed: 0,
      maxSpeed: 28,
      hp: 750,
      maxHp: 750,
      cooldown: 0,
    });

    // Fort Biscayne Tactical Helipad + Viper Gunship UH-60
    const fortHeliPad = new THREE.Mesh(
      new THREE.CylinderGeometry(5.6, 5.9, 0.22, 20),
      new THREE.MeshStandardMaterial({ color: 0x2f3728, roughness: 0.78 })
    );
    fortHeliPad.position.set(-214, 0.12, 86);
    fort.add(fortHeliPad);
    const fortHeliRing = new THREE.Mesh(
      new THREE.RingGeometry(4.0, 4.7, 20),
      new THREE.MeshBasicMaterial({ color: 0xf59e0b, side: THREE.DoubleSide })
    );
    fortHeliRing.rotation.x = -Math.PI / 2;
    fortHeliRing.position.set(-214, 0.25, 86);
    fort.add(fortHeliRing);

    const fortHeliRig = createHelicopterRig('military', !this.isSoftwareGl);
    const fortHeliPos = new THREE.Vector3(-214, 0.24, 86);
    fortHeliRig.root.position.copy(fortHeliPos);
    fortHeliRig.root.rotation.y = Math.PI / 2;
    fort.add(fortHeliRig.root);
    this.helis.push({
      id: 'heli_fort_biscayne',
      name: 'Viper Gunship UH-60',
      variant: 'military',
      rig: fortHeliRig,
      pos: fortHeliPos,
      dockPos: fortHeliPos.clone(),
      heading: Math.PI / 2,
      speed: 0,
      verticalSpeed: 0,
      maxSpeed: 94,
      pitch: 0,
      roll: 0,
      rotorSpeed: 3.5,
      hp: 360,
      maxHp: 360,
      respawnTimer: 0,
    });

    // Military Runway + F-16 Biscayne Interceptor
    const milRunway = new THREE.Mesh(
      new THREE.PlaneGeometry(72, 14),
      new THREE.MeshStandardMaterial({ map: this.textures.runwayMap, roughness: 0.78 })
    );
    milRunway.rotation.x = -Math.PI / 2;
    milRunway.position.set(-190, 0.06, 138);
    fort.add(milRunway);

    const jetRig = createMilitaryJetRig(!this.isSoftwareGl);
    const jetPos = new THREE.Vector3(-178, 0.05, 138);
    jetRig.root.position.copy(jetPos);
    jetRig.root.rotation.y = Math.PI / 2;
    fort.add(jetRig.root);
    this.planes.push({
      id: 'plane_military_jet',
      name: 'F-16 Biscayne Interceptor',
      kind: 'military_jet',
      rig: jetRig,
      pos: jetPos,
      dockPos: jetPos.clone(),
      heading: Math.PI / 2,
      speed: 0,
      verticalSpeed: 0,
      maxSpeed: 118,
      pitch: 0,
      roll: 0,
      amphibious: false,
      hp: 320,
      maxHp: 320,
      respawnTimer: 0,
    });

    // 3 Military Raid Crates inside Fort Biscayne
    [
      { id: 'crate_alpha', label: 'Armory Ordnance Crate', x: -215, z: 72 },
      { id: 'crate_bravo', label: 'Tactical Gold Reserve', x: -215, z: 118 },
      { id: 'crate_charlie', label: 'Black-Ops Cash Pallet', x: -166, z: 104 },
    ].forEach((c) => {
      const crateGroup = new THREE.Group();
      const box = new THREE.Mesh(
        new THREE.BoxGeometry(2.4, 1.5, 2.4),
        new THREE.MeshStandardMaterial({ color: 0x3b4628, map: this.textures.camoMetalMap, roughness: 0.7 })
      );
      box.position.y = 0.75;
      crateGroup.add(box);
      const ring = new THREE.Mesh(
        new THREE.RingGeometry(1.6, 2.0, 20),
        new THREE.MeshBasicMaterial({ color: 0xf59e0b, side: THREE.DoubleSide })
      );
      ring.rotation.x = -Math.PI / 2;
      ring.position.y = 0.1;
      crateGroup.add(ring);
      crateGroup.position.set(c.x, 0.03, c.z);
      fort.add(crateGroup);
      this.militaryCrates.push({
        id: c.id,
        label: c.label,
        pos: new THREE.Vector3(c.x, 0.03, c.z),
        mesh: crateGroup,
        cooldown: 0,
      });
    });

    this.mainlandGroup.add(fort);
  }

  private buildHavanaDistrict() {
    const havana = new THREE.Group();
    this.havanaGroup = havana;
    this.havanaGroup.visible = gameState.worldZone === 'cuba';
    this.scene.add(havana);

    // Expanded Greater Havana Open-World Landmass (x: 274.5..549.5, z: -155..195 -> 275 x 350 centered (412, 0.02, 20))
    const havanaLand = new THREE.Mesh(
      new THREE.PlaneGeometry(275, 350),
      new THREE.MeshStandardMaterial({
        map: this.textures.terrazzoMap,
        normalMap: this.textures.terrazzoNormal,
        normalScale: new THREE.Vector2(0.55, 0.55),
        color: 0xe6d7b8,
        roughness: 0.88,
      })
    );
    havanaLand.rotation.x = -Math.PI / 2;
    havanaLand.position.set(412, 0.02, 20);
    havanaLand.receiveShadow = !this.isSoftwareGl;
    havana.add(havanaLand);

    // Grand Havana Malecón Stone Seawall Promenade
    const maleconWall = new THREE.Mesh(
      new THREE.BoxGeometry(2.4, 1.45, 350),
      new THREE.MeshStandardMaterial({
        color: 0xd6d3d1,
        normalMap: this.textures.terrazzoNormal,
        normalScale: new THREE.Vector2(0.45, 0.45),
        roughness: 0.78,
      })
    );
    maleconWall.position.set(275.5, 0.45, 20);
    havana.add(maleconWall);

    // El Morro Stone Fortress Headland + Castillo del Morro Lighthouse
    const morroDeck = new THREE.Mesh(
      new THREE.BoxGeometry(36, 1.4, 34),
      new THREE.MeshStandardMaterial({ color: 0x8b7b66, roughness: 0.88 })
    );
    morroDeck.position.set(286, 0.15, -118);
    havana.add(morroDeck);
    const castillo = createCastilloMorroRig(!this.isSoftwareGl);
    castillo.position.set(286, 0.75, -118);
    havana.add(castillo);
    this.addBuildingCollider(286, -118, 28, 24);

    // El Capitolio Domed Monument + Stepped Limestone Plaza + Golden Fountain
    const capitolioPlaza = new THREE.Mesh(
      new THREE.PlaneGeometry(54, 42),
      new THREE.MeshStandardMaterial({ color: 0xd6cbb8, roughness: 0.78 })
    );
    capitolioPlaza.rotation.x = -Math.PI / 2;
    capitolioPlaza.position.set(416, 0.05, -24);
    havana.add(capitolioPlaza);
    const capitolio = createCapitolioDomeRig(!this.isSoftwareGl);
    capitolio.position.set(416, 0.05, -34);
    havana.add(capitolio);
    this.addBuildingCollider(416, -34, 36, 24);

    const hPlazaFountain = new THREE.Mesh(
      new THREE.CylinderGeometry(4.2, 4.8, 1.1, 18),
      new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.45 })
    );
    hPlazaFountain.position.set(416, 0.55, -8);
    havana.add(hPlazaFountain);
    this.addBuildingCollider(416, -8, 8.8, 8.8);

    const havanaRoadMat = new THREE.MeshStandardMaterial({
      map: this.textures.asphaltMap,
      roughnessMap: this.textures.asphaltRoughness,
      normalMap: this.textures.asphaltNormal,
      normalScale: new THREE.Vector2(0.7, 0.7),
      roughness: 0.54,
      metalness: 0.2,
    });
    const maleconAve = new THREE.Mesh(new THREE.PlaneGeometry(15, 315), havanaRoadMat);
    maleconAve.rotation.x = -Math.PI / 2;
    maleconAve.position.set(342, 0.04, 15);
    havana.add(maleconAve);

    const pradoAve = new THREE.Mesh(new THREE.PlaneGeometry(14, 315), havanaRoadMat);
    pradoAve.rotation.x = -Math.PI / 2;
    pradoAve.position.set(452, 0.04, 15);
    havana.add(pradoAve);

    [-82, -65, 5, 68, 138].forEach((cz) => {
      const cross = new THREE.Mesh(new THREE.PlaneGeometry(235, 12), havanaRoadMat);
      cross.rotation.x = -Math.PI / 2;
      cross.position.set(405, 0.04, cz);
      havana.add(cross);
    });

    // Havana Malecón Cast-Iron Promenade Lamps (Instanced)
    const hPoleMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, metalness: 0.72, roughness: 0.35 });
    const hGlobeMat = new THREE.MeshBasicMaterial({ color: 0xfef08a });
    const hLampZ = [-92, -62, -32, -2, 28, 58, 88, 118];
    const hPoles = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.12, 0.17, 4.4, 8), hPoleMat, hLampZ.length * 2);
    const hGlobes = new THREE.InstancedMesh(new THREE.SphereGeometry(0.32, 8, 8), hGlobeMat, hLampZ.length * 2);
    let hli = 0;
    hLampZ.forEach((lz) => {
      [279, 333].forEach((lx) => {
        _dummyObj.position.set(lx, 2.2, lz);
        _dummyObj.rotation.set(0, 0, 0);
        _dummyObj.scale.set(1, 1, 1);
        _dummyObj.updateMatrix();
        hPoles.setMatrixAt(hli, _dummyObj.matrix);
        _dummyObj.position.set(lx, 4.55, lz);
        _dummyObj.updateMatrix();
        hGlobes.setMatrixAt(hli, _dummyObj.matrix);
        hli++;
      });
    });
    hPoles.computeBoundingSphere();
    hGlobes.computeBoundingSphere();
    havana.add(hPoles, hGlobes);

    // Havana Harbor Wooden Pier + Smuggler Skiff + Habana Narco-Submersible Slip
    const hPier = new THREE.Mesh(
      new THREE.BoxGeometry(18, 1.0, 28),
      new THREE.MeshStandardMaterial({
        color: 0x78350f,
        map: this.textures.boardwalkMap,
        normalMap: this.textures.boardwalkNormal,
        normalScale: new THREE.Vector2(0.85, 0.85),
        roughness: 0.82,
      })
    );
    hPier.position.set(270, 0.4, 60);
    havana.add(hPier);

    const hSkiffRig = createSkiffRig(0xfacc15, !this.isSoftwareGl);
    const hSkiffPos = new THREE.Vector3(259, -0.15, 70);
    hSkiffRig.root.position.copy(hSkiffPos);
    hSkiffRig.root.rotation.y = -Math.PI / 2;
    havana.add(hSkiffRig.root);
    this.boats.push({
      id: 'boat_havana',
      name: 'Malecón Smuggler Skiff',
      kind: 'skiff',
      rig: hSkiffRig,
      pos: hSkiffPos,
      dockPos: hSkiffPos.clone(),
      heading: -Math.PI / 2,
      speed: 0,
      maxSpeed: 60,
      hp: 190,
      maxHp: 190,
      respawnTimer: 0,
    });

    const hSubRig = createSubmarineRig('narco', !this.isSoftwareGl);
    const hSubPos = new THREE.Vector3(256, -0.35, 46);
    hSubRig.root.position.copy(hSubPos);
    hSubRig.root.rotation.y = -Math.PI / 2;
    hSubRig.floodBeam.visible = false;
    havana.add(hSubRig.root);
    this.submarines.push({
      id: 'sub_havana',
      name: 'Habana Narco-Submersible',
      variant: 'narco',
      rig: hSubRig,
      pos: hSubPos,
      dockPos: hSubPos.clone(),
      heading: -Math.PI / 2,
      speed: 0,
      verticalSpeed: 0,
      maxSpeed: 50,
      sonarTimer: 0,
      hp: 290,
      maxHp: 290,
      respawnTimer: 0,
    });

    // Havana Helipad + El Nacional Executive Helicopter
    const hHeliPad = new THREE.Mesh(
      new THREE.CylinderGeometry(5.6, 5.9, 0.2, 20),
      new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.72 })
    );
    hHeliPad.position.set(386, 0.12, -56);
    havana.add(hHeliPad);
    const hHeliRing = new THREE.Mesh(
      new THREE.RingGeometry(4.0, 4.7, 20),
      new THREE.MeshBasicMaterial({ color: 0x00f0ff, side: THREE.DoubleSide })
    );
    hHeliRing.rotation.x = -Math.PI / 2;
    hHeliRing.position.set(386, 0.24, -56);
    havana.add(hHeliRing);

    const hHeliRig = createHelicopterRig('syndicate', !this.isSoftwareGl);
    const hHeliPos = new THREE.Vector3(386, 0.24, -56);
    hHeliRig.root.position.copy(hHeliPos);
    hHeliRig.root.rotation.y = -Math.PI / 2;
    havana.add(hHeliRig.root);
    this.helis.push({
      id: 'heli_havana',
      name: 'El Nacional Executive Chopper',
      variant: 'syndicate',
      rig: hHeliRig,
      pos: hHeliPos,
      dockPos: hHeliPos.clone(),
      heading: -Math.PI / 2,
      speed: 0,
      verticalSpeed: 0,
      maxSpeed: 86,
      pitch: 0,
      roll: 0,
      rotorSpeed: 3.5,
      hp: 240,
      maxHp: 240,
      respawnTimer: 0,
    });

    // Havana Garrison Hijackable Military 4x4 + Heavy Tank + Parked 1950s Classic Sedans
    const hMilRig = createSuvOrMilitaryRig('military_4x4', 0x3f4d28, !this.isSoftwareGl);
    const hMilPos = new THREE.Vector3(304, 0.05, 82);
    hMilRig.root.position.copy(hMilPos);
    hMilRig.root.rotation.y = Math.PI / 2;
    havana.add(hMilRig.root);
    this.militaryVehicles.push({
      id: 'mil_4x4_havana',
      name: 'Havana Garrison 4x4',
      rig: hMilRig,
      pos: hMilPos,
      homePos: hMilPos.clone(),
      heading: Math.PI / 2,
      speed: 0,
      cooldown: 0,
      patrolPhase: 0,
      patrolRadius: 0,
      hp: 260,
      maxHp: 260,
    });

    const hTankRig = createTankRig(!this.isSoftwareGl);
    const hTankPos = new THREE.Vector3(320, 0.05, 88);
    hTankRig.root.position.copy(hTankPos);
    hTankRig.root.rotation.y = 0;
    havana.add(hTankRig.root);
    this.tanks.push({
      id: 'tank_havana',
      name: 'Havana Garrison Heavy Tank',
      rig: hTankRig,
      pos: hTankPos,
      homePos: hTankPos.clone(),
      heading: 0,
      turretHeading: 0,
      speed: 0,
      maxSpeed: 28,
      hp: 750,
      maxHp: 750,
      cooldown: 0,
    });

    [
      { x: 334, z: -18, rot: 0, col: 0x38bdf8 },
      { x: 334, z: 36, rot: Math.PI, col: 0xf43f5e },
      { x: 444, z: 18, rot: 0, col: 0xfacc15 },
      { x: 392, z: 58, rot: Math.PI / 2, col: 0x34d399 },
    ].forEach((hc) => {
      const car = createTrafficVehicle('sedan', hc.col, false);
      car.root.position.set(hc.x, 0.05, hc.z);
      car.root.rotation.y = hc.rot;
      havana.add(car.root);
      this.addBuildingCollider(hc.x, hc.z, 2.2, 4.4);
    });

    // Havana Airfield Runway (z = 112) + Parked Charter Prop Plane
    const hRunway = new THREE.Mesh(
      new THREE.PlaneGeometry(168, 15),
      new THREE.MeshStandardMaterial({ map: this.textures.runwayMap, roughness: 0.78 })
    );
    hRunway.rotation.x = -Math.PI / 2;
    hRunway.position.set(380, 0.05, 112);
    havana.add(hRunway);

    const hPlaneRig = createSmugglerPlaneRig(!this.isSoftwareGl);
    const hPlanePos = new THREE.Vector3(312, 0.05, 112);
    hPlaneRig.root.position.copy(hPlanePos);
    hPlaneRig.root.rotation.y = -Math.PI / 2;
    havana.add(hPlaneRig.root);
    this.planes.push({
      id: 'plane_havana',
      name: 'Havana Charter Cessna',
      kind: 'prop',
      rig: hPlaneRig,
      pos: hPlanePos,
      dockPos: hPlanePos.clone(),
      heading: -Math.PI / 2,
      speed: 0,
      verticalSpeed: 0,
      maxSpeed: 70,
      pitch: 0,
      roll: 0,
      amphibious: false,
      hp: 190,
      maxHp: 190,
      respawnTimer: 0,
    });

    // 9 Enterable Havana Cultural & Empire Buildings (with Presidential Palace, Cohiba Cigar Factory, La Floridita Salsa Club & Cathedral)
    const havanaBuildings: Array<{
      name: string;
      color: number;
      neon: string;
      neonHex: number;
      x: number;
      z: number;
      w: number;
      d: number;
      h: number;
      interior: InteriorId;
      awningColor: number;
      isPalace?: boolean;
      isCathedral?: boolean;
    }> = [
      { name: 'LA BODEGUITA', color: 0xd9773b, neon: '#facc15', neonHex: 0xfacc15, x: 318, z: -24, w: 18, d: 16, h: 10, interior: 'havana_cantina', awningColor: 0x9a3412 },
      { name: 'EL NACIONAL CASINO', color: 0xd9b84a, neon: '#00f0ff', neonHex: 0x00f0ff, x: 365, z: -24, w: 20, d: 16, h: 16, interior: 'havana_casino', awningColor: 0xb91c1c },
      { name: 'TROPICANA CABARET', color: 0xd45a98, neon: '#ff2a85', neonHex: 0xff2a85, x: 365, z: 32, w: 20, d: 16, h: 14, interior: 'havana_cabaret', awningColor: 0x86198f },
      { name: 'BANCO DE HABANA', color: 0x64748b, neon: '#38bdf8', neonHex: 0x38bdf8, x: 318, z: 32, w: 18, d: 16, h: 15, interior: 'havana_bank', awningColor: 0x1e293b },
      { name: 'ARMERIA HAVANA', color: 0x57534e, neon: '#ef4444', neonHex: 0xef4444, x: 295, z: 68, w: 16, d: 12, h: 9, interior: 'havana_armory', awningColor: 0x991b1b },
      { name: 'PALACIO PRESIDENCIAL', color: 0xf3ead8, neon: '#f59e0b', neonHex: 0xf59e0b, x: 416, z: 36, w: 28, d: 18, h: 17, interior: 'havana_palace', awningColor: 0xb91c1c, isPalace: true },
      { name: 'FABRICA COHIBA', color: 0xb45309, neon: '#facc15', neonHex: 0xfacc15, x: 416, z: 86, w: 22, d: 14, h: 11, interior: 'havana_cigar_factory', awningColor: 0x451a03 },
      { name: 'LA FLORIDITA SALSA', color: 0x0ea5e9, neon: '#ff2a85', neonHex: 0xff2a85, x: 365, z: 86, w: 20, d: 14, h: 10.5, interior: 'havana_salsa_club', awningColor: 0xbe185d },
      { name: 'CATEDRAL SAN CRISTOBAL', color: 0xe2d5be, neon: '#fde047', neonHex: 0xfde047, x: 482, z: 58, w: 20, d: 16, h: 16, interior: 'havana_cathedral', awningColor: 0x78350f, isCathedral: true },
    ];

    havanaBuildings.forEach((b) => {
      const group = new THREE.Group();
      const mesh = new THREE.Mesh(
        new THREE.BoxGeometry(b.w, b.h, b.d),
        new THREE.MeshStandardMaterial({
          color: b.color,
          map: b.isPalace || b.isCathedral ? this.textures.marbleMap : this.textures.facadeMap,
          normalMap: b.isPalace || b.isCathedral ? this.textures.marbleNormal : this.textures.facadeNormal,
          normalScale: new THREE.Vector2(0.85, 0.85),
          roughness: 0.72,
          metalness: 0.08,
        })
      );
      mesh.position.y = b.h / 2;
      mesh.castShadow = !this.isSoftwareGl;
      group.add(mesh);

      if (b.isPalace) {
        const dome = new THREE.Mesh(
          new THREE.SphereGeometry(5.5, 16, 12, 0, Math.PI * 2, 0, Math.PI / 2),
          new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.28, metalness: 0.68 })
        );
        dome.position.set(0, b.h, 0);
        group.add(dome);
        [-9, -4.5, 4.5, 9].forEach((cx) => {
          const col = new THREE.Mesh(
            new THREE.CylinderGeometry(0.45, 0.5, b.h - 2, 10),
            new THREE.MeshStandardMaterial({ color: 0xfef9c3, roughness: 0.45 })
          );
          col.position.set(cx, (b.h - 2) / 2, b.d / 2 + 0.55);
          group.add(col);
        });
      }

      if (b.isCathedral) {
        [-7.2, 7.2].forEach((bx) => {
          const tower = new THREE.Mesh(
            new THREE.BoxGeometry(4.2, 8.5, 4.2),
            new THREE.MeshStandardMaterial({ color: 0xd6c7ad, roughness: 0.8 })
          );
          tower.position.set(bx, b.h + 4.25, b.d / 2 - 2.6);
          group.add(tower);
        });
      }

      const awning = new THREE.Mesh(
        new THREE.BoxGeometry(b.w * 0.72, 0.35, 2.1),
        new THREE.MeshStandardMaterial({ color: b.awningColor, roughness: 0.72 })
      );
      awning.position.set(0, 3.45, b.d / 2 + 1.0);
      awning.rotation.x = 0.22;
      group.add(awning);

      const signMesh = new THREE.Mesh(
        new THREE.PlaneGeometry(Math.min(13, b.w * 0.75), 2.8),
        new THREE.MeshBasicMaterial({ map: this.textures.createNeonSignTexture(b.name, b.neon) })
      );
      signMesh.position.set(0, Math.max(4.8, b.h * 0.72), b.d / 2 + 0.22);
      group.add(signMesh);

      this.addDoubleDoorPortal(group, 0, 0, b.d / 2 + 0.14, b.neonHex, 0, true);

      group.position.set(b.x, 0.05, b.z);
      havana.add(group);
      this.addBuildingCollider(b.x, b.z, b.w, b.d);
      this.createDoorwayMarker(b.interior, b.name, b.x, b.z + b.d / 2 + 2.0, b.neonHex);
    });

    // Dense Old Havana Pastel Colonial Townhouses (Arched Arcades, Iron Balconies, Terracotta Roofs & Double Doors)
    [
      { x: 478, z: -24, w: 18, d: 14, h: 10.5, wall: 0xf59e0b, shut: 0x0f766e, roof: 0x9a3412 },
      { x: 478, z: 32, w: 18, d: 14, h: 11.2, wall: 0xfb7185, shut: 0x1e3a8a, roof: 0x7c2d12 },
      { x: 478, z: 86, w: 18, d: 14, h: 9.8, wall: 0x34d399, shut: 0x78350f, roof: 0x9a3412 },
      { x: 318, z: -98, w: 18, d: 14, h: 11.5, wall: 0x38bdf8, shut: 0x1e293b, roof: 0x7c2d12 },
      { x: 365, z: -98, w: 20, d: 14, h: 12.2, wall: 0xfef3c7, shut: 0x15803d, roof: 0x9a3412 },
      { x: 422, z: -98, w: 20, d: 14, h: 11.0, wall: 0xea580c, shut: 0x0f172a, roof: 0x7c2d12 },
      { x: 478, z: -98, w: 18, d: 14, h: 10.2, wall: 0xf472b6, shut: 0x1e3a8a, roof: 0x9a3412 },
      { x: 416, z: 158, w: 22, d: 14, h: 10.6, wall: 0xd97706, shut: 0x064e3b, roof: 0x7c2d12 },
    ].forEach((tb) => {
      const townhouse = createColonialTownhouseRig(
        tb.w,
        tb.d,
        tb.h,
        tb.wall,
        tb.shut,
        tb.roof,
        this.textures,
        !this.isSoftwareGl
      );
      townhouse.position.set(tb.x, 0.04, tb.z);
      havana.add(townhouse);
      this.addDoubleDoorPortal(havana, tb.x, 0.04, tb.z + tb.d / 2 + 0.14, 0xfacc15, 0, true);
      this.addBuildingCollider(tb.x, tb.z, tb.w, tb.d);
    });

    // Havana Harbor Cigar & Rum Market Stalls
    [
      [292, -32],
      [292, 18],
      [292, 34],
    ].forEach(([sx, sz], i) => {
      const stall = new THREE.Group();
      const base = new THREE.Mesh(
        new THREE.BoxGeometry(5.5, 2.8, 3.6),
        new THREE.MeshStandardMaterial({ color: 0x78350f, roughness: 0.8 })
      );
      base.position.y = 1.4;
      const canopy = new THREE.Mesh(
        new THREE.BoxGeometry(6.0, 0.25, 4.2),
        new THREE.MeshStandardMaterial({ color: i % 2 === 0 ? 0xfacc15 : 0xef4444, roughness: 0.72 })
      );
      canopy.position.y = 3.2;
      stall.add(base, canopy);
      stall.position.set(sx, 0.05, sz);
      havana.add(stall);
      this.addBuildingCollider(sx, sz, 5.5, 3.6);
    });

    // Havana Royal Palm Trees
    const trunkMat = new THREE.MeshStandardMaterial({
      color: 0x7a5c4f,
      map: this.textures.palmBarkMap,
      normalMap: this.textures.palmBarkNormal,
      normalScale: new THREE.Vector2(0.9, 0.9),
      roughness: 0.88,
    });
    const frondMat = new THREE.MeshStandardMaterial({ color: 0x16a34a, roughness: 0.65, side: THREE.DoubleSide });
    [
      [284, -85], [284, -45], [284, -5], [284, 38], [284, 96], [284, 134],
      [332, -10], [352, -10], [332, 22], [352, 22], [392, 10], [392, -28],
      [430, -45], [430, 50], [438, -28], [438, 12], [462, -62], [462, 62],
      [462, 132], [350, 148], [405, 148], [496, -52], [496, 10], [496, 58],
    ].forEach(([px, pz]) => {
      const palm = new THREE.Group();
      const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.42, 8.6, 6), trunkMat);
      trunk.position.y = 4.3;
      palm.add(trunk);
      for (let i = 0; i < 6; i++) {
        const frondGeo = new THREE.ConeGeometry(1.45, 4.3, 4);
        frondGeo.rotateX(Math.PI / 2.7);
        const frond = new THREE.Mesh(frondGeo, frondMat);
        frond.position.set(0, 8.6, 0);
        frond.rotation.y = (i / 6) * Math.PI * 2;
        palm.add(frond);
      }
      palm.position.set(px, 0.05, pz);
      havana.add(palm);
    });

    // Sierra del Rosario Lush Mountain Range Backdrop (East & South Havana Horizon)
    const sierraMat1 = new THREE.MeshStandardMaterial({ color: 0x166534, roughness: 0.9 });
    const sierraMat2 = new THREE.MeshStandardMaterial({ color: 0x14532d, roughness: 0.92 });
    for (let m = 0; m < 12; m++) {
      const h = 38 + (m % 4) * 18;
      const peak = new THREE.Mesh(new THREE.ConeGeometry(34 + (m % 3) * 12, h, 7), m % 2 === 0 ? sierraMat1 : sierraMat2);
      peak.position.set(578 + (m % 2) * 22, h / 2 - 1, -155 + m * 31);
      havana.add(peak);
    }
    for (let s = 0; s < 6; s++) {
      const southPeak = new THREE.Mesh(new THREE.ConeGeometry(30, 32 + (s % 3) * 12, 7), sierraMat1);
      southPeak.position.set(300 + s * 46, 15, 224);
      havana.add(southPeak);
    }

    // Anchored Coastal Cargo Freighter Silhouettes in Havana Deep Channel
    [
      { x: 224, z: -48, col: 0x991b1b },
      { x: 230, z: 96, col: 0x1e3a8a },
    ].forEach((ship) => {
      const fGroup = new THREE.Group();
      const hull = new THREE.Mesh(new THREE.BoxGeometry(8.5, 4.2, 24), new THREE.MeshStandardMaterial({ color: ship.col, roughness: 0.7 }));
      hull.position.y = 1.1;
      const bridge = new THREE.Mesh(new THREE.BoxGeometry(6.4, 4.8, 5.2), new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.5 }));
      bridge.position.set(0, 5.2, -6.5);
      const stack = new THREE.Mesh(new THREE.CylinderGeometry(0.9, 1.1, 3.2, 10), new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.4 }));
      stack.position.set(0, 7.2, -7.8);
      fGroup.add(hull, bridge, stack);
      fGroup.position.set(ship.x, 0, ship.z);
      fGroup.rotation.y = 0.25;
      this.scene.add(fGroup);
    });
  }

  private buildUnderwaterReefWorld() {
    const reef = new THREE.Group();

    const seabedMat = new THREE.MeshStandardMaterial({
      map: this.textures.coralSandMap,
      normalMap: this.textures.coralSandNormal,
      normalScale: new THREE.Vector2(0.85, 0.85),
      roughness: 0.94,
      metalness: 0.04,
    });
    const seabed = new THREE.Mesh(new THREE.PlaneGeometry(210, 410), seabedMat);
    seabed.rotation.x = -Math.PI / 2;
    seabed.position.set(198, -7.2, 10);
    reef.add(seabed);

    // Abyssal Deep Florida Straits Submarine Trench Floor (-17.6m) in central Straits (x: 175..238)
    const trenchFloor = new THREE.Mesh(new THREE.PlaneGeometry(76, 360), seabedMat);
    trenchFloor.rotation.x = -Math.PI / 2;
    trenchFloor.position.set(206, -17.6, 10);
    reef.add(trenchFloor);

    // Coral clusters across Biscayne Bay & Havana Reefs
    for (let i = 0; i < 24; i++) {
      const cx = 136 + ((i * 29) % 124);
      const cz = -102 + ((i * 43) % 245);
      const cluster = createCoralCluster(i);
      cluster.position.set(cx, -7.15, cz);
      reef.add(cluster);
    }

    // 3 Sunken Spanish Galleon Shipwrecks (Explorable underwater!)
    [
      { id: 'wreck_galleon', name: 'San Mateo Spanish Galleon (1715)', x: 168, z: -48 },
      { id: 'wreck_frigate', name: 'Havana Rum Runner Brig', x: 215, z: 18 },
      { id: 'wreck_cargo', name: 'Coral Trench Gold Freighter', x: 158, z: 118 },
    ].forEach((wr, idx) => {
      const wreck = createShipwreckRig();
      wreck.position.set(wr.x, -7.1, wr.z);
      wreck.rotation.y = idx * 0.95;
      reef.add(wreck);
      this.shipwreckNodes.push({
        id: wr.id,
        name: wr.name,
        pos: new THREE.Vector3(wr.x, -6.5, wr.z),
        cooldown: 0,
      });
    });

    // 2 Abyssal Trench Sunken Wrecks (-17.2m submarine exploration)
    [
      { id: 'wreck_abyss_sub', name: 'Cold War Abyssal Recon Hulk', x: 204, z: -34 },
      { id: 'wreck_abyss_gold', name: 'Straits Trench Bullion Vault', x: 208, z: 54 },
    ].forEach((wr, idx) => {
      const wreck = createShipwreckRig();
      wreck.position.set(wr.x, -17.3, wr.z);
      wreck.rotation.y = idx * 1.4 + 0.5;
      reef.add(wreck);
      this.shipwreckNodes.push({
        id: wr.id,
        name: wr.name,
        pos: new THREE.Vector3(wr.x, -16.2, wr.z),
        cooldown: 0,
      });
    });

    // 18 Swimming Reef Fish & Reef Sharks (Spearfishable!)
    const fishSpecies = ['Mahi-Mahi', 'Red Snapper', 'Reef Shark', 'Caribbean Grouper', 'Barracuda'];
    for (let i = 0; i < 18; i++) {
      const isShark = i % 5 === 0;
      const actor = createMarineCreature(isShark ? 'shark' : 'fish', i);
      const center = new THREE.Vector3(142 + (i % 4) * 32, -3.5 - (i % 3) * 0.8, -82 + (i % 5) * 44);
      actor.position.copy(center);
      reef.add(actor);
      this.marineActors.push({
        mesh: actor,
        species: isShark ? 'Biscayne Reef Shark' : fishSpecies[i % fishSpecies.length],
        center,
        radius: isShark ? 14 : 6.5,
        phase: i * 1.1,
        speed: isShark ? 0.45 : 0.95,
        alive: true,
        respawnTimer: 0,
      });
    }

    // 8 Sunken Salvage Crates ([E] collect underwater!) + 2 Abyssal Trench Caches
    [
      { id: 'salvage_1', label: 'Spanish Doubloon Chest', x: 142, y: -6.9, z: -32 },
      { id: 'salvage_2', label: 'Wrecked Rum Galleon Crate', x: 169, y: -6.9, z: -46 },
      { id: 'salvage_3', label: 'Coast Guard Seized Case', x: 192, y: -6.9, z: -12 },
      { id: 'salvage_4', label: 'Biscayne Reef Coral Stash', x: 214, y: -6.9, z: 20 },
      { id: 'salvage_5', label: 'Havana Smuggler Barrel', x: 248, y: -6.9, z: 54 },
      { id: 'salvage_6', label: 'South Reef Dive Locker', x: 158, y: -6.9, z: 115 },
      { id: 'salvage_7', label: 'Star Island Channel Cache', x: 136, y: -6.9, z: -85 },
      { id: 'salvage_8', label: 'Deep Trench Bullion Box', x: 232, y: -6.9, z: -58 },
      { id: 'salvage_abyss_1', label: 'Abyssal Cold-War Vault Box', x: 204, y: -16.8, z: -20 },
      { id: 'salvage_abyss_2', label: 'Straits Trench Gold Ingots', x: 208, y: -16.8, z: 36 },
    ].forEach((sc) => {
      const crate = new THREE.Group();
      const box = new THREE.Mesh(
        new THREE.BoxGeometry(1.5, 1.0, 1.5),
        new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.35, metalness: 0.72 })
      );
      box.position.y = 0.5;
      crate.add(box);
      const glowRing = new THREE.Mesh(
        new THREE.RingGeometry(1.1, 1.5, 20),
        new THREE.MeshBasicMaterial({ color: 0x00f0ff, side: THREE.DoubleSide })
      );
      glowRing.rotation.x = -Math.PI / 2;
      glowRing.position.y = 0.1;
      crate.add(glowRing);
      crate.position.set(sc.x, sc.y, sc.z);
      reef.add(crate);
      this.salvageCrates.push({
        id: sc.id,
        label: sc.label,
        pos: new THREE.Vector3(sc.x, sc.y, sc.z),
        mesh: crate,
        collected: false,
        respawnTimer: 0,
      });
    });

    this.scene.add(reef);
  }

  private buildPalmTrees() {
    const palmPositions: Array<[number, number]> = [
      [-69, 32], [-69, 73], [-31, 32], [-31, 73],
      [-69, -28], [-31, -28], [-69, -88], [-31, -88],
      [-9, -28], [29, -28], [-9, 32], [29, 32],
      [49, -88], [49, -28], [49, 32], [49, 73],
      [84, -90], [84, -40], [84, 15], [84, 55],
      [94, -65], [94, 5], [94, 48],
      [-84, -142], [5, -142], [-84, -165], [5, -165],
      [-130, -190], [-100, -190], [60, -190], [-65, 196], [-25, 196],
    ];

    const trunkMat = new THREE.MeshStandardMaterial({
      color: 0x7a5c4f,
      map: this.textures.palmBarkMap,
      normalMap: this.textures.palmBarkNormal,
      normalScale: new THREE.Vector2(0.9, 0.9),
      roughness: 0.88,
    });
    const frondMat = new THREE.MeshStandardMaterial({
      color: 0x2e8b57,
      roughness: 0.65,
      side: THREE.DoubleSide,
    });

    palmPositions.forEach(([px, pz], idx) => {
      const palm = new THREE.Group();
      const trunkCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(0, 0, 0),
        new THREE.Vector3(0.35, 3, 0.2),
        new THREE.Vector3(0.9, 6.2, 0.45),
        new THREE.Vector3(1.1, 8.4, 0.55),
      ]);
      const trunk = new THREE.Mesh(new THREE.TubeGeometry(trunkCurve, 8, 0.34, 6, false), trunkMat);
      trunk.castShadow = !this.isSoftwareGl;
      palm.add(trunk);

      for (let i = 0; i < 7; i++) {
        const angle = (i / 7) * Math.PI * 2;
        const frondGeo = new THREE.ConeGeometry(1.5, 4.4, 4);
        frondGeo.rotateX(Math.PI / 2.7);
        const frond = new THREE.Mesh(frondGeo, frondMat);
        frond.position.set(1.1, 8.4, 0.55);
        frond.rotation.y = angle;
        palm.add(frond);
      }

      palm.position.set(px, 0.14, pz);
      this.mainlandGroup.add(palm);
      const colIdx = this.addBuildingCollider(px, pz, 0.72, 0.72);
      this.registerDestructibleStructure(`palm_${idx}`, 'palm', palm, px, pz, 45, colIdx);
    });
  }

  private buildInteriorsInScene() {
    this.interiors = buildAllInteriors(this.textures);
    const roomList = Object.values(this.interiors);
    roomList.forEach((room) => {
      this.scene.add(room.root);
    });

    const addStaff = (
      role: CharacterRole,
      x: number,
      y: number,
      z: number,
      heading = 0,
      shirt?: number,
      isDancer = false
    ) => {
      const npc = createArticulatedCharacter(role, false, shirt, this.textures);
      // Parent indoor NPCs inside their venue's floor1Group / floor2Group so Floor 2 NPCs cull strictly until climbing stairs
      const hostRoom = roomList.find((r) => Math.abs(r.origin.x - x) <= 30 && Math.abs(r.origin.z - z) <= 30);
      if (hostRoom) {
        npc.group.position.set(x - hostRoom.origin.x, y, z - hostRoom.origin.z);
        npc.group.rotation.y = heading;
        if (y > 3) {
          hostRoom.floor2Group.add(npc.group);
        } else {
          hostRoom.floor1Group.add(npc.group);
        }
      } else {
        npc.group.position.set(x, y, z);
        npc.group.rotation.y = heading;
        this.scene.add(npc.group);
      }
      this.indoorNpcs.push({ rig: npc, isDancer });
    };

    // 1. Havana Safehouse syndicate watch guard
    addStaff('syndicate', -427.5, 0, -3.5, 0.3);
    // 2. Babylon Bartender, Poker Dealer, VIP Hostess & Patron
    addStaff('civilian', -490, 0, -5.8, 0, 0xfbbf24);
    addStaff('banker', -483.5, 0, -4.2, -0.4);
    addStaff('nightlife', -496.5, 0, -4.5, 0.5, 0xff2a85);
    addStaff('dancer', -490, 0.04, -1.6, 0, 0xf43f5e, true);
    // 3. Flamingo Hotel Concierge & Guest
    addStaff('civilian', -560, 0, -4.6, 0, 0x00f0ff);
    addStaff('nightlife', -553.5, 0, 1.2, -1.2, 0xf472b6);
    // 4. Star Island Mansion Syndicate Bodyguard
    addStaff('syndicate', -635.5, 0, -4.5, 0.2);
    // 5. SunBank Teller, Guard & Customer
    addStaff('banker', -704.5, 0, -5.8, 0);
    addStaff('guard', -694.5, 0, -2.5, -0.5);
    addStaff('civilian', -704.0, 0, 0.5, Math.PI, 0x38bdf8);
    // 6. Colony Strip Club Stage Dancers, VIP Hostess & Dealer
    addStaff('dancer', -771.3, 0.55, -2.5, 0, 0xec4899, true);
    addStaff('dancer', -768.7, 0.55, -2.5, 0, 0x00f0ff, true);
    addStaff('nightlife', -776.2, 0, -4.5, 0.4, 0xa855f7);
    addStaff('banker', -762.8, 0, -4.8, -0.3);
    // 7. Pier 4 Warehouse Foreman & Pilot Contact
    addStaff('dock_gang', -834.5, 0, -5.0, -0.2);
    addStaff('pilot', -840.2, 0, -3.8, 0.1);
    // 8. Ammu-Vice Gun Shop Clerk & Customer
    addStaff('clerk', -910, 0, -5.8, 0);
    addStaff('civilian', -904.5, 0, -1.2, -0.8, 0xf97316);
    // 9. Sunshine Motors Car Salesman & Two Buyers
    addStaff('salesman', -987.5, 0, -6.6, 0.2);
    addStaff('civilian', -975.0, 0, -1.0, -1.1, 0xfacc15);
    addStaff('civilian', -974.5, 0, 2.5, -2.2, 0x34d399);
    // 10. Vice Burger & Shakes Cashier & Diners
    addStaff('cashier', -1050, 0, -6.9, 0);
    addStaff('civilian', -1057.2, 0, -1.5, 0.4, 0x06b6d4);
    addStaff('civilian', -1042.8, 0, -1.5, -0.4, 0xf472b6);
    // 11. Tropicana Taco Express Cashier & Diners
    addStaff('cashier', -1120, 0, -6.9, 0);
    addStaff('civilian', -1127.2, 0, -1.5, 0.4, 0xfacc15);
    addStaff('civilian', -1112.8, 0, -1.5, -0.4, 0x38bdf8);
    // 12. Miami City Hall Officials & Politicians
    addStaff('politician', -1190, 0, -6.2, 0, 0x1e3a8a);
    addStaff('guard', -1196.5, 0, -3.5, 0.3);
    addStaff('banker', -1183.5, 0, -3.5, -0.3);
    // 13. Havana Cantina, Casino, Cabaret, Bank & Armory Staff
    addStaff('civilian', -1264.5, 0, -5.8, 0, 0xf59e0b);
    addStaff('syndicate', -1255.0, 0, -3.5, -0.3);
    addStaff('banker', -1335.5, 0, -4.5, 0.2);
    addStaff('banker', -1324.5, 0, -4.5, -0.2);
    addStaff('dancer', -1401.2, 0.55, -3.0, 0, 0xff2a85, true);
    addStaff('dancer', -1398.8, 0.55, -3.0, 0, 0xfacc15, true);
    addStaff('nightlife', -1406.5, 0, -4.5, 0.4, 0xf472b6);
    addStaff('banker', -1470, 0, -5.8, 0);
    addStaff('clerk', -1540, 0, -5.2, 0);
    // 14. New Side Businesses, Fort Biscayne Command Bunker, Maids, Prisoners, Bartenders & Jockeys
    addStaff('nightlife', -1610, 0, -5.2, 0, 0xd946ef);
    addStaff('civilian', -1604, 0, -2.5, -0.4, 0x38bdf8);
    addStaff('banker', -1680, 0, -5.2, 0);
    addStaff('guard', -1673.5, 0, -3.0, -0.4);
    addStaff('diver', -1750, 0, -4.8, 0);
    addStaff('pilot', -1743.5, 0, -2.0, -0.5);
    addStaff('clerk', -1820, 0, -5.2, 0);
    addStaff('nightlife', -1814, 0, -1.5, -0.5, 0xff2a85);
    addStaff('soldier', -1895.5, 0, -4.2, 0.3);
    addStaff('soldier', -1884.5, 0, -4.2, -0.3);
    // Maids inside Star Mansion (Floor 1 & Floor 2) + Flamingo Hotel Floor 2
    addStaff('maid', -625.5, 0, -2.5, -0.6);
    addStaff('maid', -634.5, 6.6, -3.0, 0.4);
    addStaff('maid', -556.5, 6.6, -3.2, 0.2);
    // Babylon 2F bartender & VIP waitress
    addStaff('bartender', -490, 0, -6.2, 0);
    addStaff('maid', -485, 6.6, -2.2, -0.5);
    // Police Station Booking Sergeant, Guards & Cell Inmates
    addStaff('cop', -2100, 0, -3.8, 0);
    addStaff('cop', -2094.5, 6.6, -3.2, -0.4);
    addStaff('prisoner', -2106.8, 0, -6.5, 0);
    addStaff('prisoner', -2093.2, 0, -6.5, 0);
    // Bowling Alley, Roller Rink, Race Track, Stadium & Dive Bar Staff
    addStaff('clerk', -1967.5, 0, -2.0, 0.4);
    addStaff('nightlife', -2030, 0, -6.2, 0, 0x06b6d4);
    addStaff('jockey', -2175.5, 0, -2.5, 0.3);
    addStaff('football_player', -2245, 0, -3.5, 0.2, 0x06b6d4);
    addStaff('bartender', -2312.5, 0, -4.5, 0);
  }

  private buildPlayer() {
    this.playerRig = createArticulatedCharacter('tony', !this.isSoftwareGl, undefined, this.textures);
    this.playerRig.group.position.copy(this.playerPos);
    this.scene.add(this.playerRig.group);
    this.syncPlayerWeaponMesh();
  }

  public syncPlayerWeaponMesh() {
    if (!this.playerRig) return;
    const w = gameState.player.weapons[gameState.player.activeWeapon];
    const isFists = w?.type === 'fists';
    const isBlade = Boolean(w?.isMelee) && !isFists;
    this.playerRig.gunMesh.visible = !isFists && !isBlade;
    this.playerRig.knifeMesh.visible = isBlade;
  }

  public syncOutfitAppearance() {
    if (!this.playerRig) return;
    switch (gameState.player.outfit) {
      case 'tuxedo':
        this.playerRig.torsoMat.color.setHex(0x111827);
        this.playerRig.legMat.color.setHex(0x111827);
        this.playerRig.shirtMat.color.setHex(0xffffff);
        break;
      case 'hawaiian':
        this.playerRig.torsoMat.color.setHex(0x06b6d4);
        this.playerRig.legMat.color.setHex(0xfef3c7);
        this.playerRig.shirtMat.color.setHex(0xf472b6);
        break;
      case 'vest':
        this.playerRig.torsoMat.color.setHex(0x334155);
        this.playerRig.legMat.color.setHex(0x1e293b);
        this.playerRig.shirtMat.color.setHex(0x64748b);
        break;
      case 'wetsuit':
        this.playerRig.torsoMat.color.setHex(0x0f172a);
        this.playerRig.legMat.color.setHex(0x0f172a);
        this.playerRig.shirtMat.color.setHex(0x00f0ff);
        break;
      case 'military_bdu':
        this.playerRig.torsoMat.color.setHex(0x3f4d28);
        this.playerRig.legMat.color.setHex(0x2f3a1e);
        this.playerRig.shirtMat.color.setHex(0x1c2114);
        break;
      case 'velvet_jacket':
        this.playerRig.torsoMat.color.setHex(0x7f1d1d);
        this.playerRig.legMat.color.setHex(0x18181b);
        this.playerRig.shirtMat.color.setHex(0xfbbf24);
        break;
      default:
        this.playerRig.torsoMat.color.setHex(0xf8fafc);
        this.playerRig.legMat.color.setHex(0xf1f5f9);
        this.playerRig.shirtMat.color.setHex(0xd90429);
        break;
    }
  }

  private buildPlayerVehicle() {
    this.carRig = createChinatownSportsCar(!this.isSoftwareGl);
    this.carBodyVariant = 'car';

    // Single combined forward headlamp beam to keep active light count strictly within WebGL uniform budget
    this.carHeadSpot = new THREE.SpotLight(0xfffaed, 2.4, 52, Math.PI / 5, 0.48);
    this.carHeadSpot.position.set(0, 0.85, 2.25);
    this.carHeadSpot.target.position.set(0, 0, 18);
    this.carRig.chassis.add(this.carHeadSpot);
    this.carRig.chassis.add(this.carHeadSpot.target);

    this.carRig.root.position.copy(this.carPos);
    this.carRig.root.rotation.y = this.carHeading;
    this.scene.add(this.carRig.root);
  }

  private setPlayerCarVariant(targetVariant: 'car' | 'suv' | 'military_4x4' | 'police', colorHex?: number | string) {
    if (!this.carRig) return;
    if (targetVariant !== this.carBodyVariant) {
      const prevRoot = this.carRig.root;
      this.scene.remove(prevRoot);
      this.disposeObject3D(prevRoot);
      this.carBodyVariant = targetVariant;
      if (targetVariant === 'car') {
        this.carRig = createChinatownSportsCar(!this.isSoftwareGl);
      } else if (targetVariant === 'police') {
        this.carRig = createChinatownPoliceCruiser(!this.isSoftwareGl);
      } else {
        this.carRig = createSuvOrMilitaryRig(targetVariant, 0x334155, !this.isSoftwareGl);
      }
      if (this.carHeadSpot) {
        this.carRig.chassis.add(this.carHeadSpot);
        this.carRig.chassis.add(this.carHeadSpot.target);
      }
      this.carRig.root.position.copy(this.carPos);
      this.carRig.root.rotation.y = this.carHeading;
      this.scene.add(this.carRig.root);
    }
    if (colorHex !== undefined && targetVariant !== 'police') {
      this.carRig.bodyMat.color.set(colorHex as THREE.ColorRepresentation);
    }
  }

  public syncPlayerVehicle() {
    if (!this.carRig) return;
    const spec = gameState.getActiveVehicleSpec();
    const targetVariant: 'car' | 'suv' | 'military_4x4' =
      spec.variant === 'military_4x4' ? 'military_4x4' : spec.variant === 'suv' ? 'suv' : 'car';
    this.setPlayerCarVariant(targetVariant, spec.color);
    this.playerCarMaxHp = spec.maxHealth || 140;
    this.playerCarHp = this.playerCarMaxHp;
    gameState.currentVehicleName = spec.name;
    this.syncActiveVehicleHudState();
  }

  private buildTrafficPool() {
    // Aligned accurately to the new Avenue & Cross-Street lane centers:
    // NS Avenues: -80 (+/-3.6), -20 (+/-3.6), 40 (+/-3.6)
    // EW Streets: -100 (+/-3.4), -40 (+/-3.4), 20 (+/-3.4), 85 (+/-3.4)
    const lanes: Array<{
      axis: 'ns' | 'ew';
      laneCoord: number;
      dirSign: 1 | -1;
      startPos: number;
      variant: 'sedan' | 'muscle' | 'taxi';
      color: number;
    }> = [
      { axis: 'ns', laneCoord: -83.6, dirSign: 1, startPos: -82, variant: 'taxi', color: 0xfacc15 },
      { axis: 'ns', laneCoord: -76.4, dirSign: -1, startPos: 72, variant: 'sedan', color: 0x38bdf8 },
      { axis: 'ns', laneCoord: -23.6, dirSign: 1, startPos: -135, variant: 'muscle', color: 0xf43f5e },
      { axis: 'ns', laneCoord: -16.4, dirSign: -1, startPos: 65, variant: 'taxi', color: 0xfacc15 },
      { axis: 'ns', laneCoord: -23.6, dirSign: 1, startPos: 28, variant: 'sedan', color: 0xa78bfa },
      { axis: 'ns', laneCoord: 36.4, dirSign: 1, startPos: -85, variant: 'muscle', color: 0x10b981 },
      { axis: 'ns', laneCoord: 43.6, dirSign: -1, startPos: 75, variant: 'sedan', color: 0xfb923c },
      { axis: 'ns', laneCoord: 43.6, dirSign: -1, startPos: -28, variant: 'taxi', color: 0xfacc15 },
      { axis: 'ew', laneCoord: -103.4, dirSign: 1, startPos: -95, variant: 'sedan', color: 0xec4899 },
      { axis: 'ew', laneCoord: -43.4, dirSign: 1, startPos: -60, variant: 'muscle', color: 0x60a5fa },
      { axis: 'ew', laneCoord: -36.6, dirSign: -1, startPos: 55, variant: 'taxi', color: 0xfacc15 },
      { axis: 'ew', laneCoord: 16.6, dirSign: 1, startPos: -45, variant: 'taxi', color: 0xfacc15 },
      { axis: 'ew', laneCoord: 23.4, dirSign: -1, startPos: 62, variant: 'sedan', color: 0xe2e8f0 },
      { axis: 'ew', laneCoord: 81.6, dirSign: 1, startPos: -50, variant: 'muscle', color: 0xf59e0b },
      { axis: 'ew', laneCoord: 88.4, dirSign: -1, startPos: 68, variant: 'sedan', color: 0x22d3ee },
    ];

    lanes.forEach((l) => {
      const rig = createTrafficVehicle(l.variant, l.color, !this.isSoftwareGl);
      const pos =
        l.axis === 'ns'
          ? new THREE.Vector3(l.laneCoord, 0.05, l.startPos)
          : new THREE.Vector3(l.startPos, 0.05, l.laneCoord);
      const heading =
        l.axis === 'ns'
          ? l.dirSign > 0
            ? 0
            : Math.PI
          : l.dirSign > 0
          ? Math.PI / 2
          : -Math.PI / 2;

      rig.root.position.copy(pos);
      rig.root.rotation.y = heading;
      this.mainlandGroup.add(rig.root);

      this.trafficCars.push({
        rig,
        colorHex: l.color,
        variant: l.variant,
        pos,
        heading,
        baseSpeed: 13 + Math.random() * 6,
        currentSpeed: 13,
        axis: l.axis,
        laneCoord: l.laneCoord,
        dirSign: l.dirSign,
        stopSignPause: 0,
        hp: 100,
        destroyed: false,
        rebuildTimer: 0,
        smokeTimer: 0,
      });
    });
  }

  private buildPoliceFleet() {
    const startCoords = [
      [-23.6, -40],
      [36.4, 20],
      [-76.4, -70],
    ];

    startCoords.forEach(([cx, cz], i) => {
      const rig = createChinatownPoliceCruiser(!this.isSoftwareGl);
      const initialPos = new THREE.Vector3(cx, 0.05, cz);
      rig.root.position.copy(initialPos);
      this.scene.add(rig.root);

      const officers: PoliceOfficer[] = [0, 1].map((slot) => {
        const officerRig = createArticulatedCharacter('cop', !this.isSoftwareGl, undefined, this.textures);
        officerRig.group.visible = false;
        this.scene.add(officerRig.group);
        return {
          id: `cop_${i}_${slot}`,
          rig: officerRig,
          pos: initialPos.clone(),
          heading: 0,
          health: 55,
          deployed: false,
          fireCooldown: 0.7 + slot * 0.45,
          muzzleTimer: 0,
          respawnTimer: 0,
        };
      });

      this.policeCruisers.push({
        rig,
        pos: initialPos,
        heading: 0,
        speed: 0,
        sirenTime: i * 0.5,
        officers,
        hp: 150,
        maxHp: 150,
        respawnTimer: 0,
      });
    });

    const pursuitHeliRig = createHelicopterRig('police', false);
    pursuitHeliRig.mainRotor.name = 'rotor';
    pursuitHeliRig.searchlightCone.visible = true;
    this.helicopterMesh = pursuitHeliRig.root;

    this.heliSpotlight = new THREE.SpotLight(0xffffff, 4, 120, Math.PI / 8, 0.2);
    this.heliSpotlight.position.set(0, -0.5, 0);
    this.heliSpotlight.target.position.set(0, -35, 0);
    this.helicopterMesh.add(this.heliSpotlight);
    this.helicopterMesh.add(this.heliSpotlight.target);

    this.helicopterMesh.position.set(0, 35, 0);
    this.helicopterMesh.visible = false;
    this.scene.add(this.helicopterMesh);
  }

  private buildDestructibles() {
    const barrelMat = new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.42, metalness: 0.55 });
    const barrelPositions = [
      [-68, 42], [-10, 29], [31, -15], [100, 92], [112, 92],
    ];
    barrelPositions.forEach(([bx, bz], idx) => {
      const barrel = new THREE.Group();
      const bMesh = new THREE.Mesh(
        new THREE.CylinderGeometry(0.6, 0.6, 1.4, 14),
        barrelMat
      );
      bMesh.position.y = 0.7;
      bMesh.castShadow = !this.isSoftwareGl;
      barrel.add(bMesh);
      barrel.position.set(bx, 0.14, bz);
      this.mainlandGroup.add(barrel);
      this.destructibles.push({
        id: `barrel_${idx}`,
        type: 'barrel',
        mesh: barrel,
        health: 20,
        maxHealth: 20,
        destroyed: false,
        smoking: false,
        smokeTimer: 0,
        rebuildTimer: 0,
        position: new THREE.Vector3(bx, 0.14, bz),
      });
    });

    const hydrantMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.36, metalness: 0.45 });
    const hydrantPositions = [
      [-69, 64], [49, -25], [-9, 31], [-30, -49],
    ];
    hydrantPositions.forEach(([hx, hz], idx) => {
      const hyd = new THREE.Group();
      const hydMesh = new THREE.Mesh(
        new THREE.CylinderGeometry(0.3, 0.35, 1.1, 12),
        hydrantMat
      );
      hydMesh.position.y = 0.55;
      hydMesh.castShadow = !this.isSoftwareGl;
      hyd.add(hydMesh);
      hyd.position.set(hx, 0.14, hz);
      this.mainlandGroup.add(hyd);
      const colIdx = this.addBuildingCollider(hx, hz, 0.65, 0.65);
      this.destructibles.push({
        id: `hydrant_${idx}`,
        type: 'hydrant',
        mesh: hyd,
        colliderIndex: colIdx,
        health: 30,
        maxHealth: 30,
        destroyed: false,
        smoking: false,
        smokeTimer: 0,
        rebuildTimer: 0,
        position: new THREE.Vector3(hx, 0.14, hz),
      });
    });
  }

  private buildGangPatrols() {
    const spawns: Array<{
      x: number;
      z: number;
      faction: 'player' | 'diaz' | 'neon' | 'dockyard' | 'military';
      role: CharacterRole;
    }> = [
      // Friendly Vice Syndicate Enforcers patrolling player-owned Little Havana & Downtown!
      { x: -64, z: 54, faction: 'player', role: 'syndicate' },
      { x: -36, z: 48, faction: 'player', role: 'syndicate' },
      { x: -4, z: -18, faction: 'player', role: 'syndicate' },
      // Diaz Cartel (Star Island & Flagler border)
      { x: -34, z: -146, faction: 'diaz', role: 'cartel' },
      { x: -8, z: -146, faction: 'diaz', role: 'cartel' },
      { x: -50, z: 28, faction: 'diaz', role: 'cartel' },
      { x: -34, z: 30, faction: 'diaz', role: 'cartel' },
      // Neon Mob (Ocean Drive & Flamingo)
      { x: 52, z: -60, faction: 'neon', role: 'neon_gang' },
      { x: 52, z: -14, faction: 'neon', role: 'neon_gang' },
      { x: 52, z: 42, faction: 'neon', role: 'neon_gang' },
      // Dockyard Smugglers (Pier 4 Docks)
      { x: 96, z: 80, faction: 'dockyard', role: 'dock_gang' },
      { x: 114, z: 86, faction: 'dockyard', role: 'dock_gang' },
      { x: 112, z: 96, faction: 'dockyard', role: 'dock_gang' },
      // Greater Havana Cartel Guards
      { x: 328, z: -12, faction: 'diaz', role: 'cartel' },
      { x: 356, z: 24, faction: 'diaz', role: 'cartel' },
      { x: 306, z: 72, faction: 'diaz', role: 'cartel' },
      { x: 405, z: -20, faction: 'diaz', role: 'cartel' },
      { x: 412, z: 38, faction: 'diaz', role: 'cartel' },
      // Fort Biscayne Military Base Garrison Soldiers
      { x: -154, z: 85, faction: 'military', role: 'soldier' },
      { x: -175, z: 76, faction: 'military', role: 'soldier' },
      { x: -190, z: 105, faction: 'military', role: 'soldier' },
      { x: -206, z: 80, faction: 'military', role: 'soldier' },
      { x: -208, z: 120, faction: 'military', role: 'soldier' },
      { x: -176, z: 124, faction: 'military', role: 'soldier' },
    ];

    spawns.forEach((s) => this.spawnGangMember(s.x, s.z, s.faction, s.role));
  }

  public syncBodyguards() {
    if (!this.scene) return;
    // Remove actors no longer active
    for (let i = this.bodyguardActors.length - 1; i >= 0; i--) {
      const actor = this.bodyguardActors[i];
      const unit = gameState.bodyguards.find((b) => b.id === actor.id && b.hired && b.active);
      if (!unit) {
        this.scene.remove(actor.rig.group);
        this.disposeObject3D(actor.rig.group);
        this.bodyguardActors.splice(i, 1);
      }
    }

    // Spawn newly hired/activated bodyguards
    gameState.bodyguards.forEach((unit, idx) => {
      if (!unit.hired || !unit.active) return;
      if (this.bodyguardActors.some((a) => a.id === unit.id)) return;
      const rig = createArticulatedCharacter('bodyguard', !this.isSoftwareGl, unit.outfitColor, this.textures, unit.id);
      const offsetX = idx === 0 ? -2.1 : idx === 1 ? 2.1 : 0;
      const offsetZ = idx === 2 ? -3.0 : -1.8;
      const pos = new THREE.Vector3(this.playerPos.x + offsetX, this.playerPos.y, this.playerPos.z + offsetZ);
      rig.group.position.copy(pos);
      this.scene.add(rig.group);
      this.bodyguardActors.push({
        id: unit.id,
        name: unit.name,
        weaponType: unit.weaponType,
        rig,
        pos,
        heading: this.playerHeading,
        fireCooldown: 0.4,
        muzzleTimer: 0,
      });
    });
  }

  public syncCompanionActor() {
    if (!this.scene) return;
    const partner = gameState.getActiveCompanion();
    if (!partner) {
      if (this.companionActor) {
        this.scene.remove(this.companionActor.rig.group);
        this.disposeObject3D(this.companionActor.rig.group);
        this.companionActor = null;
      }
      return;
    }

    if (this.companionActor && this.companionActor.partnerId === partner.id) {
      return;
    }

    if (this.companionActor) {
      this.scene.remove(this.companionActor.rig.group);
      this.disposeObject3D(this.companionActor.rig.group);
      this.companionActor = null;
    }

    const rig = createArticulatedCharacter('companion', !this.isSoftwareGl, partner.outfitHex || 0xf43f5e, this.textures, partner.id);
    const pos = new THREE.Vector3(this.playerPos.x + 1.6, this.playerPos.y, this.playerPos.z - 1.4);
    rig.group.position.copy(pos);
    this.scene.add(rig.group);
    this.companionActor = {
      partnerId: partner.id,
      rig,
      pos,
      heading: this.playerHeading,
      banterCooldown: 6,
    };
  }

  private snapCompanionToPlayer() {
    if (!this.companionActor) return;
    this.companionActor.pos.set(this.playerPos.x + 1.6, this.playerPos.y, this.playerPos.z - 1.4);
    this.companionActor.rig.group.position.copy(this.companionActor.pos);
    this.companionActor.heading = this.playerHeading;
    this.companionActor.rig.group.rotation.y = this.playerHeading;
  }

  private buildVhsPickups() {
    const caseMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.35, metalness: 0.45 });
    const labelMat = new THREE.MeshBasicMaterial({ color: 0xf43f5e });
    const spoolMat = new THREE.MeshBasicMaterial({ color: 0x00f0ff });
    const haloMat = new THREE.MeshBasicMaterial({ color: 0xa855f7, transparent: true, opacity: 0.45, side: THREE.DoubleSide });

    gameState.vhsTapes.forEach((tape) => {
      if (tape.unlocked) return;
      const g = new THREE.Group();
      const cassette = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.22, 0.72), caseMat);
      const sticker = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.24, 0.32), labelMat);
      const spoolL = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.24, 10), spoolMat);
      spoolL.position.set(-0.26, 0, -0.05);
      const spoolR = spoolL.clone();
      spoolR.position.x = 0.26;
      const halo = new THREE.Mesh(new THREE.RingGeometry(0.85, 1.15, 20), haloMat);
      halo.rotation.x = -Math.PI / 2;
      halo.position.y = -0.75;
      g.add(cassette, sticker, spoolL, spoolR, halo);

      const pos = new THREE.Vector3(tape.pickupCoords.x, 1.05, tape.pickupCoords.z);
      g.position.copy(pos);
      if (tape.pickupCoords.zone === 'cuba' && this.havanaGroup) {
        this.havanaGroup.add(g);
      } else {
        this.mainlandGroup.add(g);
      }
      this.vhsPickups.push({
        tapeId: tape.id,
        title: tape.title,
        pos,
        mesh: g,
        collected: false,
      });
    });
  }

  private spawnGangMember(
    x: number,
    z: number,
    faction: 'player' | 'diaz' | 'neon' | 'dockyard' | 'military',
    role: CharacterRole
  ) {
    const rig = createArticulatedCharacter(role, !this.isSoftwareGl, undefined, this.textures);
    const pos = new THREE.Vector3(x, 0.14, z);
    rig.group.position.copy(pos);
    if (x > 250 && this.havanaGroup) {
      this.havanaGroup.add(rig.group);
    } else {
      this.mainlandGroup.add(rig.group);
    }
    this.gangGuards.push({
      rig,
      faction,
      pos: pos.clone(),
      homePos: pos.clone(),
      heading: Math.random() * Math.PI * 2,
      patrolTimer: 2 + Math.random() * 3,
      health: faction === 'player' ? 85 : faction === 'military' ? 105 : 65,
      alive: true,
      fireCooldown: 1.0 + Math.random(),
      muzzleTimer: 0,
      respawnTimer: 0,
    });
  }

  public deployFriendlyPatrol(x: number, z: number) {
    const offsets = [
      [-3, 2],
      [3, -2],
    ];
    offsets.forEach(([ox, oz]) => {
      const px = THREE.MathUtils.clamp(x + ox, -225, 470);
      const pz = THREE.MathUtils.clamp(z + oz, -165, 160);
      this.spawnGangMember(px, pz, 'player', 'syndicate');
    });
    soundEngine.playCasinoWin();
    gameState.statusBanner = 'Friendly Syndicate Patrol Squad deployed on the streets!';
    gameState.notify();
  }

  private buildCivilians() {
    const spots: Array<[number, number, boolean]> = [
      [-68, 56, false], [-68, 12, false], [-68, -48, false], [-32, 46, false],
      [-94, -4, false], [-94, 4, false], [-52, 40, false], [26, 54, true],
      [-10, -28, false], [-10, 42, false], [28, -28, false], [28, 48, false],
      [50, -64, true], [50, -16, true], [50, 44, true], [50, 68, true],
      [53, 56, true], [53, -4, true], [68, 38, true], [112, -26, false],
      [83, -72, false], [83, -25, true], [83, 18, false], [83, 52, true],
      [98, -32, false], [98, 22, false], [-56, 124, false], [-36, 124, false],
      // Greater Havana residents, reef divers & nightlife
      [318, -10, false], [358, -10, true], [358, 44, true], [318, 46, false], [292, 62, false],
      [408, -22, false], [408, 34, true], [368, -62, false], [342, 72, false],
    ];
    const shirts = [0x06b6d4, 0xf472b6, 0xfacc15, 0x34d399, 0xf97316, 0xa78bfa, 0x38bdf8];
    const names = [
      'Mateo Ruiz', 'Lourdes Vega', 'Danny Vance', 'Marisol Perez', 'Johnny Cruz',
      'Sofia Delgado', 'Ray Morales', 'Nadia Sterling', 'Hector Soto', 'Lola Rivera',
    ];
    const roles = [
      'Calle Ocho Broker', 'City Hall Aide', 'Ocean Drive Promoter', 'Dockyard Steward',
      'Malecón Musician', 'Boutique Owner', 'Bayfront Diver', 'Club Hostess',
    ];
    const favors: NpcConversationPrompt['favorKind'][] = [
      'intel',
      'bribe_tip',
      'street_respect',
      'smuggle_lead',
      'salvage_tip',
    ];

    spots.forEach(([cx, cz, isNightlife], i) => {
      const onBeach = cx >= 92 && cx <= 116 && cz >= -95 && cz <= 60;
      const role: CharacterRole = onBeach
        ? i % 2 === 0
          ? 'beach_bikini'
          : 'beach_trunks'
        : isNightlife
        ? 'nightlife'
        : 'civilian';
      const rig = createArticulatedCharacter(
        role,
        false,
        shirts[i % shirts.length],
        this.textures
      );
      const pos = new THREE.Vector3(cx, 0.14, cz);
      rig.group.position.copy(pos);
      if (cx > 250 && this.havanaGroup) {
        this.havanaGroup.add(rig.group);
      } else {
        this.mainlandGroup.add(rig.group);
      }
      this.civilians.push({
        rig,
        pos,
        heading: Math.random() * Math.PI * 2,
        walkTimer: 2 + Math.random() * 4,
        fleeTimer: 0,
        poseMode: isNightlife ? 'nightlife' : 'walk',
        npcName: names[i % names.length],
        npcRole: onBeach ? 'South Beach Sunbather' : cx > 250 ? `Havana ${roles[i % roles.length]}` : roles[i % roles.length],
        favorKind: favors[i % favors.length],
        talkCooldown: 0,
      });
    });
  }

  private buildMissionBeacon() {
    this.missionBeacon = new THREE.Group();
    const beam = new THREE.Mesh(
      new THREE.CylinderGeometry(1.5, 1.5, 28, 16, 1, true),
      new THREE.MeshBasicMaterial({
        color: 0xfbbf24,
        transparent: true,
        opacity: 0.28,
        side: THREE.DoubleSide,
        depthWrite: false,
      })
    );
    beam.position.y = 14;
    this.missionBeacon.add(beam);

    const ring = new THREE.Mesh(
      new THREE.RingGeometry(1.8, 2.3, 24),
      new THREE.MeshBasicMaterial({ color: 0xff2a85, side: THREE.DoubleSide })
    );
    ring.rotation.x = -Math.PI / 2;
    ring.position.y = 0.12;
    this.missionBeacon.add(ring);

    this.scene.add(this.missionBeacon);
    this.syncMissionBeacon();
  }

  public syncMissionBeacon() {
    if (!this.missionBeacon) return;
    const mis = gameState.activeMission;
    if (mis && !mis.completed && mis.targetCoords) {
      this.missionBeacon.visible = true;
      this.missionBeacon.position.set(mis.targetCoords.x, 0, mis.targetCoords.z);
    } else {
      this.missionBeacon.visible = false;
    }
  }

  private buildSmuggleBeacon() {
    this.smuggleBeacon = new THREE.Group();
    const beam = new THREE.Mesh(
      new THREE.CylinderGeometry(2.2, 2.2, 34, 16, 1, true),
      new THREE.MeshBasicMaterial({
        color: 0x00f0ff,
        transparent: true,
        opacity: 0.32,
        side: THREE.DoubleSide,
        depthWrite: false,
      })
    );
    beam.position.y = 17;
    this.smuggleBeacon.add(beam);

    const ring = new THREE.Mesh(
      new THREE.RingGeometry(2.6, 3.4, 24),
      new THREE.MeshBasicMaterial({ color: 0xfacc15, side: THREE.DoubleSide })
    );
    ring.rotation.x = -Math.PI / 2;
    ring.position.y = 0.22;
    this.smuggleBeacon.add(ring);
    this.smuggleBeacon.visible = false;
    this.scene.add(this.smuggleBeacon);
  }

  public launchHavanaSmuggle(
    mode: 'sea_boat' | 'air_plane',
    direction: 'to_havana' | 'from_havana',
    cargoName: string,
    buyInCost: number,
    payoutClean: number,
    payoutDirty: number,
    vehicleId?: string
  ): boolean {
    const selectedCraft =
      mode === 'sea_boat'
        ? this.boats.find((b) => b.id === vehicleId) || this.boats[0]
        : this.planes.find((p) => p.id === vehicleId) || this.planes[0];
    const vehicleName = selectedCraft ? selectedCraft.name : mode === 'sea_boat' ? "Scarab '86" : 'Cessna 310';

    const ok = gameState.startHavanaSmuggle(
      mode,
      direction,
      cargoName,
      buyInCost,
      payoutClean,
      payoutDirty,
      vehicleName
    );
    if (!ok) return false;

    this.onTransitionEffect?.();
    gameState.currentInterior = null;
    gameState.setExitGrace(2500);
    this.activePlane = null;
    this.activeHeli = null;
    this.activeSub = null;
    this.activeBoat = null;
    gameState.inHeli = false;
    gameState.inSub = false;
    gameState.subDepth = 0;

    if (mode === 'sea_boat' && selectedCraft && 'kind' in selectedCraft && selectedCraft.kind !== 'prop' && selectedCraft.kind !== 'seaplane' && selectedCraft.kind !== 'jet' && selectedCraft.kind !== 'military_jet') {
      const boat = selectedCraft as BoatInstance;
      if (direction === 'to_havana') {
        boat.pos.set(143, -0.15, 86);
        boat.heading = Math.PI / 2;
      } else {
        boat.pos.set(222, -0.15, 105);
        boat.heading = -Math.PI / 2;
      }
      boat.speed = 20;
      boat.rig.root.position.copy(boat.pos);
      boat.rig.root.rotation.y = boat.heading;
      this.activeBoat = boat;
      this.inVehicle = true;
      gameState.inVehicle = true;
      gameState.inBoat = true;
      gameState.inPlane = false;
      gameState.aircraftAltitude = 0;
      gameState.currentVehicleName = boat.name;
      this.playerRig.group.visible = false;

      if (this.customsBoat) {
        this.customsBoat.active = true;
        this.customsBoat.pos.set(185, -0.15, direction === 'to_havana' ? 20 : 60);
        this.customsBoat.rig.root.position.copy(this.customsBoat.pos);
        this.customsBoat.rig.root.visible = true;
      }
    } else if (selectedCraft && 'amphibious' in selectedCraft) {
      const plane = selectedCraft as PlaneInstance;
      this.activePlane = plane;
      if (direction === 'to_havana') {
        plane.pos.set(-15, 0.05, 152);
        plane.heading = -Math.PI / 2;
      } else {
        plane.pos.set(-122, 10, 152);
        plane.heading = Math.PI / 2;
      }
      plane.speed = 26;
      plane.rig.root.position.copy(plane.pos);
      plane.rig.root.rotation.y = plane.heading;
      this.inVehicle = true;
      gameState.inVehicle = true;
      gameState.inBoat = false;
      gameState.inPlane = true;
      gameState.aircraftAltitude = Math.round(plane.pos.y * 3.28);
      gameState.currentVehicleName = plane.name;
      this.playerRig.group.visible = false;
    }

    if (this.mainlandGroup) this.mainlandGroup.visible = true;
    if (this.havanaGroup) this.havanaGroup.visible = true;

    const tc = gameState.smuggleRun.targetCoords;
    this.smuggleBeacon.position.set(tc.x, 0, tc.z);
    this.smuggleBeacon.visible = true;
    gameState.notify();
    return true;
  }

  private buildRainSystem() {
    const count = 420;
    const positions = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 100;
      positions[i * 3 + 1] = Math.random() * 35;
      positions[i * 3 + 2] = (Math.random() - 0.5) * 100;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    const mat = new THREE.PointsMaterial({
      color: 0x93c5fd,
      size: 0.35,
      transparent: true,
      opacity: 0.65,
    });
    this.rainPoints = new THREE.Points(geo, mat);
    this.rainPoints.visible = false;
    this.scene.add(this.rainPoints);
  }

  public applyWeather(weather: WeatherType) {
    this.appliedWeather = weather;
    if (!this.scene || !this.dirLight || !this.hemiLight) return;

    const inInterior = gameState.currentInterior !== null;

    if (weather === 'clear') {
      if (!this.underwaterModeActive) {
        this.scene.background = new THREE.Color(0x0ea5e9);
        (this.scene.fog as THREE.FogExp2).color.setHex(0x38bdf8);
        (this.scene.fog as THREE.FogExp2).density = inInterior ? 0 : 0.0028;
      }
      this.dirLight.color.setHex(0xfff5e0);
      this.dirLight.intensity = 1.25;
      this.hemiLight.color.setHex(0x7dd3fc);
      this.hemiLight.intensity = 0.72;
      if (this.rimLight) {
        this.rimLight.color.setHex(0x7dd3fc);
        this.rimLight.intensity = 0.42;
      }
      this.skyUniforms.uTopColor.value.setHex(0x0369a1);
      this.skyUniforms.uMidColor.value.setHex(0x0284c7);
      this.skyUniforms.uHorizonColor.value.setHex(0x7dd3fc);
      this.skyUniforms.uSunColor.value.setHex(0xfef08a);
      this.skyUniforms.uSunDir.value.set(0.35, 0.55, -0.75).normalize();
      this.skyUniforms.uStarsAlpha.value = 0.0;
      this.waterUniforms.uTintDeep.value.setHex(0x035388);
      this.waterUniforms.uTintShallow.value.setHex(0x06b6d4);
      this.waterUniforms.uSkyReflect.value.setHex(0x7dd3fc);
      if (this.rainPoints) this.rainPoints.visible = false;
    } else if (weather === 'night') {
      if (!this.underwaterModeActive) {
        this.scene.background = new THREE.Color(0x060714);
        (this.scene.fog as THREE.FogExp2).color.setHex(0x090b1d);
        (this.scene.fog as THREE.FogExp2).density = inInterior ? 0 : 0.0052;
      }
      this.dirLight.color.setHex(0x818cf8);
      this.dirLight.intensity = 0.65;
      this.hemiLight.color.setHex(0xd946ef);
      this.hemiLight.intensity = 0.45;
      if (this.rimLight) {
        this.rimLight.color.setHex(0xe879f9);
        this.rimLight.intensity = 0.68;
      }
      this.skyUniforms.uTopColor.value.setHex(0x030510);
      this.skyUniforms.uMidColor.value.setHex(0x0f102a);
      this.skyUniforms.uHorizonColor.value.setHex(0x3b0764);
      this.skyUniforms.uSunColor.value.setHex(0xc7d2fe);
      this.skyUniforms.uSunDir.value.set(-0.3, 0.42, -0.85).normalize();
      this.skyUniforms.uStarsAlpha.value = 0.85;
      this.waterUniforms.uTintDeep.value.setHex(0x041326);
      this.waterUniforms.uTintShallow.value.setHex(0x0e3b5c);
      this.waterUniforms.uSkyReflect.value.setHex(0x4c1d95);
      if (this.rainPoints) this.rainPoints.visible = false;
    } else if (weather === 'storm') {
      if (!this.underwaterModeActive) {
        this.scene.background = new THREE.Color(0x0c1324);
        (this.scene.fog as THREE.FogExp2).color.setHex(0x0f172a);
        (this.scene.fog as THREE.FogExp2).density = inInterior ? 0 : 0.0072;
      }
      this.dirLight.color.setHex(0x94a3b8);
      this.dirLight.intensity = 0.6;
      this.hemiLight.color.setHex(0x38bdf8);
      this.hemiLight.intensity = 0.48;
      if (this.rimLight) {
        this.rimLight.color.setHex(0x38bdf8);
        this.rimLight.intensity = 0.58;
      }
      this.skyUniforms.uTopColor.value.setHex(0x0b1120);
      this.skyUniforms.uMidColor.value.setHex(0x1e293b);
      this.skyUniforms.uHorizonColor.value.setHex(0x334155);
      this.skyUniforms.uSunColor.value.setHex(0x64748b);
      this.skyUniforms.uStarsAlpha.value = 0.0;
      this.waterUniforms.uTintDeep.value.setHex(0x081c2c);
      this.waterUniforms.uTintShallow.value.setHex(0x164e63);
      this.waterUniforms.uSkyReflect.value.setHex(0x475569);
      if (this.rainPoints) this.rainPoints.visible = !this.underwaterModeActive && !inInterior;
    } else {
      // Gritty Liberty City dusk steel-slate + warm 1986 Vice Sunset neon
      if (!this.underwaterModeActive) {
        this.scene.background = new THREE.Color(0x111520);
        (this.scene.fog as THREE.FogExp2).color.setHex(0x181c2a);
        (this.scene.fog as THREE.FogExp2).density = inInterior ? 0 : 0.0038;
      }
      this.dirLight.color.setHex(0xffb888);
      this.dirLight.intensity = 1.15;
      this.hemiLight.color.setHex(0xf472b6);
      this.hemiLight.intensity = 0.65;
      if (this.rimLight) {
        this.rimLight.color.setHex(0x38bdf8);
        this.rimLight.intensity = 0.54;
      }
      this.skyUniforms.uTopColor.value.setHex(0x0b1120);
      this.skyUniforms.uMidColor.value.setHex(0x2d1e42);
      this.skyUniforms.uHorizonColor.value.setHex(0xea580c);
      this.skyUniforms.uSunColor.value.setHex(0xfb7185);
      this.skyUniforms.uSunDir.value.set(0.45, 0.22, -0.86).normalize();
      this.skyUniforms.uStarsAlpha.value = 0.35;
      this.waterUniforms.uTintDeep.value.setHex(0x082f4e);
      this.waterUniforms.uTintShallow.value.setHex(0x0e7490);
      this.waterUniforms.uSkyReflect.value.setHex(0xe879f9);
      if (this.rainPoints) this.rainPoints.visible = false;
    }
  }

  private getCurrentPlayerActorPos(): THREE.Vector3 {
    if (this.activeTank) return this.activeTank.pos;
    if (this.activeHeli) return this.activeHeli.pos;
    if (this.activeSub) return this.activeSub.pos;
    if (this.activePlane) return this.activePlane.pos;
    if (this.activeBoat) return this.activeBoat.pos;
    return this.inVehicle ? this.carPos : this.playerPos;
  }

  private getCurrentPlayerHeading(): number {
    if (this.activeTank) return this.activeTank.heading;
    if (this.activeHeli) return this.activeHeli.heading;
    if (this.activeSub) return this.activeSub.heading;
    if (this.activePlane) return this.activePlane.heading;
    if (this.activeBoat) return this.activeBoat.heading;
    return this.inVehicle ? this.carHeading : this.playerHeading;
  }

  public setModalOpen(open: boolean) {
    this.modalOpen = open;
    if (open) {
      this.keys = {};
      this.touchShooting = false;
      this.touchGas = false;
      this.touchBrake = false;
    }
  }

  // --- RADAR SNAPSHOT API FOR LIVE MINIMAP ---
  public getRadarSnapshot(): { playerX: number; playerZ: number; playerHeading: number; blips: RadarBlip[] } {
    const actor = this.getCurrentPlayerActorPos();
    const heading = this.getCurrentPlayerHeading();
    const blips: RadarBlip[] = [];

    this.doorways.forEach((d) => {
      blips.push({ x: d.position.x, z: d.position.z, kind: 'landmark', label: d.name });
    });

    blips.push({ x: 286, z: -118, kind: 'landmark', label: 'Castillo del Morro' });
    blips.push({ x: 416, z: -34, kind: 'landmark', label: 'El Capitolio Havana' });

    this.boats.forEach((b) => {
      blips.push({ x: b.pos.x, z: b.pos.z, kind: 'boat', label: b.name });
    });

    this.planes.forEach((p) => {
      blips.push({ x: p.pos.x, z: p.pos.z, kind: 'plane', label: p.name });
    });

    this.helis.forEach((h) => {
      blips.push({ x: h.pos.x, z: h.pos.z, kind: 'heli', label: h.name });
    });

    this.submarines.forEach((s) => {
      blips.push({ x: s.pos.x, z: s.pos.z, kind: 'sub', label: s.name });
    });

    this.tanks.forEach((tk) => {
      if (tk.cooldown <= 0) {
        blips.push({ x: tk.pos.x, z: tk.pos.z, kind: 'tank', label: tk.name });
      }
    });

    if (this.customsBoat?.active) {
      blips.push({ x: this.customsBoat.pos.x, z: this.customsBoat.pos.z, kind: 'customs' });
    }

    if (gameState.smuggleRun.active) {
      blips.push({
        x: gameState.smuggleRun.targetCoords.x,
        z: gameState.smuggleRun.targetCoords.z,
        kind: 'smuggle',
      });
    }

    if (gameState.activeMission && !gameState.activeMission.completed && gameState.activeMission.targetCoords) {
      blips.push({
        x: gameState.activeMission.targetCoords.x,
        z: gameState.activeMission.targetCoords.z,
        kind: 'mission',
      });
    }

    this.policeCruisers.forEach((c) => {
      blips.push({ x: c.pos.x, z: c.pos.z, kind: 'cop' });
      c.officers.forEach((o) => {
        if (o.deployed && o.health > 0) blips.push({ x: o.pos.x, z: o.pos.z, kind: 'cop' });
      });
    });

    blips.push({ x: -190, z: 105, kind: 'military', label: 'Fort Biscayne Base' });
    blips.push({ x: 18, z: -204, kind: 'stadium', label: 'Orange Bowl Stadium' });
    blips.push({ x: -165, z: -182, kind: 'racetrack', label: 'Biscayne Downs Track' });
    blips.push({ x: -98, z: 49.8, kind: 'police', label: 'Metro Police Precinct' });
    this.salvageCrates.forEach((sc) => {
      if (!sc.collected) {
        blips.push({ x: sc.pos.x, z: sc.pos.z, kind: 'salvage', label: sc.label });
      }
    });
    this.shipwreckNodes.forEach((wr) => {
      if (wr.cooldown <= 0) {
        blips.push({ x: wr.pos.x, z: wr.pos.z, kind: 'shipwreck', label: wr.name });
      }
    });

    this.gangGuards.forEach((g) => {
      if (!g.alive) return;
      const kind: RadarBlip['kind'] =
        g.faction === 'player'
          ? 'syndicate'
          : g.faction === 'diaz'
          ? 'cartel'
          : g.faction === 'neon'
          ? 'neon'
          : g.faction === 'military'
          ? 'military'
          : 'dockyard';
      blips.push({ x: g.pos.x, z: g.pos.z, kind });
    });

    this.bodyguardActors.forEach((bg) => {
      blips.push({ x: bg.pos.x, z: bg.pos.z, kind: 'bodyguard', label: bg.name });
    });

    if (this.companionActor) {
      blips.push({
        x: this.companionActor.pos.x,
        z: this.companionActor.pos.z,
        kind: 'companion',
        label: gameState.getActiveCompanion()?.name || 'Companion',
      });
    }

    this.vhsPickups.forEach((vp) => {
      if (!vp.collected) {
        blips.push({ x: vp.pos.x, z: vp.pos.z, kind: 'vhs_tape', label: vp.title });
      }
    });

    this.trafficCars.forEach((t) => {
      if (!t.destroyed) blips.push({ x: t.pos.x, z: t.pos.z, kind: 'traffic' });
    });

    return {
      playerX: actor.x,
      playerZ: actor.z,
      playerHeading: heading,
      blips,
    };
  }

  // --- MULTI-TOUCH & EXTERNAL CONTROL API ---
  public setAnalogInput(x: number, y: number) {
    this.analogX = THREE.MathUtils.clamp(x, -1, 1);
    this.analogY = THREE.MathUtils.clamp(y, -1, 1);
  }

  public setTouchControls(opts: {
    gas?: boolean;
    brake?: boolean;
    sprint?: boolean;
    shooting?: boolean;
    nitro?: boolean;
    climb?: number;
  }) {
    if (opts.gas !== undefined) this.touchGas = opts.gas;
    if (opts.brake !== undefined) this.touchBrake = opts.brake;
    if (opts.sprint !== undefined) this.touchSprint = opts.sprint;
    if (opts.shooting !== undefined) this.touchShooting = opts.shooting;
    if (opts.nitro !== undefined) this.touchNitro = opts.nitro;
    if (opts.climb !== undefined) this.touchClimbInput = opts.climb;
  }

  public orbitCamera(deltaX: number, deltaY: number) {
    const sens = gameState.cameraSensitivity;
    const ySign = gameState.invertY ? -1 : 1;
    const isUnboundedYaw = gameState.cameraMode === 'free' || (gameState.cameraMode === 'first_person' && !this.inVehicle);
    const maxYaw = isUnboundedYaw ? Math.PI : 1.7;
    this.camYawOffset = THREE.MathUtils.clamp(
      this.camYawOffset - deltaX * 0.0065 * sens,
      -maxYaw,
      maxYaw
    );
    if (isUnboundedYaw && Math.abs(this.camYawOffset) >= Math.PI - 0.01) {
      this.camYawOffset = -Math.sign(this.camYawOffset) * (Math.PI - 0.02);
    }
    this.camPitchOffset = THREE.MathUtils.clamp(
      this.camPitchOffset + deltaY * 0.03 * sens * ySign,
      -3.5,
      12
    );
  }

  public onCameraModeChanged() {
    if (gameState.cameraMode === 'first_person') {
      this.camYawOffset = this.inVehicle ? 0 : this.playerHeading;
      this.camPitchOffset = 0;
    } else if (gameState.cameraMode !== 'free') {
      this.camYawOffset = 0;
      this.camPitchOffset = 0;
    }
    this.playerRig.group.visible =
      !this.inVehicle && !this.activeTank && !this.activeBoat && !this.activePlane && !this.activeHeli && !this.activeSub && gameState.cameraMode !== 'first_person';
  }

  public setOrientation(isPortrait: boolean) {
    this.isPortrait = isPortrait;
    this.updateCameraFov(0.016);
  }

  private setupInputListeners() {
    window.addEventListener('keydown', this.onKeyDown);
    window.addEventListener('keyup', this.onKeyUp);
    window.addEventListener('blur', this.onWindowBlur);

    let dragPointerId: number | null = null;
    let pointerDownOnCanvas = false;
    let startX = 0;
    let startY = 0;
    let movedDist = 0;

    const updateAimFromPointer = (clientX: number, clientY: number) => {
      const rect = this.renderer.domElement.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;
      const nx = THREE.MathUtils.clamp((clientX - rect.left) / rect.width, 0.02, 0.98);
      const ny = THREE.MathUtils.clamp((clientY - rect.top) / rect.height, 0.02, 0.98);
      this.aimNdcX = nx * 2 - 1;
      this.aimNdcY = -(ny * 2 - 1);
      this.aimScreenXPct = nx * 100;
      this.aimScreenYPct = ny * 100;
      this.hasMouseAim = true;
    };

    this.renderer.domElement.addEventListener('pointerdown', (e) => {
      if (!gameState.gameplayActive || this.modalOpen) return;
      updateAimFromPointer(e.clientX, e.clientY);
      if (e.button === 2) {
        this.pointerAiming = true;
      }
      if (dragPointerId !== null) return;
      dragPointerId = e.pointerId;
      pointerDownOnCanvas = e.target === this.renderer.domElement;
      startX = e.clientX;
      startY = e.clientY;
      movedDist = 0;
    });

    this.renderer.domElement.addEventListener('pointermove', (e) => {
      if (!gameState.gameplayActive || this.modalOpen) return;
      if (e.pointerType === 'mouse' || e.pointerId === dragPointerId) {
        updateAimFromPointer(e.clientX, e.clientY);
      }
      if (e.pointerId !== dragPointerId) return;
      const dx = e.clientX - startX;
      const dy = e.clientY - startY;
      movedDist += Math.hypot(dx, dy);
      if (movedDist > 6) {
        this.orbitCamera(dx, dy);
      }
      startX = e.clientX;
      startY = e.clientY;
    });

    const endDrag = (e: PointerEvent) => {
      if (e.button === 2) {
        this.pointerAiming = false;
      }
      if (e.pointerId !== dragPointerId) return;
      // Never shoot on casual walking clicks/taps; require explicit pointer aiming (right click hold or aim mode)
      const canShoot =
        e.type === 'pointerup' &&
        pointerDownOnCanvas &&
        this.pointerAiming &&
        movedDist <= 6 &&
        e.button === 0 &&
        gameState.gameplayActive &&
        !this.modalOpen &&
        !gameState.currentInterior &&
        !gameState.isExitGraceActive();
      if (canShoot) {
        if (this.inVehicle && gameState.vehicleArmed) {
          this.fireVehicleOrdnance();
        } else if (!this.inVehicle) {
          this.shoot();
        }
      }
      dragPointerId = null;
      pointerDownOnCanvas = false;
    };

    this.renderer.domElement.addEventListener('pointerup', endDrag);
    this.renderer.domElement.addEventListener('pointercancel', endDrag);
    this.renderer.domElement.addEventListener('contextmenu', (e) => e.preventDefault());

    this.renderer.domElement.addEventListener(
      'wheel',
      (e) => {
        if (!gameState.gameplayActive || this.modalOpen) return;
        if (gameState.cameraMode === 'free') {
          this.freeCamDist = THREE.MathUtils.clamp(this.freeCamDist + e.deltaY * 0.012, 8, 32);
        }
      },
      { passive: true }
    );
  }

  private onKeyDown = (e: KeyboardEvent) => {
    if (!gameState.gameplayActive || this.modalOpen) return;
    const k = e.key.toLowerCase();
    this.keys[k] = true;

    if (k === 'e' || e.key === 'Enter') {
      this.triggerContextAction();
    }
    if (k === 'f') {
      if (this.inVehicle && gameState.vehicleArmed) {
        this.fireVehicleOrdnance();
      } else {
        this.toggleScubaDive();
      }
    }
    if (k === 'v') {
      gameState.cycleCameraMode();
      this.onCameraModeChanged();
    }
    if (e.key === ' ' && !gameState.currentInterior && !gameState.isExitGraceActive()) {
      if (this.inVehicle && gameState.vehicleArmed) {
        this.fireVehicleOrdnance();
      } else if (!this.inVehicle) {
        this.shoot();
      }
    }
    if (['0', '1', '2', '3', '4', '5', '6', '7', '8'].includes(e.key)) {
      const weaponKeys = ['fists', 'pistol', 'uzi', 'shotgun', 'm16', 'switchblade', 'combat_knife', 'machete', 'speargun'];
      const chosen = weaponKeys[parseInt(e.key, 10)];
      if (chosen && gameState.player.weapons[chosen] && (gameState.player.weapons[chosen].isMelee || gameState.player.weapons[chosen].ammo > 0)) {
        gameState.player.activeWeapon = chosen;
        this.syncPlayerWeaponMesh();
        gameState.notify();
      }
    }
    if (k === 'r') {
      const nextStation = (soundEngine.getRadioStation() + 1) % RADIO_STATIONS.length;
      soundEngine.setRadioStation(nextStation);
    }
  };

  private onKeyUp = (e: KeyboardEvent) => {
    this.keys[e.key.toLowerCase()] = false;
  };

  private onWindowBlur = () => {
    this.keys = {};
    this.analogX = 0;
    this.analogY = 0;
    this.touchGas = false;
    this.touchBrake = false;
    this.touchSprint = false;
    this.touchShooting = false;
    this.touchNitro = false;
    this.pointerAiming = false;
  };

  // --- CONTEXTUAL ACTION: ENTER/EXIT BUILDINGS, BUSINESS STATIONS, SCUBA, RAIDS, BOATS, PLANES & CARS ---
  public triggerContextAction() {
    if (!gameState.gameplayActive || this.modalOpen) return;

    if (gameState.currentInterior) {
      if (this.activeStationAction) {
        const act = this.activeStationAction.action;
        const room = this.interiors[gameState.currentInterior];
        if (act === 'exit') {
          this.exitInterior();
        } else if (act === 'floor_up') {
          if (room?.floor2SpawnPoint) {
            gameState.interiorFloor = 2;
            this.syncInteriorFloorVisibility();
            this.playerPos.copy(room.floor2SpawnPoint);
            this.playerRig.group.position.copy(this.playerPos);
            this.snapBodyguardsToPlayer();
            soundEngine.playCasinoCard();
            gameState.statusBanner = `${room.name} — 2nd Floor`;
            gameState.notify();
          }
        } else if (act === 'floor_down') {
          if (room) {
            gameState.interiorFloor = 1;
            this.syncInteriorFloorVisibility();
            this.playerPos.set(room.origin.x + 8.6, 0.05, room.origin.z + 5.0);
            this.playerRig.group.position.copy(this.playerPos);
            this.snapBodyguardsToPlayer();
            soundEngine.playCasinoCard();
            gameState.statusBanner = `${room.name} — Ground Floor`;
            gameState.notify();
          }
        } else if (act === 'heal') {
          gameState.player.health = gameState.player.maxHealth;
          gameState.player.armor = gameState.player.maxArmor;
          gameState.statusBanner = 'Restored Full Health & Kevlar Armor';
          soundEngine.playCasinoWin();
          gameState.notify();
        } else if (act === 'tip_performer') {
          const ok = gameState.tipNightlifePerformer();
          if (ok) {
            this.spawnExplosionParticles(this.playerPos.clone().add(new THREE.Vector3(0, 1.4, -1.2)), 0x22c55e, 24);
            soundEngine.playCasinoWin();
          }
        } else if (act === 'vip_lounge') {
          const ok = gameState.bookVipLounge();
          if (ok) {
            this.spawnExplosionParticles(this.playerPos.clone().add(new THREE.Vector3(0, 1.6, -1)), 0xfacc15, 24);
            soundEngine.playCasinoWin();
          }
        } else if (act === 'bank_heist') {
          const res = gameState.triggerBankHeist();
          if (res.success) {
            this.cameraShake = 0.65;
            this.spawnExplosionParticles(this.playerPos.clone().add(new THREE.Vector3(0, 1.5, -2)), 0xfbbf24, 30);
          } else {
            gameState.statusBanner = res.message;
            gameState.notify();
          }
        } else if (act === 'military_raid') {
          const res = gameState.triggerMilitaryRaid('Command Bunker Armory');
          if (res.success) {
            this.cameraShake = 0.6;
            this.spawnExplosionParticles(this.playerPos.clone().add(new THREE.Vector3(0, 1.5, -2)), 0xf59e0b, 30);
          } else {
            gameState.statusBanner = res.message;
            gameState.notify();
          }
        } else if (act === 'fast_travel_miami') {
          this.exitInterior();
          this.triggerZoneTransit('mainland');
        } else if (act === 'fast_travel_havana') {
          this.exitInterior();
          this.triggerZoneTransit('cuba');
        } else {
          soundEngine.playKeypadBeep(6);
          this.onInteriorStation?.(act);
        }
      }
      return;
    }

    if (this.activeTank) {
      this.disembarkTank();
      return;
    }

    if (this.activeHeli) {
      if (this.activeHeli.pos.y < 2.2 && Math.abs(this.activeHeli.speed) < 15) {
        this.disembarkHeli();
      } else {
        gameState.statusBanner = 'Descend below 7 FT & slow down to exit helicopter';
        gameState.notify();
      }
      return;
    }

    if (this.activeSub) {
      if (this.activeSub.pos.y > -2.4) {
        this.disembarkSub();
      } else {
        gameState.statusBanner = 'Surface submarine [Q] near shore or pier to exit [E]';
        gameState.notify();
      }
      return;
    }

    if (this.activePlane) {
      if (this.activePlane.pos.y < 1.8 && Math.abs(this.activePlane.speed) < 12) {
        this.disembarkPlane();
      } else {
        gameState.statusBanner = 'Land on runway/water & slow below 12 MPH to exit aircraft';
        gameState.notify();
      }
      return;
    }

    if (this.activeBoat) {
      this.disembarkBoat();
      return;
    }

    if (this.inVehicle) {
      this.toggleVehicle();
      return;
    }

    if (this.nearbyShipwreck) {
      this.nearbyShipwreck.cooldown = 70;
      gameState.catchReefFish(this.nearbyShipwreck.name, true);
      this.spawnExplosionParticles(this.nearbyShipwreck.pos.clone().add(new THREE.Vector3(0, 1.5, 0)), 0xfacc15, 28);
      this.nearbyShipwreck = null;
      return;
    }

    if (this.nearbySalvage) {
      this.nearbySalvage.collected = true;
      this.nearbySalvage.respawnTimer = 60;
      this.nearbySalvage.mesh.visible = false;
      gameState.collectUnderwaterSalvage(this.nearbySalvage.label);
      this.spawnExplosionParticles(this.nearbySalvage.pos.clone(), 0x00f0ff, 22);
      this.nearbySalvage = null;
      return;
    }

    if (this.nearbyMilitaryCrate) {
      if (this.nearbyMilitaryCrate.cooldown > 0) {
        gameState.statusBanner = `Crate empty — resupplying in ${Math.ceil(this.nearbyMilitaryCrate.cooldown)}s`;
        gameState.notify();
        return;
      }
      const res = gameState.triggerMilitaryRaid(this.nearbyMilitaryCrate.label);
      if (res.success) {
        this.nearbyMilitaryCrate.cooldown = 75;
        this.spawnExplosionParticles(this.nearbyMilitaryCrate.pos.clone().add(new THREE.Vector3(0, 1, 0)), 0xf59e0b, 28);
        this.cameraShake = 0.45;
      } else {
        gameState.statusBanner = res.message;
        gameState.notify();
      }
      return;
    }

    if (this.nearAirCharter) {
      soundEngine.playKeypadBeep(6);
      this.onInteriorStation?.('smuggle_air');
      return;
    }

    if (this.nearbyTank) {
      this.boardTank(this.nearbyTank);
      return;
    }

    if (this.nearbyHeli) {
      this.boardHeli(this.nearbyHeli);
      return;
    }

    if (this.nearbySub) {
      this.boardSub(this.nearbySub);
      return;
    }

    if (this.nearbyPlane) {
      this.boardPlane(this.nearbyPlane);
      return;
    }

    if (this.nearbyBoat) {
      this.boardBoat(this.nearbyBoat);
      return;
    }

    if (this.activeDoorway) {
      this.enterInterior(this.activeDoorway.id);
      return;
    }

    if (this.nearbyTalkNpc) {
      this.openNpcDialogue(this.nearbyTalkNpc);
      return;
    }

    if (gameState.scuba.inWater) {
      this.toggleScubaDive();
      return;
    }

    this.toggleVehicle();
  }

  public toggleScubaDive() {
    if (!gameState.gameplayActive || this.modalOpen || gameState.currentInterior || this.activePlane || this.activeHeli || this.activeSub) return;

    // Allow diving directly overboard from a stopped boat!
    if (this.activeBoat) {
      if (Math.abs(this.activeBoat.speed) > 15) {
        gameState.statusBanner = 'Slow boat below 15 MPH to dive overboard [F]';
        gameState.notify();
        return;
      }
      const dropPos = this.activeBoat.pos.clone();
      this.activeBoat = null;
      this.inVehicle = false;
      gameState.inVehicle = false;
      gameState.inBoat = false;
      gameState.currentVehicleName = gameState.getActiveVehicleSpec().name;
      this.playerRig.group.visible = true;
      this.playerPos.set(dropPos.x + 2.4, -1.6, dropPos.z);
      this.playerRig.group.position.copy(this.playerPos);
      gameState.scuba.inWater = true;
      gameState.scuba.isDiving = true;
      soundEngine.updateCarEngine(0, false);
      soundEngine.playScubaSplash();
      gameState.statusBanner = 'Diving Biscayne Bay — [Q]/[Z] Depth · [E] Salvage · [F] Surface';
      gameState.notify();
      return;
    }

    if (this.inVehicle) return;

    if (!gameState.scuba.inWater) {
      const nearShore =
        (this.playerPos.x >= 110 && this.playerPos.x <= 282) ||
        (this.playerPos.z <= -98 && this.playerPos.z >= -138);
      if (nearShore) {
        this.playerPos.x = this.playerPos.x < 126 && this.playerPos.z > -98 ? 128 : this.playerPos.x;
        this.playerPos.y = -1.6;
        gameState.scuba.inWater = true;
        gameState.scuba.isDiving = true;
        soundEngine.playScubaSplash();
        gameState.statusBanner = 'Entered Biscayne Reef Scuba Mode — [Q]/[Z] Depth · [E] Collect Salvage';
        gameState.notify();
      } else {
        gameState.statusBanner = 'Wade into Biscayne Bay, reefs, or stop a boat to Scuba Dive [F]';
        gameState.notify();
      }
      return;
    }

    gameState.scuba.isDiving = !gameState.scuba.isDiving;
    if (gameState.scuba.isDiving) {
      this.playerPos.y = Math.min(this.playerPos.y, -1.6);
      soundEngine.playScubaSplash();
      gameState.statusBanner = 'Scuba Mode Active — [Q]/[Z] Adjust Depth · [E] Open Salvage Crates';
    } else {
      this.playerPos.y = -0.3;
      soundEngine.playScubaSplash();
      gameState.statusBanner = 'Surfaced to open water';
    }
    gameState.notify();
  }

  private openNpcDialogue(civ: CivilianPed) {
    civ.talkCooldown = 8;
    const seasonLabel = gameState.getSeasonLabel();
    const inHavana = civ.pos.x > 250;
    const district = inHavana
      ? 'Greater Havana Malecón'
      : civ.pos.x < -140
      ? 'West Biscayne Corridor'
      : civ.pos.x > 35
      ? 'Ocean Drive Beachfront'
      : 'Downtown / Calle Ocho';
    const outfitTag =
      gameState.player.outfit === 'tuxedo' || gameState.player.outfit === 'velvet_jacket'
        ? 'High-Roller Attire'
        : gameState.player.outfit === 'wetsuit'
        ? 'Reef Scuba Rig'
        : gameState.player.outfit === 'military_bdu'
        ? 'Tactical Military BDU'
        : '1986 Street Classic';

    const rumors: Record<NpcConversationPrompt['favorKind'], string> = {
      intel: `Word around ${inHavana ? 'El Nacional' : 'SunBank'} is ${seasonLabel} traders are moving big blocks on ${gameState.stocks[0]?.symbol || 'SFB'} today.`,
      bribe_tip: `Metro cruisers are sweeping ${inHavana ? 'the harbor seawall' : 'Biscayne Blvd'} — my cousin at dispatch can steer them clear for an hour.`,
      street_respect: `Folks from Calle Ocho to ${inHavana ? 'Malecón' : 'Ocean Drive'} are talking about your syndicate running ${gameState.getOfficeTitle()} level moves.`,
      smuggle_lead: `A rum & cigar crate drifted under Pier ${inHavana ? 'Havana' : '4'} during the tide shift — claim it before Diaz men do.`,
      salvage_tip: `Two sunken galleon cases are gleaming along the ${inHavana ? 'Havana Trench' : 'Biscayne Reef'} floor (-6m). Dive down with [F] to haul them up.`,
    };
    const favorLabels: Record<NpcConversationPrompt['favorKind'], string> = {
      intel: 'Ask for Stock Market Tip (+12% Surge)',
      bribe_tip: 'Have Contact Divert Police (-1 Star)',
      street_respect: 'Build Neighborhood Backing (+20 Respect)',
      smuggle_lead: 'Claim Hidden Dock Stash (+$1,200 Dirty)',
      salvage_tip: 'Claim Reef Salvage Coordinates (+$950 & +18 Respect)',
    };
    const gestureByFavor: Record<NpcConversationPrompt['favorKind'], MocapPoseCue> = {
      intel: 'lean',
      bribe_tip: 'salute',
      street_respect: 'toast',
      smuggle_lead: 'point',
      salvage_tip: 'point',
    };
    const cue = gestureByFavor[civ.favorKind];
    civ.gestureCue = cue;
    civ.gestureTimer = 4.5;

    const prompt: NpcConversationPrompt = {
      npcName: civ.npcName,
      npcRole: civ.npcRole,
      district,
      contextTag: `${outfitTag} · ${seasonLabel}`,
      gestureCue: cue,
      greeting: inHavana
        ? `"¡Oye, Tony! Welcome to Havana. Keep your head sharp out on the Malecón this ${seasonLabel.toLowerCase()}."`
        : gameState.player.wantedLevel >= 3
        ? `"Watch your six, Tony — Metro choppers are up in ${district}! Keep your voice low."`
        : `"Hey boss — hot ${seasonLabel.toLowerCase()} afternoon in ${district}. Need a local ear on the street?"`,
      rumor: rumors[civ.favorKind],
      favorLabel: favorLabels[civ.favorKind],
      favorKind: civ.favorKind,
      choices: [
        {
          label: favorLabels[civ.favorKind],
          outcome: rumors[civ.favorKind],
          favorKind: civ.favorKind,
        },
        {
          label: 'Ask for Market & Turf Word (+20 Respect)',
          outcome: 'Neighborhood merchants respect the Vice Syndicate keeping rival crews in check.',
          favorKind: 'street_respect',
        },
        {
          label: 'Check Reef & Smuggle Tides (+$950 Lead)',
          outcome: 'Marked shallow coral drop-zones on your Biscayne diving log.',
          favorKind: 'salvage_tip',
        },
      ],
    };
    gameState.activeNpcPrompt = prompt;
    soundEngine.playKeypadBeep(6);
    this.onNpcTalk?.(prompt);
  }

  private syncActiveVehicleHudState() {
    let hp = this.playerCarHp;
    let maxHp = this.playerCarMaxHp;
    let armed = this.carBodyVariant === 'military_4x4';

    if (this.activeTank) {
      hp = this.activeTank.hp;
      maxHp = this.activeTank.maxHp;
      armed = true;
    } else if (this.activeHeli) {
      hp = this.activeHeli.hp;
      maxHp = this.activeHeli.maxHp;
      armed = this.activeHeli.variant === 'military';
    } else if (this.activeSub) {
      hp = this.activeSub.hp;
      maxHp = this.activeSub.maxHp;
      armed = true;
    } else if (this.activePlane) {
      hp = this.activePlane.hp;
      maxHp = this.activePlane.maxHp;
      armed = this.activePlane.kind === 'military_jet';
    } else if (this.activeBoat) {
      hp = this.activeBoat.hp;
      maxHp = this.activeBoat.maxHp;
      armed = this.activeBoat.kind === 'gunboat';
    }

    const ratio = maxHp > 0 ? hp / maxHp : 1;
    gameState.vehicleHealth = Math.max(0, Math.round(hp));
    gameState.vehicleMaxHealth = Math.max(1, Math.round(maxHp));
    gameState.vehicleArmed = armed;
    gameState.vehicleFireLevel = ratio <= 0.15 ? 3 : ratio <= 0.35 ? 2 : ratio <= 0.65 ? 1 : 0;
    if (ratio >= 0.85) gameState.vehicleDamageZone = null;
  }

  private boardTank(tank: TankInstance) {
    this.activeTank = tank;
    this.inVehicle = true;
    gameState.inVehicle = true;
    gameState.inBoat = false;
    gameState.inPlane = false;
    gameState.inHeli = false;
    gameState.inSub = false;
    gameState.inTank = true;
    gameState.aircraftAltitude = 0;
    gameState.subDepth = 0;
    gameState.currentVehicleName = tank.name;
    this.playerRig.group.visible = false;
    this.syncActiveVehicleHudState();
    soundEngine.playCarHorn();
    soundEngine.updateCarEngine(14, true, 'car');
    if (!gameState.militaryBase.clearanceActive && !gameState.isPrecinctImmune() && gameState.player.wantedLevel < 4) {
      gameState.addWantedStars(2);
    }
    gameState.statusBanner = `${tank.name} — [SPACE / F / FIRE] Fire 120mm Cannon · [WASD] Drive`;
    gameState.notify();
  }

  private disembarkTank() {
    if (!this.activeTank) return;
    const tk = this.activeTank;
    tk.speed = 0;
    this.activeTank = null;
    this.inVehicle = false;
    gameState.inVehicle = false;
    gameState.inTank = false;
    gameState.vehicleArmed = false;
    gameState.vehicleFireLevel = 0;
    gameState.vehicleDamageZone = null;
    gameState.currentVehicleName = gameState.getActiveVehicleSpec().name;
    this.playerRig.group.visible = gameState.cameraMode !== 'first_person';
    this.playerPos.set(tk.pos.x + Math.cos(tk.heading) * 3.4, 0.05, tk.pos.z - Math.sin(tk.heading) * 3.4);
    this.resolveBuildingCollisions(this.playerPos, 0.6);
    this.playerRig.group.position.copy(this.playerPos);
    soundEngine.updateCarEngine(0, false);
    gameState.notify();
  }

  private boardHeli(heli: HeliInstance) {
    this.activeHeli = heli;
    this.inVehicle = true;
    gameState.inVehicle = true;
    gameState.inBoat = false;
    gameState.inPlane = true;
    gameState.inHeli = true;
    gameState.inSub = false;
    gameState.inTank = false;
    gameState.subDepth = 0;
    gameState.aircraftAltitude = Math.round(heli.pos.y * 3.28);
    gameState.currentVehicleName = heli.name;
    this.playerRig.group.visible = false;
    this.syncActiveVehicleHudState();
    soundEngine.playCasinoCard();
    soundEngine.updateCarEngine(24, true, 'heli');
    gameState.statusBanner =
      heli.variant === 'military'
        ? `${heli.name} — [Q] Climb · [Z] Descend · [SPACE / F] Hydra Rockets`
        : `${heli.name} — [Q] Climb · [Z] Descend · [WASD] Fly`;
    gameState.notify();
  }

  private disembarkHeli() {
    if (!this.activeHeli) return;
    const h = this.activeHeli;
    h.speed = 0;
    h.verticalSpeed = 0;
    h.pitch = 0;
    h.roll = 0;
    this.activeHeli = null;
    this.inVehicle = false;
    gameState.inVehicle = false;
    gameState.inBoat = false;
    gameState.inPlane = false;
    gameState.inHeli = false;
    gameState.vehicleArmed = false;
    gameState.aircraftAltitude = 0;
    gameState.currentVehicleName = gameState.getActiveVehicleSpec().name;
    this.playerRig.group.visible = gameState.cameraMode !== 'first_person';
    if (this.isWaterCoordinate(h.pos.x, h.pos.z)) {
      if (h.pos.x > 210) this.playerPos.set(285, 0.05, 12);
      else this.playerPos.set(112, 0.05, 84);
    } else {
      this.playerPos.set(h.pos.x + 2.6, 0.05, h.pos.z - 2.6);
      this.resolveBuildingCollisions(this.playerPos, 0.55);
    }
    this.playerRig.group.position.copy(this.playerPos);
    soundEngine.updateCarEngine(0, false);
    gameState.notify();
  }

  private boardSub(sub: SubmarineInstance) {
    this.activeSub = sub;
    this.inVehicle = true;
    gameState.inVehicle = true;
    gameState.inBoat = true;
    gameState.inPlane = false;
    gameState.inHeli = false;
    gameState.inSub = true;
    gameState.inTank = false;
    gameState.subDepth = Number(Math.abs(Math.min(0, sub.pos.y)).toFixed(1));
    gameState.aircraftAltitude = 0;
    gameState.currentVehicleName = sub.name;
    this.playerRig.group.visible = false;
    this.syncActiveVehicleHudState();
    soundEngine.playSonarPing();
    soundEngine.updateCarEngine(14, true, 'sub');
    gameState.statusBanner = `${sub.name} — [Z] Dive (-16m) · [Q] Surface · [SPACE/F] Torpedo`;
    gameState.notify();
  }

  private disembarkSub() {
    if (!this.activeSub) return;
    const s = this.activeSub;
    s.speed = 0;
    s.verticalSpeed = 0;
    s.pos.y = -0.35;
    s.rig.root.position.y = -0.35;
    s.rig.floodBeam.visible = false;
    this.activeSub = null;
    this.inVehicle = false;
    gameState.inVehicle = false;
    gameState.inBoat = false;
    gameState.inSub = false;
    gameState.vehicleArmed = false;
    gameState.subDepth = 0;
    if (this.underwaterModeActive) {
      this.underwaterModeActive = false;
      soundEngine.setUnderwaterMode(false);
      this.applyWeather(gameState.weather);
    }
    gameState.currentVehicleName = gameState.getActiveVehicleSpec().name;
    this.playerRig.group.visible = gameState.cameraMode !== 'first_person';
    if (s.pos.x > 210) this.playerPos.set(274, 0.45, 62);
    else if (s.pos.z < -90) this.playerPos.set(22, 0.05, -150);
    else this.playerPos.set(118, 0.45, 85);
    this.playerRig.group.position.copy(this.playerPos);
    soundEngine.updateCarEngine(0, false);
    gameState.notify();
  }

  private boardPlane(plane: PlaneInstance) {
    this.activePlane = plane;
    this.inVehicle = true;
    gameState.inVehicle = true;
    gameState.inBoat = false;
    gameState.inPlane = true;
    gameState.inHeli = false;
    gameState.inSub = false;
    gameState.inTank = false;
    gameState.aircraftAltitude = Math.round(plane.pos.y * 3.28);
    gameState.currentVehicleName = plane.name;
    this.playerRig.group.visible = false;
    this.syncActiveVehicleHudState();
    soundEngine.playCasinoCard();
    soundEngine.updateCarEngine(18, true, 'plane');
    gameState.notify();
  }

  private disembarkPlane() {
    if (!this.activePlane) return;
    const plane = this.activePlane;
    plane.speed = 0;
    plane.pitch = 0;
    plane.roll = 0;
    this.activePlane = null;
    this.inVehicle = false;
    gameState.inVehicle = false;
    gameState.inBoat = false;
    gameState.inPlane = false;
    gameState.vehicleArmed = false;
    gameState.aircraftAltitude = 0;
    gameState.currentVehicleName = gameState.getActiveVehicleSpec().name;
    this.playerRig.group.visible = gameState.cameraMode !== 'first_person';

    if (this.isWaterCoordinate(plane.pos.x, plane.pos.z)) {
      if (plane.pos.x > 210) {
        this.playerPos.set(274, 0.45, 68);
      } else if (plane.pos.z < -90) {
        this.playerPos.set(22, 0.05, -150);
      } else {
        this.playerPos.set(118, 0.45, 85);
      }
    } else {
      this.playerPos.set(plane.pos.x + 2.4, 0.05, plane.pos.z - 2.4);
      this.resolveBuildingCollisions(this.playerPos, 0.55);
    }
    this.playerRig.group.position.copy(this.playerPos);
    soundEngine.updateCarEngine(0, false);
    gameState.notify();
  }

  private boardBoat(boat: BoatInstance) {
    this.activeBoat = boat;
    this.inVehicle = true;
    gameState.inVehicle = true;
    gameState.inBoat = true;
    gameState.inHeli = false;
    gameState.inSub = false;
    gameState.inTank = false;
    gameState.currentVehicleName = boat.name;
    this.playerRig.group.visible = false;
    this.syncActiveVehicleHudState();
    soundEngine.playCasinoCard();
    soundEngine.updateCarEngine(12, true, 'boat');
    gameState.notify();
  }

  private disembarkBoat() {
    if (!this.activeBoat) return;
    const b = this.activeBoat;
    this.activeBoat = null;
    this.inVehicle = false;
    gameState.inVehicle = false;
    gameState.inBoat = false;
    gameState.vehicleArmed = false;
    gameState.currentVehicleName = gameState.getActiveVehicleSpec().name;
    this.playerRig.group.visible = true;
    if (b.pos.x > 210) {
      this.playerPos.set(274, 0.45, 68);
    } else if (b.pos.z < -90) {
      this.playerPos.set(22, 0.05, -150);
    } else {
      this.playerPos.set(118, 0.45, 85);
    }
    this.playerRig.group.position.copy(this.playerPos);
    soundEngine.updateCarEngine(0, false);
    gameState.notify();
  }

  public syncInteriorFloorVisibility() {
    if (!gameState.currentInterior) return;
    const room = this.interiors[gameState.currentInterior];
    if (!room) return;
    const isF2 = gameState.interiorFloor === 2;
    room.floor1Group.visible = !isF2;
    room.floor2Group.visible = isF2;
  }

  private requestZoneTransitPrompt(targetZone: 'cuba' | 'mainland') {
    if (
      this.zonePromptCooldown > 0 ||
      gameState.zoneTransitPrompt ||
      gameState.zoneTransitActive ||
      this.transitCutsceneTimer > 0
    ) {
      return;
    }
    // Hold position gently just inside Straits crossing line until player chooses
    const clampX = targetZone === 'cuba' ? 204 : 193;
    if (this.activeHeli) {
      this.activeHeli.pos.x = clampX;
      this.activeHeli.speed *= 0.25;
    } else if (this.activeSub) {
      this.activeSub.pos.x = clampX;
      this.activeSub.speed *= 0.25;
    } else if (this.activePlane) {
      this.activePlane.pos.x = clampX;
      this.activePlane.speed = Math.min(this.activePlane.speed, 28);
    } else if (this.activeBoat) {
      this.activeBoat.pos.x = clampX;
      this.activeBoat.speed *= 0.25;
    } else {
      this.playerPos.x = clampX;
    }
    gameState.zoneTransitPrompt = targetZone;
    this.setModalOpen(true);
    soundEngine.playKeypadBeep(6);
    gameState.notify();
  }

  public dismissZoneTransitPrompt() {
    const current = gameState.worldZone;
    const safeX = current === 'mainland' ? 186 : 212;
    if (this.activeHeli) this.activeHeli.pos.x = safeX;
    else if (this.activeSub) this.activeSub.pos.x = safeX;
    else if (this.activePlane) this.activePlane.pos.x = safeX;
    else if (this.activeBoat) this.activeBoat.pos.x = safeX;
    else this.playerPos.x = safeX;

    this.zonePromptCooldown = 10;
    gameState.zoneTransitPrompt = null;
    this.setModalOpen(false);
    gameState.statusBanner = current === 'mainland' ? 'Remaining in Miami Territorial Waters' : 'Remaining in Havana Territorial Zone';
    gameState.notify();
  }

  public triggerZoneTransit(targetZone: 'cuba' | 'mainland') {
    gameState.zoneTransitPrompt = null;
    this.setModalOpen(false);
    if (this.transitCutsceneTimer > 0) return;
    this.transitCutsceneTimer = 3.6;
    gameState.zoneTransitActive = true;
    gameState.statusBanner =
      targetZone === 'cuba' ? 'Crossing Florida Straits to Havana, Cuba...' : 'Crossing Florida Straits to Miami Mainland...';
    soundEngine.playCasinoWin();
    gameState.notify();

    setTimeout(() => {
      gameState.setWorldZone(targetZone);
      if (this.mainlandGroup) {
        this.mainlandGroup.visible = targetZone === 'mainland';
      }
      if (this.havanaGroup) {
        this.havanaGroup.visible = targetZone === 'cuba';
      }

      if (targetZone === 'cuba') {
        if (this.activeHeli) {
          this.activeHeli.pos.set(360, 14, -18);
          this.activeHeli.heading = Math.PI / 2;
          this.activeHeli.speed = 0;
          this.activeHeli.verticalSpeed = 0;
          this.activeHeli.rig.root.position.copy(this.activeHeli.pos);
        } else if (this.activeSub) {
          this.activeSub.pos.set(258, -2.5, 42);
          this.activeSub.heading = Math.PI / 2;
          this.activeSub.speed = 10;
          this.activeSub.rig.root.position.copy(this.activeSub.pos);
        } else if (this.activePlane) {
          this.activePlane.pos.set(375, 1.8, 112);
          this.activePlane.heading = Math.PI / 2;
          this.activePlane.speed = 0;
          this.activePlane.verticalSpeed = 0;
          this.activePlane.rig.root.position.copy(this.activePlane.pos);
          this.activePlane.rig.root.rotation.y = this.activePlane.heading;
        } else if (this.activeBoat) {
          this.activeBoat.pos.set(264, -0.15, 68);
          this.activeBoat.heading = 0;
          this.activeBoat.speed = 0;
          this.activeBoat.rig.root.position.copy(this.activeBoat.pos);
        } else {
          this.playerPos.set(285, 0.05, 12);
          this.playerRig.group.position.copy(this.playerPos);
        }
      } else {
        if (this.activeHeli) {
          this.activeHeli.pos.set(-20, 14, -100);
          this.activeHeli.heading = -Math.PI / 2;
          this.activeHeli.speed = 0;
          this.activeHeli.verticalSpeed = 0;
          this.activeHeli.rig.root.position.copy(this.activeHeli.pos);
        } else if (this.activeSub) {
          this.activeSub.pos.set(145, -2.5, 18);
          this.activeSub.heading = -Math.PI / 2;
          this.activeSub.speed = 10;
          this.activeSub.rig.root.position.copy(this.activeSub.pos);
        } else if (this.activePlane) {
          this.activePlane.pos.set(-72, 1.8, 134);
          this.activePlane.heading = Math.PI / 2;
          this.activePlane.speed = 0;
          this.activePlane.verticalSpeed = 0;
          this.activePlane.rig.root.position.copy(this.activePlane.pos);
          this.activePlane.rig.root.rotation.y = this.activePlane.heading;
        } else if (this.activeBoat) {
          this.activeBoat.pos.set(138, -0.15, 84);
          this.activeBoat.heading = -Math.PI / 2;
          this.activeBoat.speed = 0;
          this.activeBoat.rig.root.position.copy(this.activeBoat.pos);
        } else {
          this.playerPos.set(65, 0.05, 62);
          this.playerRig.group.position.copy(this.playerPos);
        }
      }
      if (!this.isSoftwareGl) {
        this.renderer.compile(this.scene, this.camera);
      }
    }, 1800);

    setTimeout(() => {
      this.transitCutsceneTimer = 0;
      gameState.zoneTransitActive = false;
      gameState.statusBanner =
        targetZone === 'cuba' ? 'Arrived in Greater Havana · Malecón District' : 'Arrived in Miami · Vice City Waterfront';
      gameState.notify();
    }, 3600);
  }

  public enterInterior(id: InteriorId) {
    const interior = this.interiors[id];
    if (!interior) return;

    this.onTransitionEffect?.();
    this.exteriorReturnPos.copy(interior.exitStreetPos);
    gameState.currentInterior = id;
    gameState.interiorFloor = 1;
    this.syncInteriorFloorVisibility();
    gameState.bustedProgress = 0;
    gameState.statusBanner = `Entered ${interior.name}`;

    this.inVehicle = false;
    gameState.inVehicle = false;
    gameState.inBoat = false;
    this.playerRig.group.visible = gameState.cameraMode !== 'first_person';
    this.playerPos.copy(interior.spawnPoint);
    this.playerHeading = Math.PI;
    if (gameState.cameraMode === 'first_person') {
      this.camYawOffset = this.playerHeading;
      this.camPitchOffset = 0;
    }
    this.playerRig.group.position.copy(this.playerPos);
    this.playerRig.group.rotation.y = this.playerHeading;
    this.snapBodyguardsToPlayer();
    this.snapCompanionToPlayer();

    this.camera.position.set(interior.spawnPoint.x, 19, interior.spawnPoint.z + 15);
    this.camera.lookAt(interior.spawnPoint.x, 1.2, interior.spawnPoint.z - 2);
    this.updateCameraFov(1);
    this.applyWeather(this.appliedWeather);

    soundEngine.playKeypadBeep(9);
    soundEngine.updateCarEngine(0, false);
    gameState.notify();
  }

  public exitInterior() {
    const currentId = gameState.currentInterior;
    if (!currentId) return;
    if (gameState.jail.inCustody) {
      gameState.statusBanner = 'LOCKED IN CUSTODY: Pay Bail, Bribe Desk Sergeant, or Break Out at the Booking Desk!';
      soundEngine.playKeypadBeep(2);
      gameState.notify();
      return;
    }
    const interior = this.interiors[currentId];
    if (interior) {
      interior.floor1Group.visible = true;
      interior.floor2Group.visible = false;
    }

    this.onTransitionEffect?.();
    gameState.currentInterior = null;
    gameState.interiorFloor = 1;
    gameState.statusBanner = null;
    gameState.setExitGrace(2400);

    const exitPos = interior ? interior.exitStreetPos : this.exteriorReturnPos;
    this.playerPos.copy(exitPos);
    this.playerHeading = 0;
    this.playerRig.group.position.copy(this.playerPos);
    this.playerRig.group.rotation.y = 0;
    this.snapBodyguardsToPlayer();
    this.snapCompanionToPlayer();

    this.camera.position.set(exitPos.x - 10, 21, exitPos.z + 18);
    this.camera.lookAt(exitPos.x, 1.2, exitPos.z);
    this.updateCameraFov(1);
    this.applyWeather(this.appliedWeather);

    soundEngine.playCasinoCard();
    gameState.notify();
  }

  public toggleVehicle() {
    if (gameState.currentInterior) return;

    if (!this.inVehicle) {
      if (this.nearbyPoliceCruiser) {
        const cruiser = this.nearbyPoliceCruiser;
        this.carPos.copy(cruiser.pos);
        this.carHeading = cruiser.heading;
        this.carSpeed = cruiser.speed;
        this.setPlayerCarVariant('police');

        // Deploy police officers outside cruiser on hijack
        cruiser.officers.forEach((off, idx) => {
          if (!off.deployed && off.health > 0) {
            off.deployed = true;
            const side = idx === 0 ? -1 : 1;
            off.pos.set(
              cruiser.pos.x + Math.cos(cruiser.heading) * 2.4 * side,
              0.05,
              cruiser.pos.z - Math.sin(cruiser.heading) * 2.4 * side
            );
            off.rig.group.position.copy(off.pos);
            off.rig.group.visible = true;
          }
        });

        this.hijackedCruiserHome.copy(cruiser.pos);
        cruiser.pos.set(-999, 0.05, -999);
        cruiser.rig.root.position.copy(cruiser.pos);
        this.hijackedCruiser = cruiser;
        this.hijackedCruiserRespawnTimer = 42;

        this.playerCarMaxHp = cruiser.maxHp;
        this.playerCarHp = cruiser.hp;
        this.inVehicle = true;
        this.playerRig.group.visible = false;
        gameState.inVehicle = true;
        gameState.inBoat = false;
        gameState.inPlane = false;
        gameState.inHeli = false;
        gameState.inSub = false;
        gameState.inTank = false;
        gameState.aircraftAltitude = 0;
        gameState.currentVehicleName = 'Metro-Dade Patrol Cruiser';
        this.syncActiveVehicleHudState();
        if (!gameState.isPrecinctImmune() && !gameState.isExitGraceActive()) {
          gameState.addWantedStars(1);
          gameState.statusBanner = 'HIJACKED METRO-DADE POLICE CRUISER (+1 ★)';
        } else {
          gameState.statusBanner = 'COMMANDERED METRO-DADE CRUISER';
        }
        soundEngine.playCarHorn();
        soundEngine.updateCarEngine(Math.abs(this.carSpeed), true);
        gameState.notify();
        return;
      }

      if (this.nearbyMilitaryVeh) {
        const mv = this.nearbyMilitaryVeh;
        this.carPos.copy(mv.pos);
        this.carHeading = mv.heading;
        this.carSpeed = mv.speed;
        this.setPlayerCarVariant('military_4x4', 0x3f4d28);
        mv.cooldown = 38;
        mv.rig.root.visible = false;

        this.playerCarMaxHp = mv.maxHp;
        this.playerCarHp = mv.hp;
        this.inVehicle = true;
        this.playerRig.group.visible = false;
        gameState.inVehicle = true;
        gameState.inBoat = false;
        gameState.inPlane = false;
        gameState.inHeli = false;
        gameState.inSub = false;
        gameState.inTank = false;
        gameState.aircraftAltitude = 0;
        gameState.currentVehicleName = mv.name;
        this.syncActiveVehicleHudState();
        if (!gameState.militaryBase.clearanceActive && !gameState.isPrecinctImmune() && gameState.player.wantedLevel < 3) {
          gameState.addWantedStars(2);
          gameState.statusBanner = `HIJACKED ${mv.name.toUpperCase()} (+2 ★) — [SPACE/F] Roof HMG`;
        } else {
          gameState.statusBanner = `DRIVING ${mv.name.toUpperCase()} — [SPACE/F] Roof HMG`;
        }
        soundEngine.playCarHorn();
        soundEngine.updateCarEngine(Math.abs(this.carSpeed), true);
        gameState.notify();
        return;
      }

      const distPlayerCar = this.playerPos.distanceTo(this.carPos);
      if (distPlayerCar < 6.0) {
        this.inVehicle = true;
        this.playerRig.group.visible = false;
        gameState.inVehicle = true;
        gameState.inBoat = false;
        gameState.inPlane = false;
        gameState.inHeli = false;
        gameState.inSub = false;
        gameState.inTank = false;
        gameState.aircraftAltitude = 0;
        if (this.carBodyVariant !== 'police' && this.carBodyVariant !== 'military_4x4') {
          const spec = gameState.getActiveVehicleSpec();
          gameState.currentVehicleName = spec.name;
          if (this.playerCarHp <= 0) {
            this.playerCarMaxHp = spec.maxHealth || 140;
            this.playerCarHp = this.playerCarMaxHp;
          }
        }
        this.syncActiveVehicleHudState();
        gameState.notify();
        soundEngine.updateCarEngine(Math.abs(this.carSpeed), true);
        return;
      }

      if (this.nearbyTrafficCar) {
        const tc = this.nearbyTrafficCar;
        this.setPlayerCarVariant('car', tc.colorHex);
        this.carPos.copy(tc.pos);
        this.carHeading = tc.heading;
        this.carSpeed = tc.currentSpeed;
        this.carRig.root.position.copy(this.carPos);
        this.carRig.root.rotation.y = this.carHeading;
        this.playerCarMaxHp = 110;
        this.playerCarHp = Math.max(25, tc.hp);

        tc.pos.z = tc.axis === 'ns' ? -100 * tc.dirSign : tc.pos.z;
        tc.pos.x = tc.axis === 'ew' ? -110 * tc.dirSign : tc.pos.x;

        this.inVehicle = true;
        this.playerRig.group.visible = false;
        gameState.inVehicle = true;
        gameState.inBoat = false;
        gameState.inPlane = false;
        gameState.inHeli = false;
        gameState.inSub = false;
        gameState.inTank = false;
        gameState.aircraftAltitude = 0;
        gameState.currentVehicleName =
          tc.variant === 'taxi' ? 'Vice Yellow Cab' : tc.variant === 'muscle' ? 'Stinger Coupe' : 'Miami Sedan';
        this.syncActiveVehicleHudState();
        const copWitness = this.policeCruisers.some(
          (c) => c.pos.distanceTo(this.playerPos) < 22 || c.officers.some((o) => o.deployed && o.pos.distanceTo(this.playerPos) < 22)
        );
        if (copWitness && !gameState.isPrecinctImmune() && !gameState.isExitGraceActive()) {
          gameState.addWantedStars(1);
          gameState.statusBanner = 'VEHICLE THEFT REPORTED TO VICE PATROL (+1 ★)';
        }
        soundEngine.playCarHorn();
        soundEngine.updateCarEngine(Math.abs(this.carSpeed), true);
        gameState.notify();
      }
    } else {
      this.inVehicle = false;
      this.playerRig.group.visible = gameState.cameraMode !== 'first_person';
      this.playerPos.set(
        this.carPos.x + Math.cos(this.carHeading) * 2.2,
        0.05,
        this.carPos.z - Math.sin(this.carHeading) * 2.2
      );
      this.resolveBuildingCollisions(this.playerPos, 0.55);
      this.playerRig.group.position.copy(this.playerPos);
      gameState.inVehicle = false;
      gameState.inBoat = false;
      gameState.inPlane = false;
      gameState.inHeli = false;
      gameState.inSub = false;
      gameState.inTank = false;
      gameState.vehicleArmed = false;
      gameState.aircraftAltitude = 0;
      gameState.notify();
      soundEngine.updateCarEngine(0, false);
    }
  }

  private intersectSegmentAABB2D(
    ax: number,
    az: number,
    bx: number,
    bz: number,
    box: BuildingCollider
  ): number | null {
    const dx = bx - ax;
    const dz = bz - az;
    let tMin = 0;
    let tMax = 1;

    if (Math.abs(dx) < 1e-6) {
      if (ax < box.minX || ax > box.maxX) return null;
    } else {
      const invD = 1 / dx;
      let t1 = (box.minX - ax) * invD;
      let t2 = (box.maxX - ax) * invD;
      if (t1 > t2) {
        const tmp = t1;
        t1 = t2;
        t2 = tmp;
      }
      tMin = Math.max(tMin, t1);
      tMax = Math.min(tMax, t2);
      if (tMin > tMax) return null;
    }

    if (Math.abs(dz) < 1e-6) {
      if (az < box.minZ || az > box.maxZ) return null;
    } else {
      const invD = 1 / dz;
      let t1 = (box.minZ - az) * invD;
      let t2 = (box.maxZ - az) * invD;
      if (t1 > t2) {
        const tmp = t1;
        t1 = t2;
        t2 = tmp;
      }
      tMin = Math.max(tMin, t1);
      tMax = Math.min(tMax, t2);
      if (tMin > tMax) return null;
    }

    return tMin;
  }

  private clipRayAgainstBuildings(start: THREE.Vector3, end: THREE.Vector3): { clippedEnd: THREE.Vector3; hitWall: boolean } {
    if (
      !Number.isFinite(start.x) ||
      !Number.isFinite(start.z) ||
      !Number.isFinite(end.x) ||
      !Number.isFinite(end.z)
    ) {
      return { clippedEnd: start.clone(), hitWall: false };
    }
    let minT = 1;
    let hitWall = false;
    for (let i = 0; i < this.buildingColliders.length; i++) {
      const t = this.intersectSegmentAABB2D(start.x, start.z, end.x, end.z, this.buildingColliders[i]);
      if (t !== null && Number.isFinite(t) && t < minT) {
        minT = t;
        hitWall = true;
      }
    }
    if (!hitWall) return { clippedEnd: end, hitWall: false };
    return {
      clippedEnd: start.clone().lerp(end, Math.max(0.02, minT)),
      hitWall: true,
    };
  }

  private updateAimWorldTarget(): number {
    if (this.hasMouseAim && this.camera && Number.isFinite(this.aimNdcX) && Number.isFinite(this.aimNdcY)) {
      this.aimRaycaster.setFromCamera(new THREE.Vector2(this.aimNdcX, this.aimNdcY), this.camera);
      const hit = this.aimRaycaster.ray.intersectPlane(this.aimPlane, _vec3C);
      if (hit && Number.isFinite(hit.x) && Number.isFinite(hit.z)) {
        this.aimWorldPoint.copy(hit);
        const dx = hit.x - this.playerPos.x;
        const dz = hit.z - this.playerPos.z;
        if (dx * dx + dz * dz > 0.25) {
          const ang = Math.atan2(dx, dz);
          if (Number.isFinite(ang)) return ang;
        }
      }
    }

    // Touch fallback: gentle soft-aim within 8m cone in front of player
    let shotAngle = this.playerHeading;
    let bestDist = 8;
    this.policeCruisers.forEach((cruiser) => {
      cruiser.officers.forEach((off) => {
        if (!off.deployed || off.health <= 0) return;
        const d = off.pos.distanceTo(this.playerPos);
        if (d < bestDist) {
          bestDist = d;
          shotAngle = Math.atan2(off.pos.x - this.playerPos.x, off.pos.z - this.playerPos.z);
        }
      });
    });
    this.gangGuards.forEach((gg) => {
      if (!gg.alive || gg.faction === 'player') return;
      const d = gg.pos.distanceTo(this.playerPos);
      if (d < bestDist) {
        bestDist = d;
        shotAngle = Math.atan2(gg.pos.x - this.playerPos.x, gg.pos.z - this.playerPos.z);
      }
    });
    return shotAngle;
  }

  public getAimSnapshot(): AimSnapshot {
    const active = gameState.gameplayActive && !this.modalOpen && !this.inVehicle && !gameState.currentInterior;
    const weapon = gameState.player.weapons[gameState.player.activeWeapon];
    if (!active || !weapon) {
      return { active: false, xPct: 50, yPct: 50, spreadPx: 14, targetLocked: false };
    }

    const shotAngle = this.updateAimWorldTarget();
    const safeRange = Number.isFinite(weapon.range) && weapon.range > 0 ? weapon.range : 48;
    const safeSpread = Number.isFinite(weapon.spread) && weapon.spread >= 0 ? weapon.spread : 0.02;
    const start = _vec3A.set(this.playerPos.x, 1.32, this.playerPos.z).clone();
    const rawEnd = start
      .clone()
      .add(new THREE.Vector3(Math.sin(shotAngle) * safeRange, 0, Math.cos(shotAngle) * safeRange));
    const { clippedEnd } = this.clipRayAgainstBuildings(start, rawEnd);

    let targetLocked = false;
    let targetLabel: string | undefined;

    for (let i = 0; i < this.gangGuards.length; i++) {
      const gg = this.gangGuards[i];
      if (!gg.alive || gg.faction === 'player') continue;
      if (this.pointToSegmentDist2D(gg.pos, start, clippedEnd) < 1.35) {
        targetLocked = true;
        targetLabel = 'HOSTILE';
        break;
      }
    }

    if (!targetLocked) {
      for (let c = 0; c < this.policeCruisers.length && !targetLocked; c++) {
        for (let o = 0; o < this.policeCruisers[c].officers.length; o++) {
          const off = this.policeCruisers[c].officers[o];
          if (!off.deployed || off.health <= 0) continue;
          if (this.pointToSegmentDist2D(off.pos, start, clippedEnd) < 1.35) {
            targetLocked = true;
            targetLabel = 'VCPD';
            break;
          }
        }
      }
    }

    const spreadPx = Math.round(14 + (safeSpread + this.currentRecoilSpread) * 210);
    return {
      active: true,
      xPct: this.hasMouseAim ? this.aimScreenXPct : 50,
      yPct: this.hasMouseAim ? this.aimScreenYPct : 46,
      spreadPx: Number.isFinite(spreadPx) ? spreadPx : 18,
      targetLocked,
      targetLabel,
    };
  }

  public shoot() {
    const inGunShopRange =
      gameState.currentInterior === 'gun_shop' &&
      this.playerPos.x - this.interiors.gun_shop.origin.x > 1.8;
    if (!gameState.gameplayActive || this.modalOpen || this.inVehicle) return;
    if (gameState.currentInterior && !inGunShopRange) return;

    const now = performance.now();
    const activeId = gameState.player.activeWeapon;
    const weapon = gameState.player.weapons[activeId];
    if (!weapon || (!weapon.isMelee && weapon.ammo <= 0)) return;
    if (now - this.lastShotTime < weapon.fireRate) return;

    this.lastShotTime = now;
    this.syncPlayerWeaponMesh();

    const baseAngle = this.updateAimWorldTarget();
    const safeAngle = Number.isFinite(baseAngle) ? baseAngle : 0;
    this.playerHeading = safeAngle;
    this.playerRig.group.rotation.y = safeAngle;

    // Quiet Melee Fists or Knife Slash & Lunge
    if (weapon.isMelee) {
      this.meleeSlashTimer = 0.25;
      if (weapon.type === 'fists') soundEngine.playPunch();
      else soundEngine.playKnifeSlash();

      const forward = new THREE.Vector3(Math.sin(safeAngle), 0, Math.cos(safeAngle));
      const reach = weapon.range || 3.4;
      const slashPoint = this.playerPos.clone().addScaledVector(forward, 1.4);
      this.spawnExplosionParticles(slashPoint.clone().add(new THREE.Vector3(0, 1.0, 0)), 0xe2e8f0, 8);

      if (!gameState.scuba.isDiving && !inGunShopRange) {
        this.playerPos.x += forward.x * 0.42;
        this.playerPos.z += forward.z * 0.42;
        this.resolveBuildingCollisions(this.playerPos, 0.55);
        this.playerRig.group.position.copy(this.playerPos);
      }

      this.gangGuards.forEach((gg) => {
        if (!gg.alive || gg.faction === 'player') return;
        const dist = gg.pos.distanceTo(this.playerPos);
        if (dist <= reach) {
          const toTarget = _vec3A.subVectors(gg.pos, this.playerPos).setY(0).normalize();
          if (dist < 1.9 || toTarget.dot(forward) > 0.28) {
            gg.health -= weapon.damage;
            this.spawnExplosionParticles(gg.pos.clone().add(new THREE.Vector3(0, 1.1, 0)), 0xef4444, 14);
            if (gg.health <= 0) this.handleHostileGangKill(gg);
          }
        }
      });

      this.policeCruisers.forEach((cruiser) => {
        cruiser.officers.forEach((off) => {
          if (!off.deployed || off.health <= 0) return;
          const dist = off.pos.distanceTo(this.playerPos);
          if (dist <= reach) {
            const toTarget = _vec3A.subVectors(off.pos, this.playerPos).setY(0).normalize();
            if (dist < 1.9 || toTarget.dot(forward) > 0.28) {
              off.health -= weapon.damage;
              this.spawnExplosionParticles(off.pos.clone().add(new THREE.Vector3(0, 1.1, 0)), 0xef4444, 14);
              if (off.health <= 0) {
                off.deployed = false;
                off.rig.group.visible = false;
                off.respawnTimer = 18;
                gameState.player.totalKills++;
                gameState.addDirtyCash(500);
                gameState.addWantedStars(1);
              }
            }
          }
        });
      });

      this.destructibles.forEach((prop) => {
        if (!prop.destroyed && prop.position.distanceTo(this.playerPos) <= reach) {
          this.damageDestructible(prop, weapon.damage);
        }
      });

      gameState.notify();
      return;
    }

    weapon.ammo--;
    gameState.player.totalShotsFired += 1;
    this.playerMuzzleTimer = 0.07;
    this.playerRig.muzzleFlash.visible = weapon.type !== 'speargun';

    soundEngine.playGunshot(weapon.type);
    this.cameraShake = Math.max(this.cameraShake, weapon.type === 'shotgun' ? 0.32 : 0.1);
    gameState.notify();

    const start = new THREE.Vector3(this.playerPos.x, this.playerPos.y + 1.32, this.playerPos.z);
    const safeRange = Number.isFinite(weapon.range) && weapon.range > 0 ? weapon.range : 48;
    const safeSpread = Number.isFinite(weapon.spread) && weapon.spread >= 0 ? weapon.spread : 0.02;
    const safeRecoil = Number.isFinite(weapon.recoil) && weapon.recoil >= 0 ? weapon.recoil : 0.04;
    const totalSpread = safeSpread + (Number.isFinite(this.currentRecoilSpread) ? this.currentRecoilSpread : 0);
    const pellets = Math.max(1, Number.isFinite(weapon.pellets) ? weapon.pellets : 1);

    for (let p = 0; p < pellets; p++) {
      const jitter = (Math.random() - 0.5) * 2 * totalSpread;
      const pelletAngle = safeAngle + jitter;
      const forward = new THREE.Vector3(Math.sin(pelletAngle), 0, Math.cos(pelletAngle));
      const rawEnd = start.clone().addScaledVector(forward, safeRange);
      const { clippedEnd, hitWall } = inGunShopRange
        ? { clippedEnd: rawEnd, hitWall: false }
        : this.clipRayAgainstBuildings(start, rawEnd);
      if (!Number.isFinite(clippedEnd.x) || !Number.isFinite(clippedEnd.y) || !Number.isFinite(clippedEnd.z)) {
        continue;
      }

      const geo = new THREE.BufferGeometry().setFromPoints([start, clippedEnd]);
      const mat = new THREE.LineBasicMaterial({
        color: weapon.type === 'speargun' ? 0x00f0ff : pellets > 1 ? 0xfdba74 : 0xfde047,
      });
      const tracer = new THREE.Line(geo, mat);
      this.scene.add(tracer);
      this.bullets.push({ mesh: tracer, life: 0.085 });

      if (hitWall) {
        this.spawnExplosionParticles(clippedEnd, 0xfbbf24, 5);
      }

      // Live 3D Indoor Firing Range Hits (Ammu-Vice right bay)
      if (inGunShopRange) {
        const gOrigin = this.interiors.gun_shop.origin;
        [3.6, 6.4, 9.2].forEach((tx, tIdx) => {
          const targetWorld = _vec3B.set(gOrigin.x + tx, 1.65, gOrigin.z - 7.8 + tIdx * 0.4);
          if (this.pointToSegmentDist2D(targetWorld, start, clippedEnd) < 0.85) {
            gameState.player.totalShotsHit += 1;
            gameState.recordMiniGameResult('gun_range', gameState.records.gunRangeHighScore + 25, 85);
            this.spawnExplosionParticles(targetWorld.clone(), 0xfacc15, 14);
            soundEngine.playDartHit();
          }
        });
        continue;
      }

      // Underwater Spearfishing (Reef Fish & Sharks)
      if (gameState.scuba.isDiving && weapon.type === 'speargun') {
        this.marineActors.forEach((ma) => {
          if (!ma.alive) return;
          if (this.pointToSegmentDist2D(ma.mesh.position, start, clippedEnd) < 1.9) {
            ma.alive = false;
            ma.mesh.visible = false;
            ma.respawnTimer = 25;
            gameState.player.totalShotsHit += 1;
            gameState.catchReefFish(ma.species, false);
            this.spawnExplosionParticles(ma.mesh.position.clone(), 0x00f0ff, 14);
          }
        });
      }

      this.destructibles.forEach((prop) => {
        if (!prop.destroyed && this.pointToSegmentDist2D(prop.position, start, clippedEnd) < 1.8) {
          gameState.player.totalShotsHit += 1;
          this.damageDestructible(prop, weapon.damage);
        }
      });

      this.trafficCars.forEach((tc) => {
        if (!tc.destroyed && this.pointToSegmentClosest2D(tc.pos, start, clippedEnd, this._tmpImpactPos) < 2.0) {
          gameState.player.totalShotsHit += 1;
          const zone = this.computeHitZone(tc.pos, tc.heading, this._tmpImpactPos, false);
          tc.hp -= weapon.damage * zone.multiplier;
          this.spawnExplosionParticles(tc.pos.clone().add(new THREE.Vector3(0, 0.9, 0)), 0xfbbf24, 6);
          if (tc.hp <= 0) this.destroyTrafficCar(tc);
        }
      });

      this.policeCruisers.forEach((pc) => {
        if (pc === this.hijackedCruiser || pc.respawnTimer > 0) return;
        if (this.pointToSegmentClosest2D(pc.pos, start, clippedEnd, this._tmpImpactPos) < 2.1) {
          gameState.player.totalShotsHit += 1;
          const zone = this.computeHitZone(pc.pos, pc.heading, this._tmpImpactPos, false);
          pc.hp -= weapon.damage * zone.multiplier;
          this.spawnExplosionParticles(pc.pos.clone().add(new THREE.Vector3(0, 1.0, 0)), 0xf97316, 7);
          if (!gameState.isPrecinctImmune() && gameState.player.wantedLevel < 2) gameState.addWantedStars(1);
          if (pc.hp <= 0) {
            pc.respawnTimer = 28;
            this.spawnExplosionParticles(pc.pos.clone().add(new THREE.Vector3(0, 1.0, 0)), 0xff4500, 34);
            soundEngine.playExplosion();
            this.cameraShake = Math.max(this.cameraShake, 0.55);
            pc.pos.set(-999, 0.05, -999);
            pc.rig.root.position.copy(pc.pos);
            gameState.addDirtyCash(1200);
          }
        }
      });

      this.militaryVehicles.forEach((mv) => {
        if (mv.cooldown > 0) return;
        if (this.pointToSegmentClosest2D(mv.pos, start, clippedEnd, this._tmpImpactPos) < 2.3) {
          gameState.player.totalShotsHit += 1;
          const zone = this.computeHitZone(mv.pos, mv.heading, this._tmpImpactPos, false);
          mv.hp -= weapon.damage * zone.multiplier;
          this.spawnExplosionParticles(mv.pos.clone().add(new THREE.Vector3(0, 1.1, 0)), 0xfbbf24, 8);
          if (mv.hp <= 0) {
            mv.cooldown = 32;
            mv.rig.root.visible = false;
            this.spawnExplosionParticles(mv.pos.clone().add(new THREE.Vector3(0, 1.2, 0)), 0xff4500, 36);
            soundEngine.playExplosion();
            gameState.addDirtyCash(1800);
          }
        }
      });

      this.tanks.forEach((tk) => {
        if (tk.cooldown > 0) return;
        if (this.pointToSegmentClosest2D(tk.pos, start, clippedEnd, this._tmpImpactPos) < 3.0) {
          gameState.player.totalShotsHit += 1;
          const zone = this.computeHitZone(tk.pos, tk.heading, this._tmpImpactPos, false);
          tk.hp -= weapon.damage * zone.multiplier * 0.45;
          this.spawnExplosionParticles(tk.pos.clone().add(new THREE.Vector3(0, 1.4, 0)), 0x94a3b8, 6);
          if (tk.hp <= 0) {
            tk.cooldown = 40;
            tk.rig.root.visible = false;
            this.spawnExplosionParticles(tk.pos.clone().add(new THREE.Vector3(0, 1.5, 0)), 0xff4500, 44);
            soundEngine.playExplosion();
            gameState.addDirtyCash(4500);
          }
        }
      });

      this.boats.forEach((b) => {
        if (b.respawnTimer > 0) return;
        if (this.pointToSegmentClosest2D(b.pos, start, clippedEnd, this._tmpImpactPos) < 2.9) {
          gameState.player.totalShotsHit += 1;
          const zone = this.computeHitZone(b.pos, b.heading, this._tmpImpactPos, false);
          b.hp -= weapon.damage * zone.multiplier;
          this.spawnExplosionParticles(b.pos.clone().add(new THREE.Vector3(0, 0.9, 0)), 0xf97316, 8);
          if (b.hp <= 0) this.explodeWorldBoat(b);
        }
      });

      this.submarines.forEach((s) => {
        if (s.respawnTimer > 0 || s.pos.y < -3.0) return;
        if (this.pointToSegmentClosest2D(s.pos, start, clippedEnd, this._tmpImpactPos) < 3.2) {
          gameState.player.totalShotsHit += 1;
          const zone = this.computeHitZone(s.pos, s.heading, this._tmpImpactPos, false);
          s.hp -= weapon.damage * zone.multiplier;
          this.spawnExplosionParticles(s.pos.clone().add(new THREE.Vector3(0, 0.9, 0)), 0xf97316, 8);
          if (s.hp <= 0) {
            s.respawnTimer = 30;
            s.rig.root.visible = false;
            this.spawnExplosionParticles(s.pos.clone().add(new THREE.Vector3(0, 1.0, 0)), 0xff4500, 40);
            soundEngine.playExplosion();
            gameState.addDirtyCash(2600);
          }
        }
      });

      this.planes.forEach((pl) => {
        if (pl.respawnTimer > 0 || Math.abs(pl.pos.y - start.y) > 9.0) return;
        if (this.pointToSegmentClosest2D(pl.pos, start, clippedEnd, this._tmpImpactPos) < 3.4) {
          gameState.player.totalShotsHit += 1;
          const zone = this.computeHitZone(pl.pos, pl.heading, this._tmpImpactPos, true);
          pl.hp -= weapon.damage * zone.multiplier;
          this.spawnExplosionParticles(pl.pos.clone().add(new THREE.Vector3(0, 1.1, 0)), 0xf97316, 9);
          if (pl.hp <= 0) this.explodeWorldPlane(pl);
        }
      });

      this.helis.forEach((h) => {
        if (h.respawnTimer > 0 || Math.abs(h.pos.y - start.y) > 9.5) return;
        if (this.pointToSegmentClosest2D(h.pos, start, clippedEnd, this._tmpImpactPos) < 3.5) {
          gameState.player.totalShotsHit += 1;
          const zone = this.computeHitZone(h.pos, h.heading, this._tmpImpactPos, true);
          h.hp -= weapon.damage * zone.multiplier;
          this.spawnExplosionParticles(h.pos.clone().add(new THREE.Vector3(0, 1.2, 0)), 0xf97316, 10);
          if (h.hp <= 0) this.explodeWorldHeli(h);
        }
      });

      this.gangGuards.forEach((gg) => {
        if (gg.alive && gg.faction !== 'player' && this.pointToSegmentDist2D(gg.pos, start, clippedEnd) < 1.15) {
          gameState.player.totalShotsHit += 1;
          gg.health -= weapon.damage;
          this.spawnExplosionParticles(gg.pos.clone().add(new THREE.Vector3(0, 1.1, 0)), 0xef4444, 10);
          if (gg.health <= 0) {
            this.handleHostileGangKill(gg);
          }
        }
      });

      this.policeCruisers.forEach((cruiser) => {
        cruiser.officers.forEach((off) => {
          if (!off.deployed || off.health <= 0) return;
          if (this.pointToSegmentDist2D(off.pos, start, clippedEnd) < 1.15) {
            gameState.player.totalShotsHit += 1;
            off.health -= weapon.damage;
            this.spawnExplosionParticles(off.pos.clone().add(new THREE.Vector3(0, 1.1, 0)), 0xef4444, 10);
            if (off.health <= 0) {
              off.deployed = false;
              off.rig.group.visible = false;
              off.respawnTimer = 18;
              gameState.player.totalKills++;
              gameState.addDirtyCash(500);
              gameState.addWantedStars(1);
            }
          }
        });
      });
    }

    this.currentRecoilSpread = Math.min(0.14, this.currentRecoilSpread + safeRecoil);

    this.civilians.forEach((civ) => {
      if (civ.pos.distanceTo(this.playerPos) < 28) {
        civ.fleeTimer = 5.5;
        civ.heading = Math.atan2(civ.pos.x - this.playerPos.x, civ.pos.z - this.playerPos.z);
      }
    });
  }

  private handleHostileGangKill(gg: GangGuard) {
    gg.alive = false;
    gg.rig.group.visible = false;
    gg.respawnTimer = 24;
    gameState.player.totalKills++;
    gameState.addDirtyCash(1500);
    const copWitness = this.policeCruisers.some(
      (c) => c.pos.distanceTo(this.playerPos) < 20 || c.officers.some((o) => o.deployed && o.pos.distanceTo(this.playerPos) < 20)
    );
    if (copWitness && !gameState.isPrecinctImmune()) {
      gameState.addWantedStars(1);
    }

    const territory = gameState.turfTerritories.find((t) => t.faction === gg.faction);
    if (territory) {
      territory.controlPercent = Math.min(100, territory.controlPercent + 8);
      if (territory.controlPercent >= 50) {
        territory.faction = 'player';
        gameState.statusBanner = `Claimed ${territory.name} for Your Syndicate! Friendly Enforcers dispatched.`;
        this.spawnGangMember(territory.coords.x - 4, territory.coords.z + 4, 'player', 'syndicate');
      }
      gameState.notify();
    }
  }

  private pointToSegmentDist2D(p: THREE.Vector3, a: THREE.Vector3, b: THREE.Vector3): number {
    const abx = b.x - a.x;
    const abz = b.z - a.z;
    const lenSq = abx * abx + abz * abz;
    if (lenSq < 0.0001) return Math.hypot(p.x - a.x, p.z - a.z);
    const t = THREE.MathUtils.clamp(((p.x - a.x) * abx + (p.z - a.z) * abz) / lenSq, 0, 1);
    const projX = a.x + t * abx;
    const projZ = a.z + t * abz;
    return Math.hypot(p.x - projX, p.z - projZ);
  }

  private pointToSegmentClosest2D(
    p: THREE.Vector3,
    a: THREE.Vector3,
    b: THREE.Vector3,
    outPoint: THREE.Vector3
  ): number {
    const abx = b.x - a.x;
    const abz = b.z - a.z;
    const lenSq = abx * abx + abz * abz;
    if (lenSq < 0.0001) {
      outPoint.set(a.x, p.y, a.z);
      return Math.hypot(p.x - a.x, p.z - a.z);
    }
    const t = THREE.MathUtils.clamp(((p.x - a.x) * abx + (p.z - a.z) * abz) / lenSq, 0, 1);
    const projX = a.x + t * abx;
    const projZ = a.z + t * abz;
    outPoint.set(projX, p.y, projZ);
    return Math.hypot(p.x - projX, p.z - projZ);
  }

  private fireEnemyBullet(fromPos: THREE.Vector3, toPos: THREE.Vector3, damage: number) {
    if (!Number.isFinite(fromPos.x) || !Number.isFinite(toPos.x)) return;
    const start = fromPos.clone().add(new THREE.Vector3(0, 1.3, 0));
    const delta = toPos.clone().sub(fromPos).setY(0);
    if (delta.lengthSq() < 0.0001) return;
    const dir = delta.normalize();
    const end = start.clone().addScaledVector(dir, 26);

    const geo = new THREE.BufferGeometry().setFromPoints([start, end]);
    const mat = new THREE.LineBasicMaterial({ color: 0xf97316 });
    const tracer = new THREE.Line(geo, mat);
    this.scene.add(tracer);
    this.bullets.push({ mesh: tracer, life: 0.09 });

    soundEngine.playGunshot('pistol');
    const evadeSpeed = this.inVehicle ? Math.abs(this.carSpeed) : this.playerSpeed;
    const hitChance = evadeSpeed > 25 ? 0.24 : evadeSpeed > 10 ? 0.52 : 0.76;
    if (Math.random() < hitChance) {
      if (this.inVehicle) {
        this.applyActivePlayerVehicleDamage(damage * 1.4, fromPos);
        if (!this.activeTank) gameState.takeDamage(damage * 0.25);
      } else {
        gameState.takeDamage(damage);
      }
      this.cameraShake = Math.max(this.cameraShake, 0.22);
    }
  }

  private fireFriendlyBullet(fromPos: THREE.Vector3, targetPos: THREE.Vector3) {
    if (!Number.isFinite(fromPos.x) || !Number.isFinite(targetPos.x)) return;
    const start = fromPos.clone().add(new THREE.Vector3(0, 1.3, 0));
    const delta = targetPos.clone().sub(fromPos).setY(0);
    if (delta.lengthSq() < 0.0001) return;
    const dir = delta.normalize();
    const end = start.clone().addScaledVector(dir, 24);

    const geo = new THREE.BufferGeometry().setFromPoints([start, end]);
    const mat = new THREE.LineBasicMaterial({ color: 0xf472b6 });
    const tracer = new THREE.Line(geo, mat);
    this.scene.add(tracer);
    this.bullets.push({ mesh: tracer, life: 0.09 });
    soundEngine.playGunshot('uzi');
  }

  private damageDestructible(prop: DestructibleProp, amount: number) {
    if (prop.destroyed) return;
    prop.health -= amount;
    if (prop.health > 0 && prop.health < prop.maxHealth * 0.5) {
      prop.smoking = true;
    }
    if (prop.health <= 0) {
      this.destroyProp(prop);
    }
  }

  private computeHitZone(
    targetPos: THREE.Vector3,
    targetHeading: number,
    hitPos: THREE.Vector3,
    isAir: boolean
  ): { zone: VehicleHitZone; multiplier: number } {
    const dx = hitPos.x - targetPos.x;
    const dz = hitPos.z - targetPos.z;
    const localFwd = dx * Math.sin(targetHeading) + dz * Math.cos(targetHeading);
    const localRight = dx * Math.cos(targetHeading) - dz * Math.sin(targetHeading);
    if (localFwd > 1.05) return { zone: 'engine_hood', multiplier: 1.45 };
    if (localFwd < -1.05) return { zone: isAir ? 'tail_rotor' : 'fuel_tank', multiplier: 1.4 };
    if (Math.abs(localRight) > 0.72) return { zone: 'hull_side', multiplier: 1.0 };
    return { zone: 'fuselage_body', multiplier: 1.1 };
  }

  private applyActivePlayerVehicleDamage(rawDamage: number, hitSourcePos?: THREE.Vector3) {
    if (!this.inVehicle) return;
    const actorPos = this.getCurrentPlayerActorPos();
    const heading = this.getCurrentPlayerHeading();
    const hitPoint = hitSourcePos || actorPos.clone().add(new THREE.Vector3(Math.sin(heading) * 1.8, 0.8, Math.cos(heading) * 1.8));
    const isAir = Boolean(this.activePlane || this.activeHeli);
    const { zone, multiplier } = this.computeHitZone(actorPos, heading, hitPoint, isAir);
    const dmg = Math.max(1, rawDamage * multiplier);

    gameState.vehicleDamageZone = zone;
    if (this.activeTank) {
      this.activeTank.hp = Math.max(0, this.activeTank.hp - dmg * 0.55);
      this.syncActiveVehicleHudState();
      if (this.activeTank.hp <= 0) this.explodeActivePlayerVehicle();
    } else if (this.activeHeli) {
      this.activeHeli.hp = Math.max(0, this.activeHeli.hp - dmg);
      this.syncActiveVehicleHudState();
      if (this.activeHeli.hp <= 0) this.explodeActivePlayerVehicle();
    } else if (this.activePlane) {
      this.activePlane.hp = Math.max(0, this.activePlane.hp - dmg);
      this.syncActiveVehicleHudState();
      if (this.activePlane.hp <= 0) this.explodeActivePlayerVehicle();
    } else if (this.activeSub) {
      this.activeSub.hp = Math.max(0, this.activeSub.hp - dmg * 0.75);
      this.syncActiveVehicleHudState();
      if (this.activeSub.hp <= 0) this.explodeActivePlayerVehicle();
    } else if (this.activeBoat) {
      this.activeBoat.hp = Math.max(0, this.activeBoat.hp - dmg);
      this.syncActiveVehicleHudState();
      if (this.activeBoat.hp <= 0) this.explodeActivePlayerVehicle();
    } else {
      this.playerCarHp = Math.max(0, this.playerCarHp - dmg);
      this.syncActiveVehicleHudState();
      if (this.playerCarHp <= 0) this.explodeActivePlayerVehicle();
    }
    gameState.notify();
  }

  private explodeActivePlayerVehicle() {
    const pos = this.getCurrentPlayerActorPos().clone();
    soundEngine.playExplosion();
    this.cameraShake = 1.0;
    this.spawnExplosionParticles(pos.clone().add(new THREE.Vector3(0, 1.2, 0)), 0xff4500, 48);
    this.spawnExplosionParticles(pos.clone().add(new THREE.Vector3(0, 1.8, 0)), 0xfacc15, 28);

    const airborne = pos.y > 4.5 && (this.activeHeli !== null || this.activePlane !== null);
    if (this.activeTank) {
      this.activeTank.cooldown = 28;
      this.activeTank.rig.root.visible = false;
      this.activeTank = null;
      gameState.inTank = false;
    } else if (this.activeHeli) {
      this.activeHeli.respawnTimer = 24;
      this.activeHeli.rig.root.visible = false;
      this.activeHeli = null;
      gameState.inHeli = false;
      gameState.inPlane = false;
    } else if (this.activePlane) {
      this.activePlane.respawnTimer = 24;
      this.activePlane.rig.root.visible = false;
      this.activePlane = null;
      gameState.inPlane = false;
    } else if (this.activeSub) {
      this.activeSub.respawnTimer = 24;
      this.activeSub.rig.root.visible = false;
      this.activeSub = null;
      gameState.inSub = false;
      gameState.inBoat = false;
    } else if (this.activeBoat) {
      this.activeBoat.respawnTimer = 22;
      this.activeBoat.rig.root.visible = false;
      this.activeBoat = null;
      gameState.inBoat = false;
    } else {
      this.carSpeed = 0;
      this.carLateralSpeed = 0;
      this.playerCarHp = this.playerCarMaxHp;
    }

    this.inVehicle = false;
    gameState.inVehicle = false;
    gameState.vehicleArmed = false;
    gameState.vehicleFireLevel = 0;
    gameState.vehicleDamageZone = null;
    gameState.aircraftAltitude = 0;
    gameState.subDepth = 0;
    this.playerRig.group.visible = gameState.cameraMode !== 'first_person';

    if (airborne) {
      // Safe emergency parachute bailout onto safe coastal road!
      this.playerPos.set(pos.x > 210 ? 342 : 40, 0.05, 18);
      gameState.statusBanner = 'EMERGENCY EJECT & PARACHUTE BAILOUT — Vehicle Destroyed!';
    } else if (this.isWaterCoordinate(pos.x, pos.z)) {
      this.playerPos.set(pos.x > 210 ? 276 : 114, 0.05, 68);
      gameState.statusBanner = 'CRAFT DESTROYED — Swam clear of wreckage!';
    } else {
      this.playerPos.set(pos.x + 3.2, 0.05, pos.z + 3.2);
      this.resolveBuildingCollisions(this.playerPos, 0.6);
      gameState.statusBanner = 'VEHICLE EXPLODED — Bailed out clear of blast!';
    }
    this.playerRig.group.position.copy(this.playerPos);
    soundEngine.updateCarEngine(0, false);
    gameState.takeDamage(18);
    gameState.notify();
  }

  private explodeWorldBoat(b: BoatInstance) {
    b.respawnTimer = 26;
    b.rig.root.visible = false;
    soundEngine.playExplosion();
    this.spawnExplosionParticles(b.pos.clone().add(new THREE.Vector3(0, 1.0, 0)), 0xff4500, 38);
    gameState.addDirtyCash(1600);
    if (!gameState.isPrecinctImmune()) gameState.addWantedStars(1);
  }

  private explodeWorldPlane(pl: PlaneInstance) {
    pl.respawnTimer = 28;
    pl.rig.root.visible = false;
    soundEngine.playExplosion();
    this.spawnExplosionParticles(pl.pos.clone().add(new THREE.Vector3(0, 1.2, 0)), 0xff4500, 44);
    gameState.addDirtyCash(2800);
    if (!gameState.isPrecinctImmune()) gameState.addWantedStars(2);
  }

  private explodeWorldHeli(h: HeliInstance) {
    h.respawnTimer = 28;
    h.rig.root.visible = false;
    soundEngine.playExplosion();
    this.spawnExplosionParticles(h.pos.clone().add(new THREE.Vector3(0, 1.2, 0)), 0xff4500, 44);
    gameState.addDirtyCash(2800);
    if (!gameState.isPrecinctImmune()) gameState.addWantedStars(2);
  }

  public fireVehicleOrdnance() {
    if (!this.inVehicle || !gameState.vehicleArmed || this.ordnanceCooldown > 0 || this.modalOpen) return;

    if (this.activeTank) {
      this.ordnanceCooldown = 1.25;
      const fireAngle = this.activeTank.heading + this.activeTank.turretHeading;
      const muzzle = this.activeTank.pos
        .clone()
        .add(new THREE.Vector3(Math.sin(fireAngle) * 4.5, 2.35, Math.cos(fireAngle) * 4.5));
      const vel = new THREE.Vector3(Math.sin(fireAngle) * 110, -1.2, Math.cos(fireAngle) * 110);
      const shell = new THREE.Mesh(
        new THREE.SphereGeometry(0.28, 8, 8),
        new THREE.MeshBasicMaterial({ color: 0xfef08a })
      );
      shell.position.copy(muzzle);
      this.scene.add(shell);
      this.ordnanceProjectiles.push({ mesh: shell, pos: muzzle, vel, life: 2.0, damage: 175, splashRadius: 9.0, isTorpedo: false });
      this.spawnExplosionParticles(muzzle, 0xf59e0b, 16);
      soundEngine.playExplosion();
      this.cameraShake = 0.55;
      return;
    }

    if (this.activeHeli && this.activeHeli.variant === 'military') {
      this.ordnanceCooldown = 0.42;
      const h = this.activeHeli;
      const start = h.pos.clone().add(new THREE.Vector3(Math.sin(h.heading) * 3.2, -0.4, Math.cos(h.heading) * 3.2));
      const vel = new THREE.Vector3(Math.sin(h.heading) * 105, -14, Math.cos(h.heading) * 105);
      const rocket = new THREE.Mesh(
        new THREE.CylinderGeometry(0.14, 0.14, 0.9, 6),
        new THREE.MeshBasicMaterial({ color: 0xf97316 })
      );
      rocket.rotation.x = Math.PI / 2;
      rocket.position.copy(start);
      this.scene.add(rocket);
      this.ordnanceProjectiles.push({ mesh: rocket, pos: start, vel, life: 2.2, damage: 115, splashRadius: 7.0, isTorpedo: false });
      soundEngine.playGunshot('shotgun');
      return;
    }

    if (this.activeSub || (this.activeBoat && this.activeBoat.kind === 'gunboat')) {
      this.ordnanceCooldown = 0.78;
      const origin = this.activeSub ? this.activeSub.pos : this.activeBoat!.pos;
      const head = this.activeSub ? this.activeSub.heading : this.activeBoat!.heading;
      const start = origin.clone().add(new THREE.Vector3(Math.sin(head) * 3.8, this.activeSub ? 0 : 0.8, Math.cos(head) * 3.8));
      const vel = new THREE.Vector3(Math.sin(head) * 84, 0, Math.cos(head) * 84);
      const torp = new THREE.Mesh(
        new THREE.SphereGeometry(0.24, 8, 8),
        new THREE.MeshBasicMaterial({ color: 0x00f0ff })
      );
      torp.position.copy(start);
      this.scene.add(torp);
      this.ordnanceProjectiles.push({ mesh: torp, pos: start, vel, life: 2.4, damage: 130, splashRadius: 7.5, isTorpedo: Boolean(this.activeSub) });
      soundEngine.playGunshot('shotgun');
      return;
    }

    if (this.activePlane && this.activePlane.kind === 'military_jet') {
      this.ordnanceCooldown = 0.25;
      const pl = this.activePlane;
      const start = pl.pos.clone().add(new THREE.Vector3(Math.sin(pl.heading) * 4.2, -0.2, Math.cos(pl.heading) * 4.2));
      const vel = new THREE.Vector3(Math.sin(pl.heading) * 145, -8, Math.cos(pl.heading) * 145);
      const missile = new THREE.Mesh(
        new THREE.SphereGeometry(0.22, 8, 8),
        new THREE.MeshBasicMaterial({ color: 0xfacc15 })
      );
      missile.position.copy(start);
      this.scene.add(missile);
      this.ordnanceProjectiles.push({ mesh: missile, pos: start, vel, life: 2.0, damage: 130, splashRadius: 7.5, isTorpedo: false });
      soundEngine.playGunshot('m16');
      return;
    }

    // Military 4x4 Roof Heavy Machine Gun
    if (this.carBodyVariant === 'military_4x4') {
      this.ordnanceCooldown = 0.14;
      const start = this.carPos.clone().add(new THREE.Vector3(0, 1.9, 0));
      const end = start.clone().add(new THREE.Vector3(Math.sin(this.carHeading) * 60, 0, Math.cos(this.carHeading) * 60));
      const geo = new THREE.BufferGeometry().setFromPoints([start, end]);
      const tracer = new THREE.Line(geo, new THREE.LineBasicMaterial({ color: 0xfef08a }));
      this.scene.add(tracer);
      this.bullets.push({ mesh: tracer, life: 0.08 });
      soundEngine.playGunshot('m16');
      this.detonateSplashDamage(end, 4.5, 42, false);
    }
  }

  private detonateSplashDamage(impactPos: THREE.Vector3, radius: number, damage: number, silent = false) {
    if (!silent) {
      soundEngine.playExplosion();
      this.cameraShake = Math.max(this.cameraShake, 0.45);
      this.spawnExplosionParticles(impactPos.clone().add(new THREE.Vector3(0, 0.8, 0)), 0xff4500, 32);
    }

    this.destructibles.forEach((p) => {
      if (!p.destroyed && p.position.distanceTo(impactPos) < radius) this.damageDestructible(p, damage);
    });
    this.trafficCars.forEach((tc) => {
      if (!tc.destroyed && tc.pos.distanceTo(impactPos) < radius) {
        tc.hp -= damage;
        if (tc.hp <= 0) this.destroyTrafficCar(tc);
      }
    });
    this.policeCruisers.forEach((pc) => {
      if (pc !== this.hijackedCruiser && pc.respawnTimer <= 0 && pc.pos.distanceTo(impactPos) < radius) {
        pc.hp -= damage;
        if (pc.hp <= 0) {
          pc.respawnTimer = 28;
          pc.pos.set(-999, 0.05, -999);
          pc.rig.root.position.copy(pc.pos);
          gameState.addDirtyCash(1200);
        }
      }
      pc.officers.forEach((o) => {
        if (o.deployed && o.health > 0 && o.pos.distanceTo(impactPos) < radius) {
          o.health -= damage;
          if (o.health <= 0) {
            o.deployed = false;
            o.rig.group.visible = false;
            o.respawnTimer = 18;
            gameState.player.totalKills++;
          }
        }
      });
    });
    this.gangGuards.forEach((gg) => {
      if (gg.alive && gg.faction !== 'player' && gg.pos.distanceTo(impactPos) < radius) {
        gg.health -= damage;
        if (gg.health <= 0) this.handleHostileGangKill(gg);
      }
    });
    this.boats.forEach((b) => {
      if (b !== this.activeBoat && b.respawnTimer <= 0 && b.pos.distanceTo(impactPos) < radius + 2) {
        b.hp -= damage;
        if (b.hp <= 0) this.explodeWorldBoat(b);
      }
    });
    this.planes.forEach((pl) => {
      if (pl !== this.activePlane && pl.respawnTimer <= 0 && pl.pos.distanceTo(impactPos) < radius + 2.5) {
        pl.hp -= damage;
        if (pl.hp <= 0) this.explodeWorldPlane(pl);
      }
    });
    this.helis.forEach((h) => {
      if (h !== this.activeHeli && h.respawnTimer <= 0 && h.pos.distanceTo(impactPos) < radius + 2.5) {
        h.hp -= damage;
        if (h.hp <= 0) this.explodeWorldHeli(h);
      }
    });
    if (!gameState.isPrecinctImmune() && !silent) gameState.addWantedStars(1);
  }

  private updateOrdnanceAndVehicleDamage(dt: number) {
    if (this.ordnanceCooldown > 0) this.ordnanceCooldown = Math.max(0, this.ordnanceCooldown - dt);
    if (this.zonePromptCooldown > 0) this.zonePromptCooldown = Math.max(0, this.zonePromptCooldown - dt);

    // Update flying ordnance projectiles
    for (let i = this.ordnanceProjectiles.length - 1; i >= 0; i--) {
      const p = this.ordnanceProjectiles[i];
      p.life -= dt;
      p.pos.addScaledVector(p.vel, dt);
      p.mesh.position.copy(p.pos);

      let exploded = p.life <= 0 || (!p.isTorpedo && p.pos.y <= 0.12);
      if (!exploded) {
        for (let t = 0; t < this.trafficCars.length; t++) {
          if (!this.trafficCars[t].destroyed && this.trafficCars[t].pos.distanceTo(p.pos) < 3.0) {
            exploded = true;
            break;
          }
        }
      }
      if (!exploded) {
        for (let b = 0; b < this.boats.length; b++) {
          if (this.boats[b] !== this.activeBoat && this.boats[b].respawnTimer <= 0 && this.boats[b].pos.distanceTo(p.pos) < 4.0) {
            exploded = true;
            break;
          }
        }
      }
      if (exploded) {
        this.detonateSplashDamage(p.pos, p.splashRadius, p.damage);
        this.scene.remove(p.mesh);
        p.mesh.geometry.dispose();
        this.ordnanceProjectiles.splice(i, 1);
      }
    }

    // Smoke & Flame VFX emitter for damaged vehicles (player + world craft)
    this.damageSmokeTimer -= dt;
    if (this.damageSmokeTimer <= 0) {
      this.damageSmokeTimer = 0.16;
      if (this.inVehicle && gameState.vehicleFireLevel > 0) {
        const actor = this.getCurrentPlayerActorPos();
        const col = gameState.vehicleFireLevel >= 3 ? 0xf97316 : gameState.vehicleFireLevel === 2 ? 0x1e293b : 0x94a3b8;
        this.spawnExplosionParticles(actor.clone().add(new THREE.Vector3(0, 1.1, 0)), col, gameState.vehicleFireLevel * 5);
        if (gameState.vehicleFireLevel >= 3) {
          this.applyActivePlayerVehicleDamage(3.2);
        }
      }
      this.trafficCars.forEach((tc) => {
        if (!tc.destroyed && tc.hp < 65) {
          this.spawnExplosionParticles(tc.pos.clone().add(new THREE.Vector3(0, 0.9, 0)), tc.hp < 25 ? 0xf97316 : 0x475569, 4);
        }
      });
      this.policeCruisers.forEach((pc) => {
        if (pc.respawnTimer <= 0 && pc !== this.hijackedCruiser && pc.hp < pc.maxHp * 0.65) {
          this.spawnExplosionParticles(pc.pos.clone().add(new THREE.Vector3(0, 1.0, 0)), pc.hp < pc.maxHp * 0.25 ? 0xf97316 : 0x475569, 4);
        }
      });
      this.militaryVehicles.forEach((mv) => {
        if (mv.cooldown <= 0 && mv.hp < mv.maxHp * 0.65) {
          this.spawnExplosionParticles(mv.pos.clone().add(new THREE.Vector3(0, 1.1, 0)), mv.hp < mv.maxHp * 0.25 ? 0xf97316 : 0x475569, 4);
        }
      });
      this.tanks.forEach((tk) => {
        if (tk.cooldown <= 0 && tk !== this.activeTank && tk.hp < tk.maxHp * 0.65) {
          this.spawnExplosionParticles(tk.pos.clone().add(new THREE.Vector3(0, 1.4, 0)), tk.hp < tk.maxHp * 0.25 ? 0xf97316 : 0x475569, 5);
        }
      });
      this.boats.forEach((b) => {
        if (b.respawnTimer <= 0 && b !== this.activeBoat && b.hp < b.maxHp * 0.65) {
          this.spawnExplosionParticles(b.pos.clone().add(new THREE.Vector3(0, 0.8, 0)), b.hp < b.maxHp * 0.25 ? 0xf97316 : 0x475569, 4);
        }
      });
      this.submarines.forEach((s) => {
        if (s.respawnTimer <= 0 && s !== this.activeSub && s.pos.y >= -3.0 && s.hp < s.maxHp * 0.65) {
          this.spawnExplosionParticles(s.pos.clone().add(new THREE.Vector3(0, 1.0, 0)), s.hp < s.maxHp * 0.25 ? 0xf97316 : 0x475569, 4);
        }
      });
      this.planes.forEach((pl) => {
        if (pl.respawnTimer <= 0 && pl !== this.activePlane && pl.hp < pl.maxHp * 0.65) {
          this.spawnExplosionParticles(pl.pos.clone().add(new THREE.Vector3(0, 0.9, 0)), pl.hp < pl.maxHp * 0.25 ? 0xf97316 : 0x475569, 4);
        }
      });
      this.helis.forEach((h) => {
        if (h.respawnTimer <= 0 && h !== this.activeHeli && h.hp < h.maxHp * 0.65) {
          this.spawnExplosionParticles(h.pos.clone().add(new THREE.Vector3(0, 1.0, 0)), h.hp < h.maxHp * 0.25 ? 0xf97316 : 0x475569, 4);
        }
      });
    }
  }

  private destroyTrafficCar(tc: TrafficCar) {
    if (tc.destroyed) return;
    tc.destroyed = true;
    tc.rebuildTimer = 26;
    tc.currentSpeed = 0;
    tc.rig.bodyMat.color.setHex(0x1f2937);
    tc.rig.root.rotation.z = 0.22;
    soundEngine.playExplosion();
    this.cameraShake = Math.max(this.cameraShake, 0.55);
    this.spawnExplosionParticles(tc.pos.clone().add(new THREE.Vector3(0, 0.8, 0)), 0xf97316, 30);
    if (!gameState.isPrecinctImmune()) {
      gameState.addWantedStars(1);
    }
  }

  private destroyProp(prop: DestructibleProp) {
    prop.destroyed = true;
    prop.smoking = false;
    prop.rebuildTimer = 25;
    if (prop.colliderIndex !== undefined && this.buildingColliders[prop.colliderIndex]) {
      this.buildingColliders[prop.colliderIndex].active = false;
    }
    if (prop.type === 'barrel') {
      soundEngine.playExplosion();
      this.cameraShake = 0.65;
      this.spawnExplosionParticles(prop.position, 0xff4500, 35);
      prop.mesh.visible = false;
      gameState.player.notoriety = Math.min(100, gameState.player.notoriety + 8);
      gameState.addWantedStars(1);
    } else if (prop.type === 'hydrant') {
      soundEngine.playTireSkid();
      this.spawnWaterFountain(prop.position);
      prop.mesh.rotation.z = Math.PI / 2.5;
    } else {
      soundEngine.playExplosion();
      this.spawnExplosionParticles(prop.position.clone().add(new THREE.Vector3(0, 1.0, 0)), 0x94a3b8, 20);
      prop.mesh.visible = false;
      if (prop.rubbleMesh) prop.rubbleMesh.visible = true;
    }
  }

  private spawnNitroFlame(pos: THREE.Vector3, heading: number) {
    const count = 4;
    const geo = new THREE.BufferGeometry();
    const positions = new Float32Array(count * 3);
    const vels = new Float32Array(count * 3);
    const backX = -Math.sin(heading);
    const backZ = -Math.cos(heading);

    for (let i = 0; i < count; i++) {
      positions[i * 3] = pos.x + backX * 2.4 + (Math.random() - 0.5) * 0.7;
      positions[i * 3 + 1] = 0.35;
      positions[i * 3 + 2] = pos.z + backZ * 2.4 + (Math.random() - 0.5) * 0.7;

      vels[i * 3] = backX * 14 + (Math.random() - 0.5) * 2;
      vels[i * 3 + 1] = 0.8 + Math.random() * 1.5;
      vels[i * 3 + 2] = backZ * 14 + (Math.random() - 0.5) * 2;
    }

    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    const mat = new THREE.PointsMaterial({ color: 0x00f0ff, size: 0.75, transparent: true, opacity: 0.85 });
    const points = new THREE.Points(geo, mat);
    this.scene.add(points);
    this.particles.push({ mesh: points, velocities: vels, life: 0.25, gravityScale: 0 });
  }

  private spawnDriftSmoke(pos: THREE.Vector3) {
    const count = 6;
    const geo = new THREE.BufferGeometry();
    const positions = new Float32Array(count * 3);
    const vels = new Float32Array(count * 3);

    for (let i = 0; i < count; i++) {
      positions[i * 3] = pos.x + (Math.random() - 0.5) * 1.4;
      positions[i * 3 + 1] = 0.25;
      positions[i * 3 + 2] = pos.z + (Math.random() - 0.5) * 1.4;

      vels[i * 3] = (Math.random() - 0.5) * 2.5;
      vels[i * 3 + 1] = 1.4 + Math.random() * 1.8;
      vels[i * 3 + 2] = (Math.random() - 0.5) * 2.5;
    }

    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    const mat = new THREE.PointsMaterial({ color: 0xe2e8f0, size: 0.7, transparent: true, opacity: 0.65 });
    const points = new THREE.Points(geo, mat);
    this.scene.add(points);
    this.particles.push({ mesh: points, velocities: vels, life: 0.45, gravityScale: -0.1 });
  }

  private spawnExplosionParticles(pos: THREE.Vector3, color: number, count = 28) {
    const geo = new THREE.BufferGeometry();
    const positions = new Float32Array(count * 3);
    const vels = new Float32Array(count * 3);

    for (let i = 0; i < count; i++) {
      positions[i * 3] = pos.x;
      positions[i * 3 + 1] = pos.y + 0.5;
      positions[i * 3 + 2] = pos.z;

      vels[i * 3] = (Math.random() - 0.5) * 16;
      vels[i * 3 + 1] = Math.random() * 12 + 4;
      vels[i * 3 + 2] = (Math.random() - 0.5) * 16;
    }

    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    const mat = new THREE.PointsMaterial({ color, size: 0.6 });
    const points = new THREE.Points(geo, mat);
    this.scene.add(points);
    this.particles.push({ mesh: points, velocities: vels, life: 0.8, gravityScale: 1 });
  }

  private spawnWaterFountain(pos: THREE.Vector3) {
    const count = 40;
    const geo = new THREE.BufferGeometry();
    const positions = new Float32Array(count * 3);
    const vels = new Float32Array(count * 3);

    for (let i = 0; i < count; i++) {
      positions[i * 3] = pos.x;
      positions[i * 3 + 1] = pos.y + 0.8;
      positions[i * 3 + 2] = pos.z;

      vels[i * 3] = (Math.random() - 0.5) * 3;
      vels[i * 3 + 1] = Math.random() * 10 + 6;
      vels[i * 3 + 2] = (Math.random() - 0.5) * 3;
    }

    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    const mat = new THREE.PointsMaterial({ color: 0x38bdf8, size: 0.42 });
    const points = new THREE.Points(geo, mat);
    this.scene.add(points);
    this.particles.push({ mesh: points, velocities: vels, life: 2.5, gravityScale: 1 });
  }

  // --- CONTINUOUS LOOP ---
  private afterDraw(cb: () => void) {
    const gl = this.renderer.getContext() as WebGL2RenderingContext;
    const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
    gl.flush();
    const poll = () => {
      const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
      if (state === gl.UNSIGNALED) {
        this.frameId = window.setTimeout(poll, 5);
      } else {
        if (sync) gl.deleteSync(sync);
        this.frameId = window.setTimeout(cb, 80);
      }
    };
    this.frameId = window.setTimeout(poll, 5);
  }

  private onContextLost = (e: Event) => {
    e.preventDefault();
    this.contextLost = true;
    cancelAnimationFrame(this.frameId);
    clearTimeout(this.frameId);
  };

  private onContextRestored = () => {
    this.contextLost = false;
    this.clock.getDelta();
    this.tick();
  };

  private tick = () => {
    if (this.contextLost) return;
    const rawDt = this.clock.getDelta();
    const dt = Math.min(rawDt, 0.05);

    this.updatePerformanceGovernor(rawDt);
    gameState.advanceRealtimeClock(dt);
    this.fxTickAccum += dt;
    if (this.fxTickAccum >= 18) {
      this.fxTickAccum = 0;
      gameState.tickFxMarkets();
    }
    this.waterUniforms.uTime.value += dt;
    this.skyUniforms.uTime.value += dt;
    this.currentRecoilSpread = THREE.MathUtils.damp(this.currentRecoilSpread, 0, 8, dt);

    if (this.appliedWeather !== gameState.weather) {
      this.applyWeather(gameState.weather);
    }

    if (this.playerMuzzleTimer > 0) {
      this.playerMuzzleTimer -= dt;
      if (this.playerMuzzleTimer <= 0) {
        this.playerRig.muzzleFlash.visible = false;
      }
    }

    const inGunShopRange =
      gameState.currentInterior === 'gun_shop' &&
      this.playerPos.x - this.interiors.gun_shop.origin.x > 1.8;
    if (
      (this.touchShooting || this.pointerAiming) &&
      gameState.gameplayActive &&
      !this.modalOpen &&
      (!gameState.currentInterior || inGunShopRange) &&
      !gameState.isExitGraceActive()
    ) {
      if (this.inVehicle && gameState.vehicleArmed) {
        this.fireVehicleOrdnance();
      } else if (!this.inVehicle) {
        this.shoot();
      }
    }

    this.updateSignalsAndAirport(dt);
    this.updateControlsAndPhysics(dt);
    this.updateOrdnanceAndVehicleDamage(dt);
    this.updateTraffic(dt);
    this.updateDestructiblesAndSports(dt);
    this.updateBoatsAndSmuggling(dt);
    this.updatePolice(dt);
    this.updateGangsAndMission(dt);
    this.updateBodyguards(dt);
    this.updateCompanion(dt);
    this.updateCivilians(dt);
    this.updateWeatherEffects(dt);
    this.updateParticles(dt);
    this.updateCamera(dt);
    this.updateTrackingLighting();
    this.checkInteractions(dt);

    const useBloom =
      !this.isSoftwareGl &&
      this.composer !== null &&
      gameState.qualityMode !== 'performance' &&
      this.currentPixelRatio >= 1.0;

    if (useBloom && this.composer) {
      this.composer.render();
    } else {
      this.renderer.render(this.scene, this.camera);
    }

    if (this.isSoftwareGl) {
      this.afterDraw(this.tick);
    } else {
      this.frameId = requestAnimationFrame(this.tick);
    }
  };

  private updateSignalsAndAirport(dt: number) {
    this.signalTimer += dt;
    if (this.airportRadar) {
      this.airportRadar.rotation.y += dt * 1.4;
    }

    this.intersections.forEach((inter) => {
      if (inter.playerCooldown > 0) inter.playerCooldown -= dt;
      if (!inter.rig) return;
      const { nsState, ewState } = this.getIntersectionSignalState(inter);
      inter.rig.nsRedMat.color.setHex(nsState === 'red' ? 0xef4444 : 0x450a0a);
      inter.rig.nsAmberMat.color.setHex(nsState === 'yellow' ? 0xfacc15 : 0x3f2e08);
      inter.rig.nsGreenMat.color.setHex(nsState === 'green' ? 0x22c55e : 0x052e16);

      inter.rig.ewRedMat.color.setHex(ewState === 'red' ? 0xef4444 : 0x450a0a);
      inter.rig.ewAmberMat.color.setHex(ewState === 'yellow' ? 0xfacc15 : 0x3f2e08);
      inter.rig.ewGreenMat.color.setHex(ewState === 'green' ? 0x22c55e : 0x052e16);
    });
  }

  private updatePerformanceGovernor(rawDt: number) {
    const q = gameState.qualityMode;
    if (q !== this.lastAppliedQuality) {
      this.lastAppliedQuality = q;
      if (q === 'high') {
        this.currentPixelRatio = this.isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2);
        this.renderer.setPixelRatio(this.currentPixelRatio);
        this.composer?.setPixelRatio(this.currentPixelRatio);
        this.renderer.shadowMap.enabled = !this.isSoftwareGl;
      } else if (q === 'performance') {
        this.currentPixelRatio = 0.85;
        this.renderer.setPixelRatio(this.currentPixelRatio);
        this.renderer.shadowMap.enabled = false;
      } else {
        this.renderer.shadowMap.enabled = !this.isSoftwareGl;
      }
      gameState.activeRenderScale = Number(this.currentPixelRatio.toFixed(2));
    }

    if (rawDt > 0) {
      const fps = Math.min(120, Math.round(1 / rawDt));
      this.fpsSamples.push(fps);
      if (this.fpsSamples.length > 30) this.fpsSamples.shift();
    }

    this.fpsCheckTimer += rawDt;
    if (this.fpsCheckTimer >= 2.0 && this.fpsSamples.length > 5) {
      this.fpsCheckTimer = 0;
      const avgFps = this.fpsSamples.reduce((a, b) => a + b, 0) / this.fpsSamples.length;
      gameState.currentFps = Math.round(avgFps);

      if (q === 'auto' && !this.isSoftwareGl) {
        const maxDpr = Math.min(window.devicePixelRatio || 1, 2);
        if (avgFps < 38 && this.currentPixelRatio > 0.8) {
          this.currentPixelRatio = Math.max(0.8, this.currentPixelRatio - 0.25);
          this.renderer.setPixelRatio(this.currentPixelRatio);
          if (this.currentPixelRatio < 1.0) this.renderer.shadowMap.enabled = false;
        } else if (avgFps > 55 && this.currentPixelRatio < maxDpr) {
          this.currentPixelRatio = Math.min(maxDpr, this.currentPixelRatio + 0.15);
          this.renderer.setPixelRatio(this.currentPixelRatio);
          this.composer?.setPixelRatio(this.currentPixelRatio);
          this.renderer.shadowMap.enabled = true;
        }
        gameState.activeRenderScale = Number(this.currentPixelRatio.toFixed(2));
      }
    }
  }

  private resolveBuildingCollisions(pos: THREE.Vector3, radius: number): boolean {
    let collided = false;
    for (let i = 0; i < this.buildingColliders.length; i++) {
      const b = this.buildingColliders[i];
      if (b.active === false) continue;
      if (
        pos.x + radius > b.minX &&
        pos.x - radius < b.maxX &&
        pos.z + radius > b.minZ &&
        pos.z - radius < b.maxZ
      ) {
        const dxMin = Math.abs(pos.x + radius - b.minX);
        const dxMax = Math.abs(b.maxX - (pos.x - radius));
        const dzMin = Math.abs(pos.z + radius - b.minZ);
        const dzMax = Math.abs(b.maxZ - (pos.z - radius));
        const minPen = Math.min(dxMin, dxMax, dzMin, dzMax);

        if (minPen === dxMin) pos.x = b.minX - radius;
        else if (minPen === dxMax) pos.x = b.maxX + radius;
        else if (minPen === dzMin) pos.z = b.minZ - radius;
        else pos.z = b.maxZ + radius;
        collided = true;
      }
    }
    return collided;
  }

  private isWaterCoordinate(x: number, z: number): boolean {
    // Key Largo Cay & Cay Sal Sandbar Islets in Florida Straits
    if (Math.hypot(x - 182, z - 134) <= 14.5) return false;
    if (Math.hypot(x - 224, z + 108) <= 11.5) return false;
    // Expanded Greater Havana Open-World Landmass (x: 274..548, z: -155..195)
    if (x >= 274 && x <= 548 && z >= -155 && z <= 195) return false;
    if (x > 120) return true;
    // North Biscayne Stadium & Race Track Peninsula (z <= -176) is solid land!
    if (z <= -176 && x >= -245 && x <= 120) return false;
    // Causeway bridges across channel (x: -165, -20, 40)
    if (z > -176 && z < -108) {
      if (Math.abs(x + 165) <= 8.5 || Math.abs(x + 20) <= 8.5 || Math.abs(x - 40) <= 8.5) return false;
    }
    // Fort Biscayne Military Base Peninsula (x: -238..-144, z: 44..168) is solid ground
    if (x >= -238 && x <= -144 && z >= 44 && z <= 168) return false;
    // Star Island Channel (z = -128..-108) except the Biscayne Causeway Bridge (-28.5..-11.5)
    if (z > -128 && z < -108 && (x < -28.5 || x > -11.5)) return true;
    return false;
  }

  private updateControlsAndPhysics(dt: number) {
    if (this.meleeSlashTimer > 0) this.meleeSlashTimer = Math.max(0, this.meleeSlashTimer - dt);

    if (gameState.currentInterior) {
      // Indoor foot movement only
      if (this.underwaterModeActive) {
        this.underwaterModeActive = false;
        soundEngine.setUnderwaterMode(false);
        this.applyWeather(gameState.weather);
      }
      this.updateFootMovement(dt);
      return;
    }

    const forwardInput =
      (this.keys['w'] || this.keys['arrowup'] || this.touchGas ? 1 : 0) -
      (this.keys['s'] || this.keys['arrowdown'] ? 1 : 0) +
      (Math.abs(this.analogY) > 0.18 ? this.analogY : 0);
    const clampedThrottle = THREE.MathUtils.clamp(forwardInput, -1, 1);

    const steerInput =
      (this.keys['a'] || this.keys['arrowleft'] ? 1 : 0) -
      (this.keys['d'] || this.keys['arrowright'] ? 1 : 0) -
      (Math.abs(this.analogX) > 0.12 ? this.analogX : 0);
    const clampedSteer = THREE.MathUtils.clamp(steerInput, -1, 1);
    const climbInput = (this.keys['q'] ? 1 : 0) - (this.keys['z'] ? 1 : 0) + this.touchClimbInput;

    // 00. M1A1 Heavy Tank Armored Driving + Rotating Turret
    if (this.activeTank) {
      const tk = this.activeTank;
      const maxTSpd = tk.maxSpeed;
      if (clampedThrottle > 0.08) tk.speed = Math.min(maxTSpd, tk.speed + 24 * clampedThrottle * dt);
      else if (clampedThrottle < -0.08) tk.speed = Math.max(-14, tk.speed + 22 * clampedThrottle * dt);
      else tk.speed = THREE.MathUtils.damp(tk.speed, 0, 3.2, dt);

      if (Math.abs(clampedSteer) > 0.05) {
        tk.heading += 1.45 * clampedSteer * dt * (tk.speed >= -0.5 ? 1 : -1);
      }

      const inHavana = tk.pos.x > 250;
      const nextX = THREE.MathUtils.clamp(tk.pos.x + Math.sin(tk.heading) * tk.speed * dt, inHavana ? 278 : -242, inHavana ? 548 : 118);
      const nextZ = THREE.MathUtils.clamp(tk.pos.z + Math.cos(tk.heading) * tk.speed * dt, inHavana ? -150 : -236, inHavana ? 190 : 218);
      if (!this.isWaterCoordinate(nextX, nextZ)) {
        tk.pos.x = nextX;
        tk.pos.z = nextZ;
      } else {
        tk.speed *= -0.3;
      }
      this.resolveBuildingCollisions(tk.pos, 2.5);

      // Crush traffic cars & street props on contact!
      this.destructibles.forEach((p) => {
        if (!p.destroyed && p.position.distanceTo(tk.pos) < 3.6) this.damageDestructible(p, 120);
      });
      this.trafficCars.forEach((tc) => {
        if (!tc.destroyed && tc.pos.distanceTo(tk.pos) < 3.6) this.destroyTrafficCar(tc);
      });

      tk.turretHeading = THREE.MathUtils.damp(tk.turretHeading, -this.camYawOffset, 4.5, dt);
      tk.rig.root.position.copy(tk.pos);
      tk.rig.root.rotation.y = tk.heading;
      tk.rig.turret.rotation.y = tk.turretHeading;
      soundEngine.updateCarEngine(14 + Math.abs(tk.speed) * 1.1, true, 'car');
      gameState.vehicleSpeed = Math.round(Math.abs(tk.speed));
      return;
    }

    // 0A. Pilotable Helicopter Fleet (Vertical Hover / Climb / Forward Pitch)
    if (this.activeHeli) {
      const h = this.activeHeli;
      const nitroActive = (this.keys['shift'] || this.touchNitro) && gameState.nitroCharge > 2;
      if (nitroActive) gameState.nitroCharge = Math.max(0, gameState.nitroCharge - 20 * dt);
      else gameState.nitroCharge = Math.min(100, gameState.nitroCharge + 10 * dt);

      const maxSpd = nitroActive ? h.maxSpeed * 1.2 : h.maxSpeed;
      if (clampedThrottle > 0.08) {
        h.speed = Math.min(maxSpd, h.speed + 42 * clampedThrottle * dt);
      } else if (clampedThrottle < -0.08) {
        h.speed = Math.max(-24, h.speed + 38 * clampedThrottle * dt);
      } else {
        h.speed = THREE.MathUtils.damp(h.speed, 0, 2.2, dt);
      }

      if (Math.abs(clampedSteer) > 0.05) {
        h.heading += 2.25 * clampedSteer * dt;
      }

      const targetVy = Math.abs(climbInput) > 0.05 ? Math.sign(climbInput) * 14 : h.pos.y > 0.6 ? Math.sin(this.waterUniforms.uTime.value * 2) * 0.35 : 0;
      h.verticalSpeed = THREE.MathUtils.damp(h.verticalSpeed, targetVy, 5.0, dt);

      const nextX = THREE.MathUtils.clamp(h.pos.x + Math.sin(h.heading) * h.speed * dt, -245, 550);
      const nextZ = THREE.MathUtils.clamp(h.pos.z + Math.cos(h.heading) * h.speed * dt, -240, 220);
      const minSurfaceY = this.isWaterCoordinate(nextX, nextZ) ? 1.8 : 0.24;

      h.pos.x = nextX;
      h.pos.z = nextZ;
      h.pos.y = THREE.MathUtils.clamp(h.pos.y + h.verticalSpeed * dt, minSurfaceY, 64);
      if (h.pos.y < 2.6 && this.resolveBuildingCollisions(h.pos, 2.4) && Math.abs(h.speed) > 16) {
        this.applyActivePlayerVehicleDamage(14);
      }

      if (!gameState.smuggleRun.active && this.transitCutsceneTimer <= 0) {
        if (gameState.worldZone === 'mainland' && h.pos.x > 205) this.requestZoneTransitPrompt('cuba');
        else if (gameState.worldZone === 'cuba' && h.pos.x < 192) this.requestZoneTransitPrompt('mainland');
      }

      const targetPitch = h.pos.y > minSurfaceY + 0.3 ? THREE.MathUtils.clamp(h.speed * 0.0042, -0.22, 0.26) : 0;
      const targetRoll = h.pos.y > minSurfaceY + 0.3 ? THREE.MathUtils.clamp(-clampedSteer * 0.34, -0.38, 0.38) : 0;
      h.pitch = THREE.MathUtils.damp(h.pitch, targetPitch, 6.0, dt);
      h.roll = THREE.MathUtils.damp(h.roll, targetRoll, 6.5, dt);
      h.rotorSpeed = THREE.MathUtils.damp(h.rotorSpeed, 26 + Math.abs(h.speed) * 0.14, 4, dt);

      h.rig.root.position.copy(h.pos);
      h.rig.root.rotation.set(h.pitch, h.heading, h.roll, 'YXZ');
      h.rig.mainRotor.rotation.y += dt * h.rotorSpeed;
      h.rig.tailRotor.rotation.x += dt * 38;
      h.rig.searchlightCone.visible = h.pos.y > 2.2 || gameState.weather === 'night' || gameState.weather === 'storm';

      soundEngine.updateCarEngine(20 + Math.abs(h.speed) * 0.8 + Math.abs(h.verticalSpeed), true, 'heli');
      gameState.vehicleSpeed = Math.round(Math.abs(h.speed));
      gameState.aircraftAltitude = Math.round(Math.max(0, h.pos.y - 0.24) * 3.28);
      return;
    }

    // 0B. Diveable Submarine Fleet (Full 3D Straits Trench Diving + Bow Floodlight)
    if (this.activeSub) {
      const s = this.activeSub;
      const nitroActive = (this.keys['shift'] || this.touchNitro) && gameState.nitroCharge > 2;
      if (nitroActive) gameState.nitroCharge = Math.max(0, gameState.nitroCharge - 20 * dt);
      else gameState.nitroCharge = Math.min(100, gameState.nitroCharge + 10 * dt);

      const maxSSpd = nitroActive ? s.maxSpeed * 1.25 : s.maxSpeed;
      if (clampedThrottle > 0.08) s.speed = Math.min(maxSSpd, s.speed + 26 * clampedThrottle * dt);
      else if (clampedThrottle < -0.08) s.speed = Math.max(-18, s.speed + 20 * clampedThrottle * dt);
      else s.speed = THREE.MathUtils.damp(s.speed, 0, 2.2, dt);

      if (Math.abs(clampedSteer) > 0.05) {
        s.heading += 1.65 * clampedSteer * dt * (s.speed >= 0 ? 1 : -1);
      }

      const nextX = THREE.MathUtils.clamp(s.pos.x + Math.sin(s.heading) * s.speed * dt, -100, 445);
      const nextZ = THREE.MathUtils.clamp(s.pos.z + Math.cos(s.heading) * s.speed * dt, -195, 195);
      if (this.isWaterCoordinate(nextX, nextZ)) {
        s.pos.x = nextX;
        s.pos.z = nextZ;
      } else {
        s.speed *= -0.3;
      }

      const inDeepTrench = Math.abs(s.pos.x - 206) <= 36;
      const minSubY = inDeepTrench ? -16.2 : -6.1;
      const targetSubVy = Math.abs(climbInput) > 0.05 ? Math.sign(climbInput) * 6.4 : 0;
      s.verticalSpeed = THREE.MathUtils.damp(s.verticalSpeed, targetSubVy, 4.5, dt);
      s.pos.y = THREE.MathUtils.clamp(s.pos.y + s.verticalSpeed * dt, minSubY, -0.35);

      const subPitch = THREE.MathUtils.clamp(-s.verticalSpeed * 0.045, -0.28, 0.28);
      s.rig.root.position.copy(s.pos);
      s.rig.root.rotation.set(subPitch, s.heading, THREE.MathUtils.clamp(-clampedSteer * 0.12, -0.14, 0.14), 'YXZ');
      s.rig.prop.rotation.z += dt * (4 + Math.abs(s.speed) * 1.4);
      s.rig.floodBeam.visible = s.pos.y < -0.8;

      gameState.scuba.oxygen = gameState.scuba.maxOxygen;
      gameState.subDepth = Number(Math.abs(Math.min(0, s.pos.y)).toFixed(1));
      const subUnder = s.pos.y < -1.0;
      if (subUnder !== this.underwaterModeActive) {
        this.underwaterModeActive = subUnder;
        soundEngine.setUnderwaterMode(subUnder);
        if (subUnder) {
          this.scene.background = new THREE.Color(0x021724);
          (this.scene.fog as THREE.FogExp2).color.setHex(0x032638);
          (this.scene.fog as THREE.FogExp2).density = 0.028;
          if (this.rainPoints) this.rainPoints.visible = false;
        } else {
          this.applyWeather(gameState.weather);
        }
      }
      if (subUnder) {
        s.sonarTimer -= dt;
        if (s.sonarTimer <= 0) {
          s.sonarTimer = 4.2;
          soundEngine.playSonarPing();
        }
      }

      if (!gameState.smuggleRun.active && this.transitCutsceneTimer <= 0) {
        if (gameState.worldZone === 'mainland' && s.pos.x > 205) this.requestZoneTransitPrompt('cuba');
        else if (gameState.worldZone === 'cuba' && s.pos.x < 192) this.requestZoneTransitPrompt('mainland');
      }

      soundEngine.updateCarEngine(Math.abs(s.speed), true, 'sub');
      gameState.vehicleSpeed = Math.round(Math.abs(s.speed));
      return;
    }

    // 1. Pilotable Aircraft Fleet (Realistic Aerodynamics: Airspeed Lift, Stall Sink, Climb/Dive & Bank-to-Turn)
    if (this.activePlane) {
      const pl = this.activePlane;
      const nitroActive = (this.keys['shift'] || this.touchNitro) && gameState.nitroCharge > 2;
      if (nitroActive) gameState.nitroCharge = Math.max(0, gameState.nitroCharge - 22 * dt);
      else gameState.nitroCharge = Math.min(100, gameState.nitroCharge + 10 * dt);

      const isJet = pl.kind === 'jet' || pl.kind === 'military_jet';
      const maxAirSpd = nitroActive ? pl.maxSpeed * 1.26 : pl.maxSpeed;
      const accelRate = isJet ? 46 : 28;
      if (clampedThrottle > 0.08) {
        pl.speed = Math.min(maxAirSpd, pl.speed + accelRate * clampedThrottle * dt);
      } else if (clampedThrottle < -0.08) {
        if (pl.pos.y <= 0.35) {
          pl.speed = Math.max(-6, pl.speed + 26 * clampedThrottle * dt);
        } else {
          pl.speed = Math.max(16, pl.speed + 22 * clampedThrottle * dt);
        }
      } else {
        pl.speed = THREE.MathUtils.damp(pl.speed, pl.pos.y > 1.8 ? (isJet ? 38 : 26) : 0, 1.0, dt);
      }

      if (Math.abs(clampedSteer) > 0.05) {
        const turnRate = pl.pos.y > 1.8 ? (isJet ? 1.65 : 1.45) : 1.75;
        pl.heading += turnRate * clampedSteer * dt;
      }
      // Realistic bank-to-turn yaw coupling in flight
      if (pl.pos.y > 1.8) {
        pl.heading += -pl.roll * 0.52 * dt;
      }

      const nextX = THREE.MathUtils.clamp(pl.pos.x + Math.sin(pl.heading) * pl.speed * dt, -245, 550);
      const nextZ = THREE.MathUtils.clamp(pl.pos.z + Math.cos(pl.heading) * pl.speed * dt, -240, 220);
      const overWater = this.isWaterCoordinate(nextX, nextZ);
      const minSurfaceY = overWater ? (pl.amphibious ? -0.12 : 1.6) : 0.05;

      const takeoffSpeed = isJet ? 36 : 24;
      const stallSpeed = isJet ? 26 : 18;
      const climbInput = (this.keys['q'] ? 1 : 0) - (this.keys['z'] ? 1 : 0) + this.touchClimbInput;

      let targetVy = 0;
      if (pl.pos.y <= minSurfaceY + 0.12) {
        if (pl.speed >= takeoffSpeed && (climbInput > 0 || pl.speed > takeoffSpeed * 1.12)) {
          targetVy = climbInput > 0 ? 11.5 : 5.5;
        } else {
          targetVy = 0;
        }
      } else if (pl.speed < stallSpeed) {
        targetVy = -Math.max(3.2, (stallSpeed - pl.speed) * 0.55) + climbInput * 2.0;
      } else if (Math.abs(climbInput) > 0.05) {
        targetVy = Math.sign(climbInput) * (isJet ? 16 : 11.5);
      } else {
        targetVy = (clampedThrottle > 0.4 ? 1.2 : 0) - (pl.pos.y > 46 ? 2.0 : 0);
      }

      pl.verticalSpeed = THREE.MathUtils.damp(pl.verticalSpeed, targetVy, 4.5, dt);
      pl.pos.x = nextX;
      pl.pos.z = nextZ;
      pl.pos.y = THREE.MathUtils.clamp(pl.pos.y + pl.verticalSpeed * dt, minSurfaceY, 54);
      if (pl.pos.y <= minSurfaceY + 0.01 && pl.verticalSpeed < 0) {
        pl.verticalSpeed = 0;
      }

      if (pl.pos.y < 2.2 && this.resolveBuildingCollisions(pl.pos, 2.4) && Math.abs(pl.speed) > 16) {
        this.applyActivePlayerVehicleDamage(16);
      }

      if (!gameState.smuggleRun.active && this.transitCutsceneTimer <= 0) {
        if (gameState.worldZone === 'mainland' && pl.pos.x > 205) {
          this.requestZoneTransitPrompt('cuba');
        } else if (gameState.worldZone === 'cuba' && pl.pos.x < 192) {
          this.requestZoneTransitPrompt('mainland');
        }
      }

      const airborne = pl.pos.y > minSurfaceY + 0.35;
      const targetRoll = THREE.MathUtils.clamp(-clampedSteer * (airborne ? 0.48 : 0.05), -0.52, 0.52);
      const targetPitch = airborne ? THREE.MathUtils.clamp(-pl.verticalSpeed * 0.032, -0.34, 0.34) : 0;
      pl.roll = THREE.MathUtils.damp(pl.roll, targetRoll, 6.5, dt);
      pl.pitch = THREE.MathUtils.damp(pl.pitch, targetPitch, 5.5, dt);

      pl.rig.root.position.copy(pl.pos);
      pl.rig.root.rotation.set(pl.pitch, pl.heading, pl.roll, 'YXZ');
      pl.rig.props.forEach((p) => {
        p.rotation.z += dt * (8 + Math.abs(pl.speed) * 0.95);
      });

      soundEngine.updateCarEngine(Math.abs(pl.speed) * 1.15, true, 'plane');
      gameState.vehicleSpeed = Math.round(Math.abs(pl.speed));
      gameState.aircraftAltitude = Math.round(Math.max(0, pl.pos.y - 0.05) * 3.28);
      return;
    }

    // 2. Full Fleet Boat Physics (Scarab '86, Biscayne Motor Yacht, Dive Cruiser, Gunboat, Havana Skiff)
    if (this.activeBoat) {
      const b = this.activeBoat;
      const nitroActive = (this.keys['shift'] || this.touchNitro) && gameState.nitroCharge > 2;
      if (nitroActive) gameState.nitroCharge = Math.max(0, gameState.nitroCharge - 24 * dt);
      else gameState.nitroCharge = Math.min(100, gameState.nitroCharge + 10 * dt);

      const maxBSpd = nitroActive ? b.maxSpeed * 1.25 : b.maxSpeed;
      if (clampedThrottle > 0.08) b.speed = Math.min(maxBSpd, b.speed + 34 * clampedThrottle * dt);
      else if (clampedThrottle < -0.08) b.speed = Math.max(-18, b.speed + 24 * clampedThrottle * dt);
      else b.speed = THREE.MathUtils.damp(b.speed, 0, 1.8, dt);

      if (Math.abs(clampedSteer) > 0.05) {
        const agility = b.kind === 'skiff' ? 2.45 : b.kind === 'yacht' ? 1.55 : 2.1;
        b.heading += agility * clampedSteer * dt * (b.speed >= 0 ? 1 : -1);
      }

      const nextX = THREE.MathUtils.clamp(b.pos.x + Math.sin(b.heading) * b.speed * dt, -100, 445);
      const nextZ = THREE.MathUtils.clamp(b.pos.z + Math.cos(b.heading) * b.speed * dt, -195, 185);

      if (this.isWaterCoordinate(nextX, nextZ)) {
        b.pos.x = nextX;
        b.pos.z = nextZ;
      } else {
        if (Math.abs(b.speed) > 20) this.applyActivePlayerVehicleDamage(12);
        b.speed *= -0.3;
      }

      b.rig.root.position.set(b.pos.x, -0.15 + Math.sin(this.waterUniforms.uTime.value * 3) * 0.1, b.pos.z);
      b.rig.root.rotation.y = b.heading;
      b.rig.hull.rotation.x = THREE.MathUtils.damp(b.rig.hull.rotation.x, b.speed > 15 ? -0.09 : 0, 6, dt);
      b.rig.hull.rotation.z = THREE.MathUtils.damp(b.rig.hull.rotation.z, -clampedSteer * 0.16, 6, dt);
      b.rig.wakeMesh.visible = Math.abs(b.speed) > 4;

      if (!gameState.smuggleRun.active && this.transitCutsceneTimer <= 0) {
        if (gameState.worldZone === 'mainland' && b.pos.x > 205) {
          this.requestZoneTransitPrompt('cuba');
        } else if (gameState.worldZone === 'cuba' && b.pos.x < 192) {
          this.requestZoneTransitPrompt('mainland');
        }
      }

      soundEngine.updateCarEngine(Math.abs(b.speed) * 0.9, true, 'boat');
      gameState.vehicleSpeed = Math.round(Math.abs(b.speed));
      gameState.aircraftAltitude = 0;
      return;
    }

    // 3. Street Car Driving Physics
    if (this.inVehicle) {
      const spec = gameState.getActiveVehicleSpec();
      const isDriftPro = gameState.controlPreset === 'drift_pro';
      const nitroActive = (this.keys['shift'] || this.touchNitro) && gameState.nitroCharge > 2;

      if (nitroActive) {
        gameState.nitroCharge = Math.max(0, gameState.nitroCharge - 28 * dt);
        this.nitroParticleCooldown -= dt;
        if (this.nitroParticleCooldown <= 0) {
          this.nitroParticleCooldown = 0.04;
          this.spawnNitroFlame(this.carPos, this.carHeading);
        }
      } else {
        gameState.nitroCharge = Math.min(100, gameState.nitroCharge + 10 * dt);
      }

      const accel = (spec.accel * 1.45 + (isDriftPro ? 5 : 0)) * (nitroActive ? 1.42 : 1.0);
      const maxSpeed = (spec.maxSpeed * 2.05) * (nitroActive ? 1.25 : 1.0);
      const turnSpeed = spec.handling * (isDriftPro ? 0.96 : 0.85);

      if (clampedThrottle > 0.08) {
        this.carSpeed = Math.min(maxSpeed, this.carSpeed + accel * clampedThrottle * dt);
      } else if (clampedThrottle < -0.08) {
        this.carSpeed = Math.max(-28, this.carSpeed + accel * clampedThrottle * dt);
      } else {
        this.carSpeed = THREE.MathUtils.damp(this.carSpeed, 0, 2.1, dt);
      }

      const braking = this.keys[' '] || this.touchBrake;
      if (braking) {
        this.carSpeed = THREE.MathUtils.damp(this.carSpeed, 0, isDriftPro ? 3.4 : 4.5, dt);
        this.carRig.brakeLightMat.color.setHex(0xff5577);
      } else {
        this.carRig.brakeLightMat.color.setHex(0x991b1b);
      }

      // Drunk driving steering wobble & DUI pullover check when BAC >= 0.08
      const bac = gameState.player.bac;
      const drunkSway = bac >= 0.08 && Math.abs(this.carSpeed) > 6 ? Math.sin(this.signalTimer * 2.4) * Math.min(0.42, bac * 2.1) : 0;
      const effectiveSteer = THREE.MathUtils.clamp(clampedSteer + drunkSway, -1, 1);

      this.carSteerAngle = THREE.MathUtils.damp(this.carSteerAngle, effectiveSteer * 0.44, 12, dt);

      const speedFactor = THREE.MathUtils.clamp(Math.abs(this.carSpeed) / 14, 0.25, 1.15);
      if (Math.abs(effectiveSteer) > 0.05 && Math.abs(this.carSpeed) > 0.7) {
        const yawRate =
          turnSpeed *
          effectiveSteer *
          speedFactor *
          (braking ? 1.38 : 1.0) *
          (this.carSpeed >= 0 ? 1 : -1);
        this.carHeading += yawRate * dt;
        const slipStrength = isDriftPro ? 0.36 : 0.25;
        if (Math.abs(this.carSpeed) > 18 || braking) {
          this.carLateralSpeed = THREE.MathUtils.clamp(
            this.carLateralSpeed -
              effectiveSteer * Math.abs(this.carSpeed) * (braking ? 0.58 : slipStrength) * dt * 4,
            -24,
            24
          );
        }
      } else if (Math.abs(this.carSpeed) > 14 && !isDriftPro && gameState.cameraMode === 'overhead') {
        const nearestCard = Math.round(this.carHeading / (Math.PI / 2)) * (Math.PI / 2);
        const diff = nearestCard - this.carHeading;
        if (Math.abs(diff) < 0.28) {
          this.carHeading += diff * dt * 1.8;
        }
      }

      if (bac >= 0.08 && Math.abs(this.carSpeed) > 4 && !gameState.isPrecinctImmune()) {
        this.duiCheckCooldown -= dt;
        if (this.duiCheckCooldown <= 0) {
          this.duiCheckCooldown = 2.0;
          const copNear = this.policeCruisers.some((c) => c.pos.distanceTo(this.carPos) < 16);
          if (copNear) {
            this.performBustedReset(`DUI Pullover (${bac.toFixed(2)}% BAC)`);
            return;
          }
        }
      }

      const grip = braking ? 2.4 : isDriftPro ? 4.8 : 6.4;
      this.carLateralSpeed = THREE.MathUtils.damp(this.carLateralSpeed, 0, grip, dt);

      this.driftSmokeCooldown -= dt;
      if (
        (Math.abs(this.carLateralSpeed) > 5.5 || (braking && Math.abs(this.carSpeed) > 16)) &&
        this.driftSmokeCooldown <= 0
      ) {
        this.driftSmokeCooldown = 0.06;
        this.spawnDriftSmoke(this.carPos);
        soundEngine.playTireSkid();
      }

      const fwdX = Math.sin(this.carHeading);
      const fwdZ = Math.cos(this.carHeading);
      const rightX = Math.cos(this.carHeading);
      const rightZ = -Math.sin(this.carHeading);

      const inHavana = this.carPos.x > 250;
      const nextX = THREE.MathUtils.clamp(
        this.carPos.x + (fwdX * this.carSpeed + rightX * this.carLateralSpeed) * dt,
        inHavana ? 278 : -242,
        inHavana ? 550 : 118
      );
      const nextZ = THREE.MathUtils.clamp(
        this.carPos.z + (fwdZ * this.carSpeed + rightZ * this.carLateralSpeed) * dt,
        inHavana ? -150 : -236,
        inHavana ? 190 : 218
      );

      // Keep street car out of lagoon & bay water
      if (!this.isWaterCoordinate(nextX, nextZ)) {
        this.carPos.x = nextX;
        this.carPos.z = nextZ;
      } else {
        this.carSpeed *= -0.35;
      }

      if (this.resolveBuildingCollisions(this.carPos, 1.5)) {
        if (Math.abs(this.carSpeed) > 22) {
          // High-speed car crash damages any destructible structure within 2.4m!
          this.destructibles.forEach((prop) => {
            if (!prop.destroyed && prop.position.distanceTo(this.carPos) < 2.6) {
              this.damageDestructible(prop, 35);
            }
          });
        }
        if (Math.abs(this.carSpeed) > 18) {
          this.cameraShake = Math.max(this.cameraShake, 0.35);
          this.spawnExplosionParticles(this.carPos, 0xfbbf24, 10);
          this.applyActivePlayerVehicleDamage(Math.min(26, Math.abs(this.carSpeed) * 0.42));
        }
        this.carSpeed *= -0.35;
        this.carLateralSpeed *= 0.2;
      }

      // Check reckless red-light running only when speeding past a police cruiser
      if (Math.abs(this.carSpeed) > 38 && !gameState.isPrecinctImmune()) {
        const copNear = this.policeCruisers.some((c) => c.pos.distanceTo(this.carPos) < 25);
        if (copNear) {
          for (let i = 0; i < this.intersections.length; i++) {
            const inter = this.intersections[i];
            if (inter.kind !== 'signal' || inter.playerCooldown > 0) continue;
            if (Math.abs(this.carPos.x - inter.x) < 7.5 && Math.abs(this.carPos.z - inter.z) < 7.5) {
              const { nsState, ewState } = this.getIntersectionSignalState(inter);
              const movingNS = Math.abs(Math.cos(this.carHeading)) > Math.abs(Math.sin(this.carHeading));
              if ((movingNS && nsState === 'red') || (!movingNS && ewState === 'red')) {
                inter.playerCooldown = 8;
                gameState.addWantedStars(1);
                gameState.statusBanner = 'TRAFFIC VIOLATION: RAN RED LIGHT (+1 ★)';
                soundEngine.playCarHorn();
                gameState.notify();
              }
            }
          }
        }
      }

      this.carRig.root.position.copy(this.carPos);
      this.carRig.root.rotation.y = this.carHeading;

      const targetRoll = THREE.MathUtils.clamp(
        -clampedSteer * (Math.abs(this.carSpeed) / 48) * 0.14,
        -0.14,
        0.14
      );
      const targetPitch = braking ? 0.055 : clampedThrottle > 0.1 ? -0.045 : 0;
      this.carRig.chassis.rotation.z = THREE.MathUtils.damp(this.carRig.chassis.rotation.z, targetRoll, 9, dt);
      this.carRig.chassis.rotation.x = THREE.MathUtils.damp(this.carRig.chassis.rotation.x, targetPitch, 8, dt);

      this.carRig.frontWheels.forEach((w) => {
        w.rotation.y = this.carSteerAngle;
      });
      this.carRig.allWheels.forEach((w) => {
        w.rotation.x += this.carSpeed * dt * 0.72;
      });

      if (this.carBodyVariant === 'police') {
        const sTime = this.waterUniforms.uTime.value * 9;
        this.carRig.beaconRedMat?.color.setHex(Math.sin(sTime) > 0 ? 0xff3b3b : 0x450a0a);
        this.carRig.beaconBlueMat?.color.setHex(Math.cos(sTime) > 0 ? 0x3b82f6 : 0x0f172a);
      }

      soundEngine.updateCarEngine(Math.abs(this.carSpeed), true, 'car');
      gameState.vehicleSpeed = Math.round(Math.abs(this.carSpeed));
      return;
    }

    // 4. On-Foot / Swim / Scuba Exterior Movement
    this.updateFootMovement(dt);
  }

  private updateFootMovement(dt: number) {
    const sprinting = (this.keys['shift'] || this.touchSprint) && !gameState.currentInterior;
    const onMiamiPier =
      (this.playerPos.x >= 112 && this.playerPos.x <= 140 && this.playerPos.z >= 66 && this.playerPos.z <= 104) ||
      (this.playerPos.x >= 106 && this.playerPos.x <= 128 && this.playerPos.z >= -40 && this.playerPos.z <= -16);
    const onHavanaPier = this.playerPos.x >= 262 && this.playerPos.x <= 280 && this.playerPos.z >= 58 && this.playerPos.z <= 78;
    const onStarPier = this.playerPos.x >= 22 && this.playerPos.x <= 33 && this.playerPos.z >= -153 && this.playerPos.z <= -147;
    const inBayWater =
      !gameState.currentInterior &&
      this.isWaterCoordinate(this.playerPos.x, this.playerPos.z) &&
      !onMiamiPier &&
      !onHavanaPier &&
      !onStarPier;

    gameState.scuba.inWater = inBayWater;
    if (!inBayWater && gameState.scuba.isDiving) {
      gameState.scuba.isDiving = false;
      this.playerPos.y = 0.05;
    }

    const inRollerRink = gameState.currentInterior === 'roller_rink';
    const walkSpeed = gameState.currentInterior
      ? inRollerRink
        ? 10.6
        : 6.8
      : inBayWater
      ? sprinting
        ? 9.2
        : 6.4
      : sprinting
      ? 14.8
      : 8.2;

    let moveX =
      (this.keys['a'] || this.keys['arrowleft'] ? 1 : 0) -
      (this.keys['d'] || this.keys['arrowright'] ? 1 : 0) -
      this.analogX;
    let moveZ =
      (this.keys['w'] || this.keys['arrowup'] ? 1 : 0) -
      (this.keys['s'] || this.keys['arrowdown'] ? 1 : 0) +
      this.analogY;

    const mag = Math.hypot(moveX, moveZ);
    if (mag > 0.14) {
      if (mag > 1) {
        moveX /= mag;
        moveZ /= mag;
      }
      const yawBase = gameState.cameraMode === 'first_person' ? this.camYawOffset : gameState.currentInterior ? 0 : this.camYawOffset;
      const angle = Math.atan2(moveX, moveZ) + yawBase;
      this.playerHeading = angle;
      this.playerSpeed = walkSpeed * Math.min(1, mag);

      const nextX = this.playerPos.x + Math.sin(angle) * this.playerSpeed * dt;
      const nextZ = this.playerPos.z + Math.cos(angle) * this.playerSpeed * dt;

      if (gameState.currentInterior) {
        const room = this.interiors[gameState.currentInterior];
        this.playerPos.x = THREE.MathUtils.clamp(nextX, room.origin.x - room.bounds.halfW, room.origin.x + room.bounds.halfW);
        this.playerPos.z = THREE.MathUtils.clamp(nextZ, room.origin.z - room.bounds.halfD, room.origin.z + room.bounds.halfD);
        // Solid interior furniture & partition colliders matching current floor
        if (room.wallBoxes && room.wallBoxes.length > 0) {
          const curFloor = gameState.interiorFloor;
          const rPad = 0.48;
          for (let wi = 0; wi < room.wallBoxes.length; wi++) {
            const wb = room.wallBoxes[wi];
            if ((wb.floor || 1) !== curFloor) continue;
            const minX = room.origin.x + wb.minX - rPad;
            const maxX = room.origin.x + wb.maxX + rPad;
            const minZ = room.origin.z + wb.minZ - rPad;
            const maxZ = room.origin.z + wb.maxZ + rPad;
            if (this.playerPos.x > minX && this.playerPos.x < maxX && this.playerPos.z > minZ && this.playerPos.z < maxZ) {
              const dL = Math.abs(this.playerPos.x - minX);
              const dR = Math.abs(maxX - this.playerPos.x);
              const dT = Math.abs(this.playerPos.z - minZ);
              const dB = Math.abs(maxZ - this.playerPos.z);
              const m = Math.min(dL, dR, dT, dB);
              if (m === dL) this.playerPos.x = minX;
              else if (m === dR) this.playerPos.x = maxX;
              else if (m === dT) this.playerPos.z = minZ;
              else this.playerPos.z = maxZ;
            }
          }
        }
        // Keep prisoner inside cell bars until bail/bribe/breakout
        if (gameState.currentInterior === 'police_station' && gameState.jail.inCustody) {
          this.playerPos.z = Math.min(this.playerPos.z, room.origin.z - 5.5);
        }
      } else {
        this.playerPos.x = THREE.MathUtils.clamp(nextX, -242, 550);
        this.playerPos.z = THREE.MathUtils.clamp(nextZ, -238, 218);
        this.resolveBuildingCollisions(this.playerPos, 0.55);
      }
    } else {
      this.playerSpeed = 0;
      if (gameState.cameraMode === 'first_person') {
        this.playerHeading = this.camYawOffset;
      }
    }

    if (!gameState.currentInterior && !gameState.smuggleRun.active && this.transitCutsceneTimer <= 0) {
      if (gameState.worldZone === 'mainland' && this.playerPos.x > 205) {
        this.requestZoneTransitPrompt('cuba');
      } else if (gameState.worldZone === 'cuba' && this.playerPos.x < 192) {
        this.requestZoneTransitPrompt('mainland');
      }
    }

    // Scuba Diving Vertical Depth, Oxygen & Underwater Atmosphere (Keyboard Q/Z + Mobile Touch Climb)
    if (inBayWater && gameState.scuba.isDiving) {
      const diveInput = (this.keys['q'] ? 1 : 0) - (this.keys['z'] || this.keys['c'] ? 1 : 0) + this.touchClimbInput;
      if (diveInput !== 0) {
        this.playerPos.y = THREE.MathUtils.clamp(this.playerPos.y + Math.sign(diveInput) * 4.8 * dt, -6.35, -0.45);
      } else if (this.playerPos.y > -0.6) {
        this.playerPos.y = -1.6;
      }

      gameState.scuba.depth = Number(Math.abs(Math.min(0, this.playerPos.y)).toFixed(1));
      const o2DrainRate = Math.max(0.45, 1.0 - (gameState.scuba.diveGearLevel - 1) * 0.25);
      gameState.scuba.oxygen = Math.max(0, gameState.scuba.oxygen - o2DrainRate * dt);
      if (gameState.scuba.oxygen <= 0) {
        gameState.takeDamage(4 * dt);
        gameState.statusBanner = 'LOW OXYGEN! Press [F] or Ascend to surface!';
      }

      this.bubbleCooldown -= dt;
      if (this.bubbleCooldown <= 0) {
        this.bubbleCooldown = 1.65;
        this.spawnExplosionParticles(this.playerPos.clone().add(new THREE.Vector3(0, 1.35, 0)), 0xbae6fd, 5);
        soundEngine.playScubaBubble();
      }
    } else if (inBayWater) {
      this.playerPos.y = -0.35;
      gameState.scuba.depth = 0.4;
      gameState.scuba.oxygen = Math.min(gameState.scuba.maxOxygen, gameState.scuba.oxygen + 26 * dt);
    } else if (!gameState.currentInterior) {
      this.playerPos.y = 0.05;
      gameState.scuba.depth = 0;
      gameState.scuba.oxygen = Math.min(gameState.scuba.maxOxygen, gameState.scuba.oxygen + 30 * dt);
    } else {
      this.playerPos.y = gameState.interiorFloor === 2 ? 6.65 : 0.05;
    }

    const wantUnderwaterFx = inBayWater && gameState.scuba.isDiving && this.playerPos.y < -0.5;
    if (wantUnderwaterFx !== this.underwaterModeActive) {
      this.underwaterModeActive = wantUnderwaterFx;
      soundEngine.setUnderwaterMode(wantUnderwaterFx);
      if (wantUnderwaterFx) {
        this.scene.background = new THREE.Color(0x032230);
        (this.scene.fog as THREE.FogExp2).color.setHex(0x043447);
        (this.scene.fog as THREE.FogExp2).density = 0.036;
        if (this.rainPoints) this.rainPoints.visible = false;
      } else {
        this.applyWeather(gameState.weather);
      }
    }

    this.playerRig.group.position.copy(this.playerPos);
    this.playerRig.group.rotation.y = this.playerHeading;

    const isAiming = !gameState.currentInterior && (this.touchShooting || this.playerMuzzleTimer > 0);
    const poseMode: 'walk' | 'dance' | 'nightlife' | 'swim' | 'slash' =
      this.meleeSlashTimer > 0 ? 'slash' : inBayWater ? 'swim' : 'walk';
    animateCharacterPose(this.playerRig, this.playerSpeed, isAiming, dt, poseMode);
  }

  private updateDestructiblesAndSports(dt: number) {
    // 1. Destructibles smoke & timed city rebuild
    for (let i = 0; i < this.destructibles.length; i++) {
      const prop = this.destructibles[i];
      if (prop.destroyed) {
        prop.rebuildTimer -= dt;
        if (prop.rebuildTimer <= 0) {
          prop.destroyed = false;
          prop.smoking = false;
          prop.health = prop.maxHealth;
          prop.mesh.visible = true;
          prop.mesh.rotation.set(0, 0, 0);
          if (prop.rubbleMesh) prop.rubbleMesh.visible = false;
          if (prop.colliderIndex !== undefined && this.buildingColliders[prop.colliderIndex]) {
            this.buildingColliders[prop.colliderIndex].active = true;
          }
        }
      } else if (prop.smoking) {
        prop.smokeTimer -= dt;
        if (prop.smokeTimer <= 0) {
          prop.smokeTimer = 0.28;
          this.spawnDriftSmoke(prop.position);
        }
      }
    }

    // 2. Live 3D Race Track Horses & Greyhounds + NFL Stadium Scrimmage
    const actor = this.getCurrentPlayerActorPos();
    if (!gameState.currentInterior && Math.hypot(actor.x + 165, actor.z + 208) < 130) {
      this.raceRunners.forEach((rr) => {
        rr.angle += rr.speed * dt;
        const nx = -165 + Math.cos(rr.angle) * rr.rx;
        const nz = -208 + Math.sin(rr.angle) * rr.rz;
        rr.rig.group.position.set(nx, 0.05, nz);
        rr.rig.group.rotation.y = -rr.angle;
        const legSwing = Math.sin(rr.angle * 16) * 0.55;
        rr.rig.legs.forEach((lg, li) => {
          lg.rotation.x = li % 2 === 0 ? legSwing : -legSwing;
        });
      });
    }

    if (!gameState.currentInterior && Math.hypot(actor.x - 18, actor.z + 214) < 120) {
      this.footballPlayers.forEach((fp) => {
        fp.phase += dt * 3.8;
        fp.rig.group.position.x = fp.baseX + Math.sin(fp.phase) * 1.4;
        fp.rig.group.position.z = fp.baseZ + Math.cos(fp.phase * 0.7) * 0.8;
        animateCharacterPose(fp.rig, 3.8, false, dt, 'walk');
      });
    }

    // 3. Adaptive LOD culling for distant street props on the doubled map
    const maxDetailDistSq = gameState.qualityMode === 'performance' ? 78 * 78 : 120 * 120;
    if (!gameState.currentInterior) {
      for (let i = 0; i < this.detailMeshes.length; i++) {
        const obj = this.detailMeshes[i];
        const dx = obj.position.x - actor.x;
        const dz = obj.position.z - actor.z;
        obj.visible = dx * dx + dz * dz < maxDetailDistSq;
      }
    }
  }

  private updateTraffic(dt: number) {
    if (gameState.worldZone !== 'mainland' && !gameState.smuggleRun.active) return;
    const actorPos = this.getCurrentPlayerActorPos();

    this.trafficCars.forEach((tc, idx) => {
      if (tc.destroyed) {
        tc.rebuildTimer -= dt;
        tc.smokeTimer -= dt;
        if (tc.smokeTimer <= 0) {
          tc.smokeTimer = 0.3;
          this.spawnDriftSmoke(tc.pos);
        }
        if (tc.rebuildTimer <= 0) {
          tc.destroyed = false;
          tc.hp = 100;
          tc.rig.bodyMat.color.setHex(tc.variant === 'taxi' ? 0xd99b16 : tc.colorHex);
          tc.rig.root.rotation.z = 0;
        }
        return;
      }
      if (tc.stopSignPause > 0) tc.stopSignPause -= dt;

      const distPlayer = tc.pos.distanceTo(actorPos);
      let blocked = distPlayer < 7.5 || tc.stopSignPause > 0;

      if (this.inVehicle && !this.activeBoat && !this.activePlane && !this.activeHeli && !this.activeSub && distPlayer < 3.4) {
        const pushDir = _vec3A.subVectors(this.carPos, tc.pos).setY(0).normalize();
        this.carPos.addScaledVector(pushDir, 1.4);
        if (Math.abs(this.carSpeed) > 26) {
          tc.hp -= 55;
          if (tc.hp <= 0) this.destroyTrafficCar(tc);
        }
        this.carSpeed *= 0.65;
        this.cameraShake = Math.max(this.cameraShake, 0.25);
        soundEngine.playCarHorn();
        blocked = true;
      }

      // Check car ahead in the exact same lane
      for (let j = 0; j < this.trafficCars.length; j++) {
        if (j === idx) continue;
        const other = this.trafficCars[j];
        if (other.axis === tc.axis && other.dirSign === tc.dirSign && Math.abs(other.laneCoord - tc.laneCoord) < 2) {
          const delta =
            tc.axis === 'ns'
              ? (other.pos.z - tc.pos.z) * tc.dirSign
              : (other.pos.x - tc.pos.x) * tc.dirSign;
          if (delta > 0 && delta < 11.5) {
            blocked = true;
            break;
          }
        }
      }

      // Obey 1980s Miami Red Lights & Stop Signs!
      if (!blocked) {
        for (let k = 0; k < this.intersections.length; k++) {
          const inter = this.intersections[k];
          if (tc.axis === 'ns') {
            if (Math.abs(tc.laneCoord - inter.x) > 9.5) continue;
            const distToLine = (inter.z - tc.pos.z) * tc.dirSign;
            if (distToLine > 7.5 && distToLine < 15.5) {
              if (inter.kind === 'signal') {
                const { nsState } = this.getIntersectionSignalState(inter);
                if (nsState === 'red' || nsState === 'yellow') {
                  blocked = true;
                  break;
                }
              } else if (inter.kind === 'stop' && tc.currentSpeed > 3) {
                tc.stopSignPause = 1.1;
                blocked = true;
                break;
              }
            }
          } else {
            if (Math.abs(tc.laneCoord - inter.z) > 9.5) continue;
            const distToLine = (inter.x - tc.pos.x) * tc.dirSign;
            if (distToLine > 8.5 && distToLine < 16.5) {
              if (inter.kind === 'signal') {
                const { ewState } = this.getIntersectionSignalState(inter);
                if (ewState === 'red' || ewState === 'yellow') {
                  blocked = true;
                  break;
                }
              } else if (inter.kind === 'stop' && tc.currentSpeed > 3) {
                tc.stopSignPause = 1.1;
                blocked = true;
                break;
              }
            }
          }
        }
      }

      const targetSpd = blocked ? 0 : tc.baseSpeed;
      tc.currentSpeed = THREE.MathUtils.damp(tc.currentSpeed, targetSpd, 7, dt);
      tc.rig.brakeLightMat.color.setHex(blocked ? 0xff4466 : 0x7f1d1d);

      if (tc.axis === 'ns') {
        tc.pos.z += tc.dirSign * tc.currentSpeed * dt;
        const maxZ = Math.abs(tc.laneCoord + 20) < 10 ? -160 : -105;
        if (tc.pos.z > 98) tc.pos.z = maxZ;
        if (tc.pos.z < maxZ) tc.pos.z = 98;
      } else {
        tc.pos.x += tc.dirSign * tc.currentSpeed * dt;
        if (tc.pos.x > 78) tc.pos.x = -120;
        if (tc.pos.x < -120) tc.pos.x = 78;
      }

      tc.rig.root.position.copy(tc.pos);
      tc.rig.allWheels.forEach((w) => {
        w.rotation.x += tc.currentSpeed * dt * 0.7;
      });
    });
  }

  private updateBoatsAndSmuggling(dt: number) {
    if (this.customsBumpCooldown > 0) this.customsBumpCooldown -= dt;

    // Ambient sailboats bobbing gently in Biscayne Bay
    this.ambientSailboats.forEach((sb) => {
      sb.mesh.position.y = -0.2 + Math.sin(this.waterUniforms.uTime.value * 2 + sb.phase) * 0.14;
      sb.mesh.rotation.z = Math.sin(this.waterUniforms.uTime.value * 1.4 + sb.phase) * 0.05;
    });

    // Idle bobbing & respawn timers for fleet boats, submarines, planes, helis, military 4x4s & tanks
    this.boats.forEach((b) => {
      if (b.respawnTimer > 0) {
        b.respawnTimer -= dt;
        if (b.respawnTimer <= 0) {
          b.hp = b.maxHp;
          b.pos.copy(b.dockPos);
          b.rig.root.position.copy(b.pos);
          b.rig.root.visible = true;
        }
      } else if (b !== this.activeBoat) {
        b.rig.root.position.y = -0.15 + Math.sin(this.waterUniforms.uTime.value * 2.4) * 0.09;
        b.rig.wakeMesh.visible = false;
      }
    });

    this.submarines.forEach((s) => {
      if (s.respawnTimer > 0) {
        s.respawnTimer -= dt;
        if (s.respawnTimer <= 0) {
          s.hp = s.maxHp;
          s.pos.copy(s.dockPos);
          s.rig.root.position.copy(s.pos);
          s.rig.root.visible = true;
        }
      } else if (s !== this.activeSub) {
        s.rig.root.position.y = -0.35 + Math.sin(this.waterUniforms.uTime.value * 1.9) * 0.07;
        s.rig.floodBeam.visible = false;
      }
    });

    this.planes.forEach((pl) => {
      if (pl.respawnTimer > 0) {
        pl.respawnTimer -= dt;
        if (pl.respawnTimer <= 0) {
          pl.hp = pl.maxHp;
          pl.pos.copy(pl.dockPos);
          pl.rig.root.position.copy(pl.pos);
          pl.rig.root.visible = true;
        }
      }
    });

    this.helis.forEach((h) => {
      if (h.respawnTimer > 0) {
        h.respawnTimer -= dt;
        if (h.respawnTimer <= 0) {
          h.hp = h.maxHp;
          h.pos.copy(h.dockPos);
          h.rig.root.position.copy(h.pos);
          h.rig.root.visible = true;
        }
      } else if (h !== this.activeHeli) {
        h.rig.mainRotor.rotation.y += dt * 1.6;
        h.rig.searchlightCone.visible = false;
      }
    });

    this.militaryVehicles.forEach((mv) => {
      if (mv.cooldown > 0) {
        mv.cooldown -= dt;
        if (mv.cooldown <= 0) {
          mv.hp = mv.maxHp;
          mv.pos.copy(mv.homePos);
          mv.rig.root.position.copy(mv.pos);
          mv.rig.root.visible = true;
        }
        return;
      }
      if (mv.patrolRadius > 0) {
        mv.patrolPhase += dt * 0.38;
        const nextX = mv.homePos.x + Math.cos(mv.patrolPhase) * mv.patrolRadius;
        const nextZ = mv.homePos.z + Math.sin(mv.patrolPhase) * mv.patrolRadius;
        mv.heading = Math.atan2(nextX - mv.pos.x, nextZ - mv.pos.z);
        mv.speed = mv.patrolRadius * 0.38;
        mv.pos.set(nextX, 0.05, nextZ);
        mv.rig.root.position.copy(mv.pos);
        mv.rig.root.rotation.y = mv.heading;
        mv.rig.allWheels.forEach((w) => {
          w.rotation.x += mv.speed * dt * 0.65;
        });
      }
    });

    this.tanks.forEach((tk) => {
      if (tk.cooldown > 0) {
        tk.cooldown -= dt;
        if (tk.cooldown <= 0) {
          tk.hp = tk.maxHp;
          tk.pos.copy(tk.homePos);
          tk.rig.root.position.copy(tk.pos);
          tk.rig.root.visible = true;
        }
      }
    });

    // Live Havana Smuggling Run Waypoints, USCG Customs Boat Pursuit & Arrival Check
    if (gameState.smuggleRun.active) {
      this.smuggleBeacon.visible = true;
      this.smuggleBeacon.rotation.y += dt * 2.2;
      gameState.smuggleRun.timeRemaining = Math.max(0, gameState.smuggleRun.timeRemaining - dt);

      const actor = this.getCurrentPlayerActorPos();
      const tc = gameState.smuggleRun.targetCoords;
      const dist = Math.hypot(actor.x - tc.x, actor.z - tc.z);

      // Update USCG Customs Cutter pursuit on sea runs
      if (this.customsBoat && gameState.smuggleRun.mode === 'sea_boat') {
        this.customsBoat.active = true;
        this.customsBoat.rig.root.visible = true;
        const target = this.activeBoat ? this.activeBoat.pos : actor;
        const dx = target.x - this.customsBoat.pos.x;
        const dz = target.z - this.customsBoat.pos.z;
        const cDist = Math.hypot(dx, dz);
        if (cDist > 1) {
          this.customsBoat.heading = Math.atan2(dx, dz);
          const chaseSpd = 29 + gameState.player.wantedLevel * 2.5;
          const nx = THREE.MathUtils.clamp(this.customsBoat.pos.x + (dx / cDist) * chaseSpd * dt, 122, 260);
          const nz = THREE.MathUtils.clamp(this.customsBoat.pos.z + (dz / cDist) * chaseSpd * dt, -180, 170);
          if (this.isWaterCoordinate(nx, nz)) {
            this.customsBoat.pos.x = nx;
            this.customsBoat.pos.z = nz;
          }
        }
        this.customsBoat.rig.root.position.set(
          this.customsBoat.pos.x,
          -0.12 + Math.sin(this.waterUniforms.uTime.value * 3.2) * 0.1,
          this.customsBoat.pos.z
        );
        this.customsBoat.rig.root.rotation.y = this.customsBoat.heading;
        this.customsBoat.rig.wakeMesh.visible = true;

        if (cDist < 8.5 && this.customsBumpCooldown <= 0) {
          this.customsBumpCooldown = 2.6;
          gameState.smuggleRun.purityBonus = Math.max(60, gameState.smuggleRun.purityBonus - 5);
          this.cameraShake = Math.max(this.cameraShake, 0.3);
          this.spawnExplosionParticles(this.customsBoat.pos.clone().add(new THREE.Vector3(0, 1.2, 0)), 0x38bdf8, 12);
          if (gameState.player.wantedLevel < 2 && !gameState.isPrecinctImmune()) {
            gameState.addWantedStars(1);
          }
          gameState.statusBanner = `USCG CUTTER INTERCEPTED! Cargo Purity ${gameState.smuggleRun.purityBonus}%`;
          gameState.notify();
        }
      }

      if (dist < 16 && gameState.smuggleRun.waypointsCleared + 1 < gameState.smuggleRun.totalWaypoints) {
        gameState.advanceSmuggleWaypoint();
        const nextTc = gameState.smuggleRun.targetCoords;
        this.smuggleBeacon.position.set(nextTc.x, 0, nextTc.z);
        this.spawnExplosionParticles(new THREE.Vector3(tc.x, 1.5, tc.z), 0x00f0ff, 22);
        soundEngine.playCasinoCard();
      } else if (dist < 14) {
        this.spawnExplosionParticles(new THREE.Vector3(tc.x, 1.5, tc.z), 0x00f0ff, 34);
        gameState.completeHavanaSmuggle();
        const arriveZone: 'cuba' | 'mainland' = actor.x > 200 ? 'cuba' : 'mainland';
        gameState.setWorldZone(arriveZone);
        if (this.mainlandGroup) this.mainlandGroup.visible = arriveZone === 'mainland';
        if (this.havanaGroup) this.havanaGroup.visible = arriveZone === 'cuba';
        this.smuggleBeacon.visible = false;
        if (this.customsBoat) {
          this.customsBoat.active = false;
          this.customsBoat.rig.root.visible = false;
        }
      } else if (gameState.smuggleRun.timeRemaining <= 0) {
        gameState.failHavanaSmuggle('Customs deadline expired');
        const curZone: 'cuba' | 'mainland' = actor.x > 200 ? 'cuba' : 'mainland';
        gameState.setWorldZone(curZone);
        if (this.mainlandGroup) this.mainlandGroup.visible = curZone === 'mainland';
        if (this.havanaGroup) this.havanaGroup.visible = curZone === 'cuba';
        this.smuggleBeacon.visible = false;
        if (this.customsBoat) {
          this.customsBoat.active = false;
          this.customsBoat.rig.root.visible = false;
        }
      }
    } else {
      this.smuggleBeacon.visible = false;
      if (this.customsBoat) {
        this.customsBoat.active = false;
        this.customsBoat.rig.root.visible = false;
      }
    }
  }

  private updatePolice(dt: number) {
    const wanted = gameState.isPrecinctImmune() ? 0 : gameState.player.wantedLevel;
    const indoors = gameState.currentInterior !== null;
    const targetPos = this.getCurrentPlayerActorPos();
    let officerThreateningArrest = false;

    if (this.hijackedCruiser && this.hijackedCruiserRespawnTimer > 0) {
      this.hijackedCruiserRespawnTimer -= dt;
      if (this.hijackedCruiserRespawnTimer <= 0) {
        this.hijackedCruiser.pos.copy(this.hijackedCruiserHome);
        this.hijackedCruiser.rig.root.position.copy(this.hijackedCruiserHome);
        this.hijackedCruiser = null;
      }
    }

    this.policeCruisers.forEach((cruiser) => {
      if (cruiser === this.hijackedCruiser) return;
      cruiser.sirenTime += dt * 9;

      if (wanted > 0 && !indoors) {
        cruiser.rig.beaconRedMat?.color.setHex(Math.sin(cruiser.sirenTime) > 0 ? 0xff3b3b : 0x450a0a);
        cruiser.rig.beaconBlueMat?.color.setHex(Math.cos(cruiser.sirenTime) > 0 ? 0x3b82f6 : 0x0f172a);

        _vec3A.subVectors(targetPos, cruiser.pos);
        const dist = _vec3A.length();
        const shouldDisembark =
          !this.activeBoat &&
          !this.activePlane &&
          !this.activeHeli &&
          !this.activeSub &&
          dist < 18 &&
          (!this.inVehicle || Math.abs(this.carSpeed) < 8);

        if (dist > 14 && !shouldDisembark) {
          if (dist > 34) {
            cruiser.officers.forEach((off) => {
              if (off.deployed) {
                off.deployed = false;
                off.rig.group.visible = false;
              }
            });
          }

          _vec3A.normalize();
          cruiser.heading = Math.atan2(_vec3A.x, _vec3A.z);
          const chaseSpeed = 21 + wanted * 3.5;
          cruiser.speed = chaseSpeed;
          const nextX = THREE.MathUtils.clamp(cruiser.pos.x + _vec3A.x * chaseSpeed * dt, -230, 118);
          const nextZ = THREE.MathUtils.clamp(cruiser.pos.z + _vec3A.z * chaseSpeed * dt, -165, 165);
          if (!this.isWaterCoordinate(nextX, nextZ)) {
            cruiser.pos.x = nextX;
            cruiser.pos.z = nextZ;
          }
          this.resolveBuildingCollisions(cruiser.pos, 1.5);
          cruiser.rig.root.position.copy(cruiser.pos);
          cruiser.rig.root.rotation.y = cruiser.heading;
          cruiser.rig.allWheels.forEach((w) => {
            w.rotation.x += chaseSpeed * dt * 0.7;
          });
        } else {
          cruiser.speed = 0;
          if (!this.activeBoat && !this.activePlane && !this.activeHeli && !this.activeSub) {
            cruiser.officers.forEach((off, idx) => {
              if (!off.deployed && off.respawnTimer <= 0 && off.health > 0) {
                off.deployed = true;
                const sideSign = idx === 0 ? -1 : 1;
                off.pos.set(
                  cruiser.pos.x + Math.cos(cruiser.heading) * 2.0 * sideSign,
                  0.05,
                  cruiser.pos.z - Math.sin(cruiser.heading) * 2.0 * sideSign
                );
                off.rig.group.position.copy(off.pos);
                off.rig.group.visible = true;
              }
            });
          }
        }
      } else {
        cruiser.rig.beaconRedMat?.color.setHex(0x7f1d1d);
        cruiser.rig.beaconBlueMat?.color.setHex(0x1e3a8a);
        cruiser.officers.forEach((off) => {
          if (off.deployed) {
            off.deployed = false;
            off.rig.group.visible = false;
          }
        });
      }

      cruiser.officers.forEach((off) => {
        if (off.respawnTimer > 0) {
          off.respawnTimer -= dt;
          if (off.respawnTimer <= 0) off.health = 55;
        }
        if (off.muzzleTimer > 0) {
          off.muzzleTimer -= dt;
          if (off.muzzleTimer <= 0) off.rig.muzzleFlash.visible = false;
        }

        if (!off.deployed || off.health <= 0 || indoors || wanted <= 0) return;

        _vec3B.subVectors(targetPos, off.pos);
        _vec3B.y = 0;
        const d = _vec3B.length();

        if (d > 0.01) {
          _vec3B.normalize();
          off.heading = Math.atan2(_vec3B.x, _vec3B.z);
          off.rig.group.rotation.y = off.heading;
        }

        let offSpeed = 0;
        if (d > 2.1) {
          offSpeed = 6.8 + wanted * 0.55;
          off.pos.addScaledVector(_vec3B, offSpeed * dt);
          this.resolveBuildingCollisions(off.pos, 0.5);
          off.rig.group.position.copy(off.pos);
        }

        const isAiming = d < 24;
        animateCharacterPose(off.rig, offSpeed, isAiming, dt);

        if ((!this.inVehicle && d < 2.7) || (this.inVehicle && Math.abs(this.carSpeed) < 5 && d < 4.4)) {
          officerThreateningArrest = true;
        } else if (d < 24 && d > 2.9) {
          off.fireCooldown -= dt;
          if (off.fireCooldown <= 0) {
            off.fireCooldown = Math.max(0.75, 1.65 - wanted * 0.15) + Math.random() * 0.4;
            off.muzzleTimer = 0.08;
            off.rig.muzzleFlash.visible = true;
            this.fireEnemyBullet(off.pos, targetPos, 7);
          }
        }
      });
    });

    const prevBusted = Math.round(gameState.bustedProgress);
    if (officerThreateningArrest && wanted > 0 && !indoors) {
      gameState.bustedProgress = Math.min(100, gameState.bustedProgress + 52 * dt);
      if (gameState.bustedProgress >= 100) {
        this.performBustedReset();
        return;
      }
    } else {
      gameState.bustedProgress = Math.max(0, gameState.bustedProgress - 38 * dt);
    }

    if (Math.round(gameState.bustedProgress) !== prevBusted) {
      gameState.notify();
    }

    if (this.helicopterMesh) {
      const airCustomsSpotter = gameState.smuggleRun.active && gameState.smuggleRun.mode === 'air_plane';
      if ((wanted >= 4 || airCustomsSpotter) && !indoors) {
        this.helicopterMesh.visible = true;
        _vec3C.set(targetPos.x + (airCustomsSpotter ? 8 : 0), Math.max(32, targetPos.y + 18), targetPos.z + (airCustomsSpotter ? 6 : 0));
        this.helicopterMesh.position.lerp(_vec3C, dt * 2);
        const rotor = this.helicopterMesh.getObjectByName('rotor');
        if (rotor) rotor.rotation.y += dt * 35;
        if (this.heliSpotlight) {
          this.heliSpotlight.target.position.copy(targetPos);
        }
      } else {
        this.helicopterMesh.visible = false;
      }
    }
  }

  private performBustedReset(reason?: string) {
    this.onTransitionEffect?.();
    gameState.handleBusted(reason);

    this.policeCruisers.forEach((c) => {
      c.officers.forEach((o) => {
        o.deployed = false;
        o.rig.group.visible = false;
        o.health = 55;
      });
    });

    this.inVehicle = false;
    this.activeBoat = null;
    this.activePlane = null;
    this.activeHeli = null;
    this.activeSub = null;
    this.activeTank = null;
    gameState.inPlane = false;
    gameState.inHeli = false;
    gameState.inSub = false;
    gameState.inTank = false;
    gameState.vehicleArmed = false;
    gameState.subDepth = 0;
    gameState.aircraftAltitude = 0;
    this.carSpeed = 0;
    this.carLateralSpeed = 0;

    // Book player inside walkable Metro-Dade Police Precinct Jail Cell / Drunk Tank!
    const precinct = this.interiors.police_station;
    if (precinct) {
      gameState.setWorldZone('mainland');
      if (this.mainlandGroup) this.mainlandGroup.visible = true;
      if (this.havanaGroup) this.havanaGroup.visible = false;
      gameState.currentInterior = 'police_station';
      gameState.interiorFloor = 1;
      this.syncInteriorFloorVisibility();
      const cellOffsetX = gameState.jail.mode === 'drunk_tank' ? -6.8 : 6.8;
      this.playerRig.group.visible = gameState.cameraMode !== 'first_person';
      this.playerPos.set(precinct.origin.x + cellOffsetX, 0.05, precinct.origin.z - 6.8);
      this.playerHeading = 0;
      if (gameState.cameraMode === 'first_person') {
        this.camYawOffset = 0;
        this.camPitchOffset = 0;
      }
      this.playerRig.group.position.copy(this.playerPos);
      this.playerRig.group.rotation.y = 0;
      this.carPos.set(-86, 0.05, 58);
      this.carRig.root.position.copy(this.carPos);
    } else {
      this.playerRig.group.visible = gameState.cameraMode !== 'first_person';
      this.playerPos.set(-98, 0.05, 49.8);
      this.playerRig.group.position.copy(this.playerPos);
    }
  }

  private updateGangsAndMission(dt: number) {
    const indoors = gameState.currentInterior !== null;
    const actorPos = this.getCurrentPlayerActorPos();

    // Rotate Fort Biscayne Watchtower searchlights
    this.watchtowers.forEach((wt, idx) => {
      wt.conePivot.rotation.y += dt * (idx % 2 === 0 ? 0.65 : -0.58);
    });

    // Animate Underwater Reef Marine Creatures & Respawn Salvage / Shipwrecks / Military Crates
    const tNow = this.waterUniforms.uTime.value;
    this.marineActors.forEach((ma) => {
      if (!ma.alive) {
        ma.respawnTimer -= dt;
        if (ma.respawnTimer <= 0) {
          ma.alive = true;
          ma.mesh.visible = true;
        }
        return;
      }
      const ang = tNow * ma.speed + ma.phase;
      const nx = ma.center.x + Math.cos(ang) * ma.radius;
      const nz = ma.center.z + Math.sin(ang) * ma.radius;
      ma.mesh.position.set(nx, ma.center.y + Math.sin(ang * 2) * 0.35, nz);
      ma.mesh.rotation.y = -ang;
    });

    this.shipwreckNodes.forEach((wr) => {
      if (wr.cooldown > 0) wr.cooldown = Math.max(0, wr.cooldown - dt);
    });

    this.salvageCrates.forEach((sc) => {
      if (sc.collected) {
        sc.respawnTimer -= dt;
        if (sc.respawnTimer <= 0) {
          sc.collected = false;
          sc.mesh.visible = true;
        }
      } else {
        sc.mesh.rotation.y += dt * 0.8;
      }
    });

    this.vhsPickups.forEach((vp) => {
      if (vp.collected) return;
      vp.mesh.rotation.y += dt * 1.6;
      vp.mesh.position.y = 1.05 + Math.sin(tNow * 2.8) * 0.16;
      if (!indoors && actorPos.distanceTo(vp.pos) < 3.4) {
        vp.collected = true;
        vp.mesh.visible = false;
        gameState.unlockVhsTape(vp.tapeId);
        soundEngine.playCasinoWin();
        this.spawnExplosionParticles(vp.pos.clone(), 0xec4899, 26);
      }
    });

    this.militaryCrates.forEach((mc) => {
      if (mc.cooldown > 0) mc.cooldown = Math.max(0, mc.cooldown - dt);
    });

    // Fort Biscayne Military Base Perimeter Trespass Check
    const inFort = !indoors && actorPos.x >= -236 && actorPos.x <= -145 && actorPos.z >= 45 && actorPos.z <= 165;
    const clearance = gameState.updateMilitaryClearanceFlag();
    gameState.militaryBase.trespassing = inFort;
    if (inFort && !clearance) {
      gameState.militaryBase.alarmActive = true;
      this.militaryAlarmTimer -= dt;
      if (this.militaryAlarmTimer <= 0) {
        this.militaryAlarmTimer = 4.6;
        soundEngine.playMilitaryAlarm();
      }
      if (gameState.player.wantedLevel < 4 && !gameState.isPrecinctImmune()) {
        gameState.addWantedStars(4 - gameState.player.wantedLevel);
        gameState.statusBanner = 'RESTRICTED ZONE: FORT BISCAYNE TRESPASS ALARM (4 ★)';
        gameState.notify();
      }
    } else if (!inFort) {
      gameState.militaryBase.alarmActive = false;
      this.militaryAlarmTimer = 0;
    }

    this.gangGuards.forEach((gg) => {
      if (gg.muzzleTimer > 0) {
        gg.muzzleTimer -= dt;
        if (gg.muzzleTimer <= 0) gg.rig.muzzleFlash.visible = false;
      }

      if (!gg.alive) {
        gg.respawnTimer -= dt;
        if (gg.respawnTimer <= 0) {
          gg.alive = true;
          gg.health = gg.faction === 'player' ? 85 : gg.faction === 'military' ? 105 : 65;
          gg.pos.copy(gg.homePos);
          gg.rig.group.position.copy(gg.pos);
          gg.rig.group.visible = true;
        }
        return;
      }

      const guardZone = gg.pos.x > 250 ? 'cuba' : 'mainland';
      if (indoors || (guardZone !== gameState.worldZone && !gameState.smuggleRun.active)) return;

      // Friendly Vice Syndicate Enforcers protect player turf & engage hostile gangs/cops
      if (gg.faction === 'player') {
        let nearestThreat: { pos: THREE.Vector3; onHit: () => void } | null = null;
        let bestDist = 26;

        for (let j = 0; j < this.gangGuards.length; j++) {
          const rival = this.gangGuards[j];
          if (!rival.alive || rival.faction === 'player' || rival.faction === 'military') continue;
          const dist = gg.pos.distanceTo(rival.pos);
          if (dist < bestDist) {
            bestDist = dist;
            nearestThreat = {
              pos: rival.pos,
              onHit: () => {
                rival.health -= 18;
                this.spawnExplosionParticles(rival.pos.clone().add(new THREE.Vector3(0, 1.1, 0)), 0xf472b6, 8);
                if (rival.health <= 0) this.handleHostileGangKill(rival);
              },
            };
          }
        }

        if (!nearestThreat && gameState.player.wantedLevel > 0) {
          for (let c = 0; c < this.policeCruisers.length; c++) {
            for (let o = 0; o < this.policeCruisers[c].officers.length; o++) {
              const off = this.policeCruisers[c].officers[o];
              if (!off.deployed || off.health <= 0) continue;
              const dist = gg.pos.distanceTo(off.pos);
              if (dist < bestDist) {
                bestDist = dist;
                nearestThreat = {
                  pos: off.pos,
                  onHit: () => {
                    off.health -= 15;
                    if (off.health <= 0) {
                      off.deployed = false;
                      off.rig.group.visible = false;
                      off.respawnTimer = 18;
                    }
                  },
                };
              }
            }
          }
        }

        if (nearestThreat) {
          _vec3A.subVectors(nearestThreat.pos, gg.pos).setY(0).normalize();
          gg.heading = Math.atan2(_vec3A.x, _vec3A.z);
          gg.rig.group.rotation.y = gg.heading;
          animateCharacterPose(gg.rig, 0, true, dt);

          gg.fireCooldown -= dt;
          if (gg.fireCooldown <= 0) {
            gg.fireCooldown = 1.05 + Math.random() * 0.4;
            gg.muzzleTimer = 0.08;
            gg.rig.muzzleFlash.visible = true;
            this.fireFriendlyBullet(gg.pos, nearestThreat.pos);
            nearestThreat.onHit();
          }
          return;
        }
      } else if (gg.faction === 'military') {
        const d = gg.pos.distanceTo(actorPos);
        if (!clearance && (inFort || gameState.player.wantedLevel >= 4) && d < 28) {
          _vec3A.subVectors(actorPos, gg.pos).setY(0).normalize();
          gg.heading = Math.atan2(_vec3A.x, _vec3A.z);
          gg.rig.group.rotation.y = gg.heading;
          animateCharacterPose(gg.rig, 0, true, dt);

          gg.fireCooldown -= dt;
          if (gg.fireCooldown <= 0) {
            gg.fireCooldown = 0.95 + Math.random() * 0.45;
            gg.muzzleTimer = 0.08;
            gg.rig.muzzleFlash.visible = true;
            this.fireEnemyBullet(gg.pos, actorPos, 9);
          }
          return;
        }
      } else {
        // Hostile Rival Gang AI
        const d = gg.pos.distanceTo(actorPos);
        if (d < 20) {
          _vec3A.subVectors(actorPos, gg.pos).setY(0).normalize();
          gg.heading = Math.atan2(_vec3A.x, _vec3A.z);
          gg.rig.group.rotation.y = gg.heading;
          animateCharacterPose(gg.rig, 0, true, dt);

          gg.fireCooldown -= dt;
          if (gg.fireCooldown <= 0) {
            gg.fireCooldown = 1.45 + Math.random() * 0.65;
            gg.muzzleTimer = 0.08;
            gg.rig.muzzleFlash.visible = true;
            this.fireEnemyBullet(gg.pos, actorPos, 6);
          }
          return;
        }
      }

      // Patrol loop near home turf
      gg.patrolTimer -= dt;
      if (gg.patrolTimer <= 0) {
        gg.patrolTimer = 2.5 + Math.random() * 3.0;
        if (gg.pos.distanceTo(gg.homePos) > 10) {
          gg.heading = Math.atan2(gg.homePos.x - gg.pos.x, gg.homePos.z - gg.pos.z);
        } else {
          gg.heading += (Math.random() - 0.5) * 2.4;
        }
      }
      const patrolSpd = 2.4;
      gg.pos.x += Math.sin(gg.heading) * patrolSpd * dt;
      gg.pos.z += Math.cos(gg.heading) * patrolSpd * dt;
      this.resolveBuildingCollisions(gg.pos, 0.55);
      gg.rig.group.position.copy(gg.pos);
      gg.rig.group.rotation.y = gg.heading;
      animateCharacterPose(gg.rig, patrolSpd, false, dt);
    });

    const mis = gameState.activeMission;
    if (mis && !mis.completed && mis.targetCoords && !indoors) {
      this.missionBeacon.rotation.y += dt * 1.5;
      const d = Math.hypot(actorPos.x - mis.targetCoords.x, actorPos.z - mis.targetCoords.z);
      if (d < 6.5) {
        gameState.completeMission(mis.id);
        this.syncMissionBeacon();
        this.spawnExplosionParticles(new THREE.Vector3(mis.targetCoords.x, 1, mis.targetCoords.z), 0xfbbf24, 28);
      }
    }
  }

  private snapBodyguardsToPlayer() {
    this.bodyguardActors.forEach((bg, idx) => {
      const offsetX = idx === 0 ? -2.1 : idx === 1 ? 2.1 : 0;
      const offsetZ = idx === 2 ? -2.8 : -1.8;
      bg.pos.set(this.playerPos.x + offsetX, this.playerPos.y, this.playerPos.z + offsetZ);
      bg.rig.group.position.copy(bg.pos);
    });
  }

  private updateBodyguards(dt: number) {
    if (this.bodyguardActors.length === 0) return;
    const indoors = gameState.currentInterior !== null;
    const ridingVehicle =
      this.inVehicle || this.activeBoat !== null || this.activePlane !== null || this.activeHeli !== null || this.activeSub !== null;

    this.bodyguardActors.forEach((bg, idx) => {
      if (bg.muzzleTimer > 0) {
        bg.muzzleTimer -= dt;
        if (bg.muzzleTimer <= 0) bg.rig.muzzleFlash.visible = false;
      }

      if (ridingVehicle) {
        bg.rig.group.visible = false;
        const actor = this.getCurrentPlayerActorPos();
        bg.pos.copy(actor);
        return;
      }

      bg.rig.group.visible = true;
      const formationAngle = this.playerHeading + (idx === 0 ? -2.2 : idx === 1 ? 2.2 : Math.PI);
      const formationDist = idx === 2 ? 2.8 : 2.3;
      const desiredX = this.playerPos.x + Math.sin(formationAngle) * formationDist;
      const desiredZ = this.playerPos.z + Math.cos(formationAngle) * formationDist;

      const distToSlot = Math.hypot(desiredX - bg.pos.x, desiredZ - bg.pos.z);
      if (distToSlot > 26) {
        bg.pos.set(desiredX, this.playerPos.y, desiredZ);
        bg.rig.group.position.copy(bg.pos);
      }

      // Engage nearby hostiles or police when outdoors
      let engaged = false;
      if (!indoors) {
        let bestTarget: { pos: THREE.Vector3; onHit: () => void } | null = null;
        let bestDist = 26;

        for (let j = 0; j < this.gangGuards.length; j++) {
          const rival = this.gangGuards[j];
          if (!rival.alive || rival.faction === 'player') continue;
          const d = bg.pos.distanceTo(rival.pos);
          if (d < bestDist) {
            bestDist = d;
            bestTarget = {
              pos: rival.pos,
              onHit: () => {
                rival.health -= bg.weaponType === 'shotgun' ? 28 : 20;
                this.spawnExplosionParticles(rival.pos.clone().add(new THREE.Vector3(0, 1.1, 0)), 0x38bdf8, 8);
                if (rival.health <= 0) this.handleHostileGangKill(rival);
              },
            };
          }
        }

        if (!bestTarget && gameState.player.wantedLevel > 0 && !gameState.isPrecinctImmune()) {
          for (let c = 0; c < this.policeCruisers.length; c++) {
            for (let o = 0; o < this.policeCruisers[c].officers.length; o++) {
              const off = this.policeCruisers[c].officers[o];
              if (!off.deployed || off.health <= 0) continue;
              const d = bg.pos.distanceTo(off.pos);
              if (d < bestDist) {
                bestDist = d;
                bestTarget = {
                  pos: off.pos,
                  onHit: () => {
                    off.health -= 22;
                    this.spawnExplosionParticles(off.pos.clone().add(new THREE.Vector3(0, 1.1, 0)), 0x38bdf8, 8);
                    if (off.health <= 0) {
                      off.deployed = false;
                      off.rig.group.visible = false;
                      off.respawnTimer = 18;
                      gameState.player.totalKills++;
                    }
                  },
                };
              }
            }
          }
        }

        if (bestTarget) {
          engaged = true;
          _vec3A.subVectors(bestTarget.pos, bg.pos).setY(0).normalize();
          bg.heading = Math.atan2(_vec3A.x, _vec3A.z);
          bg.rig.group.rotation.y = bg.heading;
          animateCharacterPose(bg.rig, 0, true, dt);

          bg.fireCooldown -= dt;
          if (bg.fireCooldown <= 0) {
            bg.fireCooldown = bg.weaponType === 'uzi' ? 0.45 : bg.weaponType === 'm16' ? 0.55 : 0.9;
            bg.muzzleTimer = 0.08;
            bg.rig.muzzleFlash.visible = true;
            this.fireFriendlyBullet(bg.pos, bestTarget.pos);
            bestTarget.onHit();
          }
        }
      }

      if (!engaged) {
        let moveSpd = 0;
        if (distToSlot > 0.65) {
          moveSpd = distToSlot > 6 ? 12.5 : 7.5;
          bg.heading = Math.atan2(desiredX - bg.pos.x, desiredZ - bg.pos.z);
          bg.pos.x += Math.sin(bg.heading) * moveSpd * dt;
          bg.pos.z += Math.cos(bg.heading) * moveSpd * dt;
          if (!indoors) this.resolveBuildingCollisions(bg.pos, 0.45);
          bg.pos.y = this.playerPos.y;
          bg.rig.group.position.copy(bg.pos);
          bg.rig.group.rotation.y = bg.heading;
        }
        animateCharacterPose(bg.rig, moveSpd, false, dt);
      }
    });
  }

  private updateCompanion(dt: number) {
    if (!this.companionActor) return;
    const comp = this.companionActor;
    const partner = gameState.getActiveCompanion();
    if (!partner) {
      this.syncCompanionActor();
      return;
    }

    const ridingVehicle =
      this.inVehicle ||
      this.activeBoat !== null ||
      this.activePlane !== null ||
      this.activeHeli !== null ||
      this.activeSub !== null ||
      this.activeTank !== null;

    comp.banterCooldown -= dt;
    if (comp.banterCooldown <= 0) {
      comp.banterCooldown = 20 + Math.random() * 14;
      if (gameState.player.wantedLevel >= 3) {
        gameState.companion.lastBanter = `${partner.name}: "Hit the gas, Tony! Metro's right behind us!"`;
      } else if (gameState.worldZone === 'cuba') {
        gameState.companion.lastBanter = `${partner.name}: "Sunset over the Malecón beats Wall Street every day."`;
      } else if (this.inVehicle && Math.abs(this.carSpeed) > 70) {
        gameState.companion.lastBanter = `${partner.name}: "Careful around the palms at ${Math.round(Math.abs(this.carSpeed))} MPH, mi amor!"`;
      } else if (gameState.currentInterior === 'babylon_club' || gameState.currentInterior === 'havana_salsa_club') {
        gameState.companion.lastBanter = `${partner.name}: "Order two rum daiquirís and hit the dance floor with me!"`;
      } else {
        gameState.companion.lastBanter = `${partner.name}: "Miami belongs to the two of us tonight, Tony."`;
      }
      gameState.notify();
    }

    if (ridingVehicle) {
      comp.rig.group.visible = false;
      comp.pos.copy(this.getCurrentPlayerActorPos());
      return;
    }

    comp.rig.group.visible = true;
    const indoors = gameState.currentInterior !== null;
    if (gameState.companion.followMode === 'wait') {
      const idlePose: MocapPoseCue =
        gameState.currentInterior === 'babylon_club' || gameState.currentInterior === 'havana_salsa_club' ? 'dance' : 'lean';
      animateCharacterPose(comp.rig, idlePose === 'dance' ? 2.4 : 0, false, dt, idlePose);
      return;
    }

    const angle = this.playerHeading + Math.PI * 0.72;
    const targetX = this.playerPos.x + Math.sin(angle) * 1.95;
    const targetZ = this.playerPos.z + Math.cos(angle) * 1.95;
    const dist = Math.hypot(targetX - comp.pos.x, targetZ - comp.pos.z);

    if (dist > 28) {
      comp.pos.set(targetX, this.playerPos.y, targetZ);
      comp.rig.group.position.copy(comp.pos);
    }

    let moveSpd = 0;
    if (dist > 0.55) {
      moveSpd = dist > 5.5 ? 11.2 : 6.4;
      comp.heading = Math.atan2(targetX - comp.pos.x, targetZ - comp.pos.z);
      comp.pos.x += Math.sin(comp.heading) * moveSpd * dt;
      comp.pos.z += Math.cos(comp.heading) * moveSpd * dt;
      if (!indoors) this.resolveBuildingCollisions(comp.pos, 0.42);
      comp.pos.y = this.playerPos.y;
      comp.rig.group.position.copy(comp.pos);
      comp.rig.group.rotation.y = comp.heading;
    } else {
      comp.heading = this.playerHeading;
      comp.rig.group.rotation.y = comp.heading;
    }

    const pose: MocapPoseCue = gameState.scuba.isDiving
      ? 'swim'
      : moveSpd > 0.2
      ? 'walk'
      : gameState.currentInterior === 'babylon_club' || gameState.currentInterior === 'havana_salsa_club'
      ? 'dance'
      : 'toast';
    animateCharacterPose(comp.rig, moveSpd > 0.2 ? moveSpd : pose === 'dance' ? 2.4 : 0, false, dt, pose);
  }

  private updateCivilians(dt: number) {
    if (gameState.currentInterior) {
      this.indoorNpcs.forEach((npc) => {
        animateCharacterPose(npc.rig, npc.isDancer ? 2.8 : 0, false, dt, npc.isDancer ? 'dance' : 'walk');
        if (npc.isDancer) {
          npc.rig.group.rotation.y += dt * 1.15;
        }
      });
      return;
    }

    this.civilians.forEach((civ) => {
      const civZone = civ.pos.x > 250 ? 'cuba' : 'mainland';
      if (civZone !== gameState.worldZone && !gameState.smuggleRun.active) return;
      if (civ.talkCooldown > 0) civ.talkCooldown -= dt;
      if (civ.gestureTimer && civ.gestureTimer > 0) {
        civ.gestureTimer -= dt;
        const toPlayerHeading = Math.atan2(this.playerPos.x - civ.pos.x, this.playerPos.z - civ.pos.z);
        civ.rig.group.rotation.y = toPlayerHeading;
        animateCharacterPose(civ.rig, 0, false, dt, civ.gestureCue || 'lean');
        return;
      }
      if (civ.fleeTimer > 0) {
        civ.fleeTimer -= dt;
      } else {
        civ.walkTimer -= dt;
        if (civ.walkTimer <= 0) {
          civ.walkTimer = 3 + Math.random() * 4;
          civ.heading += (Math.random() - 0.5) * 2.2;
        }
      }

      const spd = civ.fleeTimer > 0 ? 7.2 : civ.poseMode === 'nightlife' ? 1.85 : 2.1;
      const inHavana = civ.pos.x > 250;
      const nextX = THREE.MathUtils.clamp(
        civ.pos.x + Math.sin(civ.heading) * spd * dt,
        inHavana ? 280 : -132,
        inHavana ? 476 : 114
      );
      const nextZ = THREE.MathUtils.clamp(
        civ.pos.z + Math.cos(civ.heading) * spd * dt,
        inHavana ? -108 : -102,
        inHavana ? 148 : 134
      );
      if (!this.isWaterCoordinate(nextX, nextZ)) {
        civ.pos.x = nextX;
        civ.pos.z = nextZ;
      } else {
        civ.heading += Math.PI * 0.75;
      }
      if (this.resolveBuildingCollisions(civ.pos, 0.5)) {
        civ.heading += Math.PI * 0.75;
      }
      civ.rig.group.position.copy(civ.pos);
      civ.rig.group.rotation.y = civ.heading;
      animateCharacterPose(civ.rig, spd, false, dt, civ.fleeTimer > 0 ? 'walk' : civ.poseMode);
    });
  }

  private updateWeatherEffects(dt: number) {
    if (this.appliedWeather === 'storm' && this.rainPoints && !gameState.currentInterior) {
      const target = this.getCurrentPlayerActorPos();
      this.rainPoints.visible = true;
      this.rainPoints.position.set(target.x, 0, target.z);
      const posAttr = this.rainPoints.geometry.getAttribute('position') as THREE.BufferAttribute;
      for (let i = 0; i < posAttr.count; i++) {
        let y = posAttr.getY(i) - 34 * dt;
        if (y < 0) y = 34;
        posAttr.setY(i, y);
      }
      posAttr.needsUpdate = true;

      this.lightningTimer -= dt;
      if (this.lightningTimer <= 0) {
        this.lightningTimer = 4 + Math.random() * 7;
        this.dirLight.intensity = 3.2;
      } else {
        this.dirLight.intensity = THREE.MathUtils.damp(this.dirLight.intensity, 0.75, 5, dt);
      }
    } else if (this.rainPoints) {
      this.rainPoints.visible = false;
    }
  }

  private updateParticles(dt: number) {
    for (let i = this.bullets.length - 1; i >= 0; i--) {
      const b = this.bullets[i];
      b.life -= dt;
      if (b.life <= 0) {
        this.scene.remove(b.mesh);
        b.mesh.geometry.dispose();
        this.bullets.splice(i, 1);
      }
    }

    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.life -= dt;
      const posAttr = p.mesh.geometry.getAttribute('position') as THREE.BufferAttribute;
      for (let j = 0; j < posAttr.count; j++) {
        posAttr.setX(j, posAttr.getX(j) + p.velocities[j * 3] * dt);
        posAttr.setY(j, Math.max(0, posAttr.getY(j) + p.velocities[j * 3 + 1] * dt));
        posAttr.setZ(j, posAttr.getZ(j) + p.velocities[j * 3 + 2] * dt);
        p.velocities[j * 3 + 1] -= 9.8 * p.gravityScale * dt;
      }
      posAttr.needsUpdate = true;

      if (p.life <= 0) {
        this.scene.remove(p.mesh);
        p.mesh.geometry.dispose();
        this.particles.splice(i, 1);
      }
    }
  }

  private updateCameraFov(dt: number) {
    if (!this.camera) return;
    let targetFov = this.isPortrait ? 58 : 50;

    if (gameState.cameraMode === 'first_person') {
      targetFov = gameState.currentInterior
        ? this.isPortrait
          ? 70
          : 64
        : this.activePlane || this.activeHeli
        ? this.isPortrait
          ? 78
          : 72
        : this.isPortrait
        ? 74
        : 68;
    } else if (gameState.currentInterior) {
      targetFov = this.isPortrait ? 52 : 44;
    } else if (gameState.cameraMode === 'chase') {
      const speedRatio = this.inVehicle ? THREE.MathUtils.clamp(gameState.vehicleSpeed / 85, 0, 1) : 0;
      targetFov = (this.isPortrait ? 64 : 56) + speedRatio * 10;
    }

    const nextFov = dt >= 1 ? targetFov : THREE.MathUtils.damp(this.camera.fov, targetFov, 7, dt);
    if (Math.abs(nextFov - this.camera.fov) > 0.05) {
      this.camera.fov = nextFov;
      this.camera.updateProjectionMatrix();
    }
  }

  private updateCamera(dt: number) {
    this.updateCameraFov(dt);
    this.cameraShake = THREE.MathUtils.damp(this.cameraShake, 0, 10, dt);
    const shakeX = (Math.random() - 0.5) * this.cameraShake;
    const shakeY = (Math.random() - 0.5) * this.cameraShake;

    const shouldShowPlayer =
      !this.inVehicle && !this.activeTank && !this.activeBoat && !this.activePlane && !this.activeHeli && !this.activeSub && gameState.cameraMode !== 'first_person';
    if (this.playerRig.group.visible !== shouldShowPlayer) {
      this.playerRig.group.visible = shouldShowPlayer;
    }

    if (gameState.cameraMode === 'first_person') {
      const target = this.getCurrentPlayerActorPos();
      const heading = this.getCurrentPlayerHeading();
      const pitchOffset = THREE.MathUtils.clamp(-this.camPitchOffset * 0.08, -0.58, 0.68);
      const inCraft = this.inVehicle || this.activeTank || this.activeBoat || this.activePlane || this.activeHeli || this.activeSub;
      let lookYaw = inCraft ? heading + this.camYawOffset : this.camYawOffset;

      let eyeX = target.x + Math.sin(lookYaw) * 0.14;
      let eyeY = target.y + 1.64;
      let eyeZ = target.z + Math.cos(lookYaw) * 0.14;
      let cockpitPitch = 0;

      if (this.activeTank) {
        lookYaw = this.activeTank.turretHeading + this.camYawOffset;
        eyeX = target.x + Math.sin(lookYaw) * 0.52;
        eyeY = target.y + 2.25;
        eyeZ = target.z + Math.cos(lookYaw) * 0.52;
      } else if (this.activeHeli) {
        eyeX = target.x + Math.sin(heading) * 1.3;
        eyeY = target.y + 1.72;
        eyeZ = target.z + Math.cos(heading) * 1.3;
        cockpitPitch = -this.activeHeli.pitch * 0.7;
      } else if (this.activeSub) {
        eyeX = target.x + Math.sin(heading) * 1.5;
        eyeY = target.y + 1.62;
        eyeZ = target.z + Math.cos(heading) * 1.5;
      } else if (this.activePlane) {
        const cockpitUp = this.activePlane.kind === 'jet' ? 1.55 : this.activePlane.kind === 'military_jet' ? 1.35 : 1.25;
        eyeX = target.x + Math.sin(heading) * 1.15;
        eyeY = target.y + cockpitUp;
        eyeZ = target.z + Math.cos(heading) * 1.15;
        cockpitPitch = -this.activePlane.pitch * 0.65;
      } else if (this.activeBoat) {
        eyeX = target.x + Math.sin(heading) * 0.55;
        eyeY = target.y + 1.48;
        eyeZ = target.z + Math.cos(heading) * 0.55;
      } else if (this.inVehicle) {
        eyeX = target.x + Math.sin(heading) * 0.35;
        eyeY = target.y + 1.34;
        eyeZ = target.z + Math.cos(heading) * 0.35;
      }

      this.camera.position.set(eyeX + shakeX * 0.35, eyeY + shakeY * 0.35, eyeZ);
      const lookDist = 18;
      this.camera.lookAt(
        eyeX + Math.sin(lookYaw) * lookDist,
        eyeY + Math.tan(pitchOffset + cockpitPitch) * lookDist,
        eyeZ + Math.cos(lookYaw) * lookDist
      );
      return;
    }

    if (gameState.currentInterior) {
      const room = this.interiors[gameState.currentInterior];
      const floorBaseY = gameState.interiorFloor === 2 ? 6.6 : 0;
      const camX = THREE.MathUtils.lerp(this.playerPos.x, room.origin.x, 0.35);
      const camY = floorBaseY + (this.isPortrait ? 13.8 : 11.4) + this.camPitchOffset * 0.4;
      const camZ = this.playerPos.z + (this.isPortrait ? 12.5 : 10.5);

      this.camera.position.x = THREE.MathUtils.damp(this.camera.position.x, camX, 6.5, dt);
      this.camera.position.y = THREE.MathUtils.damp(this.camera.position.y, camY, 6.5, dt);
      this.camera.position.z = THREE.MathUtils.damp(this.camera.position.z, camZ, 6.5, dt);
      this.camera.lookAt(this.playerPos.x * 0.7 + room.origin.x * 0.3, floorBaseY + 1.0, this.playerPos.z - 1.2);
      return;
    }

    const mode = gameState.cameraMode;
    const target = this.getCurrentPlayerActorPos();
    const heading = this.getCurrentPlayerHeading();

    if (mode === 'chase') {
      const speedRatio = this.inVehicle ? THREE.MathUtils.clamp(gameState.vehicleSpeed / 85, 0, 1) : 0;
      const dist = (this.inVehicle ? 10.2 + speedRatio * 3.5 : 7.2) * (this.isPortrait ? 1.2 : 1.0);
      const height = (this.inVehicle ? 4.2 + speedRatio * 1.1 : 3.2) + this.camPitchOffset * 0.45;
      const yaw = heading + this.camYawOffset;

      const targetCamX = target.x - Math.sin(yaw) * dist;
      const targetCamZ = target.z - Math.cos(yaw) * dist;

      this.camera.position.x = THREE.MathUtils.damp(this.camera.position.x, targetCamX, 6.8, dt) + shakeX;
      this.camera.position.y = THREE.MathUtils.damp(this.camera.position.y, target.y + height, 6.8, dt) + shakeY;
      this.camera.position.z = THREE.MathUtils.damp(this.camera.position.z, targetCamZ, 6.8, dt);

      const lookFwd = this.inVehicle ? 5.5 : 2.5;
      this.camera.lookAt(
        target.x + Math.sin(heading) * lookFwd,
        target.y + 1.5,
        target.z + Math.cos(heading) * lookFwd
      );
      return;
    }

    if (mode === 'free') {
      const dist = this.freeCamDist * (this.isPortrait ? 1.15 : 1.0);
      const height = THREE.MathUtils.clamp(7.5 + this.camPitchOffset * 0.9, 2.5, 22);
      const angle = this.camYawOffset;

      const targetCamX = target.x + Math.sin(angle) * dist;
      const targetCamZ = target.z + Math.cos(angle) * dist;

      this.camera.position.x = THREE.MathUtils.damp(this.camera.position.x, targetCamX, 7.5, dt) + shakeX;
      this.camera.position.y = THREE.MathUtils.damp(this.camera.position.y, target.y + height, 7.5, dt) + shakeY;
      this.camera.position.z = THREE.MathUtils.damp(this.camera.position.z, targetCamZ, 7.5, dt);
      this.camera.lookAt(target.x, target.y + 1.4, target.z);
      return;
    }

    // Default: GTA Chinatown Wars High-Angle Dynamic Overhead Camera
    if (this.inVehicle) {
      const speedRatio = THREE.MathUtils.clamp(gameState.vehicleSpeed / 78, 0, 1);
      const baseHeight = this.isPortrait ? 24 : 20.5;
      const camHeight = baseHeight + speedRatio * 8.0 + this.camPitchOffset;
      const baseBack = this.isPortrait ? 16 : 13.5;
      const camDist = baseBack + speedRatio * 5.5;

      const lookAhead = speedRatio * 6.5;
      const lookX = target.x + Math.sin(heading) * lookAhead;
      const lookZ = target.z + Math.cos(heading) * lookAhead;

      const angle = -0.25 + this.camYawOffset;
      const targetCamX = target.x + Math.sin(angle) * (camDist * 0.45) - Math.sin(heading) * (camDist * 0.55);
      const targetCamZ = target.z + Math.cos(angle) * (camDist * 0.85) - Math.cos(heading) * (camDist * 0.35);

      this.camera.position.x = THREE.MathUtils.damp(this.camera.position.x, targetCamX, 5.2, dt) + shakeX;
      this.camera.position.y = THREE.MathUtils.damp(this.camera.position.y, camHeight, 5.2, dt) + shakeY;
      this.camera.position.z = THREE.MathUtils.damp(this.camera.position.z, targetCamZ, 5.2, dt);
      this.camera.lookAt(lookX, 0.8, lookZ);
    } else {
      const radius = this.isPortrait ? 18.5 : 15.5;
      const height = (this.isPortrait ? 21.5 : 18.5) + this.camPitchOffset;
      const angle = -0.35 + this.camYawOffset;
      const targetCamX = this.playerPos.x + Math.sin(angle) * radius;
      const targetCamZ = this.playerPos.z + Math.cos(angle) * radius;

      this.camera.position.x = THREE.MathUtils.damp(this.camera.position.x, targetCamX, 6.0, dt) + shakeX;
      this.camera.position.y = THREE.MathUtils.damp(this.camera.position.y, height, 6.0, dt) + shakeY;
      this.camera.position.z = THREE.MathUtils.damp(this.camera.position.z, targetCamZ, 6.0, dt);
      this.camera.lookAt(this.playerPos.x, 1.0, this.playerPos.z);
    }
  }

  private checkInteractions(dt: number) {
    const pulse = 1 + Math.sin(performance.now() * 0.005) * 0.08;
    this.doorways.forEach((d) => {
      d.ringMesh.scale.setScalar(pulse);
    });
    if (this.airCharterRing) this.airCharterRing.scale.setScalar(pulse);

    if (gameState.currentInterior) {
      const room = this.interiors[gameState.currentInterior];
      let nearestStation: InteriorSceneData['stations'][number] | null = null;
      let bestDist = 3.2;

      room.stations.forEach((st) => {
        if ((st.floor || 1) !== gameState.interiorFloor) return;
        st.marker.scale.setScalar(pulse);
        const d = Math.hypot(this.playerPos.x - st.position.x, this.playerPos.z - st.position.z);
        if (d < bestDist) {
          bestDist = d;
          nearestStation = st;
        }
      });

      this.activeStationAction = nearestStation;
      this.activeDoorway = null;
      this.nearbyTrafficCar = null;
      this.nearbyBoat = null;
      this.nearbyPlane = null;
      this.nearAirCharter = false;

      if (nearestStation) {
        const st = nearestStation as InteriorSceneData['stations'][number];
        const btnMap: Record<InteriorSceneData['stations'][number]['action'], string> = {
          exit: 'Exit',
          heal: 'Rest',
          casino: 'Play',
          poker: 'Poker',
          bank_heist: 'Heist',
          stocks: 'Trade',
          empire: 'Vault',
          gun_shop: 'Armory',
          car_dealer: 'Showroom',
          diner: 'Order',
          enforcement: 'Payoff',
          smuggle_sea: 'Havana',
          tip_performer: 'Tip',
          vip_lounge: 'VIP',
          bedroom: 'Suite',
          strip_club: 'Club',
          politics: 'Politics',
          bodyguards: 'Squad',
          fast_travel_miami: 'Miami',
          fast_travel_havana: 'Havana',
          dive_gear: 'Dive Gear',
          military_raid: 'Raid',
          side_business: 'Venture',
          wardrobe_boutique: 'Couture',
          floor_up: '2F Stairs',
          floor_down: '1F Stairs',
          bowling: 'Bowl',
          darts: 'Darts',
          roller_skate: 'Skate',
          gun_range: 'Range',
          race_bet: 'Race Bet',
          football_bet: 'Stadium',
          bar_drink: 'Drink',
          jail_desk: 'Precinct',
          tv_watch: 'Watch TV',
          hangar: 'Hangar Bay',
          cuba_palace: 'El Palacio',
        };
        this.emitContextAction({
          label: `${st.label} [E]`,
          buttonText: btnMap[st.action] || 'Open',
          kind: st.action === 'exit' ? 'exit_building' : 'station',
        });
      } else {
        this.emitContextAction(null);
      }
      return;
    }

    this.activeStationAction = null;
    const pos = this.getCurrentPlayerActorPos();
    const nearHavana = pos.distanceTo(new THREE.Vector3(-50, 0, 52)) < 18 || pos.distanceTo(new THREE.Vector3(318, 0, -24)) < 18;
    const nearMansion = pos.distanceTo(new THREE.Vector3(-64, 0, -154)) < 26;

    gameState.isNearSafehouse = nearHavana || nearMansion;
    gameState.isNearPayNSpray = nearHavana || pos.distanceTo(new THREE.Vector3(10, 0, -72)) < 18;

    this.activeDoorway = null;
    this.nearbyTrafficCar = null;
    this.nearbyPoliceCruiser = null;
    this.nearbyMilitaryVeh = null;
    this.nearbyTank = null;
    this.nearbyBoat = null;
    this.nearbyPlane = null;
    this.nearbyHeli = null;
    this.nearbySub = null;
    this.nearAirCharter = false;
    this.nearbyTalkNpc = null;
    this.nearbySalvage = null;
    this.nearbyShipwreck = null;
    this.nearbyMilitaryCrate = null;

    if (this.activeTank) {
      this.emitContextAction({
        label: `Exit ${this.activeTank.name} [E] · Fire Cannon [SPACE/F]`,
        buttonText: 'Exit',
        kind: 'raid',
      });
      return;
    }

    if (this.activeHeli) {
      if (this.activeHeli.pos.y < 2.2 && Math.abs(this.activeHeli.speed) < 15) {
        this.emitContextAction({
          label: `Exit ${this.activeHeli.name} [E]`,
          buttonText: 'Land',
          kind: 'vehicle',
        });
      } else {
        this.emitContextAction({
          label: '[Q] Climb · [Z] Descend · Hover < 7FT to Exit',
          buttonText: 'Heli',
          kind: 'vehicle',
        });
      }
      return;
    }

    if (this.activeSub) {
      if (this.activeSub.pos.y > -2.4) {
        this.emitContextAction({
          label: `Exit ${this.activeSub.name} [E]`,
          buttonText: 'Dock',
          kind: 'boat',
        });
      } else {
        this.emitContextAction({
          label: `Depth ${gameState.subDepth}M · [Q] Surface · [Z] Dive`,
          buttonText: 'Sub',
          kind: 'dive',
        });
      }
      return;
    }

    if (this.activeBoat) {
      const canDock =
        (this.activeBoat.pos.x < 146 && this.activeBoat.pos.z >= 64 && this.activeBoat.pos.z <= 108) ||
        (this.activeBoat.pos.x > 246 && this.activeBoat.pos.x < 282 && this.activeBoat.pos.z >= 52 && this.activeBoat.pos.z <= 85) ||
        this.activeBoat.pos.z < -130;
      if (canDock) {
        this.emitContextAction({
          label: 'Dock Boat [E] · Dive Overboard [F]',
          buttonText: 'Dock',
          kind: 'boat',
        });
      } else if (Math.abs(this.activeBoat.speed) < 15) {
        this.emitContextAction({
          label: 'Dive Overboard into Reef [F]',
          buttonText: 'Dive',
          kind: 'dive',
        });
      } else {
        this.emitContextAction(null);
      }
      return;
    }

    if (this.activePlane) {
      if (this.activePlane.pos.y < 1.8 && Math.abs(this.activePlane.speed) < 12) {
        this.emitContextAction({
          label: `Exit ${this.activePlane.name} [E]`,
          buttonText: 'Exit',
          kind: 'vehicle',
        });
      } else {
        this.emitContextAction({
          label: 'Land & Slow Below 12 MPH to Exit',
          buttonText: 'Air',
          kind: 'vehicle',
        });
      }
      return;
    }

    if (!this.inVehicle) {
      for (let i = 0; i < this.shipwreckNodes.length; i++) {
        const wr = this.shipwreckNodes[i];
        if (wr.cooldown <= 0 && Math.hypot(this.playerPos.x - wr.pos.x, this.playerPos.z - wr.pos.z) < 7.0 && this.playerPos.y < -3.0) {
          this.nearbyShipwreck = wr;
          break;
        }
      }

      if (!this.nearbyShipwreck) {
        for (let i = 0; i < this.salvageCrates.length; i++) {
          const sc = this.salvageCrates[i];
          if (!sc.collected && Math.hypot(this.playerPos.x - sc.pos.x, this.playerPos.z - sc.pos.z) < 4.2 && this.playerPos.y < -3.0) {
            this.nearbySalvage = sc;
            break;
          }
        }
      }

      if (!this.nearbySalvage && !this.nearbyShipwreck) {
        for (let i = 0; i < this.militaryCrates.length; i++) {
          const mc = this.militaryCrates[i];
          if (Math.hypot(this.playerPos.x - mc.pos.x, this.playerPos.z - mc.pos.z) < 4.0) {
            this.nearbyMilitaryCrate = mc;
            break;
          }
        }
      }

      if (this.playerPos.distanceTo(this.airCharterPos) < 4.0) {
        this.nearAirCharter = true;
      }

      if (!this.nearAirCharter && !this.nearbySalvage && !this.nearbyShipwreck && !this.nearbyMilitaryCrate) {
        let bestDoorDist = 3.6;
        for (let i = 0; i < this.doorways.length; i++) {
          const dw = this.doorways[i];
          const d = this.playerPos.distanceTo(dw.position);
          if (d < bestDoorDist) {
            bestDoorDist = d;
            this.activeDoorway = dw;
          }
        }
      }

      if (!this.activeDoorway && !this.nearAirCharter && !this.nearbySalvage && !this.nearbyShipwreck && !this.nearbyMilitaryCrate) {
        for (let i = 0; i < this.tanks.length; i++) {
          const tk = this.tanks[i];
          if (tk.cooldown <= 0 && this.playerPos.distanceTo(tk.pos) < 6.8) {
            this.nearbyTank = tk;
            break;
          }
        }
      }

      if (!this.activeDoorway && !this.nearAirCharter && !this.nearbyTank && !this.nearbySalvage && !this.nearbyShipwreck && !this.nearbyMilitaryCrate) {
        for (let i = 0; i < this.helis.length; i++) {
          if (this.helis[i].respawnTimer <= 0 && this.playerPos.distanceTo(this.helis[i].pos) < 8.5) {
            this.nearbyHeli = this.helis[i];
            break;
          }
        }
      }

      if (!this.activeDoorway && !this.nearAirCharter && !this.nearbyTank && !this.nearbyHeli && !this.nearbySalvage && !this.nearbyShipwreck && !this.nearbyMilitaryCrate) {
        for (let i = 0; i < this.submarines.length; i++) {
          if (this.submarines[i].respawnTimer <= 0 && this.playerPos.distanceTo(this.submarines[i].pos) < 9.5) {
            this.nearbySub = this.submarines[i];
            break;
          }
        }
      }

      if (!this.activeDoorway && !this.nearAirCharter && !this.nearbyTank && !this.nearbyHeli && !this.nearbySub && !this.nearbySalvage && !this.nearbyShipwreck && !this.nearbyMilitaryCrate) {
        for (let i = 0; i < this.planes.length; i++) {
          if (this.planes[i].respawnTimer <= 0 && this.playerPos.distanceTo(this.planes[i].pos) < 9.0) {
            this.nearbyPlane = this.planes[i];
            break;
          }
        }
      }

      if (!this.activeDoorway && !this.nearAirCharter && !this.nearbyTank && !this.nearbyHeli && !this.nearbySub && !this.nearbyPlane && !this.nearbySalvage && !this.nearbyShipwreck && !this.nearbyMilitaryCrate) {
        for (let i = 0; i < this.boats.length; i++) {
          if (this.boats[i].respawnTimer <= 0 && this.playerPos.distanceTo(this.boats[i].pos) < 8.5) {
            this.nearbyBoat = this.boats[i];
            break;
          }
        }
      }

      if (!this.activeDoorway && !this.nearAirCharter && !this.nearbyTank && !this.nearbyHeli && !this.nearbySub && !this.nearbyPlane && !this.nearbyBoat && !this.nearbySalvage && !this.nearbyShipwreck && !this.nearbyMilitaryCrate) {
        for (let i = 0; i < this.policeCruisers.length; i++) {
          const pc = this.policeCruisers[i];
          if (pc === this.hijackedCruiser || pc.respawnTimer > 0) continue;
          if (this.playerPos.distanceTo(pc.pos) < 5.5) {
            this.nearbyPoliceCruiser = pc;
            break;
          }
        }
      }

      if (!this.activeDoorway && !this.nearAirCharter && !this.nearbyTank && !this.nearbyHeli && !this.nearbySub && !this.nearbyPlane && !this.nearbyBoat && !this.nearbyPoliceCruiser && !this.nearbySalvage && !this.nearbyShipwreck && !this.nearbyMilitaryCrate) {
        for (let i = 0; i < this.militaryVehicles.length; i++) {
          const mv = this.militaryVehicles[i];
          if (mv.cooldown > 0) continue;
          if (this.playerPos.distanceTo(mv.pos) < 5.5) {
            this.nearbyMilitaryVeh = mv;
            break;
          }
        }
      }

      if (
        !this.activeDoorway &&
        !this.nearAirCharter &&
        !this.nearbyTank &&
        !this.nearbyHeli &&
        !this.nearbySub &&
        !this.nearbyPlane &&
        !this.nearbyBoat &&
        !this.nearbyPoliceCruiser &&
        !this.nearbyMilitaryVeh &&
        !this.nearbySalvage &&
        !this.nearbyShipwreck &&
        !this.nearbyMilitaryCrate &&
        this.playerPos.distanceTo(this.carPos) >= 6.0
      ) {
        let bestCarDist = 4.5;
        for (let i = 0; i < this.trafficCars.length; i++) {
          const tc = this.trafficCars[i];
          if (tc.destroyed) continue;
          const d = this.playerPos.distanceTo(tc.pos);
          if (d < bestCarDist) {
            bestCarDist = d;
            this.nearbyTrafficCar = tc;
          }
        }
      }

      if (
        !this.activeDoorway &&
        !this.nearAirCharter &&
        !this.nearbyTank &&
        !this.nearbyHeli &&
        !this.nearbySub &&
        !this.nearbyPlane &&
        !this.nearbyBoat &&
        !this.nearbyPoliceCruiser &&
        !this.nearbyMilitaryVeh &&
        !this.nearbyTrafficCar &&
        !this.nearbySalvage &&
        !this.nearbyShipwreck &&
        !this.nearbyMilitaryCrate &&
        this.playerPos.distanceTo(this.carPos) >= 6.0
      ) {
        let bestNpcDist = 3.2;
        for (let i = 0; i < this.civilians.length; i++) {
          const civ = this.civilians[i];
          if (civ.fleeTimer > 0) continue;
          const d = this.playerPos.distanceTo(civ.pos);
          if (d < bestNpcDist) {
            bestNpcDist = d;
            this.nearbyTalkNpc = civ;
          }
        }
      }
    }

    if (this.nearbyShipwreck) {
      this.emitContextAction({
        label: `Plunder ${this.nearbyShipwreck.name} [E]`,
        buttonText: 'Plunder',
        kind: 'dive',
      });
    } else if (this.nearbySalvage) {
      this.emitContextAction({
        label: `Collect ${this.nearbySalvage.label} [E]`,
        buttonText: 'Salvage',
        kind: 'dive',
      });
    } else if (this.nearbyMilitaryCrate) {
      this.emitContextAction({
        label: `Raid ${this.nearbyMilitaryCrate.label} [E]`,
        buttonText: 'Raid',
        kind: 'raid',
      });
    } else if (this.nearAirCharter) {
      this.emitContextAction({
        label: 'Havana Air Smuggling Charter [E]',
        buttonText: 'Havana',
        kind: 'station',
      });
    } else if (this.activeDoorway) {
      this.emitContextAction({
        label: `Enter ${this.activeDoorway.name} [E]`,
        buttonText: 'Enter',
        kind: 'enter_building',
      });
    } else if (this.nearbyTank) {
      this.emitContextAction({
        label: `Commandeer ${this.nearbyTank.name} [E]`,
        buttonText: 'Tank',
        kind: 'raid',
      });
    } else if (this.nearbyHeli) {
      this.emitContextAction({
        label: `Pilot ${this.nearbyHeli.name} [E]`,
        buttonText: 'Heli',
        kind: 'vehicle',
      });
    } else if (this.nearbySub) {
      this.emitContextAction({
        label: `Pilot ${this.nearbySub.name} [E]`,
        buttonText: 'Sub',
        kind: 'boat',
      });
    } else if (this.nearbyPlane) {
      this.emitContextAction({
        label: `Pilot ${this.nearbyPlane.name} [E]`,
        buttonText: 'Fly',
        kind: 'vehicle',
      });
    } else if (this.nearbyBoat) {
      this.emitContextAction({
        label: `Pilot ${this.nearbyBoat.name} [E]`,
        buttonText: 'Boat',
        kind: 'boat',
      });
    } else if (!this.inVehicle && this.nearbyPoliceCruiser) {
      this.emitContextAction({
        label: 'Hijack Metro Police Cruiser [E]',
        buttonText: 'Hijack',
        kind: 'vehicle',
      });
    } else if (!this.inVehicle && this.nearbyMilitaryVeh) {
      this.emitContextAction({
        label: `Hijack ${this.nearbyMilitaryVeh.name} [E]`,
        buttonText: 'Hijack',
        kind: 'raid',
      });
    } else if (!this.inVehicle && this.playerPos.distanceTo(this.carPos) < 6.0) {
      this.emitContextAction({
        label: `Drive ${gameState.currentVehicleName} [E]`,
        buttonText: 'Drive',
        kind: 'vehicle',
      });
    } else if (!this.inVehicle && this.nearbyTrafficCar) {
      this.emitContextAction({
        label: 'Hijack Street Vehicle [E]',
        buttonText: 'Hijack',
        kind: 'vehicle',
      });
    } else if (this.nearbyTalkNpc) {
      this.emitContextAction({
        label: `Talk to ${this.nearbyTalkNpc.npcName} (${this.nearbyTalkNpc.npcRole}) [E]`,
        buttonText: 'Talk',
        kind: 'talk',
      });
    } else if (!this.inVehicle && gameState.scuba.inWater) {
      this.emitContextAction({
        label: gameState.scuba.isDiving
          ? 'Dive Mode ([Q]/[Z] Depth · [F] Surface)'
          : 'Biscayne Bay Reef ([F] Scuba Dive)',
        buttonText: gameState.scuba.isDiving ? 'Surface' : 'Dive',
        kind: 'dive',
      });
    } else {
      this.emitContextAction(null);
    }

    void dt;
  }

  private emitContextAction(action: ContextActionInfo | null) {
    const key = action ? `${action.kind}:${action.label}:${action.buttonText}` : '';
    if (key !== this.lastContextKey) {
      this.lastContextKey = key;
      this.onContextActionChange?.(action);
    }
  }

  public fastTravelTo(x: number, z: number) {
    this.onTransitionEffect?.();
    if (gameState.currentInterior) {
      gameState.currentInterior = null;
      gameState.interiorFloor = 1;
    }
    const targetZone: 'cuba' | 'mainland' = x > 240 ? 'cuba' : 'mainland';
    gameState.setWorldZone(targetZone);
    if (this.mainlandGroup) this.mainlandGroup.visible = targetZone === 'mainland';
    if (this.havanaGroup) this.havanaGroup.visible = targetZone === 'cuba';

    this.activeBoat = null;
    this.activePlane = null;
    this.activeHeli = null;
    this.activeSub = null;
    this.activeTank = null;
    gameState.inBoat = false;
    gameState.inPlane = false;
    gameState.inHeli = false;
    gameState.inSub = false;
    gameState.inTank = false;
    gameState.vehicleArmed = false;
    gameState.subDepth = 0;
    gameState.aircraftAltitude = 0;
    this.playerRig.group.visible = !this.inVehicle && !this.activeTank && gameState.cameraMode !== 'first_person';

    if (this.inVehicle) {
      this.carPos.set(x, 0.05, z);
      this.resolveBuildingCollisions(this.carPos, 1.5);
      this.carRig.root.position.copy(this.carPos);
    } else {
      this.playerPos.set(x, 0.05, z);
      this.resolveBuildingCollisions(this.playerPos, 0.6);
      this.playerRig.group.position.copy(this.playerPos);
      this.snapBodyguardsToPlayer();
      this.snapCompanionToPlayer();
    }
    this.syncMissionBeacon();
    this.applyWeather(this.appliedWeather);
    if (!this.isSoftwareGl) {
      this.renderer.compile(this.scene, this.camera);
    }
  }

  public deployHangarAircraft(aircraftId: string, colorHex: string, spot: 'mia_apron' | 'runway_09' | 'havana_strip') {
    const coords =
      spot === 'runway_09'
        ? { x: -95, y: 0.05, z: 152, heading: Math.PI / 2 }
        : spot === 'havana_strip'
        ? { x: 342, y: 0.05, z: 112, heading: -Math.PI / 2 }
        : { x: -56, y: 0.05, z: 134, heading: Math.PI / 2 };

    const heliMap: Record<string, string> = {
      heli_vice: 'heli_star_island',
      heli_gunship: 'heli_fort_biscayne',
    };
    const planeMap: Record<string, string> = {
      plane_cessna: 'plane_cessna',
      plane_seaplane: 'plane_seaplane',
      plane_floatplane: 'plane_seaplane',
      plane_learjet: 'plane_learjet',
      plane_gulfstream: 'plane_learjet',
      plane_military_jet: 'plane_military_jet',
    };

    const heliTargetId = heliMap[aircraftId];
    const heli = heliTargetId ? this.helis.find((h) => h.id === heliTargetId) : undefined;
    if (heli) {
      heli.hp = heli.maxHp;
      heli.respawnTimer = 0;
      heli.pos.set(coords.x, 0.26, coords.z);
      heli.heading = coords.heading;
      heli.rig.root.position.copy(heli.pos);
      heli.rig.root.rotation.y = heli.heading;
      heli.rig.root.visible = true;
    } else {
      const planeTargetId = planeMap[aircraftId] || 'plane_cessna';
      const plane = this.planes.find((p) => p.id === planeTargetId);
      if (plane) {
        plane.hp = plane.maxHp;
        plane.respawnTimer = 0;
        plane.pos.set(coords.x, coords.y, coords.z);
        plane.heading = coords.heading;
        plane.rig.root.position.copy(plane.pos);
        plane.rig.root.rotation.y = plane.heading;
        plane.rig.root.visible = true;
        plane.rig.root.traverse((obj) => {
          if (obj instanceof THREE.Mesh && obj.material instanceof THREE.MeshStandardMaterial && obj.material.metalness < 0.65) {
            obj.material.color.set(colorHex);
          }
        });
      }
    }
    soundEngine.playCasinoWin();
  }

  public resprayCar(colorHex: number) {
    if (this.carRig) {
      this.carRig.bodyMat.color.setHex(colorHex);
    }
    this.playerCarHp = this.playerCarMaxHp;
    this.syncActiveVehicleHudState();
    gameState.player.wantedLevel = Math.max(0, gameState.player.wantedLevel - 2);
    soundEngine.updateSiren(gameState.player.wantedLevel);
    soundEngine.playCasinoWin();
    gameState.notify();
  }

  private onResize = () => {
    if (!this.container) return;
    const w = this.container.clientWidth;
    const h = Math.max(1, this.container.clientHeight);
    this.isPortrait = h > w;
    this.updateCameraFov(1);
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(w, h);
    this.composer?.setSize(w, h);
    this.bloomPass?.resolution.set(w, h);
  };

  private updateTrackingLighting() {
    if (!this.dirLight) return;
    let fx = 0;
    let fy = 0;
    let fz = 0;
    if (gameState.currentInterior && this.interiors[gameState.currentInterior]) {
      const origin = this.interiors[gameState.currentInterior].origin;
      fx = origin.x;
      fy = gameState.interiorFloor === 2 ? 6.6 : 0;
      fz = origin.z;
    } else {
      const pos = this.getCurrentPlayerActorPos();
      fx = pos.x;
      fy = pos.y;
      fz = pos.z;
    }

    // Snap orthographic shadow box center to shadow-map texel grid to prevent shimmer across Miami/Havana/Interiors
    const texelWorld = (84 * 2) / 2048;
    const sx = Math.round(fx / texelWorld) * texelWorld;
    const sz = Math.round(fz / texelWorld) * texelWorld;
    this.dirLight.target.position.set(sx, fy, sz);
    this.dirLight.position.set(sx + 52, fy + 94, sz - 38);

    if (this.rimLight) {
      this.rimLight.target.position.set(fx, fy + 1.0, fz);
      this.rimLight.position.set(fx - 42, fy + 26, fz + 48);
    }
  }

  private disposeObject3D(root: THREE.Object3D) {
    root.traverse((obj) => {
      if (obj instanceof THREE.Mesh || obj instanceof THREE.Line || obj instanceof THREE.Points) {
        obj.geometry?.dispose();
        const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
        mats.forEach((m) => {
          if (m) m.dispose();
        });
      }
    });
  }

  public dispose() {
    cancelAnimationFrame(this.frameId);
    clearTimeout(this.frameId);
    window.removeEventListener('resize', this.onResize);
    window.removeEventListener('keydown', this.onKeyDown);
    window.removeEventListener('keyup', this.onKeyUp);
    window.removeEventListener('blur', this.onWindowBlur);
    this.renderer?.domElement.removeEventListener('webglcontextlost', this.onContextLost);
    this.renderer?.domElement.removeEventListener('webglcontextrestored', this.onContextRestored);
    if (this.scene) {
      this.disposeObject3D(this.scene);
    }
    this.envRenderTarget?.dispose();
    this.envRenderTarget = null;
    this.extraDisposableTextures.forEach((t) => t.dispose());
    this.extraDisposableTextures = [];
    this.textures?.disposeAll();
    this.composer?.dispose();
    this.renderer.dispose();
  }
}
