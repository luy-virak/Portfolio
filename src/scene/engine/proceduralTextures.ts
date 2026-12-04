import * as THREE from 'three';
import { EXTRA_BUILDINGS, POND_DIR, ZONES } from '@/config/planet.config';
import { createRng, dirToCanvasXY } from './sphereMath';

export interface RoadNetwork {
  mainLoopPoints: THREE.Vector3[];
  southBranchPoints: THREE.Vector3[];
  backBranchPoints: THREE.Vector3[];
  allRoadPoints: THREE.Vector3[];
}

export function createPlanetTextures(roads: RoadNetwork): {
  map: THREE.CanvasTexture;
  bumpMap: THREE.CanvasTexture;
} {
  const w = 2048;
  const h = 1024;
  const rng = createRng(77119);

  const colorCanvas = document.createElement('canvas');
  colorCanvas.width = w;
  colorCanvas.height = h;
  const ctx = colorCanvas.getContext('2d')!;

  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = w;
  bumpCanvas.height = h;
  const bctx = bumpCanvas.getContext('2d')!;

  // Muted aesthetic olive-sage meadow gradient
  const baseGrad = ctx.createLinearGradient(0, 0, 0, h);
  baseGrad.addColorStop(0, '#788844');
  baseGrad.addColorStop(0.22, '#86954C');
  baseGrad.addColorStop(0.5, '#8C9B50');
  baseGrad.addColorStop(0.78, '#83934A');
  baseGrad.addColorStop(1, '#758542');
  ctx.fillStyle = baseGrad;
  ctx.fillRect(0, 0, w, h);

  bctx.fillStyle = '#808080';
  bctx.fillRect(0, 0, w, h);

  function drawWrappedCircle(
    targetCtx: CanvasRenderingContext2D,
    x: number,
    y: number,
    rx: number,
    ry: number,
    fillStyle: string
  ) {
    targetCtx.fillStyle = fillStyle;
    for (const ox of [-w, 0, w]) {
      if (x + ox + rx < 0 || x + ox - rx > w) continue;
      targetCtx.beginPath();
      targetCtx.ellipse(x + ox, y, rx, ry, 0, 0, Math.PI * 2);
      targetCtx.fill();
    }
  }

  // Painterly olive-moss & sunlit sage washes
  const meadowPatches = [
    'rgba(107, 123, 56, 0.22)',
    'rgba(154, 168, 86, 0.20)',
    'rgba(96, 114, 52, 0.20)',
    'rgba(164, 174, 96, 0.16)',
    'rgba(122, 136, 66, 0.18)',
  ];
  for (let i = 0; i < 320; i++) {
    const px = rng() * w;
    const py = rng() * h;
    const latStretch = 1 / Math.max(0.28, Math.sin((py / h) * Math.PI));
    const ry = 22 + rng() * 68;
    const rx = Math.min(260, ry * latStretch);
    const col = meadowPatches[Math.floor(rng() * meadowPatches.length)];
    drawWrappedCircle(ctx, px, py, rx, ry, col);
  }

  // Fine directional grass strokes & tactile stippling
  for (let i = 0; i < 11000; i++) {
    const px = rng() * w;
    const py = rng() * h;
    const len = 3 + rng() * 7;
    const shade = rng();
    ctx.strokeStyle =
      shade > 0.55
        ? 'rgba(169, 178, 102, 0.22)'
        : shade > 0.22
          ? 'rgba(92, 108, 48, 0.20)'
          : 'rgba(134, 146, 76, 0.20)';
    ctx.lineWidth = 1 + rng() * 1.1;
    ctx.beginPath();
    ctx.moveTo(px, py);
    ctx.lineTo(px + (rng() - 0.5) * 3, py - len);
    ctx.stroke();

    if (i % 3 === 0) {
      bctx.fillStyle = shade > 0.5 ? 'rgba(165,165,165,0.22)' : 'rgba(95,95,95,0.22)';
      bctx.fillRect(px, py, 2, 3);
    }
  }

  // Feathered sandy-ochre dirt roads
  function stampPath(points: THREE.Vector3[], outerRadius: number, innerRadius: number) {
    for (const dir of points) {
      const { x, y } = dirToCanvasXY(dir, w, h);
      const latStretch = 1 / Math.max(0.32, Math.sin((y / h) * Math.PI));
      drawWrappedCircle(
        ctx,
        x,
        y,
        outerRadius * latStretch,
        outerRadius,
        'rgba(168, 142, 92, 0.42)'
      );
      drawWrappedCircle(
        bctx,
        x,
        y,
        outerRadius * 0.95 * latStretch,
        outerRadius * 0.95,
        'rgba(104, 104, 104, 0.35)'
      );
    }
    for (const dir of points) {
      const { x, y } = dirToCanvasXY(dir, w, h);
      const latStretch = 1 / Math.max(0.32, Math.sin((y / h) * Math.PI));
      drawWrappedCircle(
        ctx,
        x,
        y,
        innerRadius * latStretch,
        innerRadius,
        'rgba(205, 179, 128, 0.85)'
      );
      drawWrappedCircle(
        bctx,
        x,
        y,
        innerRadius * 0.85 * latStretch,
        innerRadius * 0.85,
        'rgba(92, 92, 92, 0.48)'
      );
    }
    for (let i = 0; i < points.length; i++) {
      const { x, y } = dirToCanvasXY(points[i], w, h);
      const latStretch = 1 / Math.max(0.32, Math.sin((y / h) * Math.PI));
      drawWrappedCircle(
        ctx,
        x,
        y,
        innerRadius * 0.52 * latStretch,
        innerRadius * 0.52,
        'rgba(218, 196, 148, 0.45)'
      );
      for (let p = 0; p < 3; p++) {
        const ox = (rng() - 0.5) * innerRadius * 1.4 * latStretch;
        const oy = (rng() - 0.5) * innerRadius * 1.4;
        ctx.fillStyle =
          rng() > 0.5 ? 'rgba(146, 122, 82, 0.42)' : 'rgba(232, 214, 174, 0.45)';
        ctx.fillRect(x + ox, y + oy, 2.2, 2.2);
      }
    }
  }

  stampPath(roads.mainLoopPoints, 25, 16);
  stampPath(roads.southBranchPoints, 21, 13);
  stampPath(roads.backBranchPoints, 21, 13);

  // Soft dirt yard pads around major landmarks
  const yardCenters = [
    ZONES.about.dir,
    ZONES.work.dir,
    ZONES.contact.dir,
    EXTRA_BUILDINGS.school.dir,
    EXTRA_BUILDINGS.cafe.dir,
  ];
  for (const yd of yardCenters) {
    const { x, y } = dirToCanvasXY(yd, w, h);
    const latStretch = 1 / Math.max(0.32, Math.sin((y / h) * Math.PI));
    drawWrappedCircle(ctx, x, y, 36 * latStretch, 36, 'rgba(188, 166, 114, 0.36)');
  }

  // Sandy-mossy shoreline rim around the pond
  {
    const { x, y } = dirToCanvasXY(POND_DIR, w, h);
    const latStretch = 1 / Math.max(0.32, Math.sin((y / h) * Math.PI));
    drawWrappedCircle(ctx, x, y, 42 * latStretch, 34, 'rgba(154, 146, 102, 0.55)');
  }

  const map = new THREE.CanvasTexture(colorCanvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = THREE.RepeatWrapping;
  map.wrapT = THREE.ClampToEdgeWrapping;
  map.anisotropy = 8;

  const bumpMap = new THREE.CanvasTexture(bumpCanvas);
  bumpMap.wrapS = THREE.RepeatWrapping;
  bumpMap.wrapT = THREE.ClampToEdgeWrapping;
  bumpMap.anisotropy = 4;

  return { map, bumpMap };
}

export function createWoodPlankTexture(
  baseHex: string,
  lineHex: string,
  plankCount = 8
): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, 256, 256);

  const step = 256 / plankCount;
  for (let i = 0; i < plankCount; i++) {
    const y = i * step;
    ctx.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.04)';
    ctx.fillRect(0, y, 256, step);
    ctx.fillStyle = lineHex;
    ctx.fillRect(0, y, 256, 2.2);
    ctx.strokeStyle = 'rgba(0,0,0,0.07)';
    ctx.lineWidth = 1;
    for (let g = 0; g < 4; g++) {
      const gy = y + 5 + g * (step / 4.4);
      ctx.beginPath();
      ctx.moveTo(0, gy);
      ctx.bezierCurveTo(80, gy + 1.5, 170, gy - 1.5, 256, gy);
      ctx.stroke();
    }
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  return tex;
}

