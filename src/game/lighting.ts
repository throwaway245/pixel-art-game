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
  /** Stable integer key for caching shadow rays of static / stuck lights across flicker frames. */
  cacheKey?: number;
  /** Maximum radius used when baking cached shadow rays (handles flicker without cache churn). */
  shadowRadius?: number;
  /** Marks the moving player lantern (uses a dedicated single-slot cache). */
  isPlayer?: boolean;
  /** Optional room id restriction for minimap reveals. */
  roomId?: number;
}

export interface RoomVisibility {
  cols: number;
  rows: number;
  rw: number;
  rh: number;
  pad: number;
  alpha: Float32Array;
  activeId: number;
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

// Precomputed 2D polar tables for lights with radius <= 128px.
// Eliminates hundreds of thousands of Math.sqrt() + Math.atan2() calls every frame.
const LUT_R = 128;
const LUT_SIZE = LUT_R * 2 + 1; // 257
const DIST_LUT = new Float32Array(LUT_SIZE * LUT_SIZE);
const ANG_LUT = new Uint8Array(LUT_SIZE * LUT_SIZE);

for (let dy = -LUT_R; dy <= LUT_R; dy++) {
  const row = (dy + LUT_R) * LUT_SIZE;
  for (let dx = -LUT_R; dx <= LUT_R; dx++) {
    const idx = row + dx + LUT_R;
    DIST_LUT[idx] = Math.sqrt(dx * dx + dy * dy);
    ANG_LUT[idx] = Math.floor((Math.atan2(dy, dx) + Math.PI) * INV_TAU * NUM_RAYS) & 255;
  }
}

// 4x4 ordered Bayer matrix normalized to [-0.5, +0.5], pre-scaled by dither amplitude (0.055)
const BAYER_4X4 = new Float32Array([
  -0.46875, 0.03125, -0.34375, 0.15625,
  0.28125, -0.21875, 0.40625, -0.09375,
  -0.28125, 0.21875, -0.40625, 0.09375,
  0.46875, -0.03125, 0.34375, -0.15625,
]);
const BAYER_SCALED = new Float32Array(16);
for (let i = 0; i < 16; i++) BAYER_SCALED[i] = BAYER_4X4[i] * 0.055;

// Quantization LUT: maps fixed-point (val * 256) in [0..511] to banded 0..255 byte.
const BANDS = 14;
const INV_BANDS = 1 / BANDS;
const QUANT_MAX = 511;
const QUANT_LUT = new Uint8Array(QUANT_MAX + 1);
const QUANT_F = new Float32Array(QUANT_MAX + 1);
for (let i = 0; i <= QUANT_MAX; i++) {
  const v = i / 256;
  const q = Math.floor(v * BANDS + 0.5) * INV_BANDS;
  QUANT_F[i] = q;
  QUANT_LUT[i] = q >= 1 ? 255 : (q * 255) | 0;
}

interface ShadowCacheEntry {
  x: number;
  y: number;
  rad: number;
  dist: Float32Array;
  revealed: boolean;
}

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
  private colVis = new Float32Array(VIEW_W);

  private staticCache = new Map<number, ShadowCacheEntry>();
  private playerCache: ShadowCacheEntry = {
    x: -9999,
    y: -9999,
    rad: 0,
    dist: new Float32Array(NUM_RAYS),
    revealed: false,
  };
  private lastOpaqueVersion = -1;
  private lastSurfaceRevealX = -9999;

