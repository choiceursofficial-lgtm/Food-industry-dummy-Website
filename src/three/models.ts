import * as THREE from 'three';
import type { PalletVariant } from '../data/catalog';
import type { ProceduralTextureSet } from './textures';

export type ProduceKind = 'tomato' | 'apple' | 'orange' | 'pepper-yellow' | 'pepper-red' | 'broccoli';

export interface ExplodablePallet {
  group: THREE.Group;
  primaryMaterial: THREE.MeshPhysicalMaterial;
  layers: {
    grommets: THREE.Group;
    topDeck: THREE.Group;
    steelBars: THREE.Group;
    ribCore: THREE.Group;
    runners: THREE.Group;
  };
  setExplode: (amount: number) => void;
  setColor: (hex: string) => void;
}

export interface CrateOptions {
  width?: number;
  depth?: number;
  height?: number;
  color?: string;
  withBadge?: boolean;
}

export function createPlasticCrate(
  textures: ProceduralTextureSet,
  options: CrateOptions = {},
): THREE.Group {
  const width = options.width ?? 1.65;
  const depth = options.depth ?? 1.12;
  const height = options.height ?? 0.62;
  const color = options.color ?? '#194735';
  const wallT = 0.045;

  const group = new THREE.Group();
  const hdpeMat = new THREE.MeshPhysicalMaterial({
    color,
    roughness: 0.44,
    metalness: 0.02,
    clearcoat: 0.16,
    clearcoatRoughness: 0.48,
    bumpMap: textures.hdpeBump,
    bumpScale: 0.008,
  });

  const rimMat = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color(color).multiplyScalar(1.12),
    roughness: 0.34,
    metalness: 0.04,
    clearcoat: 0.25,
    clearcoatRoughness: 0.35,
  });

  // Base solid deck with ribbed underside
  const baseGeo = new THREE.BoxGeometry(width, 0.045, depth);
  const base = new THREE.Mesh(baseGeo, hdpeMat);
  base.position.y = 0.0225;
  base.castShadow = true;
  base.receiveShadow = true;
  group.add(base);

  // Inner bottom grid ribs
  for (let i = -3; i <= 3; i++) {
    const rib = new THREE.Mesh(new THREE.BoxGeometry(width - wallT * 2, 0.015, 0.022), rimMat);
    rib.position.set(0, 0.048, i * ((depth - 0.16) / 6));
    rib.receiveShadow = true;
    group.add(rib);
  }

  // Corner reinforced pillars
  const pillarGeo = new THREE.BoxGeometry(0.085, height, 0.085);
  const corners: Array<[number, number]> = [
    [width / 2 - 0.0425, depth / 2 - 0.0425],
    [-width / 2 + 0.0425, depth / 2 - 0.0425],
    [width / 2 - 0.0425, -depth / 2 + 0.0425],
    [-width / 2 + 0.0425, -depth / 2 + 0.0425],
  ];
  for (const [cx, cz] of corners) {
    const pillar = new THREE.Mesh(pillarGeo, rimMat);
    pillar.position.set(cx, height / 2, cz);
    pillar.castShadow = true;
    pillar.receiveShadow = true;
    group.add(pillar);
  }

  // Slatted ventilated side walls (long front & back walls)
  const longBandHeights = [0.09, 0.21, 0.33, 0.45, 0.56];
  for (const side of [-1, 1]) {
    const zPos = side * (depth / 2 - wallT / 2);
    // Horizontal lower skirt + ventilated rails
    longBandHeights.forEach((by, idx) => {
      const bandH = idx === 0 ? 0.1 : idx === longBandHeights.length - 1 ? 0.095 : 0.045;
      const rail = new THREE.Mesh(new THREE.BoxGeometry(width - 0.04, bandH, wallT), hdpeMat);
      rail.position.set(0, by, zPos);
      rail.castShadow = true;
      rail.receiveShadow = true;
      group.add(rail);
    });
    // Vertical structural ribs along long wall
    for (let i = -4; i <= 4; i++) {
      const vr = new THREE.Mesh(new THREE.BoxGeometry(0.028, height - 0.06, wallT + 0.016), rimMat);
      vr.position.set(i * ((width - 0.22) / 8), height / 2, zPos);
      vr.castShadow = true;
      group.add(vr);
    }
  }

  // Slatted short walls (with ergonomic hand-grip opening near top)
  for (const side of [-1, 1]) {
    const xPos = side * (width / 2 - wallT / 2);
    const lowSkirt = new THREE.Mesh(new THREE.BoxGeometry(wallT, 0.14, depth - 0.04), hdpeMat);
    lowSkirt.position.set(xPos, 0.1, 0);
    lowSkirt.castShadow = true;
    group.add(lowSkirt);

    for (const by of [0.24, 0.35]) {
      const rail = new THREE.Mesh(new THREE.BoxGeometry(wallT, 0.042, depth - 0.04), hdpeMat);
      rail.position.set(xPos, by, 0);
      rail.castShadow = true;
      group.add(rail);
    }

    // Upper left/right cheeks flanking hand-grip cutout
    for (const zs of [-1, 1]) {
      const cheek = new THREE.Mesh(new THREE.BoxGeometry(wallT, 0.15, (depth - 0.42) / 2), hdpeMat);
      cheek.position.set(xPos, height - 0.13, zs * (0.21 + (depth - 0.42) / 4));
      cheek.castShadow = true;
      group.add(cheek);
    }
    // Rounded hand-grip bridge bar at top
    const handleBar = new THREE.Mesh(new THREE.BoxGeometry(wallT + 0.028, 0.06, depth), rimMat);
    handleBar.position.set(xPos, height - 0.03, 0);
    handleBar.castShadow = true;
    group.add(handleBar);

    for (let i = -2; i <= 2; i++) {
      if (i === 0) continue;
      const vr = new THREE.Mesh(new THREE.BoxGeometry(wallT + 0.015, height - 0.12, 0.028), rimMat);
      vr.position.set(xPos, height / 2 - 0.04, i * 0.22);
      group.add(vr);
    }
  }

  // Top interlocking rim lip
  const topLipLong = new THREE.BoxGeometry(width + 0.04, 0.055, wallT + 0.034);
  for (const side of [-1, 1]) {
    const lip = new THREE.Mesh(topLipLong, rimMat);
    lip.position.set(0, height - 0.02, side * (depth / 2 - wallT / 2));
    lip.castShadow = true;
    group.add(lip);
  }

  // Accent corner wear strips (fresh green)
  const accentMat = new THREE.MeshStandardMaterial({
    color: '#7cb342',
    roughness: 0.4,
    metalness: 0.08,
  });
  for (const [cx, cz] of corners) {
    const tag = new THREE.Mesh(new THREE.BoxGeometry(0.095, 0.03, 0.095), accentMat);
    tag.position.set(cx, height - 0.01, cz);
    group.add(tag);
  }

  // Embossed front/back Plastora nameplate
  if (options.withBadge !== false) {
    const plateMat = new THREE.MeshStandardMaterial({
      map: textures.plastoraPlate,
      roughness: 0.38,
      metalness: 0.06,
      polygonOffset: true,
      polygonOffsetFactor: -1,
    });
    const plateGeo = new THREE.PlaneGeometry(0.56, 0.14);
    const frontPlate = new THREE.Mesh(plateGeo, plateMat);
    frontPlate.position.set(0, 0.31, depth / 2 + 0.012);
    group.add(frontPlate);
    const backPlate = new THREE.Mesh(plateGeo, plateMat);
    backPlate.position.set(0, 0.31, -depth / 2 - 0.012);
    backPlate.rotation.y = Math.PI;
    group.add(backPlate);
  }

  return group;
}