export function createRoofShingleTexture(
  baseHex: string,
  darkHex: string,
  lightHex: string
): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, 256, 256);

  const rows = 8;
  const cols = 6;
  const rh = 256 / rows;
  const cw = 256 / cols;
  for (let r = 0; r < rows; r++) {
    const offset = (r % 2) * (cw * 0.5);
    for (let col = -1; col <= cols; col++) {
      const x = col * cw + offset;
      const y = r * rh;
      ctx.fillStyle = (r + col) % 3 === 0 ? lightHex : baseHex;
      ctx.fillRect(x + 1, y + 1, cw - 2, rh - 2);
      ctx.fillStyle = darkHex;
      ctx.fillRect(x, y + rh - 3, cw, 3);
      ctx.fillRect(x + cw - 2, y, 2, rh);
    }
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2, 2);
  return tex;
}

export function createBrickTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#D9CEB8';
  ctx.fillRect(0, 0, 256, 256);

  const rows = 10;
  const cols = 5;
  const rh = 256 / rows;
  const cw = 256 / cols;
  const shades = ['#A75440', '#9B4C39', '#B35E48', '#8F4635'];
  for (let r = 0; r < rows; r++) {
    const off = (r % 2) * (cw * 0.5);
    for (let col = -1; col <= cols; col++) {
      ctx.fillStyle = shades[(r * 3 + col + 10) % shades.length];
      ctx.fillRect(col * cw + off + 2, r * rh + 2, cw - 4, rh - 4);
    }
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2, 1);
  return tex;
}

