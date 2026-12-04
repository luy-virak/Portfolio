import * as THREE from 'three';
import { AppMode, ControlKeyCode, ZoneId } from '@shared/types/portfolio';
import {
  BACK_BRANCH_WAYPOINTS,
  EXTRA_BUILDINGS,
  NPC_SEEDS,
  PLANET_RADIUS,
  POND_DIR,
  ROAD_WAYPOINTS,
  SOUTH_BRANCH_WAYPOINTS,
  ZONES,
} from '@/config/planet.config';
import { soundService } from '@/services/sound.service';
import {
  ChibiRig,
  createChibiRig,
  createGoldenRetrieverRig,
  GoldenRetrieverRig,
} from './buildCharacters';
import { buildLandmarks, BuiltLandmarks } from './buildLandmarks';
import { buildNature } from './buildNature';
import { createPlanetTextures, RoadNetwork } from './proceduralTextures';
import {
  latLonToDir,
  sampleSphericalChain,
  slerpDir,
  syncObjectOnSphere,
} from './sphereMath';
import { resolveSphereCollisions, SphereCollider } from './spherePhysics';

export interface BubbleElements {
  suv: HTMLDivElement | null;
  dog: HTMLDivElement | null;
  npc: HTMLDivElement | null;
}

export interface PlanetEngineCallbacks {
  onModeChange: (mode: AppMode) => void;
  onLocationChange: (label: string) => void;
  onShowInfoCard: (zoneId: ZoneId) => void;
  onHideInfoCard: () => void;
  onKeyStateChange: (code: ControlKeyCode, pressed: boolean) => void;
  onReady: () => void;
}

interface NpcRuntime {
  name: string;
  greeting: string;
  path: THREE.Vector3[];
  isLoop: boolean;
  progress: number;
  speed: number;
  dirSign: 1 | -1;
  rig: ChibiRig;
  dir: THREE.Vector3;
  forward: THREE.Vector3;
  phase: number;
  pauseTimer: number;
  lateralOffset: number;
}

export class PlanetEngine {
  private container: HTMLElement;
  private bubbles: BubbleElements;
  private callbacks: PlanetEngineCallbacks;

  private scene: THREE.Scene;
  private camera: THREE.PerspectiveCamera;
  private renderer: THREE.WebGLRenderer;
  private worldGroup: THREE.Group;
  private sunLight: THREE.DirectionalLight;
  private coolFill: THREE.DirectionalLight;

  private roads: RoadNetwork;
  private interactiveTargets: THREE.Object3D[] = [];
  private staticColliders: SphereCollider[] = [];
  private landmarks: BuiltLandmarks;

  private playerRig: ChibiRig;
  private dogRig: GoldenRetrieverRig;
  private npcs: NpcRuntime[];

  private appMode: AppMode = 'landing';
  private activeCardZoneId: ZoneId | null = null;
  private dismissedCardZoneId: ZoneId | null = null;
  private currentLocationLabel = 'About Me';

  private manualNpcGreet: NpcRuntime | null = null;
  private manualNpcTimer = 0;
  private suvClickTimer = 0;

  private playerState = {
    dir: ZONES.about.doorOffset.clone(),
    forward: new THREE.Vector3(0, 0, 1),
    jumpH: 0,
    jumpV: 0,
    wasAirborne: false,
    walkPhase: 0,
    lastStride: 0,
    isMoving: false,
    travelPath: [] as THREE.Vector3[],
    travelZoneId: null as ZoneId | null,
    stuckTimer: 0,
  };

  private joystick = { x: 0, y: 0 };

  private dogState = {
    dir: latLonToDir(0.18, -0.1),
    forward: new THREE.Vector3(1, 0, 0),
    target: latLonToDir(0.24, 0.08),
    phase: 0,
    pauseTimer: 0,
    barkTimer: 0,
  };

  private camState = {
    landingLon: -0.35,
    landingLat: 0.28,
    landingDist: 33.5,
    exploreYaw: 0,
    exploreDist: 16.5,
    currentPos: new THREE.Vector3(0, 9, 34),
    currentLook: new THREE.Vector3(0, 0, 0),
    currentUp: new THREE.Vector3(0, 1, 0),
    isDragging: false,
    dragPointerId: null as number | null,
    dragButton: 0,
    lastX: 0,
    lastY: 0,
    pointerDownX: 0,
    pointerDownY: 0,
    activeTouches: new Map<number, { x: number; y: number }>(),
    lastPinchDist: null as number | null,
  };

  private keys: Record<ControlKeyCode, boolean> = {
    KeyW: false,
    KeyA: false,
    KeyS: false,
    KeyD: false,
    Space: false,
  };

  private raycaster = new THREE.Raycaster();
  private pointerNdc = new THREE.Vector2();
  private projVec = new THREE.Vector3();

  private sunDesiredPos = new THREE.Vector3(19, 25, 22);
  private sunDesiredTarget = new THREE.Vector3(0, 0, 0);
  private sunCamRight = new THREE.Vector3();
  private sunCamUp = new THREE.Vector3();
  private sunCamForward = new THREE.Vector3();

  private rafId: number | null = null;
  private isDisposed = false;
  private lastTime = performance.now();
  private startTime = performance.now();
  private cleanupListeners: (() => void)[] = [];