// Reusable lathe profiles for realistic produce silhouettes
let cachedAppleGeo: THREE.LatheGeometry | null = null;
let cachedTomatoGeo: THREE.LatheGeometry | null = null;

function getAppleGeometry(): THREE.LatheGeometry {
  if (cachedAppleGeo) return cachedAppleGeo;
  const pts: THREE.Vector2[] = [
    new THREE.Vector2(0.001, -0.095),
    new THREE.Vector2(0.035, -0.105),
    new THREE.Vector2(0.085, -0.088),
    new THREE.Vector2(0.118, -0.025),
    new THREE.Vector2(0.122, 0.04),
    new THREE.Vector2(0.098, 0.096),
    new THREE.Vector2(0.048, 0.112),
    new THREE.Vector2(0.012, 0.082),
    new THREE.Vector2(0.001, 0.072),
  ];
  cachedAppleGeo = new THREE.LatheGeometry(pts, 20);
  return cachedAppleGeo;
}

function getTomatoGeometry(): THREE.LatheGeometry {
  if (cachedTomatoGeo) return cachedTomatoGeo;
  const pts: THREE.Vector2[] = [
    new THREE.Vector2(0.001, -0.082),
    new THREE.Vector2(0.055, -0.086),
    new THREE.Vector2(0.11, -0.06),
    new THREE.Vector2(0.128, 0.0),
    new THREE.Vector2(0.114, 0.062),
    new THREE.Vector2(0.06, 0.086),
    new THREE.Vector2(0.018, 0.072),
    new THREE.Vector2(0.001, 0.064),
  ];
  cachedTomatoGeo = new THREE.LatheGeometry(pts, 20);
  return cachedTomatoGeo;
}