export function createBarkTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 128;
  c.height = 128;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#5B402D';
  ctx.fillRect(0, 0, 128, 128);
  for (let i = 0; i < 65; i++) {
    const x = (i * 19) % 128;
    ctx.fillStyle = i % 2 === 0 ? '#462F20' : '#6F5039';
    ctx.fillRect(x, 0, 2 + (i % 3), 128);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  return tex;
}

export function createPineFoliageTexture(
  baseHex: string,
  highlightHex: string,
  shadowHex: string
): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, 256, 256);

  const grad = ctx.createLinearGradient(0, 0, 0, 256);
  grad.addColorStop(0, highlightHex);
  grad.addColorStop(0.52, baseHex);
  grad.addColorStop(1, shadowHex);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 256, 256);

  const rng = createRng(9931);
  for (let i = 0; i < 680; i++) {
    const x = rng() * 256;
    const y = rng() * 256;
    const len = 8 + rng() * 14;
    const ang = Math.PI * 0.5 + (rng() - 0.5) * 0.9;
    ctx.strokeStyle = rng() > 0.48 ? highlightHex : shadowHex;
    ctx.globalAlpha = 0.28 + rng() * 0.26;
    ctx.lineWidth = 1.6 + rng() * 1.8;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + Math.cos(ang) * len, y + Math.sin(ang) * len);
    ctx.stroke();
  }
  ctx.globalAlpha = 1;

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.anisotropy = 4;
  return tex;
}

export function createWaterTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d')!;
  const grad = ctx.createRadialGradient(128, 128, 18, 128, 128, 128);
  grad.addColorStop(0, '#4E9FB5');
  grad.addColorStop(0.65, '#357F96');
  grad.addColorStop(1, '#27657A');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 256, 256);

  ctx.strokeStyle = 'rgba(225, 246, 255, 0.28)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 18; i++) {
    const x = 32 + ((i * 53) % 180);
    const y = 32 + ((i * 79) % 180);
    ctx.beginPath();
    ctx.arc(x, y, 8 + (i % 4) * 5, 0.2, 2.3);
    ctx.stroke();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createStripedAwningTexture(hexA: string, hexB: string): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 128;
  const ctx = c.getContext('2d')!;
  const stripes = 8;
  const sw = 256 / stripes;
  for (let i = 0; i < stripes; i++) {
    ctx.fillStyle = i % 2 === 0 ? hexA : hexB;
    ctx.fillRect(i * sw, 0, sw, 128);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}
