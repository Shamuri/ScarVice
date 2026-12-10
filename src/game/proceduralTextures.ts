/**
 * Procedural 3D Texture & Material Factory
 * Generates high-fidelity PBR textures in memory with proper SRGBColorSpace for
 * albedo/emissive maps and linear NoColorSpace for roughness/data maps.
 * Tuned for GTA IV gritty damp urban realism + warm 1980s neon accents.
 */

import * as THREE from 'three';

export interface ProceduralTexturePack {
  asphaltMap: THREE.CanvasTexture;
  asphaltRoughness: THREE.CanvasTexture;
  asphaltNormal: THREE.CanvasTexture;
  terrazzoMap: THREE.CanvasTexture;
  terrazzoNormal: THREE.CanvasTexture;
  sandMap: THREE.CanvasTexture;
  sandNormal: THREE.CanvasTexture;
  grassMedianMap: THREE.CanvasTexture;
  facadeMap: THREE.CanvasTexture;
  facadeNormal: THREE.CanvasTexture;
  brickFacadeMap: THREE.CanvasTexture;
  brickFacadeNormal: THREE.CanvasTexture;
  skyscraperMap: THREE.CanvasTexture;
  skyscraperEmissive: THREE.CanvasTexture;
  marbleMap: THREE.CanvasTexture;
  marbleNormal: THREE.CanvasTexture;
  palmBarkMap: THREE.CanvasTexture;
  palmBarkNormal: THREE.CanvasTexture;
  skyDomeMap: THREE.CanvasTexture;
  boardwalkMap: THREE.CanvasTexture;
  boardwalkNormal: THREE.CanvasTexture;
  vaultMetalMap: THREE.CanvasTexture;
  vaultMetalNormal: THREE.CanvasTexture;
  clubCarpetMap: THREE.CanvasTexture;
  stopSignMap: THREE.CanvasTexture;
  runwayMap: THREE.CanvasTexture;
  dinerFloorMap: THREE.CanvasTexture;
  showroomFloorMap: THREE.CanvasTexture;
  camoMetalMap: THREE.CanvasTexture;
  camoMetalNormal: THREE.CanvasTexture;
  coralSandMap: THREE.CanvasTexture;
  coralSandNormal: THREE.CanvasTexture;
  suitWeaveMap: THREE.CanvasTexture;
  fabricWeaveNormal: THREE.CanvasTexture;
  leatherNormal: THREE.CanvasTexture;
  skinMicroNormal: THREE.CanvasTexture;
  createNeonSignTexture: (label: string, accentHex: string, bgHex?: string) => THREE.CanvasTexture;
  disposeAll: () => void;
}

function configureTexture(
  tex: THREE.CanvasTexture,
  isColor: boolean,
  anisotropy: number,
  repeatX = 1,
  repeatY = 1
): THREE.CanvasTexture {
  tex.colorSpace = isColor ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.anisotropy = Math.min(8, Math.max(1, anisotropy));
  tex.needsUpdate = true;
  return tex;
}

function heightCanvasToNormalTexture(
  heightCanvas: HTMLCanvasElement,
  strength: number,
  maxAnisotropy: number,
  repeatX = 1,
  repeatY = 1
): THREE.CanvasTexture {
  const w = heightCanvas.width;
  const h = heightCanvas.height;
  const srcCtx = heightCanvas.getContext('2d')!;
  const srcData = srcCtx.getImageData(0, 0, w, h).data;

  const outCanvas = document.createElement('canvas');
  outCanvas.width = w;
  outCanvas.height = h;
  const outCtx = outCanvas.getContext('2d')!;
  const outImg = outCtx.createImageData(w, h);
  const dst = outImg.data;

  const sampleH = (x: number, y: number): number => {
    const wx = ((x % w) + w) % w;
    const wy = ((y % h) + h) % h;
    const idx = (wy * w + wx) * 4;
    return srcData[idx] / 255;
  };

  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const hL = sampleH(x - 1, y);
      const hR = sampleH(x + 1, y);
      const hU = sampleH(x, y - 1);
      const hD = sampleH(x, y + 1);

      const dx = (hL - hR) * strength;
      const dy = (hU - hD) * strength;
      const dz = 1.0;
      const len = Math.hypot(dx, dy, dz) || 1;

      const idx = (y * w + x) * 4;
      dst[idx] = Math.max(0, Math.min(255, Math.round(((dx / len) * 0.5 + 0.5) * 255)));
      dst[idx + 1] = Math.max(0, Math.min(255, Math.round(((dy / len) * 0.5 + 0.5) * 255)));
      dst[idx + 2] = Math.max(0, Math.min(255, Math.round(((dz / len) * 0.5 + 0.5) * 255)));
      dst[idx + 3] = 255;
    }
  }

  outCtx.putImageData(outImg, 0, 0);
  return configureTexture(new THREE.CanvasTexture(outCanvas), false, maxAnisotropy, repeatX, repeatY);
}