export function createProduceMesh(
  kind: ProduceKind,
  textures: ProceduralTextureSet,
  scale = 1,
): THREE.Group {
  const g = new THREE.Group();
  const stemMat = new THREE.MeshStandardMaterial({
    color: '#3f6a28',
    roughness: 0.72,
    metalness: 0.0,
  });

  if (kind === 'tomato') {
    const bodyMat = new THREE.MeshPhysicalMaterial({
      color: '#cf2a1c',
      roughness: 0.22,
      metalness: 0.0,
      clearcoat: 0.9,
      clearcoatRoughness: 0.12,
    });
    const body = new THREE.Mesh(getTomatoGeometry(), bodyMat);
    body.castShadow = true;
    body.receiveShadow = true;
    g.add(body);
    // Star calyx
    for (let i = 0; i < 5; i++) {
      const leaf = new THREE.Mesh(new THREE.ConeGeometry(0.016, 0.058, 4), stemMat);
      leaf.position.set(Math.cos((i * Math.PI * 2) / 5) * 0.025, 0.084, Math.sin((i * Math.PI * 2) / 5) * 0.025);
      leaf.rotation.z = Math.PI * 0.42;
      leaf.rotation.y = -(i * Math.PI * 2) / 5;
      g.add(leaf);
    }
    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.007, 0.01, 0.042, 6), stemMat);
    stem.position.y = 0.098;
    stem.rotation.z = 0.22;
    g.add(stem);
  } else if (kind === 'apple') {
    const bodyMat = new THREE.MeshPhysicalMaterial({
      map: textures.appleSkin,
      roughness: 0.28,
      metalness: 0.0,
      clearcoat: 0.65,
      clearcoatRoughness: 0.2,
    });
    const body = new THREE.Mesh(getAppleGeometry(), bodyMat);
    body.castShadow = true;
    body.receiveShadow = true;
    g.add(body);
    const woodMat = new THREE.MeshStandardMaterial({ color: '#5b3c22', roughness: 0.85 });
    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.009, 0.068, 6), woodMat);
    stem.position.set(0.006, 0.116, 0);
    stem.rotation.z = -0.25;
    g.add(stem);
    const leaf = new THREE.Mesh(new THREE.SphereGeometry(0.032, 8, 6), stemMat);
    leaf.scale.set(1.4, 0.2, 0.65);
    leaf.position.set(0.038, 0.12, 0);
    leaf.rotation.z = 0.35;
    g.add(leaf);
  } else if (kind === 'orange') {
    const bodyMat = new THREE.MeshPhysicalMaterial({
      color: '#f2821e',
      roughness: 0.56,
      metalness: 0.0,
      bumpMap: textures.orangeBump,
      bumpScale: 0.014,
      clearcoat: 0.18,
      clearcoatRoughness: 0.55,
    });
    const body = new THREE.Mesh(new THREE.SphereGeometry(0.118, 20, 16), bodyMat);
    body.scale.set(1, 0.94, 1);
    body.castShadow = true;
    body.receiveShadow = true;
    g.add(body);
    const navel = new THREE.Mesh(
      new THREE.CylinderGeometry(0.016, 0.012, 0.012, 8),
      new THREE.MeshStandardMaterial({ color: '#7a8a38', roughness: 0.8 }),
    );
    navel.position.y = 0.109;
    g.add(navel);
  } else if (kind === 'pepper-yellow' || kind === 'pepper-red') {
    const color = kind === 'pepper-yellow' ? '#f2ba29' : '#c9231f';
    const bodyMat = new THREE.MeshPhysicalMaterial({
      color,
      roughness: 0.18,
      metalness: 0.0,
      clearcoat: 0.95,
      clearcoatRoughness: 0.1,
    });
    // 4 sculpted rounded lobes forming an authentic bell pepper
    for (let i = 0; i < 4; i++) {
      const ang = (i * Math.PI) / 2 + Math.PI / 4;
      const lobe = new THREE.Mesh(new THREE.SphereGeometry(0.072, 14, 12), bodyMat);
      lobe.scale.set(0.95, 1.48, 0.95);
      lobe.position.set(Math.cos(ang) * 0.036, 0, Math.sin(ang) * 0.036);
      lobe.castShadow = true;
      lobe.receiveShadow = true;
      g.add(lobe);
    }
    const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.048, 0.025, 8), stemMat);
    cap.position.y = 0.105;
    g.add(cap);
    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.016, 0.06, 7), stemMat);
    stem.position.set(0.01, 0.135, 0);
    stem.rotation.z = -0.35;
    g.add(stem);
  } else {
    // broccoli floret cluster
    const stalkMat = new THREE.MeshStandardMaterial({ color: '#79a853', roughness: 0.72 });
    const crownMat = new THREE.MeshStandardMaterial({ color: '#2b5926', roughness: 0.88 });
    const stalk = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.032, 0.13, 10), stalkMat);
    stalk.position.y = -0.055;
    stalk.castShadow = true;
    g.add(stalk);

    const offsets: Array<[number, number, number, number]> = [
      [0, 0.055, 0, 0.072],
      [0.058, 0.032, 0.02, 0.055],
      [-0.058, 0.028, 0.025, 0.054],
      [0.022, 0.03, 0.058, 0.052],
      [-0.015, 0.035, -0.056, 0.054],
      [0.05, 0.02, -0.04, 0.048],
      [-0.05, 0.018, -0.038, 0.046],
    ];
    for (const [ox, oy, oz, r] of offsets) {
      const puff = new THREE.Mesh(new THREE.DodecahedronGeometry(r, 1), crownMat);
      puff.position.set(ox, oy, oz);
      puff.castShadow = true;
      puff.receiveShadow = true;
      g.add(puff);
    }
  }

  g.scale.setScalar(scale);
  return g;
}

