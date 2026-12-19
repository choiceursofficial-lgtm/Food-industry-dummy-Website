import * as THREE from 'three';

export interface ProceduralTextureSet {
  hdpeBump: THREE.CanvasTexture;
  brushedSteel: THREE.CanvasTexture;
  conveyorBelt: THREE.CanvasTexture;
  concreteFloor: THREE.CanvasTexture;
  orangeBump: THREE.CanvasTexture;
  appleSkin: THREE.CanvasTexture;
  plastoraPlate: THREE.CanvasTexture;
  contactShadow: THREE.CanvasTexture;
  dispose: () => void;
}

function makeCanvas(width: number, height: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const c = document.createElement('canvas');
  c.width = width;
  c.height = height;
  const ctx = c.getContext('2d')!;
  return [c, ctx];
}

function seededRand(seed: number): () => number {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

export function createProceduralTextures(maxAnisotropy: number): ProceduralTextureSet {
  const allTextures: THREE.CanvasTexture[] = [];

  const setup = (canvas: HTMLCanvasElement, isColor: boolean, repeatX = 1, repeatY = 1) => {
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = isColor ? THREE.SRGBColorSpace : THREE.NoColorSpace;
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(repeatX, repeatY);
    tex.anisotropy = Math.max(1, Math.min(maxAnisotropy, 8));
    tex.needsUpdate = true;
    allTextures.push(tex);
    return tex;
  };

  // 1. HDPE micro-grain bump map
  const [hdpeCanvas, hdpeCtx] = makeCanvas(256, 256);
  const rand1 = seededRand(1042);
  hdpeCtx.fillStyle = '#808080';
  hdpeCtx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 14000; i++) {
    const x = Math.floor(rand1() * 256);
    const y = Math.floor(rand1() * 256);
    const v = 108 + Math.floor(rand1() * 42);
    hdpeCtx.fillStyle = `rgb(${v},${v},${v})`;
    hdpeCtx.fillRect(x, y, 2, 2);
  }
  const hdpeBump = setup(hdpeCanvas, false, 4, 4);

  // 2. Brushed stainless steel albedo + grain
  const [steelCanvas, steelCtx] = makeCanvas(256, 256);
  const rand2 = seededRand(2088);
  steelCtx.fillStyle = '#b9c0bc';
  steelCtx.fillRect(0, 0, 256, 256);
  for (let y = 0; y < 256; y++) {
    const shade = 165 + Math.floor((rand2() - 0.5) * 44);
    steelCtx.fillStyle = `rgba(${shade},${shade + 4},${shade + 2},0.35)`;
    steelCtx.fillRect(0, y, 256, 1);
  }
  const brushedSteel = setup(steelCanvas, true, 2, 2);

  // 3. Modular conveyor belt texture (chevron traction ribs)
  const [beltCanvas, beltCtx] = makeCanvas(256, 256);
  beltCtx.fillStyle = '#181c1a';
  beltCtx.fillRect(0, 0, 256, 256);
  for (let y = 0; y < 256; y += 32) {
    beltCtx.fillStyle = '#242a27';
    beltCtx.fillRect(0, y, 256, 20);
    beltCtx.fillStyle = '#111413';
    beltCtx.fillRect(0, y + 20, 256, 4);
    beltCtx.strokeStyle = '#313a35';
    beltCtx.lineWidth = 2;
    for (let x = 0; x < 256; x += 32) {
      beltCtx.beginPath();
      beltCtx.moveTo(x + 4, y + 18);
      beltCtx.lineTo(x + 16, y + 4);
      beltCtx.lineTo(x + 28, y + 18);
      beltCtx.stroke();
    }
  }
  const conveyorBelt = setup(beltCanvas, true, 1, 8);

  // 4. Industrial epoxy warehouse floor
  const [floorCanvas, floorCtx] = makeCanvas(512, 512);
  const rand4 = seededRand(4099);
  floorCtx.fillStyle = '#1b221f';
  floorCtx.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 6000; i++) {
    const x = rand4() * 512;
    const y = rand4() * 512;
    const r = 1 + rand4() * 4;
    const v = 22 + Math.floor(rand4() * 18);
    floorCtx.fillStyle = `rgba(${v},${v + 5},${v + 3},0.3)`;
    floorCtx.fillRect(x, y, r, r);
  }
  // Expansion joints
  floorCtx.strokeStyle = 'rgba(10,14,12,0.7)';
  floorCtx.lineWidth = 3;
  floorCtx.strokeRect(0, 0, 512, 512);
  floorCtx.beginPath();
  floorCtx.moveTo(256, 0);
  floorCtx.lineTo(256, 512);
  floorCtx.moveTo(0, 256);
  floorCtx.lineTo(512, 256);
  floorCtx.stroke();
  const concreteFloor = setup(floorCanvas, true, 12, 12);

  // 5. Orange dimple bump map
  const [orangeCanvas, orangeCtx] = makeCanvas(256, 256);
  const rand5 = seededRand(5011);
  orangeCtx.fillStyle = '#999999';
  orangeCtx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 1800; i++) {
    const x = rand5() * 256;
    const y = rand5() * 256;
    const rad = 1.8 + rand5() * 2.2;
    const grad = orangeCtx.createRadialGradient(x, y, 0.2, x, y, rad);
    grad.addColorStop(0, '#4d4d4d');
    grad.addColorStop(1, '#9f9f9f');
    orangeCtx.fillStyle = grad;
    orangeCtx.beginPath();
    orangeCtx.arc(x, y, rad, 0, Math.PI * 2);
    orangeCtx.fill();
  }
  const orangeBump = setup(orangeCanvas, false, 3, 2);

  // 6. Apple mottled skin texture
  const [appleCanvas, appleCtx] = makeCanvas(256, 256);
  const appleGrad = appleCtx.createLinearGradient(0, 0, 0, 256);
  appleGrad.addColorStop(0, '#b52821');
  appleGrad.addColorStop(0.55, '#c93b29');
  appleGrad.addColorStop(0.85, '#df7a32');
  appleGrad.addColorStop(1, '#9f331d');
  appleCtx.fillStyle = appleGrad;
  appleCtx.fillRect(0, 0, 256, 256);
  const rand6 = seededRand(6123);
  for (let i = 0; i < 160; i++) {
    const x = rand6() * 256;
    appleCtx.fillStyle = rand6() > 0.5 ? 'rgba(255,210,120,0.09)' : 'rgba(120,16,14,0.12)';
    appleCtx.fillRect(x, 0, 1 + rand6() * 3, 256);
  }
  for (let i = 0; i < 380; i++) {
    appleCtx.fillStyle = 'rgba(250,235,190,0.32)';
    appleCtx.fillRect(rand6() * 256, rand6() * 256, 1.5, 1.5);
  }
  const appleSkin = setup(appleCanvas, true, 1, 1);

  // 7. Plastora embossed industrial nameplate
  const [plateCanvas, plateCtx] = makeCanvas(512, 128);
  plateCtx.fillStyle = '#153328';
  plateCtx.fillRect(0, 0, 512, 128);
  plateCtx.strokeStyle = '#7cb342';
  plateCtx.lineWidth = 5;
  plateCtx.strokeRect(10, 10, 492, 108);
  plateCtx.fillStyle = '#f5f3ea';
  plateCtx.font = '700 58px sans-serif';
  plateCtx.textAlign = 'center';
  plateCtx.textBaseline = 'middle';
  plateCtx.fillText('PLASTORA', 256, 56);
  plateCtx.fillStyle = '#7cb342';
  plateCtx.font = '600 18px sans-serif';
  plateCtx.fillText('FOOD SUPPLY HANDLING', 256, 94);
  const plastoraPlate = setup(plateCanvas, true, 1, 1);
  plastoraPlate.wrapS = THREE.ClampToEdgeWrapping;
  plastoraPlate.wrapT = THREE.ClampToEdgeWrapping;

  // 8. Radial soft contact shadow texture
  const [shadowCanvas, shadowCtx] = makeCanvas(256, 256);
  const sg = shadowCtx.createRadialGradient(128, 128, 14, 128, 128, 124);
  sg.addColorStop(0, 'rgba(0,0,0,0.72)');
  sg.addColorStop(0.55, 'rgba(0,0,0,0.28)');
  sg.addColorStop(1, 'rgba(0,0,0,0)');
  shadowCtx.fillStyle = sg;
  shadowCtx.fillRect(0, 0, 256, 256);
  const contactShadow = setup(shadowCanvas, true, 1, 1);
  contactShadow.wrapS = THREE.ClampToEdgeWrapping;
  contactShadow.wrapT = THREE.ClampToEdgeWrapping;

  return {
    hdpeBump,
    brushedSteel,
    conveyorBelt,
    concreteFloor,
    orangeBump,
    appleSkin,
    plastoraPlate,
    contactShadow,
    dispose: () => {
      for (const t of allTextures) t.dispose();
    },
  };
}