  constructor() {
    this.lightCanvas = document.createElement('canvas');
    this.lightCanvas.width = VIEW_W;
    this.lightCanvas.height = VIEW_H;
    const lctx = this.lightCanvas.getContext('2d', { alpha: false });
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

  clearCache() {
    this.staticCache.clear();
    this.playerCache.x = -9999;
    this.playerCache.rad = 0;
    this.playerCache.revealed = false;
    this.lastOpaqueVersion = -1;
    this.lastSurfaceRevealX = -9999;
  }

  private castShadowsInto(
    lx: number,
    ly: number,
    maxDist: number,
    opaque: Uint8Array,
    lw: number,
    lh: number,
    outHit: Float32Array
  ) {
    const raw = this.rawDist;
    const startTx = lx >> 3;
    const startTy = ly >> 3;

    // Fast 2D grid DDA along 256 radial directions using flat Uint8Array opacity grid
    for (let i = 0; i < NUM_RAYS; i++) {
      const dx = COS_LUT[i];
      const dy = SIN_LUT[i];

      let tx = startTx;
      let ty = startTy;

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
        if (tx < 0 || tx >= lw || ty < 0 || ty >= lh || opaque[ty * lw + tx] !== 0) {
          hit = dist;
          break;
        }
      }
      raw[i] = hit;
    }

    // Gentle 3-tap angular filter to prevent 1px subpixel ray-jitter on diagonals
    for (let i = 0; i < NUM_RAYS; i++) {
      const prev = raw[(i - 1) & 255];
      const curr = raw[i];
      const next = raw[(i + 1) & 255];
      const hi = prev > next ? prev : next;
      const lo = prev < next ? prev : next;
      outHit[i] = curr * 0.6 + hi * 0.25 + lo * 0.15;
    }
  }

  /** Fast ray-based minimap reveal restricted strictly to allowed rooms (zero wall leaks). */
  private revealAlongRays(
    lx: number,
    ly: number,
    maxDist: number,
    hitArr: Float32Array,
    revealed: Uint8Array,
    lw: number,
    lh: number,
    roomVis: RoomVisibility | null,
    restrictRoomId: number
  ) {
    const revealMax = maxDist * 0.88;
    const minTx = roomVis && restrictRoomId >= 0 ? roomVis.pad + (restrictRoomId % roomVis.cols) * roomVis.rw : 0;
    const maxTx = roomVis && restrictRoomId >= 0 ? minTx + roomVis.rw - 1 : lw - 1;
    const minTy = roomVis && restrictRoomId >= 0 ? roomVis.pad + Math.floor(restrictRoomId / roomVis.cols) * roomVis.rh : 0;
    const maxTy = roomVis && restrictRoomId >= 0 ? minTy + roomVis.rh - 1 : lh - 1;

    // Sample every 2nd ray (128 rays) in 5px increments — crisp solid room reveals at <1/50th cost
    for (let i = 0; i < NUM_RAYS; i += 2) {
      const dx = COS_LUT[i];
      const dy = SIN_LUT[i];
      const rayLen = Math.min(revealMax, hitArr[i] + 6);
      for (let d = 0; d <= rayLen; d += 5) {
        const tx = ((lx + dx * d) | 0) >> 3;
        const ty = ((ly + dy * d) | 0) >> 3;
        if (tx >= minTx && tx <= maxTx && ty >= minTy && ty <= maxTy && tx >= 0 && tx < lw && ty >= 0 && ty < lh) {
          revealed[ty * lw + tx] = 1;
        }
      }
      // Always reveal the exact wall face struck by the ray inside the allowed room
      const wtx = ((lx + dx * Math.min(maxDist, hitArr[i] + 3)) | 0) >> 3;
      const wty = ((ly + dy * Math.min(maxDist, hitArr[i] + 3)) | 0) >> 3;
      if (wtx >= minTx && wtx <= maxTx && wty >= minTy && wty <= maxTy && wtx >= 0 && wtx < lw && wty >= 0 && wty < lh) {
        revealed[wty * lw + wtx] = 1;
      }
    }
  }