export function createPalletModel(
  variant: PalletVariant,
  colorHex: string,
  textures: ProceduralTextureSet,
): ExplodablePallet {
  const group = new THREE.Group();
  const W = 2.4;
  const D = 1.9;
  const totalH = 0.32;

  const primaryMaterial = new THREE.MeshPhysicalMaterial({
    color: colorHex,
    roughness: variant === 'hygienic' ? 0.28 : 0.44,
    metalness: 0.04,
    clearcoat: variant === 'hygienic' ? 0.4 : 0.16,
    clearcoatRoughness: variant === 'hygienic' ? 0.25 : 0.45,
    bumpMap: textures.hdpeBump,
    bumpScale: variant === 'hygienic' ? 0.003 : 0.01,
  });

  const ribMaterial = new THREE.MeshStandardMaterial({
    color: new THREE.Color(colorHex).multiplyScalar(0.84),
    roughness: 0.56,
    metalness: 0.06,
  });

  const steelMat = new THREE.MeshStandardMaterial({
    color: '#b6bec0',
    metalness: 0.88,
    roughness: 0.26,
  });

  const grommetMat = new THREE.MeshStandardMaterial({
    color: variant === 'custom' ? '#f29a38' : '#7cb342',
    roughness: 0.65,
    metalness: 0.04,
  });

  const topDeck = new THREE.Group();
  const grommets = new THREE.Group();
  const steelBars = new THREE.Group();
  const ribCore = new THREE.Group();
  const runners = new THREE.Group();

  group.add(runners, ribCore, steelBars, topDeck, grommets);

  // 1. TOP DECK (tailored per variant)
  const deckThickness = variant === 'export' ? 0.036 : variant === 'nestable' ? 0.042 : 0.056;
  const deckY = totalH - deckThickness / 2;

  if (variant === 'heavy-duty' || variant === 'hygienic' || variant === 'custom') {
    const slab = new THREE.Mesh(new THREE.BoxGeometry(W, deckThickness, D), primaryMaterial);
    slab.position.y = deckY;
    slab.castShadow = true;
    slab.receiveShadow = true;
    topDeck.add(slab);

    // Hygienic gets subtle recessed weld seam border; custom gets crate locator lip
    if (variant === 'custom') {
      const lipMat = new THREE.MeshStandardMaterial({ color: '#f29a38', roughness: 0.42 });
      const lipH = 0.04;
      const lipT = 0.045;
      for (const s of [-1, 1]) {
        const lx = new THREE.Mesh(new THREE.BoxGeometry(W, lipH, lipT), lipMat);
        lx.position.set(0, deckY + deckThickness / 2 + lipH / 2, s * (D / 2 - lipT / 2));
        lx.castShadow = true;
        topDeck.add(lx);
        const lz = new THREE.Mesh(new THREE.BoxGeometry(lipT, lipH, D), lipMat);
        lz.position.set(s * (W / 2 - lipT / 2), deckY + deckThickness / 2 + lipH / 2, 0);
        lz.castShadow = true;
        topDeck.add(lz);
      }
      // Corner bumpers
      for (const sx of [-1, 1]) {
        for (const sz of [-1, 1]) {
          const bump = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.09, 0.16), lipMat);
          bump.position.set(sx * (W / 2 - 0.06), deckY - 0.01, sz * (D / 2 - 0.06));
          topDeck.add(bump);
        }
      }
    }

    // Subtle non-slip ribs on heavy-duty closed deck
    if (variant === 'heavy-duty') {
      for (let i = -5; i <= 5; i++) {
        const groove = new THREE.Mesh(new THREE.BoxGeometry(W - 0.16, 0.008, 0.03), ribMaterial);
        groove.position.set(0, deckY + deckThickness / 2 + 0.002, i * 0.15);
        topDeck.add(groove);
      }
    }
  } else {
    // Open / perforated / grid deck for rackable, nestable, export
    const slatCount = variant === 'export' ? 7 : 6;
    const slatDepth = (D - 0.3) / slatCount;
    for (let i = 0; i < slatCount; i++) {
      const z = -D / 2 + 0.15 + slatDepth * (i + 0.5);
      const slat = new THREE.Mesh(
        new THREE.BoxGeometry(W, deckThickness, slatDepth * 0.62),
        primaryMaterial,
      );
      slat.position.set(0, deckY, z);
      slat.castShadow = true;
      slat.receiveShadow = true;
      topDeck.add(slat);
    }
    const crossCount = variant === 'export' ? 6 : 5;
    for (let j = 0; j < crossCount; j++) {
      const x = -W / 2 + 0.22 + ((W - 0.44) / (crossCount - 1)) * j;
      const cross = new THREE.Mesh(
        new THREE.BoxGeometry(0.09, deckThickness * 0.85, D),
        ribMaterial,
      );
      cross.position.set(x, deckY - 0.005, 0);
      cross.castShadow = true;
      cross.receiveShadow = true;
      topDeck.add(cross);
    }
  }

  // Side Plastora emblem plate on front & back rim
  const plateMat = new THREE.MeshStandardMaterial({
    map: textures.plastoraPlate,
    roughness: 0.35,
    metalness: 0.05,
    polygonOffset: true,
    polygonOffsetFactor: -1,
  });
  const plateGeo = new THREE.PlaneGeometry(0.42, 0.068);
  const fp = new THREE.Mesh(plateGeo, plateMat);
  fp.position.set(0, deckY, D / 2 + 0.004);
  topDeck.add(fp);
  const bp = new THREE.Mesh(plateGeo, plateMat);
  bp.position.set(0, deckY, -D / 2 - 0.004);
  bp.rotation.y = Math.PI;
  topDeck.add(bp);

  // 2. ANTI-SLIP GROMMETS (skip on ultra-minimal export)
  if (variant !== 'export') {
    const gxList = [-0.88, -0.32, 0.32, 0.88];
    const gzList = [-0.68, 0, 0.68];
    const gGeo = new THREE.BoxGeometry(0.14, 0.014, 0.07);
    for (const gx of gxList) {
      for (const gz of gzList) {
        const gm = new THREE.Mesh(gGeo, grommetMat);
        gm.position.set(gx, deckY + deckThickness / 2 + 0.007, gz);
        grommets.add(gm);
      }
    }
  }

  // 3. INTERNAL STEEL REINFORCEMENT BARS (heavy-duty, rackable, custom)
  if (variant === 'heavy-duty' || variant === 'rackable' || variant === 'custom') {
    const barGeo = new THREE.BoxGeometry(W - 0.22, 0.028, 0.055);
    for (const bz of [-0.62, 0, 0.62]) {
      const bar = new THREE.Mesh(barGeo, steelMat);
      bar.position.set(0, deckY - deckThickness / 2 - 0.022, bz);
      bar.castShadow = true;
      steelBars.add(bar);
    }
    const crossBarGeo = new THREE.BoxGeometry(0.048, 0.026, D - 0.22);
    for (const bx of [-0.68, 0.68]) {
      const cbar = new THREE.Mesh(crossBarGeo, steelMat);
      cbar.position.set(bx, deckY - deckThickness / 2 - 0.022, 0);
      steelBars.add(cbar);
    }
  }

  // 4. STRUCTURAL RIB CORE (under-deck honeycomb ribs)
  const ribH = variant === 'export' ? 0.03 : 0.055;
  const ribY = deckY - deckThickness / 2 - ribH / 2 - 0.006;
  for (let i = -3; i <= 3; i++) {
    const xr = new THREE.Mesh(new THREE.BoxGeometry(W - 0.14, ribH, 0.028), ribMaterial);
    xr.position.set(0, ribY, i * 0.25);
    ribCore.add(xr);
  }
  for (let j = -4; j <= 4; j++) {
    const zr = new THREE.Mesh(new THREE.BoxGeometry(0.028, ribH, D - 0.14), ribMaterial);
    zr.position.set(j * 0.26, ribY, 0);
    ribCore.add(zr);
  }

  // 5. BLOCKS / LEGS & RUNNERS (creates forklift entry points)
  const legXs = [-W / 2 + 0.18, 0, W / 2 - 0.18];
  const legZs = [-D / 2 + 0.18, 0, D / 2 - 0.18];
  const hasRunners = variant === 'heavy-duty' || variant === 'hygienic' || variant === 'rackable' || variant === 'custom';
  const runnerH = 0.042;
  const blockH = hasRunners ? totalH - deckThickness - runnerH : totalH - deckThickness;
  const blockY = (hasRunners ? runnerH : 0) + blockH / 2;

  for (const lx of legXs) {
    for (const lz of legZs) {
      if (variant === 'nestable' || variant === 'export') {
        const tapered = new THREE.Mesh(
          new THREE.CylinderGeometry(0.145, 0.105, blockH, 4),
          primaryMaterial,
        );
        tapered.rotation.y = Math.PI / 4;
        tapered.position.set(lx, blockY, lz);
        tapered.castShadow = true;
        tapered.receiveShadow = true;
        runners.add(tapered);
      } else {
        const block = new THREE.Mesh(
          new THREE.BoxGeometry(0.28, blockH, 0.26),
          primaryMaterial,
        );
        block.position.set(lx, blockY, lz);
        block.castShadow = true;
        block.receiveShadow = true;
        runners.add(block);
      }
    }
  }

  if (hasRunners) {
    for (const lz of legZs) {
      const runner = new THREE.Mesh(
        new THREE.BoxGeometry(W, runnerH, 0.24),
        primaryMaterial,
      );
      runner.position.set(0, runnerH / 2, lz);
      runner.castShadow = true;
      runner.receiveShadow = true;
      runners.add(runner);
    }
    if (variant === 'rackable') {
      // Full perimeter tie runners on rackable pallets
      for (const lx of [-W / 2 + 0.13, W / 2 - 0.13]) {
        const sideTie = new THREE.Mesh(new THREE.BoxGeometry(0.22, runnerH, D - 0.1), ribMaterial);
        sideTie.position.set(lx, runnerH / 2, 0);
        sideTie.castShadow = true;
        runners.add(sideTie);
      }
    }
  }

  const setExplode = (amount: number) => {
    const t = THREE.MathUtils.clamp(amount, 0, 1);
    grommets.position.y = t * 0.62;
    topDeck.position.y = t * 0.4;
    steelBars.position.y = t * 0.16;
    ribCore.position.y = t * -0.08;
    runners.position.y = t * -0.36;
  };

  const setColor = (hex: string) => {
    primaryMaterial.color.set(hex);
    ribMaterial.color.set(hex).multiplyScalar(0.84);
  };

  return {
    group,
    primaryMaterial,
    layers: { grommets, topDeck, steelBars, ribCore, runners },
    setExplode,
    setColor,
  };
}

