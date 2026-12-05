import { TILE, VIEW_H, VIEW_W } from './constants';

export interface LightSource {
  x: number;
  y: number;
  radius: number;
  r: number;
  g: number;
  b: number;
  castShadows?: boolean;
  revealMap?: boolean;
}

// Distance falloff lookup. Gentler than a quadratic curve so the rim of each light stays
// readable while everything beyond the radius still falls to black.
const ATT_LUT = new Float32Array(256);
for (let i = 0; i < 256; i++) {
  const n = i / 255;
  ATT_LUT[i] = Math.pow(1 - n, 1.35) * (1 + 0.35 * n);
}

const NUM_RAYS = 256;
const INV_TAU = 1 / (Math.PI * 2);
const COS_LUT = new Float32Array(NUM_RAYS);
const SIN_LUT = new Float32Array(NUM_RAYS);

for (let i = 0; i < NUM_RAYS; i++) {
  const a = (i / NUM_RAYS) * Math.PI * 2 - Math.PI; // matches Math.atan2 range [-PI, PI]
  COS_LUT[i] = Math.cos(a);
  SIN_LUT[i] = Math.sin(a);
}

// 4x4 ordered Bayer matrix normalized to [-0.5, +0.5]
const BAYER_4X4 = new Float32Array([
  -0.46875, 0.03125, -0.34375, 0.15625,
  0.28125, -0.21875, 0.40625, -0.09375,
  -0.28125, 0.21875, -0.40625, 0.09375,
  0.46875, -0.03125, 0.34375, -0.15625,
]);

export class PixelLighting {
  private lightCanvas: HTMLCanvasElement;
  private lightCtx: CanvasRenderingContext2D;
  private multImg: ImageData;
  private multU32: Uint32Array;

  private glowCanvas: HTMLCanvasElement;
  private glowCtx: CanvasRenderingContext2D;
  private glowImg: ImageData;
  private glowU32: Uint32Array;

  private bufR = new Float32Array(VIEW_W * VIEW_H);
  private bufG = new Float32Array(VIEW_W * VIEW_H);
  private bufB = new Float32Array(VIEW_W * VIEW_H);

  private rawDist = new Float32Array(NUM_RAYS);
  private hitDist = new Float32Array(NUM_RAYS);

  constructor() {
    this.lightCanvas = document.createElement('canvas');
    this.lightCanvas.width = VIEW_W;
    this.lightCanvas.height = VIEW_H;
    const lctx = this.lightCanvas.getContext('2d');
    if (!lctx) throw new Error('Light canvas unavailable');
    this.lightCtx = lctx;
    this.multImg = lctx.createImageData(VIEW_W, VIEW_H);
    this.multU32 = new Uint32Array(this.multImg.data.buffer);

    this.glowCanvas = document.createElement('canvas');
    this.glowCanvas.width = VIEW_W;
    this.glowCanvas.height = VIEW_H;
    const gctx = this.glowCanvas.getContext('2d');
    if (!gctx) throw new Error('Glow canvas unavailable');
    this.glowCtx = gctx;
    this.glowImg = gctx.createImageData(VIEW_W, VIEW_H);
    this.glowU32 = new Uint32Array(this.glowImg.data.buffer);
  }