  constructor(
    container: HTMLElement,
    bubbles: BubbleElements,
    callbacks: PlanetEngineCallbacks
  ) {
    this.container = container;
    this.bubbles = bubbles;
    this.callbacks = callbacks;

    // 1. Scene, Camera & Renderer (aspect-aware framing + smooth mobile GPU budget)
    this.scene = new THREE.Scene();
    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;
    const isMobileGpu =
      window.innerWidth < 1024 || window.matchMedia('(pointer: coarse)').matches;
    const initialMetrics = this.getResponsiveCamMetrics(width, height);
    this.camState.landingDist = initialMetrics.landingDist;
    this.camState.exploreDist = initialMetrics.exploreDist;

    this.camera = new THREE.PerspectiveCamera(initialMetrics.fov, width / height, 0.2, 200);
    this.camera.position.set(0, 8, initialMetrics.landingDist + 2);

    this.renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      powerPreference: 'high-performance',
    });
    this.renderer.setSize(width, height);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, isMobileGpu ? 1.5 : 2));
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.08;
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    container.innerHTML = '';
    container.appendChild(this.renderer.domElement);

    // 2. Sunlit Diorama Lighting
    const ambientLight = new THREE.AmbientLight(0xfff9ee, 0.36);
    this.scene.add(ambientLight);

    const hemiLight = new THREE.HemisphereLight(0xe4f4ff, 0x8b9b52, 1.18);
    this.scene.add(hemiLight);

    const shadowRes = isMobileGpu ? 1024 : 2048;
    this.sunLight = new THREE.DirectionalLight(0xfff5dc, 1.78);
    this.sunLight.position.set(19, 25, 22);
    this.sunLight.castShadow = true;
    this.sunLight.shadow.mapSize.width = shadowRes;
    this.sunLight.shadow.mapSize.height = shadowRes;
    this.sunLight.shadow.camera.near = 2;
    this.sunLight.shadow.camera.far = 70;
    const sc = 15;
    this.sunLight.shadow.camera.left = -sc;
    this.sunLight.shadow.camera.right = sc;
    this.sunLight.shadow.camera.top = sc;
    this.sunLight.shadow.camera.bottom = -sc;
    this.sunLight.shadow.bias = -0.0004;
    this.sunLight.shadow.normalBias = 0.025;
    this.scene.add(this.sunLight);
    this.scene.add(this.sunLight.target);

    this.coolFill = new THREE.DirectionalLight(0xb8dcfa, 0.58);
    this.coolFill.position.set(-22, -12, -16);
    this.scene.add(this.coolFill);

    this.worldGroup = new THREE.Group();
    this.scene.add(this.worldGroup);

    // 3. Global Dirt Path Network & Procedural Planet Mesh
    const mainLoopPoints = sampleSphericalChain(ROAD_WAYPOINTS, true, 28);
    const southBranchPoints = sampleSphericalChain(SOUTH_BRANCH_WAYPOINTS, false, 24);
    const backBranchPoints = sampleSphericalChain(BACK_BRANCH_WAYPOINTS, false, 24);
    const allRoadPoints = [...mainLoopPoints, ...southBranchPoints, ...backBranchPoints];
    this.roads = { mainLoopPoints, southBranchPoints, backBranchPoints, allRoadPoints };

    const planetTextures = createPlanetTextures(this.roads);
    const planetGeo = new THREE.SphereGeometry(PLANET_RADIUS, 96, 64);
    const planetMat = new THREE.MeshStandardMaterial({
      map: planetTextures.map,
      bumpMap: planetTextures.bumpMap,
      bumpScale: 0.13,
      roughness: 0.92,
      metalness: 0.0,
    });
    const planetMesh = new THREE.Mesh(planetGeo, planetMat);
    planetMesh.receiveShadow = true;
    this.worldGroup.add(planetMesh);

    // 4. Landmarks, Nature & Clear Zone Door Offsets
    this.landmarks = buildLandmarks(
      this.worldGroup,
      this.interactiveTargets,
      this.staticColliders
    );
    buildNature(this.worldGroup, this.roads.allRoadPoints, this.staticColliders);

    Object.values(ZONES).forEach((z) => {
      resolveSphereCollisions(z.doorOffset, 0.42, PLANET_RADIUS, this.staticColliders);
    });

    // 5. Player (Virak), Golden Retriever & 6 Walking Road NPCs
    this.playerRig = createChibiRig({
      shirtColor: 0x1d1e22,
      pantsColor: 0x2f3238,
      hairColor: 0x16171a,
      glasses: true,
      halo: true,
    });
    this.worldGroup.add(this.playerRig.root);

    this.playerState.forward
      .sub(
        this.playerState.dir
          .clone()
          .multiplyScalar(this.playerState.forward.dot(this.playerState.dir))
      )
      .normalize();
    resolveSphereCollisions(this.playerState.dir, 0.34, PLANET_RADIUS, this.staticColliders);

    this.dogRig = createGoldenRetrieverRig();
    this.worldGroup.add(this.dogRig.root);
    this.interactiveTargets.push(this.dogRig.root);
    resolveSphereCollisions(this.dogState.dir, 0.28, PLANET_RADIUS, this.staticColliders);

    this.npcs = NPC_SEEDS.map((cfg, idx) => {
      const rig = createChibiRig({
        shirtColor: cfg.shirtColor,
        pantsColor: cfg.pantsColor,
        hairColor: cfg.hairColor,
        glasses: Boolean(cfg.glasses),
        hatColor: cfg.hatColor ?? null,
        backpackColor: cfg.backpackColor ?? null,
      });
      rig.root.userData.npcIndex = idx;
      this.worldGroup.add(rig.root);
      this.interactiveTargets.push(rig.root);

      const path =
        cfg.route === 'main'
          ? this.roads.mainLoopPoints
          : cfg.route === 'south'
            ? this.roads.southBranchPoints
            : this.roads.backBranchPoints;
      const isLoop = cfg.route === 'main';
      const startIdx = Math.floor(cfg.progress * (path.length - 1));
      const dir = path[startIdx].clone();
      resolveSphereCollisions(dir, 0.34, PLANET_RADIUS, this.staticColliders);

      return {
        name: cfg.name,
        greeting: cfg.greeting,
        path,
        isLoop,
        progress: cfg.progress,
        speed: cfg.speed,
        dirSign: cfg.dirSign,
        rig,
        dir,
        forward: new THREE.Vector3(0, 0, 1),
        phase: idx * 1.1,
        pauseTimer: 0,
        lateralOffset: 0,
      };
    });

    // 6. Bind Controls & Start Loop
    this.bindEvents();
    this.startLoop();
  }

  private addTrackedListener<K extends keyof WindowEventMap>(
    target: Window,
    type: K,
    handler: (ev: WindowEventMap[K]) => void,
    options?: boolean | AddEventListenerOptions
  ): void;
  private addTrackedListener<K extends keyof HTMLElementEventMap>(
    target: HTMLElement,
    type: K,
    handler: (ev: HTMLElementEventMap[K]) => void,
    options?: boolean | AddEventListenerOptions
  ): void;
  private addTrackedListener(
    target: EventTarget,
    type: string,
    handler: EventListenerOrEventListenerObject,
    options?: boolean | AddEventListenerOptions
  ): void {
    target.addEventListener(type, handler, options);
    this.cleanupListeners.push(() => target.removeEventListener(type, handler, options));
  }

  private bindEvents(): void {
    const mapKey = (code: string): ControlKeyCode | null => {
      const arrowMap: Record<string, ControlKeyCode> = {
        ArrowUp: 'KeyW',
        ArrowDown: 'KeyS',
        ArrowLeft: 'KeyA',
        ArrowRight: 'KeyD',
      };
      const resolved = arrowMap[code] || code;
      if (resolved in this.keys) return resolved as ControlKeyCode;
      return null;
    };

    const isTypingTarget = (target: EventTarget | null) => {
      if (!(target instanceof HTMLElement)) return false;
      const tag = target.tagName.toLowerCase();
      return tag === 'input' || tag === 'textarea' || target.isContentEditable;
    };

    this.addTrackedListener(window, 'keydown', (e) => {
      soundService.unlock();
      if (this.appMode === 'scrapbook') {
        if (e.code === 'Escape') {
          soundService.playClick();
          this.setMode('explore');
        }
        return;
      }
      if (isTypingTarget(e.target)) return;

      const code = mapKey(e.code);
      if (code) {
        if (this.appMode === 'landing') this.setMode('explore');
        this.keys[code] = true;
        this.callbacks.onKeyStateChange(code, true);
        if (code === 'Space') {
          e.preventDefault();
          this.triggerJump();
        } else {
          this.playerState.travelPath = [];
          this.playerState.travelZoneId = null;
        }
      }
    });

    this.addTrackedListener(window, 'keyup', (e) => {
      const code = mapKey(e.code);
      if (code) {
        this.keys[code] = false;
        this.callbacks.onKeyStateChange(code, false);
      }
    });

    this.addTrackedListener(this.renderer.domElement, 'contextmenu', (e) => e.preventDefault());

    this.addTrackedListener(this.renderer.domElement, 'pointerdown', (e) => {
      soundService.unlock();
      if (e.pointerType === 'touch') {
        this.camState.activeTouches.set(e.pointerId, { x: e.clientX, y: e.clientY });
        if (this.camState.activeTouches.size === 2) {
          const pts = Array.from(this.camState.activeTouches.values());
          this.camState.lastPinchDist = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
          this.camState.isDragging = false;
          this.camState.dragPointerId = null;
          return;
        }
      }
      if (this.camState.dragPointerId !== null) return;
      this.camState.isDragging = true;
      this.camState.dragPointerId = e.pointerId;
      this.camState.dragButton = e.button;
      this.camState.lastX = e.clientX;
      this.camState.lastY = e.clientY;
      this.camState.pointerDownX = e.clientX;
      this.camState.pointerDownY = e.clientY;
    });

    this.addTrackedListener(window, 'pointermove', (e) => {
      if (this.appMode === 'scrapbook') return;

      // Two-finger pinch-to-zoom on mobile/iPad
      if (e.pointerType === 'touch' && this.camState.activeTouches.has(e.pointerId)) {
        this.camState.activeTouches.set(e.pointerId, { x: e.clientX, y: e.clientY });
        if (this.camState.activeTouches.size === 2) {
          const pts = Array.from(this.camState.activeTouches.values());
          const dist = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
          if (this.camState.lastPinchDist !== null) {
            const delta = this.camState.lastPinchDist - dist;
            if (this.appMode === 'landing') {
              this.camState.landingDist = Math.max(
                24,
                Math.min(58, this.camState.landingDist + delta * 0.08)
              );
            } else {
              this.camState.exploreDist = Math.max(
                13,
                Math.min(28, this.camState.exploreDist + delta * 0.05)
              );
            }
          }
          this.camState.lastPinchDist = dist;
          return;
        }
      }

      if (!this.camState.isDragging || e.pointerId !== this.camState.dragPointerId) return;
      const dx = e.clientX - this.camState.lastX;
      const dy = e.clientY - this.camState.lastY;
      this.camState.lastX = e.clientX;
      this.camState.lastY = e.clientY;

      if (this.appMode === 'landing') {
        this.camState.landingLon -= dx * 0.006;
        this.camState.landingLat = Math.max(
          -1.15,
          Math.min(1.15, this.camState.landingLat + dy * 0.006)
        );
      } else if (this.appMode === 'explore') {
        this.camState.exploreYaw -= dx * 0.0075;
      }
    });

    const handlePointerEnd = (e: PointerEvent) => {
      if (e.pointerType === 'touch') {
        this.camState.activeTouches.delete(e.pointerId);
        if (this.camState.activeTouches.size < 2) {
          this.camState.lastPinchDist = null;
        }
      }
      if (!this.camState.isDragging || e.pointerId !== this.camState.dragPointerId) return;
      this.camState.isDragging = false;
      this.camState.dragPointerId = null;

      const movedDist = Math.hypot(
        e.clientX - this.camState.pointerDownX,
        e.clientY - this.camState.pointerDownY
      );
      const tapSlop = e.pointerType === 'touch' ? 14 : 7;
      if (movedDist < tapSlop && this.appMode !== 'scrapbook' && e.button === 0) {
        const rect = this.renderer.domElement.getBoundingClientRect();
        this.pointerNdc.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
        this.pointerNdc.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
        this.raycaster.setFromCamera(this.pointerNdc, this.camera);
        const hits = this.raycaster.intersectObjects(this.interactiveTargets, true);
        if (hits.length > 0) {
          let cur: THREE.Object3D | null = hits[0].object;
          while (cur && cur.parent && cur.parent !== this.worldGroup) {
            cur = cur.parent;
          }
          if (cur?.userData?.zoneId) {
            soundService.playClick();
            this.travelToZone(cur.userData.zoneId as ZoneId);
          } else if (cur?.userData?.isDog) {
            soundService.playClick();
            soundService.playPuppyYip();
            this.dogState.barkTimer = 2.6;
          } else if (typeof cur?.userData?.npcIndex === 'number') {
            soundService.playClick();
            this.manualNpcGreet = this.npcs[cur.userData.npcIndex];
            this.manualNpcTimer = 3.2;
          } else if (cur?.userData?.isSuv) {
            soundService.playClick();
            this.suvClickTimer = 2.6;
          }
        }
      }
    };

    this.addTrackedListener(window, 'pointerup', handlePointerEnd);
    this.addTrackedListener(window, 'pointercancel', handlePointerEnd);

    this.addTrackedListener(
      this.renderer.domElement,
      'wheel',
      (e) => {
        if (this.appMode === 'scrapbook') return;
        if (this.appMode === 'landing') {
          this.camState.landingDist = Math.max(
            22,
            Math.min(54, this.camState.landingDist + e.deltaY * 0.015)
          );
        } else {
          this.camState.exploreDist = Math.max(
            12.5,
            Math.min(28, this.camState.exploreDist + e.deltaY * 0.012)
          );
        }
      },
      { passive: true }
    );

    const handleResize = () => {
      const width = this.container.clientWidth || window.innerWidth;
      const height = this.container.clientHeight || window.innerHeight;
      const metrics = this.getResponsiveCamMetrics(width, height);
      this.camera.fov = metrics.fov;
      this.camera.aspect = width / height;
      this.camera.updateProjectionMatrix();
      this.camState.landingDist = metrics.landingDist;
      this.camState.exploreDist = metrics.exploreDist;
      this.renderer.setSize(width, height);
    };

    this.addTrackedListener(window, 'resize', handleResize);
    this.addTrackedListener(window, 'orientationchange', handleResize);
  }

  private getResponsiveCamMetrics(
    width: number,
    height: number
  ): { fov: number; landingDist: number; exploreDist: number } {
    const aspect = width / Math.max(1, height);
    // Portrait phone (e.g. iPhone / Android)
    if (aspect < 0.72) {
      return {
        fov: 45,
        landingDist: Math.min(52, Math.round((33.5 / Math.max(0.58, aspect * 1.12)) * 10) / 10),
        exploreDist: 21.5,
      };
    }
    // Portrait tablet / iPad
    if (aspect < 1.0) {
      return {
        fov: 42,
        landingDist: 42.0,
        exploreDist: 19.0,
      };
    }
    // Compact landscape phone
    if (height < 500) {
      return {
        fov: 42,
        landingDist: 36.5,
        exploreDist: 17.5,
      };
    }
    // Desktop & landscape tablet
    return {
      fov: 38,
      landingDist: 33.5,
      exploreDist: 16.5,
    };
  }

  public setMode(nextMode: AppMode): void {
    this.appMode = nextMode;
    if (nextMode === 'landing') {
      this.activeCardZoneId = null;
      this.playerState.travelPath = [];
      this.playerState.travelZoneId = null;
      this.joystick.x = 0;
      this.joystick.y = 0;
      this.callbacks.onHideInfoCard();
    }
    this.callbacks.onModeChange(nextMode);
  }

  public dismissInfoCard(remember = true): void {
    if (remember && this.activeCardZoneId) {
      this.dismissedCardZoneId = this.activeCardZoneId;
    }
    this.activeCardZoneId = null;
    this.callbacks.onHideInfoCard();
  }

  public showInfoCard(zoneId: ZoneId): void {
    this.activeCardZoneId = zoneId;
    this.dismissedCardZoneId = null;
    this.callbacks.onShowInfoCard(zoneId);
  }

  private buildRoadPathTo(targetDir: THREE.Vector3): THREE.Vector3[] {
    const loop = this.roads.mainLoopPoints;
    const n = loop.length;
    if (n === 0) return [targetDir.clone()];

    let startIdx = 0;
    let bestStartDot = -Infinity;
    let endIdx = 0;
    let bestEndDot = -Infinity;

    for (let i = 0; i < n; i++) {
      const sd = loop[i].dot(this.playerState.dir);
      if (sd > bestStartDot) {
        bestStartDot = sd;
        startIdx = i;
      }
      const ed = loop[i].dot(targetDir);
      if (ed > bestEndDot) {
        bestEndDot = ed;
        endIdx = i;
      }
    }

    const cwSteps = (endIdx - startIdx + n) % n;
    const ccwSteps = (startIdx - endIdx + n) % n;
    const stepDir = cwSteps <= ccwSteps ? 1 : -1;
    const totalSteps = Math.min(cwSteps, ccwSteps);

    const path: THREE.Vector3[] = [];
    // If slightly off the road, first step smoothly onto the nearest road point
    if (this.playerState.dir.angleTo(loop[startIdx]) > 0.04) {
      path.push(loop[startIdx].clone());
    }

    // Follow every 2nd road point along the shorter arc of the dirt road loop
    for (let s = 2; s < totalSteps; s += 2) {
      const idx = (startIdx + stepDir * s + n) % n;
      path.push(loop[idx].clone());
    }

    path.push(targetDir.clone());
    return path;
  }

  public travelToZone(zoneId: ZoneId): void {
    const z = ZONES[zoneId];
    if (!z) return;
    if (this.appMode !== 'explore') this.setMode('explore');
    this.activeCardZoneId = null;
    this.dismissedCardZoneId = null;
    this.callbacks.onHideInfoCard();
    this.playerState.travelPath = this.buildRoadPathTo(z.doorOffset);
    this.playerState.travelZoneId = zoneId;
    this.playerState.stuckTimer = 0;
  }

  public setJoystickVector(x: number, y: number): void {
    soundService.unlock();
    this.joystick.x = x;
    this.joystick.y = y;
    if (Math.hypot(x, y) > 0.08) {
      if (this.appMode === 'landing') this.setMode('explore');
      this.playerState.travelPath = [];
      this.playerState.travelZoneId = null;
    }
  }

  public jump(): void {
    soundService.unlock();
    if (this.appMode === 'landing') this.setMode('explore');
    this.triggerJump();
  }

  public setVirtualKey(code: ControlKeyCode, pressed: boolean): void {
    soundService.unlock();
    if (pressed && this.appMode === 'landing') {
      this.setMode('explore');
    }
    this.keys[code] = pressed;
    this.callbacks.onKeyStateChange(code, pressed);
    if (pressed) {
      if (code === 'Space') {
        this.triggerJump();
      } else {
        this.playerState.travelPath = [];
        this.playerState.travelZoneId = null;
      }
    }
  }

  private triggerJump(): void {
    if (this.playerState.jumpH <= 0.01) {
      this.playerState.jumpV = 5.4;
      this.playerState.wasAirborne = true;
      soundService.playJump();
    }
  }

  private projectBubble(
    el: HTMLDivElement | null,
    worldPos: THREE.Vector3,
    shouldShow: boolean
  ): void {
    if (!el) return;
    if (!shouldShow || this.appMode === 'scrapbook') {
      el.classList.remove('visible');
      return;
    }
    const toCam = this.camera.position.clone().sub(worldPos);
    const normal = worldPos.clone().normalize();
    if (toCam.dot(normal) < 0) {
      el.classList.remove('visible');
      return;
    }
    this.projVec.copy(worldPos).project(this.camera);
    if (this.projVec.z > 1) {
      el.classList.remove('visible');
      return;
    }
    const x = (this.projVec.x * 0.5 + 0.5) * window.innerWidth;
    const y = (-this.projVec.y * 0.5 + 0.5) * window.innerHeight;
    el.style.left = `${x}px`;
    el.style.top = `${y}px`;
    el.classList.add('visible');
  }

  private updatePlayer(dt: number): void {
    const up = this.playerState.dir.clone().normalize();
    const camForward = new THREE.Vector3();
    this.camera.getWorldDirection(camForward);
    const tangFwd = camForward.sub(up.clone().multiplyScalar(camForward.dot(up)));
    if (tangFwd.lengthSq() < 1e-5) {
      tangFwd.copy(this.playerState.forward);
    } else {
      tangFwd.normalize();
    }
    const tangRight = new THREE.Vector3().crossVectors(tangFwd, up).normalize();

    const keyFwd = (this.keys.KeyW ? 1 : 0) - (this.keys.KeyS ? 1 : 0);
    const keyRight = (this.keys.KeyD ? 1 : 0) - (this.keys.KeyA ? 1 : 0);
    const joyMag = Math.hypot(this.joystick.x, this.joystick.y);
    const hasJoy = joyMag > 0.08;

    const inFwd = keyFwd !== 0 ? keyFwd : hasJoy ? -this.joystick.y : 0;
    const inRight = keyRight !== 0 ? keyRight : hasJoy ? this.joystick.x : 0;
    const inputMag = Math.hypot(inFwd, inRight);

    if (this.appMode === 'explore' && inputMag > 0.05) {
      const speedScale = keyFwd !== 0 || keyRight !== 0 ? 1 : Math.min(1, joyMag);
      const moveDir = tangFwd
        .clone()
        .multiplyScalar(inFwd)
        .addScaledVector(tangRight, inRight)
        .normalize();
      const angSpeed = 0.44 * speedScale;
      const rotAxis = new THREE.Vector3().crossVectors(up, moveDir).normalize();
      const qStep = new THREE.Quaternion().setFromAxisAngle(rotAxis, angSpeed * dt);
      this.playerState.dir.applyQuaternion(qStep).normalize();
      this.playerState.forward.lerp(moveDir, Math.min(1, dt * 12));
      this.playerState.forward
        .sub(
          this.playerState.dir
            .clone()
            .multiplyScalar(this.playerState.forward.dot(this.playerState.dir))
        )
        .normalize();
      this.playerState.isMoving = true;
    } else if (this.playerState.travelPath.length > 0) {
      const nextWaypoint = this.playerState.travelPath[0];
      const dot = Math.max(-1, Math.min(1, this.playerState.dir.dot(nextWaypoint)));
      const angDist = Math.acos(dot);
      const isFinalPoint = this.playerState.travelPath.length === 1;
      const arriveThreshold = isFinalPoint ? 0.04 : 0.065;

      if (angDist < arriveThreshold) {
        this.playerState.travelPath.shift();
        if (this.playerState.travelPath.length === 0) {
          this.playerState.dir.copy(nextWaypoint);
          const arrivedId = this.playerState.travelZoneId;
          this.playerState.travelZoneId = null;
          this.playerState.isMoving = false;
          if (arrivedId) this.showInfoCard(arrivedId);
        }
      } else {
        const prevDir = this.playerState.dir.clone();
        const stepAng = Math.min(angDist, dt * 0.78);
        const nextDir = slerpDir(this.playerState.dir, nextWaypoint, stepAng / angDist);
        const tangentStep = nextDir.clone().sub(this.playerState.dir);
        tangentStep.sub(
          this.playerState.dir.clone().multiplyScalar(tangentStep.dot(this.playerState.dir))
        );
        if (tangentStep.lengthSq() > 1e-8) {
          this.playerState.forward.lerp(tangentStep.normalize(), Math.min(1, dt * 14)).normalize();
        }
        this.playerState.dir.copy(nextDir);
        this.playerState.isMoving = true;

        // Only collide with static world obstacles (run smoothly through NPCs along the road)
        const hit = resolveSphereCollisions(
          this.playerState.dir,
          0.32,
          PLANET_RADIUS,
          this.staticColliders
        );
        if (hit) {
          const side = new THREE.Vector3()
            .crossVectors(this.playerState.dir, this.playerState.forward)
            .normalize();
          this.playerState.dir.addScaledVector(side, dt * 0.36).normalize();
          const progress =
            prevDir.angleTo(nextWaypoint) - this.playerState.dir.angleTo(nextWaypoint);
          this.playerState.stuckTimer = progress < 0.002 ? this.playerState.stuckTimer + dt : 0;
          if (this.playerState.stuckTimer > 1.5) {
            this.playerState.travelPath.shift();
            this.playerState.stuckTimer = 0;
          }
        }
      }
    } else {
      this.playerState.isMoving = false;
    }

    // Solid spherical collision against trees, bushes, buildings, pond, signs & SUV
    // (intentionally passes through NPCs when running along the road)
    resolveSphereCollisions(this.playerState.dir, 0.32, PLANET_RADIUS, this.staticColliders);
    this.playerState.forward.sub(
      this.playerState.dir
        .clone()
        .multiplyScalar(this.playerState.forward.dot(this.playerState.dir))
    );
    if (this.playerState.forward.lengthSq() > 1e-6) this.playerState.forward.normalize();

    // Jump physics + landing sound
    if (this.playerState.jumpH > 0 || this.playerState.jumpV > 0) {
      this.playerState.jumpH += this.playerState.jumpV * dt;
      this.playerState.jumpV -= 18.0 * dt;
      if (this.playerState.jumpH <= 0) {
        this.playerState.jumpH = 0;
        this.playerState.jumpV = 0;
        if (this.playerState.wasAirborne) {
          this.playerState.wasAirborne = false;
          soundService.playLand();
        }
      }
    }

    // Walk cycle + procedural footsteps
    if (this.playerState.isMoving && this.playerState.jumpH <= 0.02) {
      this.playerState.walkPhase += dt * 11.5;
      const stride = Math.floor(this.playerState.walkPhase / Math.PI);
      if (stride !== this.playerState.lastStride) {
        this.playerState.lastStride = stride;
        soundService.playFootstep(stride);
      }
      const swing = Math.sin(this.playerState.walkPhase) * 0.62;
      this.playerRig.leftLeg.rotation.x = swing;
      this.playerRig.rightLeg.rotation.x = -swing;
      this.playerRig.leftArm.rotation.x = -swing * 0.72;
      this.playerRig.rightArm.rotation.x = swing * 0.72;
      this.playerRig.bodyPivot.position.y = Math.abs(Math.sin(this.playerState.walkPhase)) * 0.045;
    } else {
      this.playerRig.leftLeg.rotation.x *= 0.84;
      this.playerRig.rightLeg.rotation.x *= 0.84;
      this.playerRig.leftArm.rotation.x *= 0.84;
      this.playerRig.rightArm.rotation.x *= 0.84;
      this.playerRig.bodyPivot.position.y *= 0.84;
    }

    syncObjectOnSphere(
      this.playerRig.root,
      this.playerState.dir,
      this.playerState.forward,
      PLANET_RADIUS,
      this.playerState.jumpH
    );

    // Update YOU'RE AT label & proximity info card
    if (this.appMode === 'explore') {
      const pPos = this.playerState.dir.clone().multiplyScalar(PLANET_RADIUS);
      const places: { id: string; label: string; dir: THREE.Vector3; isZone: boolean }[] = [
        { id: 'about', label: 'About Me', dir: ZONES.about.dir, isZone: true },
        { id: 'experience', label: 'Job Experience', dir: ZONES.experience.dir, isZone: true },
        { id: 'work', label: 'My Work', dir: ZONES.work.dir, isZone: true },
        { id: 'contact', label: 'Contact', dir: ZONES.contact.dir, isZone: true },
        { id: 'cafe', label: 'Brudus Café', dir: EXTRA_BUILDINGS.cafe.dir, isZone: false },
        {
          id: 'cottageNE',
          label: 'Hilltop House',
          dir: EXTRA_BUILDINGS.cottageNE.dir,
          isZone: false,
        },
        {
          id: 'cottageS',
          label: 'Meadow House',
          dir: EXTRA_BUILDINGS.cottageS.dir,
          isZone: false,
        },
        {
          id: 'cottageSB',
          label: 'Pinewood House',
          dir: EXTRA_BUILDINGS.cottageSB.dir,
          isZone: false,
        },
        { id: 'pond', label: 'Duck Pond', dir: POND_DIR, isZone: false },
      ];

      let nearest: (typeof places)[number] | null = null;
      let minD = Infinity;
      for (const pl of places) {
        const d = pPos.distanceTo(pl.dir.clone().multiplyScalar(PLANET_RADIUS));
        if (d < minD) {
          minD = d;
          nearest = pl;
        }
      }

      if (nearest && minD < 3.4) {
        if (this.currentLocationLabel !== nearest.label) {
          this.currentLocationLabel = nearest.label;
          this.callbacks.onLocationChange(nearest.label);
        }
        if (nearest.isZone && this.playerState.travelPath.length === 0 && minD < 2.65) {
          const zId = nearest.id as ZoneId;
          if (this.activeCardZoneId !== zId && this.dismissedCardZoneId !== zId) {
            this.showInfoCard(zId);
          }
        }
      } else {
        if (this.currentLocationLabel !== 'Pine Meadow') {
          this.currentLocationLabel = 'Pine Meadow';
          this.callbacks.onLocationChange('Pine Meadow');
        }
        if (this.activeCardZoneId && this.playerState.travelPath.length === 0) {
          const curZonePos = ZONES[this.activeCardZoneId].dir
            .clone()
            .multiplyScalar(PLANET_RADIUS);
          if (pPos.distanceTo(curZonePos) > 3.8) {
            this.activeCardZoneId = null;
            this.callbacks.onHideInfoCard();
          }
        }
        if (this.dismissedCardZoneId) {
          const disPos = ZONES[this.dismissedCardZoneId].dir
            .clone()
            .multiplyScalar(PLANET_RADIUS);
          if (pPos.distanceTo(disPos) > 3.8) this.dismissedCardZoneId = null;
        }
      }
    }
  }

  private updateDog(dt: number, elapsed: number): void {
    if (this.dogState.barkTimer > 0) this.dogState.barkTimer -= dt;

    if (this.dogState.pauseTimer > 0) {
      this.dogState.pauseTimer -= dt;
      this.dogRig.legs.forEach((l) => {
        l.rotation.x *= 0.85;
      });
    } else {
      const dot = Math.max(-1, Math.min(1, this.dogState.dir.dot(this.dogState.target)));
      const angDist = Math.acos(dot);
      if (angDist < 0.05) {
        this.dogState.pauseTimer = 1.4 + Math.random() * 2.2;
        const pick =
          this.roads.allRoadPoints[Math.floor(Math.random() * this.roads.allRoadPoints.length)];
        this.dogState.target.copy(pick);
      } else {
        const step = Math.min(angDist, dt * 0.28);
        const nextDir = slerpDir(this.dogState.dir, this.dogState.target, step / angDist);
        const tang = nextDir.clone().sub(this.dogState.dir);
        tang.sub(this.dogState.dir.clone().multiplyScalar(tang.dot(this.dogState.dir)));
        if (tang.lengthSq() > 1e-8) {
          this.dogState.forward.lerp(tang.normalize(), Math.min(1, dt * 8)).normalize();
        }
        this.dogState.dir.copy(nextDir);

        this.dogState.phase += dt * 11;
        const sw = Math.sin(this.dogState.phase) * 0.55;
        this.dogRig.legs[0].rotation.x = sw;
        this.dogRig.legs[1].rotation.x = -sw;
        this.dogRig.legs[2].rotation.x = -sw;
        this.dogRig.legs[3].rotation.x = sw;
      }
    }

    this.dogRig.tailPivot.rotation.y =
      Math.sin(elapsed * (this.dogState.barkTimer > 0 ? 18 : 10)) * 0.45;

    const dynamicForDog: SphereCollider[] = [
      { dir: this.playerState.dir, r: 0.32 },
      ...this.npcs.map((n) => ({ dir: n.dir, r: 0.34 })),
    ];
    resolveSphereCollisions(
      this.dogState.dir,
      0.28,
      PLANET_RADIUS,
      this.staticColliders,
      dynamicForDog
    );
    this.dogState.forward.sub(
      this.dogState.dir.clone().multiplyScalar(this.dogState.forward.dot(this.dogState.dir))
    );
    if (this.dogState.forward.lengthSq() > 1e-6) this.dogState.forward.normalize();
    syncObjectOnSphere(
      this.dogRig.root,
      this.dogState.dir,
      this.dogState.forward,
      PLANET_RADIUS,
      0
    );

    const pPos = this.playerState.dir.clone().multiplyScalar(PLANET_RADIUS);
    const dPos = this.dogState.dir.clone().multiplyScalar(PLANET_RADIUS);
    const showDogBubble =
      this.dogState.barkTimer > 0 ||
      (this.appMode === 'explore' && pPos.distanceTo(dPos) < 2.2);
    this.projectBubble(
      this.bubbles.dog,
      this.dogState.dir.clone().multiplyScalar(PLANET_RADIUS + 0.92),
      showDogBubble
    );
  }

  private updateNpcs(dt: number): void {
    const pPos = this.playerState.dir.clone().multiplyScalar(PLANET_RADIUS);
    let activeBubbleNpc: NpcRuntime | null = null;

    if (this.manualNpcTimer > 0) {
      this.manualNpcTimer -= dt;
      activeBubbleNpc = this.manualNpcGreet;
    }

    for (let idx = 0; idx < this.npcs.length; idx++) {
      const npc = this.npcs[idx];
      const len = npc.path.length;
      const npcWorldPos = npc.dir.clone().multiplyScalar(PLANET_RADIUS);

      const toPlayer = pPos.clone().sub(npcWorldPos);
      const playerDist = toPlayer.length();
      const playerAhead = playerDist < 0.96 && toPlayer.normalize().dot(npc.forward) > 0.25;

      if (npc.pauseTimer > 0 || playerAhead) {
        if (npc.pauseTimer > 0) npc.pauseTimer -= dt;
        npc.rig.leftLeg.rotation.x *= 0.85;
        npc.rig.rightLeg.rotation.x *= 0.85;
        npc.rig.leftArm.rotation.x *= 0.85;
        npc.rig.rightArm.rotation.x *= 0.85;

        if (playerAhead && playerDist > 0.05) {
          const lookDir = pPos.clone().sub(npcWorldPos);
          lookDir.sub(npc.dir.clone().multiplyScalar(lookDir.dot(npc.dir)));
          if (lookDir.lengthSq() > 1e-6) {
            npc.forward.lerp(lookDir.normalize(), Math.min(1, dt * 6)).normalize();
          }
        }
      } else {
        npc.progress += npc.speed * npc.dirSign * dt;
        if (npc.isLoop) {
          if (npc.progress >= 1) npc.progress -= 1;
          if (npc.progress < 0) npc.progress += 1;
        } else {
          if (npc.progress >= 1) {
            npc.progress = 1;
            npc.dirSign = -1;
            npc.pauseTimer = 1.6;
          } else if (npc.progress <= 0) {
            npc.progress = 0;
            npc.dirSign = 1;
            npc.pauseTimer = 1.6;
          }
        }

        const fIdx = npc.progress * (len - 1);
        const i0 = Math.floor(fIdx);
        const i1 = npc.isLoop ? (i0 + 1) % len : Math.min(len - 1, i0 + 1);
        const frac = fIdx - i0;
        const baseDir = slerpDir(npc.path[i0], npc.path[i1], frac);
        const tang = baseDir.clone().sub(npc.dir);
        tang.sub(npc.dir.clone().multiplyScalar(tang.dot(npc.dir)));
        if (tang.lengthSq() > 1e-8) {
          npc.forward.lerp(tang.normalize(), Math.min(1, dt * 8)).normalize();
        }

        let desiredLat = 0;
        const rightVec = npc.dir.clone().cross(npc.forward).normalize();
        for (let j = 0; j < this.npcs.length; j++) {
          if (j === idx) continue;
          const otherPos = this.npcs[j].dir.clone().multiplyScalar(PLANET_RADIUS);
          const diff = otherPos.clone().sub(npcWorldPos);
          if (diff.length() < 1.35) {
            const side = diff.dot(rightVec) >= 0 ? -1 : 1;
            desiredLat = side * 0.055;
            break;
          }
        }
        npc.lateralOffset += (desiredLat - npc.lateralOffset) * Math.min(1, dt * 5);

        const targetDir = baseDir.clone().addScaledVector(rightVec, npc.lateralOffset).normalize();
        npc.dir.lerp(targetDir, Math.min(1, dt * 10)).normalize();

        npc.phase += dt * 9.5;
        const swing = Math.sin(npc.phase) * 0.55;
        npc.rig.leftLeg.rotation.x = swing;
        npc.rig.rightLeg.rotation.x = -swing;
        npc.rig.leftArm.rotation.x = -swing * 0.65;
        npc.rig.rightArm.rotation.x = swing * 0.65;
      }

      // Enforce solid collision against static world objects & other NPCs
      // (allow player to run smoothly through NPCs on the road)
      const dynamicForNpc: SphereCollider[] = [];
      for (let j = 0; j < this.npcs.length; j++) {
        if (j !== idx) dynamicForNpc.push({ dir: this.npcs[j].dir, r: 0.34 });
      }
      resolveSphereCollisions(npc.dir, 0.34, PLANET_RADIUS, this.staticColliders, dynamicForNpc);
      npc.forward.sub(npc.dir.clone().multiplyScalar(npc.forward.dot(npc.dir)));
      if (npc.forward.lengthSq() > 1e-6) npc.forward.normalize();

      syncObjectOnSphere(npc.rig.root, npc.dir, npc.forward, PLANET_RADIUS, 0);

      if (!activeBubbleNpc && this.appMode === 'explore') {
        const dist = pPos.distanceTo(npc.dir.clone().multiplyScalar(PLANET_RADIUS));
        if (dist < 2.2) {
          activeBubbleNpc = npc;
        }
      }
    }

    if (activeBubbleNpc && this.bubbles.npc) {
      this.bubbles.npc.textContent = activeBubbleNpc.greeting;
      const bPos = activeBubbleNpc.dir.clone().multiplyScalar(PLANET_RADIUS + 1.48);
      this.projectBubble(this.bubbles.npc, bPos, true);
    } else if (this.bubbles.npc) {
      this.bubbles.npc.classList.remove('visible');
    }
  }

  private updateAmbientWorld(dt: number, elapsed: number): void {
    for (const p of this.landmarks.smokePuffs) {
      const cycle = (elapsed * 0.35 + p.offset) % 1;
      p.mesh.position.y = 2.15 + cycle * 1.15;
      p.mesh.position.x = p.baseX + Math.sin(elapsed * 1.8 + p.offset * 8) * 0.08 * cycle;
      p.mesh.scale.setScalar(0.75 + cycle * 0.95);
      p.mesh.material.opacity = (1 - cycle) * 0.72;
    }

    this.landmarks.pondDuck.position.y = 0.19 + Math.sin(elapsed * 2.6) * 0.02;
    this.landmarks.pondDuck.rotation.y = Math.sin(elapsed * 0.7) * 0.45;
    this.landmarks.schoolFlag.rotation.y = Math.sin(elapsed * 4.2) * 0.18;

    if (this.suvClickTimer > 0) this.suvClickTimer -= dt;
    const suvPos = this.landmarks.suvGroup.position.clone();
    const pPos = this.playerState.dir.clone().multiplyScalar(PLANET_RADIUS);
    const showSuv =
      this.suvClickTimer > 0 || (this.appMode === 'explore' && pPos.distanceTo(suvPos) < 2.15);
    const bubblePos = suvPos.clone().normalize().multiplyScalar(PLANET_RADIUS + 1.15);
    this.projectBubble(this.bubbles.suv, bubblePos, showSuv);
  }

  private updateCamera(dt: number): void {
    const desiredPos = new THREE.Vector3();
    const desiredLook = new THREE.Vector3();
    const desiredUp = new THREE.Vector3(0, 1, 0);

    if (this.appMode === 'landing') {
      if (!this.camState.isDragging) {
        this.camState.landingLon += dt * 0.14;
      }
      const dir = latLonToDir(this.camState.landingLat, this.camState.landingLon);
      desiredPos.copy(dir).multiplyScalar(this.camState.landingDist);
      desiredLook.set(0, 0, 0);
      desiredUp.set(0, 1, 0);
    } else {
      const pUp = this.playerState.dir.clone().normalize();
      const refNorth =
        Math.abs(pUp.y) < 0.92 ? new THREE.Vector3(0, 1, 0) : new THREE.Vector3(0, 0, -1);
      const north = refNorth.sub(pUp.clone().multiplyScalar(refNorth.dot(pUp))).normalize();
      const east = new THREE.Vector3().crossVectors(north, pUp).normalize();

      const backAngle = this.camState.exploreYaw;
      const backTangent = north
        .clone()
        .multiplyScalar(-Math.cos(backAngle))
        .addScaledVector(east, Math.sin(backAngle))
        .normalize();

      const pWorld = pUp.clone().multiplyScalar(PLANET_RADIUS);
      desiredPos
        .copy(pWorld)
        .addScaledVector(pUp, this.camState.exploreDist * 0.62)
        .addScaledVector(backTangent, this.camState.exploreDist * 0.72);
      desiredLook.copy(pWorld).addScaledVector(pUp, 0.55);
      desiredUp.copy(pUp);
    }

    const smooth = Math.min(1, dt * 6.5);
    this.camState.currentPos.lerp(desiredPos, smooth);
    this.camState.currentLook.lerp(desiredLook, smooth);
    this.camState.currentUp.lerp(desiredUp, smooth).normalize();

    this.camera.up.copy(this.camState.currentUp);
    this.camera.position.copy(this.camState.currentPos);
    this.camera.lookAt(this.camState.currentLook);
  }

  private updateSunLight(dt: number): void {
    this.camera.getWorldDirection(this.sunCamForward);
    this.sunCamRight.crossVectors(this.sunCamForward, this.camera.up).normalize();
    this.sunCamUp.crossVectors(this.sunCamRight, this.sunCamForward).normalize();

    if (this.appMode === 'landing') {
      const viewDir = this.camera.position.clone().normalize();
      this.sunDesiredPos
        .copy(viewDir)
        .multiplyScalar(26)
        .addScaledVector(this.sunCamRight, 11)
        .addScaledVector(this.sunCamUp, 13);
      this.sunDesiredTarget.set(0, 0, 0);
    } else {
      const pUp = this.playerState.dir.clone().normalize();
      const pWorld = pUp.clone().multiplyScalar(PLANET_RADIUS);
      this.sunDesiredTarget.copy(pWorld);
      this.sunDesiredPos
        .copy(pWorld)
        .addScaledVector(pUp, 19)
        .addScaledVector(this.sunCamRight, 8.5)
        .addScaledVector(this.sunCamUp, 9.5);
    }

    const lightSmooth = Math.min(1, dt * 5.0);
    this.sunLight.position.lerp(this.sunDesiredPos, lightSmooth);
    this.sunLight.target.position.lerp(this.sunDesiredTarget, lightSmooth);
    this.sunLight.target.updateMatrixWorld();

    this.coolFill.position.copy(this.sunLight.position).multiplyScalar(-0.85);
  }

  private startLoop(): void {
    this.lastTime = performance.now();
    this.startTime = this.lastTime;

    const tick = (now = performance.now()) => {
      if (this.isDisposed) return;
      this.rafId = requestAnimationFrame(tick);

      const dt = Math.min(0.05, Math.max(0.001, (now - this.lastTime) / 1000));
      const elapsed = (now - this.startTime) / 1000;
      this.lastTime = now;

      this.updatePlayer(dt);
      this.updateDog(dt, elapsed);
      this.updateNpcs(dt);
      this.updateAmbientWorld(dt, elapsed);
      this.updateCamera(dt);
      this.updateSunLight(dt);

      this.renderer.render(this.scene, this.camera);
    };

    tick(this.lastTime);
    this.callbacks.onReady();
  }

  public dispose(): void {
    this.isDisposed = true;
    if (this.rafId !== null) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }

    this.cleanupListeners.forEach((fn) => fn());
    this.cleanupListeners = [];

    const disposedGeos = new Set<THREE.BufferGeometry>();
    const disposedMats = new Set<THREE.Material>();
    const disposedTex = new Set<THREE.Texture>();

    this.scene.traverse((obj) => {
      if (obj instanceof THREE.Mesh) {
        if (obj.geometry && !disposedGeos.has(obj.geometry)) {
          disposedGeos.add(obj.geometry);
          obj.geometry.dispose();
        }
        const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
        for (const mat of mats) {
          if (!mat || disposedMats.has(mat)) continue;
          disposedMats.add(mat);
          const stdMat = mat as THREE.MeshStandardMaterial;
          if (stdMat.map && !disposedTex.has(stdMat.map)) {
            disposedTex.add(stdMat.map);
            stdMat.map.dispose();
          }
          if (stdMat.bumpMap && !disposedTex.has(stdMat.bumpMap)) {
            disposedTex.add(stdMat.bumpMap);
            stdMat.bumpMap.dispose();
          }
          mat.dispose();
        }
      }
    });

    this.renderer.dispose();
    if (this.renderer.domElement.parentNode === this.container) {
      this.container.removeChild(this.renderer.domElement);
    }
  }
}