export function createConveyorSection(
  length: number,
  width: number,
  beltTopY: number,
  textures: ProceduralTextureSet,
  beltMat: THREE.MeshStandardMaterial,
): THREE.Group {
  const g = new THREE.Group();
  const steelMat = new THREE.MeshStandardMaterial({
    map: textures.brushedSteel,
    metalness: 0.78,
    roughness: 0.34,
  });
  const darkMetalMat = new THREE.MeshStandardMaterial({
    color: '#202623',
    metalness: 0.65,
    roughness: 0.48,
  });
  const railAccent = new THREE.MeshStandardMaterial({
    color: '#f29a38',
    roughness: 0.45,
    metalness: 0.18,
  });

  // Main moving belt deck
  const belt = new THREE.Mesh(new THREE.BoxGeometry(length, 0.08, width), beltMat);
  belt.position.y = beltTopY - 0.04;
  belt.receiveShadow = true;
  belt.castShadow = true;
  g.add(belt);

  // Side chassis beams
  for (const s of [-1, 1]) {
    const beam = new THREE.Mesh(new THREE.BoxGeometry(length, 0.18, 0.075), steelMat);
    beam.position.set(0, beltTopY - 0.11, s * (width / 2 + 0.04));
    beam.castShadow = true;
    beam.receiveShadow = true;
    g.add(beam);

    // Side guide rails
    const guide = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, length, 8), steelMat);
    guide.rotation.z = Math.PI / 2;
    guide.position.set(0, beltTopY + 0.14, s * (width / 2 + 0.06));
    g.add(guide);

    // Support posts for guide rail
    const postCount = Math.max(2, Math.floor(length / 3.2));
    for (let i = 0; i <= postCount; i++) {
      const x = -length / 2 + (length / postCount) * i;
      const leg = new THREE.Mesh(new THREE.BoxGeometry(0.09, beltTopY - 0.18, 0.09), steelMat);
      leg.position.set(x, (beltTopY - 0.18) / 2, s * (width / 2 + 0.04));
      leg.castShadow = true;
      g.add(leg);
      const foot = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.1, 0.04, 12), darkMetalMat);
      foot.position.set(x, 0.02, s * (width / 2 + 0.04));
      g.add(foot);
      const gPost = new THREE.Mesh(new THREE.BoxGeometry(0.032, 0.22, 0.032), railAccent);
      gPost.position.set(x, beltTopY + 0.06, s * (width / 2 + 0.06));
      g.add(gPost);
    }
  }

  // Visible steel rollers along side skirts
  const rollerGeo = new THREE.CylinderGeometry(0.045, 0.045, width + 0.04, 10);
  const rCount = Math.max(4, Math.floor(length / 1.4));
  for (let i = 0; i <= rCount; i++) {
    const x = -length / 2 + (length / rCount) * i;
    const roller = new THREE.Mesh(rollerGeo, darkMetalMat);
    roller.rotation.x = Math.PI / 2;
    roller.position.set(x, beltTopY - 0.12, 0);
    g.add(roller);
  }

  return g;
}