  private resolveShadowRays(
    L: LightSource,
    lxi: number,
    lyi: number,
    rad: number,
    opaque: Uint8Array,
    lw: number,
    lh: number,
    revealed: Uint8Array | null,
    roomVis: RoomVisibility | null
  ): Float32Array {
    const castRad = L.shadowRadius ? Math.max(rad, L.shadowRadius) : rad;

    if (L.isPlayer) {
      const pc = this.playerCache;
      if (pc.x !== lxi || pc.y !== lyi || pc.rad < rad) {
        pc.x = lxi;
        pc.y = lyi;
        pc.rad = Math.ceil(castRad) + 4;
        this.castShadowsInto(lxi, lyi, pc.rad, opaque, lw, lh, pc.dist);
        if (L.revealMap && revealed) {
          const rid = roomVis ? (L.roomId ?? roomVis.activeId) : -1;
          this.revealAlongRays(lxi, lyi, rad, pc.dist, revealed, lw, lh, roomVis, rid);
        }
      }
      return pc.dist;
    }

    if (L.cacheKey !== undefined) {
      let entry = this.staticCache.get(L.cacheKey);
      if (!entry || entry.x !== lxi || entry.y !== lyi || entry.rad < rad) {
        if (this.staticCache.size >= 256) this.staticCache.clear();
        const dist = entry ? entry.dist : new Float32Array(NUM_RAYS);
        const bakeRad = Math.ceil(castRad) + 2;
        this.castShadowsInto(lxi, lyi, bakeRad, opaque, lw, lh, dist);
        entry = { x: lxi, y: lyi, rad: bakeRad, dist, revealed: false };
        this.staticCache.set(L.cacheKey, entry);
      }
      if (L.revealMap && revealed && !entry.revealed) {
        const rid = roomVis ? (L.roomId ?? -1) : -1;
        if (!roomVis || (rid >= 0 && roomVis.alpha[rid] >= 0.45)) {
          this.revealAlongRays(lxi, lyi, rad, entry.dist, revealed, lw, lh, roomVis, rid);
          entry.revealed = true;
        }
      }
      return entry.dist;
    }

    this.castShadowsInto(lxi, lyi, castRad, opaque, lw, lh, this.hitDist);
    if (L.revealMap && revealed) {
      const rid = roomVis ? (L.roomId ?? -1) : -1;
      if (!roomVis || (rid >= 0 && roomVis.alpha[rid] >= 0.45)) {
        this.revealAlongRays(lxi, lyi, rad, this.hitDist, revealed, lw, lh, roomVis, rid);
      }
    }
    return this.hitDist;
  }