  private castShadows(
    lx: number,
    ly: number,
    maxDist: number,
    isOpaque: (tx: number, ty: number) => boolean
  ) {
    // Fast 2D grid DDA along 256 radial directions
    for (let i = 0; i < NUM_RAYS; i++) {
      const dx = COS_LUT[i];
      const dy = SIN_LUT[i];

      let tx = Math.floor(lx / TILE);
      let ty = Math.floor(ly / TILE);

      // If light starts slightly inside a wall bevel, allow stepping out 1 tile
      const stepX = dx >= 0 ? 1 : -1;
      const stepY = dy >= 0 ? 1 : -1;

      const tDeltaX = dx === 0 ? 1e9 : Math.abs(TILE / dx);
      const tDeltaY = dy === 0 ? 1e9 : Math.abs(TILE / dy);

      const nextBoundaryX = (tx + (stepX > 0 ? 1 : 0)) * TILE;
      const nextBoundaryY = (ty + (stepY > 0 ? 1 : 0)) * TILE;

      let tMaxX = dx === 0 ? 1e9 : (nextBoundaryX - lx) / dx;
      let tMaxY = dy === 0 ? 1e9 : (nextBoundaryY - ly) / dy;

      let dist = 0;
      let hit = maxDist;

      while (dist < maxDist) {
        if (tMaxX < tMaxY) {
          dist = tMaxX;
          tMaxX += tDeltaX;
          tx += stepX;
        } else {
          dist = tMaxY;
          tMaxY += tDeltaY;
          ty += stepY;
        }
        if (dist >= maxDist) break;
        if (isOpaque(tx, ty)) {
          hit = dist;
          break;
        }
      }
      this.rawDist[i] = hit;
    }

    // Gentle 3-tap angular filter to prevent 1px subpixel ray-jitter on diagonals
    for (let i = 0; i < NUM_RAYS; i++) {
      const prev = this.rawDist[(i - 1 + NUM_RAYS) & 255];
      const curr = this.rawDist[i];
      const next = this.rawDist[(i + 1) & 255];
      this.hitDist[i] = curr * 0.6 + Math.max(prev, next) * 0.25 + Math.min(prev, next) * 0.15;
    }
  }