export function createWashTunnel(beltTopY: number, textures: ProceduralTextureSet): THREE.Group {
  const g = new THREE.Group();
  const steelMat = new THREE.MeshStandardMaterial({
    map: textures.brushedSteel,
    metalness: 0.85,
    roughness: 0.28,
  });
  const darkMat = new THREE.MeshStandardMaterial({
    color: '#1b2420',
    metalness: 0.55,
    roughness: 0.45,
  });
  const glassMat = new THREE.MeshPhysicalMaterial({
    color: '#c9e8df',
    transparent: true,
    opacity: 0.28,
    roughness: 0.12,
    metalness: 0.05,
    depthWrite: false,
  });
  const lightBarMat = new THREE.MeshStandardMaterial({
    color: '#e6ffd6',
    emissive: '#7cb342',
    emissiveIntensity: 2.2,
    roughness: 0.2,
  });

  const tLen = 6.2;
  const tW = 2.65;
  const tH = 2.15;

  // Tunnel roof slab
  const roof = new THREE.Mesh(new THREE.BoxGeometry(tLen, 0.26, tW), steelMat);
  roof.position.y = beltTopY + tH;
  roof.castShadow = true;
  roof.receiveShadow = true;
  g.add(roof);

  // Structural portal arches
  for (const ax of [-tLen / 2 + 0.18, 0, tLen / 2 - 0.18]) {
    for (const sz of [-1, 1]) {
      const col = new THREE.Mesh(new THREE.BoxGeometry(0.26, beltTopY + tH, 0.22), steelMat);
      col.position.set(ax, (beltTopY + tH) / 2, sz * (tW / 2 - 0.11));
      col.castShadow = true;
      g.add(col);
    }
    // Overhead wash light bar
    const bar = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.06, tW - 0.5), lightBarMat);
    bar.position.set(ax, beltTopY + tH - 0.15, 0);
    g.add(bar);
  }

  // Viewing glass panels on both sides
  for (const sz of [-1, 1]) {
    const panel = new THREE.Mesh(new THREE.BoxGeometry(tLen - 0.6, 1.45, 0.04), glassMat);
    panel.position.set(0, beltTopY + 1.12, sz * (tW / 2 - 0.12));
    panel.renderOrder = 4;
    g.add(panel);
  }

  // Stainless overhead wash piping & spray manifolds
  for (let i = -1; i <= 1; i++) {
    const pipe = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, tW - 0.35, 10), steelMat);
    pipe.rotation.x = Math.PI / 2;
    pipe.position.set(i * 1.4, beltTopY + 1.65, 0);
    g.add(pipe);
    for (const nz of [-0.55, 0, 0.55]) {
      const nozzle = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.035, 0.09, 8), darkMat);
      nozzle.position.set(i * 1.4, beltTopY + 1.58, nz);
      g.add(nozzle);
    }
  }

  // Side control cabinet with small inspection screen
  const cab = new THREE.Mesh(new THREE.BoxGeometry(0.85, 1.15, 0.45), steelMat);
  cab.position.set(-1.1, beltTopY + 0.85, tW / 2 + 0.25);
  cab.castShadow = true;
  g.add(cab);
  const screen = new THREE.Mesh(
    new THREE.PlaneGeometry(0.55, 0.34),
    new THREE.MeshBasicMaterial({ color: '#1b3d2f' }),
  );
  screen.position.set(-1.1, beltTopY + 1.05, tW / 2 + 0.48);
  g.add(screen);

  return g;
}