export function createProceduralTexturePack(maxAnisotropy: number): ProceduralTexturePack {
  const disposable: THREE.Texture[] = [];

  // 1. Gritty Damp Urban Asphalt & Lane Markings
  const asphaltCanvas = document.createElement('canvas');
  asphaltCanvas.width = 512;
  asphaltCanvas.height = 512;
  const actx = asphaltCanvas.getContext('2d')!;
  actx.fillStyle = '#141820';
  actx.fillRect(0, 0, 512, 512);

  for (let i = 0; i < 9500; i++) {
    const x = Math.random() * 512;
    const y = Math.random() * 512;
    const v = 16 + Math.floor(Math.random() * 24);
    actx.fillStyle = `rgb(${v},${v + 2},${v + 6})`;
    actx.fillRect(x, y, 2, 2);
  }

  // Subtle hairline tar seams & aggregate cracks
  actx.strokeStyle = 'rgba(7, 9, 14, 0.55)';
  actx.lineWidth = 1.5;
  for (let i = 0; i < 6; i++) {
    actx.beginPath();
    let cx = Math.random() * 512;
    let cy = Math.random() * 512;
    actx.moveTo(cx, cy);
    for (let s = 0; s < 5; s++) {
      cx += (Math.random() - 0.5) * 80;
      cy += (Math.random() - 0.5) * 80;
      actx.lineTo(cx, cy);
    }
    actx.stroke();
  }

  // Worn wheel ruts
  actx.fillStyle = 'rgba(8, 10, 16, 0.44)';
  actx.fillRect(108, 0, 62, 512);
  actx.fillRect(342, 0, 62, 512);

  // Double amber centerline + weathered edge curbs
  actx.fillStyle = '#d99b16';
  actx.fillRect(247, 0, 6, 512);
  actx.fillRect(259, 0, 6, 512);
  actx.fillStyle = '#94a3b8';
  actx.fillRect(24, 0, 8, 512);
  actx.fillRect(480, 0, 8, 512);

  // Crosswalk stripes near top edge
  actx.fillStyle = 'rgba(203, 213, 225, 0.58)';
  for (let x = 48; x < 464; x += 48) {
    if (Math.abs(x - 256) > 22) {
      actx.fillRect(x, 12, 24, 34);
    }
  }

  const asphaltMap = configureTexture(new THREE.CanvasTexture(asphaltCanvas), true, maxAnisotropy, 1, 16);
  disposable.push(asphaltMap);

  // Asphalt physical height relief (aggregate stone grit, wheel ruts, tar cracks — excluding painted paint lines)
  const asphaltHeightCanvas = document.createElement('canvas');
  asphaltHeightCanvas.width = 256;
  asphaltHeightCanvas.height = 256;
  const ahCtx = asphaltHeightCanvas.getContext('2d')!;
  ahCtx.fillStyle = '#808080';
  ahCtx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 4200; i++) {
    const v = 108 + Math.floor(Math.random() * 44);
    ahCtx.fillStyle = `rgb(${v},${v},${v})`;
    ahCtx.fillRect(Math.random() * 256, Math.random() * 256, 2, 2);
  }
  ahCtx.fillStyle = 'rgba(84, 84, 84, 0.45)';
  ahCtx.fillRect(54, 0, 31, 256);
  ahCtx.fillRect(171, 0, 31, 256);
  ahCtx.strokeStyle = 'rgba(42, 42, 42, 0.75)';
  ahCtx.lineWidth = 1.5;
  for (let i = 0; i < 5; i++) {
    ahCtx.beginPath();
    let cx = Math.random() * 256;
    let cy = Math.random() * 256;
    ahCtx.moveTo(cx, cy);
    for (let s = 0; s < 4; s++) {
      cx += (Math.random() - 0.5) * 48;
      cy += (Math.random() - 0.5) * 48;
      ahCtx.lineTo(cx, cy);
    }
    ahCtx.stroke();
  }
  const asphaltNormal = heightCanvasToNormalTexture(asphaltHeightCanvas, 1.8, maxAnisotropy, 2, 18);
  disposable.push(asphaltNormal);

  // Calibrated damp urban roughness map (catches soft neon reflections in damp tire tracks without mirror glare)
  const roughCanvas = document.createElement('canvas');
  roughCanvas.width = 256;
  roughCanvas.height = 256;
  const rctx = roughCanvas.getContext('2d')!;
  rctx.fillStyle = '#c4c4c4';
  rctx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 24; i++) {
    const px = Math.random() * 256;
    const py = Math.random() * 256;
    const rad = 18 + Math.random() * 34;
    const grad = rctx.createRadialGradient(px, py, 2, px, py, rad);
    grad.addColorStop(0, '#5a5a5a');
    grad.addColorStop(0.65, '#828282');
    grad.addColorStop(1, 'rgba(196,196,196,0)');
    rctx.fillStyle = grad;
    rctx.beginPath();
    rctx.arc(px, py, rad, 0, Math.PI * 2);
    rctx.fill();
  }
  const asphaltRoughness = configureTexture(new THREE.CanvasTexture(roughCanvas), false, maxAnisotropy, 2, 18);
  disposable.push(asphaltRoughness);

  // 2. Art Deco Sidewalk & Weathered Urban Concrete Slab
  const terrCanvas = document.createElement('canvas');
  terrCanvas.width = 256;
  terrCanvas.height = 256;
  const tctx = terrCanvas.getContext('2d')!;
  tctx.fillStyle = '#262d3a';
  tctx.fillRect(0, 0, 256, 256);
  tctx.strokeStyle = '#364154';
  tctx.lineWidth = 2;
  for (let i = 0; i <= 256; i += 64) {
    tctx.beginPath();
    tctx.moveTo(i, 0);
    tctx.lineTo(i, 256);
    tctx.moveTo(0, i);
    tctx.lineTo(256, i);
    tctx.stroke();
  }
  for (let i = 0; i < 1100; i++) {
    tctx.fillStyle = i % 4 === 0 ? 'rgba(255,42,133,0.04)' : i % 2 === 0 ? 'rgba(15,23,42,0.18)' : 'rgba(203,213,225,0.06)';
    tctx.fillRect(Math.random() * 256, Math.random() * 256, 2, 2);
  }
  const terrazzoMap = configureTexture(new THREE.CanvasTexture(terrCanvas), true, maxAnisotropy, 28, 28);
  disposable.push(terrazzoMap);

  const terrHeightCanvas = document.createElement('canvas');
  terrHeightCanvas.width = 256;
  terrHeightCanvas.height = 256;
  const thCtx = terrHeightCanvas.getContext('2d')!;
  thCtx.fillStyle = '#9a9a9a';
  thCtx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 1200; i++) {
    const v = 140 + Math.floor(Math.random() * 24);
    thCtx.fillStyle = `rgb(${v},${v},${v})`;
    thCtx.fillRect(Math.random() * 256, Math.random() * 256, 2, 2);
  }
  thCtx.strokeStyle = '#383838';
  thCtx.lineWidth = 3;
  for (let i = 0; i <= 256; i += 64) {
    thCtx.beginPath();
    thCtx.moveTo(i, 0);
    thCtx.lineTo(i, 256);
    thCtx.moveTo(0, i);
    thCtx.lineTo(256, i);
    thCtx.stroke();
  }
  const terrazzoNormal = heightCanvasToNormalTexture(terrHeightCanvas, 1.9, maxAnisotropy, 28, 28);
  disposable.push(terrazzoNormal);

  // 3. Golden South Beach Sand with Coastal Dune Ripples
  const sandCanvas = document.createElement('canvas');
  sandCanvas.width = 256;
  sandCanvas.height = 256;
  const sctx = sandCanvas.getContext('2d')!;
  sctx.fillStyle = '#c9a063';
  sctx.fillRect(0, 0, 256, 256);
  for (let y = 0; y < 256; y += 8) {
    sctx.fillStyle = y % 16 === 0 ? 'rgba(255,244,214,0.11)' : 'rgba(115,82,42,0.15)';
    sctx.fillRect(0, y, 256, 4);
  }
  for (let i = 0; i < 2000; i++) {
    sctx.fillStyle = Math.random() > 0.5 ? 'rgba(255,246,220,0.14)' : 'rgba(110,78,38,0.18)';
    sctx.fillRect(Math.random() * 256, Math.random() * 256, 2, 2);
  }
  const sandMap = configureTexture(new THREE.CanvasTexture(sandCanvas), true, maxAnisotropy, 4, 24);
  disposable.push(sandMap);

  const sandHeightCanvas = document.createElement('canvas');
  sandHeightCanvas.width = 256;
  sandHeightCanvas.height = 256;
  const shCtx = sandHeightCanvas.getContext('2d')!;
  for (let y = 0; y < 256; y++) {
    const wave = Math.sin((y / 256) * Math.PI * 16) * 28 + 128;
    shCtx.fillStyle = `rgb(${Math.round(wave)},${Math.round(wave)},${Math.round(wave)})`;
    shCtx.fillRect(0, y, 256, 1);
  }
  for (let i = 0; i < 2400; i++) {
    const v = 115 + Math.floor(Math.random() * 35);
    shCtx.fillStyle = `rgba(${v},${v},${v},0.45)`;
    shCtx.fillRect(Math.random() * 256, Math.random() * 256, 2, 2);
  }
  const sandNormal = heightCanvasToNormalTexture(sandHeightCanvas, 1.8, maxAnisotropy, 4, 24);
  disposable.push(sandNormal);

  // 3b. Lush Tropical Grass & Park Median
  const grassCanvas = document.createElement('canvas');
  grassCanvas.width = 256;
  grassCanvas.height = 256;
  const gctx = grassCanvas.getContext('2d')!;
  gctx.fillStyle = '#1b4f33';
  gctx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 2800; i++) {
    gctx.fillStyle =
      i % 3 === 0 ? 'rgba(74, 222, 128, 0.12)' : i % 2 === 0 ? 'rgba(12, 48, 28, 0.25)' : 'rgba(52, 211, 153, 0.08)';
    gctx.fillRect(Math.random() * 256, Math.random() * 256, 3, 2);
  }
  const grassMedianMap = configureTexture(new THREE.CanvasTexture(grassCanvas), true, maxAnisotropy, 6, 6);
  disposable.push(grassMedianMap);

  // 3c. Art Deco Stucco & Recessed Window Mullions Facade
  const facCanvas = document.createElement('canvas');
  facCanvas.width = 256;
  facCanvas.height = 256;
  const fctx = facCanvas.getContext('2d')!;
  fctx.fillStyle = '#d6d9df';
  fctx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 2200; i++) {
    fctx.fillStyle = Math.random() > 0.5 ? 'rgba(255,255,255,0.12)' : 'rgba(30,41,59,0.08)';
    fctx.fillRect(Math.random() * 256, Math.random() * 256, 2, 2);
  }
  fctx.fillStyle = 'rgba(15, 23, 42, 0.18)';
  fctx.fillRect(0, 124, 256, 6);
  fctx.fillRect(0, 246, 256, 10);
  for (let row = 0; row < 2; row++) {
    for (let col = 0; col < 4; col++) {
      const wx = 16 + col * 60;
      const wy = 24 + row * 124;
      fctx.fillStyle = '#334155';
      fctx.fillRect(wx - 3, wy - 3, 40, 68);
      fctx.fillStyle = '#0f172a';
      fctx.fillRect(wx, wy, 34, 62);
      fctx.fillStyle = (row + col) % 2 === 0 ? 'rgba(56,189,248,0.22)' : 'rgba(251,191,36,0.18)';
      fctx.fillRect(wx + 2, wy + 2, 30, 58);
      fctx.fillStyle = '#475569';
      fctx.fillRect(wx + 15, wy, 3, 62);
      fctx.fillRect(wx, wy + 29, 34, 3);
    }
  }
  const facadeMap = configureTexture(new THREE.CanvasTexture(facCanvas), true, maxAnisotropy, 2, 2);
  disposable.push(facadeMap);

  const facHeightCanvas = document.createElement('canvas');
  facHeightCanvas.width = 256;
  facHeightCanvas.height = 256;
  const fhCtx = facHeightCanvas.getContext('2d')!;
  fhCtx.fillStyle = '#a8a8a8';
  fhCtx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 2000; i++) {
    const v = 152 + Math.floor(Math.random() * 24);
    fhCtx.fillStyle = `rgb(${v},${v},${v})`;
    fhCtx.fillRect(Math.random() * 256, Math.random() * 256, 2, 2);
  }
  fhCtx.fillStyle = '#d4d4d4';
  fhCtx.fillRect(0, 124, 256, 6);
  fhCtx.fillRect(0, 246, 256, 10);
  for (let row = 0; row < 2; row++) {
    for (let col = 0; col < 4; col++) {
      const wx = 16 + col * 60;
      const wy = 24 + row * 124;
      fhCtx.fillStyle = '#c8c8c8';
      fhCtx.fillRect(wx - 3, wy - 3, 40, 68);
      fhCtx.fillStyle = '#363636';
      fhCtx.fillRect(wx, wy, 34, 62);
      fhCtx.fillStyle = '#707070';
      fhCtx.fillRect(wx + 15, wy, 3, 62);
      fhCtx.fillRect(wx, wy + 29, 34, 3);
    }
  }
  const facadeNormal = heightCanvasToNormalTexture(facHeightCanvas, 2.5, maxAnisotropy, 2, 2);
  disposable.push(facadeNormal);

  // 3d. Gritty Liberty-Style Brick & Stone Trim Building Facade
  const brickCanvas = document.createElement('canvas');
  brickCanvas.width = 256;
  brickCanvas.height = 256;
  const brCtx = brickCanvas.getContext('2d')!;
  brCtx.fillStyle = '#4c322b';
  brCtx.fillRect(0, 0, 256, 256);
  for (let row = 0; row < 32; row++) {
    const y = row * 8;
    const offset = row % 2 === 0 ? 0 : 12;
    for (let x = -12; x < 256; x += 24) {
      const shade = Math.floor(Math.random() * 18) - 9;
      brCtx.fillStyle = `rgb(${84 + shade},${52 + shade},${44 + shade})`;
      brCtx.fillRect(x + offset + 1, y + 1, 22, 6);
    }
  }
  // Stone cornice bands & recessed apartment sash windows
  brCtx.fillStyle = '#3b3f47';
  brCtx.fillRect(0, 120, 256, 10);
  brCtx.fillRect(0, 246, 256, 10);
  for (let r = 0; r < 2; r++) {
    for (let c = 0; c < 4; c++) {
      const wx = 18 + c * 60;
      const wy = 22 + r * 124;
      brCtx.fillStyle = '#52525b';
      brCtx.fillRect(wx - 3, wy - 4, 38, 72);
      brCtx.fillStyle = '#0c111a';
      brCtx.fillRect(wx, wy, 32, 62);
      if ((r * 3 + c) % 3 !== 0) {
        brCtx.fillStyle = (r + c) % 2 === 0 ? 'rgba(245, 158, 11, 0.36)' : 'rgba(56, 189, 248, 0.25)';
        brCtx.fillRect(wx + 2, wy + 2, 28, 58);
      }
      brCtx.fillStyle = '#27272a';
      brCtx.fillRect(wx, wy + 28, 32, 4);
    }
  }
  const brickFacadeMap = configureTexture(new THREE.CanvasTexture(brickCanvas), true, maxAnisotropy, 2, 2);
  disposable.push(brickFacadeMap);

  const brickHeightCanvas = document.createElement('canvas');
  brickHeightCanvas.width = 256;
  brickHeightCanvas.height = 256;
  const bhCtx = brickHeightCanvas.getContext('2d')!;
  bhCtx.fillStyle = '#565656';
  bhCtx.fillRect(0, 0, 256, 256);
  for (let row = 0; row < 32; row++) {
    const y = row * 8;
    const offset = row % 2 === 0 ? 0 : 12;
    for (let x = -12; x < 256; x += 24) {
      const v = 166 + Math.floor(Math.random() * 24);
      bhCtx.fillStyle = `rgb(${v},${v},${v})`;
      bhCtx.fillRect(x + offset + 1, y + 1, 22, 6);
    }
  }
  bhCtx.fillStyle = '#dadada';
  bhCtx.fillRect(0, 120, 256, 10);
  bhCtx.fillRect(0, 246, 256, 10);
  for (let r = 0; r < 2; r++) {
    for (let c = 0; c < 4; c++) {
      const wx = 18 + c * 60;
      const wy = 22 + r * 124;
      bhCtx.fillStyle = '#cfcfcf';
      bhCtx.fillRect(wx - 3, wy - 4, 38, 72);
      bhCtx.fillStyle = '#2a2a2a';
      bhCtx.fillRect(wx, wy, 32, 62);
      bhCtx.fillStyle = '#7c7c7c';
      bhCtx.fillRect(wx, wy + 28, 32, 4);
    }
  }
  const brickFacadeNormal = heightCanvasToNormalTexture(brickHeightCanvas, 2.8, maxAnisotropy, 2, 2);
  disposable.push(brickFacadeNormal);

  // 4. Downtown Skyscraper Illuminated Curtain-Wall Windows
  const skyWinCanvas = document.createElement('canvas');
  skyWinCanvas.width = 256;
  skyWinCanvas.height = 512;
  const wctx = skyWinCanvas.getContext('2d')!;
  wctx.fillStyle = '#111827';
  wctx.fillRect(0, 0, 256, 512);

  const emCanvas = document.createElement('canvas');
  emCanvas.width = 256;
  emCanvas.height = 512;
  const ectx = emCanvas.getContext('2d')!;
  ectx.fillStyle = '#000000';
  ectx.fillRect(0, 0, 256, 512);

  const cols = 8;
  const rows = 16;
  const cw = 256 / cols;
  const ch = 512 / rows;
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const litRoll = Math.random();
      const wx = c * cw + 4;
      const wy = r * ch + 5;
      const ww = cw - 8;
      const wh = ch - 10;

      wctx.fillStyle = '#1c2a3f';
      wctx.fillRect(wx, wy, ww, wh);

      if (litRoll > 0.56) {
        const winColor =
          litRoll > 0.9 ? '#ec4899' : litRoll > 0.74 ? '#0ea5e9' : '#f59e0b';
        wctx.fillStyle = winColor;
        wctx.fillRect(wx + 1, wy + 1, ww - 2, wh - 2);

        ectx.fillStyle = winColor;
        ectx.fillRect(wx + 1, wy + 1, ww - 2, wh - 2);
      }
    }
  }
  const skyscraperMap = configureTexture(new THREE.CanvasTexture(skyWinCanvas), true, maxAnisotropy, 2, 3);
  const skyscraperEmissive = configureTexture(new THREE.CanvasTexture(emCanvas), true, maxAnisotropy, 2, 3);
  disposable.push(skyscraperMap, skyscraperEmissive);

  // 5. Star Island Veined Warm Marble
  const marbleCanvas = document.createElement('canvas');
  marbleCanvas.width = 256;
  marbleCanvas.height = 256;
  const mctx = marbleCanvas.getContext('2d')!;
  mctx.fillStyle = '#e5ded0';
  mctx.fillRect(0, 0, 256, 256);
  mctx.strokeStyle = 'rgba(138, 124, 102, 0.45)';
  mctx.lineWidth = 2;
  for (let i = 0; i < 14; i++) {
    mctx.beginPath();
    mctx.moveTo(Math.random() * 256, 0);
    mctx.bezierCurveTo(Math.random() * 256, 85, Math.random() * 256, 170, Math.random() * 256, 256);
    mctx.stroke();
  }
  const marbleMap = configureTexture(new THREE.CanvasTexture(marbleCanvas), true, maxAnisotropy, 2, 2);
  disposable.push(marbleMap);

  const marbleHeightCanvas = document.createElement('canvas');
  marbleHeightCanvas.width = 256;
  marbleHeightCanvas.height = 256;
  const mhCtx = marbleHeightCanvas.getContext('2d')!;
  mhCtx.fillStyle = '#9e9e9e';
  mhCtx.fillRect(0, 0, 256, 256);
  mhCtx.strokeStyle = '#606060';
  mhCtx.lineWidth = 2;
  for (let i = 0; i <= 256; i += 64) {
    mhCtx.beginPath();
    mhCtx.moveTo(i, 0);
    mhCtx.lineTo(i, 256);
    mhCtx.moveTo(0, i);
    mhCtx.lineTo(256, i);
    mhCtx.stroke();
  }
  const marbleNormal = heightCanvasToNormalTexture(marbleHeightCanvas, 1.35, maxAnisotropy, 2, 2);
  disposable.push(marbleNormal);

  // 6. Palm Bark Rings
  const barkCanvas = document.createElement('canvas');
  barkCanvas.width = 128;
  barkCanvas.height = 256;
  const bctx = barkCanvas.getContext('2d')!;
  bctx.fillStyle = '#58402e';
  bctx.fillRect(0, 0, 128, 256);
  for (let y = 0; y < 256; y += 14) {
    bctx.fillStyle = '#3a291c';
    bctx.fillRect(0, y, 128, 5);
    bctx.fillStyle = '#6e523c';
    bctx.fillRect(0, y + 5, 128, 3);
  }
  const palmBarkMap = configureTexture(new THREE.CanvasTexture(barkCanvas), true, maxAnisotropy, 1, 4);
  disposable.push(palmBarkMap);

  const barkHeightCanvas = document.createElement('canvas');
  barkHeightCanvas.width = 128;
  barkHeightCanvas.height = 256;
  const brhCtx = barkHeightCanvas.getContext('2d')!;
  brhCtx.fillStyle = '#888888';
  brhCtx.fillRect(0, 0, 128, 256);
  for (let y = 0; y < 256; y += 14) {
    brhCtx.fillStyle = '#404040';
    brhCtx.fillRect(0, y, 128, 5);
    brhCtx.fillStyle = '#c8c8c8';
    brhCtx.fillRect(0, y + 5, 128, 4);
  }
  const palmBarkNormal = heightCanvasToNormalTexture(barkHeightCanvas, 2.4, maxAnisotropy, 1, 4);
  disposable.push(palmBarkNormal);

  // 7. Moody Liberty Dusk + 80s Neon Horizon Sky Dome
  const skyCanvas = document.createElement('canvas');
  skyCanvas.width = 512;
  skyCanvas.height = 512;
  const skyCtx = skyCanvas.getContext('2d')!;
  const skyGrad = skyCtx.createLinearGradient(0, 0, 0, 512);
  skyGrad.addColorStop(0.0, '#090d16');
  skyGrad.addColorStop(0.32, '#171d2c');
  skyGrad.addColorStop(0.52, '#3c2444');
  skyGrad.addColorStop(0.67, '#9e335c');
  skyGrad.addColorStop(0.77, '#d97736');
  skyGrad.addColorStop(0.86, '#1a1f2b');
  skyGrad.addColorStop(1.0, '#0a0d14');
  skyCtx.fillStyle = skyGrad;
  skyCtx.fillRect(0, 0, 512, 512);

  const skyDomeMap = new THREE.CanvasTexture(skyCanvas);
  skyDomeMap.colorSpace = THREE.SRGBColorSpace;
  skyDomeMap.needsUpdate = true;
  disposable.push(skyDomeMap);

  // 8. Crisp Neon Marquee Sign Texture Generator
  const createNeonSignTexture = (label: string, accentHex: string, bgHex = '#0a0c14') => {
    const c = document.createElement('canvas');
    c.width = 512;
    c.height = 128;
    const ctx = c.getContext('2d')!;

    ctx.fillStyle = bgHex;
    ctx.fillRect(0, 0, 512, 128);

    ctx.strokeStyle = accentHex;
    ctx.lineWidth = 6;
    ctx.strokeRect(8, 8, 496, 112);

    ctx.shadowColor = accentHex;
    ctx.shadowBlur = 10;
    ctx.fillStyle = '#f8fafc';
    ctx.font = 'bold 42px "Chakra Petch", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(label, 256, 66);

    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = Math.min(8, Math.max(1, maxAnisotropy));
    tex.needsUpdate = true;
    disposable.push(tex);
    return tex;
  };

  // 9. Ocean Drive Wooden Boardwalk Planks
  const bwCanvas = document.createElement('canvas');
  bwCanvas.width = 256;
  bwCanvas.height = 256;
  const bwCtx = bwCanvas.getContext('2d')!;
  bwCtx.fillStyle = '#6b4a34';
  bwCtx.fillRect(0, 0, 256, 256);
  for (let y = 0; y < 256; y += 32) {
    bwCtx.fillStyle = y % 64 === 0 ? '#77533b' : '#60412d';
    bwCtx.fillRect(0, y, 256, 30);
    bwCtx.fillStyle = '#382417';
    bwCtx.fillRect(0, y + 30, 256, 2);
  }
  const boardwalkMap = configureTexture(new THREE.CanvasTexture(bwCanvas), true, maxAnisotropy, 2, 24);
  disposable.push(boardwalkMap);

  const bwHeightCanvas = document.createElement('canvas');
  bwHeightCanvas.width = 256;
  bwHeightCanvas.height = 256;
  const bwhCtx = bwHeightCanvas.getContext('2d')!;
  bwhCtx.fillStyle = '#a0a0a0';
  bwhCtx.fillRect(0, 0, 256, 256);
  for (let y = 0; y < 256; y += 32) {
    const shade = y % 64 === 0 ? 172 : 158;
    bwhCtx.fillStyle = `rgb(${shade},${shade},${shade})`;
    bwhCtx.fillRect(0, y, 256, 29);
    bwhCtx.fillStyle = '#282828';
    bwhCtx.fillRect(0, y + 29, 256, 3);
  }
  const boardwalkNormal = heightCanvasToNormalTexture(bwHeightCanvas, 2.3, maxAnisotropy, 2, 24);
  disposable.push(boardwalkNormal);

  // 10. SunBank Vault Brushed Steel Floor/Wall
  const vmCanvas = document.createElement('canvas');
  vmCanvas.width = 256;
  vmCanvas.height = 256;
  const vmCtx = vmCanvas.getContext('2d')!;
  vmCtx.fillStyle = '#334155';
  vmCtx.fillRect(0, 0, 256, 256);
  vmCtx.strokeStyle = '#1e293b';
  vmCtx.lineWidth = 3;
  for (let x = 0; x <= 256; x += 64) {
    vmCtx.beginPath();
    vmCtx.moveTo(x, 0);
    vmCtx.lineTo(x, 256);
    vmCtx.stroke();
  }
  for (let y = 0; y <= 256; y += 64) {
    vmCtx.beginPath();
    vmCtx.moveTo(0, y);
    vmCtx.lineTo(256, y);
    vmCtx.stroke();
  }
  const vaultMetalMap = configureTexture(new THREE.CanvasTexture(vmCanvas), true, maxAnisotropy, 4, 4);
  disposable.push(vaultMetalMap);

  const vmHeightCanvas = document.createElement('canvas');
  vmHeightCanvas.width = 256;
  vmHeightCanvas.height = 256;
  const vmhCtx = vmHeightCanvas.getContext('2d')!;
  vmhCtx.fillStyle = '#a4a4a4';
  vmhCtx.fillRect(0, 0, 256, 256);
  vmhCtx.strokeStyle = '#363636';
  vmhCtx.lineWidth = 4;
  for (let x = 0; x <= 256; x += 64) {
    vmhCtx.beginPath();
    vmhCtx.moveTo(x, 0);
    vmhCtx.lineTo(x, 256);
    vmhCtx.stroke();
  }
  for (let y = 0; y <= 256; y += 64) {
    vmhCtx.beginPath();
    vmhCtx.moveTo(0, y);
    vmhCtx.lineTo(256, y);
    vmhCtx.stroke();
  }
  vmhCtx.fillStyle = '#e0e0e0';
  for (let x = 0; x < 256; x += 64) {
    for (let y = 0; y < 256; y += 64) {
      vmhCtx.fillRect(x + 8, y + 8, 4, 4);
      vmhCtx.fillRect(x + 52, y + 8, 4, 4);
      vmhCtx.fillRect(x + 8, y + 52, 4, 4);
      vmhCtx.fillRect(x + 52, y + 52, 4, 4);
    }
  }
  const vaultMetalNormal = heightCanvasToNormalTexture(vmHeightCanvas, 2.2, maxAnisotropy, 4, 4);
  disposable.push(vaultMetalNormal);

  // 11. Art Deco Club & Casino Geometric Carpet
  const ccCanvas = document.createElement('canvas');
  ccCanvas.width = 256;
  ccCanvas.height = 256;
  const ccCtx = ccCanvas.getContext('2d')!;
  ccCtx.fillStyle = '#1c0b28';
  ccCtx.fillRect(0, 0, 256, 256);
  ccCtx.strokeStyle = '#db2777';
  ccCtx.lineWidth = 3;
  for (let gx = 0; gx < 256; gx += 64) {
    for (let gy = 0; gy < 256; gy += 64) {
      ccCtx.beginPath();
      ccCtx.moveTo(gx + 32, gy + 6);
      ccCtx.lineTo(gx + 58, gy + 32);
      ccCtx.lineTo(gx + 32, gy + 58);
      ccCtx.lineTo(gx + 6, gy + 32);
      ccCtx.closePath();
      ccCtx.stroke();
    }
  }
  const clubCarpetMap = configureTexture(new THREE.CanvasTexture(ccCanvas), true, maxAnisotropy, 4, 4);
  disposable.push(clubCarpetMap);

  // 12. 1980s Miami Octagonal STOP Sign
  const stopCanvas = document.createElement('canvas');
  stopCanvas.width = 128;
  stopCanvas.height = 128;
  const stCtx = stopCanvas.getContext('2d')!;
  stCtx.fillStyle = '#b91c1c';
  stCtx.fillRect(0, 0, 128, 128);
  stCtx.strokeStyle = '#ffffff';
  stCtx.lineWidth = 8;
  stCtx.strokeRect(8, 8, 112, 112);
  stCtx.fillStyle = '#ffffff';
  stCtx.font = 'bold 34px sans-serif';
  stCtx.textAlign = 'center';
  stCtx.textBaseline = 'middle';
  stCtx.fillText('STOP', 64, 65);
  const stopSignMap = configureTexture(new THREE.CanvasTexture(stopCanvas), true, maxAnisotropy, 1, 1);
  disposable.push(stopSignMap);

  // 13. MIA '86 Airport & Military Airfield Runway Asphalt
  const rwCanvas = document.createElement('canvas');
  rwCanvas.width = 512;
  rwCanvas.height = 256;
  const rwCtx = rwCanvas.getContext('2d')!;
  rwCtx.fillStyle = '#181c26';
  rwCtx.fillRect(0, 0, 512, 256);
  rwCtx.fillStyle = '#cbd5e1';
  rwCtx.fillRect(0, 10, 512, 7);
  rwCtx.fillRect(0, 239, 512, 7);
  for (let rx = 24; rx < 488; rx += 64) {
    rwCtx.fillRect(rx, 123, 36, 10);
  }
  rwCtx.fillStyle = '#eab308';
  rwCtx.fillRect(0, 0, 512, 4);
  const runwayMap = configureTexture(new THREE.CanvasTexture(rwCanvas), true, maxAnisotropy, 4, 1);
  disposable.push(runwayMap);

  // 14. 1980s Fast-Food Retro Checkered Diner Tile
  const dfCanvas = document.createElement('canvas');
  dfCanvas.width = 256;
  dfCanvas.height = 256;
  const dfCtx = dfCanvas.getContext('2d')!;
  for (let y = 0; y < 8; y++) {
    for (let x = 0; x < 8; x++) {
      dfCtx.fillStyle = (x + y) % 2 === 0 ? '#e2e8f0' : '#1e293b';
      dfCtx.fillRect(x * 32, y * 32, 32, 32);
    }
  }
  const dinerFloorMap = configureTexture(new THREE.CanvasTexture(dfCanvas), true, maxAnisotropy, 5, 4);
  disposable.push(dinerFloorMap);

  // 15. Dealership Glossy Slate & Teal Showroom Floor
  const srCanvas = document.createElement('canvas');
  srCanvas.width = 256;
  srCanvas.height = 256;
  const srCtx = srCanvas.getContext('2d')!;
  srCtx.fillStyle = '#0f172a';
  srCtx.fillRect(0, 0, 256, 256);
  srCtx.strokeStyle = '#06b6d4';
  srCtx.lineWidth = 2;
  for (let i = 0; i <= 256; i += 64) {
    srCtx.beginPath();
    srCtx.moveTo(i, 0);
    srCtx.lineTo(i, 256);
    srCtx.moveTo(0, i);
    srCtx.lineTo(256, i);
    srCtx.stroke();
  }
  const showroomFloorMap = configureTexture(new THREE.CanvasTexture(srCanvas), true, maxAnisotropy, 4, 4);
  disposable.push(showroomFloorMap);

  // 16. Fort Biscayne Military Armor & Olive Drab Steel Plating
  const camoCanvas = document.createElement('canvas');
  camoCanvas.width = 256;
  camoCanvas.height = 256;
  const cmCtx = camoCanvas.getContext('2d')!;
  cmCtx.fillStyle = '#3b4628';
  cmCtx.fillRect(0, 0, 256, 256);
  const blotches = ['#2c341d', '#4f5d36', '#242b18', '#5c6142'];
  for (let i = 0; i < 42; i++) {
    cmCtx.fillStyle = blotches[i % blotches.length];
    cmCtx.beginPath();
    cmCtx.ellipse(
      Math.random() * 256,
      Math.random() * 256,
      14 + Math.random() * 28,
      10 + Math.random() * 20,
      Math.random() * Math.PI,
      0,
      Math.PI * 2
    );
    cmCtx.fill();
  }
  // Panel rivets + hazard stencil band
  cmCtx.strokeStyle = 'rgba(15, 23, 12, 0.55)';
  cmCtx.lineWidth = 3;
  cmCtx.strokeRect(4, 4, 248, 248);
  cmCtx.fillStyle = '#eab308';
  cmCtx.fillRect(0, 234, 256, 12);
  cmCtx.fillStyle = '#18181b';
  for (let hx = 0; hx < 256; hx += 28) {
    cmCtx.fillRect(hx, 234, 14, 12);
  }
  const camoMetalMap = configureTexture(new THREE.CanvasTexture(camoCanvas), true, maxAnisotropy, 2, 2);
  disposable.push(camoMetalMap);

  const camoHeightCanvas = document.createElement('canvas');
  camoHeightCanvas.width = 256;
  camoHeightCanvas.height = 256;
  const cmhCtx = camoHeightCanvas.getContext('2d')!;
  cmhCtx.fillStyle = '#9a9a9a';
  cmhCtx.fillRect(0, 0, 256, 256);
  cmhCtx.strokeStyle = '#323232';
  cmhCtx.lineWidth = 4;
  cmhCtx.strokeRect(4, 4, 248, 248);
  cmhCtx.fillStyle = '#e0e0e0';
  for (let r = 16; r <= 240; r += 28) {
    cmhCtx.fillRect(r, 12, 4, 4);
    cmhCtx.fillRect(r, 224, 4, 4);
    cmhCtx.fillRect(12, r, 4, 4);
    cmhCtx.fillRect(240, r, 4, 4);
  }
  const camoMetalNormal = heightCanvasToNormalTexture(camoHeightCanvas, 2.4, maxAnisotropy, 2, 2);
  disposable.push(camoMetalNormal);

  // 17. Underwater Caustic Coral Seabed Sand
  const coralCanvas = document.createElement('canvas');
  coralCanvas.width = 256;
  coralCanvas.height = 256;
  const crCtx = coralCanvas.getContext('2d')!;
  crCtx.fillStyle = '#1d4d57';
  crCtx.fillRect(0, 0, 256, 256);
  crCtx.strokeStyle = 'rgba(103, 232, 249, 0.28)';
  crCtx.lineWidth = 3;
  for (let i = 0; i < 18; i++) {
    crCtx.beginPath();
    crCtx.arc(Math.random() * 256, Math.random() * 256, 16 + Math.random() * 26, 0, Math.PI * 2);
    crCtx.stroke();
  }
  for (let i = 0; i < 1400; i++) {
    crCtx.fillStyle = i % 2 === 0 ? 'rgba(186, 230, 253, 0.14)' : 'rgba(12, 74, 110, 0.25)';
    crCtx.fillRect(Math.random() * 256, Math.random() * 256, 2, 2);
  }
  const coralSandMap = configureTexture(new THREE.CanvasTexture(coralCanvas), true, maxAnisotropy, 18, 18);
  disposable.push(coralSandMap);

  const coralHeightCanvas = document.createElement('canvas');
  coralHeightCanvas.width = 256;
  coralHeightCanvas.height = 256;
  const crhCtx = coralHeightCanvas.getContext('2d')!;
  for (let y = 0; y < 256; y++) {
    const wave = Math.sin((y / 256) * Math.PI * 12) * 26 + 128;
    crhCtx.fillStyle = `rgb(${Math.round(wave)},${Math.round(wave)},${Math.round(wave)})`;
    crhCtx.fillRect(0, y, 256, 1);
  }
  for (let i = 0; i < 1200; i++) {
    const v = 110 + Math.floor(Math.random() * 48);
    crhCtx.fillStyle = `rgba(${v},${v},${v},0.4)`;
    crhCtx.fillRect(Math.random() * 256, Math.random() * 256, 3, 2);
  }
  const coralSandNormal = heightCanvasToNormalTexture(coralHeightCanvas, 1.9, maxAnisotropy, 18, 18);
  disposable.push(coralSandNormal);

  // 18. Character Wardrobe PBR Textures (Subtle Neutral Twill Suit Weave, Leather Pebble, Skin Micro-Relief)
  const weaveCanvas = document.createElement('canvas');
  weaveCanvas.width = 128;
  weaveCanvas.height = 128;
  const wvCtx = weaveCanvas.getContext('2d')!;
  wvCtx.fillStyle = '#f2f2f4';
  wvCtx.fillRect(0, 0, 128, 128);
  for (let y = 0; y < 128; y += 2) {
    for (let x = 0; x < 128; x += 2) {
      const twill = ((x + y) >> 1) % 4;
      const v = twill === 0 ? 255 : twill === 1 ? 242 : twill === 2 ? 232 : 246;
      wvCtx.fillStyle = `rgb(${v},${v},${v})`;
      wvCtx.fillRect(x, y, 2, 2);
    }
  }
  const suitWeaveMap = configureTexture(new THREE.CanvasTexture(weaveCanvas), true, maxAnisotropy, 5, 5);
  disposable.push(suitWeaveMap);

  const weaveHeightCanvas = document.createElement('canvas');
  weaveHeightCanvas.width = 128;
  weaveHeightCanvas.height = 128;
  const whCtx = weaveHeightCanvas.getContext('2d')!;
  for (let y = 0; y < 128; y += 2) {
    for (let x = 0; x < 128; x += 2) {
      const twill = ((x + y) >> 1) % 4;
      const v = twill === 0 ? 185 : twill === 1 ? 140 : twill === 2 ? 96 : 155;
      whCtx.fillStyle = `rgb(${v},${v},${v})`;
      whCtx.fillRect(x, y, 2, 2);
    }
  }
  const fabricWeaveNormal = heightCanvasToNormalTexture(weaveHeightCanvas, 1.35, maxAnisotropy, 5, 5);
  disposable.push(fabricWeaveNormal);

  const leatherHeightCanvas = document.createElement('canvas');
  leatherHeightCanvas.width = 128;
  leatherHeightCanvas.height = 128;
  const lhCtx = leatherHeightCanvas.getContext('2d')!;
  lhCtx.fillStyle = '#888888';
  lhCtx.fillRect(0, 0, 128, 128);
  for (let i = 0; i < 620; i++) {
    const px = Math.random() * 128;
    const py = Math.random() * 128;
    const rad = 2.2 + Math.random() * 3.2;
    const v = 138 + Math.floor(Math.random() * 44);
    lhCtx.fillStyle = `rgba(${v},${v},${v},0.55)`;
    lhCtx.beginPath();
    lhCtx.arc(px, py, rad, 0, Math.PI * 2);
    lhCtx.fill();
  }
  const leatherNormal = heightCanvasToNormalTexture(leatherHeightCanvas, 1.55, maxAnisotropy, 4, 4);
  disposable.push(leatherNormal);

  const skinHeightCanvas = document.createElement('canvas');
  skinHeightCanvas.width = 128;
  skinHeightCanvas.height = 128;
  const skCtx = skinHeightCanvas.getContext('2d')!;
  skCtx.fillStyle = '#828282';
  skCtx.fillRect(0, 0, 128, 128);
  for (let i = 0; i < 1600; i++) {
    const v = 114 + Math.floor(Math.random() * 32);
    skCtx.fillStyle = `rgb(${v},${v},${v})`;
    skCtx.fillRect(Math.random() * 128, Math.random() * 128, 1.5, 1.5);
  }
  const skinMicroNormal = heightCanvasToNormalTexture(skinHeightCanvas, 0.72, maxAnisotropy, 3, 3);
  disposable.push(skinMicroNormal);

  return {
    asphaltMap,
    asphaltRoughness,
    asphaltNormal,
    terrazzoMap,
    terrazzoNormal,
    sandMap,
    sandNormal,
    grassMedianMap,
    facadeMap,
    facadeNormal,
    brickFacadeMap,
    brickFacadeNormal,
    skyscraperMap,
    skyscraperEmissive,
    marbleMap,
    marbleNormal,
    palmBarkMap,
    palmBarkNormal,
    skyDomeMap,
    boardwalkMap,
    boardwalkNormal,
    vaultMetalMap,
    vaultMetalNormal,
    clubCarpetMap,
    stopSignMap,
    runwayMap,
    dinerFloorMap,
    showroomFloorMap,
    camoMetalMap,
    camoMetalNormal,
    coralSandMap,
    coralSandNormal,
    suitWeaveMap,
    fabricWeaveNormal,
    leatherNormal,
    skinMicroNormal,
    createNeonSignTexture,
    disposeAll: () => {
      disposable.forEach((t) => t.dispose());
    },
  };
}