  renderAndComposite(
    targetCtx: CanvasRenderingContext2D,
    camX: number,
    camY: number,
    lights: LightSource[],
    isOpaque: (tx: number, ty: number) => boolean,
    ambient: { r: number; g: number; b: number },
    surfaceLightCutoffX: number | null,
    revealed: Uint8Array | null,
    lw: number,
    lh: number
  ) {
    const cx = Math.round(camX);
    const cy = Math.round(camY);
    const bufR = this.bufR;
    const bufG = this.bufG;
    const bufB = this.bufB;

    // 1. Initialize ambient buffer (with natural twilight daylight outside cave mouth on Depth 0)
    if (surfaceLightCutoffX === null) {
      bufR.fill(ambient.r);
      bufG.fill(ambient.g);
      bufB.fill(ambient.b);
    } else {
      for (let sy = 0; sy < VIEW_H; sy++) {
        const wy = cy + sy;
        const rowOff = sy * VIEW_W;
        // Fade sky light deeper underground
        const depthFade = Math.max(0, Math.min(1, 1 - Math.max(0, wy - 135) / 70));
        for (let sx = 0; sx < VIEW_W; sx++) {
          const wx = cx + sx;
          // Smooth transition from open sky camp into the dark cave mouth
          const skyFactor =
            Math.max(0, Math.min(1, (surfaceLightCutoffX - wx) / 68)) * depthFade;
          const idx = rowOff + sx;
          bufR[idx] = ambient.r + skyFactor * 0.66;
          bufG[idx] = ambient.g + skyFactor * 0.68;
          bufB[idx] = ambient.b + skyFactor * 0.84;
          if (skyFactor > 0.25 && revealed) {
            const tx = wx >> 3;
            const ty = wy >> 3;
            if (tx >= 0 && tx < lw && ty >= 0 && ty < lh) {
              revealed[ty * lw + tx] = 1;
            }
          }
        }
      }
    }

    // 2. Accumulate dynamic & static lights
    for (let li = 0; li < lights.length; li++) {
      const L = lights[li];
      const rad = L.radius;
      if (rad <= 1) continue;

      // Frustum cull against camera viewport
      if (
        L.x + rad < cx ||
        L.x - rad >= cx + VIEW_W ||
        L.y + rad < cy ||
        L.y - rad >= cy + VIEW_H
      ) {
        continue;
      }

      const useShadows = Boolean(L.castShadows);
      if (useShadows) {
        this.castShadows(L.x, L.y, rad, isOpaque);
      }

      const sx0 = Math.max(0, Math.floor(L.x - rad - cx));
      const sx1 = Math.min(VIEW_W - 1, Math.ceil(L.x + rad - cx));
      const sy0 = Math.max(0, Math.floor(L.y - rad - cy));
      const sy1 = Math.min(VIEW_H - 1, Math.ceil(L.y + rad - cy));

      const r2 = rad * rad;
      const invRad = 1 / rad;
      const hitArr = this.hitDist;
      const doReveal = Boolean(L.revealMap && revealed);

      for (let sy = sy0; sy <= sy1; sy++) {
        const wy = cy + sy + 0.5;
        const dy = wy - L.y;
        const dy2 = dy * dy;
        const ty = (cy + sy) >> 3;
        const rowOff = sy * VIEW_W;

        for (let sx = sx0; sx <= sx1; sx++) {
          const wx = cx + sx + 0.5;
          const dx = wx - L.x;
          const d2 = dx * dx + dy2;
          if (d2 >= r2) continue;

          const dist = Math.sqrt(d2);
          let vis = 1;

          if (useShadows) {
            const angIdx = Math.floor((Math.atan2(dy, dx) + Math.PI) * INV_TAU * NUM_RAYS) & 255;
            const maxD = hitArr[angIdx];
            if (dist > maxD) {
              // Allow 6.5px rock-surface bevel illumination on solid tiles, 0 behind walls!
              const pen = dist - maxD;
              if (pen < 6.5) {
                const tx = (cx + sx) >> 3;
                if (isOpaque(tx, ty)) {
                  vis = 1 - pen / 6.5;
                } else {
                  continue;
                }
              } else {
                continue;
              }
            }
          }

          const norm = dist * invRad;
          const att = ATT_LUT[(norm * 255) | 0] * vis;

          const idx = rowOff + sx;
          bufR[idx] += att * L.r;
          bufG[idx] += att * L.g;
          bufB[idx] += att * L.b;

          if (doReveal && att > 0.075 && revealed) {
            const tx = (cx + sx) >> 3;
            if (tx >= 0 && tx < lw && ty >= 0 && ty < lh) {
              revealed[ty * lw + tx] = 1;
            }
          }
        }
      }
    }

    // 3. Quantize with world-locked 4x4 Bayer dithering into Multiply + Additive Glow buffers
    const multU32 = this.multU32;
    const glowU32 = this.glowU32;
    const BANDS = 14;
    const INV_BANDS = 1 / BANDS;

    for (let sy = 0; sy < VIEW_H; sy++) {
      const wy = cy + sy;
      const bayerRow = (wy & 3) << 2;
      const rowOff = sy * VIEW_W;

      for (let sx = 0; sx < VIEW_W; sx++) {
        const wx = cx + sx;
        const dither = BAYER_4X4[bayerRow + (wx & 3)] * 0.055;
        const idx = rowOff + sx;

        let rr = bufR[idx] + dither;
        let gg = bufG[idx] + dither;
        let bb = bufB[idx] + dither;

        // Quantize to crisp pixel-art light bands
        rr = Math.max(0, Math.floor(rr * BANDS + 0.5) * INV_BANDS);
        gg = Math.max(0, Math.floor(gg * BANDS + 0.5) * INV_BANDS);
        bb = Math.max(0, Math.floor(bb * BANDS + 0.5) * INV_BANDS);

        const mr = Math.min(255, (rr * 255) | 0);
        const mg = Math.min(255, (gg * 255) | 0);
        const mb = Math.min(255, (bb * 255) | 0);

        // Little-endian ABGR 32-bit pack
        multU32[idx] = (255 << 24) | (mb << 16) | (mg << 8) | mr;

        // Subtle warm overbright bloom right around flames, lanterns & spells. Kept gentle and
        // capped low so sprites standing in the light keep their own colours instead of
        // bleaching out to white (the hero stands inside their own lantern glow all game).
        if (rr > 1.12 || gg > 1.12 || bb > 1.12) {
          const er = Math.min(44, Math.max(0, ((rr - 1.08) * 58) | 0));
          const eg = Math.min(36, Math.max(0, ((gg - 1.08) * 50) | 0));
          const eb = Math.min(40, Math.max(0, ((bb - 1.08) * 54) | 0));
          glowU32[idx] = (255 << 24) | (eb << 16) | (eg << 8) | er;
        } else {
          glowU32[idx] = 0;
        }
      }
    }

    this.lightCtx.putImageData(this.multImg, 0, 0);
    this.glowCtx.putImageData(this.glowImg, 0, 0);

    targetCtx.save();
    targetCtx.setTransform(1, 0, 0, 1, 0, 0);
    targetCtx.globalAlpha = 1;
    targetCtx.globalCompositeOperation = 'multiply';
    targetCtx.drawImage(this.lightCanvas, 0, 0);
    targetCtx.globalCompositeOperation = 'lighter';
    targetCtx.drawImage(this.glowCanvas, 0, 0);
    targetCtx.restore();
  }
}