export function createWarehouseRack(
  bays: number,
  levels: number,
  textures: ProceduralTextureSet,
  withLoads = true,
): THREE.Group {
  const g = new THREE.Group();
  const bayW = 3.1;
  const rackD = 2.15;
  const levelH = 2.25;
  const totalH = levels * levelH + 0.5;

  const uprightMat = new THREE.MeshStandardMaterial({
    color: '#17382c',
    metalness: 0.55,
    roughness: 0.48,
  });
  const beamMat = new THREE.MeshStandardMaterial({
    color: '#e58628',
    metalness: 0.28,
    roughness: 0.45,
  });
  const palletMat = new THREE.MeshStandardMaterial({
    color: '#20322c',
    roughness: 0.52,
    metalness: 0.06,
  });
  const crateGreenMat = new THREE.MeshStandardMaterial({
    color: '#1f5a3f',
    roughness: 0.46,
    bumpMap: textures.hdpeBump,
    bumpScale: 0.005,
  });
  const crateBlueMat = new THREE.MeshStandardMaterial({
    color: '#1e4b6d',
    roughness: 0.46,
  });

  // Uprights & cross bracing
  for (let b = 0; b <= bays; b++) {
    const x = -((bays * bayW) / 2) + b * bayW;
    for (const sz of [-1, 1]) {
      const post = new THREE.Mesh(new THREE.BoxGeometry(0.14, totalH, 0.14), uprightMat);
      post.position.set(x, totalH / 2, sz * (rackD / 2));
      post.castShadow = true;
      post.receiveShadow = true;
      g.add(post);
    }
    for (let l = 0; l < levels; l++) {
      const tie = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.06, rackD), uprightMat);
      tie.position.set(x, (l + 0.5) * levelH, 0);
      g.add(tie);
    }
  }

  // Horizontal orange beams & stacked palletized loads
  for (let b = 0; b < bays; b++) {
    const bx = -((bays * bayW) / 2) + b * bayW + bayW / 2;
    for (let l = 0; l < levels; l++) {
      const y = l * levelH + 0.15;
      if (l > 0) {
        for (const sz of [-1, 1]) {
          const beam = new THREE.Mesh(new THREE.BoxGeometry(bayW - 0.1, 0.14, 0.12), beamMat);
          beam.position.set(bx, y - 0.07, sz * (rackD / 2));
          beam.castShadow = true;
          g.add(beam);
        }
      }
      if (withLoads) {
        const palletY = l === 0 ? 0.12 : y + 0.12;
        const pBlock = new THREE.Mesh(new THREE.BoxGeometry(2.35, 0.24, 1.85), palletMat);
        pBlock.position.set(bx, palletY, 0);
        pBlock.castShadow = true;
        pBlock.receiveShadow = true;
        g.add(pBlock);

        // Two stacks of crates on each stored pallet
        const useBlue = (b + l) % 3 === 0;
        const cMat = useBlue ? crateBlueMat : crateGreenMat;
        for (const cx of [-0.58, 0.58]) {
          for (let tier = 0; tier < 2; tier++) {
            const box = new THREE.Mesh(new THREE.BoxGeometry(1.05, 0.56, 1.48), cMat);
            box.position.set(bx + cx, palletY + 0.4 + tier * 0.59, 0);
            box.castShadow = true;
            box.receiveShadow = true;
            g.add(box);
          }
        }
      }
    }
  }

  return g;
}

