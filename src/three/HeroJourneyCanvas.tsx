import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import {
  afterDraw,
  createRenderer,
  createStudioEnvironment,
  detectSoftwareGl,
  disposeObjectTree,
  isLowPowerDevice,
  isWebGLAvailable,
} from './glUtils';
import {
  createConveyorSection,
  createForklift,
  createPalletModel,
  createPlasticCrate,
  createProduceMesh,
  createWarehouseRack,
  createWashTunnel,
  type ProduceKind,
} from './models';
import { createProceduralTextures } from './textures';
import { GENERATED_IMAGES } from '../data/catalog';
import type { IndustrialAudioEngine } from './audio';

interface HeroJourneyCanvasProps {
  progressRef: React.MutableRefObject<number>;
  audioRef: React.MutableRefObject<IndustrialAudioEngine | null>;
  reducedMotion: boolean;
}

interface FallingItem {
  mesh: THREE.Group;
  startX: number;
  startY: number;
  startZ: number;
  targetX: number;
  targetY: number;
  targetZ: number;
  delay: number;
  duration: number;
  spinX: number;
  spinY: number;
  spinZ: number;
  restRotX: number;
  restRotY: number;
  restRotZ: number;
}

// Reusable math objects outside the render loop (zero GC)
const _camPos = new THREE.Vector3();
const _camLook = new THREE.Vector3();
const _targetCamPos = new THREE.Vector3();
const _targetCamLook = new THREE.Vector3();