  renderAndComposite(
    targetCtx: CanvasRenderingContext2D,
    camX: number,
    camY: number,
    lights: LightSource[],
    opaque: Uint8Array,
    opaqueVersion: number,
    ambientR: number,
    ambientG: number,
    ambientB: number,
    surfaceLightCutoffX: number | null,
    revealed: Uint8Array | null,
    lw: number,
    lh: number,
    roomVis: RoomVisibility | null = null,
    secretMask: Uint8Array | null = null
  ) {
    if (opaqueVersion !== this.lastOpaqueVersion) {
      this.staticCache.clear();
      this.playerCache.x = -9999;
      this.lastOpaqueVersion = opaqueVersion;
    }

    const cx = Math.round(camX);
    const cy = Math.round(camY);
    const bufR = this.bufR;
    const bufG = this.bufG;
    const bufB = this.bufB;

    // 1. Initialize ambient buffer (with natural twilight daylight outside cave mouth on Depth 0)
    if (surfaceLightCutoffX === null) {
      bufR.fill(ambientR);
      bufG.fill(ambientG);
      bufB.fill(ambientB);
    } else {
      const inv68 = 1 / 68;
      const inv26 = 1 / 26;
      const leftCliffFadeX = 8 * TILE;
      for (let sy = 0; sy < VIEW_H; sy++) {
        const wy = cy + sy;
        const rowOff = sy * VIEW_W;
        const depthFade = wy <= 150 ? 1 : wy >= 176 ? 0 : 1 - (wy - 150) * inv26;
        if (depthFade <= 0 || cx >= surfaceLightCutoffX) {
          bufR.fill(ambientR, rowOff, rowOff + VIEW_W);
          bufG.fill(ambientG, rowOff, rowOff + VIEW_W);
          bufB.fill(ambientB, rowOff, rowOff + VIEW_W);
          continue;
        }
        const skyR = depthFade * 0.66;
        const skyG = depthFade * 0.68;
        const skyB = depthFade * 0.84;
        for (let sx = 0; sx < VIEW_W; sx++) {
          const wx = cx + sx;
          const diff = surfaceLightCutoffX - wx;
          const idx = rowOff + sx;
          if (diff <= 0 || wx < leftCliffFadeX - 16) {
            bufR[idx] = ambientR;
            bufG[idx] = ambientG;
            bufB[idx] = ambientB;
          } else {
            let f = diff >= 68 ? 1 : diff * inv68;
            if (wx < leftCliffFadeX) f *= (wx - (leftCliffFadeX - 16)) * (1 / 16);
            bufR[idx] = ambientR + f * skyR;
            bufG[idx] = ambientG + f * skyG;
            bufB[idx] = ambientB + f * skyB;
          }
        }
      }
      // Reveal open-sky surface tiles once per camera tile position (never secret chambers!)
      if (revealed && Math.abs(cx - this.lastSurfaceRevealX) >= 8) {
        this.lastSurfaceRevealX = cx;
        const maxSkyTx = Math.min(lw - 1, Math.floor((surfaceLightCutoffX - 17) / TILE));
        const tx0 = Math.max(8, cx >> 3);
        const tx1 = Math.min(maxSkyTx, (cx + VIEW_W) >> 3);
        const ty1 = Math.min(lh - 1, 20);
        for (let ty = 0; ty <= ty1; ty++) {
          const ro = ty * lw;
          for (let tx = tx0; tx <= tx1; tx++) {
            if (secretMask && secretMask[ro + tx] !== 0) continue;
            revealed[ro + tx] = 1;
          }
        }
      }
    }

    // 2. Accumulate dynamic & static lights
    for (let li = 0; li < lights.length; li++) {
      const L = lights[li];
      const rad = L.radius;
      if (rad <= 1) continue;

      const lxi = Math.round(L.x);
      const lyi = Math.round(L.y);

      // Frustum cull against camera viewport
      if (lxi + rad < cx || lxi - rad >= cx + VIEW_W || lyi + rad < cy || lyi - rad >= cy + VIEW_H) {
        continue;
      }

      const useShadows = Boolean(L.castShadows);
      const hitArr = useShadows
        ? this.resolveShadowRays(L, lxi, lyi, rad, opaque, lw, lh, revealed, roomVis)
        : null;

      const r2 = rad * rad;
      const invRad255 = 255 / rad;
      const lr = L.r;
      const lg = L.g;
      const lb = L.b;

      const sy0 = Math.max(0, Math.ceil(lyi - rad) - cy);
      const sy1 = Math.min(VIEW_H - 1, Math.floor(lyi + rad) - cy);

      if (rad <= LUT_R) {
        // Ultra-fast 2D LUT path (no sqrt, no atan2 inside pixel loop!)
        if (hitArr) {
          for (let sy = sy0; sy <= sy1; sy++) {
            const wy = cy + sy;
            const dy = wy - lyi;
            const rem = r2 - dy * dy;
            if (rem <= 0) continue;
            const hw = Math.sqrt(rem);
            const sx0 = Math.max(0, Math.ceil(lxi - hw) - cx);
            const sx1 = Math.min(VIEW_W - 1, Math.floor(lxi + hw) - cx);
            if (sx0 > sx1) continue;

            const ty = wy >> 3;
            const tyValid = ty >= 0 && ty < lh;
            const opRow = ty * lw;
            const rowOff = sy * VIEW_W;
            const lutRow = (dy + LUT_R) * LUT_SIZE + (cx - lxi + LUT_R);

            for (let sx = sx0; sx <= sx1; sx++) {
              const lIdx = lutRow + sx;
              const dist = DIST_LUT[lIdx];
              const maxD = hitArr[ANG_LUT[lIdx]];
              let vis = 1;
              if (dist > maxD) {
                const pen = dist - maxD;
                if (pen >= 6.5) continue;
                const tx = (cx + sx) >> 3;
                if (tyValid && tx >= 0 && tx < lw && opaque[opRow + tx] === 0) continue;
                vis = 1 - pen * (1 / 6.5);
              }
              const ai = (dist * invRad255) | 0;
              if (ai >= 256) continue;
              const att = ATT_LUT[ai] * vis;
              const idx = rowOff + sx;
              bufR[idx] += att * lr;
              bufG[idx] += att * lg;
              bufB[idx] += att * lb;
            }
          }
        } else {
          // Non-shadow-casting radial light (mushrooms, ore glints, chests, drops)
          for (let sy = sy0; sy <= sy1; sy++) {
            const wy = cy + sy;
            const dy = wy - lyi;
            const rem = r2 - dy * dy;
            if (rem <= 0) continue;
            const hw = Math.sqrt(rem);
            const sx0 = Math.max(0, Math.ceil(lxi - hw) - cx);
            const sx1 = Math.min(VIEW_W - 1, Math.floor(lxi + hw) - cx);
            if (sx0 > sx1) continue;

            const rowOff = sy * VIEW_W;
            const lutRow = (dy + LUT_R) * LUT_SIZE + (cx - lxi + LUT_R);

            for (let sx = sx0; sx <= sx1; sx++) {
              const ai = (DIST_LUT[lutRow + sx] * invRad255) | 0;
              if (ai >= 256) continue;
              const att = ATT_LUT[ai];
              const idx = rowOff + sx;
              bufR[idx] += att * lr;
              bufG[idx] += att * lg;
              bufB[idx] += att * lb;
            }
          }
        }
      } else {
        // Fallback path for extra-large lights (radius > 128px)
        for (let sy = sy0; sy <= sy1; sy++) {
          const wy = cy + sy;
          const dy = wy - lyi;
          const dy2 = dy * dy;
          const rem = r2 - dy2;
          if (rem <= 0) continue;
          const hw = Math.sqrt(rem);
          const sx0 = Math.max(0, Math.ceil(lxi - hw) - cx);
          const sx1 = Math.min(VIEW_W - 1, Math.floor(lxi + hw) - cx);
          if (sx0 > sx1) continue;

          const ty = wy >> 3;
          const tyValid = ty >= 0 && ty < lh;
          const opRow = ty * lw;
          const rowOff = sy * VIEW_W;

          for (let sx = sx0; sx <= sx1; sx++) {
            const dx = cx + sx - lxi;
            const dist = Math.sqrt(dx * dx + dy2);
            let vis = 1;
            if (hitArr) {
              const angIdx = Math.floor((Math.atan2(dy, dx) + Math.PI) * INV_TAU * NUM_RAYS) & 255;
              const maxD = hitArr[angIdx];
              if (dist > maxD) {
                const pen = dist - maxD;
                if (pen >= 6.5) continue;
                const tx = (cx + sx) >> 3;
                if (tyValid && tx >= 0 && tx < lw && opaque[opRow + tx] === 0) continue;
                vis = 1 - pen * (1 / 6.5);
              }
            }
            const ai = (dist * invRad255) | 0;
            if (ai >= 256) continue;
            const att = ATT_LUT[ai] * vis;
            const idx = rowOff + sx;
            bufR[idx] += att * lr;
            bufG[idx] += att * lg;
            bufB[idx] += att * lb;
          }
        }
      }
    }

    // 3. Quantize with world-locked 4x4 Bayer dithering + optional per-room fog-of-war shroud
    const multU32 = this.multU32;
    const glowU32 = this.glowU32;
    // 2b. Shroud undiscovered secret-room interiors so non-shadow glows & ambient never spoil them
    if (secretMask) {
      const stx0 = Math.max(0, cx >> 3);
      const stx1 = Math.min(lw - 1, (cx + VIEW_W - 1) >> 3);
      const sty0 = Math.max(0, cy >> 3);
      const sty1 = Math.min(lh - 1, (cy + VIEW_H - 1) >> 3);
      for (let ty = sty0; ty <= sty1; ty++) {
        const ro = ty * lw;
        const py0 = Math.max(0, ty * TILE - cy);
        const py1 = Math.min(VIEW_H, (ty + 1) * TILE - cy);
        for (let tx = stx0; tx <= stx1; tx++) {
          if (secretMask[ro + tx] === 0) continue;
          const px0 = Math.max(0, tx * TILE - cx);
          const px1 = Math.min(VIEW_W, (tx + 1) * TILE - cx);
          for (let sy = py0; sy < py1; sy++) {
            const sOff = sy * VIEW_W;
            bufR.fill(0, sOff + px0, sOff + px1);
            bufG.fill(0, sOff + px0, sOff + px1);
            bufB.fill(0, sOff + px0, sOff + px1);
          }
        }
      }
    }

    let hasGlow = false;

    // Fast path check: if roomVis is active and the ENTIRE viewport falls strictly inside one fully visible room,
    // skip per-pixel room masking completely!
    let activeMask: RoomVisibility | null = roomVis;
    if (roomVis) {
      const padPx = roomVis.pad * TILE;
      const rwPx = roomVis.rw * TILE;
      const rhPx = roomVis.rh * TILE;
      const rx0 = Math.max(0, Math.min(roomVis.cols - 1, Math.floor((cx - padPx) / rwPx)));
      const rx1 = Math.max(0, Math.min(roomVis.cols - 1, Math.floor((cx + VIEW_W - 1 - padPx) / rwPx)));
      const ry0 = Math.max(0, Math.min(roomVis.rows - 1, Math.floor((cy - padPx) / rhPx)));
      const ry1 = Math.max(0, Math.min(roomVis.rows - 1, Math.floor((cy + VIEW_H - 1 - padPx) / rhPx)));
      if (rx0 === rx1 && ry0 === ry1 && roomVis.alpha[ry0 * roomVis.cols + rx0] >= 0.999) {
        activeMask = null;
      }
    }

    if (!activeMask) {
      for (let sy = 0; sy < VIEW_H; sy++) {
        const bayerRow = ((cy + sy) & 3) << 2;
        const rowOff = sy * VIEW_W;
        const b0 = BAYER_SCALED[bayerRow + (cx & 3)];
        const b1 = BAYER_SCALED[bayerRow + ((cx + 1) & 3)];
        const b2 = BAYER_SCALED[bayerRow + ((cx + 2) & 3)];
        const b3 = BAYER_SCALED[bayerRow + ((cx + 3) & 3)];

        for (let sx = 0; sx < VIEW_W; sx++) {
          const m4 = sx & 3;
          const dither = m4 === 0 ? b0 : m4 === 1 ? b1 : m4 === 2 ? b2 : b3;
          const idx = rowOff + sx;

          const ri = ((bufR[idx] + dither) * 256) | 0;
          const gi = ((bufG[idx] + dither) * 256) | 0;
          const bi = ((bufB[idx] + dither) * 256) | 0;

          const rc = ri <= 0 ? 0 : ri > QUANT_MAX ? QUANT_MAX : ri;
          const gc = gi <= 0 ? 0 : gi > QUANT_MAX ? QUANT_MAX : gi;
          const bc = bi <= 0 ? 0 : bi > QUANT_MAX ? QUANT_MAX : bi;

          multU32[idx] = 0xff000000 | (QUANT_LUT[bc] << 16) | (QUANT_LUT[gc] << 8) | QUANT_LUT[rc];

          if (rc > 286 || gc > 286 || bc > 286) {
            const rr = QUANT_F[rc];
            const gg = QUANT_F[gc];
            const bb = QUANT_F[bc];
            if (rr > 1.12 || gg > 1.12 || bb > 1.12) {
              const er = rr > 1.08 ? Math.min(44, ((rr - 1.08) * 58) | 0) : 0;
              const eg = gg > 1.08 ? Math.min(36, ((gg - 1.08) * 50) | 0) : 0;
              const eb = bb > 1.08 ? Math.min(40, ((bb - 1.08) * 54) | 0) : 0;
              glowU32[idx] = 0xff000000 | (eb << 16) | (eg << 8) | er;
              hasGlow = true;
            } else {
              glowU32[idx] = 0;
            }
          } else {
            glowU32[idx] = 0;
          }
        }
      }
    } else {
      // Room-shrouded pass: smoothly fades out any pixel outside the currently visible room(s)
      // with a soft 6px dithered doorway edge right inside the neighboring border wall (never revealing interior).
      const { cols, rows, rw, rh, pad, alpha } = activeMask;
      const padPx = pad * TILE;
      const rwPx = rw * TILE;
      const rhPx = rh * TILE;
      const colVis = this.colVis;

      for (let sy = 0; sy < VIEW_H; sy++) {
        const wy = cy + sy;
        const bayerRow = (wy & 3) << 2;
        const rowOff = sy * VIEW_W;
        const b0 = BAYER_SCALED[bayerRow + (cx & 3)];
        const b1 = BAYER_SCALED[bayerRow + ((cx + 1) & 3)];
        const b2 = BAYER_SCALED[bayerRow + ((cx + 2) & 3)];
        const b3 = BAYER_SCALED[bayerRow + ((cx + 3) & 3)];

        const relY = wy - padPx;
        const ryRaw = Math.floor(relY / rhPx);
        const ry = ryRaw < 0 ? 0 : ryRaw >= rows ? rows - 1 : ryRaw;
        const localY = relY - ry * rhPx;
        const rowBase = ry * cols;

        // Precompute vertical edge feathering (6px soft rim into neighboring border wall only)
        let neighborRy = -1;
        let vBlend = 0;
        if (localY < 6 && ry > 0) {
          neighborRy = ry - 1;
          vBlend = (6 - localY) * (1 / 6);
        } else if (localY >= rhPx - 6 && ry < rows - 1) {
          neighborRy = ry + 1;
          vBlend = (localY - (rhPx - 7)) * (1 / 6);
        }

        // Fill per-column room visibility for this scanline
        for (let sx = 0; sx < VIEW_W; sx++) {
          const relX = cx + sx - padPx;
          const rxRaw = Math.floor(relX / rwPx);
          const rx = rxRaw < 0 ? 0 : rxRaw >= cols ? cols - 1 : rxRaw;
          let rv = alpha[rowBase + rx];

          if (neighborRy >= 0) {
            const nv = alpha[neighborRy * cols + rx] * vBlend;
            if (nv > rv) rv = nv;
          }
          const localX = relX - rx * rwPx;
          if (localX < 6 && rx > 0) {
            const nv = alpha[rowBase + rx - 1] * ((6 - localX) * (1 / 6));
            if (nv > rv) rv = nv;
          } else if (localX >= rwPx - 6 && rx < cols - 1) {
            const nv = alpha[rowBase + rx + 1] * ((localX - (rwPx - 7)) * (1 / 6));
            if (nv > rv) rv = nv;
          }
          colVis[sx] = rv;
        }

        for (let sx = 0; sx < VIEW_W; sx++) {
          const rv = colVis[sx];
          const idx = rowOff + sx;
          if (rv <= 0.005) {
            multU32[idx] = 0xff000000;
            glowU32[idx] = 0;
            continue;
          }
          const m4 = sx & 3;
          const dither = m4 === 0 ? b0 : m4 === 1 ? b1 : m4 === 2 ? b2 : b3;

          const ri = ((bufR[idx] * rv + dither) * 256) | 0;
          const gi = ((bufG[idx] * rv + dither) * 256) | 0;
          const bi = ((bufB[idx] * rv + dither) * 256) | 0;

          const rc = ri <= 0 ? 0 : ri > QUANT_MAX ? QUANT_MAX : ri;
          const gc = gi <= 0 ? 0 : gi > QUANT_MAX ? QUANT_MAX : gi;
          const bc = bi <= 0 ? 0 : bi > QUANT_MAX ? QUANT_MAX : bi;

          multU32[idx] = 0xff000000 | (QUANT_LUT[bc] << 16) | (QUANT_LUT[gc] << 8) | QUANT_LUT[rc];

          if (rc > 286 || gc > 286 || bc > 286) {
            const rr = QUANT_F[rc];
            const gg = QUANT_F[gc];
            const bb = QUANT_F[bc];
            if (rr > 1.12 || gg > 1.12 || bb > 1.12) {
              const er = rr > 1.08 ? Math.min(44, ((rr - 1.08) * 58) | 0) : 0;
              const eg = gg > 1.08 ? Math.min(36, ((gg - 1.08) * 50) | 0) : 0;
              const eb = bb > 1.08 ? Math.min(40, ((bb - 1.08) * 54) | 0) : 0;
              glowU32[idx] = 0xff000000 | (eb << 16) | (eg << 8) | er;
              hasGlow = true;
            } else {
              glowU32[idx] = 0;
            }
          } else {
            glowU32[idx] = 0;
          }
        }
      }
    }

    this.lightCtx.putImageData(this.multImg, 0, 0);

    targetCtx.setTransform(1, 0, 0, 1, 0, 0);
    targetCtx.globalAlpha = 1;
    targetCtx.globalCompositeOperation = 'multiply';
    targetCtx.drawImage(this.lightCanvas, 0, 0);

    if (hasGlow) {
      this.glowCtx.putImageData(this.glowImg, 0, 0);
      targetCtx.globalCompositeOperation = 'lighter';
      targetCtx.drawImage(this.glowCanvas, 0, 0);
    }

    targetCtx.globalCompositeOperation = 'source-over';
  }
}