export function createForklift(textures: ProceduralTextureSet): THREE.Group {
  const g = new THREE.Group();

  const bodyMat = new THREE.MeshPhysicalMaterial({
    color: '#f29a38',
    roughness: 0.34,
    metalness: 0.15,
    clearcoat: 0.45,
    clearcoatRoughness: 0.28,
  });
  const chassisMat = new THREE.MeshStandardMaterial({
    color: '#1b201e',
    metalness: 0.65,
    roughness: 0.5,
  });
  const steelMat = new THREE.MeshStandardMaterial({
    map: textures.brushedSteel,
    metalness: 0.85,
    roughness: 0.28,
  });
  const rubberMat = new THREE.MeshStandardMaterial({
    color: '#151817',
    roughness: 0.9,
    metalness: 0.02,
  });

  // Main chassis & counterweight
  const chassis = new THREE.Mesh(new THREE.BoxGeometry(2.15, 0.62, 1.24), bodyMat);
  chassis.position.set(-0.22, 0.58, 0);
  chassis.castShadow = true;
  chassis.receiveShadow = true;
  g.add(chassis);

  const counterweight = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.92, 1.22), chassisMat);
  counterweight.position.set(-1.12, 0.72, 0);
  counterweight.castShadow = true;
  g.add(counterweight);

  // Operator seat & steering column
  const seat = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.16, 0.45), chassisMat);
  seat.position.set(-0.32, 1.04, 0);
  g.add(seat);
  const backrest = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.52, 0.42), chassisMat);
  backrest.position.set(-0.52, 1.28, 0);
  g.add(backrest);

  // Overhead safety guard pillars & roof
  for (const sx of [-0.95, 0.5]) {
    for (const sz of [-0.54, 0.54]) {
      const post = new THREE.Mesh(new THREE.BoxGeometry(0.065, 1.55, 0.065), chassisMat);
      post.position.set(sx, 1.62, sz);
      post.castShadow = true;
      g.add(post);
    }
  }
  const guardRoof = new THREE.Mesh(new THREE.BoxGeometry(1.56, 0.07, 1.18), chassisMat);
  guardRoof.position.set(-0.22, 2.38, 0);
  guardRoof.castShadow = true;
  g.add(guardRoof);

  // Amber safety beacon (static clean glow)
  const beacon = new THREE.Mesh(
    new THREE.CylinderGeometry(0.08, 0.095, 0.14, 12),
    new THREE.MeshStandardMaterial({
      color: '#f29a38',
      emissive: '#f29a38',
      emissiveIntensity: 1.6,
      roughness: 0.25,
    }),
  );
  beacon.position.set(-0.75, 2.48, 0);
  g.add(beacon);

  // Vertical lifting mast
  for (const sz of [-0.42, 0.42]) {
    const rail = new THREE.Mesh(new THREE.BoxGeometry(0.14, 2.7, 0.1), steelMat);
    rail.position.set(0.95, 1.48, sz);
    rail.castShadow = true;
    g.add(rail);
  }
  const mastCap = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.1, 0.96), chassisMat);
  mastCap.position.set(0.95, 2.8, 0);
  g.add(mastCap);

  // Forks carriage & steel forks
  const carriage = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.65, 1.05), chassisMat);
  carriage.position.set(1.06, 0.44, 0);
  g.add(carriage);
  for (const sz of [-0.34, 0.34]) {
    const fork = new THREE.Mesh(new THREE.BoxGeometry(1.42, 0.055, 0.12), steelMat);
    fork.position.set(1.75, 0.12, sz);
    fork.castShadow = true;
    g.add(fork);
  }

  // Wheels (larger drive wheels up front, smaller steer wheels rear)
  const frontWheelGeo = new THREE.CylinderGeometry(0.32, 0.32, 0.22, 18);
  const rearWheelGeo = new THREE.CylinderGeometry(0.24, 0.24, 0.18, 16);
  const hubGeo = new THREE.CylinderGeometry(0.12, 0.12, 0.24, 12);
  for (const sz of [-0.66, 0.66]) {
    const fw = new THREE.Mesh(frontWheelGeo, rubberMat);
    fw.rotation.x = Math.PI / 2;
    fw.position.set(0.54, 0.32, sz);
    fw.castShadow = true;
    g.add(fw);
    const fhub = new THREE.Mesh(hubGeo, bodyMat);
    fhub.rotation.x = Math.PI / 2;
    fhub.position.set(0.54, 0.32, sz);
    g.add(fhub);

    const rw = new THREE.Mesh(rearWheelGeo, rubberMat);
    rw.rotation.x = Math.PI / 2;
    rw.position.set(-0.98, 0.24, sz);
    rw.castShadow = true;
    g.add(rw);
  }

  return g;
}