function seededRandom(seed: number): () => number {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function easeOutBounceSoft(t: number): number {
  const c = Math.max(0, Math.min(1, t));
  if (c < 0.72) {
    const u = c / 0.72;
    return u * u;
  }
  if (c < 0.88) {
    const u = (c - 0.72) / 0.16;
    return 1 - Math.sin(u * Math.PI) * 0.12;
  }
  const u = (c - 0.88) / 0.12;
  return 1 - Math.sin(u * Math.PI) * 0.035;
}

function smoothstepRange(value: number, edge0: number, edge1: number): number {
  const t = THREE.MathUtils.clamp((value - edge0) / (edge1 - edge0), 0, 1);
  return t * t * (3 - 2 * t);
}

// Camera keyframes along normalized scroll progress [0..1]
interface CamKeyframe {
  t: number;
  pos: [number, number, number];
  look: [number, number, number];
}

const CAM_KEYS_DESKTOP: CamKeyframe[] = [
  { t: 0.0, pos: [0.0, 2.35, 4.9], look: [0.0, 1.28, 0.0] },
  { t: 0.14, pos: [0.35, 2.15, 3.6], look: [0.0, 1.32, 0.0] },
  { t: 0.28, pos: [1.95, 2.45, 3.1], look: [0.0, 1.48, 0.0] },
  { t: 0.36, pos: [2.8, 2.3, 4.2], look: [1.2, 1.35, 0.0] },
  { t: 0.50, pos: [9.8, 2.45, 5.1], look: [10.4, 1.42, 0.0] },
  { t: 0.62, pos: [15.4, 2.18, 4.9], look: [15.6, 1.45, 0.0] },
  { t: 0.73, pos: [23.0, 1.32, 3.85], look: [25.5, 0.55, 0.0] },
  { t: 0.80, pos: [27.9, 2.45, 5.0], look: [25.5, 0.9, 0.0] },
  { t: 0.91, pos: [30.2, 3.2, 9.6], look: [34.5, 1.8, -0.5] },
  { t: 1.0, pos: [15.0, 11.4, 24.5], look: [17.5, 1.2, 0.0] },
];

const CAM_KEYS_MOBILE: CamKeyframe[] = CAM_KEYS_DESKTOP.map((k) => ({
  t: k.t,
  pos: [k.pos[0], k.pos[1] * 1.12, k.pos[2] * 1.32],
  look: k.look,
}));

function sampleCamera(keys: CamKeyframe[], p: number, outPos: THREE.Vector3, outLook: THREE.Vector3): void {
  if (p <= keys[0].t) {
    outPos.set(...keys[0].pos);
    outLook.set(...keys[0].look);
    return;
  }
  const last = keys[keys.length - 1];
  if (p >= last.t) {
    outPos.set(...last.pos);
    outLook.set(...last.look);
    return;
  }
  for (let i = 0; i < keys.length - 1; i++) {
    const a = keys[i];
    const b = keys[i + 1];
    if (p >= a.t && p <= b.t) {
      const localT = smoothstepRange(p, a.t, b.t);
      outPos.set(
        THREE.MathUtils.lerp(a.pos[0], b.pos[0], localT),
        THREE.MathUtils.lerp(a.pos[1], b.pos[1], localT),
        THREE.MathUtils.lerp(a.pos[2], b.pos[2], localT),
      );
      outLook.set(
        THREE.MathUtils.lerp(a.look[0], b.look[0], localT),
        THREE.MathUtils.lerp(a.look[1], b.look[1], localT),
        THREE.MathUtils.lerp(a.look[2], b.look[2], localT),
      );
      return;
    }
  }
}

export const HeroJourneyCanvas: React.FC<HeroJourneyCanvasProps> = ({
  progressRef,
  audioRef,
  reducedMotion,
}) => {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const [fallbackMode, setFallbackMode] = useState(false);

  useEffect(() => {
    if (reducedMotion || !isWebGLAvailable()) {
      setFallbackMode(true);
      return;
    }

    const container = mountRef.current;
    if (!container) return;

    const isSoftwareGl = detectSoftwareGl();
    const lowPower = isLowPowerDevice();

    const renderer = createRenderer(isSoftwareGl);
    renderer.setSize(container.clientWidth || window.innerWidth, container.clientHeight || window.innerHeight);
    container.appendChild(renderer.domElement);

    const handleContextLost = (e: Event) => {
      e.preventDefault();
      setFallbackMode(true);
    };
    renderer.domElement.addEventListener('webglcontextlost', handleContextLost);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#0f1614');
    scene.fog = new THREE.FogExp2('#0f1614', 0.022);

    const envTex = createStudioEnvironment(renderer);
    scene.environment = envTex;

    const camera = new THREE.PerspectiveCamera(
      40,
      (container.clientWidth || window.innerWidth) / (container.clientHeight || window.innerHeight),
      0.1,
      140,
    );
    const camKeys = window.innerWidth < 768 ? CAM_KEYS_MOBILE : CAM_KEYS_DESKTOP;
    sampleCamera(camKeys, 0, _camPos, _camLook);
    camera.position.copy(_camPos);
    camera.lookAt(_camLook);

    const maxAniso = renderer.capabilities.getMaxAnisotropy();
    const textures = createProceduralTextures(maxAniso);

    // Balanced studio + industrial lighting rig
    const hemi = new THREE.HemisphereLight('#c8ddd7', '#1a241f', 0.65);
    scene.add(hemi);

    // Warm key directional light with tight soft shadows
    const keyLight = new THREE.DirectionalLight('#fff2dc', 2.15);
    keyLight.position.set(14, 22, 16);
    keyLight.castShadow = !isSoftwareGl;
    keyLight.shadow.mapSize.width = lowPower ? 1024 : 2048;
    keyLight.shadow.mapSize.height = lowPower ? 1024 : 2048;
    keyLight.shadow.camera.near = 2;
    keyLight.shadow.camera.far = 75;
    keyLight.shadow.camera.left = -28;
    keyLight.shadow.camera.right = 34;
    keyLight.shadow.camera.top = 18;
    keyLight.shadow.camera.bottom = -18;
    keyLight.shadow.bias = -0.0005;
    keyLight.shadow.normalBias = 0.025;
    scene.add(keyLight);

    // Cool rim light for dramatic object separation
    const rimLight = new THREE.DirectionalLight('#8ac8b8', 0.95);
    rimLight.position.set(-10, 12, -16);
    scene.add(rimLight);

    // Opening crate hero spotlight (bright warm cone in Scene 1)
    const introSpot = new THREE.SpotLight('#fff4de', 28, 18, Math.PI / 5, 0.55, 1.4);
    introSpot.position.set(0.5, 6.2, 2.2);
    introSpot.target.position.set(0, 1.1, 0);
    scene.add(introSpot);
    scene.add(introSpot.target);

    // Washdown tunnel cool-green accent light
    const washPoint = new THREE.PointLight('#9fe06a', 9, 14, 1.6);
    washPoint.position.set(15.2, 2.6, 0.5);
    scene.add(washPoint);

    // Warehouse warm ceiling bays
    const warehouseLight = new THREE.PointLight('#ffdca8', 18, 32, 1.4);
    warehouseLight.position.set(33, 8.5, 2.0);
    scene.add(warehouseLight);

    // ------------------------------------------------------------------
    // 1. FLOOR, SAFETY AISLE STRIPING & OVERHEAD TRUSSES
    // ------------------------------------------------------------------
    const floor = new THREE.Mesh(
      new THREE.PlaneGeometry(110, 72),
      new THREE.MeshStandardMaterial({
        map: textures.concreteFloor,
        roughness: 0.72,
        metalness: 0.08,
      }),
    );
    floor.rotation.x = -Math.PI / 2;
    floor.position.set(18, 0, 0);
    floor.receiveShadow = true;
    scene.add(floor);

    // Subtle safety yellow/orange floor boundary lines along warehouse aisle
    const lineMat = new THREE.MeshBasicMaterial({
      color: '#f29a38',
      transparent: true,
      opacity: 0.55,
      polygonOffset: true,
      polygonOffsetFactor: -1,
    });
    for (const lz of [-3.4, 3.4]) {
      const strip = new THREE.Mesh(new THREE.PlaneGeometry(24, 0.1), lineMat);
      strip.rotation.x = -Math.PI / 2;
      strip.position.set(34, 0.008, lz);
      scene.add(strip);
    }

    // Overhead structural steel ceiling beams (creates cinematic depth)
    const beamMat = new THREE.MeshStandardMaterial({ color: '#141c19', metalness: 0.65, roughness: 0.55 });
    const ledMat = new THREE.MeshStandardMaterial({
      color: '#f5f3ea',
      emissive: '#e9efe4',
      emissiveIntensity: 1.5,
      roughness: 0.2,
    });
    for (let bx = -4; bx <= 44; bx += 8) {
      const truss = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.55, 32), beamMat);
      truss.position.set(bx, 9.2, 0);
      scene.add(truss);
      const led = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.06, 8), ledMat);
      led.position.set(bx, 8.9, 0);
      scene.add(led);
    }

    // ------------------------------------------------------------------
    // 2. CONTINUOUS CONVEYOR LINE + WASHING & SORTING TUNNEL
    // ------------------------------------------------------------------
    const beltTopY = 0.96;
    const beltMat = new THREE.MeshStandardMaterial({
      map: textures.conveyorBelt,
      roughness: 0.85,
      metalness: 0.08,
    });
    const conveyor = createConveyorSection(26.5, 1.42, beltTopY, textures, beltMat);
    conveyor.position.set(10.8, 0, 0);
    scene.add(conveyor);

    const washTunnel = createWashTunnel(beltTopY, textures);
    washTunnel.position.set(15.2, 0, 0);
    scene.add(washTunnel);

    // Subtle mist particles inside washdown tunnel (reduced on mobile)
    const mistCount = lowPower ? 36 : 85;
    const mistPos = new Float32Array(mistCount * 3);
    const mistBase = new Float32Array(mistCount * 3);
    const randMist = seededRandom(8842);
    for (let i = 0; i < mistCount; i++) {
      const x = 12.6 + randMist() * 5.2;
      const y = beltTopY + 0.35 + randMist() * 1.2;
      const z = (randMist() - 0.5) * 1.3;
      mistPos[i * 3] = x;
      mistPos[i * 3 + 1] = y;
      mistPos[i * 3 + 2] = z;
      mistBase[i * 3] = x;
      mistBase[i * 3 + 1] = y;
      mistBase[i * 3 + 2] = z;
    }
    const mistGeo = new THREE.BufferGeometry();
    mistGeo.setAttribute('position', new THREE.BufferAttribute(mistPos, 3));
    const mistMat = new THREE.PointsMaterial({
      color: '#dcefe8',
      size: 0.09,
      transparent: true,
      opacity: 0.45,
      depthWrite: false,
    });
    const mistPoints = new THREE.Points(mistGeo, mistMat);
    scene.add(mistPoints);

    // ------------------------------------------------------------------
    // 3. HERO CRATE + 32 DETERMINISTIC FALLING PRODUCE OBJECTS
    // ------------------------------------------------------------------
    const heroCrate = createPlasticCrate(textures, {
      width: 1.68,
      depth: 1.12,
      height: 0.62,
      color: '#194735',
    });
    heroCrate.position.set(0, beltTopY, 0);
    scene.add(heroCrate);

    // Soft contact shadow directly under hero crate
    const crateShadow = new THREE.Mesh(
      new THREE.PlaneGeometry(2.1, 1.5),
      new THREE.MeshBasicMaterial({
        map: textures.contactShadow,
        transparent: true,
        opacity: 0.45,
        depthWrite: false,
      }),
    );
    crateShadow.rotation.x = -Math.PI / 2;
    crateShadow.position.set(0, 0.015, 0);
    heroCrate.add(crateShadow);

    // Build 3 natural layers of fresh produce (32 pieces total, 24 on low-power)
    const kinds: ProduceKind[] = [
      'tomato',
      'apple',
      'orange',
      'pepper-yellow',
      'pepper-red',
      'broccoli',
    ];
    const rand = seededRandom(202612);
    const fallingItems: FallingItem[] = [];

    const layerCounts = lowPower ? [
      { cols: 4, rows: 2, y: 0.17 },
      { cols: 4, rows: 2, y: 0.36 },
      { cols: 3, rows: 2, y: 0.54 },
    ] : [
      { cols: 5, rows: 3, y: 0.17 },
      { cols: 4, rows: 3, y: 0.36 },
      { cols: 4, rows: 2, y: 0.54 },
    ];

    let idxCounter = 0;
    const totalProduce = layerCounts.reduce((acc, l) => acc + l.cols * l.rows, 0);
    layerCounts.forEach((layer, li) => {
      for (let c = 0; c < layer.cols; c++) {
        for (let r = 0; r < layer.rows; r++) {
          const kind = kinds[(idxCounter + li * 2) % kinds.length];
          const scale = 0.88 + rand() * 0.2;
          const mesh = createProduceMesh(kind, textures, scale);

          const u = layer.cols === 1 ? 0 : c / (layer.cols - 1) - 0.5;
          const v = layer.rows === 1 ? 0 : r / (layer.rows - 1) - 0.5;
          const targetX = u * 1.18 + (rand() - 0.5) * 0.12;
          const targetZ = v * 0.72 + (rand() - 0.5) * 0.1;
          const targetY = layer.y + (rand() - 0.5) * 0.03;

          const startX = targetX + (rand() - 0.5) * 0.65;
          const startZ = targetZ + (rand() - 0.5) * 0.45;
          const startY = 3.2 + rand() * 2.1;

          mesh.position.set(startX, startY, startZ);
          mesh.visible = false;
          heroCrate.add(mesh);

          fallingItems.push({
            mesh,
            startX,
            startY,
            startZ,
            targetX,
            targetY,
            targetZ,
            delay: (idxCounter / totalProduce) * 0.62,
            duration: 0.32 + rand() * 0.08,
            spinX: (rand() - 0.5) * 6,
            spinY: (rand() - 0.5) * 5,
            spinZ: (rand() - 0.5) * 6,
            restRotX: (rand() - 0.5) * 0.6,
            restRotY: rand() * Math.PI * 2,
            restRotZ: (rand() - 0.5) * 0.5,
          });
          idxCounter++;
        }
      }
    });

    // Helper to create a pre-filled sibling crate for conveyor & palletizing
    const makeFilledCrate = (crateColor: string, seedOffset: number) => {
      const c = createPlasticCrate(textures, {
        width: 1.62,
        depth: 1.08,
        height: 0.6,
        color: crateColor,
        withBadge: true,
      });
      const rr = seededRandom(seedOffset);
      for (let i = 0; i < (lowPower ? 6 : 10); i++) {
        const k = kinds[Math.floor(rr() * kinds.length)];
        const m = createProduceMesh(k, textures, 0.92 + rr() * 0.15);
        m.position.set((rr() - 0.5) * 1.15, 0.46 + rr() * 0.09, (rr() - 0.5) * 0.68);
        m.rotation.set((rr() - 0.5) * 0.5, rr() * Math.PI * 2, (rr() - 0.5) * 0.5);
        c.add(m);
      }
      return c;
    };

    // Sibling conveyor crates
    const siblingCrates = [
      { mesh: makeFilledCrate('#194735', 101), baseOffset: -3.2 },
      { mesh: makeFilledCrate('#1e4f6b', 202), baseOffset: 3.1 },
      { mesh: makeFilledCrate('#194735', 303), baseOffset: 6.4 },
    ];
    for (const sc of siblingCrates) {
      sc.mesh.position.set(sc.baseOffset, beltTopY, 0);
      scene.add(sc.mesh);
    }

    // ------------------------------------------------------------------
    // 4. PALLETIZING BAY (HERO HEAVY-DUTY PALLET + STACKING CRATES)
    // ------------------------------------------------------------------
    const palletBayX = 25.5;
    const heroPallet = createPalletModel('heavy-duty', '#1d4436', textures);
    heroPallet.group.position.set(palletBayX, 0, 0);
    scene.add(heroPallet.group);

    // Contact shadow beneath hero pallet
    const palletShadow = new THREE.Mesh(
      new THREE.PlaneGeometry(3.2, 2.7),
      new THREE.MeshBasicMaterial({
        map: textures.contactShadow,
        transparent: true,
        opacity: 0.58,
        depthWrite: false,
      }),
    );
    palletShadow.rotation.x = -Math.PI / 2;
    palletShadow.position.set(palletBayX, 0.014, 0);
    scene.add(palletShadow);

    // Four crates that smoothly stack onto the hero pallet in Scene 5
    const stackCrates = [
      { mesh: makeFilledCrate('#194735', 404), target: [-0.58, 0.32, -0.42] as [number, number, number], scale: 0.65 },
      { mesh: makeFilledCrate('#194735', 505), target: [0.58, 0.32, -0.42] as [number, number, number], scale: 0.65 },
      { mesh: makeFilledCrate('#1e4f6b', 606), target: [-0.58, 0.32, 0.42] as [number, number, number], scale: 0.65 },
      { mesh: makeFilledCrate('#194735', 707), target: [0.58, 0.32, 0.42] as [number, number, number], scale: 0.65 },
      { mesh: makeFilledCrate('#194735', 808), target: [-0.58, 0.72, -0.42] as [number, number, number], scale: 0.65 },
      { mesh: makeFilledCrate('#1e4f6b', 909), target: [0.58, 0.72, -0.42] as [number, number, number], scale: 0.65 },
    ];
    stackCrates.forEach((sc) => {
      sc.mesh.scale.setScalar(sc.scale);
      sc.mesh.position.set(palletBayX + sc.target[0], 0.32, sc.target[2]);
      scene.add(sc.mesh);
    });

    // ------------------------------------------------------------------
    // 5. WAREHOUSE RACKING & ANIMATED FORKLIFT
    // ------------------------------------------------------------------
    const rackLeft = createWarehouseRack(4, 3, textures, true);
    rackLeft.position.set(35.5, 0, -6.2);
    scene.add(rackLeft);

    const rackRight = createWarehouseRack(4, 3, textures, true);
    rackRight.position.set(35.5, 0, 6.2);
    scene.add(rackRight);

    const forklift = createForklift(textures);
    forklift.position.set(36, 0, 0.4);
    forklift.rotation.y = Math.PI; // Facing toward the pallet bay
    scene.add(forklift);

    // Carried pallet + twin crates on the forklift forks
    const carriedPallet = createPalletModel('rackable', '#1d4f7a', textures);
    carriedPallet.group.position.set(1.75, 0.16, 0);
    carriedPallet.group.scale.setScalar(0.84);
    forklift.add(carriedPallet.group);
    const carriedCrateA = makeFilledCrate('#194735', 1111);
    carriedCrateA.scale.setScalar(0.6);
    carriedCrateA.position.set(1.75, 0.42, -0.34);
    forklift.add(carriedCrateA);
    const carriedCrateB = makeFilledCrate('#1e4f6b', 1212);
    carriedCrateB.scale.setScalar(0.6);
    carriedCrateB.position.set(1.75, 0.42, 0.34);
    forklift.add(carriedCrateB);

    // Pre-compile shaders on real GPU
    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    // ------------------------------------------------------------------
    // 6. RESIZE & ANIMATION LOOP
    // ------------------------------------------------------------------
    const onResize = () => {
      if (!container) return;
      const w = container.clientWidth || window.innerWidth;
      const h = container.clientHeight || window.innerHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', onResize);

    let frameId = 0;
    let smoothedProgress = progressRef.current;
    let lastTime = performance.now();
    let elapsed = 0;
    let disposed = false;

    const updateSceneState = (p: number, timeSec: number) => {
      // Scene 1 spotlight intensity fades nicely into bright line lighting
      introSpot.intensity = 28 - smoothstepRange(p, 0.25, 0.48) * 14;

      // Scene 2: Produce falling deterministically inside crate (0.12 -> 0.34)
      const fillPhase = THREE.MathUtils.clamp((p - 0.12) / 0.22, 0, 1);
      for (let i = 0; i < fallingItems.length; i++) {
        const it = fallingItems[i];
        const localT = (fillPhase - it.delay) / it.duration;
        if (localT <= 0) {
          it.mesh.visible = false;
        } else {
          it.mesh.visible = true;
          const clamped = Math.min(1, localT);
          const easedY = easeOutBounceSoft(clamped);
          const easedXZ = Math.min(1, clamped / 0.72);
          it.mesh.position.x = THREE.MathUtils.lerp(it.startX, it.targetX, easedXZ);
          it.mesh.position.z = THREE.MathUtils.lerp(it.startZ, it.targetZ, easedXZ);
          it.mesh.position.y = THREE.MathUtils.lerp(it.startY, it.targetY, easedY);
          const spinRemaining = 1 - Math.min(1, clamped);
          it.mesh.rotation.set(
            it.restRotX + it.spinX * spinRemaining,
            it.restRotY + it.spinY * spinRemaining,
            it.restRotZ + it.spinZ * spinRemaining,
          );
        }
      }

      // Scene 3 & 4: Crate travels along conveyor (0.32 -> 0.68)
      const travelT = smoothstepRange(p, 0.32, 0.68);
      const crateX = travelT * 21.6;
      heroCrate.position.set(crateX, beltTopY, 0);
      // Scroll conveyor chevron belt texture proportionally
      textures.conveyorBelt.offset.y = -(crateX * 0.42);

      // Move sibling crates in lockstep along the conveyor
      for (const sc of siblingCrates) {
        let sx = sc.baseOffset + crateX;
        if (sx < -2.4 || sx > 23.2) {
          sc.mesh.visible = false;
        } else {
          sc.mesh.visible = true;
          sc.mesh.position.set(sx, beltTopY, 0);
        }
      }

      // Subtle washdown mist animation
      const mistAttr = mistGeo.attributes.position as THREE.BufferAttribute;
      for (let i = 0; i < mistCount; i++) {
        const baseY = mistBase[i * 3 + 1];
        const fall = ((timeSec * 1.1 + i * 0.17) % 1.15);
        mistAttr.setY(i, Math.max(beltTopY + 0.18, baseY - fall * 0.7));
      }
      mistAttr.needsUpdate = true;

      // Scene 5: Crates drop smoothly onto the Hero Heavy-Duty Pallet (0.66 -> 0.79)
      const stackGlobal = smoothstepRange(p, 0.64, 0.8);
      stackCrates.forEach((sc, idx) => {
        const subT = THREE.MathUtils.clamp((stackGlobal - idx * 0.11) / 0.38, 0, 1);
        const eased = 1 - Math.pow(1 - subT, 3);
        const startDrop = sc.target[1] + 2.8;
        sc.mesh.visible = subT > 0.01;
        sc.mesh.position.set(
          palletBayX + sc.target[0],
          THREE.MathUtils.lerp(startDrop, sc.target[1], eased),
          sc.target[2],
        );
      });

      // Scene 6: Forklift smoothly drives along warehouse aisle (0.76 -> 0.96)
      const forkT = smoothstepRange(p, 0.76, 0.96);
      forklift.position.x = THREE.MathUtils.lerp(39.2, 30.8, forkT);
      forklift.position.z = Math.sin(forkT * Math.PI) * 0.45;
      carriedPallet.group.position.y = 0.24 + Math.sin(forkT * Math.PI) * 0.42;
      carriedCrateA.position.y = 0.5 + Math.sin(forkT * Math.PI) * 0.42;
      carriedCrateB.position.y = 0.5 + Math.sin(forkT * Math.PI) * 0.42;

      // Subtle living micro-drift on washlight
      washPoint.intensity = 8.5 + Math.sin(timeSec * 2.2) * 0.9;
    };

    const tick = () => {
      if (disposed) return;
      const now = performance.now();
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;
      elapsed += dt;

      // Frame-rate independent smooth damping of scroll progress
      smoothedProgress = THREE.MathUtils.damp(smoothedProgress, progressRef.current, 6.5, dt);
      audioRef.current?.updateProgress(smoothedProgress);

      updateSceneState(smoothedProgress, elapsed);

      const keys = window.innerWidth < 768 ? CAM_KEYS_MOBILE : CAM_KEYS_DESKTOP;
      sampleCamera(keys, smoothedProgress, _targetCamPos, _targetCamLook);

      // Gentle cinematic breath only when idle near start/end
      const breathX = Math.sin(elapsed * 0.42) * 0.08;
      const breathY = Math.cos(elapsed * 0.34) * 0.05;
      _targetCamPos.x += breathX;
      _targetCamPos.y += breathY;

      _camPos.x = THREE.MathUtils.damp(_camPos.x, _targetCamPos.x, 7.5, dt);
      _camPos.y = THREE.MathUtils.damp(_camPos.y, _targetCamPos.y, 7.5, dt);
      _camPos.z = THREE.MathUtils.damp(_camPos.z, _targetCamPos.z, 7.5, dt);

      _camLook.x = THREE.MathUtils.damp(_camLook.x, _targetCamLook.x, 7.5, dt);
      _camLook.y = THREE.MathUtils.damp(_camLook.y, _targetCamLook.y, 7.5, dt);
      _camLook.z = THREE.MathUtils.damp(_camLook.z, _targetCamLook.z, 7.5, dt);

      camera.position.copy(_camPos);
      camera.lookAt(_camLook);

      renderer.render(scene, camera);

      if (isSoftwareGl) {
        afterDraw(renderer, tick, (id) => {
          frameId = id;
        });
      } else {
        frameId = requestAnimationFrame(tick);
      }
    };

    // Initial synchronous draw so frame 0 is never blank
    updateSceneState(smoothedProgress, 0);
    renderer.render(scene, camera);
    if (isSoftwareGl) {
      afterDraw(renderer, tick, (id) => {
        frameId = id;
      });
    } else {
      frameId = requestAnimationFrame(tick);
    }

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      window.removeEventListener('resize', onResize);
      renderer.domElement.removeEventListener('webglcontextlost', handleContextLost);
      disposeObjectTree(scene);
      textures.dispose();
      envTex.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [progressRef, audioRef, reducedMotion]);

  if (fallbackMode) {
    return (
      <div className="relative h-full w-full bg-[#101513]">
        <img
          src={GENERATED_IMAGES.heroFallback}
          alt="Fresh produce inside an industrial green plastic crate on a stainless steel conveyor belt"
          referrerPolicy="no-referrer"
          className="h-full w-full object-cover opacity-85"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#101513] via-[#101513]/40 to-[#101513]/50" />
      </div>
    );
  }

  return <div ref={mountRef} className="h-full w-full" aria-hidden="true" />;
};
