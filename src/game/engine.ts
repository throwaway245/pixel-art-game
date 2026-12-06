import {
  CAM,
  CRUMBLE_DELAY,
  CRUMBLE_RESPAWN,
  MATERIAL_INFO,
  PHYS,
  PLAYER_H,
  PLAYER_W,
  RARITY_INFO,
  STEP,
  TILE,
  TORCH_BASE_LIFE,
  VIEW_H,
  VIEW_W,
  type MaterialId,
  type Rarity,
} from './constants';
import {
  generateFloor,
  BOSS_ARCHETYPES,
  type BiomeTheme,
  type BossKind,
  type EliteAffix,
  type EnemyKind,
  type GeneratedFloor,
  type SecretRoom,
} from './levels';
import { drawSpecialProp, drawSpecialPropEmissive } from './worldDetails';
import { Sfx } from './audio';
import { PixelLighting, type LightSource, type RoomVisibility } from './lighting';
import {
  BAT_DOWN,
  BAT_HANG,
  BAT_UP,
  BOSS_ART,
  CHEST_CLOSED,
  CHEST_OPEN,
  CHEST_PAL,
  COIN_ROWS,
  CROWN_PAL,
  CROWN_ROWS,
  FLASK_ROWS,
  GOLEM_ROWS,
  ICON_ARMOR,
  ICON_HELM,
  ICON_LANTERN,
  ICON_RELIC,
  ICON_WEAPON,
  NECRO_A,
  NECRO_B,
  PLAYER_POSES,
  SLIME_IDLE,
  SLIME_JUMP,
  SPIDER_A,
  SPIDER_B,
  SKEL_A,
  SKEL_B,
  TORCH_A,
  TORCH_B,
  TORCH_PAL,
  drawBlobShadow,
  drawSprite,
  fillCircle,
  hash,
  ANVIL_PAL,
  ANVIL_ROWS,
  FIRE_A,
  FIRE_B,
  FIRE_C,
  FIRE_PAL,
  OBELISK_PAL,
  OBELISK_ROWS,
  OUTLINE,
  playerPalette,
  shade,
  type Palette,
} from './sprites';
import {
  EQUIP_SLOTS,
  MAX_UPGRADE,
  ROOT_ID,
  SKILL_BY_ID,
  SKILL_NODES,
  SLOT_ICON,
  canAllocate,
  canRefund,
  computeStats,
  generateItem,
  getUpgradeCost,
  getMaxMineDifficulty,
  getGearPowerRating,
  getMineDifficulty,
  itemPowerScore,
  loadRpgState,
  resetRpgSave,
  salvageValue,
  saveRpgState,
  spentSkillPoints,
  xpForLevel,
  type DerivedStats,
  type MineDifficultyId,
  type EquipSlot,
  type LootItem,
  type RpgState,
} from './rpg';
import {
  CONTRACT_KINDS,
  applyContractEvent,
  makeContract,
  type Contract,
  type ContractEvent,
  type ContractKind,
} from './contracts';
import { ACTIONS, PAD_BUTTONS, actionForCode, keyLabel, loadBindings, type Action } from './input';
import { drawPixelText } from './pixelfont';
import { MOOD_BY_BIOME, Music } from './music';
import { drawIcon } from './icons';
import { loadSettings, saveSettings, type Settings } from './settings';

export type UiModalRequest = 'forge' | 'skills' | 'lift' | 'bag' | 'map' | 'contracts' | 'difficulty' | 'pause' | null;

/** One-shot message for the React HUD (toasts). */
export interface GameEvent {
  text: string;
  color: string;
  icon?: string;
}

interface Decor {
  x: number;
  y: number;
  kind:
    | 'grass'
    | 'flower'
    | 'clover'
    | 'stalactite'
    | 'stalagmite'
    | 'pebble'
    | 'vine'
    | 'root'
    | 'crystal'
    | 'vent'
    | 'puddle'
    | 'cobweb'
    | 'chain'
    | 'fungus'
    | 'bones'
    | 'glowthread';
  seed: number;
  /** -1..1: how far foliage/chains are currently pushed aside by the hero brushing past. */
  bend?: number;
  /** Side flip (-1 left / 1 right) for wall-mounted fungi & corner cobwebs. */
  side?: number;
  /** True when a cobweb has been torn through. */
  torn?: boolean;
  /** Optional parent secret room id (-1 if outside secrets). */
  secretId?: number;
}

interface Critter {
  kind: 'firefly' | 'beetle' | 'mouse' | 'moth' | 'crow';
  x: number;
  y: number;
  vx: number;
  vy: number;
  homeX: number;
  homeY: number;
  dir: number;
  phase: number;
  timer: number;
  scared: number;
  color: string;
  roomId: number;
  secretId: number;
}

interface WaterDrip {
  x: number;
  y: number;
  startY: number;
  vy: number;
  wait: number;
  seed: number;
  roomId: number;
  secretId: number;
}

interface DissolveTile {
  tx: number;
  ty: number;
  brick: boolean;
  life: number;
  maxLife: number;
}

interface Mote {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  max: number;
  color: string;
  emissive: boolean;
  phase: number;
}

// ---------------------------------------------------------------------------
// Entity Interfaces
// ---------------------------------------------------------------------------

interface Box {
  x: number;
  y: number;
  w: number;
  h: number;
}

interface Body extends Box {
  rx: number;
  ry: number;
}

interface Player extends Body {
  vx: number;
  vy: number;
  hp: number;
  facing: number;
  state: 'normal' | 'dash' | 'dead';
  dashesLeft: number;
  dashTime: number;
  dirX: number;
  dirY: number;
  trail: { x: number; y: number; fx: number }[];
  coyote: number;
  jumpBuf: number;
  dashBuf: number;
  jumpCut: boolean;
  wallDir: number;
  wallTimer: number;
  lockTimer: number;
  dropThru: number;
  onGround: boolean;
  onWall: boolean;
  moving: boolean;
  /** >0 = squash (landing), <0 = stretch (jumping). */
  squash: number;
  /** Frames left of the turn-around "skid" animation. */
  skid: number;
  /** Trailing scarf: a tiny rope of points that follows the neck. */
  scarf: { x: number; y: number }[];
  runT: number;
  invuln: number;
  atkCd: number;
  atkAnim: number;
  atkAnimMax: number;
  atkAngle: number;
  combo: number;
  comboReset: number;
  midasHasteTimer: number;
  rushTimer: number;
}

interface TorchEntity extends Body {
  vx: number;
  vy: number;
  stuck: boolean;
  life: number;
  maxLife: number;
  burnTick: number;
  novaDone: boolean;
  seed: number;
  cacheKey: number;
}

interface Enemy extends Body {
  id: number;
  kind: EnemyKind;
  ox: number;
  oy: number;
  vx: number;
  vy: number;
  dir: number;
  hp: number;
  maxHp: number;
  atk: number;
  xp: number;
  t: number;
  cool: number;
  hurtFlash: number;
  stunTimer: number;
  burnTimer: number;
  alerted: boolean;
  elite?: EliteAffix;
  isBoss?: boolean;
  bossKind?: BossKind;
  bossLandingAttack?: boolean;
  name: string;
  dead: boolean;
  /** Frames left before a telegraphed attack fires (0 = idle). */
  windup: number;
  /** Frames left to show the "spotted you" marker. */
  alertT: number;
}

interface Projectile {
  x: number;
  y: number;
  vx: number;
  vy: number;
  friendly: boolean;
  dmg: number;
  life: number;
  radius: number;
  color: string;
  light: { r: number; g: number; b: number; rad: number };
  hitIds: Set<number>;
}

interface ChestEntity {
  tx: number;
  ty: number;
  tier: 'wooden' | 'dungeon' | 'boss';
  opened: boolean;
}

interface WorldDrop extends Body {
  vx: number;
  vy: number;
  kind: 'coin' | 'ore' | 'torch' | 'flask' | 'item';
  amount: number;
  mat?: MaterialId;
  item?: LootItem;
  age: number;
}

interface FloatingText {
  x: number;
  y: number;
  vy: number;
  text: string;
  color: string;
  life: number;
  maxLife: number;
  big?: boolean;
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  max: number;
  color: string;
  size: number;
  grav: number;
  emissive?: boolean;
  /** Horizontal drag per frame (default 0.96). */
  drag?: number;
  /** Dust puff: shrinks and fades in crisp steps instead of a smooth alpha ramp. */
  shrink?: boolean;
}

interface ShockRing {
  x: number;
  y: number;
  r: number;
  maxR: number;
  color: string;
  life: number;
  maxLife: number;
}

export interface HudState {
  depth: number;
  difficulty: MineDifficultyId;
  difficultyName: string;
  gearRating: number;
  maxDifficulty: MineDifficultyId;
  floorName: string;
  subtitle: string;
  hp: number;
  maxHp: number;
  dashesLeft: number;
  maxDashes: number;
  nearHearth: boolean;
  interactPrompt: string;
  signTitle: string;
  signText: string;
  bossName: string;
  bossHp: number;
  bossMaxHp: number;
  enemiesAlive: number;
  enemiesTotal: number;
  rpg: RpgState;
  stats: DerivedStats;
  modalRequest: UiModalRequest;
  muted: boolean;
  newBagCount: number;
  combo: number;
  haste: boolean;
  rush: boolean;
  dead: boolean;
  floorCleared: boolean;
  nearStation: 'forge' | 'skills' | 'lift' | 'board' | null;
  settings: Settings;
  mapW: number;
  mapH: number;
  fps: number;
  frameMs: number;
  secretsFoundFloor: number;
  secretsTotalFloor: number;
}

export const MAX_BAG_SIZE = 28;

/** Live debug / cheat switches. Purely in-memory: they reset on reload. */
export interface DebugFlags {
  god: boolean;
  infinite: boolean;
  oneHit: boolean;
  freezeEnemies: boolean;
  fly: boolean;
  clickTeleport: boolean;
  hitboxes: boolean;
  overlay: boolean;
  /** Halts the simulation; use debugStep() to advance one tick at a time. */
  freeze: boolean;
  timeScale: number;
}

export const DEBUG_DEFAULTS: DebugFlags = {
  god: false,
  infinite: false,
  oneHit: false,
  freezeEnemies: false,
  fly: false,
  clickTeleport: false,
  hitboxes: false,
  overlay: false,
  freeze: false,
  timeScale: 1,
};

export interface DebugInfo {
  fps: number;
  frameMs: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  state: string;
  onGround: boolean;
  onWall: boolean;
  camX: number;
  camY: number;
  enemies: number;
  drops: number;
  particles: number;
  torches: number;
  frame: number;
  levelW: number;
  levelH: number;
}

// ---------------------------------------------------------------------------
// Math Helpers
// ---------------------------------------------------------------------------

function approach(v: number, target: number, step: number) {
  if (v < target) return Math.min(v + step, target);
  return Math.max(v - step, target);
}

function clamp(v: number, lo: number, hi: number) {
  return v < lo ? lo : v > hi ? hi : v;
}

function overlaps(a: Box, b: Box) {
  return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
}

function mixHex(a: string, b: string, t: number) {
  const pa = parseInt(a.slice(1), 16);
  const pb = parseInt(b.slice(1), 16);
  const r = Math.round(((pa >> 16) & 255) * (1 - t) + ((pb >> 16) & 255) * t);
  const g = Math.round(((pa >> 8) & 255) * (1 - t) + ((pb >> 8) & 255) * t);
  const bl = Math.round((pa & 255) * (1 - t) + (pb & 255) * t);
  return `rgb(${r},${g},${bl})`;
}

const BAYER_16 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => (v + 0.5) / 16);
const MOON = { x: 196, y: 40, r: 8 };

function hexRgb(h: string): [number, number, number] {
  const n = parseInt(h.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

/** Ordered-dither sky gradient (no smooth banding) with a moon, halo and stars on the surface. */
function buildBackdrop(th: BiomeTheme, isSurface: boolean): HTMLCanvasElement {
  const c = document.createElement('canvas');
  c.width = VIEW_W;
  c.height = VIEW_H;
  const g = c.getContext('2d');
  if (!g) return c;
  const img = g.createImageData(VIEW_W, VIEW_H);
  const px = new Uint32Array(img.data.buffer);
  const top = hexRgb(th.skyTop);
  const bot = hexRgb(th.skyBottom);
  const STEPS = 10;
  const haloCol = hexRgb('#8ea2ff');
  for (let y = 0; y < VIEW_H; y++) {
    const f = (y / (VIEW_H - 1)) * (STEPS - 1);
    const lo = Math.floor(f);
    const frac = f - lo;
    for (let x = 0; x < VIEW_W; x++) {
      const thr = BAYER_16[((y & 3) << 2) | (x & 3)];
      const k = (frac > thr ? lo + 1 : lo) / (STEPS - 1);
      let r = top[0] + (bot[0] - top[0]) * k;
      let gg = top[1] + (bot[1] - top[1]) * k;
      let b = top[2] + (bot[2] - top[2]) * k;
      if (isSurface) {
        const d = Math.hypot(x - MOON.x, y - MOON.y);
        const glow = Math.pow(Math.max(0, 1 - d / 40), 1.8) * 0.5;
        if (glow > 0) {
          const q = Math.floor(glow * 7 + thr) / 7;
          r += (haloCol[0] - r) * q;
          gg += (haloCol[1] - gg) * q;
          b += (haloCol[2] - b) * q;
        }
      }
      px[y * VIEW_W + x] = (255 << 24) | ((b | 0) << 16) | ((gg | 0) << 8) | (r | 0);
    }
  }
  g.putImageData(img, 0, 0);

  if (isSurface) {
    // stars: mostly dim, a few bright with cross sparkle
    for (let i = 0; i < 90; i++) {
      const x = Math.floor(hash(i, 3) * VIEW_W);
      const y = Math.floor(hash(i, 11) * VIEW_H * 0.62);
      if (Math.hypot(x - MOON.x, y - MOON.y) < 14) continue;
      const v = hash(i, 5);
      g.fillStyle = v > 0.86 ? '#fff6d6' : v > 0.5 ? '#b8c4ff' : '#6d78b8';
      g.globalAlpha = 0.45 + hash(i, 7) * 0.55;
      g.fillRect(x, y, 1, 1);
      if (v > 0.95) {
        g.globalAlpha = 0.4;
        g.fillRect(x - 1, y, 1, 1);
        g.fillRect(x + 1, y, 1, 1);
        g.fillRect(x, y - 1, 1, 1);
        g.fillRect(x, y + 1, 1, 1);
      }
    }
    g.globalAlpha = 1;
    // pixel moon: body, terminator shading and craters
    const { x: mx, y: my, r: mr } = MOON;
    for (let y = -mr; y <= mr; y++) {
      for (let x = -mr; x <= mr; x++) {
        const d = Math.hypot(x + 0.5, y + 0.5);
        if (d > mr) continue;
        const lit = x * 0.7 + y * 0.7 > 3.2 ? 0 : 1;
        g.fillStyle = d > mr - 1 ? '#c9c7b6' : lit ? '#f6f0d4' : '#c8c3a4';
        g.fillRect(mx + x, my + y, 1, 1);
      }
    }
    g.fillStyle = '#d3cdae';
    g.fillRect(mx - 3, my - 3, 2, 2);
    g.fillRect(mx + 1, my - 1, 3, 2);
    g.fillRect(mx - 2, my + 2, 2, 1);
    g.fillStyle = '#e9e3c4';
    g.fillRect(mx - 3, my - 3, 1, 1);
  }
  return c;
}

const TAU = Math.PI * 2;

/** Tapered crescent drawn pixel-by-pixel with squared-radius early reject and row-span batching. */
function drawPixelArc(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  r: number,
  a0: number,
  a1: number,
  thick: number,
  color: string,
  alpha: number
) {
  const y0 = Math.floor(cy - r - 1);
  const y1 = Math.ceil(cy + r + 1);
  const minR = Math.max(0, r - thick - 1);
  const minR2 = minR * minR;
  const maxR2 = r * r;
  const prev = ctx.globalAlpha;
  const invSpanPi = Math.PI / Math.max(0.01, a1 - a0);
  ctx.globalAlpha = alpha;
  ctx.fillStyle = color;
  for (let y = y0; y <= y1; y++) {
    const dy = y + 0.5 - cy;
    const dy2 = dy * dy;
    if (dy2 > maxR2) continue;
    const hw = Math.sqrt(maxR2 - dy2);
    const x0 = Math.floor(cx - hw - 0.5);
    const x1 = Math.ceil(cx + hw + 0.5);
    let runStart = -1;
    for (let x = x0; x <= x1; x++) {
      const dx = x + 0.5 - cx;
      const d2 = dx * dx + dy2;
      let hit = false;
      if (d2 <= maxR2 && d2 >= minR2) {
        let a = Math.atan2(dy, dx);
        while (a < a0) a += TAU;
        while (a >= a0 + TAU) a -= TAU;
        if (a <= a1) {
          const d = Math.sqrt(d2);
          if (d >= r - thick * Math.sin((a - a0) * invSpanPi)) hit = true;
        }
      }
      if (hit) {
        if (runStart < 0) runStart = x;
      } else if (runStart >= 0) {
        ctx.fillRect(runStart, y, x - runStart, 1);
        runStart = -1;
      }
    }
    if (runStart >= 0) ctx.fillRect(runStart, y, x1 - runStart + 1, 1);
  }
  ctx.globalAlpha = prev;
}

/** Crisp 1px-wide ring drawn using exact outer/inner circle chord bounds (zero per-pixel sqrt). */
function drawPixelRing(ctx: CanvasRenderingContext2D, cx: number, cy: number, r: number, color: string, alpha: number) {
  const outer = r + 0.75;
  const inner = Math.max(0, r - 0.75);
  const outer2 = outer * outer;
  const inner2 = inner * inner;
  const y0 = Math.floor(cy - outer);
  const y1 = Math.ceil(cy + outer);
  ctx.globalAlpha = alpha;
  ctx.fillStyle = color;
  for (let y = y0; y <= y1; y++) {
    const dy = y + 0.5 - cy;
    const dy2 = dy * dy;
    const remO = outer2 - dy2;
    if (remO < 0) continue;
    const hwO = Math.sqrt(remO);
    const lx0 = Math.ceil(cx - hwO - 0.5);
    const rx1 = Math.floor(cx + hwO - 0.5);
    if (rx1 < lx0) continue;
    const remI = inner2 - dy2;
    if (remI <= 0) {
      ctx.fillRect(lx0, y, rx1 - lx0 + 1, 1);
    } else {
      const hwI = Math.sqrt(remI);
      const lx1 = Math.floor(cx - hwI - 0.5);
      const rx0 = Math.ceil(cx + hwI - 0.5);
      if (lx1 >= lx0) ctx.fillRect(lx0, y, lx1 - lx0 + 1, 1);
      if (rx1 >= rx0) ctx.fillRect(rx0, y, rx1 - rx0 + 1, 1);
    }
  }
}

// Pre-allocated palettes & sprite row arrays to eliminate per-frame allocations & maximize sprite cache hits.
const CHEST_BOSS_PAL: Palette = { ...CHEST_PAL, w: '#8c2b47', G: '#ffbe3d' };
const CHEST_DUNGEON_PAL: Palette = { ...CHEST_PAL, w: '#524078', G: '#ffd23f' };
const OBELISK_PAL_A: Palette = { ...OBELISK_PAL, G: '#cf6eff' };
const OBELISK_PAL_B: Palette = { ...OBELISK_PAL, G: '#f0b4ff' };
const COIN_PAL: Palette = { G: '#d99116', Y: '#ffe366' };
const COIN_NARROW = ['.G.', 'GYG', 'GYG', '.G.'];
const ORE_DROP_ROWS = ['.AA.', 'ABBA', 'ABBA', '.AA.'];
const FLASK_PAL: Palette = { W: '#dce6ff', R: '#ff4d6a' };
const DASH_GHOST_PAL: Palette = {
  H: '#ffb85c',
  h: '#ffd9a0',
  L: '#fff3b0',
  S: '#ffd9bf',
  E: '#ffb85c',
  C: '#ffb85c',
  c: '#ff9a3c',
  B: '#ff8533',
  b: '#ff8533',
  G: '#ff8533',
  D: '#ff8533',
  W: '#ffe9c4',
};
const ORE_DROP_PALS: Record<MaterialId, Palette> = {
  coal: { A: MATERIAL_INFO.coal.color, B: MATERIAL_INFO.coal.shine },
  copper: { A: MATERIAL_INFO.copper.color, B: MATERIAL_INFO.copper.shine },
  iron: { A: MATERIAL_INFO.iron.color, B: MATERIAL_INFO.iron.shine },
  goldOre: { A: MATERIAL_INFO.goldOre.color, B: MATERIAL_INFO.goldOre.shine },
  mythril: { A: MATERIAL_INFO.mythril.color, B: MATERIAL_INFO.mythril.shine },
  embercore: { A: MATERIAL_INFO.embercore.color, B: MATERIAL_INFO.embercore.shine },
};
const ITEM_DROP_PALS: Record<Rarity, Palette> = {
  common: { S: RARITY_INFO.common.color, G: '#ffd23f', Y: '#ffffff', W: '#fffbe0', H: '#7a4b2a' },
  uncommon: { S: RARITY_INFO.uncommon.color, G: '#ffd23f', Y: '#ffffff', W: '#fffbe0', H: '#7a4b2a' },
  rare: { S: RARITY_INFO.rare.color, G: '#ffd23f', Y: '#ffffff', W: '#fffbe0', H: '#7a4b2a' },
  epic: { S: RARITY_INFO.epic.color, G: '#ffd23f', Y: '#ffffff', W: '#fffbe0', H: '#7a4b2a' },
  legendary: { S: RARITY_INFO.legendary.color, G: '#ffd23f', Y: '#ffffff', W: '#fffbe0', H: '#7a4b2a' },
};
const ITEM_DROP_OUTLINES: Record<Rarity, string> = {
  common: shade(RARITY_INFO.common.color, -0.7),
  uncommon: shade(RARITY_INFO.uncommon.color, -0.7),
  rare: shade(RARITY_INFO.rare.color, -0.7),
  epic: shade(RARITY_INFO.epic.color, -0.7),
  legendary: shade(RARITY_INFO.legendary.color, -0.7),
};
const ENEMY_PAL_CACHE = new Map<string, Palette>();
function getEnemyPal(kind: EnemyKind, tint: string | null): Palette {
  const key = tint ? `${kind}|${tint}` : kind;
  const hit = ENEMY_PAL_CACHE.get(key);
  if (hit) return hit;
  let pal: Palette;
  switch (kind) {
    case 'slime':
      pal = { G: tint ?? '#52d47b', g: '#2a854b', N: '#b8ffcb', W: '#ffffff', E: '#141824' };
      break;
    case 'bat':
      pal = { B: tint ?? '#5d4778', b: '#3b2b4f', R: '#ff3b5c', E: '#ffffff' };
      break;
    case 'spider':
      pal = { S: tint ?? '#3b374d', L: '#211e2e', R: '#ff3b5c' };
      break;
    case 'skeleton':
      pal = { W: '#e2e6f5', K: '#ff3b5c', A: tint ?? '#6e7b99', C: '#b8c7e0', c: '#8293b0' };
      break;
    case 'necro':
      pal = { P: tint ?? '#6b388c', p: '#3f1e59', K: '#120b1c', G: '#cf6eff', Y: '#ffe066', S: '#7a5230', g: '#5c3c22' };
      break;
    case 'golem':
      pal = { R: tint ?? '#686f8c', d: '#3d4257', E: '#ff3b5c', Y: '#ffbe3d' };
      break;
  }
  ENEMY_PAL_CACHE.set(key, pal);
  return pal;
}
const PAD_ENTRIES: [number, Action][] = Object.keys(PAD_BUTTONS).map((k) => [Number(k), PAD_BUTTONS[Number(k)]]);
const RUN_POSES = [PLAYER_POSES.runA, PLAYER_POSES.runB, PLAYER_POSES.runC, PLAYER_POSES.runB];
const MARKER_ICONS: Record<string, string> = { A: 'anvil', K: 'star', L: 'lift', U: 'lift', E: 'stairs', C: 'scroll' };

function packAbgr(hex: string): number {
  const n = parseInt(hex.slice(1), 16);
  return 0xff000000 | ((n & 255) << 16) | (((n >> 8) & 255) << 8) | ((n >> 16) & 255);
}
const MM_BG = packAbgr('#07060d');
const MM_STONE = packAbgr('#3d4859');
const MM_BRICK = packAbgr('#694e7a');
const MM_PLANK = packAbgr('#705136');
const MM_EXIT = packAbgr('#5ceeff');
const MM_LIFT = packAbgr('#63e683');
const MM_AIR = packAbgr('#181626');
const MM_CHEST_BOSS = packAbgr('#ff5277');
const MM_CHEST_DUNG = packAbgr('#cf6eff');
const MM_CHEST_WOOD = packAbgr('#ffd23f');
const MM_TORCH = packAbgr('#ff9933');
const MM_BOSS = packAbgr('#ff3b5c');
const MM_ELITE = packAbgr('#ffb85c');
const MM_ENEMY = packAbgr('#b83a52');
const MM_WHITE = 0xffffffff;
const MM_PLAYER = packAbgr('#ffe066');
const MM_ROOM_FRAME = packAbgr('#7d6c99');
const MM_ORE_COLOR: Record<string, number> = {
  '1': packAbgr(MATERIAL_INFO.coal.color),
  '2': packAbgr(MATERIAL_INFO.copper.color),
  '3': packAbgr(MATERIAL_INFO.iron.color),
  '4': packAbgr(MATERIAL_INFO.goldOre.color),
  '5': packAbgr(MATERIAL_INFO.mythril.color),
  '6': packAbgr(MATERIAL_INFO.embercore.color),
};

function buildVignetteCanvas(innerRatio: number, outerRatio: number, r: number, g: number, b: number, maxAlpha: number): HTMLCanvasElement {
  const c = document.createElement('canvas');
  c.width = VIEW_W;
  c.height = VIEW_H;
  const ctx = c.getContext('2d');
  if (!ctx) return c;
  const grad = ctx.createRadialGradient(VIEW_W / 2, VIEW_H / 2, VIEW_H * innerRatio, VIEW_W / 2, VIEW_H / 2, VIEW_W * outerRatio);
  grad.addColorStop(0, `rgba(${r},${g},${b},0)`);
  grad.addColorStop(1, `rgba(${r},${g},${b},${maxAlpha})`);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  return c;
}

const ORE_MAP: Record<string, { mat: MaterialId; hp: number }> = {
  '1': { mat: 'coal', hp: 22 },
  '2': { mat: 'copper', hp: 30 },
  '3': { mat: 'iron', hp: 44 },
  '4': { mat: 'goldOre', hp: 62 },
  '5': { mat: 'mythril', hp: 85 },
  '6': { mat: 'embercore', hp: 115 },
};

// ---------------------------------------------------------------------------
// Core Game Engine
// ---------------------------------------------------------------------------

export class Game {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private lighting = new PixelLighting();
  private sfx = new Sfx();
  private music = new Music();

  private held = new Set<Action>();
  private pressed = new Set<Action>();
  private mouseDownLeft = false;
  private stickUp = false;
  private stickDown = false;
  private mouseWorldX = 0;
  private mouseWorldY = 0;
  private mouseScreenX = VIEW_W / 2;
  private mouseScreenY = VIEW_H / 2;
  private useMouseAim = false;

  private running = false;
  private raf = 0;
  private lastTime = 0;
  private acc = 0;
  paused = true;
  /** Debug / cheat switches (see DebugFlags). */
  debug: DebugFlags = { ...DEBUG_DEFAULTS };
  private debugStepReq = 0;
  private fpsEma = 60;
  private frameMsEma = 2;
  private spawnPt = { x: 80, y: 120 };

  // RPG Persistent State
  private rpg: RpgState;
  private stats: DerivedStats;
  private mineDifficulty: MineDifficultyId = 1;
  private newBagCount = 0;
  private modalRequest: UiModalRequest = null;

  // Current Floor World
  private floor!: GeneratedFloor;
  private grid: string[][] = [];
  private backwall: string[] = [];
  private lw = 0;
  private lh = 0;
  private opaqueGrid: Uint8Array = new Uint8Array(0);
  private solidGrid: Uint8Array = new Uint8Array(0);
  private opaqueVersion = 0;
  private revealed!: Uint8Array;
  private backdrop!: HTMLCanvasElement;
  private hasOpenSky = false;
  private tileLayer: HTMLCanvasElement;
  private tileLayerCtx: CanvasRenderingContext2D;
  private vignetteCanvas: HTMLCanvasElement;
  private dmgVigCanvas: HTMLCanvasElement;
  private ridgeLayers: { canvas: HTMLCanvasElement; par: number; width: number }[] = [];
  private staticTorches: { x: number; y: number; seed: number; roomId: number; cacheKey: number }[] = [];
  private shrooms: { x: number; y: number; seed: number; roomId: number }[] = [];
  private exits: { tx: number; ty: number }[] = [];
  private animTiles: { tx: number; ty: number; ch: string; key: number; roomId: number }[] = [];
  private oreTiles: { tx: number; ty: number; key: number; roomId: number }[] = [];
  private markerTiles: { tx: number; ty: number; ch: string; icon: string; roomId: number }[] = [];
  private specialLights: { tx: number; ty: number; wx: number; wy: number; ch: string; roomId: number; cacheKey: number }[] = [];
  private hurtFlash = 0;
  private oreDamage = new Map<number, number>();
  private crumbleShake = new Map<number, number>();
  private crumbleGone = new Map<number, number>();
  private springSquash = new Map<number, number>();

  // Room Isolation / Anti-Spoiler Visibility State
  private activeRoomId = -1;
  private roomAlpha: Float32Array = new Float32Array(0);
  private roomVisited: Uint8Array = new Uint8Array(0);
  private roomVisObj: RoomVisibility | null = null;
  private camTransition = false;
  private roomEntryGrace = 0;
  private nextTorchKey = 100000;

  // Reusable scratch buffers to eliminate per-frame allocations
  private padWant = new Set<Action>();
  private scarfPx: number[] = [];
  private cachedPlayerPalKey = '';
  private cachedPlayerPal: Palette | null = null;
  private mmImg: ImageData | null = null;
  private mmU32: Uint32Array | null = null;
  private canvasClientW = 0;
  private resizeObs: ResizeObserver | null = null;
  private onWindowResize: (() => void) | null = null;
  private lastHudSig = '';

  private p!: Player;
  private torches: TorchEntity[] = [];
  private enemies: Enemy[] = [];
  private totalFloorEnemies = 0;
  private chests: ChestEntity[] = [];
  private drops: WorldDrop[] = [];
  private projectiles: Projectile[] = [];
  private particles: Particle[] = [];
  private texts: FloatingText[] = [];
  private rings: ShockRing[] = [];
  private lightScratch: LightSource[] = [];

  private nextEnemyId = 1;
  private deadTimer = 0;
  private fadeIn = 0;
  private hitstop = 0;
  private shake = 0;
  private shakeMag = 0;
  private camX = 0;
  private camY = 0;
  /** Eased velocity/facing lookahead applied on top of the player-centered target. */
  private camLookX = 0;
  private camLookY = 0;
  /** Landing impact dip (positive = pushed down), decays every frame. */
  private camDip = 0;
  /** Gentle intentional vertical peek when standing still and holding Up/Down. */
  private camPeekY = 0;
  private peekHold = 0;
  private snapCam = true;
  private frame = 0;
  private regenAcc = 0;
  private torchCraftTimer = 0;
  private nearHearth = false;
  private interactPrompt = '';
  private activeSign: { title: string; text: string } | null = null;
  private saveTick = 0;
  private settings: Settings = loadSettings();
  private events: GameEvent[] = [];
  private decor: Decor[] = [];
  private emissiveDecor: Decor[] = [];
  private critters: Critter[] = [];
  private drips: WaterDrip[] = [];
  private dissolveTiles: DissolveTile[] = [];
  private secretRooms: SecretRoom[] = [];
  private secretCells: { tx: number; ty: number; ch: string }[][] = [];
  private secretMask: Uint8Array = new Uint8Array(0);
  private secretTileOwner: Int16Array = new Int16Array(0);
  private secretAlpha: Float32Array = new Float32Array(0);
  private secretWallDamage = new Map<number, number>();
  private usedShrines = new Set<number>();
  private motes: Mote[] = [];
  private floorCleared = false;
  private nearStation: HudState['nearStation'] = null;
  private padHeld = new Set<Action>();
  private virtualAxis = { x: 0, y: 0 };
  private axisFromPad = false;

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas;
    // The game renders into a native 320x180 opaque buffer; present() blits it to the visible
    // canvas at an integer scale so every game pixel has the same on-screen size.
    this.buffer = document.createElement('canvas');
    this.buffer.width = VIEW_W;
    this.buffer.height = VIEW_H;
    const ctx = this.buffer.getContext('2d', { alpha: false });
    const outCtx = canvas.getContext('2d', { alpha: false });
    if (!ctx || !outCtx) throw new Error('2D canvas context unavailable');
    this.ctx = ctx;
    this.outCtx = outCtx;
    ctx.imageSmoothingEnabled = false;
    outCtx.imageSmoothingEnabled = false;

    this.tileLayer = document.createElement('canvas');
    const tctx = this.tileLayer.getContext('2d');
    if (!tctx) throw new Error('Tile layer canvas unavailable');
    this.tileLayerCtx = tctx;
    tctx.imageSmoothingEnabled = false;

    // Pre-bake vignette & damage flash radial gradients once instead of allocating every frame
    this.vignetteCanvas = buildVignetteCanvas(0.5, 0.66, 4, 2, 10, 0.34);
    this.dmgVigCanvas = buildVignetteCanvas(0.3, 0.6, 170, 10, 40, 1);

    // Track canvas layout width via ResizeObserver so present() never causes layout reflow
    const syncSize = () => {
      this.canvasClientW = this.canvas.clientWidth || 0;
    };
    syncSize();
    if (typeof ResizeObserver !== 'undefined') {
      this.resizeObs = new ResizeObserver(syncSize);
      this.resizeObs.observe(canvas);
    }
    if (typeof window !== 'undefined') {
      this.onWindowResize = syncSize;
      window.addEventListener('resize', syncSize);
    }

    loadBindings();
    this.settings = loadSettings();
    this.rpg = loadRpgState();
    this.stats = computeStats(this.rpg);
    this.sfx.setMuted(!this.settings.sfx);
    this.music.setEnabled(this.settings.music);
    this.enterDepth(0);
    this.fadeIn = 0;
  }

  // ----- Lifecycle & Input -------------------------------------------------

  start() {
    if (this.running) return;
    this.running = true;
    this.lastTime = performance.now();
    this.music.start();
    this.raf = requestAnimationFrame(this.loop);
  }

  stop() {
    this.running = false;
    cancelAnimationFrame(this.raf);
    this.resizeObs?.disconnect();
    this.resizeObs = null;
    if (this.onWindowResize && typeof window !== 'undefined') {
      window.removeEventListener('resize', this.onWindowResize);
      this.onWindowResize = null;
    }
    this.music.stop();
    saveRpgState(this.rpg);
  }

  setPaused(v: boolean) {
    this.paused = v;
    if (v) this.releaseAll();
  }

  unlockAudio() {
    this.sfx.unlock();
    this.music.unlock();
  }

  getSettings(): Settings {
    return { ...this.settings };
  }

  updateSettings(patch: Partial<Settings>) {
    const prevRoomCam = this.settings.roomCam;
    this.settings = { ...this.settings, ...patch };
    if (patch.roomCam !== undefined && patch.roomCam !== prevRoomCam) {
      this.camTransition = true;
    }
    this.lastHudSig = '';
    saveSettings(this.settings);
    this.sfx.setMuted(!this.settings.sfx);
    this.music.setEnabled(this.settings.music);
  }

  toggleMute() {
    this.updateSettings({ sfx: !this.settings.sfx });
    return !this.settings.sfx;
  }

  pushEvent(text: string, color = '#ffe066', icon?: string) {
    this.events.push({ text, color, icon });
    if (this.events.length > 24) this.events.shift();
  }

  drainEvents(): GameEvent[] {
    const out = this.events;
    this.events = [];
    return out;
  }

  setKey(code: string, down: boolean) {
    const action = actionForCode(code);
    if (!action) return;
    if (down && (action === 'attack' || action === 'torch')) this.useMouseAim = false;
    this.setVirtual(action, down);
  }

  /** Shared by on-screen touch buttons and the gamepad. */
  setVirtual(action: Action, down: boolean) {
    if (down) {
      this.sfx.unlock();
      this.music.unlock();
      if (!this.held.has(action)) {
        this.held.add(action);
        this.pressed.add(action);
      }
    } else {
      this.held.delete(action);
    }
  }

  setVirtualAxis(x: number, y: number) {
    this.virtualAxis.x = x;
    this.virtualAxis.y = y;
    this.axisFromPad = false;
  }

  private pollGamepad() {
    let pads: (Gamepad | null)[] = [];
    try {
      pads = typeof navigator.getGamepads === 'function' ? navigator.getGamepads() : [];
    } catch {
      pads = [];
    }
    let gp: Gamepad | null = null;
    for (const g of pads) {
      if (g && g.connected) {
        gp = g;
        break;
      }
    }
    const want = this.padWant;
    want.clear();
    let sx = this.virtualAxis.x;
    let sy = this.virtualAxis.y;
    if (gp) {
      for (let i = 0; i < PAD_ENTRIES.length; i++) {
        const [btnIdx, act] = PAD_ENTRIES[i];
        const b = gp.buttons[btnIdx];
        if (b && (b.pressed || b.value > 0.5)) want.add(act);
      }
      const ax = gp.axes[0] ?? 0;
      const ay = gp.axes[1] ?? 0;
      // Feed the analog stick into the same axis the touch stick uses, so movement
      // is smooth and proportional (deadzone handled in updatePlayer).
      if (Math.hypot(ax, ay) > 0.02) {
        this.virtualAxis.x = ax;
        this.virtualAxis.y = ay;
        this.axisFromPad = true;
      } else if (this.axisFromPad) {
        this.virtualAxis.x = 0;
        this.virtualAxis.y = 0;
        this.axisFromPad = false;
      }
      if (Math.abs(ax) > 0.4) sx = ax;
      if (Math.abs(ay) > 0.4) sy = ay;
    }
    if (sx > 0.35) want.add('right');
    else if (sx < -0.35) want.add('left');
    if (sy > 0.35) want.add('down');
    else if (sy < -0.35) want.add('up');

    for (const a of ACTIONS) {
      const on = want.has(a.id);
      if (on === this.padHeld.has(a.id)) continue;
      if (on) this.padHeld.add(a.id);
      else this.padHeld.delete(a.id);
      this.setVirtual(a.id, on);
    }
  }

  private updateMouseFromClient(clientX: number, clientY: number) {
    const rect = this.canvas.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;
    this.mouseScreenX = ((clientX - rect.left) / rect.width) * VIEW_W;
    this.mouseScreenY = ((clientY - rect.top) / rect.height) * VIEW_H;
    this.mouseWorldX = this.camX + this.mouseScreenX;
    this.mouseWorldY = this.camY + this.mouseScreenY;
  }

  onPointerMove(clientX: number, clientY: number) {
    this.updateMouseFromClient(clientX, clientY);
  }

  onPointerDown(button: number, clientX: number, clientY: number) {
    if (this.paused) return;
    this.sfx.unlock();
    this.music.unlock();
    this.updateMouseFromClient(clientX, clientY);
    this.useMouseAim = true;
    if (this.debug.clickTeleport && button === 0) {
      this.debugTeleport(this.mouseWorldX - this.p.w / 2, this.mouseWorldY - this.p.h / 2);
      return;
    }
    if (button === 0) {
      this.mouseDownLeft = true;
      this.pressed.add('attack');
    } else if (button === 2) {
      this.pressed.add('torch');
    }
  }

  onPointerUp(button: number) {
    if (button === 0) this.mouseDownLeft = false;
  }

  releaseAll() {
    this.held.clear();
    this.pressed.clear();
    this.padHeld.clear();
    this.mouseDownLeft = false;
  }

  clearModalRequest() {
    this.modalRequest = null;
  }

  clearNewBagBadge() {
    this.newBagCount = 0;
  }

  // ----- RPG Mutation Actions (called by React UI) -------------------------

  private syncStats(healDelta = false) {
    const prevMax = this.stats.maxHp;
    this.stats = computeStats(this.rpg);
    if (this.p) {
      if (healDelta && this.stats.maxHp > prevMax) {
        this.p.hp += this.stats.maxHp - prevMax;
      }
      this.p.hp = Math.min(this.p.hp, this.stats.maxHp);
      this.rpg.torches = Math.min(this.rpg.torches, Math.max(this.rpg.torches, this.stats.maxTorches));
    }
    saveRpgState(this.rpg);
  }

  resetSaveAndRestart() {
    this.rpg = resetRpgSave();
    this.stats = computeStats(this.rpg);
    this.newBagCount = 0;
    this.enterDepth(0);
  }

  equipItem(itemId: string) {
    const idx = this.rpg.bag.findIndex((i) => i.id === itemId);
    if (idx === -1) return;
    const item = this.rpg.bag[idx];
    const prev = this.rpg.equipped[item.slot];
    this.rpg.bag.splice(idx, 1);
    if (prev) this.rpg.bag.push(prev);
    this.rpg.equipped[item.slot] = item;
    this.sfx.play('loot');
    this.syncStats(true);
  }

  unequipSlot(slot: EquipSlot) {
    const cur = this.rpg.equipped[slot];
    if (!cur || this.rpg.bag.length >= MAX_BAG_SIZE) return;
    this.rpg.equipped[slot] = null;
    this.rpg.bag.push(cur);
    this.sfx.play('loot');
    this.syncStats(false);
  }

  toggleLockItem(itemId: string) {
    const found =
      this.rpg.bag.find((i) => i.id === itemId) ??
      Object.values(this.rpg.equipped).find((i) => i?.id === itemId);
    if (found) {
      found.locked = !found.locked;
      saveRpgState(this.rpg);
    }
  }

  salvageItem(itemId: string) {
    const idx = this.rpg.bag.findIndex((i) => i.id === itemId);
    if (idx === -1) return;
    const it = this.rpg.bag[idx];
    if (it.locked) return;
    this.rpg.bag.splice(idx, 1);
    const sv = salvageValue(it);
    this.rpg.gold += sv.gold;
    this.rpg.materials[sv.mat] += sv.amt;
    this.sfx.play('coin');
    saveRpgState(this.rpg);
  }

  salvageJunk(): number {
    let count = 0;
    for (let i = this.rpg.bag.length - 1; i >= 0; i--) {
      const it = this.rpg.bag[i];
      if (it.locked) continue;
      if (it.rarity === 'common' || it.rarity === 'uncommon') {
        const sv = salvageValue(it);
        this.rpg.bag.splice(i, 1);
        this.rpg.gold += sv.gold;
        this.rpg.materials[sv.mat] += sv.amt;
        count++;
      }
    }
    if (count > 0) {
      this.sfx.play('coin');
      saveRpgState(this.rpg);
    }
    return count;
  }

  upgradeItem(itemId: string): boolean {
    const found =
      Object.values(this.rpg.equipped).find((i) => i?.id === itemId) ??
      this.rpg.bag.find((i) => i.id === itemId);
    if (!found || found.upgrade >= MAX_UPGRADE) return false;
    const cost = getUpgradeCost(found);
    if (this.rpg.gold < cost.gold || this.rpg.materials[cost.mat] < cost.matAmt) return false;
    this.rpg.gold -= cost.gold;
    this.rpg.materials[cost.mat] -= cost.matAmt;
    found.upgrade++;
    this.sfx.play('oreBreak');
    this.syncStats(true);
    return true;
  }

  craftTorches(): boolean {
    if (this.rpg.materials.coal >= 1) {
      this.rpg.materials.coal -= 1;
      this.rpg.torches += 5;
      this.sfx.play('torchStick');
      saveRpgState(this.rpg);
      return true;
    }
    if (this.rpg.gold >= 12) {
      this.rpg.gold -= 12;
      this.rpg.torches += 5;
      this.sfx.play('coin');
      saveRpgState(this.rpg);
      return true;
    }
    return false;
  }

  refillFlaskWithGold(): boolean {
    if (this.rpg.flasks >= this.stats.maxFlasks || this.rpg.gold < 20) return false;
    this.rpg.gold -= 20;
    this.rpg.flasks = this.stats.maxFlasks;
    this.sfx.play('heal');
    saveRpgState(this.rpg);
    return true;
  }

  unlockSkill(nodeId: string): boolean {
    const node = SKILL_BY_ID[nodeId];
    if (!node || !canAllocate(this.rpg, node)) return false;
    this.rpg.skills[nodeId] = (this.rpg.skills[nodeId] ?? 0) + 1;
    this.rpg.skillPoints--;
    this.sfx.play('skill');
    this.syncStats(true);
    return true;
  }

  refundSkill(nodeId: string): boolean {
    const node = SKILL_BY_ID[nodeId];
    if (!node || !canRefund(this.rpg, node)) return false;
    const next = (this.rpg.skills[nodeId] ?? 0) - 1;
    if (next <= 0) delete this.rpg.skills[nodeId];
    else this.rpg.skills[nodeId] = next;
    this.rpg.skillPoints++;
    this.sfx.play('loot');
    this.syncStats(false);
    return true;
  }

  respecSkills() {
    const spent = spentSkillPoints(this.rpg.skills);
    if (spent === 0) return;
    this.rpg.skills = { [ROOT_ID]: 1 };
    this.rpg.skillPoints += spent;
    this.sfx.play('skill');
    this.syncStats(false);
  }

  /** Equips the highest-scoring item in every slot. */
  equipBest(): number {
    let changed = 0;
    for (const { slot } of EQUIP_SLOTS) {
      const cur = this.rpg.equipped[slot];
      let best = cur;
      let bestScore = cur ? itemPowerScore(cur) : -1;
      for (const it of this.rpg.bag) {
        if (it.slot !== slot) continue;
        const s = itemPowerScore(it);
        if (s > bestScore) {
          best = it;
          bestScore = s;
        }
      }
      if (best && best !== cur) {
        this.equipItem(best.id);
        changed++;
      }
    }
    return changed;
  }

  sortBag() {
    const order = ['legendary', 'epic', 'rare', 'uncommon', 'common'];
    this.rpg.bag.sort((a, b) => {
      const r = order.indexOf(a.rarity) - order.indexOf(b.rarity);
      if (r !== 0) return r;
      if (a.slot !== b.slot) return a.slot.localeCompare(b.slot);
      return itemPowerScore(b) - itemPowerScore(a);
    });
    saveRpgState(this.rpg);
  }

  rerollContracts(): boolean {
    if (this.rpg.gold < 30) return false;
    this.rpg.gold -= 30;
    this.rpg.contracts = this.newContracts([]);
    this.sfx.play('coin');
    saveRpgState(this.rpg);
    return true;
  }

  private newContracts(exclude: ContractKind[]): Contract[] {
    const tier = Math.max(1, this.rpg.maxDepthReached);
    const pool = CONTRACT_KINDS.filter((k) => !exclude.includes(k));
    const out: Contract[] = [];
    while (out.length < 3 && pool.length) {
      const kind = pool.splice(Math.floor(Math.random() * pool.length), 1)[0];
      out.push(makeContract(tier, this.rpg, kind));
    }
    return out;
  }

  private contractEvent(ev: ContractEvent) {
    for (let i = 0; i < this.rpg.contracts.length; i++) {
      const c = this.rpg.contracts[i];
      if (!applyContractEvent(c, ev)) continue;
      if (c.progress >= c.target) this.completeContract(i);
    }
  }

  private completeContract(i: number) {
    const c = this.rpg.contracts[i];
    this.rpg.contractsCompleted++;
    const sp = this.rpg.contractsCompleted % 3 === 0 ? 1 : 0;
    this.rpg.gold += c.rewardGold;
    if (sp) {
      this.rpg.skillPoints++;
      this.rpg.totalSkillPointsEarned++;
    }
    this.pushEvent(`CONTRACT DONE: ${c.title.toUpperCase()} +${c.rewardGold}G`, '#ffe066', 'check');
    if (sp) this.pushEvent('+1 SKILL POINT', '#5ceeff', 'star');
    this.sfx.play('lootRare');
    const others = this.rpg.contracts.filter((_, j) => j !== i).map((x) => x.kind);
    const next = this.newContracts(others)[0];
    if (next) this.rpg.contracts[i] = next;
    this.gainXp(c.rewardXp);
    saveRpgState(this.rpg);
  }

  // ----- Floor Generation & Loading ----------------------------------------

  enterDepth(depth: number, requestedDifficulty?: MineDifficultyId) {
    const d = Math.max(0, depth);
    if (d > 0) {
      const maxDifficulty = getMaxMineDifficulty(this.rpg, this.stats);
      const requested = requestedDifficulty ?? this.mineDifficulty;
      this.mineDifficulty = Math.min(maxDifficulty, Math.max(0, Math.floor(requested))) as MineDifficultyId;
    }
    // Half of the torches still burning on the previous floor are recovered.
    if (this.torches.length) {
      this.rpg.torches = Math.min(this.stats.maxTorches, this.rpg.torches + Math.floor(this.torches.length / 2));
    }
    if (d > this.rpg.maxDepthReached) {
      this.rpg.maxDepthReached = d;
    }
    this.floor = generateFloor(d);
    this.floorCleared = false;
    this.nearStation = null;
    this.music.setMood(MOOD_BY_BIOME[this.floor.theme.id] ?? 'moss');
    this.grid = this.floor.rows.map((r) => r.split(''));
    this.backwall = this.floor.backwall;
    this.lh = this.grid.length;
    this.lw = this.grid[0].length;
    this.secretRooms = this.floor.secrets.map((s) => ({ ...s, discovered: false }));
    this.secretMask = new Uint8Array(this.lw * this.lh);
    this.secretTileOwner = new Int16Array(this.lw * this.lh).fill(-1);
    this.secretAlpha = new Float32Array(this.secretRooms.length);
    this.secretCells = this.secretRooms.map(() => []);
    for (let si = 0; si < this.secretRooms.length; si++) {
      const sr = this.secretRooms[si];
      for (let ty = sr.ty; ty < sr.ty + sr.th; ty++) {
        if (ty < 0 || ty >= this.lh) continue;
        const rowOffset = ty * this.lw;
        for (let tx = sr.tx; tx < sr.tx + sr.tw; tx++) {
          if (tx < 0 || tx >= this.lw) continue;
          const idx = rowOffset + tx;
          this.secretMask[idx] = 1;
          this.secretTileOwner[idx] = si;
          this.secretCells[si].push({ tx, ty, ch: this.grid[ty][tx] });
          this.grid[ty][tx] = sr.coverTile ?? '#';
        }
      }
    }
    this.revealed = new Uint8Array(this.lw * this.lh);
    this.opaqueGrid = new Uint8Array(this.lw * this.lh);
    this.solidGrid = new Uint8Array(this.lw * this.lh);
    this.opaqueVersion++;
    this.lighting.clearCache();
    this.mmImg = null;
    this.mmU32 = null;
    this.lastHudSig = '';

    this.hasOpenSky = d === 0;
    if (this.hasOpenSky) {
      this.backdrop = buildBackdrop(this.floor.theme, true);
      this.buildRidgeCache(this.floor.theme);
    } else {
      this.ridgeLayers = [];
    }

    this.staticTorches = [];
    this.shrooms = [];
    this.animTiles = [];
    this.oreTiles = [];
    this.markerTiles = [];
    this.specialLights = [];
    this.oreDamage.clear();
    this.crumbleShake.clear();
    this.crumbleGone.clear();
    this.springSquash.clear();
    this.torches = [];
    this.enemies = [];
    this.chests = [];
    this.drops = [];
    this.projectiles = [];
    this.particles = [];
    this.texts = [];
    this.rings = [];
    this.motes = [];
    this.exits = [];

    let spawn = { x: 80, y: 120 };
    for (let ty = 0; ty < this.lh; ty++) {
      const rowOff = ty * this.lw;
      for (let tx = 0; tx < this.lw; tx++) {
        const ch = this.grid[ty][tx];
        const wx = tx * TILE;
        const wy = ty * TILE;
        const key = rowOff + tx;
        const rid = this.roomIdAtTile(tx, ty);
        if (ch === 'S') {
          spawn = { x: wx + 1, y: wy + TILE - PLAYER_H };
          this.grid[ty][tx] = '.';
        } else if (ch === 't') {
          this.staticTorches.push({ x: wx + 4, y: wy + 3, seed: hash(tx, ty) * 100, roomId: rid, cacheKey: key + 1 });
          this.animTiles.push({ tx, ty, ch, key, roomId: rid });
        } else if (ch === 'm') {
          this.shrooms.push({ x: wx + 4, y: wy + 5, seed: hash(tx, ty) * 100, roomId: rid });
        } else if (ch === 'E') {
          this.exits.push({ tx, ty });
          this.animTiles.push({ tx, ty, ch, key, roomId: rid });
          this.markerTiles.push({ tx, ty, ch, icon: 'stairs', roomId: rid });
          this.specialLights.push({ tx, ty, wx: wx + 4, wy: wy + 4, ch, roomId: rid, cacheKey: 50000 + key });
        } else if (ch === 'F' || ch === 'K' || ch === 'U' || ch === 'L' || ch === 'R') {
          this.animTiles.push({ tx, ty, ch, key, roomId: rid });
          if (MARKER_ICONS[ch]) this.markerTiles.push({ tx, ty, ch, icon: MARKER_ICONS[ch], roomId: rid });
          this.specialLights.push({ tx, ty, wx: wx + 4, wy: wy + 4, ch, roomId: rid, cacheKey: 50000 + key });
        } else if (ch === 'A' || ch === 'C' || ch === 'B' || ch === 'P' || ch === 'b' || ch === 'c') {
          this.animTiles.push({ tx, ty, ch, key, roomId: rid });
          if (MARKER_ICONS[ch]) this.markerTiles.push({ tx, ty, ch, icon: MARKER_ICONS[ch], roomId: rid });
        } else if (ORE_MAP[ch]) {
          this.oreTiles.push({ tx, ty, key, roomId: rid });
          if (ch === '4' || ch === '5' || ch === '6') {
            this.specialLights.push({ tx, ty, wx: wx + 4, wy: wy + 4, ch, roomId: rid, cacheKey: 50000 + key });
          }
        }
        const curCh = this.grid[ty][tx];
        const isFakeWall = curCh === 'h' || curCh === 'H';
        const isCrackedWall = curCh === 'w' || curCh === 'W';
        const isOp = curCh === '#' || curCh === 'D' || curCh === 'c' || isCrackedWall || isFakeWall || Boolean(ORE_MAP[curCh]);
        const isSolid = curCh === '#' || curCh === 'D' || curCh === 'c' || isCrackedWall || curCh === 'B' || curCh === 'b' || Boolean(ORE_MAP[curCh]);
        this.opaqueGrid[key] = isOp ? 1 : 0;
        this.solidGrid[key] = isSolid ? 1 : 0;
      }
    }
    this.spawnPt = { ...spawn };

    // Clear transient state after the hidden terrain mask has been built.
    this.secretWallDamage.clear();
    this.usedShrines.clear();
    this.dissolveTiles = [];

    // Initialize room isolation & smooth fog-of-war arrays for procedural depths
    const numRooms = this.floor.rooms.length;
    if (numRooms > 0) {
      this.roomAlpha = new Float32Array(numRooms);
      this.roomVisited = new Uint8Array(numRooms);
      this.activeRoomId = this.roomIdAtWorld(spawn.x + PLAYER_W / 2, spawn.y + PLAYER_H / 2);
      if (this.activeRoomId >= 0) {
        this.roomAlpha[this.activeRoomId] = 1;
        this.roomVisited[this.activeRoomId] = 1;
      }
      this.roomVisObj = {
        cols: this.floor.roomCols,
        rows: this.floor.roomRows,
        rw: this.floor.roomW,
        rh: this.floor.roomH,
        pad: this.floor.roomPad,
        alpha: this.roomAlpha,
        activeId: this.activeRoomId,
      };
    } else {
      this.activeRoomId = -1;
      this.roomAlpha = new Float32Array(0);
      this.roomVisited = new Uint8Array(0);
      this.roomVisObj = null;
    }
    this.camTransition = false;
    this.roomEntryGrace = 0;

    this.buildDecor();
    this.buildCrittersAndDrips();
    this.bakeTileLayer();
    this.camPeekY = 0;
    this.peekHold = 0;

    for (const cs of this.floor.chests) {
      this.chests.push({ tx: cs.tx, ty: cs.ty, tier: cs.tier, opened: false });
    }

    for (const es of this.floor.enemies) {
      this.enemies.push(this.createEnemy(es.kind, es.tx, es.ty, d, es.elite, es.isBoss, es.bossKind));
    }
    this.totalFloorEnemies = this.enemies.length;

    this.stats = computeStats(this.rpg);
    const prevHp = this.p ? this.p.hp : this.stats.maxHp;
    this.p = {
      x: spawn.x,
      y: spawn.y,
      w: PLAYER_W,
      h: PLAYER_H,
      rx: 0,
      ry: 0,
      vx: 0,
      vy: 0,
      hp: d === 0 ? this.stats.maxHp : Math.max(Math.ceil(this.stats.maxHp * 0.4), prevHp),
      facing: 1,
      state: 'normal',
      dashesLeft: this.stats.maxDashes,
      dashTime: 0,
      dirX: 0,
      dirY: 0,
      trail: [],
      coyote: 0,
      jumpBuf: 0,
      dashBuf: 0,
      jumpCut: false,
      wallDir: 0,
      wallTimer: 0,
      lockTimer: 0,
      dropThru: 0,
      onGround: false,
      onWall: false,
      moving: false,
      squash: 0,
      skid: 0,
      scarf: [],
      runT: 0,
      invuln: 20,
      atkCd: 0,
      atkAnim: 0,
      atkAnimMax: 9,
      atkAngle: 0,
      combo: 0,
      comboReset: 0,
      midasHasteTimer: 0,
      rushTimer: 0,
    };

    if (d === 0) {
      this.rpg.flasks = this.stats.maxFlasks;
      this.rpg.torches = Math.max(this.rpg.torches, Math.min(12, this.stats.maxTorches));
    }
    saveRpgState(this.rpg);

    this.deadTimer = 0;
    this.fadeIn = 26;
    this.snapCam = true;
    this.updateCamera();
    this.motes = Array.from({ length: 42 }, () => this.makeMote());
    if (d > 0) this.contractEvent({ type: 'depth', depth: d });
  }

  private createEnemy(
    kind: EnemyKind,
    tx: number,
    ty: number,
    depth: number,
    elite?: EliteAffix,
    isBoss?: boolean,
    bossKind?: BossKind
  ): Enemy {
    const effDepth = Math.max(1, depth);
    const scale = Math.pow(1.32, effDepth - 1);
    const eliteMult = isBoss ? 4.2 : elite ? 2.2 : 1.0;
    const dmgMult = isBoss ? 1.75 : elite ? 1.35 : 1.0;
    const bossSpec = bossKind ? BOSS_ARCHETYPES.find((boss) => boss.id === bossKind) : undefined;
    const difficulty = depth > 0 ? getMineDifficulty(this.mineDifficulty) : null;
    const enemyMultiplier = difficulty?.enemyMultiplier ?? 1;
    const rewardMultiplier = difficulty?.rewardMultiplier ?? 1;

    let w = 8;
    let h = 7;
    let baseHp = 24;
    let baseAtk = 9;
    let baseXp = 14;
    let baseName = 'Cave Slime';

    if (bossSpec) {
      w = bossSpec.width;
      h = bossSpec.height;
      baseHp = bossSpec.baseHp;
      baseAtk = bossSpec.baseAtk;
      baseXp = bossSpec.baseXp;
      baseName = bossSpec.name;
    } else switch (kind) {
      case 'slime':
        w = 8;
        h = 7;
        baseHp = 22;
        baseAtk = 8;
        baseXp = 13;
        baseName = 'Grotto Slime';
        break;
      case 'bat':
        w = 9;
        h = 6;
        baseHp = 16;
        baseAtk = 9;
        baseXp = 14;
        baseName = 'Echo Bat';
        break;
      case 'spider':
        w = 9;
        h = 6;
        baseHp = 26;
        baseAtk = 11;
        baseXp = 17;
        baseName = 'Skitterfang';
        break;
      case 'skeleton':
        w = 7;
        h = 10;
        baseHp = 38;
        baseAtk = 13;
        baseXp = 24;
        baseName = 'Bone Vanguard';
        break;
      case 'necro':
        w = 7;
        h = 10;
        baseHp = 32;
        baseAtk = 14;
        baseXp = 28;
        baseName = 'Crypt Necrolyte';
        break;
      case 'golem':
        w = isBoss ? 18 : 12;
        h = isBoss ? 18 : 12;
        baseHp = 65;
        baseAtk = 18;
        baseXp = 52;
        baseName = isBoss ? 'Dreadvault Warden' : 'Stone Colossus';
        break;
    }

    const prefix = elite
      ? `${elite.charAt(0).toUpperCase() + elite.slice(1)} `
      : '';

    const x = tx * TILE;
    const isFlyingBoss = bossKind === 'prism-seer' || bossKind === 'rift-wing';
    const y = isFlyingBoss ? (ty - 4) * TILE : kind === 'bat' && !isBoss ? ty * TILE : (ty + 1) * TILE - h;

    const maxHp = Math.round(baseHp * scale * eliteMult * enemyMultiplier);
    return {
      id: this.nextEnemyId++,
      kind,
      x,
      y,
      w,
      h,
      rx: 0,
      ry: 0,
      ox: x,
      oy: y,
      vx: 0,
      vy: 0,
      dir: hash(tx, ty) < 0.5 ? -1 : 1,
      hp: maxHp,
      maxHp,
      atk: Math.round(baseAtk * Math.pow(1.2, effDepth - 1) * dmgMult * enemyMultiplier),
      xp: Math.round(baseXp * Math.pow(1.25, effDepth - 1) * (isBoss ? 4.5 : elite ? 2.4 : 1) * rewardMultiplier),
      t: Math.floor(hash(tx, ty) * 120),
      cool: 30,
      hurtFlash: 0,
      stunTimer: 0,
      burnTimer: 0,
      alerted: false,
      elite,
      isBoss,
      bossKind,
      bossLandingAttack: false,
      name: `${prefix}${baseName}`,
      dead: false,
      windup: 0,
      alertT: 0,
    };
  }

  // ----- HUD & Minimap Snapshot --------------------------------------------

  private computeHudSignature(): { sig: string; boss: Enemy | null; alive: number } {
    let boss: Enemy | null = null;
    let alive = 0;
    for (let i = 0; i < this.enemies.length; i++) {
      const e = this.enemies[i];
      if (!e.dead) {
        alive++;
        // Never spoil a boss bar from an adjacent unentered room!
        if (
          e.isBoss &&
          (e.alerted || e.hp < e.maxHp) &&
          (this.activeRoomId < 0 || this.roomIdAtWorld(e.x + e.w / 2, e.y + e.h / 2) === this.activeRoomId)
        ) {
          boss = e;
        }
      }
    }
    let cSum = 0;
    for (let i = 0; i < this.rpg.contracts.length; i++) {
      cSum += this.rpg.contracts[i].progress * (i + 1) * 31;
    }
    let secFound = 0;
    for (let i = 0; i < this.secretRooms.length; i++) if (this.secretRooms[i].discovered) secFound++;
    const gearRating = getGearPowerRating(this.rpg, this.stats);
    const maxDifficulty = getMaxMineDifficulty(this.rpg, this.stats);
    const fpsPart = this.settings.showFps ? `|${Math.round(this.fpsEma)}|${this.frameMsEma.toFixed(1)}` : '';
    const sig =
      `${this.floor.depth}|${this.mineDifficulty}|${gearRating}|${maxDifficulty}|${Math.ceil(this.p.hp)}|${this.stats.maxHp}|${this.p.dashesLeft}|${this.stats.maxDashes}|` +
      `${this.rpg.xp}|${this.rpg.level}|${this.rpg.skillPoints}|${this.rpg.gold}|${this.rpg.torches}|${this.stats.maxTorches}|` +
      `${this.rpg.flasks}|${this.stats.maxFlasks}|${this.p.combo}|${alive}|${boss ? Math.ceil(boss.hp) : -1}|` +
      `${this.nearHearth ? 1 : 0}${this.p.midasHasteTimer > 0 ? 1 : 0}${this.p.rushTimer > 0 ? 1 : 0}` +
      `${this.p.state === 'dead' ? 1 : 0}${this.floorCleared ? 1 : 0}${this.settings.hints ? 1 : 0}` +
      `${this.settings.showMinimap ? 1 : 0}${this.settings.showContracts ? 1 : 0}|` +
      `${secFound}/${this.secretRooms.length}|${this.newBagCount}|${this.rpg.bag.length}|${cSum}|${this.modalRequest ?? ''}|${this.nearStation ?? ''}|` +
      `${this.interactPrompt}|${this.activeSign?.title ?? ''}${fpsPart}`;
    return { sig, boss, alive };
  }

  /** Returns a fresh HudState only when visible HUD values actually changed (cuts idle React renders to 0). */
  getHudIfChanged(): HudState | null {
    const { sig, boss, alive } = this.computeHudSignature();
    if (sig === this.lastHudSig) return null;
    this.lastHudSig = sig;
    return this.buildHud(boss, alive);
  }

  getHud(): HudState {
    const { sig, boss, alive } = this.computeHudSignature();
    this.lastHudSig = sig;
    return this.buildHud(boss, alive);
  }

  private buildHud(boss: Enemy | null, alive: number): HudState {
    const difficulty = getMineDifficulty(this.mineDifficulty);
    return {
      depth: this.floor.depth,
      difficulty: this.mineDifficulty,
      difficultyName: difficulty.name,
      gearRating: getGearPowerRating(this.rpg, this.stats),
      maxDifficulty: getMaxMineDifficulty(this.rpg, this.stats),
      floorName: this.floor.name,
      subtitle: this.floor.subtitle,
      hp: Math.max(0, Math.ceil(this.p.hp)),
      maxHp: this.stats.maxHp,
      dashesLeft: this.p.dashesLeft,
      maxDashes: this.stats.maxDashes,
      nearHearth: this.nearHearth,
      interactPrompt: this.interactPrompt,
      signTitle: this.activeSign?.title ?? '',
      signText: this.activeSign?.text ?? '',
      bossName: boss ? boss.name : '',
      bossHp: boss ? Math.max(0, Math.ceil(boss.hp)) : 0,
      bossMaxHp: boss ? boss.maxHp : 0,
      enemiesAlive: alive,
      enemiesTotal: this.totalFloorEnemies,
      rpg: {
        ...this.rpg,
        materials: { ...this.rpg.materials },
        equipped: { ...this.rpg.equipped },
        skills: { ...this.rpg.skills },
        bag: [...this.rpg.bag],
      },
      stats: this.stats,
      modalRequest: this.modalRequest,
      muted: this.sfx.isMuted(),
      newBagCount: this.newBagCount,
      combo: this.p.combo,
      haste: this.p.midasHasteTimer > 0,
      rush: this.p.rushTimer > 0,
      dead: this.p.state === 'dead',
      floorCleared: this.floorCleared,
      nearStation: this.nearStation,
      settings: { ...this.settings },
      mapW: this.lw,
      mapH: this.lh,
      fps: Math.round(this.fpsEma),
      frameMs: Math.round(this.frameMsEma * 10) / 10,
      secretsFoundFloor: this.secretRooms.reduce((acc, s) => acc + (s.discovered ? 1 : 0), 0),
      secretsTotalFloor: this.secretRooms.length,
    };
  }

  renderMinimap(mmCanvas: HTMLCanvasElement) {
    const g = mmCanvas.getContext('2d');
    if (!g) return;
    const lw = this.lw;
    const lh = this.lh;
    if (mmCanvas.width !== lw || mmCanvas.height !== lh) {
      mmCanvas.width = lw;
      mmCanvas.height = lh;
    }
    if (!this.mmImg || !this.mmU32 || this.mmImg.width !== lw || this.mmImg.height !== lh) {
      this.mmImg = g.createImageData(lw, lh);
      this.mmU32 = new Uint32Array(this.mmImg.data.buffer);
    }
    const u32 = this.mmU32;
    u32.fill(MM_BG);

    const rev = this.revealed;
    const grid = this.grid;
    for (let ty = 0; ty < lh; ty++) {
      const rowOff = ty * lw;
      const gRow = grid[ty];
      for (let tx = 0; tx < lw; tx++) {
        const idx = rowOff + tx;
        if (!rev[idx]) continue;
        const ch = gRow[tx];
        if (this.secretMask[idx] !== 0) continue;
        if (ch === '#' || ch === 'w' || ch === 'h') u32[idx] = MM_STONE;
        else if (ch === 'D' || ch === 'W' || ch === 'H') u32[idx] = MM_BRICK;
        else if (ch === '=') u32[idx] = MM_PLANK;
        else if (ch === 'E') u32[idx] = MM_EXIT;
        else if (ch === 'U' || ch === 'L') u32[idx] = MM_LIFT;
        else if (ch === 'R') u32[idx] = MM_CHEST_DUNG;
        else u32[idx] = MM_ORE_COLOR[ch] ?? MM_AIR;
      }
    }

    const plotRect = (x0: number, y0: number, w: number, h: number, col: number) => {
      const xa = x0 < 0 ? 0 : x0;
      const xb = x0 + w > lw ? lw : x0 + w;
      const ya = y0 < 0 ? 0 : y0;
      const yb = y0 + h > lh ? lh : y0 + h;
      for (let y = ya; y < yb; y++) {
        const ro = y * lw;
        for (let x = xa; x < xb; x++) u32[ro + x] = col;
      }
    };

    // Subtle border highlight around the player's current room on procedural depths
    if (this.activeRoomId >= 0) {
      const rm = this.floor.rooms[this.activeRoomId];
      if (rm) {
        const x0 = rm.tx;
        const y0 = rm.ty;
        const x1 = rm.tx + rm.tw - 1;
        const y1 = rm.ty + rm.th - 1;
        for (let x = x0; x <= x1; x += 2) {
          u32[y0 * lw + x] = MM_ROOM_FRAME;
          u32[y1 * lw + x] = MM_ROOM_FRAME;
        }
        for (let y = y0; y <= y1; y += 2) {
          u32[y * lw + x0] = MM_ROOM_FRAME;
          u32[y * lw + x1] = MM_ROOM_FRAME;
        }
      }
    }

    // Unopened chests (never leak chests inside undiscovered secret rooms!)
    for (let i = 0; i < this.chests.length; i++) {
      const c = this.chests[i];
      if (c.opened) continue;
      const cIdx = c.ty * lw + c.tx;
      if (this.secretMask[cIdx] !== 0) continue;
      const cRid = this.roomIdAtTile(c.tx, c.ty);
      const roomAllowed = cRid < 0 || this.roomVisited[cRid] !== 0;
      const seen =
        rev[cIdx] !== 0 ||
        (roomAllowed && this.stats.beaconReveal && this.nearTorch(c.tx * TILE + 4, c.ty * TILE + 4, 96));
      if (!seen) continue;
      plotRect(c.tx, c.ty, 2, 2, c.tier === 'boss' ? MM_CHEST_BOSS : c.tier === 'dungeon' ? MM_CHEST_DUNG : MM_CHEST_WOOD);
    }

    // Placed torches
    for (let i = 0; i < this.torches.length; i++) {
      const t = this.torches[i];
      const tx = t.x >> 3;
      const ty = t.y >> 3;
      if (tx >= 0 && tx < lw && ty >= 0 && ty < lh) u32[ty * lw + tx] = MM_TORCH;
    }

    // Monsters in explored areas (strictly inside visited rooms so unentered bosses never leak!)
    for (let i = 0; i < this.enemies.length; i++) {
      const e = this.enemies[i];
      if (e.dead) continue;
      const etx = (e.x + e.w * 0.5) >> 3;
      const ety = (e.y + e.h * 0.5) >> 3;
      if (etx < 0 || etx >= lw || ety < 0 || ety >= lh || !rev[ety * lw + etx]) continue;
      if (e.isBoss) {
        plotRect(etx - 1, ety - 1, 3, 3, MM_BOSS);
      } else {
        u32[ety * lw + etx] = e.elite ? MM_ELITE : MM_ENEMY;
      }
    }

    // Exit stairs: always shown once the floor is cleared
    const blink = ((this.frame >> 3) & 1) !== 0;
    for (let i = 0; i < this.exits.length; i++) {
      const ex = this.exits[i];
      if (!this.floorCleared && !rev[ex.ty * lw + ex.tx]) continue;
      plotRect(ex.tx - 1, ex.ty - 1, 3, 3, blink ? MM_WHITE : MM_EXIT);
    }

    // Player blinking marker
    const ptx = (this.p.x + 3) >> 3;
    const pty = (this.p.y + 5) >> 3;
    plotRect(ptx - 1, pty - 1, 2, 2, blink ? MM_WHITE : MM_PLAYER);

    g.putImageData(this.mmImg, 0, 0);
  }

  // ----- Room Isolation & Line-of-Sight Helpers ----------------------------

  private roomIdAtTile(tx: number, ty: number): number {
    const cols = this.floor.roomCols;
    if (cols <= 0) return -1;
    const pad = this.floor.roomPad;
    const rx = clamp(Math.floor((tx - pad) / this.floor.roomW), 0, cols - 1);
    const ry = clamp(Math.floor((ty - pad) / this.floor.roomH), 0, this.floor.roomRows - 1);
    return ry * cols + rx;
  }

  private roomIdAtWorld(wx: number, wy: number): number {
    return this.roomIdAtTile(wx >> 3, wy >> 3);
  }

  private roomAlphaAt(wx: number, wy: number): number {
    if (this.roomAlpha.length === 0) return 1;
    const rid = this.roomIdAtWorld(wx, wy);
    return rid >= 0 ? this.roomAlpha[rid] : 1;
  }

  /** Fast grid line-of-sight walk against the flat opaqueGrid. */
  private hasLineOfSight(x0: number, y0: number, x1: number, y1: number): boolean {
    const dx = x1 - x0;
    const dy = y1 - y0;
    const steps = Math.max(Math.abs(dx), Math.abs(dy)) / 4;
    if (steps <= 1) return true;
    const sx = dx / steps;
    const sy = dy / steps;
    const lw = this.lw;
    const lh = this.lh;
    const op = this.opaqueGrid;
    let x = x0 + sx;
    let y = y0 + sy;
    for (let i = 1; i < steps; i++) {
      const tx = (x | 0) >> 3;
      const ty = (y | 0) >> 3;
      if (tx < 0 || tx >= lw || ty < 0 || ty >= lh || op[ty * lw + tx] !== 0) return false;
      x += sx;
      y += sy;
    }
    return true;
  }

  private updateRoomVisibility() {
    const n = this.roomAlpha.length;
    if (n === 0) return;

    if (this.roomEntryGrace > 0) this.roomEntryGrace--;

    const pcx = this.p.x + this.p.w * 0.5;
    const pcy = this.p.y + this.p.h * 0.5;
    let nextId = this.activeRoomId;

    if (nextId < 0 || nextId >= n) {
      nextId = this.roomIdAtWorld(pcx, pcy);
    } else {
      const cur = this.floor.rooms[nextId];
      const x0 = cur.tx * TILE;
      const x1 = (cur.tx + cur.tw) * TILE;
      const y0 = cur.ty * TILE;
      const y1 = (cur.ty + cur.th) * TILE;
      // Small doorway hysteresis prevents rapid flickering when standing right on a room seam
      const hx = 4;
      const hy = 6;
      if (pcx < x0 - hx || pcx > x1 + hx || pcy < y0 - hy || pcy > y1 + hy) {
        nextId = this.roomIdAtWorld(pcx, pcy);
      }
    }

    if (nextId !== this.activeRoomId && nextId >= 0) {
      this.activeRoomId = nextId;
      this.camTransition = true;
      if (this.roomVisObj) this.roomVisObj.activeId = nextId;
      this.prepareRoomEntry(nextId);

      if (this.roomVisited[nextId] === 0) {
        this.roomVisited[nextId] = 1;
        const rm = this.floor.rooms[nextId];
        if (rm.role === 'boss') {
          const boss = this.enemies.find(
            (e) => !e.dead && e.isBoss && this.roomIdAtWorld(e.x + e.w * 0.5, e.y + e.h * 0.5) === nextId
          );
          if (boss) {
            this.pushEvent(`${boss.name.toUpperCase()} AWAKENS`, '#ff5277', 'crown');
          }
        } else if (rm.role === 'dungeon') {
          this.pushEvent('ANCIENT VAULT DISCOVERED', '#cf6eff', 'star');
        } else if (rm.role === 'mine') {
          this.pushEvent('MOTHERLODE SEAM', '#5ceeff', 'pickaxe');
        } else if (rm.role === 'exit') {
          this.pushEvent('ABYSSAL DESCENT FOUND', '#5ceeff', 'stairs');
        }
      }
    }

    for (let i = 0; i < n; i++) {
      const a = this.roomAlpha[i];
      if (i === this.activeRoomId) {
        this.roomAlpha[i] = a < 1 ? Math.min(1, a + 0.12) : 1;
      } else if (a > 0) {
        this.roomAlpha[i] = a > 0.09 ? a - 0.09 : 0;
      }
    }
  }

  private prepareRoomEntry(roomId: number) {
    this.roomEntryGrace = Math.max(this.roomEntryGrace, 54);
    const room = this.floor.rooms[roomId];
    if (!room) return;
    const pcx = this.p.x + this.p.w * 0.5;
    const pcy = this.p.y + this.p.h * 0.5;

    for (const enemy of this.enemies) {
      if (enemy.dead || this.roomIdAtWorld(enemy.x + enemy.w * 0.5, enemy.y + enemy.h * 0.5) !== roomId) continue;
      enemy.alerted = false;
      enemy.alertT = 0;
      enemy.windup = 0;
      enemy.cool = Math.max(enemy.cool, 42);
      if (overlaps(this.p, enemy) || Math.hypot(enemy.x + enemy.w * 0.5 - pcx, enemy.y + enemy.h * 0.5 - pcy) < 28) {
        this.moveEnemyAwayFromEntry(enemy, roomId, pcx, pcy);
      }
    }

    // Enemy shots cannot follow the player through a doorway into a fresh room.
    this.projectiles = this.projectiles.filter((projectile) => projectile.friendly);
  }

  private moveEnemyAwayFromEntry(enemy: Enemy, roomId: number, pcx: number, pcy: number) {
    const room = this.floor.rooms[roomId];
    if (!room) return;
    const flying = enemy.bossKind === 'prism-seer' || enemy.bossKind === 'rift-wing' || (enemy.kind === 'bat' && !enemy.isBoss);
    const y = flying ? (room.ty + 6) * TILE : (room.ty + room.th - 6) * TILE - enemy.h;
    const minX = (room.tx + 5) * TILE;
    const maxX = (room.tx + room.tw - 5) * TILE - enemy.w;
    let best: { x: number; distance: number } | null = null;

    for (let x = minX; x <= maxX; x += TILE * 2) {
      if (this.solidAt(x, y, enemy.w, enemy.h)) continue;
      if (!flying && !this.solidAt(x, y + enemy.h, enemy.w, 1, true, y + enemy.h)) continue;
      const candidate = { x, y, w: enemy.w, h: enemy.h };
      if (this.enemies.some((other) => other !== enemy && !other.dead && overlaps(candidate, other))) continue;
      const distance = Math.hypot(x + enemy.w * 0.5 - pcx, y + enemy.h * 0.5 - pcy);
      if (distance > 48 && (!best || distance > best.distance)) best = { x, distance };
    }

    if (best) {
      enemy.x = best.x;
      enemy.y = y;
      enemy.vx = 0;
      enemy.vy = 0;
      enemy.bossLandingAttack = false;
    }
  }

  // ----- Secret Rooms, Cracked Walls, Illusory Walls & Shrines -------------

  private secretVisAtTile(tx: number, ty: number): number {
    if (tx < 0 || tx >= this.lw || ty < 0 || ty >= this.lh) return 1;
    const sid = this.secretTileOwner[ty * this.lw + tx];
    return sid >= 0 ? this.secretAlpha[sid] : 1;
  }

  private secretVisAtWorld(wx: number, wy: number): number {
    return this.secretVisAtTile(wx >> 3, wy >> 3);
  }

  private secretVisById(secretId?: number): number {
    if (secretId === undefined || secretId < 0) return 1;
    return this.secretAlpha[secretId] ?? 1;
  }

  private discoverSecret(id: number) {
    const sr = this.secretRooms[id];
    if (!sr || sr.discovered) return;
    sr.discovered = true;
    const cells = this.secretCells[id] ?? [];
    for (const cell of cells) {
      const idx = cell.ty * this.lw + cell.tx;
      this.grid[cell.ty][cell.tx] = cell.ch;
      this.secretMask[idx] = 0;
      this.revealed[idx] = 1;
      this.registerSecretTile(cell.tx, cell.ty, cell.ch);
    }
    this.opaqueVersion++;
    this.redrawTileRegion(sr.tx - 1, sr.ty - 1, sr.tw + 2, sr.th + 2);
    this.rpg.secretsFound = (this.rpg.secretsFound ?? 0) + 1;
    saveRpgState(this.rpg);

    const cx = (sr.tx + sr.tw * 0.5) * TILE;
    const cy = (sr.ty + sr.th * 0.5) * TILE;
    this.sfx.play('secret');
    this.rings.push({ x: cx, y: cy, r: 4, maxR: 28, color: '#ffe066', life: 22, maxLife: 22 });
    this.burst(cx, cy, 18, '#ffe066', 1.4, -0.015, 1, true);
    const rewardMultiplier = this.floor.depth > 0 ? getMineDifficulty(this.mineDifficulty).rewardMultiplier : 1;
    const bonusXp = Math.round((14 + Math.max(1, this.floor.depth) * 10) * rewardMultiplier);
    this.gainXp(bonusXp);
    this.pushEvent(`SECRET: ${sr.name}`, '#ffe066', 'star');
  }

  private registerSecretTile(tx: number, ty: number, ch: string) {
    const key = ty * this.lw + tx;
    const wx = tx * TILE;
    const wy = ty * TILE;
    const rid = this.roomIdAtTile(tx, ty);

    if (ch === 't') {
      this.staticTorches.push({ x: wx + 4, y: wy + 3, seed: hash(tx, ty) * 100, roomId: rid, cacheKey: key + 1 });
      this.animTiles.push({ tx, ty, ch, key, roomId: rid });
    } else if (ch === 'm') {
      this.shrooms.push({ x: wx + 4, y: wy + 5, seed: hash(tx, ty) * 100, roomId: rid });
    } else if (ch === 'E') {
      this.exits.push({ tx, ty });
      this.animTiles.push({ tx, ty, ch, key, roomId: rid });
      this.markerTiles.push({ tx, ty, ch, icon: 'stairs', roomId: rid });
      this.specialLights.push({ tx, ty, wx: wx + 4, wy: wy + 4, ch, roomId: rid, cacheKey: 50000 + key });
    } else if (ch === 'F' || ch === 'K' || ch === 'U' || ch === 'L' || ch === 'R') {
      this.animTiles.push({ tx, ty, ch, key, roomId: rid });
      if (MARKER_ICONS[ch]) this.markerTiles.push({ tx, ty, ch, icon: MARKER_ICONS[ch], roomId: rid });
      this.specialLights.push({ tx, ty, wx: wx + 4, wy: wy + 4, ch, roomId: rid, cacheKey: 50000 + key });
    } else if (ch === 'A' || ch === 'C' || ch === 'B' || ch === 'P' || ch === 'b' || ch === 'c') {
      this.animTiles.push({ tx, ty, ch, key, roomId: rid });
      if (MARKER_ICONS[ch]) this.markerTiles.push({ tx, ty, ch, icon: MARKER_ICONS[ch], roomId: rid });
    } else if (ORE_MAP[ch]) {
      this.oreTiles.push({ tx, ty, key, roomId: rid });
      if (ch === '4' || ch === '5' || ch === '6') {
        this.specialLights.push({ tx, ty, wx: wx + 4, wy: wy + 4, ch, roomId: rid, cacheKey: 50000 + key });
      }
    }

    const isFakeWall = ch === 'h' || ch === 'H';
    const isCrackedWall = ch === 'w' || ch === 'W';
    this.opaqueGrid[key] = ch === '#' || ch === 'D' || ch === 'c' || isCrackedWall || isFakeWall || Boolean(ORE_MAP[ch]) ? 1 : 0;
    this.solidGrid[key] = ch === '#' || ch === 'D' || ch === 'c' || isCrackedWall || ch === 'B' || ch === 'b' || Boolean(ORE_MAP[ch]) ? 1 : 0;
  }

  private checkSecretAdjacent(tx: number, ty: number) {
    for (let dy = -1; dy <= 1; dy++) {
      for (let dx = -1; dx <= 1; dx++) {
        const nx = tx + dx;
        const ny = ty + dy;
        if (nx < 0 || nx >= this.lw || ny < 0 || ny >= this.lh) continue;
        const sid = this.secretTileOwner[ny * this.lw + nx];
        if (sid >= 0 && !this.secretRooms[sid].discovered) {
          this.discoverSecret(sid);
        }
      }
    }
  }

  private breakSecretWallCluster(startTx: number, startTy: number) {
    const startCh = this.tileAt(startTx, startTy);
    if (startCh !== 'w' && startCh !== 'W') return;
    const isBrick = startCh === 'W';
    const th = this.floor.theme;
    const q: [number, number][] = [[startTx, startTy]];
    const seen = new Set<number>([startTy * this.lw + startTx]);
    const broken: [number, number][] = [];

    while (q.length > 0 && broken.length < 18) {
      const [tx, ty] = q.shift()!;
      const ch = this.tileAt(tx, ty);
      if (ch !== 'w' && ch !== 'W') continue;
      const key = ty * this.lw + tx;
      this.grid[ty][tx] = '.';
      this.opaqueGrid[key] = 0;
      this.solidGrid[key] = 0;
      this.secretWallDamage.delete(key);
      broken.push([tx, ty]);
      const wx = tx * TILE + 4;
      const wy = ty * TILE + 4;
      this.burst(wx, wy, 10, isBrick ? th.brickLight : th.stoneLight, 1.8, 0.09, 2);
      this.burst(wx, wy, 6, isBrick ? th.brick : th.stone, 1.4, 0.08, 1);

      for (const [dx, dy] of [
        [1, 0],
        [-1, 0],
        [0, 1],
        [0, -1],
      ]) {
        const nx = tx + dx;
        const ny = ty + dy;
        const nk = ny * this.lw + nx;
        if (!seen.has(nk) && (this.tileAt(nx, ny) === 'w' || this.tileAt(nx, ny) === 'W')) {
          seen.add(nk);
          q.push([nx, ny]);
        }
      }
    }

    if (broken.length > 0) {
      this.opaqueVersion++;
      for (const [tx, ty] of broken) this.redrawTilePatch(tx, ty);
      for (const [tx, ty] of broken) this.checkSecretAdjacent(tx, ty);
      this.sfx.play('wallBreak');
      this.shake = 7;
      this.shakeMag = 1.6;
      this.hitstop = 2;
    }
  }

  private dissolveIllusoryCluster(startTx: number, startTy: number) {
    const startCh = this.tileAt(startTx, startTy);
    if (startCh !== 'h' && startCh !== 'H') return;
    const isBrick = startCh === 'H';
    const q: [number, number][] = [[startTx, startTy]];
    const seen = new Set<number>([startTy * this.lw + startTx]);
    const cleared: [number, number][] = [];

    while (q.length > 0 && cleared.length < 18) {
      const [tx, ty] = q.shift()!;
      const ch = this.tileAt(tx, ty);
      if (ch !== 'h' && ch !== 'H') continue;
      const key = ty * this.lw + tx;
      this.grid[ty][tx] = '.';
      this.opaqueGrid[key] = 0;
      this.solidGrid[key] = 0;
      cleared.push([tx, ty]);
      this.dissolveTiles.push({ tx, ty, brick: isBrick, life: 20, maxLife: 20 });
      this.burst(tx * TILE + 4, ty * TILE + 4, 7, '#ffe9a8', 0.9, -0.015, 1, true);

      for (const [dx, dy] of [
        [1, 0],
        [-1, 0],
        [0, 1],
        [0, -1],
      ]) {
        const nx = tx + dx;
        const ny = ty + dy;
        const nk = ny * this.lw + nx;
        if (!seen.has(nk) && (this.tileAt(nx, ny) === 'h' || this.tileAt(nx, ny) === 'H')) {
          seen.add(nk);
          q.push([nx, ny]);
        }
      }
    }

    if (cleared.length > 0) {
      this.opaqueVersion++;
      for (const [tx, ty] of cleared) this.redrawTilePatch(tx, ty);
      for (const [tx, ty] of cleared) this.checkSecretAdjacent(tx, ty);
      this.sfx.play('loot');
    }
  }

  private checkPlayerSecrets() {
    const p = this.p;
    const x0 = Math.floor((p.x - 1) / TILE);
    const x1 = Math.floor((p.x + p.w + 1) / TILE);
    const y0 = Math.floor(p.y / TILE);
    const y1 = Math.floor((p.y + p.h - 1) / TILE);
    for (let ty = y0; ty <= y1; ty++) {
      for (let tx = x0; tx <= x1; tx++) {
        const ch = this.tileAt(tx, ty);
        if (ch === 'h' || ch === 'H') {
          this.dissolveIllusoryCluster(tx, ty);
        }
        if (tx >= 0 && tx < this.lw && ty >= 0 && ty < this.lh) {
          const sid = this.secretTileOwner[ty * this.lw + tx];
          if (sid >= 0 && !this.secretRooms[sid].discovered) {
            this.discoverSecret(sid);
          }
        }
      }
    }
  }

  private activateShrine(tx: number, ty: number) {
    const key = ty * this.lw + tx;
    if (this.usedShrines.has(key)) return;
    this.usedShrines.add(key);
    const wx = tx * TILE + 4;
    const wy = ty * TILE + 2;
    this.sfx.play('shrine');
    this.rings.push({ x: wx, y: wy, r: 3, maxR: 34, color: '#ffe066', life: 26, maxLife: 26 });
    this.burst(wx, wy, 24, '#ffe9a8', 1.8, -0.02, 1, true);

    const effDepth = Math.max(1, this.floor.depth);
    const roll = Math.random();
    if (this.p.hp < this.stats.maxHp * 0.85 || roll < 0.34) {
      this.p.hp = this.stats.maxHp;
      this.rpg.flasks = Math.min(this.stats.maxFlasks + 1, this.rpg.flasks + 1);
      this.rpg.torches = Math.min(this.stats.maxTorches + 4, this.rpg.torches + 4);
      this.spawnText(wx, wy - 8, 'SHRINE: RESTORED!', '#63e683', true);
    } else if (roll < 0.68) {
      const item = generateItem(effDepth, this.stats.luckPct + 35, 0.85, undefined, 'uncommon');
      this.spawnDrop(wx, wy, 'item', 1, undefined, item);
      this.spawnDrop(wx, wy, 'torch', 2);
      this.spawnText(wx, wy - 8, 'SHRINE: RELIC GIFT!', '#cf6eff', true);
    } else {
      for (let i = 0; i < 6; i++) {
        this.spawnDrop(wx, wy, 'coin', Math.round((5 + effDepth * 4) * this.stats.goldMult));
      }
      this.p.midasHasteTimer = Math.max(this.p.midasHasteTimer, 60 * 14);
      this.spawnText(wx, wy - 8, 'SHRINE: GILDED FAVOR!', '#ffd23f', true);
    }
    this.gainXp(Math.round(18 * effDepth));
  }

  private tearCobwebsInBox(box: Box) {
    for (let i = 0; i < this.decor.length; i++) {
      const d = this.decor[i];
      if (d.kind !== 'cobweb' || d.torn) continue;
      if (d.x + 8 > box.x && d.x < box.x + box.w && d.y + 8 > box.y && d.y < box.y + box.h) {
        d.torn = true;
        this.burst(d.x + 4, d.y + 4, 5, '#d8d4e8', 0.65, 0.015, 1);
      }
    }
  }

  // ----- Tile & Collision Helpers ------------------------------------------

  private tileAt(tx: number, ty: number): string {
    if (tx < 0 || tx >= this.lw || ty < 0 || ty >= this.lh) return '#';
    return this.grid[ty][tx];
  }

  private isOpaqueTile(tx: number, ty: number): boolean {
    if (tx < 0 || tx >= this.lw || ty < 0 || ty >= this.lh) return true;
    return this.opaqueGrid[ty * this.lw + tx] !== 0;
  }

  private tileSolidFull(tx: number, ty: number): boolean {
    if (tx < 0 || tx >= this.lw || ty < 0 || ty >= this.lh) return true;
    return this.solidGrid[ty * this.lw + tx] !== 0;
  }

  private solidAt(x: number, y: number, w: number, h: number, includeOneWay = false, prevBottom?: number): boolean {
    const x0 = Math.floor(x / TILE);
    const x1 = Math.floor((x + w - 0.001) / TILE);
    const y0 = Math.floor(y / TILE);
    const y1 = Math.floor((y + h - 0.001) / TILE);
    for (let ty = y0; ty <= y1; ty++) {
      for (let tx = x0; tx <= x1; tx++) {
        if (this.tileSolidFull(tx, ty)) return true;
        if (includeOneWay && this.tileAt(tx, ty) === '=') {
          const topY = ty * TILE;
          if ((prevBottom ?? y + h) <= topY + 1.1 && y + h > topY) {
            return true;
          }
        }
      }
    }
    return false;
  }

  private moveX(b: Body, amount: number): boolean {
    b.rx += amount;
    const step = Math.round(b.rx);
    if (step === 0) return false;
    b.rx -= step;
    const s = step > 0 ? 1 : -1;
    for (let i = 0; i < Math.abs(step); i++) {
      if (this.solidAt(b.x + s, b.y, b.w, b.h, false)) {
        b.rx = 0;
        return true;
      }
      b.x += s;
    }
    return false;
  }

  private moveY(b: Body, amount: number, allowOneWay = true): boolean {
    b.ry += amount;
    const step = Math.round(b.ry);
    if (step === 0) return false;
    b.ry -= step;
    const s = step > 0 ? 1 : -1;
    for (let i = 0; i < Math.abs(step); i++) {
      const prevBot = b.y + b.h;
      if (this.solidAt(b.x, b.y + s, b.w, b.h, s > 0 && allowOneWay, prevBot)) {
        b.ry = 0;
        return true;
      }
      b.y += s;
    }
    return false;
  }

  // ----- Main Fixed-Step Loop ----------------------------------------------

  private loop = (now: number) => {
    if (!this.running) return;
    const workStart = performance.now();
    let dt = Math.min(0.1, Math.max(0, (now - this.lastTime) / 1000));
    this.lastTime = now;
    if (dt > 0) this.fpsEma += (Math.min(240, 1 / dt) - this.fpsEma) * 0.08;
    // Frame times on a 60 / 120 / 144 Hz display wobble around the fixed step. Snapping them stops
    // the accumulator from occasionally running 0 or 2 simulation steps in a frame, which
    // shows up as a tiny hitch in otherwise smooth movement.
    if (Math.abs(dt - STEP) < 0.0025) dt = STEP;
    else if (Math.abs(dt - STEP / 2) < 0.0012) dt = STEP / 2;
    if (!this.paused && this.debug.freeze) {
      this.acc = 0;
      while (this.debugStepReq > 0) {
        this.debugStepReq--;
        this.update();
      }
    } else if (!this.paused) {
      this.acc += dt * this.debug.timeScale;
      let guard = 0;
      while (this.acc >= STEP && guard++ < 4) {
        this.update();
        this.acc -= STEP;
      }
      if (guard >= 4) this.acc = 0;
    } else {
      this.frame++;
    }
    this.render();
    const workMs = performance.now() - workStart;
    this.frameMsEma += (workMs - this.frameMsEma) * 0.08;
    this.raf = requestAnimationFrame(this.loop);
  };

  private update() {
    this.frame++;
    if (this.shake > 0) {
      this.shake--;
      // decay magnitude so screen shake tapers off smoothly instead of cutting out
      this.shakeMag *= 0.84;
      if (this.shakeMag < 0.05) this.shakeMag = 0;
    }
    if (this.fadeIn > 0) this.fadeIn--;
    if (this.hurtFlash > 0) this.hurtFlash--;
    this.pollGamepad();
    this.rpg.playSeconds += STEP;

    this.saveTick++;
    if (this.saveTick >= 300) {
      this.saveTick = 0;
      saveRpgState(this.rpg);
    }

    if (this.hitstop > 0) {
      this.hitstop--;
      this.updateParticles();
      this.updateTexts();
      return;
    }

    if (this.debug.infinite) this.applyInfiniteResources();

    this.tickWorldTimers();
    this.updateTorches();
    this.updateProjectiles();
    this.updateEnemies();
    this.updateDrops();

    if (this.p.state === 'dead') {
      this.pressed.clear();
      this.deadTimer--;
      if (this.deadTimer <= 0) {
        // Respawn back at Surface Camp keeping all XP, Skills, Gear & Ores!
        this.enterDepth(0);
        this.pushEvent('RETURNED TO CAMP', '#ffb85c', 'flame');
      }
    } else {
      this.updatePlayer();
      this.checkFloorCleared();
    }

    this.updateRoomVisibility();
    this.updateScarf();
    this.mouseWorldX = this.camX + this.mouseScreenX;
    this.mouseWorldY = this.camY + this.mouseScreenY;
    this.updateCamera();
    this.updateSecretsAndAtmosphere();
    this.updateParticles();
    this.updateTexts();
    this.updateRings();
    this.updateMotes();
  }

  private updateSecretsAndAtmosphere() {
    // Smooth reveal glow inside discovered secret rooms
    for (let i = 0; i < this.secretRooms.length; i++) {
      if (this.secretRooms[i].discovered && this.secretAlpha[i] < 1) {
        this.secretAlpha[i] = Math.min(1, this.secretAlpha[i] + 0.07);
      } else if (!this.secretRooms[i].discovered && this.frame % 48 === (i * 11) % 48) {
        // Ultra-subtle dust/shimmer tell drifting off undiscovered secret seams when nearby!
        const sr = this.secretRooms[i];
        if (this.activeRoomId >= 0 && sr.roomId >= 0 && sr.roomId !== this.activeRoomId) continue;
        const cx = sr.clueTx * TILE + 4;
        const cy = sr.clueTy * TILE + 4;
        if (Math.hypot(cx - this.p.x, cy - this.p.y) < 110) {
          const ch = this.tileAt(sr.clueTx, sr.clueTy);
          const isFake = ch === 'h' || ch === 'H';
          this.particles.push({
            x: cx + (Math.random() - 0.5) * 5,
            y: cy + (Math.random() - 0.5) * 4,
            vx: (Math.random() - 0.5) * 0.14,
            vy: isFake ? -0.14 - Math.random() * 0.08 : 0.12 + Math.random() * 0.1,
            life: 28,
            max: 28,
            color: isFake ? '#ffe9a8' : this.floor.theme.stoneLight,
            size: 1,
            grav: isFake ? -0.002 : 0.012,
            emissive: isFake,
          });
        }
      }
    }

    // Fading dissolved illusory wall tiles
    for (let i = this.dissolveTiles.length - 1; i >= 0; i--) {
      const dt = this.dissolveTiles[i];
      dt.life--;
      if (dt.life <= 0) this.dissolveTiles.splice(i, 1);
    }

    this.updateCritters();
    this.updateDrips();
  }

  private checkFloorCleared() {
    if (this.floorCleared || this.floor.depth <= 0 || this.totalFloorEnemies === 0) return;
    for (const e of this.enemies) if (!e.dead) return;
    this.floorCleared = true;
    this.rpg.floorsCleared++;
    const d = this.floor.depth;
    const rewardMultiplier = getMineDifficulty(this.mineDifficulty).rewardMultiplier;
    const bonus = Math.round((20 + d * 14) * this.stats.goldMult * rewardMultiplier);
    this.rpg.gold += bonus;
    this.pushEvent(`DEPTH ${d} CLEARED! +${bonus}G`, '#63e683', 'check');
    this.sfx.play('levelUp');
    this.contractEvent({ type: 'clear' });
    this.gainXp(Math.round((12 + d * 8) * rewardMultiplier));
  }

  private tickWorldTimers() {
    if (this.springSquash.size > 0) {
      for (const [k, t] of this.springSquash) {
        if (t <= 1) this.springSquash.delete(k);
        else this.springSquash.set(k, t - 1);
      }
    }
    if (this.crumbleShake.size > 0) {
      for (const [k, t] of this.crumbleShake) {
        if (t <= 1) {
          this.crumbleShake.delete(k);
          this.crumbleGone.set(k, CRUMBLE_RESPAWN);
          this.opaqueGrid[k] = 0;
          this.solidGrid[k] = 0;
          this.opaqueVersion++;
          const ty = Math.floor(k / this.lw);
          const tx = k - ty * this.lw;
          this.burst(tx * TILE + 4, ty * TILE + 4, 10, this.floor.theme.stoneLight, 1.3, 0.08, 1);
        } else {
          this.crumbleShake.set(k, t - 1);
        }
      }
    }
    if (this.crumbleGone.size > 0) {
      for (const [k, t] of this.crumbleGone) {
        if (t <= 1) {
          this.crumbleGone.delete(k);
          this.opaqueGrid[k] = 1;
          this.solidGrid[k] = 1;
          this.opaqueVersion++;
        } else {
          this.crumbleGone.set(k, t - 1);
        }
      }
    }

    // Auto-craft torches via Torch Bandolier skill
    if (this.stats.torchRegenFrames > 0 && this.rpg.torches < this.stats.maxTorches) {
      this.torchCraftTimer++;
      if (this.torchCraftTimer >= this.stats.torchRegenFrames) {
        this.torchCraftTimer = 0;
        this.rpg.torches++;
        this.spawnText(this.p.x + 3, this.p.y - 6, '+1 TORCH', '#ffb84d');
      }
    }
  }

  // ----- Player Movement, Combat, Torches & Interactions -------------------

  private updatePlayer() {
    const p = this.p;
    const held = this.held;
    const jumpPress = this.pressed.has('jump');
    const dashPress = this.pressed.has('dash');
    const atkPress = this.pressed.has('attack') || held.has('attack') || this.mouseDownLeft;
    const torchPress = this.pressed.has('torch');
    const healPress = this.pressed.has('heal');
    const interactPress = this.pressed.has('interact');
    this.pressed.clear();

    if (p.invuln > 0) p.invuln--;
    if (p.atkCd > 0) p.atkCd--;
    if (p.atkAnim > 0) p.atkAnim--;
    if (p.dropThru > 0) p.dropThru--;
    if (p.comboReset > 0) p.comboReset--;
    else p.combo = 0;
    if (p.midasHasteTimer > 0) p.midasHasteTimer--;
    if (p.rushTimer > 0) p.rushTimer--;

    // Hearth Sanctuary & Campfire healing check
    this.nearHearth = false;
    const pcx = p.x + p.w / 2;
    const pcy = p.y + p.h / 2;
    if (this.stats.hearthRegenPerSec > 0) {
      const hr2 = 56 * 56;
      for (let i = 0; i < this.torches.length; i++) {
        const t = this.torches[i];
        const dx = t.x - pcx;
        const dy = t.y - pcy;
        if (dx * dx + dy * dy <= hr2) {
          this.nearHearth = true;
          break;
        }
      }
    }
    if (this.nearHearth && p.hp < this.stats.maxHp) {
      this.regenAcc += this.stats.hearthRegenPerSec * STEP;
      if (this.regenAcc >= 1) {
        const gain = Math.floor(this.regenAcc);
        this.regenAcc -= gain;
        p.hp = Math.min(this.stats.maxHp, p.hp + gain);
      }
    }

    // Drink Healing Flask [Q / 1]
    if (healPress && this.rpg.flasks > 0 && p.hp < this.stats.maxHp) {
      this.rpg.flasks--;
      const healAmt = Math.round(this.stats.maxHp * 0.48 + 18);
      p.hp = Math.min(this.stats.maxHp, p.hp + healAmt);
      this.sfx.play('heal');
      this.burst(pcx, pcy, 16, '#ff5978', 1.7, -0.02, 1, true);
      this.spawnText(pcx, p.y - 6, `+${healAmt} HP`, '#63e683', true);
    }

    // Throw Torch [F / Right-Click]
    if (torchPress) {
      this.tryThrowTorch();
    }

    // Attack / Mine [J / Left-Click]
    if (atkPress && p.atkCd <= 0 && p.state !== 'dash') {
      this.performSlash();
    }

    // Interact [E]
    this.updateInteractions(interactPress);

    if (jumpPress) p.jumpBuf = PHYS.jumpBuffer;
    else if (p.jumpBuf > 0) p.jumpBuf--;
    if (dashPress) p.dashBuf = PHYS.dashBuffer;
    else if (p.dashBuf > 0) p.dashBuf--;

    // Digital keys by default; an analog stick / touch stick (virtualAxis) overrides
    // with a deadzone-remapped fractional axis so gamepad movement is smooth.
    let ax = (held.has('right') ? 1 : 0) - (held.has('left') ? 1 : 0);
    let ay = (held.has('down') ? 1 : 0) - (held.has('up') ? 1 : 0);
    const axisLen = Math.hypot(this.virtualAxis.x, this.virtualAxis.y);
    if (axisLen > 0.3) {
      const dz = 0.3;
      const remap = (v: number) => {
        const a = Math.abs(v);
        if (a <= dz) return 0;
        return (Math.sign(v) * (a - dz)) / (1 - dz);
      };
      ax = clamp(remap(this.virtualAxis.x), -1, 1);
      ay = clamp(remap(this.virtualAxis.y), -1, 1);
    }
    // analog stick tilt also aims the slash up/down
    this.stickUp = ay < -0.45;
    this.stickDown = ay > 0.45;
    if (ax !== 0) p.facing = Math.sign(ax);

    // Debug fly / noclip: glide freely through the level.
    if (this.debug.fly) {
      const sp = held.has('dash') ? 5.2 : 2.6;
      p.vx = approach(p.vx, ax * sp, 0.9);
      p.vy = approach(p.vy, ay * sp, 0.9);
      p.rx += p.vx;
      p.ry += p.vy;
      const mx = Math.round(p.rx);
      const my = Math.round(p.ry);
      p.x += mx;
      p.y += my;
      p.rx -= mx;
      p.ry -= my;
      p.state = 'normal';
      p.onGround = false;
      p.onWall = false;
      p.coyote = 0;
      p.dashTime = 0;
      p.dashesLeft = this.stats.maxDashes;
      return;
    }

    if (p.state === 'dash') {
      this.updateDash();
      this.checkPlayerHazards();
      return;
    }

    // ---- Ground contact ---------------------------------------------------------
    // A rising body is never "grounded", so hopping up through a one-way platform can't
    // refill dashes / coyote time in mid-air.
    const wasGround = p.onGround;
    let onGround = p.vy >= 0 && this.solidAt(p.x, p.y + p.h, p.w, 1, p.dropThru === 0, p.y + p.h);
    if (onGround) {
      if (this.touchGroundTiles()) {
        onGround = false; // launched by a bounce shroom
      } else {
        // The forgiving one-way catch can leave the feet 1px inside a plank (e.g. when a jump
        // peaks right at its surface). Solid ground is always tile-aligned, so snap up onto it.
        if ((p.y + p.h) % TILE === 1 && !this.solidAt(p.x, p.y - 1, p.w, p.h, false)) p.y -= 1;
        // Touch-down feedback fires on the air -> ground transition only.
        if (!wasGround) this.onLand(p.vy);
        // Resting: gravity must not build up while standing. (It used to, which made the
        // floor "catch" the player every other frame and replay the landing dust + squash
        // for as long as they stood still.)
        p.vy = 0;
        p.ry = 0;
      }
    }
    p.onGround = onGround;
    if (onGround) {
      p.coyote = PHYS.coyote;
      p.dashesLeft = this.stats.maxDashes;
    } else if (p.coyote > 0) {
      p.coyote--;
    }

    const wallR = !onGround && this.solidAt(p.x + p.w, p.y + 2, 1, p.h - 4, false);
    const wallL = !onGround && this.solidAt(p.x - 1, p.y + 2, 1, p.h - 4, false);
    const touch = wallR ? 1 : wallL ? -1 : 0;
    p.onWall = touch !== 0;
    if (touch !== 0) {
      p.wallDir = touch;
      p.wallTimer = PHYS.wallGrace;
    } else if (p.wallTimer > 0) {
      p.wallTimer--;
    }
    const sliding = touch !== 0 && p.vy > 0 && ax * touch > 0.4;
    if (sliding && this.frame % 4 === 0) {
      // grit trickling down the wall while sliding
      const [dc] = this.dustColors();
      this.particles.push({
        x: p.x + (touch > 0 ? p.w : -1),
        y: p.y + 2 + Math.random() * 3,
        vx: -touch * (0.1 + Math.random() * 0.25),
        vy: -0.1 - Math.random() * 0.3,
        life: 16,
        max: 16,
        color: dc,
        size: 1,
        grav: 0.02,
      });
    }

    // Start 8-way Dash (analog direction aware)
    if (p.dashBuf > 0 && p.dashesLeft > 0) {
      let dx = ax;
      let dy = ay;
      if (dx === 0 && dy === 0) dx = p.facing;
      const len = Math.hypot(dx, dy) || 1;
      p.dirX = (dx / len) * PHYS.dashSpeed;
      p.dirY = (dy / len) * PHYS.dashSpeed;
      p.state = 'dash';
      p.dashTime = PHYS.dashTime;
      p.dashesLeft--;
      p.dashBuf = 0;
      p.jumpCut = false;
      p.skid = 0;
      p.squash = -2;
      p.invuln = Math.max(p.invuln, PHYS.dashTime + 4);
      p.trail = [];
      this.hitstop = 1;
      this.shake = 2;
      this.shakeMag = 0.8;
      this.camDip = clamp(p.dirY * 0.25, -1.2, 1.2);
      this.sfx.play('dash');
      this.burst(pcx, pcy, 7, '#ffdca8', 1.5, 0, 1, true);
      // kick up dust behind a grounded dash
      if (onGround && Math.abs(p.dirX) > 0.1) this.dust(pcx, p.y + p.h, 5, -Math.sign(p.dirX), 1.5);
      return;
    }

    // Horizontal run with Move Speed scaling
    const hasteBoost = (p.midasHasteTimer > 0 ? 1.18 : 1) * (p.rushTimer > 0 ? 1 + this.stats.rushSpeedPct : 1);
    const maxRun = PHYS.maxRun * this.stats.moveSpdMult * hasteBoost;
    const turning = ax !== 0 && p.vx !== 0 && Math.sign(ax) !== Math.sign(p.vx);
    // Turn-around "skid": one puff of braking dust + a little squash when flipping direction at speed
    if (onGround && turning && Math.abs(p.vx) > 0.95 && p.skid === 0) {
      p.skid = 7;
      if (p.squash < 2) p.squash = 2;
      this.dust(pcx + Math.sign(p.vx) * 2, p.y + p.h, 3, Math.sign(p.vx), 0.95);
    }
    if (p.skid > 0) p.skid--;
    if (p.lockTimer > 0) {
      p.lockTimer--;
    } else if (ax !== 0) {
      if (Math.abs(p.vx) > maxRun && Math.sign(p.vx) === Math.sign(ax)) {
        // Carrying extra speed (dash exit, dash-jump, haste running out): keep the momentum
        // and bleed it off gently instead of snapping straight back to run speed.
        p.vx = approach(p.vx, ax * maxRun, onGround ? PHYS.overSpeedDecelGround : PHYS.overSpeedDecelAir);
      } else {
        const accel = onGround ? PHYS.runAccel * (turning ? PHYS.turnBoost : 1) : PHYS.airAccel;
        p.vx = approach(p.vx, ax * maxRun, accel);
      }
    } else {
      p.vx = approach(p.vx, 0, onGround ? PHYS.groundFriction : PHYS.airFriction);
    }

    // Gravity & Wall slide — with a light "apex hang" while holding jump near the top
    const holdingJump = held.has('jump');
    if (!onGround) {
      let maxFall = ay > 0 ? PHYS.fastFall : PHYS.maxFall;
      if (sliding) maxFall = PHYS.wallSlide;
      // Heavier on the way down than on the way up, with only a brief hang at the apex.
      let g = PHYS.gravity * (p.vy > 0 ? PHYS.fallGravityMult : 1);
      if (p.vy > -1.3 && p.vy < 1.1 && holdingJump) g = PHYS.gravity * PHYS.apexHang;
      p.vy = approach(p.vy, maxFall, g);
    }

    // Drop through wooden platform '=' with S + Jump!
    if (p.jumpBuf > 0 && onGround && ay > 0) {
      const tyBelow = Math.floor((p.y + p.h + 1) / TILE);
      const standingOnBridge =
        !this.solidAt(p.x, p.y + p.h, p.w, 1, false) &&
        (this.tileAt(Math.floor(p.x / TILE), tyBelow) === '=' ||
          this.tileAt(Math.floor((p.x + p.w - 0.1) / TILE), tyBelow) === '=');
      if (standingOnBridge) {
        p.dropThru = 10;
        p.y += 1;
        p.vy = 1.2;
        p.jumpBuf = 0;
        p.coyote = 0;
        p.onGround = false;
      }
    }

    // Normal Jump & Wall Jump
    if (p.jumpBuf > 0) {
      if (onGround || p.coyote > 0) {
        p.vy = PHYS.jumpSpeed;
        p.coyote = 0;
        p.jumpBuf = 0;
        p.jumpCut = true;
        p.squash = -4; // crisp stretch on takeoff
        p.skid = 0;
        p.onGround = false;
        this.sfx.play('jump');
        this.dust(pcx, p.y + p.h, 4, 0, 0.75);
      } else if (touch !== 0 || p.wallTimer > 0) {
        const wd = touch !== 0 ? touch : p.wallDir;
        p.vx = -wd * PHYS.wallJumpX;
        p.vy = PHYS.wallJumpY;
        p.lockTimer = PHYS.wallJumpLock;
        p.facing = -wd;
        p.jumpBuf = 0;
        p.wallTimer = 0;
        p.jumpCut = true;
        p.squash = -5;
        this.sfx.play('wallJump');
        // dust kicked off the wall, sprayed away from it
        const [dc, dl] = this.dustColors();
        for (let i = 0; i < 6; i++) {
          const life = 14 + Math.random() * 10;
          this.particles.push({
            x: p.x + (wd > 0 ? p.w : -1),
            y: p.y + 2 + Math.random() * 6,
            vx: -wd * (0.2 + Math.random() * 0.7),
            vy: (Math.random() - 0.4) * 0.9,
            life,
            max: life,
            color: i % 3 === 0 ? dl : dc,
            size: i < 2 ? 2 : 1,
            grav: 0.015,
            drag: 0.88,
            shrink: true,
          });
        }
      }
    }
    if (p.jumpCut && !held.has('jump') && p.vy < PHYS.jumpCutSpeed) {
      p.vy = PHYS.jumpCutSpeed;
    }
    if (p.vy >= 0) p.jumpCut = false;

    const vyBefore = p.vy;
    if (this.moveX(p, p.vx)) {
      // Ledge forgiveness: clipping a lip with the toes while airborne and steering into it
      // pops the hero up onto the ledge instead of killing their speed against the wall.
      const dir = Math.sign(p.vx);
      if (!onGround && p.vy > -1.2 && ax * dir > 0 && this.tryLedgePop(dir, PHYS.ledgePop)) {
        if (p.vy > 0) p.vy = 0;
      } else {
        p.vx = 0;
      }
    }
    if (this.moveY(p, p.vy, p.dropThru === 0)) {
      if (vyBefore > 0) {
        // Landed this frame.
        p.vy = 0;
        p.onGround = true;
        if (!this.touchGroundTiles()) this.onLand(vyBefore);
      } else if (vyBefore < 0 && this.tryCornerSlip(Math.abs(p.vx) > 0.05 ? Math.sign(p.vx) : 0)) {
        // Bonked a ceiling corner: slipped around it, keep rising.
      } else {
        p.vy = 0;
      }
    }

    p.moving = Math.abs(p.vx) > 0.28 && onGround && p.vy >= 0;
    if (p.moving) p.runT++;
    // footfall dust (or water droplets if stepping through a cave puddle!)
    if (p.moving && Math.abs(p.vx) > 1.0 && p.runT % 8 === 0) {
      let inPuddle = false;
      const footY = p.y + p.h;
      for (let i = 0; i < this.decor.length; i++) {
        const d = this.decor[i];
        if (d.kind === 'puddle' && Math.abs(d.y - footY) <= 2 && pcx >= d.x && pcx <= d.x + 8) {
          inPuddle = true;
          break;
        }
      }
      if (inPuddle) {
        this.particles.push({
          x: pcx,
          y: footY - 1,
          vx: -Math.sign(p.vx) * (0.35 + Math.random() * 0.35),
          vy: -0.75 - Math.random() * 0.45,
          life: 14,
          max: 14,
          color: '#9ee6ff',
          size: 1,
          grav: 0.08,
        });
      } else {
        this.dust(pcx - Math.sign(p.vx) * 2, footY, 1, -Math.sign(p.vx), 0.65);
      }
    }
    if (p.squash > 0) p.squash--;
    else if (p.squash < 0) p.squash++;

    // Intentional standing camera peek when holding Up or Down still
    if (onGround && Math.abs(ax) < 0.1 && Math.abs(ay) > 0.5 && p.atkAnim === 0) {
      this.peekHold++;
      if (this.peekHold > 22) {
        const targetPeek = Math.sign(ay) * 20;
        this.camPeekY += (targetPeek - this.camPeekY) * 0.12;
      }
    } else {
      this.peekHold = 0;
      this.camPeekY *= 0.78;
      if (Math.abs(this.camPeekY) < 0.15) this.camPeekY = 0;
    }

    this.tearCobwebsInBox(p);
    this.checkPlayerSecrets();
    this.checkPlayerHazards();
  }

  /**
   * Tiles that react to being stood on: bounce shrooms launch the player, crumbling
   * blocks start to shake. Runs every grounded frame (walking onto one counts too).
   * Returns true when the player was launched.
   */
  private touchGroundTiles(): boolean {
    const p = this.p;
    const ty = Math.floor((p.y + p.h) / TILE);
    const x0 = Math.floor(p.x / TILE);
    const x1 = Math.floor((p.x + p.w - 0.01) / TILE);
    for (let tx = x0; tx <= x1; tx++) {
      const ch = this.tileAt(tx, ty);
      const k = ty * this.lw + tx;
      if (ch === 'b') {
        p.vy = PHYS.springSpeed;
        p.ry = 0;
        p.onGround = false;
        p.jumpCut = false;
        p.coyote = 0;
        p.jumpBuf = 0;
        p.squash = -6; // spring launches with a stretch
        p.dashesLeft = this.stats.maxDashes;
        this.springSquash.set(k, 8);
        this.sfx.play('spring');
        this.burst(tx * TILE + 4, ty * TILE, 8, '#5cf2b8', 1.4, 0.05, 1, true);
        return true;
      }
      if (ch === 'c' && !this.crumbleGone.has(k) && !this.crumbleShake.has(k)) {
        this.crumbleShake.set(k, CRUMBLE_DELAY);
      }
    }
    return false;
  }

  /** One-shot touch-down feedback, scaled by how hard the player hit the ground. */
  private onLand(vy: number) {
    const p = this.p;
    const impact = Math.max(0, vy);
    if (impact < 0.6) return; // stepped onto ground or spawned in place: no fanfare
    p.squash = impact > 3.7 ? 8 : impact > 2.6 ? 6 : 4;
    this.dust(p.x + p.w / 2, p.y + p.h, Math.min(10, 2 + Math.round(impact * 1.7)), 0, 0.75 + impact * 0.2);
    if (impact > 4.2) {
      this.camDip = Math.min(2.0, impact * 0.32);
      this.shake = 3;
      this.shakeMag = 0.85;
    }
    if (impact > 5.2) {
      this.hitstop = 1;
      this.camDip = 2.6;
      this.shake = 4;
      this.shakeMag = 1.2;
    }
  }

  /** Jump corner correction: nudge sideways (a few px) to slip past a ceiling corner. */
  private tryCornerSlip(hdir: number): boolean {
    const p = this.p;
    const dirs = hdir > 0 ? [1] : hdir < 0 ? [-1] : [1, -1];
    for (let i = 1; i <= PHYS.cornerSlip; i++) {
      for (const d of dirs) {
        if (!this.solidAt(p.x + d * i, p.y - 1, p.w, p.h, false)) {
          p.x += d * i;
          p.y -= 1;
          return true;
        }
      }
    }
    return false;
  }

  /** Lift the player up to `maxUp` px if that clears the wall they just ran into. */
  private tryLedgePop(dir: number, maxUp: number): boolean {
    const p = this.p;
    if (dir === 0) return false;
    for (let i = 1; i <= maxUp; i++) {
      if (this.solidAt(p.x, p.y - i, p.w, p.h, false)) return false; // no headroom
      if (!this.solidAt(p.x + dir, p.y - i, p.w, p.h, false)) {
        p.y -= i;
        p.x += dir;
        p.ry = 0;
        return true;
      }
    }
    return false;
  }

  // ----- Dust -----------------------------------------------------------------

  private dustKey = '';
  private dustPal: [string, string] = ['#cfc6e8', '#e6e0f5'];

  /** Dust is tinted by the rock of the current biome. */
  private dustColors(): [string, string] {
    const base = this.floor.theme.stoneLight;
    if (this.dustKey !== base) {
      this.dustKey = base;
      this.dustPal = [shade(base, 0.4), shade(base, 0.66)];
    }
    return this.dustPal;
  }

  /**
   * Ground-hugging dust puffs: they skid sideways along the floor, drift up a little and
   * shrink away. `dir` kicks them to one side (-1 / 1); 0 spreads them both ways.
   */
  private dust(x: number, y: number, n: number, dir = 0, power = 1) {
    const [dc, dl] = this.dustColors();
    for (let i = 0; i < n; i++) {
      const side = dir !== 0 ? dir : i & 1 ? 1 : -1;
      const s = (0.3 + Math.random() * 0.8) * power;
      const life = 13 + Math.random() * 13;
      this.particles.push({
        x: x + side * Math.random() * 2 - 0.5,
        y: y - 1 - Math.random() * 1.2,
        vx: side * s,
        vy: -(0.05 + Math.random() * 0.28) * Math.sqrt(power),
        life,
        max: life,
        color: i % 3 === 0 ? dl : dc,
        size: Math.random() < 0.5 ? 2 : 1,
        grav: -0.006,
        drag: 0.87,
        shrink: true,
      });
    }
    if (this.particles.length > 300) this.particles.splice(0, this.particles.length - 300);
  }

  private updateDash() {
    const p = this.p;
    p.dashTime--;
    p.trail.push({ x: p.x, y: p.y, fx: p.facing });
    if (p.trail.length > 8) p.trail.shift();
    // speed lines streaking behind the dash
    if (this.frame % 2 === 0) {
      this.burst(p.x + p.w / 2 - p.dirX * 0.7, p.y + p.h / 2 - p.dirY * 0.5, 1, '#ffe9c4', 0.5, 0, 1, true);
    }
    // Dash-jump: jumping out of a grounded dash carries its momentum into a long, low leap.
    if (
      p.jumpBuf > 0 &&
      p.dirY >= 0 &&
      Math.abs(p.dirX) > 0.1 &&
      p.dashTime <= PHYS.dashTime - 3 &&
      this.solidAt(p.x, p.y + p.h, p.w, 1, true, p.y + p.h)
    ) {
      const dir = Math.sign(p.dirX);
      p.state = 'normal';
      p.trail = [];
      p.vx = dir * PHYS.dashJumpX;
      p.vy = PHYS.dashJumpY;
      p.ry = 0;
      p.jumpBuf = 0;
      p.coyote = 0;
      p.jumpCut = true;
      p.lockTimer = 0;
      p.squash = -4;
      p.onGround = false;
      this.sfx.play('jump');
      this.dust(p.x + p.w / 2, p.y + p.h, 5, -dir, 1.3);
      return;
    }
    // Dashing straight into a cracked secret wall shatters it open!
    const dashProbe: Box = {
      x: p.x + Math.sign(p.dirX) * 2 - 1,
      y: p.y + Math.sign(p.dirY) * 2 - 1,
      w: p.w + 2,
      h: p.h + 2,
    };
    const px0 = Math.floor(dashProbe.x / TILE);
    const px1 = Math.floor((dashProbe.x + dashProbe.w) / TILE);
    const py0 = Math.floor(dashProbe.y / TILE);
    const py1 = Math.floor((dashProbe.y + dashProbe.h) / TILE);
    for (let ty = py0; ty <= py1; ty++) {
      for (let tx = px0; tx <= px1; tx++) {
        const ch = this.tileAt(tx, ty);
        if (ch === 'w' || ch === 'W') this.breakSecretWallCluster(tx, ty);
        else if (ch === 'h' || ch === 'H') this.dissolveIllusoryCluster(tx, ty);
      }
    }

    let hx = this.moveX(p, p.dirX);
    // clip a low lip mid-dash -> ride up over it instead of stopping dead
    if (hx && this.tryLedgePop(Math.sign(p.dirX), PHYS.dashLedgePop)) hx = false;
    let hy = this.moveY(p, p.dirY, false);
    // upward dash grazing a ceiling corner -> slip around it
    if (hy && p.dirY < 0 && this.tryCornerSlip(Math.sign(p.dirX))) hy = false;

    // Break crates, clay urns, cobwebs & deal Bladed Dash damage if unlocked!
    const hitBox = { x: p.x - 2, y: p.y - 2, w: p.w + 4, h: p.h + 4 };
    this.smashCratesInBox(hitBox);
    this.tearCobwebsInBox(hitBox);
    this.checkPlayerSecrets();
    if (this.stats.dashDamageMult > 0) {
      for (const e of this.enemies) {
        if (!e.dead && e.hurtFlash === 0 && overlaps(p, e)) {
          this.damageEnemy(e, Math.round(this.stats.atk * this.stats.dashDamageMult), Math.sign(p.dirX || p.facing));
        }
      }
    }

    if (p.dashTime <= 0 || hx || hy) {
      p.state = 'normal';
      p.trail = [];
      const exitX = PHYS.maxRun * 1.04;
      p.vx = p.dirX !== 0 && !hx ? Math.sign(p.dirX) * exitX : 0;
      p.vy = p.dirY < 0 && !hy ? -1.05 : p.dirY > 0 && !hy ? 1.35 : 0;
      p.lockTimer = 0;
      p.squash = 1;
      // small kick of dust where the dash ends
      this.burst(p.x + p.w / 2, p.y + p.h / 2, 4, '#ffdca8', 1.0, 0.02, 1, true);
    }
  }

  private performSlash() {
    const p = this.p;
    const pcx = p.x + p.w / 2;
    const pcy = p.y + p.h / 2;

    let angle = p.facing > 0 ? 0 : Math.PI;
    if (this.useMouseAim) {
      angle = Math.atan2(this.mouseWorldY - pcy, this.mouseWorldX - pcx);
      p.facing = Math.cos(angle) >= 0 ? 1 : -1;
    } else if (this.held.has('up') || this.stickUp) {
      angle = -Math.PI / 2;
    } else if (this.held.has('down') || this.stickDown) {
      angle = Math.PI / 2;
    }

    p.combo = (p.combo % 3) + 1;
    p.comboReset = 42;
    const hasteMult = this.stats.atkSpdMult * (p.midasHasteTimer > 0 ? 1.25 : 1);
    const isFinisher = p.combo === 3;
    p.atkCd = Math.max(6, Math.round((isFinisher ? 20 : 17) / hasteMult));
    p.atkAnimMax = isFinisher ? 13 : 9;
    p.atkAnim = p.atkAnimMax;
    p.atkAngle = angle;

    // Subtle grounded lunge so attacks have weight without sliding off ledges
    p.vx = clamp(p.vx + Math.cos(angle) * 0.24, -PHYS.maxRun * 1.45, PHYS.maxRun * 1.45);
    if (!p.onGround) p.vy = clamp(p.vy + Math.sin(angle) * 0.22, -PHYS.maxFall, PHYS.maxFall);

    this.sfx.play(isFinisher ? 'slashHeavy' : 'slash');

    const reach = (isFinisher ? 15 : 12) + this.stats.slashReach;
    const hx = pcx + Math.cos(angle) * reach;
    const hy = pcy + Math.sin(angle) * reach;
    const hitBox: Box = {
      x: hx - (isFinisher ? 12 : 10),
      y: hy - (isFinisher ? 12 : 10),
      w: isFinisher ? 24 : 20,
      h: isFinisher ? 24 : 20,
    };

    // 1. Mine ores, crack secret walls, part illusions, smash crates/urns & cobwebs
    this.mineTilesInBox(hitBox, isFinisher);
    this.smashCratesInBox(hitBox);
    this.tearCobwebsInBox(hitBox);

    // 2. Hit enemies
    let hitAny = false;
    const dmgMult = isFinisher ? 1.3 : 1.0;
    for (const e of this.enemies) {
      if (e.dead || !overlaps(hitBox, e)) continue;
      this.damageEnemy(e, Math.round(this.stats.atk * dmgMult), Math.cos(angle) >= 0 ? 1 : -1);
      hitAny = true;
    }

    // Downward pogo bounce off enemies or spikes!
    if (!p.onGround && Math.sin(angle) > 0.55) {
      let spikeUnder = false;
      const x0 = Math.floor(hitBox.x / TILE);
      const x1 = Math.floor((hitBox.x + hitBox.w) / TILE);
      const y0 = Math.floor(hitBox.y / TILE);
      const y1 = Math.floor((hitBox.y + hitBox.h) / TILE);
      for (let ty = y0; ty <= y1; ty++) {
        for (let tx = x0; tx <= x1; tx++) {
          if (this.tileAt(tx, ty) === '^') spikeUnder = true;
        }
      }
      if (hitAny || spikeUnder) {
        p.vy = PHYS.pogoBounce;
        p.jumpCut = false;
        p.dashesLeft = Math.max(p.dashesLeft, 1);
        if (spikeUnder && !hitAny) {
          this.sfx.play('mine');
          this.burst(hx, hy, 5, '#dce6ff', 1.2, 0.03, 1, true);
        }
      }
    }

    // 3. Slayer Keystone: Crescent Wave projectile on 3rd combo swing!
    if (isFinisher && this.stats.crescentWave) {
      this.projectiles.push({
        x: hx,
        y: hy,
        vx: Math.cos(angle) * 3.8,
        vy: Math.sin(angle) * 3.8,
        friendly: true,
        dmg: Math.round(this.stats.atk * 1.15),
        life: 36,
        radius: 6,
        color: '#70eeff',
        light: { r: 0.45, g: 1.05, b: 1.25, rad: 38 },
        hitIds: new Set(),
      });
    }
  }

  private tryThrowTorch() {
    if (this.rpg.torches <= 0) {
      this.spawnText(this.p.x, this.p.y - 6, 'NO TORCHES! MINE COAL', '#ff6647');
      return;
    }
    this.rpg.torches--;
    const p = this.p;
    const pcx = p.x + p.w / 2;
    const pcy = p.y + 3;

    let vx = p.facing * 3.1;
    let vy = -2.2;

    if (this.useMouseAim) {
      const dx = this.mouseWorldX - pcx;
      const dy = this.mouseWorldY - pcy;
      const dist = Math.hypot(dx, dy) || 1;
      const spd = Math.min(4.6, Math.max(2.0, dist * 0.055));
      vx = (dx / dist) * spd;
      vy = (dy / dist) * spd - 1.05; // natural ballistic arc compensation
      p.facing = dx >= 0 ? 1 : -1;
    } else if (this.held.has('up') || this.stickUp) {
      vx = p.facing * 1.6;
      vy = -3.9;
    } else if (this.held.has('down') || this.stickDown) {
      vx = p.facing * 0.9;
      vy = 0.6;
    }
    vx *= this.stats.torchThrowMult;
    vy *= this.stats.torchThrowMult;

    const life = Math.round(TORCH_BASE_LIFE * this.stats.torchLifeMult);
    this.rpg.torchesThrown++;
    this.contractEvent({ type: 'torch' });
    this.torches.push({
      x: pcx - 1,
      y: pcy - 2,
      w: 3,
      h: 4,
      rx: 0,
      ry: 0,
      vx,
      vy,
      stuck: false,
      life,
      maxLife: life,
      burnTick: 10,
      novaDone: false,
      seed: Math.random() * 100,
      cacheKey: this.nextTorchKey++,
    });
    if (this.torches.length > 28) this.torches.shift();
    this.sfx.play('torchThrow');
  }

  private smashCratesInBox(box: Box) {
    const x0 = Math.floor(box.x / TILE);
    const x1 = Math.floor((box.x + box.w) / TILE);
    const y0 = Math.floor(box.y / TILE);
    const y1 = Math.floor((box.y + box.h) / TILE);
    for (let ty = y0; ty <= y1; ty++) {
      for (let tx = x0; tx <= x1; tx++) {
        const ch = this.tileAt(tx, ty);
        if (ch === 'B') {
          this.grid[ty][tx] = '.';
          const key = ty * this.lw + tx;
          this.solidGrid[key] = 0;
          const ai = this.animTiles.findIndex((a) => a.key === key);
          if (ai !== -1) this.animTiles.splice(ai, 1);
          const wx = tx * TILE + 4;
          const wy = ty * TILE + 4;
          this.sfx.play('break');
          this.burst(wx, wy, 12, '#d99b52', 1.9, 0.08, 1);
          this.spawnDrop(wx, wy, 'coin', Math.round((4 + this.floor.depth * 3) * this.stats.goldMult));
          if (Math.random() < 0.55) this.spawnDrop(wx, wy, 'torch', 2);
          if (Math.random() < 0.25) this.spawnDrop(wx, wy, 'flask', 1);
          if (Math.random() < 0.16) {
            this.spawnDrop(wx, wy, 'item', 1, undefined, generateItem(Math.max(1, this.floor.depth), this.stats.luckPct));
          }
        } else if (ch === 'P') {
          // Smashable clay pot / ancient urn!
          this.grid[ty][tx] = '.';
          const key = ty * this.lw + tx;
          const ai = this.animTiles.findIndex((a) => a.key === key);
          if (ai !== -1) this.animTiles.splice(ai, 1);
          const wx = tx * TILE + 4;
          const wy = ty * TILE + 5;
          this.sfx.play('pot');
          this.burst(wx, wy, 8, '#c9784c', 1.5, 0.08, 1);
          this.burst(wx, wy, 4, '#f0be96', 1.1, 0.07, 1);
          if (Math.random() < 0.8) {
            this.spawnDrop(wx, wy, 'coin', Math.round((2 + this.floor.depth * 2) * this.stats.goldMult));
          }
          if (Math.random() < 0.28) this.spawnDrop(wx, wy, 'torch', 1);
          if (Math.random() < 0.12) this.spawnDrop(wx, wy, 'flask', 1);
          if (Math.random() < 0.1) {
            this.spawnDrop(wx, wy, 'item', 1, undefined, generateItem(Math.max(1, this.floor.depth), this.stats.luckPct + 15));
          }
        }
      }
    }
  }

  private mineTilesInBox(box: Box, isFinisher = false) {
    const x0 = Math.floor(box.x / TILE);
    const x1 = Math.floor((box.x + box.w) / TILE);
    const y0 = Math.floor(box.y / TILE);
    const y1 = Math.floor((box.y + box.h) / TILE);
    for (let ty = y0; ty <= y1; ty++) {
      for (let tx = x0; tx <= x1; tx++) {
        const ch = this.tileAt(tx, ty);
        if (ch === 'h' || ch === 'H') {
          this.dissolveIllusoryCluster(tx, ty);
          continue;
        }
        if (ch === 'w' || ch === 'W') {
          const key = ty * this.lw + tx;
          const dmg = (this.secretWallDamage.get(key) ?? 0) + (isFinisher ? 2 : 1);
          if (dmg >= 2) {
            this.breakSecretWallCluster(tx, ty);
          } else {
            this.secretWallDamage.set(key, dmg);
            this.sfx.play('mine');
            this.burst(tx * TILE + 4, ty * TILE + 4, 6, this.floor.theme.stoneLight, 1.3, 0.07, 1);
            this.redrawTilePatch(tx, ty);
          }
          continue;
        }
        const ore = ORE_MAP[ch];
        if (!ore) continue;
        const key = ty * this.lw + tx;
        const cur = (this.oreDamage.get(key) ?? 0) + 16 * this.stats.miningPower;
        const wx = tx * TILE + 4;
        const wy = ty * TILE + 4;
        const info = MATERIAL_INFO[ore.mat];
        if (cur >= ore.hp) {
          this.oreDamage.delete(key);
          this.grid[ty][tx] = '.';
          this.opaqueGrid[key] = 0;
          this.solidGrid[key] = 0;
          this.opaqueVersion++;
          const oi = this.oreTiles.findIndex((o) => o.key === key);
          if (oi !== -1) this.oreTiles.splice(oi, 1);
          const si = this.specialLights.findIndex((s) => s.tx === tx && s.ty === ty);
          if (si !== -1) this.specialLights.splice(si, 1);
          this.redrawTilePatch(tx, ty);
          this.rpg.totalOresMined++;
          this.sfx.play('oreBreak');
          this.shake = 4;
          this.shakeMag = 1;
          this.burst(wx, wy, 15, info.shine, 2.0, 0.07, 1, true);
          const count = 1 + (Math.random() < this.stats.doubleOreChance ? 1 : 0);
          for (let i = 0; i < count; i++) {
            this.spawnDrop(wx, wy, 'ore', 1, ore.mat);
          }
          if (ore.mat === 'coal') {
            this.rpg.torches = Math.min(this.stats.maxTorches + 6, this.rpg.torches + 1);
          }
          this.gainXp(Math.round(5 + this.floor.depth * 3));
          this.contractEvent({ type: 'mine' });
        } else {
          this.oreDamage.set(key, cur);
          this.sfx.play('mine');
          this.burst(wx, wy, 5, info.shine, 1.3, 0.05, 1, true);
        }
      }
    }
  }

  private updateInteractions(pressedE: boolean) {
    const p = this.p;
    const ek = `[${keyLabel('interact')}]`;
    this.interactPrompt = '';
    this.activeSign = null;
    this.nearStation = null;

    // Signposts & secret lore tablets (only shown when standing right next to them)
    for (const s of this.floor.signs) {
      if (s.secretId !== undefined && !this.secretRooms[s.secretId]?.discovered) continue;
      if (Math.hypot(s.tx * TILE + 4 - (p.x + 3), s.ty * TILE + 4 - (p.y + 5)) < 15) {
        this.activeSign = { title: s.title, text: s.text };
      }
    }

    // Chests
    for (const c of this.chests) {
      if (c.opened) continue;
      if (Math.hypot(c.tx * TILE + 5 - (p.x + 3), c.ty * TILE + 4 - (p.y + 5)) < 16) {
        const label =
          c.tier === 'boss'
            ? 'OPEN DREADVAULT CHEST'
            : c.tier === 'dungeon'
              ? 'OPEN GILDED CHEST'
              : 'OPEN SUPPLY CHEST';
        this.interactPrompt = `${ek} ${label}`;
        if (pressedE) {
          this.openChest(c);
          return;
        }
      }
    }

    // Interactive tiles overlapping or adjacent to player
    const x0 = Math.floor((p.x - 4) / TILE);
    const x1 = Math.floor((p.x + p.w + 4) / TILE);
    const y0 = Math.floor((p.y - 4) / TILE);
    const y1 = Math.floor((p.y + p.h + 4) / TILE);

    for (let ty = y0; ty <= y1; ty++) {
      for (let tx = x0; tx <= x1; tx++) {
        const ch = this.tileAt(tx, ty);
        if (ch === 'F') {
          // Campfire auto-restores!
          if (p.hp < this.stats.maxHp || this.rpg.flasks < this.stats.maxFlasks) {
            p.hp = this.stats.maxHp;
            this.rpg.flasks = this.stats.maxFlasks;
            this.rpg.torches = Math.max(this.rpg.torches, 12);
            this.sfx.play('heal');
            this.spawnText(p.x, p.y - 8, 'RESTED & REFILLED!', '#ffe066', true);
          }
        } else if (ch === 'E') {
          const nextD = this.floor.depth + 1;
          this.interactPrompt = `${ek} CHOOSE THREAT & DESCEND TO DEPTH ${nextD}`;
          if (pressedE) {
            this.sfx.play('stairs');
            this.modalRequest = 'difficulty';
            return;
          }
        } else if (ch === 'U') {
          this.interactPrompt = `${ek} ASCEND TO CAMP`;
          if (pressedE) {
            this.sfx.play('stairs');
            this.enterDepth(0);
            return;
          }
        } else if (ch === 'A') {
          this.nearStation = 'forge';
          this.interactPrompt = `${ek} FORGE & UPGRADE GEAR`;
          if (pressedE) {
            this.modalRequest = 'forge';
            return;
          }
        } else if (ch === 'K') {
          this.nearStation = 'skills';
          this.interactPrompt = `${ek} ANCIENT SKILL OBELISK`;
          if (pressedE) {
            this.modalRequest = 'skills';
            return;
          }
        } else if (ch === 'L') {
          this.nearStation = 'lift';
          this.interactPrompt = `${ek} MINE LIFT (SELECT DEPTH)`;
          if (pressedE) {
            this.modalRequest = 'lift';
            return;
          }
        } else if (ch === 'C') {
          this.nearStation = 'board';
          this.interactPrompt = `${ek} DELVE CONTRACTS`;
          if (pressedE) {
            this.modalRequest = 'contracts';
            return;
          }
        } else if (ch === 'R') {
          const skey = ty * this.lw + tx;
          if (!this.usedShrines.has(skey)) {
            this.interactPrompt = `${ek} EMBER SHRINE`;
            if (pressedE) {
              this.activateShrine(tx, ty);
              return;
            }
          }
        }
      }
    }
  }

  private openChest(c: ChestEntity) {
    c.opened = true;
    this.rpg.chestsOpened++;
    this.contractEvent({ type: 'chest' });
    const wx = c.tx * TILE + 5;
    const wy = c.ty * TILE + 2;
    this.sfx.play('chest');
    this.shake = 5;
    this.shakeMag = 1.5;
    this.burst(wx, wy, 22, '#ffd23f', 2.4, 0.05, 1, true);

    const effDepth = Math.max(1, this.floor.depth);
    const rewardMultiplier = this.floor.depth > 0 ? getMineDifficulty(this.mineDifficulty).rewardMultiplier : 1;
    const coins = Math.round(
      (c.tier === 'boss' ? 45 : c.tier === 'dungeon' ? 24 : 12) * effDepth * this.stats.goldMult * rewardMultiplier
    );
    for (let i = 0; i < 5; i++) {
      this.spawnDrop(wx, wy, 'coin', Math.max(2, Math.round(coins / 5)));
    }
    this.spawnDrop(wx, wy, 'torch', c.tier === 'boss' ? 4 : 2);

    const baseItemCount = c.tier === 'boss' ? 3 : c.tier === 'dungeon' ? 2 : 1;
    const extraItem = rewardMultiplier >= 1.9 ? 1 : rewardMultiplier < 0.9 ? -1 : 0;
    const itemCount = Math.max(1, baseItemCount + extraItem);
    const baseBoost = c.tier === 'boss' ? 1.6 : c.tier === 'dungeon' ? 0.75 : 0.25;
    const boost = Math.max(0, baseBoost + (rewardMultiplier - 1) * 0.55);
    for (let i = 0; i < itemCount; i++) {
      const forcedMinRarity =
        c.tier === 'boss' && i === 0 && rewardMultiplier >= 1
          ? Math.random() < 0.35 + Math.min(0.3, (rewardMultiplier - 1) * 0.18)
            ? 'legendary'
            : 'epic'
          : undefined;
      const item = generateItem(effDepth, this.stats.luckPct, boost, undefined, forcedMinRarity);
      this.spawnDrop(wx, wy, 'item', 1, undefined, item);
    }

    if (this.stats.midasJackpot && Math.random() < 0.28) {
      this.triggerMidasShower(wx, wy, effDepth);
    }
    this.gainXp(Math.round((c.tier === 'boss' ? 45 : 20) * effDepth));
  }

  private checkPlayerHazards() {
    const p = this.p;
    const x0 = Math.floor(p.x / TILE);
    const x1 = Math.floor((p.x + p.w - 0.01) / TILE);
    const y0 = Math.floor(p.y / TILE);
    const y1 = Math.floor((p.y + p.h - 0.01) / TILE);

    for (let ty = y0; ty <= y1; ty++) {
      for (let tx = x0; tx <= x1; tx++) {
        if (this.tileAt(tx, ty) === '^' && p.y + p.h > ty * TILE + 3) {
          this.hurtPlayer(Math.round(8 + this.floor.depth * 3), tx * TILE + 4);
          p.vy = -2.8;
          return;
        }
      }
    }
  }

  // ----- Thrown Torches & Projectiles --------------------------------------

  private updateTorches() {
    for (let i = this.torches.length - 1; i >= 0; i--) {
      const t = this.torches[i];
      t.life--;
      if (t.life <= 0) {
        this.torches.splice(i, 1);
        continue;
      }

      if (!t.stuck) {
        t.vy = Math.min(3.8, t.vy + 0.16);
        const hitX = this.moveX(t, t.vx);
        const hitY = this.moveY(t, t.vy, true);
        // Throwing a torch through an illusory wall parts it dramatically!
        const ttx = (t.x + 1.5) >> 3;
        const tty = (t.y + 2) >> 3;
        const tch = this.tileAt(ttx, tty);
        if (tch === 'h' || tch === 'H') this.dissolveIllusoryCluster(ttx, tty);

        // Direct impact hit on monsters while flying!
        for (const e of this.enemies) {
          if (!e.dead && overlaps(t, e)) {
            const impactDmg = Math.max(4, Math.round(this.stats.atk * 0.55 + this.stats.torchBurnDps));
            this.damageEnemy(e, impactDmg, Math.sign(t.vx || 1));
            e.burnTimer = Math.max(e.burnTimer, 180);
            t.vx *= -0.35;
            t.vy = -1.2;
            break;
          }
        }

        if (hitX || hitY) {
          if (hitY && t.vy >= 0) {
            t.stuck = true;
            t.vx = 0;
            t.vy = 0;
            this.onTorchStick(t);
          } else if (hitX) {
            // Stick to cave walls too!
            t.stuck = true;
            t.vx = 0;
            t.vy = 0;
            this.onTorchStick(t);
          } else {
            t.vy = 0.5;
          }
        }
      }

      // Crackling rising fire sparks
      if (Math.random() < 0.22) {
        this.particles.push({
          x: t.x + 1 + (Math.random() - 0.5) * 2,
          y: t.y - 1,
          vx: (Math.random() - 0.5) * 0.35,
          vy: -0.35 - Math.random() * 0.45,
          life: 16 + Math.random() * 14,
          max: 30,
          color: Math.random() < 0.5 ? '#ffd24c' : '#ff6e24',
          size: 1,
          grav: -0.01,
          emissive: true,
        });
      }

      // Wildfire Pitch skill: burn nearby enemies!
      if (this.stats.torchBurnDps > 0) {
        t.burnTick--;
        if (t.burnTick <= 0) {
          t.burnTick = 30; // twice per second
          const burnHit = Math.max(1, Math.round(this.stats.torchBurnDps * 0.5));
          const br2 = 44 * 44;
          for (let ei = 0; ei < this.enemies.length; ei++) {
            const e = this.enemies[ei];
            if (e.dead) continue;
            const dx = e.x + e.w * 0.5 - t.x;
            const dy = e.y + e.h * 0.5 - t.y;
            if (dx * dx + dy * dy <= br2) {
              e.burnTimer = 60;
              this.damageEnemy(e, burnHit, 0, true);
            }
          }
        }
      }
    }
  }

  private onTorchStick(t: TorchEntity) {
    this.sfx.play('torchStick');
    this.burst(t.x + 1, t.y, 7, '#ffaa3b', 1.3, 0.04, 1, true);

    // Luminary Keystone: Sunburst Nova!
    if (!t.novaDone && this.stats.sunburstNova) {
      t.novaDone = true;
      this.rings.push({
        x: t.x + 1,
        y: t.y + 1,
        r: 4,
        maxR: 52,
        color: '#ffd24c',
        life: 16,
        maxLife: 16,
      });
      this.shake = 5;
      this.shakeMag = 1.5;
      this.burst(t.x + 1, t.y + 1, 20, '#ffe380', 2.5, 0.01, 1, true);
      for (const e of this.enemies) {
        if (e.dead) continue;
        const d = Math.hypot(e.x + e.w / 2 - t.x, e.y + e.h / 2 - t.y);
        if (d <= 54) {
          e.stunTimer = 50;
          e.burnTimer = 180;
          this.damageEnemy(e, Math.round(this.stats.atk * 1.55), e.x >= t.x ? 1 : -1);
        }
      }
    }
  }

  private updateProjectiles() {
    const p = this.p;
    for (let i = this.projectiles.length - 1; i >= 0; i--) {
      const pr = this.projectiles[i];
      pr.x += pr.vx;
      pr.y += pr.vy;
      pr.life--;
      if (pr.life <= 0 || (!pr.friendly && this.isOpaqueTile(pr.x >> 3, pr.y >> 3))) {
        this.burst(pr.x, pr.y, 6, pr.color, 1.2, 0, 1, true);
        this.projectiles.splice(i, 1);
        continue;
      }

      if (pr.friendly) {
        // Crescent wave pierces enemies & breaks crates!
        this.smashCratesInBox({ x: pr.x - 5, y: pr.y - 5, w: 10, h: 10 });
        for (const e of this.enemies) {
          if (!e.dead && !pr.hitIds.has(e.id) && overlaps({ x: pr.x - 5, y: pr.y - 5, w: 10, h: 10 }, e)) {
            pr.hitIds.add(e.id);
            this.damageEnemy(e, pr.dmg, Math.sign(pr.vx || 1));
          }
        }
        if (this.isOpaqueTile(pr.x >> 3, pr.y >> 3)) {
          this.burst(pr.x, pr.y, 8, pr.color, 1.5, 0, 1, true);
          this.projectiles.splice(i, 1);
        }
      } else if (
        p.state !== 'dead' &&
        this.roomEntryGrace <= 0 &&
        overlaps(p, { x: pr.x - pr.radius, y: pr.y - pr.radius, w: pr.radius * 2, h: pr.radius * 2 })
      ) {
        this.hurtPlayer(pr.dmg, pr.x);
        this.burst(pr.x, pr.y, 8, pr.color, 1.4, 0, 1, true);
        this.projectiles.splice(i, 1);
      }
    }
  }

  // ----- Enemy AI & Combat Resolution --------------------------------------

  private updateEnemies() {
    if (this.debug.freezeEnemies) return;
    const p = this.p;
    const pcx = p.x + p.w / 2;
    const pcy = p.y + p.h / 2;

    const hasRooms = this.activeRoomId >= 0;
    for (let ei = 0; ei < this.enemies.length; ei++) {
      const e = this.enemies[ei];
      if (e.dead) continue;

      const ecx = e.x + e.w * 0.5;
      const ecy = e.y + e.h * 0.5;
      const eRoom = hasRooms ? this.roomIdAtWorld(ecx, ecy) : -1;
      // Sleep distant monsters in hidden rooms — saves CPU and prevents them wandering/slamming through walls!
      if (hasRooms && eRoom !== this.activeRoomId && (eRoom < 0 || this.roomAlpha[eRoom] <= 0.02)) {
        continue;
      }
      const dx = pcx - ecx;
      const dy = pcy - ecy;
      const dist2 = dx * dx + dy * dy;
      if (!hasRooms && dist2 > 360 * 360) continue;

      e.t++;
      if (e.hurtFlash > 0) e.hurtFlash--;
      if (e.alertT > 0) e.alertT--;
      if (e.cool > 0) e.cool--;
      if (e.burnTimer > 0) {
        e.burnTimer--;
        if ((e.t & 7) === 0) {
          this.particles.push({
            x: e.x + Math.random() * e.w,
            y: e.y + Math.random() * e.h * 0.6,
            vx: 0,
            vy: -0.45,
            life: 12,
            max: 12,
            color: '#ff7724',
            size: 1,
            grav: 0,
            emissive: true,
          });
        }
      }
      if (e.stunTimer > 0) {
        e.stunTimer--;
        e.windup = 0;
        e.vy = Math.min(e.vy + PHYS.gravity, 4);
        if (e.kind !== 'bat') this.moveY(e, e.vy, true);
        continue;
      }

      const dist = Math.sqrt(dist2);
      const sameRoom = !hasRooms || eRoom === this.activeRoomId;

      // Never alert monsters/bosses through solid walls or from neighboring rooms!
      if (!e.alerted && sameRoom && this.roomEntryGrace === 0) {
        const sightRange = e.isBoss ? 190 : 120;
        if (dist < sightRange && this.hasLineOfSight(pcx, pcy, ecx, ecy)) {
          e.alerted = true;
        } else {
          for (let ti = 0; ti < this.torches.length; ti++) {
            const t = this.torches[ti];
            if (hasRooms && this.roomIdAtWorld(t.x, t.y) !== this.activeRoomId) continue;
            const tdx = t.x - ecx;
            const tdy = t.y - ecy;
            if (tdx * tdx + tdy * tdy < 55 * 55 && this.hasLineOfSight(t.x, t.y, ecx, ecy)) {
              e.alerted = true;
              break;
            }
          }
        }
        if (e.alerted) e.alertT = 40;
      }

      const difficultySpeed = this.floor.depth > 0 ? 0.88 + (getMineDifficulty(this.mineDifficulty).enemyMultiplier - 1) * 0.18 : 1;
      const spdMult = (e.elite === 'frenzied' ? 1.45 : 1.0) * difficultySpeed;

      if (e.isBoss && e.bossKind) {
        this.updateBossAI(e, pcx, pcy, dx, dist, sameRoom);
      } else {
        switch (e.kind) {
        case 'slime': {
          e.vy = Math.min(e.vy + PHYS.gravity, 4);
          const grounded = this.solidAt(e.x, e.y + e.h, e.w, 1, true, e.y + e.h);
          if (grounded) {
            e.vx *= 0.78;
            if (e.windup > 0) {
              // Telegraph: crouch, then hop
              if (--e.windup === 0) {
                e.vy = -2.85;
                e.vx = e.dir * 1.25 * spdMult;
              }
            } else if (e.cool <= 0) {
              if (e.alerted && dist < 130) e.dir = Math.sign(dx || 1);
              e.windup = e.elite === 'frenzied' ? 10 : 16;
              e.cool = e.elite === 'frenzied' ? 44 : 68;
            }
          }
          if (this.moveX(e, e.vx)) {
            e.vx = -e.vx * 0.5;
            e.dir *= -1;
          }
          if (this.moveY(e, e.vy, true)) e.vy = 0;
          break;
        }
        case 'bat': {
          if (!e.alerted) break; // hangs silently on dark cave ceiling!
          const targetX = pcx + Math.cos(e.t * 0.05) * 14;
          const targetY = pcy - 6 + Math.sin(e.t * 0.09) * 10;
          const ang = Math.atan2(targetY - ecy, targetX - ecx);
          e.vx = approach(e.vx, Math.cos(ang) * 1.25 * spdMult, 0.07);
          e.vy = approach(e.vy, Math.sin(ang) * 1.25 * spdMult, 0.07);
          e.dir = e.vx >= 0 ? 1 : -1;
          if (this.moveX(e, e.vx)) e.vx = -e.vx;
          if (this.moveY(e, e.vy, false)) e.vy = -e.vy;
          break;
        }
        case 'spider': {
          e.vy = Math.min(e.vy + PHYS.gravity, 4);
          const grounded = this.solidAt(e.x, e.y + e.h, e.w, 1, true, e.y + e.h);
          if (e.windup > 0) {
            e.vx *= 0.7;
            if (grounded && --e.windup === 0) {
              e.vy = -3.1;
              e.vx = e.dir * 2.1 * spdMult;
            }
          } else if (e.alerted && dist < 135) {
            e.dir = Math.sign(dx || 1);
            e.vx = approach(e.vx, e.dir * 1.35 * spdMult, 0.18);
            if (grounded && e.cool <= 0 && Math.abs(dx) < 58) {
              e.windup = 15;
              e.cool = 80;
            }
          } else {
            e.vx = e.dir * 0.55;
          }
          if (this.moveX(e, e.vx)) e.dir *= -1;
          if (this.moveY(e, e.vy, true)) e.vy = 0;
          break;
        }
        case 'skeleton': {
          e.vy = Math.min(e.vy + PHYS.gravity, 4);
          const grounded = this.solidAt(e.x, e.y + e.h, e.w, 1, true, e.y + e.h);
          if (e.windup > 0) {
            e.vx *= 0.6;
            if (--e.windup === 0) {
              // Cleaver lunge!
              e.vx = e.dir * 2.5 * spdMult;
              e.vy = -1.4;
            }
          } else if (e.alerted && dist < 140) {
            e.dir = Math.sign(dx || 1);
            if (e.cool <= 0 && Math.abs(dx) < 34 && grounded) {
              e.windup = 18;
              e.cool = 88;
            } else {
              e.vx = approach(e.vx, e.dir * 0.85 * spdMult, 0.12);
            }
          } else {
            e.vx = e.dir * 0.45;
            const aheadFloor = this.solidAt(e.dir > 0 ? e.x + e.w : e.x - 1, e.y + e.h + 1, 1, 2, true);
            if (grounded && !aheadFloor) e.dir *= -1;
          }
          if (this.moveX(e, e.vx)) {
            if (grounded && e.alerted) e.vy = -3.2; // hop up cave steps!
            else e.dir *= -1;
          }
          if (this.moveY(e, e.vy, true)) e.vy = 0;
          break;
        }
        case 'necro': {
          e.vy = Math.min(e.vy + PHYS.gravity * 0.5, 2.2);
          e.dir = dx >= 0 ? 1 : -1;
          if (e.alerted && dist < 165) {
            const wantDist = 68;
            const moveDir = dist < wantDist ? -e.dir : dist > 105 ? e.dir : 0;
            e.vx = approach(e.vx, moveDir * 0.7 * spdMult, 0.08);
            if (e.windup > 0) {
              // Telegraph: charge the spell, then release
              e.vx *= 0.5;
              if (--e.windup === 0) {
                const ang = Math.atan2(dy, dx);
                this.sfx.play('spell');
                this.projectiles.push({
                  x: ecx,
                  y: ecy - 2,
                  vx: Math.cos(ang) * 1.9,
                  vy: Math.sin(ang) * 1.9,
                  friendly: false,
                  dmg: e.atk,
                  life: 140,
                  radius: 3,
                  color: '#d46bff',
                  light: { r: 0.9, g: 0.3, b: 1.2, rad: 30 },
                  hitIds: new Set(),
                });
              }
            } else if (e.cool <= 0) {
              e.windup = 22;
              e.cool = e.elite === 'frenzied' ? 90 : 126;
            }
          } else {
            e.vx *= 0.85;
          }
          this.moveX(e, e.vx);
          if (this.moveY(e, e.vy, true)) e.vy = 0;
          break;
        }
        case 'golem': {
          e.vy = Math.min(e.vy + PHYS.gravity, 4.5);
          const grounded = this.solidAt(e.x, e.y + e.h, e.w, 1, true, e.y + e.h);
          if (e.windup > 0) {
            e.vx *= 0.7;
            if (grounded && --e.windup === 0) {
              // Ground slam leap!
              e.vy = -3.7;
              e.vx = e.dir * 1.8;
            }
          } else if (e.alerted && dist < 180) {
            e.dir = Math.sign(dx || 1);
            e.vx = approach(e.vx, e.dir * 0.68 * spdMult, 0.08);
            if (grounded && e.cool <= 0 && dist < 88) {
              e.windup = e.isBoss ? 22 : 28;
              e.cool = e.isBoss ? 110 : 140;
            }
          } else {
            e.vx *= 0.8;
          }
          const prevVy = e.vy;
          if (this.moveX(e, e.vx) && grounded) e.vy = -3.2;
          if (this.moveY(e, e.vy, true)) {
            if (prevVy > 2.6 && sameRoom) {
              this.sfx.play('crush');
              this.shake = 8;
              this.shakeMag = 2;
              this.rings.push({
                x: ecx,
                y: e.y + e.h,
                r: 4,
                maxR: e.isBoss ? 44 : 30,
                color: '#ff6647',
                life: 14,
                maxLife: 14,
              });
              if (e.isBoss) {
                for (const sdir of [-1, 1]) {
                  this.projectiles.push({
                    x: ecx,
                    y: e.y + e.h - 4,
                    vx: sdir * 2.3,
                    vy: -0.2,
                    friendly: false,
                    dmg: Math.round(e.atk * 0.9),
                    life: 55,
                    radius: 3,
                    color: '#ff6647',
                    light: { r: 1.1, g: 0.4, b: 0.2, rad: 26 },
                    hitIds: new Set(),
                  });
                }
              }
            }
            e.vy = 0;
          }
          break;
        }
        }
      }

      // Contact damage to player
      if (p.state !== 'dead' && p.invuln <= 0 && this.roomEntryGrace <= 0 && sameRoom && overlaps(p, e)) {
        this.hurtPlayer(e.atk, ecx, e);
        if (e.elite === 'vampiric') {
          e.hp = Math.min(e.maxHp, e.hp + Math.round(e.maxHp * 0.08));
        }
      }
    }
  }

  private updateBossAI(e: Enemy, pcx: number, pcy: number, dx: number, dist: number, sameRoom: boolean) {
    if (!e.bossKind) return;
    const flying = e.bossKind === 'prism-seer' || e.bossKind === 'rift-wing';
    const enrage = e.hp / Math.max(1, e.maxHp) < 0.45;
    const difficulty = getMineDifficulty(this.mineDifficulty).enemyMultiplier;
    const stride = (0.92 + (difficulty - 1) * 0.2) * (enrage ? 1.2 : 1);

    if (e.windup > 0) {
      e.windup--;
      e.vx *= flying ? 0.65 : 0.72;
      if (flying) e.vy *= 0.7;
      if (e.windup === 0) this.releaseBossAttack(e, pcx, pcy);
    } else if (e.alerted) {
      e.dir = Math.sign(dx || 1);
      if (flying) {
        const preferred = e.bossKind === 'prism-seer' ? 96 : 74;
        const moveDir = dist < preferred ? -e.dir : dist > preferred + 42 ? e.dir : 0;
        const targetY = pcy - (e.bossKind === 'prism-seer' ? 32 : 18);
        e.vx = approach(e.vx, moveDir * 1.05 * stride, 0.1);
        e.vy = approach(e.vy, clamp((targetY - (e.y + e.h * 0.5)) * 0.02, -1.65, 1.65), 0.08);
      } else {
        e.vx = approach(e.vx, e.dir * 0.58 * stride, 0.085);
      }
    } else {
      e.vx *= 0.82;
      if (flying) e.vy = approach(e.vy, -0.15, 0.035);
    }

    if (flying) {
      if (this.moveX(e, e.vx)) e.vx *= -0.65;
      if (this.moveY(e, e.vy, false)) e.vy *= -0.65;
    } else {
      e.vy = Math.min(e.vy + PHYS.gravity, 4.5);
      const grounded = this.solidAt(e.x, e.y + e.h, e.w, 1, true, e.y + e.h);
      const prevVy = e.vy;
      if (this.moveX(e, e.vx) && grounded) e.vy = -2.7;
      if (this.moveY(e, e.vy, true)) {
        if (prevVy > 2.6 && e.bossLandingAttack && sameRoom) this.bossLandingBurst(e);
        e.vy = 0;
      }
    }

    const attackRange = flying ? 230 : 205;
    if (e.alerted && e.windup === 0 && e.cool <= 0 && dist < attackRange) {
      e.windup = enrage ? 15 : 23;
      e.cool = Math.round((enrage ? 66 : 98) / (0.84 + (difficulty - 1) * 0.42));
      e.vx *= 0.35;
      if (!flying) e.vy = Math.min(e.vy, 0);
    }
  }

  private releaseBossAttack(e: Enemy, targetX: number, targetY: number) {
    if (!e.bossKind) return;
    const cx = e.x + e.w * 0.5;
    const cy = e.y + e.h * 0.52;
    const angle = Math.atan2(targetY - cy, targetX - cx);
    e.bossLandingAttack = false;

    switch (e.bossKind) {
      case 'granite-sentinel':
        e.vy = -4.25;
        e.vx = e.dir * 1.9;
        e.bossLandingAttack = true;
        this.sfx.play('crush');
        break;
      case 'ash-wyrm':
        e.vy = 2.55;
        e.vx = e.dir * 2.8;
        e.bossLandingAttack = true;
        this.launchBossFan(e, angle, 3, 0.28, '#ff713d', 2.35, 0.72);
        this.sfx.play('spell');
        break;
      case 'ossuary-king':
        e.vy = -1.15;
        e.vx = e.dir * 3.25;
        this.launchBossFan(e, angle, 3, 0.35, '#e7d5a5', 2.7, 0.68);
        this.sfx.play('slashHeavy');
        break;
      case 'spore-matriarch':
        e.vy = -3.35;
        e.vx = e.dir * 1.55;
        this.launchBossFan(e, angle - Math.PI * 0.5, 5, 0.82, '#a6f06c', 1.85, 0.62);
        this.sfx.play('spell');
        break;
      case 'prism-seer':
        this.launchBossFan(e, angle, 5, 0.78, '#5ceeff', 2.45, 0.7);
        e.vx = -e.dir * 1.25;
        e.vy = -0.75;
        this.sfx.play('spell');
        break;
      case 'rift-wing':
        this.launchBossFan(e, angle, 3, 0.46, '#c975ff', 2.95, 0.75);
        e.vx = e.dir * 3.45;
        e.vy = 0.8;
        this.sfx.play('spell');
        break;
      case 'ironmaw':
        e.vy = -0.6;
        e.vx = e.dir * 4.15;
        e.bossLandingAttack = true;
        this.launchBossFan(e, angle, 3, 0.22, '#ff9b49', 2.15, 0.68);
        this.sfx.play('crush');
        break;
      case 'thorn-hydra':
        e.vy = -2.15;
        e.vx = e.dir * 0.8;
        this.launchBossFan(e, angle, 7, 0.94, '#72df88', 2.25, 0.58);
        this.sfx.play('spell');
        break;
    }
  }

  private launchBossFan(e: Enemy, angle: number, count: number, spread: number, color: string, speed: number, damageMult: number) {
    for (let i = 0; i < count; i++) {
      const offset = count === 1 ? 0 : (i / (count - 1) - 0.5) * spread;
      const shotAngle = angle + offset;
      this.launchBossProjectile(e, Math.cos(shotAngle) * speed, Math.sin(shotAngle) * speed, color, damageMult);
    }
  }

  private launchBossProjectile(e: Enemy, vx: number, vy: number, color: string, damageMult: number) {
    const cyan = color === '#5ceeff';
    const green = color === '#a6f06c' || color === '#72df88';
    const purple = color === '#c975ff';
    this.projectiles.push({
      x: e.x + e.w * 0.5,
      y: e.y + e.h * 0.48,
      vx,
      vy,
      friendly: false,
      dmg: Math.max(1, Math.round(e.atk * damageMult)),
      life: 108,
      radius: 3,
      color,
      light: cyan
        ? { r: 0.28, g: 0.88, b: 1.2, rad: 34 }
        : green
          ? { r: 0.48, g: 1.1, b: 0.34, rad: 30 }
          : purple
            ? { r: 0.92, g: 0.34, b: 1.15, rad: 32 }
            : { r: 1.15, g: 0.42, b: 0.18, rad: 30 },
      hitIds: new Set(),
    });
  }

  private bossLandingBurst(e: Enemy) {
    e.bossLandingAttack = false;
    this.sfx.play('crush');
    this.shake = 7;
    this.shakeMag = 1.7;
    this.rings.push({ x: e.x + e.w * 0.5, y: e.y + e.h, r: 4, maxR: e.w + 20, color: e.bossKind === 'granite-sentinel' ? '#ffbe3d' : '#ff713d', life: 16, maxLife: 16 });
    for (const direction of [-1, 1]) {
      this.launchBossProjectile(e, direction * 2.5, -0.15, e.bossKind === 'granite-sentinel' ? '#ffbe3d' : '#ff713d', 0.78);
    }
  }

  private damageEnemy(e: Enemy, rawDmg: number, knockDir: number, isBurn = false) {
    if (e.dead) return;
    if (this.debug.oneHit && !isBurn) rawDmg = 1e7;
    let dmg = Math.max(1, Math.round(rawDmg * (0.92 + Math.random() * 0.16)));
    if (!isBurn) {
      // Battle Trance: stronger as health drops. Executioner: finish wounded foes.
      dmg = Math.round(dmg * (1 + this.stats.berserkPct * (1 - this.p.hp / Math.max(1, this.stats.maxHp))));
      if (e.hp / e.maxHp < 0.4) dmg = Math.round(dmg * (1 + this.stats.execPct));
    }
    const isCrit = !isBurn && Math.random() * 100 < this.stats.critChance;
    if (isCrit) {
      dmg = Math.round(dmg * this.stats.critMult);
    }

    e.hp -= dmg;
    e.alerted = true;
    e.hurtFlash = isBurn ? 3 : 6;

    if (!isBurn) {
      e.vx += knockDir * (e.isBoss ? 0.6 : 1.9);
      e.vy = Math.min(e.vy, e.isBoss ? -0.5 : -1.4);
      this.sfx.play(isCrit ? 'crit' : 'hit');
      if (isCrit) {
        this.hitstop = 2;
        this.shake = 4;
        this.shakeMag = 1.5;
      }
      // Lifesteal
      if (this.stats.lifestealPct > 0 && this.p.hp < this.stats.maxHp) {
        const leech = Math.max(1, Math.round((dmg * this.stats.lifestealPct) / 100));
        this.p.hp = Math.min(this.stats.maxHp, this.p.hp + leech);
      }
    }

    const ecx = e.x + e.w / 2;
    const ecy = e.y + e.h / 2;
    this.burst(ecx, ecy, isBurn ? 3 : isCrit ? 12 : 7, isBurn ? '#ff8533' : isCrit ? '#ffe066' : '#ff6b7a', 1.7, 0.04, 1, true);
    this.spawnText(
      ecx + (Math.random() - 0.5) * 6,
      e.y - 3,
      isCrit ? `${dmg}!` : `${dmg}`,
      isBurn ? '#ff9442' : isCrit ? '#ffe066' : '#ffffff',
      isCrit
    );

    if (e.hp <= 0) {
      this.killEnemy(e);
    }
  }

  private killEnemy(e: Enemy) {
    e.dead = true;
    this.rpg.totalKills++;
    const ecx = e.x + e.w / 2;
    const ecy = e.y + e.h / 2;

    this.sfx.play('kill');
    this.burst(ecx, ecy, e.isBoss ? 36 : 16, e.isBoss ? '#ffd23f' : '#ff6b7a', 2.4, 0.05, 1, true);
    if (e.isBoss) {
      this.shake = 12;
      this.shakeMag = 2.5;
    }

    if (this.stats.killHeal > 0) {
      this.p.hp = Math.min(this.stats.maxHp, this.p.hp + this.stats.killHeal);
    }

    // Pyre: burning foes explode
    if (this.stats.pyreMult > 0 && e.burnTimer > 0) {
      this.rings.push({ x: ecx, y: ecy, r: 3, maxR: 26, color: '#ff9a3c', life: 12, maxLife: 12 });
      for (const o of this.enemies) {
        if (o.dead || o === e) continue;
        if (Math.hypot(o.x + o.w / 2 - ecx, o.y + o.h / 2 - ecy) < 30) {
          this.damageEnemy(o, Math.round(this.stats.atk * this.stats.pyreMult), Math.sign(o.x - e.x) || 1);
        }
      }
    }

    // Blood Rush: kills refill a dash and grant a burst of speed
    if (this.stats.rushDash) {
      this.p.dashesLeft = Math.min(this.stats.maxDashes, this.p.dashesLeft + 1);
      this.p.rushTimer = 180;
    }

    if (e.isBoss) this.pushEvent(`${e.name.toUpperCase()} SLAIN!`, '#ffd23f', 'crown');
    this.contractEvent({ type: 'kill', elite: Boolean(e.elite), boss: Boolean(e.isBoss) });

    // XP reward
    this.gainXp(e.xp);

    // Loot fountain!
    const effDepth = Math.max(1, this.floor.depth);
    const rewardMultiplier = this.floor.depth > 0 ? getMineDifficulty(this.mineDifficulty).rewardMultiplier : 1;
    const goldCount = Math.max(1, (e.isBoss ? 7 : e.elite ? 4 : 2) + (rewardMultiplier >= 1.9 ? 2 : rewardMultiplier < 0.9 ? -2 : 0));
    const baseCoin = Math.max(1, Math.round((3 + effDepth * 2.5) * this.stats.goldMult * rewardMultiplier * (e.elite === 'gilded' ? 2.5 : 1)));
    for (let i = 0; i < goldCount; i++) {
      this.spawnDrop(ecx, ecy, 'coin', baseCoin);
    }

    if (Math.random() < 0.22 * rewardMultiplier) this.spawnDrop(ecx, ecy, 'torch', 2);
    if (Math.random() < 0.14 * rewardMultiplier) this.spawnDrop(ecx, ecy, 'flask', 1);

    // Ore drop chance from rock/dungeon monsters
    if (e.isBoss || e.kind === 'golem' || e.elite || Math.random() < Math.min(0.72, 0.24 * rewardMultiplier)) {
      const mat: MaterialId =
        effDepth >= 4 && Math.random() < 0.35
          ? 'embercore'
          : effDepth >= 3 && Math.random() < 0.45
            ? 'mythril'
            : effDepth >= 2 && Math.random() < 0.5
              ? 'goldOre'
              : Math.random() < 0.5
                ? 'iron'
                : 'copper';
      this.spawnDrop(ecx, ecy, 'ore', 1, mat);
    }

    // Equipment drop roll!
    const baseDropChance = e.elite ? 0.85 : 0.28 + Math.min(0.25, this.stats.luckPct * 0.002);
    const dropChance = e.isBoss ? 1 : Math.min(0.98, baseDropChance * rewardMultiplier);
    if (Math.random() < dropChance) {
      const count = e.isBoss ? (rewardMultiplier >= 1.9 ? 3 : rewardMultiplier < 0.9 ? 1 : 2) : 1;
      for (let i = 0; i < count; i++) {
        const boost = Math.max(0, (e.isBoss ? 1.4 : e.elite ? 0.65 : 0) + (rewardMultiplier - 1) * 0.55);
        const it = generateItem(effDepth, this.stats.luckPct, boost);
        this.spawnDrop(ecx, ecy, 'item', 1, undefined, it);
      }
    }

    if (this.stats.midasJackpot && Math.random() < 0.25) {
      this.triggerMidasShower(ecx, ecy, effDepth);
    }
  }

  private triggerMidasShower(x: number, y: number, depth: number) {
    this.spawnText(x, y - 12, 'JACKPOT!', '#ffd23f', true);
    this.sfx.play('lootRare');
    for (let i = 0; i < 6; i++) {
      this.spawnDrop(x, y, 'coin', Math.round((6 + depth * 4) * this.stats.goldMult));
    }
    const bonusItem = generateItem(depth, this.stats.luckPct, 0.8);
    this.spawnDrop(x, y, 'item', 1, undefined, bonusItem);
  }

  private gainXp(rawAmount: number) {
    const amt = Math.max(1, Math.round(rawAmount * this.stats.xpMult));
    this.rpg.xp += amt;
    while (this.rpg.xp >= this.rpg.xpNext) {
      this.rpg.xp -= this.rpg.xpNext;
      this.rpg.level++;
      this.rpg.xpNext = xpForLevel(this.rpg.level);
      this.rpg.skillPoints++;
      this.rpg.totalSkillPointsEarned++;
      this.syncStats(true);
      this.p.hp = this.stats.maxHp;
      this.rpg.flasks = this.stats.maxFlasks;
      this.sfx.play('levelUp');
      this.shake = 7;
      this.shakeMag = 2;
      this.rings.push({
        x: this.p.x + 3,
        y: this.p.y + 5,
        r: 3,
        maxR: 48,
        color: '#ffe066',
        life: 20,
        maxLife: 20,
      });
      this.burst(this.p.x + 3, this.p.y + 5, 28, '#ffe066', 2.6, 0.02, 1, true);
      this.spawnText(this.p.x + 3, this.p.y - 12, `LEVEL ${this.rpg.level}! +1 SKILL PT`, '#ffe066', true);
      this.pushEvent(`LEVEL ${this.rpg.level} — +1 SKILL POINT`, '#ffe066', 'star');
    }
    this.contractEvent({ type: 'level', level: this.rpg.level });
  }

  private hurtPlayer(rawDmg: number, sourceX: number, attacker?: Enemy) {
    const p = this.p;
    if (p.state === 'dead' || p.invuln > 0 || this.debug.god) return;
    const totalDef = this.stats.def + (this.nearHearth ? this.stats.hearthDefBonus : 0);
    const dmg = Math.max(1, Math.round(rawDmg * (100 / (100 + totalDef * 3.5)) - totalDef * 0.25));
    p.hp -= dmg;
    p.invuln = 38;
    p.vx = (p.x + 3 >= sourceX ? 1 : -1) * 2.2;
    p.vy = -2.2;
    p.squash = 2;
    this.hitstop = 2; // brief freeze — getting hit has weight
    this.sfx.play('hurt');
    this.shake = 6;
    this.shakeMag = 2;
    this.hurtFlash = 10;
    this.burst(p.x + 3, p.y + 5, 12, '#ff4d6a', 1.8, 0.04, 1, true);
    this.spawnText(p.x + 3, p.y - 5, `-${dmg}`, '#ff4d6a', true);

    // Iron Hide: the attacker takes part of its own hit back
    if (attacker && this.stats.thornsPct > 0 && !attacker.dead) {
      this.damageEnemy(attacker, Math.max(1, Math.round(rawDmg * this.stats.thornsPct)), 0, true);
    }

    if (p.hp <= 0) {
      p.hp = 0;
      p.state = 'dead';
      this.deadTimer = 150;
      this.rpg.deaths++;
      this.sfx.play('death');
      this.burst(p.x + 3, p.y + 5, 30, '#ff4d6a', 2.6, 0.04, 1, true);
      this.pushEvent('YOU FELL IN THE DARK', '#ff4d6a', 'skull');
      saveRpgState(this.rpg);
    }
  }

  // ----- Physical World Loot Drops -----------------------------------------

  private spawnDrop(
    x: number,
    y: number,
    kind: WorldDrop['kind'],
    amount: number,
    mat?: MaterialId,
    item?: LootItem
  ) {
    if (kind === 'item' && item) {
      if (item.rarity === 'legendary') this.sfx.play('lootLegendary');
      else if (item.rarity === 'epic' || item.rarity === 'rare') this.sfx.play('lootRare');
    }
    this.drops.push({
      x: x - 2,
      y: y - 3,
      w: 5,
      h: 5,
      rx: 0,
      ry: 0,
      vx: (Math.random() - 0.5) * 2.4,
      vy: -1.8 - Math.random() * 1.4,
      kind,
      amount,
      mat,
      item,
      age: 0,
    });
  }

  private updateDrops() {
    const p = this.p;
    const pcx = p.x + p.w / 2;
    const pcy = p.y + p.h / 2;

    for (let i = this.drops.length - 1; i >= 0; i--) {
      const d = this.drops[i];
      d.age++;
      d.vy = Math.min(3.5, d.vy + 0.18);

      const dx = pcx - (d.x + 2.5);
      const dy = pcy - (d.y + 2.5);
      const dist2 = dx * dx + dy * dy;
      const magR = this.stats.magnetRadius;

      const canPickupItem = d.kind !== 'item' || this.rpg.bag.length < MAX_BAG_SIZE;
      if (d.age > 14 && canPickupItem && dist2 < magR * magR && p.state !== 'dead') {
        const dist = Math.sqrt(dist2);
        const pull = 0.35 + (1 - dist / magR) * 2.2;
        d.x += (dx / (dist || 1)) * pull;
        d.y += (dy / (dist || 1)) * pull;
      } else {
        if (this.moveX(d, d.vx)) d.vx = -d.vx * 0.4;
        if (this.moveY(d, d.vy, true)) {
          d.vy = 0;
          d.vx *= 0.72;
        }
      }

      if (d.age > 10 && p.state !== 'dead' && overlaps(p, { x: d.x - 2, y: d.y - 2, w: d.w + 4, h: d.h + 4 })) {
        if (d.kind === 'coin') {
          this.rpg.gold += d.amount;
          if (this.stats.midasJackpot) p.midasHasteTimer = 180;
          this.sfx.play('coin');
          this.spawnText(d.x, d.y - 4, `+${d.amount}G`, '#ffd23f');
          this.contractEvent({ type: 'gold', amount: d.amount });
          this.drops.splice(i, 1);
        } else if (d.kind === 'ore' && d.mat) {
          this.rpg.materials[d.mat] += d.amount;
          this.sfx.play('loot');
          this.spawnText(d.x, d.y - 4, `+${MATERIAL_INFO[d.mat].short}`, MATERIAL_INFO[d.mat].shine);
          this.drops.splice(i, 1);
        } else if (d.kind === 'torch') {
          this.rpg.torches += d.amount;
          this.sfx.play('loot');
          this.spawnText(d.x, d.y - 4, `+${d.amount} TORCH`, '#ffb84d');
          this.drops.splice(i, 1);
        } else if (d.kind === 'flask') {
          if (this.rpg.flasks < this.stats.maxFlasks) {
            this.rpg.flasks++;
            this.spawnText(d.x, d.y - 4, '+1 FLASK', '#ff5978');
          } else {
            p.hp = Math.min(this.stats.maxHp, p.hp + 15);
            this.spawnText(d.x, d.y - 4, '+15 HP', '#63e683');
          }
          this.sfx.play('heal');
          this.drops.splice(i, 1);
        } else if (d.kind === 'item' && d.item) {
          if (this.rpg.bag.length < MAX_BAG_SIZE) {
            this.rpg.bag.push(d.item);
            this.newBagCount++;
            this.sfx.play('loot');
            this.spawnText(d.x, d.y - 6, d.item.name.toUpperCase(), RARITY_INFO[d.item.rarity].color, true);
            if (d.item.rarity !== 'common' && d.item.rarity !== 'uncommon') {
              this.pushEvent(
                `${RARITY_INFO[d.item.rarity].label.toUpperCase()}: ${d.item.name.toUpperCase()}`,
                RARITY_INFO[d.item.rarity].color,
                SLOT_ICON[d.item.slot]
              );
            }
            this.drops.splice(i, 1);
          } else if (d.age % 90 === 0) {
            this.spawnText(d.x, d.y - 6, 'BAG FULL [TAB]', '#ff6647');
          }
        }
      }
    }
  }

  // ----- Particles, Floating Text & Camera ---------------------------------

  private burst(
    x: number,
    y: number,
    n: number,
    color: string,
    speed: number,
    grav = 0.04,
    size = 1,
    emissive = false
  ) {
    for (let i = 0; i < n; i++) {
      const a = Math.random() * Math.PI * 2;
      const s = speed * (0.3 + Math.random() * 0.7);
      const life = 16 + Math.random() * 20;
      this.particles.push({
        x,
        y,
        vx: Math.cos(a) * s,
        vy: Math.sin(a) * s - (grav > 0 ? 0.5 : 0),
        life,
        max: life,
        color,
        size,
        grav,
        emissive,
      });
    }
    if (this.particles.length > 300) this.particles.splice(0, this.particles.length - 300);
  }

  private spawnText(x: number, y: number, text: string, color: string, big = false) {
    this.texts.push({ x, y, vy: -0.38, text, color, life: 44, maxLife: 44, big });
    if (this.texts.length > 35) this.texts.shift();
  }

  private updateParticles() {
    const arr = this.particles;
    let write = 0;
    for (let i = 0; i < arr.length; i++) {
      const q = arr[i];
      q.x += q.vx;
      q.y += q.vy;
      q.vy += q.grav;
      q.vx *= q.drag ?? 0.96;
      q.life--;
      if (q.life > 0) arr[write++] = q;
    }
    arr.length = write;
  }

  private updateTexts() {
    const arr = this.texts;
    let write = 0;
    for (let i = 0; i < arr.length; i++) {
      const t = arr[i];
      t.y += t.vy;
      t.vy *= 0.96;
      t.life--;
      if (t.life > 0) arr[write++] = t;
    }
    arr.length = write;
  }

  private updateRings() {
    const arr = this.rings;
    let write = 0;
    for (let i = 0; i < arr.length; i++) {
      const r = arr[i];
      r.life--;
      if (r.life > 0) {
        r.r = r.maxR * (1 - r.life / r.maxLife);
        arr[write++] = r;
      }
    }
    arr.length = write;
  }

  /** Scarf physics: each point drifts back-and-down and is leashed to the one before it. */
  private updateScarf() {
    const p = this.p;
    const N = 6;
    const SEG = 1;
    const ax0 = p.facing > 0 ? p.x + 0.5 : p.x + p.w - 0.5; // back of the neck
    const ay0 = p.y + 4.5;
    if (p.scarf.length !== N) {
      p.scarf = Array.from({ length: N }, (_, i) => ({ x: ax0 - p.facing * i * 0.6, y: ay0 + i * 0.8 }));
    }
    const s = p.scarf;
    s[0].x = ax0;
    s[0].y = ay0;
    const speed = p.state === 'dash' ? 1 : Math.min(1, Math.hypot(p.vx, p.vy) / 2.2);
    for (let i = 1; i < N; i++) {
      const a = s[i - 1];
      const b = s[i];
      // settles behind the shoulders at rest, streams and flutters when moving
      b.x += -p.facing * 0.2 + Math.sin(this.frame * 0.27 + i * 1.3) * 0.18 * speed;
      b.y += 0.24 - speed * 0.12 + Math.cos(this.frame * 0.33 + i * 1.9) * 0.16 * speed + Math.sin(this.frame * 0.045 + i) * 0.03;
      const dx = b.x - a.x;
      const dy = b.y - a.y;
      const d = Math.hypot(dx, dy) || 0.001;
      if (d > SEG) {
        b.x = a.x + (dx / d) * SEG;
        b.y = a.y + (dy / d) * SEG;
      }
    }
  }

  private updateCamera() {
    const p = this.p;
    const maxX = Math.max(0, this.lw * TILE - VIEW_W);
    const maxY = Math.max(0, this.lh * TILE - VIEW_H);
    // Follow the hero's true sub-pixel position (x + remainder) so the camera glides at a
    // constant speed instead of inheriting the 2,2,3,2... pixel stepping of the sprite.
    const pcx = p.x + p.rx + p.w / 2;
    const pcy = p.y + p.ry + p.h / 2;
    const smooth = this.settings.smoothCam;

    // Calm, grounded lookahead: subtle facing bias without whipping or rubber-banding.
    const evx = p.state === 'dash' ? p.dirX : p.vx;
    const evy = p.state === 'dash' ? p.dirY : p.vy;
    const dashBoost = p.state === 'dash' ? 1.15 : 1;
    const wantX = clamp(p.facing * 4 + evx * 1.35, -10, 10) * dashBoost;
    const wantY = clamp(evy * 0.85, -3.5, 6.5) + 2;
    const lk = smooth ? CAM.lookRate : 1;
    this.camLookX += (wantX - this.camLookX) * lk;
    this.camLookY += (wantY - this.camLookY) * (smooth ? Math.min(0.45, CAM.lookRate * 1.4) : 1);

    // Landing dip impulse decays promptly so the view stays planted
    this.camDip *= 0.72;
    if (Math.abs(this.camDip) < 0.06) this.camDip = 0;

    let tx = pcx - VIEW_W / 2 + this.camLookX;
    let ty = pcy - VIEW_H / 2 + this.camLookY + this.camDip + this.camPeekY;

    // Tiny vertical deadzone while walking on flat ground (skipped when peeking)
    if (
      smooth &&
      !this.camTransition &&
      p.onGround &&
      p.state !== 'dash' &&
      Math.abs(this.camPeekY) < 0.2 &&
      Math.abs(pcy + 2 - (this.camY + VIEW_H / 2)) < CAM.groundDeadzone
    ) {
      ty = this.camY + this.camDip;
    }

    // Single-room camera clamping: keeps the viewport strictly framed inside the active room
    // so nearby unentered chambers and bosses are never shown side-by-side on one screen.
    let minCamX = 0;
    let maxCamX = maxX;
    let minCamY = 0;
    let maxCamY = maxY;
    // On Depth 0 (surface camp), smoothly keep the starry twilight horizon framed in the lower
    // third until the player peeks down, enters the sunken cave, or drops into an underground cellar.
    if (this.hasOpenSky && maxY > 44) {
      const cellarT = clamp((pcy - 157) / 26, 0, 1);
      const caveT = clamp((pcx - 56 * TILE) / (12 * TILE), 0, 1);
      const peekT = clamp((this.camPeekY - 3) / 16, 0, 1);
      const openT = Math.max(cellarT, caveT, peekT);
      maxCamY = 44 + (maxY - 44) * openT;
    }
    if (this.settings.roomCam && this.activeRoomId >= 0) {
      const rm = this.floor.rooms[this.activeRoomId];
      if (rm) {
        const rx0 = rm.tx * TILE;
        const ry0 = rm.ty * TILE;
        const rwPx = rm.tw * TILE;
        const rhPx = rm.th * TILE;
        if (rwPx >= VIEW_W) {
          minCamX = rx0;
          maxCamX = rx0 + rwPx - VIEW_W;
        } else {
          minCamX = maxCamX = clamp(rx0 + (rwPx - VIEW_W) * 0.5, 0, maxX);
        }
        if (rhPx >= VIEW_H) {
          minCamY = ry0;
          maxCamY = ry0 + rhPx - VIEW_H;
        } else {
          minCamY = maxCamY = clamp(ry0 + (rhPx - VIEW_H) * 0.5, 0, maxY);
        }
      }
    }

    const cx = clamp(tx, minCamX, maxCamX);
    const cy = clamp(ty, minCamY, maxCamY);

    if (this.snapCam) {
      this.camX = cx;
      this.camY = cy;
      this.camLookX = wantX;
      this.camLookY = wantY;
      this.snapCam = false;
      this.camTransition = false;
      return;
    }

    // Steady, deliberate glide when crossing a doorway into a neighboring chamber
    if (this.camTransition) {
      const dx = cx - this.camX;
      const dy = cy - this.camY;
      if (Math.abs(dx) < 0.8 && Math.abs(dy) < 0.8) {
        this.camX = cx;
        this.camY = cy;
        this.camTransition = false;
      } else {
        const stepX = Math.abs(dx) < 1.2 ? dx : Math.sign(dx) * Math.max(1.2, Math.abs(dx) * 0.17);
        const stepY = Math.abs(dy) < 1.2 ? dy : Math.sign(dy) * Math.max(1.2, Math.abs(dy) * 0.17);
        this.camX += stepX;
        this.camY += stepY;
      }
      return;
    }

    if (!smooth) {
      // Locked direct follow when smooth camera is toggled off
      this.camX = cx;
      this.camY = cy;
      return;
    }
    // Firm, grounded follow: immediate response, tiny max lag, zero rubber-band float.
    let dx = cx - this.camX;
    let dy = cy - this.camY;
    const kx = clamp(Math.abs(dx) * 0.1 + CAM.followBaseX, CAM.followBaseX, 0.78);
    const ky = clamp(Math.abs(dy) * 0.09 + CAM.followBaseY, CAM.followBaseY, 0.75);
    this.camX += dx * kx;
    this.camY += dy * ky;
    const LAG_X = CAM.maxLagX;
    const LAG_Y = CAM.maxLagY;
    dx = cx - this.camX;
    dy = cy - this.camY;
    if (Math.abs(dx) > LAG_X) this.camX = cx - Math.sign(dx) * LAG_X;
    if (Math.abs(dy) > LAG_Y) this.camY = cy - Math.sign(dy) * LAG_Y;
  }

  // ----- Ambient World Dressing ---------------------------------------------

  private nearTorch(x: number, y: number, r: number): boolean {
    const r2 = r * r;
    for (let i = 0; i < this.torches.length; i++) {
      const t = this.torches[i];
      const dx = t.x - x;
      const dy = t.y - y;
      if (dx * dx + dy * dy < r2) return true;
    }
    return false;
  }

  /** Purely visual micro-details scattered lovingly over floors, ceilings, corners & walls. */
  private buildDecor() {
    this.decor = [];
    this.emissiveDecor = [];
    const surface = this.floor.depth === 0;
    const biome = this.floor.theme.id;
    const ownerOf = (tx: number, ty: number) =>
      tx >= 0 && tx < this.lw && ty >= 0 && ty < this.lh ? this.secretTileOwner[ty * this.lw + tx] : -1;

    for (let ty = 1; ty < this.lh - 1; ty++) {
      for (let tx = 1; tx < this.lw - 1; tx++) {
        const ch = this.grid[ty][tx];
        const wx = tx * TILE;
        const wy = ty * TILE;
        const h = hash(tx * 7 + 3, ty * 13 + 5);
        const h2 = hash(tx * 19 + 1, ty * 23 + 11);
        const seed = hash(tx * 3 + 11, ty * 5 + 7) * 100;

        // Drape subtle mossy vines just beside illusory 'h' stone entrances as an organic tell!
        if (ch === 'h' && this.grid[ty - 1][tx] === '#') {
          const rightOpen = this.grid[ty][tx + 1] === '.';
          const leftOpen = this.grid[ty][tx - 1] === '.';
          if (rightOpen) this.decor.push({ x: (tx + 1) * TILE - 3, y: wy, kind: 'vine', seed: 73, secretId: ownerOf(tx + 1, ty) });
          if (leftOpen) this.decor.push({ x: (tx - 1) * TILE + 2, y: wy, kind: 'vine', seed: 84, secretId: ownerOf(tx - 1, ty) });
        }

        if (ch !== '#' && ch !== 'D') continue;
        const above = this.grid[ty - 1][tx];
        const below = this.grid[ty + 1][tx];
        const left = this.grid[ty][tx - 1];
        const right = this.grid[ty][tx + 1];

        // ---- Floor top micro-details ----
        if (above === '.') {
          const sid = ownerOf(tx, ty - 1);
          const srKind = sid >= 0 ? this.secretRooms[sid]?.kind : undefined;
          const openSky = surface && (this.backwall[ty - 1]?.[tx] ?? '.') === '.';
          if (openSky) {
            if (h < 0.44) this.decor.push({ x: wx, y: wy, kind: 'grass', seed, secretId: sid });
            else if (h < 0.62) this.decor.push({ x: wx, y: wy, kind: 'clover', seed, secretId: sid });
            else if (h < 0.78) this.decor.push({ x: wx, y: wy, kind: 'flower', seed, secretId: sid });
            else if (h < 0.86) this.decor.push({ x: wx, y: wy, kind: 'pebble', seed, secretId: sid });
          } else if (srKind === 'geode' && h < 0.42) {
            const d: Decor = { x: wx, y: wy, kind: 'crystal', seed, secretId: sid };
            this.decor.push(d);
            this.emissiveDecor.push(d);
          } else if (ch === '#') {
            if (biome === 'biolume' && h < 0.1) {
              const d: Decor = { x: wx, y: wy, kind: 'crystal', seed, secretId: sid };
              this.decor.push(d);
              this.emissiveDecor.push(d);
            } else if (biome === 'obsidian' && h < 0.065) {
              const d: Decor = { x: wx, y: wy, kind: 'vent', seed, secretId: sid };
              this.decor.push(d);
              this.emissiveDecor.push(d);
            } else if ((biome === 'moss' || biome === 'biolume' || biome === 'outpost') && h >= 0.1 && h < 0.165) {
              this.decor.push({ x: wx, y: wy, kind: 'puddle', seed, secretId: sid });
            } else if (h >= 0.165 && h < 0.25) {
              this.decor.push({ x: wx, y: wy, kind: 'stalagmite', seed, secretId: sid });
            } else if ((biome === 'catacombs' || srKind === 'crypt') && h >= 0.25 && h < 0.36) {
              this.decor.push({ x: wx, y: wy, kind: 'bones', seed, secretId: sid });
            } else if (h >= 0.78) {
              this.decor.push({ x: wx, y: wy, kind: 'pebble', seed, secretId: sid });
            }
          } else if (ch === 'D') {
            if (h < 0.09 || (srKind === 'crypt' && h < 0.25)) {
              this.decor.push({ x: wx, y: wy, kind: 'bones', seed, secretId: sid });
            } else if (h < 0.15) {
              this.decor.push({ x: wx, y: wy, kind: 'pebble', seed, secretId: sid });
            } else if (h > 0.93 && biome !== 'obsidian') {
              this.decor.push({ x: wx, y: wy, kind: 'puddle', seed, secretId: sid });
            }
          }
        }

        // ---- Ceiling hanging micro-details ----
        if (below === '.') {
          const sid = ownerOf(tx, ty + 1);
          const openSky = surface && (this.backwall[ty + 1]?.[tx] ?? '.') === '.';
          if (ch === '#') {
            if ((biome === 'moss' || biome === 'outpost') && h < 0.13) {
              this.decor.push({ x: wx, y: wy + TILE, kind: 'vine', seed, secretId: sid });
            } else if ((biome === 'moss' || biome === 'outpost') && !openSky && h >= 0.13 && h < 0.2) {
              this.decor.push({ x: wx, y: wy + TILE, kind: 'root', seed, secretId: sid });
            } else if (biome === 'biolume' && h < 0.12) {
              const d: Decor = { x: wx, y: wy + TILE, kind: 'glowthread', seed, secretId: sid };
              this.decor.push(d);
              this.emissiveDecor.push(d);
            } else if (h > 0.8) {
              this.decor.push({ x: wx, y: wy + TILE, kind: 'stalactite', seed, secretId: sid });
            }
          } else if (ch === 'D' && h < 0.1 && this.grid[ty + 2]?.[tx] === '.') {
            this.decor.push({ x: wx, y: wy + TILE, kind: 'chain', seed, secretId: sid });
          }

          // Corner cobwebs nestled softly where ceilings meet vertical walls
          const belowLeft = this.grid[ty + 1]?.[tx - 1];
          const belowRight = this.grid[ty + 1]?.[tx + 1];
          if (!openSky) {
            if ((belowLeft === '#' || belowLeft === 'D') && h2 < 0.55) {
              this.decor.push({ x: wx, y: wy + TILE, kind: 'cobweb', seed, side: -1, secretId: sid });
            } else if ((belowRight === '#' || belowRight === 'D') && h2 < 0.55) {
              this.decor.push({ x: wx, y: wy + TILE, kind: 'cobweb', seed, side: 1, secretId: sid });
            }
          }
        }

        // ---- Vertical wall shelf fungi / bracket mushrooms ----
        if (ch === '#' && (biome === 'moss' || biome === 'biolume' || biome === 'outpost')) {
          if (right === '.' && h2 > 0.91 && !(surface && (this.backwall[ty]?.[tx + 1] ?? '.') === '.')) {
            const d: Decor = { x: wx + TILE, y: wy, kind: 'fungus', seed, side: 1, secretId: ownerOf(tx + 1, ty) };
            this.decor.push(d);
            if (biome === 'biolume') this.emissiveDecor.push(d);
          } else if (left === '.' && h2 < 0.08 && !(surface && (this.backwall[ty]?.[tx - 1] ?? '.') === '.')) {
            const d: Decor = { x: wx, y: wy, kind: 'fungus', seed, side: -1, secretId: ownerOf(tx - 1, ty) };
            this.decor.push(d);
            if (biome === 'biolume') this.emissiveDecor.push(d);
          }
        }
      }
    }
  }

  private buildCrittersAndDrips() {
    this.critters = [];
    this.drips = [];
    const biome = this.floor.theme.id;
    const ownerOf = (tx: number, ty: number) =>
      tx >= 0 && tx < this.lw && ty >= 0 && ty < this.lh ? this.secretTileOwner[ty * this.lw + tx] : -1;

    // 1. Dripping water from a subset of ceiling stalactites (damp biomes)
    if (biome !== 'obsidian') {
      for (let i = 0; i < this.decor.length; i++) {
        const d = this.decor[i];
        if (d.kind !== 'stalactite') continue;
        if (hash(d.x, d.y + 41) > 0.24) continue;
        const len = 2 + Math.floor(d.seed % 4);
        const startY = d.y + len + 1;
        this.drips.push({
          x: d.x + 3,
          y: startY,
          startY,
          vy: 0,
          wait: Math.floor(hash(d.x + 9, d.y) * 200) + 40,
          seed: d.seed,
          roomId: this.roomIdAtWorld(d.x + 3, startY),
          secretId: d.secretId ?? -1,
        });
        if (this.drips.length >= 64) break;
      }
    }

    // 2. Depth 0 surface fireflies + perched watchtower crow + cellar mice!
    if (this.floor.depth === 0) {
      for (let i = 0; i < 8; i++) {
        const fx = (11 + i * 4.6) * TILE;
        const fy = (14 + hash(i, 7) * 5) * TILE;
        this.critters.push({
          kind: 'firefly',
          x: fx,
          y: fy,
          vx: 0,
          vy: 0,
          homeX: fx,
          homeY: fy,
          dir: 1,
          phase: i * 1.4,
          timer: 0,
          scared: 0,
          color: i % 3 === 0 ? '#a8ff9e' : '#ffe680',
          roomId: -1,
          secretId: -1,
        });
      }
      // Perched twilight crow on upper watchtower rail (subtle wink, hops aside if startled!)
      this.critters.push({
        kind: 'crow',
        x: 10 * TILE + 2,
        y: 13 * TILE,
        vx: 0,
        vy: 0,
        homeX: 10 * TILE + 2,
        homeY: 13 * TILE,
        dir: 1,
        phase: 0,
        timer: 80,
        scared: 0,
        color: '#222034',
        roomId: -1,
        secretId: -1,
      });
    }

    // 3. Torch-orbiting tiny cave moths around select static torches
    for (let i = 0; i < this.staticTorches.length; i++) {
      if (i % 2 !== 0) continue;
      const st = this.staticTorches[i];
      this.critters.push({
        kind: 'moth',
        x: st.x + 4,
        y: st.y - 2,
        vx: 0,
        vy: 0,
        homeX: st.x,
        homeY: st.y - 2,
        dir: 1,
        phase: st.seed,
        timer: 0,
        scared: 0,
        color: '#e8dcc5',
        roomId: st.roomId,
        secretId: ownerOf(st.x >> 3, st.y >> 3),
      });
      if (this.critters.length > 26) break;
    }

    // 4. Tiny scuttling beetles & skittish cellar/crypt mice on floors
    for (let i = 0; i < this.secretRooms.length; i++) {
      const sr = this.secretRooms[i];
      if (sr.kind === 'smuggler' || sr.kind === 'crypt' || sr.kind === 'miner') {
        const mx = (sr.tx + Math.floor(sr.tw * 0.5)) * TILE;
        const my = (sr.ty + sr.th) * TILE;
        this.critters.push({
          kind: 'mouse',
          x: mx,
          y: my,
          vx: 0,
          vy: 0,
          homeX: mx,
          homeY: my,
          dir: i % 2 === 0 ? 1 : -1,
          phase: i * 2.3,
          timer: 40 + (i * 19) % 60,
          scared: 0,
          color: '#736d82',
          roomId: sr.roomId,
          secretId: sr.id,
        });
      } else if (sr.kind === 'geode') {
        const fx = (sr.tx + sr.tw * 0.5) * TILE;
        const fy = (sr.ty + sr.th * 0.5) * TILE;
        this.critters.push({
          kind: 'firefly',
          x: fx,
          y: fy,
          vx: 0,
          vy: 0,
          homeX: fx,
          homeY: fy,
          dir: 1,
          phase: i * 1.9,
          timer: 0,
          scared: 0,
          color: this.floor.theme.shroomGlow.hex,
          roomId: sr.roomId,
          secretId: sr.id,
        });
      }
    }

    // Scatter harmless cave beetles across normal cavern pebbles
    let beetles = 0;
    for (let i = 0; i < this.decor.length && beetles < 14; i++) {
      const d = this.decor[i];
      if (d.kind !== 'pebble' || (d.secretId ?? -1) >= 0) continue;
      if (hash(d.x + 5, d.y + 13) > 0.16) continue;
      beetles++;
      this.critters.push({
        kind: 'beetle',
        x: d.x + 3,
        y: d.y,
        vx: 0,
        vy: 0,
        homeX: d.x + 3,
        homeY: d.y,
        dir: beetles % 2 === 0 ? 1 : -1,
        phase: d.seed,
        timer: 30 + (beetles * 23) % 90,
        scared: 0,
        color: biome === 'biolume' ? '#4df0ff' : biome === 'obsidian' ? '#ff8533' : '#585c75',
        roomId: this.roomIdAtWorld(d.x + 3, d.y - 2),
        secretId: -1,
      });
    }
  }

  private updateDrips() {
    const x0 = this.camX - 24;
    const x1 = this.camX + VIEW_W + 24;
    const y0 = this.camY - 40;
    const y1 = this.camY + VIEW_H + 24;
    for (let i = 0; i < this.drips.length; i++) {
      const dr = this.drips[i];
      if (dr.x < x0 || dr.x > x1 || dr.startY < y0 || dr.startY > y1) continue;
      if (this.activeRoomId >= 0 && dr.roomId >= 0 && this.roomAlpha[dr.roomId] <= 0.1) continue;
      if (dr.secretId >= 0 && this.secretAlpha[dr.secretId] <= 0.1) continue;
      if (dr.wait > 0) {
        dr.wait--;
        continue;
      }
      dr.vy = Math.min(2.6, dr.vy + 0.085);
      dr.y += dr.vy;
      const tx = dr.x >> 3;
      const ty = dr.y >> 3;
      const ch = this.tileAt(tx, ty);
      if (this.tileSolidFull(tx, ty) || ch === '=' || dr.y - dr.startY > 140) {
        const hitY = ty * TILE;
        const dropCol = this.floor.theme.id === 'biolume' ? '#8ef7ff' : '#8ec4e6';
        this.particles.push({
          x: dr.x - 1,
          y: hitY - 1,
          vx: -0.35,
          vy: -0.5,
          life: 10,
          max: 10,
          color: dropCol,
          size: 1,
          grav: 0.09,
        });
        this.particles.push({
          x: dr.x + 1,
          y: hitY - 1,
          vx: 0.35,
          vy: -0.5,
          life: 10,
          max: 10,
          color: dropCol,
          size: 1,
          grav: 0.09,
        });
        dr.y = dr.startY;
        dr.vy = 0;
        dr.wait = 110 + Math.floor(Math.random() * 190);
      }
    }
  }

  private drawDrips(ctx: CanvasRenderingContext2D) {
    const col = this.floor.theme.id === 'biolume' ? '#8ef7ff' : '#8ec4e6';
    for (let i = 0; i < this.drips.length; i++) {
      const dr = this.drips[i];
      if (this.activeRoomId >= 0 && dr.roomId >= 0 && this.roomAlpha[dr.roomId] <= 0.1) continue;
      if (dr.secretId >= 0 && this.secretAlpha[dr.secretId] <= 0.1) continue;
      if (dr.x < this.camX - 4 || dr.x > this.camX + VIEW_W + 4) continue;
      if (dr.wait > 0) {
        // Tiny bead swelling right before dropping
        if (dr.wait < 18) {
          ctx.fillStyle = col;
          ctx.globalAlpha = 0.65;
          ctx.fillRect(dr.x, dr.startY - 1, 1, 1);
        }
        continue;
      }
      ctx.fillStyle = col;
      ctx.globalAlpha = 0.78;
      ctx.fillRect(Math.round(dr.x), Math.round(dr.y), 1, dr.vy > 1.3 ? 2 : 1);
    }
    ctx.globalAlpha = 1;
  }

  private updateCritters() {
    const pcx = this.p.x + this.p.w * 0.5;
    const pcy = this.p.y + this.p.h * 0.5;
    const x0 = this.camX - 36;
    const x1 = this.camX + VIEW_W + 36;
    const y0 = this.camY - 36;
    const y1 = this.camY + VIEW_H + 36;

    for (let i = 0; i < this.critters.length; i++) {
      const c = this.critters[i];
      if (c.homeX < x0 || c.homeX > x1 || c.homeY < y0 || c.homeY > y1) continue;
      if (this.activeRoomId >= 0 && c.roomId >= 0 && this.roomAlpha[c.roomId] <= 0.05) continue;
      if (c.secretId >= 0 && this.secretAlpha[c.secretId] <= 0.05) continue;

      if (c.kind === 'firefly') {
        c.phase += 0.035;
        c.x = c.homeX + Math.sin(c.phase * 0.9) * 14 + Math.cos(c.phase * 0.37) * 6;
        c.y = c.homeY + Math.cos(c.phase * 1.15) * 7;
      } else if (c.kind === 'moth') {
        c.phase += 0.095;
        c.x = c.homeX + Math.sin(c.phase) * 7;
        c.y = c.homeY + Math.sin(c.phase * 2.1) * 3.5;
      } else if (c.kind === 'beetle' || c.kind === 'mouse') {
        const dx = c.x - pcx;
        const dy = c.y - pcy;
        const dist = Math.hypot(dx, dy);
        if (dist < (c.kind === 'mouse' ? 36 : 22) && Math.abs(dy) < 18) {
          c.scared = 45;
          c.dir = dx >= 0 ? 1 : -1;
        } else if (c.scared > 0) {
          c.scared--;
        }
        c.timer--;
        if (c.scared > 0) {
          const spd = c.kind === 'mouse' ? 0.95 : 0.48;
          const nx = c.x + c.dir * spd;
          const floorTx = Math.floor(nx / TILE);
          const floorTy = Math.floor(c.y / TILE);
          const wallTx = Math.floor((nx + c.dir * 2) / TILE);
          if (
            (this.tileSolidFull(floorTx, floorTy) || this.tileAt(floorTx, floorTy) === '=') &&
            !this.tileSolidFull(wallTx, floorTy - 1) &&
            Math.abs(nx - c.homeX) < 42
          ) {
            c.x = nx;
          } else {
            c.dir = -c.dir;
          }
        } else if (c.timer <= 0) {
          c.timer = 45 + Math.floor(Math.random() * 85);
          if (Math.random() < 0.45) c.dir = Math.random() < 0.5 ? -1 : 1;
          c.vx = Math.random() < 0.55 ? c.dir * (c.kind === 'mouse' ? 0.28 : 0.16) : 0;
        } else if (c.vx !== 0) {
          const nx = c.x + c.vx;
          const floorTx = Math.floor(nx / TILE);
          const floorTy = Math.floor(c.y / TILE);
          if (
            this.tileSolidFull(floorTx, floorTy) &&
            !this.tileSolidFull(floorTx, floorTy - 1) &&
            Math.abs(nx - c.homeX) < 22
          ) {
            c.x = nx;
          } else {
            c.vx = 0;
            c.dir = -c.dir;
          }
        }
      } else if (c.kind === 'crow') {
        if (c.scared === 0) {
          c.dir = pcx >= c.x ? 1 : -1;
          if (Math.hypot(pcx - c.x, pcy - c.y) < 18) {
            c.scared = 1;
            c.vx = 0.7;
            c.vy = -1.1;
          }
        } else if (c.scared === 1) {
          c.x += c.vx;
          c.y += c.vy;
          c.vy -= 0.015;
          if (c.y < -20) c.scared = 2;
        }
      }
    }
  }

  private drawCritters(ctx: CanvasRenderingContext2D, emissiveOnly: boolean) {
    for (let i = 0; i < this.critters.length; i++) {
      const c = this.critters[i];
      if (c.scared === 2) continue;
      if (this.activeRoomId >= 0 && c.roomId >= 0 && this.roomAlpha[c.roomId] <= 0.08) continue;
      if (c.secretId >= 0 && this.secretAlpha[c.secretId] <= 0.1) continue;
      const rx = Math.round(c.x);
      const ry = Math.round(c.y);
      if (rx < this.camX - 8 || rx > this.camX + VIEW_W + 8 || ry < this.camY - 8 || ry > this.camY + VIEW_H + 8) continue;

      if (c.kind === 'firefly') {
        if (!emissiveOnly) continue;
        const pulse = 0.35 + 0.65 * (0.5 + 0.5 * Math.sin(this.frame * 0.1 + c.phase * 2));
        ctx.globalAlpha = pulse * 0.9;
        ctx.fillStyle = c.color;
        ctx.fillRect(rx, ry, 1, 1);
        ctx.globalAlpha = pulse * 0.22;
        ctx.fillRect(rx - 1, ry, 3, 1);
        ctx.fillRect(rx, ry - 1, 1, 3);
      } else if (c.kind === 'moth') {
        if (emissiveOnly) continue;
        const flap = ((this.frame >> 1) + i) & 1;
        ctx.fillStyle = c.color;
        ctx.fillRect(rx, ry, flap ? 2 : 1, 1);
      } else if (c.kind === 'beetle') {
        if (emissiveOnly) {
          if (this.floor.theme.id === 'biolume') {
            ctx.fillStyle = '#4df0ff';
            ctx.globalAlpha = 0.65;
            ctx.fillRect(rx, ry - 1, 1, 1);
          }
          continue;
        }
        ctx.fillStyle = c.color;
        ctx.fillRect(rx, ry - 1, 2, 1);
      } else if (c.kind === 'mouse') {
        if (emissiveOnly) continue;
        ctx.fillStyle = c.color;
        ctx.fillRect(rx - 1, ry - 2, 3, 2);
        ctx.fillStyle = '#f2a6b8';
        ctx.fillRect(c.dir > 0 ? rx + 2 : rx - 2, ry - 1, 1, 1); // tiny nose
        ctx.fillRect(c.dir > 0 ? rx - 2 : rx + 2, ry - 1, 1, 1); // tiny tail
      } else if (c.kind === 'crow') {
        if (emissiveOnly) continue;
        const blink = (this.frame + 17) % 150 < 6;
        const fly = c.scared === 1;
        const wing = ((this.frame >> 2) & 1) !== 0;
        ctx.fillStyle = '#1b1a2b';
        ctx.fillRect(rx, ry - 4, 4, 3);
        ctx.fillRect(c.dir > 0 ? rx + 2 : rx, ry - 5, 2, 2);
        if (fly) {
          ctx.fillRect(rx - 2, ry - (wing ? 6 : 3), 8, 1);
        } else {
          ctx.fillStyle = '#5c4d3d';
          ctx.fillRect(rx + 1, ry - 1, 1, 1);
          ctx.fillRect(rx + 3, ry - 1, 1, 1);
        }
        ctx.fillStyle = '#d9a441';
        ctx.fillRect(c.dir > 0 ? rx + 4 : rx - 1, ry - 4, 1, 1); // beak
        if (!blink) {
          ctx.fillStyle = '#ffffff';
          ctx.fillRect(c.dir > 0 ? rx + 3 : rx, ry - 5, 1, 1);
        }
      }
    }
    ctx.globalAlpha = 1;
  }

  private drawDecor(ctx: CanvasRenderingContext2D, emissiveOnly = false) {
    const list = emissiveOnly ? this.emissiveDecor : this.decor;
    if (list.length === 0) return;
    const th = this.floor.theme;
    const x0 = this.camX - 12;
    const x1 = this.camX + VIEW_W + 12;
    const y0 = this.camY - 22;
    const y1 = this.camY + VIEW_H + 12;
    const hasRooms = this.activeRoomId >= 0;
    const pl = this.p;
    const alive = pl.state !== 'dead';
    const pcx = pl.x + pl.w / 2;
    const feet = pl.y + pl.h;
    const pdir = Math.abs(pl.vx) > 0.25 ? Math.sign(pl.vx) : 0;
    const brush = (d: Decor, near: boolean, cx: number) => {
      const target = near ? (pdir !== 0 ? pdir : cx >= pcx ? 1 : -1) : 0;
      const cur = d.bend ?? 0;
      const rate = target !== 0 ? 0.4 : 0.12;
      const next = Math.abs(target - cur) < 0.05 ? target : cur + (target - cur) * rate;
      d.bend = next;
      return next > 0.5 ? 1 : next < -0.5 ? -1 : 0;
    };
    const lim = (v: number) => (v > 1 ? 1 : v < -1 ? -1 : v);
    for (let di = 0; di < list.length; di++) {
      const d = list[di];
      if (
        !emissiveOnly &&
        (d.kind === 'stalactite' || d.kind === 'stalagmite' || d.kind === 'pebble' || d.kind === 'bones' || d.kind === 'root')
      ) {
        continue; // baked into tileLayer!
      }
      if (d.torn) continue;
      const x = d.x;
      const y = d.y;
      if (x < x0 || x > x1 || y < y0 || y > y1) continue;
      const sv = this.secretVisById(d.secretId);
      if (sv <= 0.04) continue;
      if (hasRooms && this.roomAlphaAt(x + 4, y - 1) <= (emissiveOnly ? 0.25 : 0.02)) continue;
      if (emissiveOnly && !hasRooms && x >= 67 * TILE && this.p.x < 52 * TILE) continue;
      switch (d.kind) {
        case 'grass': {
          const sway = Math.sin(this.frame * 0.05 + d.seed) > 0.6 ? 1 : 0;
          const b = brush(d, alive && Math.abs(feet - y) <= 3 && Math.abs(pcx - (x + 3)) < 6, x + 3);
          ctx.fillStyle = '#3f8f4e';
          ctx.fillRect(x + 1, y - 1, 1, 1);
          ctx.fillRect(x + 1 + b, y - 2, 1, 1);
          ctx.fillRect(x + 4, y - 1, 1, 1);
          ctx.fillStyle = '#63c46a';
          ctx.fillRect(x + 2, y - 1, 1, 1);
          if (b !== 0) ctx.fillRect(x + 2 + b, y - 2, 1, 1);
          else ctx.fillRect(x + 2 + sway, y - 3, 1, 2);
          ctx.fillRect(x + 5, y - 1, 1, 1);
          ctx.fillRect(x + 5 + b, y - 2, 1, 1);
          break;
        }
        case 'clover': {
          const b = brush(d, alive && Math.abs(feet - y) <= 3 && Math.abs(pcx - (x + 4)) < 5, x + 4);
          ctx.fillStyle = '#2f7a48';
          ctx.fillRect(x + 1 + b, y - 1, 5, 1);
          ctx.fillStyle = '#4fb86a';
          ctx.fillRect(x + 2 + b, y - 2, 1, 1);
          ctx.fillRect(x + 4 + b, y - 2, 1, 1);
          if (d.seed > 65) {
            ctx.fillStyle = '#d8ffe0';
            ctx.fillRect(x + 3 + b, y - 2, 1, 1);
          }
          break;
        }
        case 'flower': {
          const b = brush(d, alive && Math.abs(feet - y) <= 3 && Math.abs(pcx - (x + 3)) < 6, x + 3);
          const dip = b !== 0 ? 1 : 0;
          ctx.fillStyle = '#3f8f4e';
          ctx.fillRect(x + 3, y - 1, 1, 1);
          ctx.fillRect(x + 3 + b, y - 3 + dip, 1, 2 - dip);
          ctx.fillStyle = d.seed > 66 ? '#ffe066' : d.seed > 33 ? '#ff9ec4' : '#9ee3ff';
          ctx.fillRect(x + 2 + b, y - 5 + dip, 3, 2);
          ctx.fillStyle = '#ffffff';
          ctx.fillRect(x + 3 + b, y - 5 + dip, 1, 1);
          break;
        }
        case 'puddle': {
          const shimmer = ((this.frame >> 4) + (d.seed | 0)) % 5 === 0;
          ctx.fillStyle = th.id === 'biolume' ? '#2c7e96' : '#3a5d7d';
          ctx.fillRect(x + 1, y - 1, 6, 1);
          ctx.fillStyle = th.id === 'biolume' ? '#8ef7ff' : '#9cc8e8';
          ctx.fillRect(x + 2 + (shimmer ? 2 : 0), y - 1, 2, 1);
          break;
        }
        case 'cobweb': {
          const s = d.side ?? -1;
          ctx.globalAlpha = 0.42 * sv;
          ctx.fillStyle = '#d4cfe3';
          if (s < 0) {
            ctx.fillRect(x, y, 6, 1);
            ctx.fillRect(x, y + 1, 1, 5);
            ctx.fillRect(x + 1, y + 1, 1, 1);
            ctx.fillRect(x + 2, y + 2, 1, 1);
            ctx.fillRect(x + 3, y + 1, 1, 1);
            ctx.fillRect(x + 1, y + 3, 1, 1);
          } else {
            ctx.fillRect(x + 2, y, 6, 1);
            ctx.fillRect(x + 7, y + 1, 1, 5);
            ctx.fillRect(x + 6, y + 1, 1, 1);
            ctx.fillRect(x + 5, y + 2, 1, 1);
            ctx.fillRect(x + 4, y + 1, 1, 1);
            ctx.fillRect(x + 6, y + 3, 1, 1);
          }
          ctx.globalAlpha = 1;
          break;
        }
        case 'chain': {
          const len = 7 + Math.floor(d.seed % 9);
          const sway = Math.sin(this.frame * 0.03 + d.seed) > 0.6 ? 1 : 0;
          const b = brush(d, alive && Math.abs(pcx - (x + 3)) < 5 && pl.y < y + len && feet > y + 2, x + 3);
          const mid = lim(sway + b);
          for (let i = 0; i < len; i++) {
            const ox = i > 6 ? mid : i > 3 ? (b !== 0 ? b : 0) : 0;
            ctx.fillStyle = (i & 1) === 0 ? '#5d657a' : '#353a4a';
            ctx.fillRect(x + 3 + ox, y + i, (i & 1) === 0 ? 2 : 1, 1);
          }
          break;
        }
        case 'fungus': {
          const s = d.side ?? 1;
          const cap = th.id === 'biolume' ? th.shroomGlow.hex : '#c98a55';
          const hi = th.id === 'biolume' ? '#ffffff' : '#f0c692';
          if (emissiveOnly) {
            ctx.globalAlpha = (0.45 + 0.35 * Math.sin(this.frame * 0.07 + d.seed)) * sv;
            ctx.fillStyle = cap;
            ctx.fillRect(s > 0 ? x : x - 3, y + 2, 3, 1);
            ctx.fillRect(s > 0 ? x : x - 2, y + 5, 2, 1);
            ctx.globalAlpha = 1;
          } else {
            ctx.fillStyle = cap;
            ctx.fillRect(s > 0 ? x : x - 3, y + 2, 3, 1);
            ctx.fillRect(s > 0 ? x : x - 2, y + 5, 2, 1);
            ctx.fillStyle = hi;
            ctx.fillRect(s > 0 ? x + 1 : x - 2, y + 2, 1, 1);
          }
          break;
        }
        case 'glowthread': {
          const len = 5 + Math.floor(d.seed % 7);
          ctx.globalAlpha = (0.35 + 0.35 * Math.sin(this.frame * 0.07 + d.seed)) * sv;
          ctx.fillStyle = '#4df0ff';
          ctx.fillRect(x + 3, y, 1, len);
          ctx.globalAlpha = 0.85 * sv;
          ctx.fillStyle = '#d6ffff';
          ctx.fillRect(x + 3, y + len, 1, 1);
          ctx.globalAlpha = 1;
          break;
        }
        case 'vine': {
          const sway = Math.sin(this.frame * 0.04 + d.seed) > 0.5 ? 1 : 0;
          const len = 5 + Math.floor(d.seed % 6);
          const b = brush(d, alive && Math.abs(pcx - (x + 3)) < 5 && pl.y < y + len && feet > y + 2, x + 3);
          const mid = lim(sway + b);
          const tip = mid + (len > 5 ? b : 0);
          ctx.fillStyle = '#2f7a48';
          for (let i = 0; i < len; i++) ctx.fillRect(x + 3 + (i > 4 ? tip : i > 2 ? mid : 0), y + i, 1, 1);
          ctx.fillStyle = '#4fb86a';
          ctx.fillRect(x + 4, y + 1, 1, 1);
          ctx.fillRect(x + 2 + mid, y + 3, 1, 1);
          ctx.fillRect(x + 4 + (len - 1 > 4 ? tip : mid), y + len - 1, 1, 1);
          break;
        }
        case 'crystal': {
          ctx.globalAlpha = (0.6 + 0.4 * Math.sin(this.frame * 0.08 + d.seed)) * sv;
          ctx.fillStyle = th.shroomGlow.hex;
          ctx.fillRect(x + 3, y - 4, 2, 4);
          ctx.fillRect(x + 2, y - 2, 1, 2);
          ctx.fillRect(x + 5, y - 3, 1, 3);
          ctx.globalAlpha = sv;
          ctx.fillStyle = '#ffffff';
          ctx.fillRect(x + 3, y - 4, 1, 1);
          break;
        }
        case 'vent': {
          ctx.globalAlpha = sv;
          ctx.fillStyle = '#1a0a0f';
          ctx.fillRect(x + 1, y - 1, 6, 1);
          ctx.fillStyle = '#ff6a1f';
          ctx.fillRect(x + 2, y - 1, 4, 1);
          ctx.fillStyle = '#ffd24c';
          ctx.fillRect(x + 3, y - 1, 2, 1);
          break;
        }
      }
    }
    ctx.globalAlpha = 1;
  }

  private makeMote(): Mote {
    const id = this.floor.theme.id;
    const r = Math.random();
    const life = 180 + Math.random() * 360;
    const base = {
      x: this.camX + Math.random() * VIEW_W,
      y: this.camY + Math.random() * VIEW_H,
      life,
      max: life,
      phase: Math.random() * 6.28,
    };
    if (id === 'obsidian' && r < 0.6) {
      return { ...base, vx: (Math.random() - 0.5) * 0.15, vy: -0.25 - Math.random() * 0.3, color: r < 0.3 ? '#ffd24c' : '#ff6a1f', emissive: true };
    }
    if (id === 'biolume' && r < 0.6) {
      return { ...base, vx: (Math.random() - 0.5) * 0.12, vy: -0.04 - Math.random() * 0.1, color: r < 0.3 ? '#4df0ff' : '#5ce68a', emissive: true };
    }
    if (id === 'outpost' && r < 0.35) {
      return { ...base, vx: (Math.random() - 0.5) * 0.2, vy: (Math.random() - 0.5) * 0.1, color: '#ffe380', emissive: true };
    }
    if (id === 'catacombs' && r < 0.35) {
      return { ...base, vx: (Math.random() - 0.5) * 0.1, vy: -0.08 - Math.random() * 0.08, color: '#d46bff', emissive: true };
    }
    return { ...base, vx: (Math.random() - 0.5) * 0.12, vy: 0.02 + Math.random() * 0.08, color: '#b9b2cf', emissive: false };
  }

  private updateMotes() {
    const x0 = this.camX - 8;
    const x1 = this.camX + VIEW_W + 8;
    const y0 = this.camY - 8;
    const y1 = this.camY + VIEW_H + 8;
    for (let i = 0; i < this.motes.length; i++) {
      const m = this.motes[i];
      m.x += m.vx + Math.sin(this.frame * 0.02 + m.phase) * 0.04;
      m.y += m.vy;
      m.life--;
      if (m.life <= 0 || m.x < x0 || m.x > x1 || m.y < y0 || m.y > y1) {
        m.x = this.camX + Math.random() * VIEW_W;
        m.y = this.camY + Math.random() * VIEW_H;
        const life = 180 + Math.random() * 360;
        m.life = life;
        m.max = life;
        m.phase = Math.random() * 6.28;
      }
    }
  }

  private drawMotes(ctx: CanvasRenderingContext2D, emissive: boolean) {
    const hasRooms = this.activeRoomId >= 0;
    for (let i = 0; i < this.motes.length; i++) {
      const m = this.motes[i];
      if (m.emissive !== emissive) continue;
      let vis = 1;
      if (emissive && hasRooms) {
        vis = this.roomAlphaAt(m.x, m.y);
        if (vis <= 0.1) continue;
      }
      if (emissive && (this.isOpaqueTile(m.x >> 3, m.y >> 3) || this.secretVisAtWorld(m.x, m.y) <= 0.1)) continue;
      const fade = Math.min(1, m.life / 60, (m.max - m.life) / 60);
      const blink = emissive ? 0.55 + 0.45 * Math.sin(this.frame * 0.09 + m.phase) : 1;
      ctx.globalAlpha = Math.max(0, fade * blink * (emissive ? 0.9 : 0.5) * vis);
      ctx.fillStyle = m.color;
      ctx.fillRect(Math.round(m.x), Math.round(m.y), 1, 1);
    }
    ctx.globalAlpha = 1;
  }

  /** Floating pixel icons over interactive stations (uses compact pre-indexed list). */
  private drawMarkers(ctx: CanvasRenderingContext2D) {
    const p = this.p;
    const pcx = p.x + 3;
    const pcy = p.y + 5;
    const hasRooms = this.activeRoomId >= 0;
    const cx0 = this.camX - 12;
    const cx1 = this.camX + VIEW_W + 12;
    const cy0 = this.camY - 12;
    const cy1 = this.camY + VIEW_H + 20;
    for (let i = 0; i < this.markerTiles.length; i++) {
      const mt = this.markerTiles[i];
      if (hasRooms && mt.roomId >= 0 && this.roomAlpha[mt.roomId] < 0.4) continue;
      const wx = mt.tx * TILE;
      const wy = mt.ty * TILE;
      if (wx < cx0 || wx > cx1 || wy < cy0 || wy > cy1) continue;
      const dx = wx + 4 - pcx;
      const dy = wy + 4 - pcy;
      // Only float an icon for the station directly beside the player (reduces camp UI clutter!)
      const near = dx * dx + dy * dy < 24 * 24;
      if (!near && !(mt.ch === 'E' && this.floorCleared)) continue;
      const bob = Math.round(Math.sin(this.frame * 0.08 + mt.tx) * 1);
      drawIcon(ctx, mt.icon, wx, wy - 13 + bob, 1);
    }
  }

  private drawSlash(ctx: CanvasRenderingContext2D) {
    const p = this.p;
    if (p.atkAnim <= 0 || p.state === 'dead') return;
    const wpnTint = this.rpg.equipped.weapon?.visualTint ?? '#dce6ff';
    const pcx = p.x + p.w / 2;
    const pcy = p.y + p.h / 2;
    // ease-out sweep: fast at the start of the swing, soft at the end
    const prog = 1 - p.atkAnim / Math.max(1, p.atkAnimMax);
    const e = 1 - Math.pow(1 - prog, 2.4);
    const fin = p.combo === 3;
    const r = (fin ? 16 : 12) + this.stats.slashReach;
    const a0 = p.atkAngle - 1.3 + e * 1.15;
    drawPixelArc(ctx, pcx, pcy, r, a0, a0 + 1.55, fin ? 4 : 3, wpnTint, 0.55);
    drawPixelArc(ctx, pcx, pcy, r + 1, a0 + 0.25, a0 + 1.35, 1, '#ffffff', 0.95);
    if (fin) drawPixelArc(ctx, pcx, pcy, r + 3, a0 + 0.5, a0 + 1.2, 1, wpnTint, 0.35);
  }

  // ----- Rendering & Realistic Pixel Lighting ------------------------------

  /** Pre-bake surface parallax mountain ridges into offscreen strips (3 drawImages vs 960 fillRects/frame). */
  private buildRidgeCache(th: BiomeTheme) {
    const specs = [
      { col: mixHex(th.skyBottom, th.bgMid, 0.55), rim: null as string | null, base: 98, amp: 12, par: 0.07, f: 0.018 },
      { col: th.bgMid, rim: shade(th.bgMid, 0.22), base: 116, amp: 14, par: 0.14, f: 0.025 },
      { col: th.bgDark, rim: shade(th.bgDark, 0.2), base: 138, amp: 10, par: 0.28, f: 0.042 },
    ];
    const maxCamX = Math.max(0, this.lw * TILE - VIEW_W);
    this.ridgeLayers = specs.map((L) => {
      const width = Math.ceil(VIEW_W + maxCamX * L.par + 4);
      const c = document.createElement('canvas');
      c.width = width;
      c.height = VIEW_H;
      const g = c.getContext('2d');
      if (g) {
        for (let wx = 0; wx < width; wx++) {
          const h = Math.round(L.base + Math.sin(wx * L.f) * L.amp + Math.cos(wx * L.f * 1.9) * (L.amp * 0.5));
          g.fillStyle = L.col;
          g.fillRect(wx, h, 1, VIEW_H - h);
          if (L.rim) {
            g.fillStyle = L.rim;
            g.fillRect(wx, h, 1, 1);
          }
        }
      }
      return { canvas: c, par: L.par, width };
    });
  }

  /** Pre-render all static backwalls, rock/brick tiles, bridges, spikes, shrooms & stone props once per floor. */
  private bakeTileLayer() {
    const pw = this.lw * TILE;
    const ph = this.lh * TILE;
    if (this.tileLayer.width !== pw || this.tileLayer.height !== ph) {
      this.tileLayer.width = pw;
      this.tileLayer.height = ph;
    }
    const g = this.tileLayerCtx;
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.globalAlpha = 1;
    if (this.hasOpenSky) {
      g.clearRect(0, 0, pw, ph);
    } else {
      g.fillStyle = this.floor.theme.bgDark;
      g.fillRect(0, 0, pw, ph);
    }
    for (let ty = 0; ty < this.lh; ty++) {
      for (let tx = 0; tx < this.lw; tx++) {
        this.drawStaticCell(g, tx, ty);
      }
    }
    this.bakeStaticDecorInRect(g, 0, 0, pw, ph);
  }

  /** Update a 3x3 tile neighborhood on the cached tile layer when an ore vein is mined. */
  private redrawTilePatch(ctxTx: number, ctxTy: number) {
    this.redrawTileRegion(ctxTx - 1, ctxTy - 1, 3, 3);
  }

  private redrawTileRegion(tileX: number, tileY: number, tileW: number, tileH: number) {
    const x0 = Math.max(0, tileX);
    const x1 = Math.min(this.lw - 1, tileX + tileW - 1);
    const y0 = Math.max(0, tileY);
    const y1 = Math.min(this.lh - 1, tileY + tileH - 1);
    if (x1 < x0 || y1 < y0) return;
    const g = this.tileLayerCtx;
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.globalAlpha = 1;
    const px = x0 * TILE;
    const py = y0 * TILE;
    const pw = (x1 - x0 + 1) * TILE;
    const ph = (y1 - y0 + 1) * TILE;
    if (this.hasOpenSky) {
      g.clearRect(px, py, pw, ph);
    } else {
      g.fillStyle = this.floor.theme.bgDark;
      g.fillRect(px, py, pw, ph);
    }
    for (let ty = y0; ty <= y1; ty++) {
      for (let tx = x0; tx <= x1; tx++) {
        this.drawStaticCell(g, tx, ty);
      }
    }
    this.bakeStaticDecorInRect(g, px - 2, py - 8, pw + 4, ph + 16);
  }

  private drawStaticCell(ctx: CanvasRenderingContext2D, tx: number, ty: number) {
    const th = this.floor.theme;
    const ch = this.grid[ty][tx];
    const bw = this.backwall[ty]?.[tx];
    const x = tx * TILE;
    const y = ty * TILE;

    const isStaticOpaque =
      ch === '#' || ch === 'D' || ch === 'w' || ch === 'W' || ch === 'h' || ch === 'H' || Boolean(ORE_MAP[ch]);
    // Recessed subterranean backwall behind all non-static-opaque tiles with contact AO & tiny embedded fossils
    if (bw && bw !== '.' && !isStaticOpaque) {
      const h1 = hash(tx * 3 + 1, ty * 5 + 7);
      const h2 = hash(tx * 11 + 3, ty * 13 + 2);
      if (bw === 't') {
        // Warm timber cellar / mine support planking with wood grain & iron rivets
        ctx.fillStyle = '#261810';
        ctx.fillRect(x, y, TILE, TILE);
        ctx.fillStyle = '#332016';
        ctx.fillRect(x + 1, y, 2, TILE);
        ctx.fillRect(x + 5, y, 2, TILE);
        ctx.fillStyle = '#1b100b';
        ctx.fillRect(x + 3, y, 1, TILE);
        ctx.fillRect(x + 7, y, 1, TILE);
        if ((ty & 3) === 0) {
          ctx.fillStyle = '#3d271a';
          ctx.fillRect(x, y + 2, TILE, 2);
          ctx.fillStyle = '#5d657a';
          ctx.fillRect(x + 1, y + 2, 1, 1);
          ctx.fillRect(x + 6, y + 2, 1, 1);
        }
      } else if (bw === 'd') {
        ctx.fillStyle = th.brickDark;
        ctx.fillRect(x, y, TILE, TILE);
        ctx.fillStyle = '#191324';
        ctx.fillRect(x, y + 3, TILE, 1);
        const off = (ty & 1) * 4;
        ctx.fillRect(x + ((3 + off) & 7), y, 1, 3);
        ctx.fillRect(x + ((7 + off) & 7), y + 4, 1, 4);
        // Subtle weathered brick variance & occasional mossy mortar / iron ring
        if (h1 > 0.8) {
          ctx.fillStyle = shade(th.brickDark, 0.16);
          ctx.fillRect(x + 1, y + 4, 3, 2);
        } else if (h1 < 0.08) {
          ctx.fillStyle = '#120d1c';
          ctx.fillRect(x + 2, y + 1, 4, 2); // recessed missing masonry brick
        } else if (h2 > 0.94 && (th.id === 'moss' || th.id === 'outpost')) {
          ctx.fillStyle = '#244f34';
          ctx.fillRect(x + 2, y + 3, 3, 1);
          ctx.fillRect(x + 3, y + 4, 1, 2);
        } else if (h2 < 0.03) {
          ctx.fillStyle = '#4e566b'; // tiny rusted wall ring
          ctx.fillRect(x + 3, y + 4, 2, 2);
        }
      } else {
        ctx.fillStyle = th.stoneDark;
        ctx.fillRect(x, y, TILE, TILE);
        if (h1 > 0.56) {
          ctx.fillStyle = th.bgMid;
          ctx.fillRect(x + Math.floor(h1 * 4), y + ((tx + ty) & 3) + 1, 3, 1);
        } else if (h1 < 0.24) {
          ctx.fillStyle = shade(th.stone, -0.35);
          ctx.fillRect(x + 2, y + Math.floor(h1 * 20) + 1, 2, 1);
        }
        // Subtle distant rock fissure
        if (h2 > 0.92) {
          ctx.fillStyle = th.bgDark;
          ctx.fillRect(x + 2, y + 1, 1, 2);
          ctx.fillRect(x + 3, y + 3, 1, 3);
        } else if (h2 < 0.018) {
          // Rare tiny spiral fossil embedded in the ancient limestone!
          ctx.fillStyle = shade(th.stoneLight, -0.25);
          ctx.fillRect(x + 2, y + 2, 3, 1);
          ctx.fillRect(x + 5, y + 3, 1, 2);
          ctx.fillRect(x + 2, y + 5, 3, 1);
          ctx.fillRect(x + 2, y + 3, 1, 2);
          ctx.fillRect(x + 3, y + 4, 1, 1);
        }
      }
      // Subtle ambient occlusion shadow rims against adjacent solid rock/brick for rich pixel depth
      ctx.fillStyle = '#07050c';
      ctx.globalAlpha = 0.28;
      if (this.isOpaqueTile(tx, ty - 1)) ctx.fillRect(x, y, TILE, 2);
      if (this.isOpaqueTile(tx, ty + 1)) ctx.fillRect(x, y + TILE - 1, TILE, 1);
      if (this.isOpaqueTile(tx - 1, ty)) ctx.fillRect(x, y, 1, TILE);
      if (this.isOpaqueTile(tx + 1, ty)) ctx.fillRect(x + TILE - 1, y, 1, TILE);
      ctx.globalAlpha = 1;
    }

    if (ch === '#') {
      this.drawStoneTile(ctx, x, y, tx, ty, th.stone, th.stoneLight, th.stoneDark, false);
    } else if (ch === 'D') {
      this.drawStoneTile(ctx, x, y, tx, ty, th.brick, th.brickLight, th.brickDark, true);
    } else if (ch === 'w' || ch === 'W') {
      // Cracked breakable secret wall — blends in naturally with a crisp jagged fissure tell!
      const isBrick = ch === 'W';
      this.drawStoneTile(
        ctx,
        x,
        y,
        tx,
        ty,
        isBrick ? th.brick : th.stone,
        isBrick ? th.brickLight : th.stoneLight,
        isBrick ? th.brickDark : th.stoneDark,
        isBrick
      );
      const dmg = this.secretWallDamage.get(ty * this.lw + tx) ?? 0;
      ctx.fillStyle = '#0b0812';
      // Diagonal fracture line + top grass/moss notch & pale chipped edge so observant explorers can spot it!
      if (!this.isOpaqueTile(tx, ty - 1)) {
        ctx.fillRect(x + 2, y, 2, 1);
        ctx.fillRect(x + 5, y, 1, 1);
      }
      ctx.fillRect(x + 2, y + 1, 1, 2);
      ctx.fillRect(x + 3, y + 2, 1, 2);
      ctx.fillRect(x + 4, y + 4, 2, 1);
      ctx.fillRect(x + 5, y + 5, 1, 2);
      ctx.fillRect(x + 2, y + 4, 2, 1);
      ctx.fillStyle = isBrick ? shade(th.brickLight, 0.25) : shade(th.stoneLight, 0.25);
      ctx.fillRect(x + 1, y + 1, 1, 1);
      ctx.fillRect(x + 4, y + 3, 1, 1);
      ctx.fillRect(x + 3, y + 5, 1, 1);
      if (dmg > 0) {
        // Heavily shattered after 1 hit!
        ctx.fillStyle = '#050308';
        ctx.fillRect(x + 1, y + 3, 6, 1);
        ctx.fillRect(x + 3, y, 1, 7);
        ctx.fillRect(x + 5, y + 2, 2, 2);
      }
    } else if (ch === 'h' || ch === 'H') {
      // Illusory passable secret wall — slightly paler/softer mortar shimmer along its exposed edge!
      const isBrick = ch === 'H';
      this.drawStoneTile(
        ctx,
        x,
        y,
        tx,
        ty,
        shade(isBrick ? th.brick : th.stone, -0.06),
        shade(isBrick ? th.brickLight : th.stoneLight, 0.1),
        isBrick ? th.brickDark : th.stoneDark,
        isBrick
      );
      // Tiny subtle vertical/pebble seam discontinuity
      ctx.fillStyle = '#ffe9a8';
      ctx.globalAlpha = 0.16;
      if (!this.isOpaqueTile(tx - 1, ty)) ctx.fillRect(x, y + 1, 1, 6);
      if (!this.isOpaqueTile(tx + 1, ty)) ctx.fillRect(x + TILE - 1, y + 1, 1, 6);
      ctx.globalAlpha = 1;
    } else if (ORE_MAP[ch]) {
      this.drawStoneTile(ctx, x, y, tx, ty, th.stone, th.stoneLight, th.stoneDark, false);
      const info = MATERIAL_INFO[ORE_MAP[ch].mat];
      ctx.fillStyle = info.color;
      ctx.fillRect(x + 1, y + 2, 2, 2);
      ctx.fillRect(x + 4, y + 4, 3, 2);
      ctx.fillRect(x + 2, y + 5, 2, 2);
      ctx.fillStyle = info.shine;
      ctx.fillRect(x + 2, y + 2, 1, 1);
      ctx.fillRect(x + 5, y + 4, 1, 1);
    } else if (ch === '=') {
      // Handcrafted nailed wooden bridge planks with grain variance & end braces
      ctx.fillStyle = '#754626';
      ctx.fillRect(x, y, TILE, 2);
      ctx.fillStyle = '#ba7c49';
      ctx.fillRect(x, y, TILE, 1);
      ctx.fillStyle = '#d49863';
      ctx.fillRect(x + ((tx * 3) & 3), y, 3, 1);
      // Plank seam & iron nail heads
      ctx.fillStyle = '#472814';
      ctx.fillRect(x + 3, y, 1, 2);
      ctx.fillRect(x + 1, y + 2, 1, 2);
      ctx.fillRect(x + 6, y + 2, 1, 2);
      ctx.fillStyle = '#9aa6bf';
      ctx.fillRect(x + 1, y, 1, 1);
      ctx.fillRect(x + 6, y, 1, 1);
      // Slight hanging rope knot at unsupported platform ends
      const lCh = this.tileAt(tx - 1, ty);
      const rCh = this.tileAt(tx + 1, ty);
      if (lCh === '.') {
        ctx.fillStyle = '#5c3c22';
        ctx.fillRect(x, y + 2, 1, 3);
      }
      if (rCh === '.') {
        ctx.fillStyle = '#5c3c22';
        ctx.fillRect(x + 7, y + 2, 1, 3);
      }
    } else if (ch === '^') {
      const hs = [3, 6, 5, 3];
      for (let c = 0; c < TILE; c++) {
        const hgt = hs[c & 3];
        ctx.fillStyle = '#cfd8eb';
        ctx.fillRect(x + c, y + TILE - hgt, 1, hgt);
        ctx.fillStyle = '#5d6b8a';
        ctx.fillRect(x + c, y + TILE - 1, 1, 1);
      }
    } else if (ch === 'm') {
      ctx.fillStyle = '#5d6e78';
      ctx.fillRect(x + 3, y + 5, 1, 3);
      ctx.fillRect(x + 5, y + 6, 1, 2);
      ctx.fillStyle = th.shroomGlow.hex;
      ctx.fillRect(x + 2, y + 4, 3, 1);
      ctx.fillRect(x + 4, y + 5, 3, 1);
    }
  }

  private bakeStaticDecorInRect(ctx: CanvasRenderingContext2D, rx: number, ry: number, rw: number, rh: number) {
    const th = this.floor.theme;
    for (let i = 0; i < this.decor.length; i++) {
      const d = this.decor[i];
      if (
        d.kind !== 'stalactite' &&
        d.kind !== 'stalagmite' &&
        d.kind !== 'pebble' &&
        d.kind !== 'bones' &&
        d.kind !== 'root'
      ) {
        continue;
      }
      if (d.x + TILE < rx || d.x > rx + rw || d.y + 8 < ry || d.y - 6 > ry + rh) continue;
      const x = d.x;
      const y = d.y;
      if (d.kind === 'stalactite') {
        const len = 2 + Math.floor(d.seed % 4);
        ctx.fillStyle = th.stone;
        ctx.fillRect(x + 1, y, 6, 1);
        ctx.fillRect(x + 2, y + 1, 4, Math.max(1, len - 1));
        ctx.fillStyle = th.stoneLight;
        ctx.fillRect(x + 2, y + 1, 1, Math.max(1, len - 1));
        ctx.fillStyle = th.stoneDark;
        ctx.fillRect(x + 3, y + len, 1, 1);
      } else if (d.kind === 'stalagmite') {
        const len = 2 + Math.floor(d.seed % 3);
        ctx.fillStyle = th.stoneDark;
        ctx.fillRect(x + 1, y - 1, 5, 1);
        ctx.fillStyle = th.stone;
        ctx.fillRect(x + 2, y - len, 3, len);
        ctx.fillStyle = th.stoneLight;
        ctx.fillRect(x + 2, y - len, 1, Math.max(1, len - 1));
        ctx.fillRect(x + 3, y - len - 1, 1, 1);
      } else if (d.kind === 'root') {
        const len = 3 + Math.floor(d.seed % 4);
        ctx.fillStyle = '#52341e';
        ctx.fillRect(x + 2, y, 1, len);
        ctx.fillRect(x + 3, y + 2, 1, Math.max(1, len - 2));
        ctx.fillStyle = '#754b2c';
        ctx.fillRect(x + 5, y, 1, Math.max(2, len - 1));
      } else if (d.kind === 'bones') {
        ctx.fillStyle = '#b8b09e';
        ctx.fillRect(x + 1, y - 1, 3, 1);
        ctx.fillRect(x + 5, y - 1, 2, 1);
        if (d.seed > 55) {
          // Tiny weathered skull
          ctx.fillStyle = '#d6cebc';
          ctx.fillRect(x + 4, y - 3, 2, 2);
          ctx.fillStyle = '#1b1624';
          ctx.fillRect(x + 4, y - 2, 1, 1);
        }
      } else {
        ctx.fillStyle = th.stoneLight;
        ctx.fillRect(x + 2, y - 1, 2, 1);
        ctx.fillStyle = th.stone;
        ctx.fillRect(x + 1, y - 1, 1, 1);
        ctx.fillRect(x + 5, y - 1, 1, 1);
      }
    }
  }

  private drawParallaxCavern(ctx: CanvasRenderingContext2D) {
    // Only Depth 0 has open sky; underground floors have 100% opaque backwall tiles!
    if (!this.hasOpenSky) return;
    ctx.drawImage(this.backdrop, 0, 0);

    // twinkling stars + slow drifting cloud wisps
    for (let i = 0; i < 16; i++) {
      const x = Math.floor(hash(i, 91) * VIEW_W);
      const y = Math.floor(hash(i, 17) * VIEW_H * 0.5);
      const tw = Math.sin(this.frame * 0.04 + i * 2.1);
      if (tw > 0.55) {
        ctx.fillStyle = '#ffffff';
        ctx.globalAlpha = 0.9;
        ctx.fillRect(x, y, 1, 1);
        ctx.globalAlpha = 0.35;
        ctx.fillRect(x - 1, y, 3, 1);
        ctx.fillRect(x, y - 1, 1, 3);
      }
    }
    ctx.globalAlpha = 1;
    for (let i = 0; i < 6; i++) {
      const w = 34 + Math.floor(hash(i, 4) * 40);
      const span = VIEW_W + w * 2;
      const x = (((hash(i, 8) * span + this.frame * (0.04 + hash(i, 2) * 0.04) - this.camX * 0.05) % span) + span) % span - w;
      const y = 22 + Math.floor(hash(i, 6) * 58);
      ctx.fillStyle = '#9aa6e8';
      ctx.globalAlpha = 0.07 + hash(i, 12) * 0.05;
      ctx.fillRect(Math.round(x), y, w, 2);
      ctx.fillRect(Math.round(x + 5), y - 1, w - 12, 1);
      ctx.fillRect(Math.round(x + 9), y + 2, w - 20, 1);
    }
    ctx.globalAlpha = 1;

    for (let i = 0; i < this.ridgeLayers.length; i++) {
      const L = this.ridgeLayers[i];
      const ox = clamp(Math.round(this.camX * L.par), 0, Math.max(0, L.width - VIEW_W));
      ctx.drawImage(L.canvas, ox, 0, VIEW_W, VIEW_H, 0, 0, VIEW_W, VIEW_H);
    }
  }

  private drawStoneTile(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    tx: number,
    ty: number,
    base: string,
    light: string,
    dark: string,
    brickMode = false
  ) {
    ctx.fillStyle = base;
    ctx.fillRect(x, y, TILE, TILE);

    const topOpen = !this.isOpaqueTile(tx, ty - 1);
    const botOpen = !this.isOpaqueTile(tx, ty + 1);
    const leftOpen = !this.isOpaqueTile(tx - 1, ty);
    const rightOpen = !this.isOpaqueTile(tx + 1, ty);

    if (brickMode) {
      ctx.fillStyle = dark;
      ctx.fillRect(x, y + 3, TILE, 1);
      const off = (ty & 1) * 4;
      ctx.fillRect(x + ((2 + off) & 7), y, 1, 3);
      ctx.fillRect(x + ((6 + off) & 7), y + 4, 1, 4);
      // bevel highlight under each mortar line
      ctx.fillStyle = light;
      ctx.globalAlpha = 0.45;
      ctx.fillRect(x, y + 4, ((3 + off) & 7) || TILE, 1);
      ctx.fillRect(x + 4 - off, y + 1, 2, 1);
      ctx.globalAlpha = 1;
    } else {
      const h1 = hash(tx, ty);
      const h2 = hash(ty + 7, tx + 3);
      const h3 = hash(tx * 5 + 1, ty * 3 + 9);
      // strata: faint horizontal veins
      if (h3 > 0.55) {
        ctx.fillStyle = dark;
        ctx.globalAlpha = 0.55;
        const sx = Math.floor(h1 * 3);
        ctx.fillRect(x + sx, y + 4 + Math.floor(h2 * 2), 3 + Math.floor(h3 * 3), 1);
        ctx.globalAlpha = 1;
      }
      // speckles
      ctx.fillStyle = light;
      ctx.fillRect(x + Math.floor(h1 * 5) + 1, y + 2 + Math.floor(h2 * 3), 1, 1);
      if (h2 > 0.4) ctx.fillRect(x + Math.floor(h3 * 6) + 1, y + 5 + Math.floor(h1 * 2), 1, 1);
      ctx.fillStyle = dark;
      ctx.fillRect(x + Math.floor(h2 * 5) + 1, y + 3 + Math.floor(h1 * 3), 2, 1);
      if (h1 > 0.5) ctx.fillRect(x + Math.floor(h2 * 6), y + 1 + Math.floor(h3 * 2), 1, 1);
      // embedded pebble
      if (h3 > 0.84) {
        const px = x + 2 + Math.floor(h1 * 3);
        const py = y + 3 + Math.floor(h2 * 2);
        ctx.fillStyle = dark;
        ctx.fillRect(px, py + 2, 3, 1);
        ctx.fillStyle = light;
        ctx.fillRect(px, py, 3, 2);
        ctx.fillStyle = base;
        ctx.fillRect(px + 2, py + 1, 1, 1);
      }
      // hairline crack
      if (h1 > 0.9) {
        ctx.fillStyle = dark;
        const cx0 = x + 2 + Math.floor(h2 * 3);
        ctx.fillRect(cx0, y + 1, 1, 2);
        ctx.fillRect(cx0 + 1, y + 3, 1, 1);
        ctx.fillRect(cx0, y + 4, 1, 2);
        ctx.fillRect(cx0 - 1, y + 6, 1, 1);
      }
    }

    // exposed edges: bright top lip with softer second row, shaded bottom & sides
    if (topOpen) {
      ctx.fillStyle = light;
      ctx.fillRect(x, y, TILE, 1);
      ctx.globalAlpha = 0.35;
      ctx.fillRect(x, y + 1, TILE, 1);
      ctx.globalAlpha = 1;
    }
    if (botOpen) {
      ctx.fillStyle = dark;
      ctx.fillRect(x, y + TILE - 1, TILE, 1);
      ctx.globalAlpha = 0.4;
      ctx.fillRect(x, y + TILE - 2, TILE, 1);
      ctx.globalAlpha = 1;
    }
    if (leftOpen) {
      ctx.fillStyle = light;
      ctx.fillRect(x, y, 1, TILE);
    }
    if (rightOpen) {
      ctx.fillStyle = dark;
      ctx.fillRect(x + TILE - 1, y, 1, TILE);
    }
    // rounded corners where two exposed edges meet
    if (topOpen && leftOpen) {
      ctx.fillStyle = shade(light, 0.3);
      ctx.fillRect(x, y, 1, 1);
    }
    if (botOpen && rightOpen) {
      ctx.fillStyle = shade(dark, -0.4);
      ctx.fillRect(x + TILE - 1, y + TILE - 1, 1, 1);
    }

    // surface cover: turf at camp, moss in the Mosstone Caverns, scorched cracks in obsidian
    if (!brickMode) {
      const th = this.floor.theme;
      const openSky = this.floor.depth === 0 && (this.backwall[ty - 1]?.[tx] ?? '.') === '.';
      if (topOpen && (openSky || th.id === 'moss')) {
        const grassHi = openSky ? '#5fbf6a' : '#4fb86a';
        const grassLo = openSky ? '#3a8a4a' : '#2f7a48';
        for (let c = 0; c < TILE; c++) {
          const hh = hash(tx * 8 + c, ty);
          ctx.fillStyle = grassHi;
          ctx.fillRect(x + c, y, 1, 1);
          ctx.fillStyle = grassLo;
          ctx.fillRect(x + c, y + 1, 1, hh > 0.35 ? 1 : 0);
          if (hh > 0.7) ctx.fillRect(x + c, y + 2, 1, 1);
          if (hh > 0.93) ctx.fillRect(x + c, y + 3, 1, 1);
        }
      } else if (botOpen && th.id === 'moss') {
        ctx.fillStyle = '#2f7a48';
        for (let c = 0; c < TILE; c++) {
          const hh = hash(tx * 8 + c, ty + 50);
          if (hh > 0.6) ctx.fillRect(x + c, y + TILE - 1, 1, hh > 0.85 ? 3 : 2);
        }
      }
      if (th.id === 'obsidian' && hash(tx + 31, ty + 17) > 0.93) {
        ctx.fillStyle = '#ff6a1f';
        ctx.fillRect(x + 2, y + 2, 1, 1);
        ctx.fillRect(x + 3, y + 3, 1, 1);
        ctx.fillRect(x + 3, y + 4, 1, 2);
        ctx.fillStyle = '#ffd24c';
        ctx.fillRect(x + 3, y + 4, 1, 1);
      }
    }
  }

  private drawTile(ctx: CanvasRenderingContext2D, ch: string, tx: number, ty: number) {
    const th = this.floor.theme;
    const x = tx * TILE;
    const y = ty * TILE;
    const key = ty * this.lw + tx;

    if (ch === '#') {
      this.drawStoneTile(ctx, x, y, tx, ty, th.stone, th.stoneLight, th.stoneDark, false);
      return;
    }
    if (ch === 'D') {
      this.drawStoneTile(ctx, x, y, tx, ty, th.brick, th.brickLight, th.brickDark, true);
      return;
    }
    const ore = ORE_MAP[ch];
    if (ore) {
      this.drawStoneTile(ctx, x, y, tx, ty, th.stone, th.stoneLight, th.stoneDark, false);
      const info = MATERIAL_INFO[ore.mat];
      ctx.fillStyle = info.color;
      ctx.fillRect(x + 1, y + 2, 2, 2);
      ctx.fillRect(x + 4, y + 4, 3, 2);
      ctx.fillRect(x + 2, y + 5, 2, 2);
      ctx.fillStyle = info.shine;
      ctx.fillRect(x + 2, y + 2, 1, 1);
      ctx.fillRect(x + 5, y + 4, 1, 1);
      if (((this.frame >> 3) + tx * 5 + ty * 3) % 14 === 0) {
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(x + 2, y + 2, 1, 1);
        ctx.globalAlpha = 0.5;
        ctx.fillRect(x + 1, y + 2, 3, 1);
        ctx.fillRect(x + 2, y + 1, 1, 3);
        ctx.globalAlpha = 1;
      }
      if (this.oreDamage.has(key)) {
        ctx.fillStyle = '#120d1a';
        ctx.fillRect(x + 3, y + 1, 1, 5);
        ctx.fillRect(x + 2, y + 4, 3, 1);
      }
      return;
    }

    switch (ch) {
      case '=': {
        // Wooden mine bridge
        ctx.fillStyle = '#8c5832';
        ctx.fillRect(x, y, TILE, 2);
        ctx.fillStyle = '#ba7c49';
        ctx.fillRect(x, y, TILE, 1);
        ctx.fillStyle = '#4d2d18';
        ctx.fillRect(x + 1, y + 2, 1, 2);
        ctx.fillRect(x + 6, y + 2, 1, 2);
        break;
      }
      case 'B': {
        // Supply Crate
        ctx.fillStyle = '#5c361e';
        ctx.fillRect(x, y, TILE, TILE);
        ctx.fillStyle = '#b5743f';
        ctx.fillRect(x + 1, y + 1, TILE - 2, TILE - 2);
        ctx.fillStyle = '#754627';
        ctx.fillRect(x + 1, y + 3, TILE - 2, 1);
        ctx.fillRect(x + 3, y + 1, 1, TILE - 2);
        ctx.fillStyle = '#d99b62';
        ctx.fillRect(x + 1, y + 1, TILE - 2, 1);
        break;
      }
      case 'P': {
        // Smashable terracotta / ancient clay urn (non-solid foreground vessel)
        const goldTrim = ((tx * 7 + ty * 3) & 3) === 0;
        ctx.fillStyle = '#472217';
        ctx.fillRect(x + 2, y + 2, 4, 1);
        ctx.fillRect(x + 1, y + 4, 6, 3);
        ctx.fillRect(x + 2, y + 7, 4, 1);
        ctx.fillStyle = goldTrim ? '#7a4b7d' : '#a85936';
        ctx.fillRect(x + 2, y + 3, 4, 4);
        ctx.fillRect(x + 1, y + 4, 6, 2);
        ctx.fillStyle = goldTrim ? '#e6c255' : '#db895c';
        ctx.fillRect(x + 2, y + 2, 3, 1);
        ctx.fillRect(x + 2, y + 4, 2, 2);
        if (goldTrim) ctx.fillRect(x + 1, y + 5, 6, 1);
        break;
      }
      case 'R': {
        // Ancient glowing Ember Shrine inside hidden chambers
        const used = this.usedShrines.has(key);
        const bob = used ? 0 : Math.round(Math.sin(this.frame * 0.08 + tx) * 1);
        // Stone pedestal
        ctx.fillStyle = '#332d45';
        ctx.fillRect(x, y + 6, 8, 2);
        ctx.fillRect(x + 1, y + 2, 6, 4);
        ctx.fillStyle = '#6f678c';
        ctx.fillRect(x, y + 6, 8, 1);
        ctx.fillRect(x + 1, y + 1, 6, 1);
        ctx.fillRect(x + 2, y + 2, 1, 4);
        // Carved golden bowl rim
        ctx.fillStyle = used ? '#5c586b' : '#e6b84c';
        ctx.fillRect(x + 2, y + 1, 4, 1);
        if (!used) {
          // Hovering radiant relic flame
          ctx.fillStyle = '#ff9a3c';
          ctx.fillRect(x + 2, y - 4 + bob, 4, 3);
          ctx.fillStyle = '#ffe066';
          ctx.fillRect(x + 3, y - 5 + bob, 2, 4);
          ctx.fillStyle = '#ffffff';
          ctx.fillRect(x + 3, y - 3 + bob, 1, 1);
        }
        break;
      }
      case 'c': {
        if (this.crumbleGone.has(key)) break;
        const sh = this.crumbleShake.has(key) ? (this.frame >> 1) & 1 : 0;
        this.drawStoneTile(ctx, x + sh, y, tx, ty, th.stoneLight, '#d4cce6', th.stone, false);
        break;
      }
      case 'b': {
        // Glowing bounce shroom
        const sq = this.springSquash.get(key) ?? 0;
        const dy = sq > 0 ? 1 : 0;
        ctx.fillStyle = '#8c7a9e';
        ctx.fillRect(x + 3, y + 4, 2, 4);
        ctx.fillStyle = th.shroomGlow.hex;
        ctx.fillRect(x + 1, y + 2 + dy, 6, 3);
        ctx.fillRect(x + 2, y + 1 + dy, 4, 1);
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(x + 2, y + 2 + dy, 1, 1);
        ctx.fillRect(x + 5, y + 2 + dy, 1, 1);
        break;
      }
      case '^': {
        const hs = [3, 6, 5, 3];
        for (let c = 0; c < TILE; c++) {
          const hgt = hs[c & 3];
          ctx.fillStyle = '#cfd8eb';
          ctx.fillRect(x + c, y + TILE - hgt, 1, hgt);
          ctx.fillStyle = '#5d6b8a';
          ctx.fillRect(x + c, y + TILE - 1, 1, 1);
        }
        break;
      }
      case 't': {
        const fl = ((this.frame + tx * 5) >> 3) & 1;
        drawSprite(ctx, fl ? TORCH_A : TORCH_B, TORCH_PAL, x + 2, y + 1);
        break;
      }
      case 'm': {
        ctx.fillStyle = '#5d6e78';
        ctx.fillRect(x + 3, y + 5, 1, 3);
        ctx.fillRect(x + 5, y + 6, 1, 2);
        ctx.fillStyle = th.shroomGlow.hex;
        ctx.fillRect(x + 2, y + 4, 3, 1);
        ctx.fillRect(x + 4, y + 5, 3, 1);
        break;
      }
      case 'F': {
        // Campfire: crossed logs, three-frame flame, rising sparks
        const f = ((this.frame >> 2) + tx) % 3;
        drawSprite(ctx, f === 0 ? FIRE_A : f === 1 ? FIRE_B : FIRE_C, FIRE_PAL, x, y);
        const sp = (this.frame + tx * 13) % 48;
        if (sp < 30) {
          ctx.fillStyle = sp < 14 ? '#ffd24c' : '#ff8533';
          ctx.globalAlpha = 1 - sp / 30;
          ctx.fillRect(x + 3 + ((sp >> 3) % 3), y - 2 - (sp >> 1), 1, 1);
          ctx.globalAlpha = 1;
        }
        break;
      }
      case 'A': {
        // Forge Anvil with a faint ember glow on the face
        drawSprite(ctx, ANVIL_ROWS, ANVIL_PAL, x - 1, y + 1);
        if (((this.frame >> 4) & 3) === 0) {
          ctx.fillStyle = '#ff9a3c';
          ctx.fillRect(x + 2, y, 3, 1);
        }
        break;
      }
      case 'K': {
        // Skill Obelisk: runes breathe between two violets
        const pulse = Math.sin(this.frame * 0.08) > 0;
        drawSprite(ctx, OBELISK_ROWS, pulse ? OBELISK_PAL_A : OBELISK_PAL_B, x, y - 7);
        break;
      }
      case 'C': {
        // Delve Contract Board
        ctx.fillStyle = '#5c361e';
        ctx.fillRect(x, y - 4, 1, 12);
        ctx.fillRect(x + 7, y - 4, 1, 12);
        ctx.fillStyle = '#8c5832';
        ctx.fillRect(x, y - 7, 8, 8);
        ctx.fillStyle = '#6e4424';
        ctx.fillRect(x, y, 8, 1);
        ctx.fillStyle = '#f2eadf';
        ctx.fillRect(x + 1, y - 6, 2, 3);
        ctx.fillRect(x + 4, y - 5, 3, 3);
        ctx.fillStyle = '#ff4d6a';
        ctx.fillRect(x + 1, y - 4, 1, 1);
        ctx.fillStyle = '#ffe066';
        ctx.fillRect(x + 5, y - 3, 1, 1);
        break;
      }
      case 'L':
      case 'U': {
        // Mine Lift / Ascend Rope
        ctx.fillStyle = '#8c5832';
        ctx.fillRect(x + 3, y - 16, 2, 24);
        ctx.fillStyle = '#ffd24c';
        ctx.fillRect(x + 1, y + 4, 6, 4);
        ctx.fillStyle = '#63e683';
        ctx.fillRect(x + 2, y + 2, 4, 2);
        break;
      }
      case 'E': {
        // Deeper Abyssal Stairs Hatch
        ctx.fillStyle = '#161124';
        ctx.fillRect(x - 2, y - 6, 12, 14);
        ctx.fillStyle = '#766f94';
        ctx.fillRect(x - 3, y - 7, 14, 2);
        ctx.fillRect(x - 3, y - 5, 2, 13);
        ctx.fillRect(x + 9, y - 5, 2, 13);
        // Steps going down into glowing cyan abyss
        ctx.fillStyle = '#48435c';
        ctx.fillRect(x - 1, y + 5, 10, 2);
        ctx.fillRect(x + 1, y + 3, 8, 2);
        ctx.fillStyle = '#5ceeff';
        ctx.fillRect(x + 2, y - 2, 4, 3);
        break;
      }
    }
  }

  /** Y of the first solid tile top below (x, y), searching up to maxDrop pixels. */
  private groundBelow(x: number, y: number, maxDrop = 28): number | null {
    const tx = Math.floor(x / TILE);
    const start = Math.floor(y / TILE);
    const end = Math.floor((y + maxDrop) / TILE);
    for (let ty = start; ty <= end; ty++) {
      const ch = this.tileAt(tx, ty);
      if (this.isOpaqueTile(tx, ty) || ch === '=' || ch === 'B' || ch === 'b') return ty * TILE;
    }
    return null;
  }

  private drawShadowUnder(ctx: CanvasRenderingContext2D, cx: number, bottomY: number, w: number) {
    const g = this.groundBelow(cx, bottomY - 1);
    if (g === null) return;
    const gap = g - bottomY;
    if (gap > 22) return;
    drawBlobShadow(ctx, cx, g, w * (1 - Math.max(0, gap) / 40), 0.5 * (1 - Math.max(0, gap) / 26));
  }

  private drawEnemy(ctx: CanvasRenderingContext2D, e: Enemy) {
    const rx = Math.round(e.x) + (e.windup > 0 ? this.frame & 1 : 0);
    const ry = Math.round(e.y);
    const white = e.hurtFlash > 0;
    const flip = e.dir < 0;

    let eliteTint: string | null =
      e.elite === 'blazing'
        ? '#ff7724'
        : e.elite === 'frenzied'
          ? '#ff3b5c'
          : e.elite === 'vampiric'
            ? '#cf6eff'
            : e.elite === 'gilded'
              ? '#ffd23f'
              : null;
    // Attack telegraph: the monster flashes red and trembles before it strikes.
    if (e.windup > 0 && (this.frame & 2) === 0) eliteTint = '#ff4d6a';
    // Elites get a coloured outline so they read instantly in the dark.
    const ol = e.windup > 0 ? '#5a0f22' : e.elite ? shade(eliteTint ?? '#ff4d6a', -0.65) : undefined;

    if (e.kind !== 'bat' || e.isBoss) this.drawShadowUnder(ctx, e.x + e.w / 2, e.y + e.h, e.isBoss ? e.w + 12 : e.w + 2);

    const pal = getEnemyPal(e.kind, eliteTint);
    const draw = (rows: string[], x: number, y: number, squash = 0, scale = 1) =>
      drawSprite(ctx, rows, pal, x, y, { flip, white, squash, scale, outline: ol });

    if (e.isBoss && e.bossKind) {
      const art = BOSS_ART[e.bossKind];
      const artWidth = art.rows[0]?.length ?? e.w;
      const bob = e.bossKind === 'prism-seer' || e.bossKind === 'rift-wing' ? Math.round(Math.sin(this.frame * 0.12 + e.id) * 2) : 0;
      drawSprite(
        ctx,
        art.rows,
        art.palette,
        Math.round(e.x + (e.w - artWidth) * 0.5),
        Math.round(e.y + e.h - art.rows.length + bob),
        { flip, white, outline: e.windup > 0 && (this.frame & 2) === 0 ? '#ff3b5c' : '#120c18' }
      );

      const accent = BOSS_ARCHETYPES.find((boss) => boss.id === e.bossKind)?.accent ?? '#ffbe3d';
      if (e.alerted && (this.frame & 7) < 4) {
        ctx.globalAlpha = e.windup > 0 ? 0.9 : 0.5;
        ctx.fillStyle = e.windup > 0 ? '#ff3b5c' : accent;
        ctx.fillRect(Math.round(e.x + e.w * 0.5 - 3), Math.round(e.y - 3), 6, 1);
        ctx.globalAlpha = 1;
      }
    } else switch (e.kind) {
      case 'slime': {
        const airborne = Math.abs(e.vy) > 0.4;
        const wob = !airborne && ((e.t + e.id * 7) >> 4) % 4 === 3 ? 1 : 0;
        draw(airborne ? SLIME_JUMP : SLIME_IDLE, rx, ry, airborne ? -(Math.abs(e.vy) > 1.6 ? 1 : 0) : wob);
        break;
      }
      case 'bat': {
        const rows = !e.alerted ? BAT_HANG : (e.t >> 2) & 1 ? BAT_UP : BAT_DOWN;
        draw(rows, rx, ry);
        break;
      }
      case 'spider': {
        draw((e.t >> 2) & 1 ? SPIDER_A : SPIDER_B, rx, ry);
        break;
      }
      case 'skeleton': {
        draw((e.t >> 3) & 1 ? SKEL_A : SKEL_B, rx, ry - 1);
        break;
      }
      case 'necro': {
        draw((e.t >> 4) & 1 ? NECRO_A : NECRO_B, rx, ry - 1);
        break;
      }
      case 'golem': {
        if (e.isBoss) draw(GOLEM_ROWS, rx - 3, ry - 5, 0, 2);
        else draw(GOLEM_ROWS, rx, ry);
        break;
      }
    }

    if (e.elite && !e.isBoss) {
      const bob = Math.round(Math.sin((this.frame + e.id * 9) * 0.12));
      drawSprite(ctx, CROWN_ROWS, CROWN_PAL, Math.round(e.x + e.w / 2 - 3), ry - 6 + bob);
    }
  }

  private drawPlayer(ctx: CanvasRenderingContext2D) {
    const p = this.p;
    if (p.state === 'dead') return;

    const armorTint = this.rpg.equipped.armor?.visualTint ?? '#d95368';
    const helmTint = this.rpg.equipped.helm?.visualTint ?? '#8d99ae';
    const lampTint = this.rpg.equipped.lantern?.visualTint ?? '#ffe380';
    const wpnTint = this.rpg.equipped.weapon?.visualTint ?? '#dce6ff';
    const pKey = `${armorTint}|${helmTint}|${lampTint}|${wpnTint}`;
    if (pKey !== this.cachedPlayerPalKey || !this.cachedPlayerPal) {
      this.cachedPlayerPalKey = pKey;
      this.cachedPlayerPal = playerPalette(armorTint, helmTint, lampTint, wpnTint);
    }
    const pal = this.cachedPlayerPal;

    // Dash afterimages: fading ghosts stretched along the dash direction
    if (p.state === 'dash') {
      const len = p.trail.length;
      for (let i = 0; i < len; i++) {
        const t = p.trail[i];
        ctx.globalAlpha = ((i + 1) / (len + 1)) * 0.4;
        drawSprite(ctx, PLAYER_POSES.dash, DASH_GHOST_PAL, Math.round(t.x) - 1, Math.round(t.y), {
          flip: t.fx < 0,
          squash: -1,
          outline: null,
        });
      }
      ctx.globalAlpha = 1;
    }

    // Invulnerability blink (dashing never blinks — i-frames stay visible)
    if (p.invuln > 0 && (this.frame & 2) === 0 && p.state !== 'dash') return;

    // ---- Animation state machine -------------------------------------------
    let pose = PLAYER_POSES.stand;
    let flip = p.facing < 0;
    let dx = 0; // horizontal lean offset (in facing direction)
    let lift = 0; // run-cycle bounce: the passing frames ride 1px higher
    if (p.atkAnim > 0) {
      const prog = 1 - p.atkAnim / Math.max(1, p.atkAnimMax);
      const wind = prog < 0.42; // anticipation before the strike lands
      const sin = Math.sin(p.atkAngle);
      const up = sin < -0.45;
      const down = sin > 0.45;
      const fin = p.combo === 3;
      if (fin) pose = wind ? PLAYER_POSES.slashFinWind : PLAYER_POSES.slashFin;
      else if (up) pose = wind ? PLAYER_POSES.slashUpWind : PLAYER_POSES.slashUp;
      else if (down) pose = wind ? PLAYER_POSES.slashDownWind : PLAYER_POSES.slashDown;
      else pose = wind ? PLAYER_POSES.slashWind : PLAYER_POSES.slash;
      dx = p.facing * (wind ? -1 : 1);
    } else if (p.state === 'dash') {
      pose = PLAYER_POSES.dash;
      dx = p.facing;
    } else if (!p.onGround) {
      if (p.onWall && p.vy > 0) {
        pose = PLAYER_POSES.slide;
        flip = p.wallDir < 0;
      } else {
        pose = p.vy < -0.4 ? PLAYER_POSES.jump : PLAYER_POSES.fall;
      }
    } else if (p.skid > 0) {
      pose = PLAYER_POSES.runB;
      dx = p.facing;
    } else if (p.moving) {
      // run cycle speeds up with movement speed: A -> B -> C -> B
      const spd = Math.min(1, Math.abs(p.vx) / Math.max(0.01, PHYS.maxRun * this.stats.moveSpdMult));
      const shift = spd > 0.72 ? 1 : 2;
      const fr = (p.runT >> shift) & 3;
      pose = RUN_POSES[fr];
      dx = p.facing;
      if ((fr & 1) === 1 && spd > 0.5 && p.squash === 0) lift = -1;
    } else {
      // idle: occasional blink + slow breathing bob
      pose = (this.frame % 168) > 158 ? PLAYER_POSES.standBlink : PLAYER_POSES.stand;
    }

    const bob = !p.moving && p.onGround && p.atkAnim <= 0 && p.state !== 'dash' && Math.sin(this.frame * 0.05) > 0.55 ? 1 : 0;

    this.drawShadowUnder(ctx, p.x + p.w / 2, p.y + p.h, 9);

    // Scarf: dark rim first (so it never overdraws the body), cloth pixels after the sprite.
    // A small travelling ripple (growing toward the tip, across the direction of travel)
    // keeps the cloth alive at full speed, where the rope alone would pull dead straight.
    const scarf = p.scarf;
    const flutter = p.state === 'dash' ? 0.5 : Math.min(1, Math.hypot(p.vx, p.vy) / 2.2);
    const acrossY = p.state === 'dash' ? Math.abs(p.dirX) >= Math.abs(p.dirY) : Math.abs(p.vx) >= Math.abs(p.vy);
    const scarfPx = this.scarfPx;
    scarfPx.length = 0;
    for (let i = 1; i < scarf.length; i++) {
      const wave = Math.sin(this.frame * 0.42 - i * 1.15) * (i / scarf.length) * 1.15 * flutter;
      scarfPx.push(Math.floor(scarf[i].x + (acrossY ? 0 : wave)), Math.floor(scarf[i].y + (acrossY ? wave : 0)) + bob + lift);
    }
    ctx.fillStyle = OUTLINE;
    for (let i = 0; i < scarfPx.length; i += 2) {
      ctx.fillRect(scarfPx[i] - 1, scarfPx[i + 1], 3, 1);
      ctx.fillRect(scarfPx[i], scarfPx[i + 1] - 1, 1, 3);
    }

    // squash > 0 compresses (landing), squash < 0 stretches (jumping) — feet stay planted
    // Idle breathing compresses the sprite by a row (feet stay planted) rather than sinking
    // the whole body a pixel into the floor.
    drawSprite(ctx, pose, pal, Math.round(p.x) - 1 + dx, Math.round(p.y) + lift, {
      flip,
      squash: p.squash !== 0 ? p.squash : bob,
      outline: this.hurtFlash > 4 ? '#7a1028' : OUTLINE,
    });

    for (let i = scarfPx.length - 2; i >= 0; i -= 2) {
      ctx.fillStyle = i >= scarfPx.length - 4 ? pal.c : pal.C;
      ctx.fillRect(scarfPx[i], scarfPx[i + 1], 1, 1);
    }
  }

  private drawDrop(ctx: CanvasRenderingContext2D, d: WorldDrop) {
    const x = Math.round(d.x);
    const bobAmt = Math.sin((this.frame + d.age) * 0.1) * 0.8;
    const y = Math.round(d.y + bobAmt);
    const groundY = this.groundBelow(d.x + 2, d.y + 3, 14);
    if (groundY !== null && (d.kind === 'item' || d.kind === 'coin' || d.kind === 'flask' || d.kind === 'torch')) {
      drawBlobShadow(ctx, d.x + 2.5, groundY, 5 - bobAmt, 0.4);
    }
    if (d.kind === 'coin') {
      // spinning coin: wide -> narrow -> wide
      const ph = ((this.frame + d.age) >> 3) & 3;
      const narrow = ph === 1 || ph === 3;
      drawSprite(ctx, narrow ? COIN_NARROW : COIN_ROWS, COIN_PAL, narrow ? x + 0.5 : x, y + 1);
      if (ph === 0 && ((this.frame + d.age) & 7) < 2) {
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(x + 1, y + 1, 1, 1);
      }
    } else if (d.kind === 'ore' && d.mat) {
      const info = MATERIAL_INFO[d.mat];
      drawSprite(ctx, ORE_DROP_ROWS, ORE_DROP_PALS[d.mat], x, y + 1);
      ctx.fillStyle = info.color;
      ctx.fillRect(x + 1, y + 2, 2, 2);
    } else if (d.kind === 'torch') {
      drawSprite(ctx, TORCH_A, TORCH_PAL, x, y - 1);
    } else if (d.kind === 'flask') {
      drawSprite(ctx, FLASK_ROWS, FLASK_PAL, x, y);
    } else if (d.kind === 'item' && d.item) {
      const rarity = d.item.rarity;
      const rows =
        d.item.slot === 'weapon'
          ? ICON_WEAPON
          : d.item.slot === 'helm'
            ? ICON_HELM
            : d.item.slot === 'armor'
              ? ICON_ARMOR
              : d.item.slot === 'lantern'
                ? ICON_LANTERN
                : ICON_RELIC;
      drawSprite(ctx, rows, ITEM_DROP_PALS[rarity], x - 1, y - 1, { outline: ITEM_DROP_OUTLINES[rarity] });
      // sparkle glint that sweeps over rarer loot
      if (d.item.rarity !== 'common' && ((this.frame + d.age) % 70) < 4) {
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(x + ((this.frame + d.age) % 4), y - 1, 1, 1);
      }
    }
  }

  private gatherLights(): LightSource[] {
    const out = this.lightScratch;
    out.length = 0;

    const hasRooms = this.activeRoomId >= 0;
    const rAlpha = this.roomAlpha;
    // On Depth 0, smoothly reveal the sunken threshold cave's inner lights only as you walk into the tunnel.
    const d0CaveFade = this.hasOpenSky ? clamp((this.p.x - 49 * TILE) / (12 * TILE), 0, 1) : 1;
    const visFor = (x: number, roomId: number, y?: number): number => {
      const sv = y !== undefined ? this.secretVisAtWorld(x, y) : 1;
      if (sv <= 0.02) return 0;
      if (hasRooms) return (roomId >= 0 ? rAlpha[roomId] : 1) * sv;
      if (this.hasOpenSky && x >= 67 * TILE) return d0CaveFade * sv;
      return sv;
    };

    const cx0 = this.camX - 88;
    const cx1 = this.camX + VIEW_W + 88;
    const cy0 = this.camY - 88;
    const cy1 = this.camY + VIEW_H + 88;

    // 1. Player Lantern Light Source (primary realistic shadow-casting light, dedicated single-slot cache)
    if (this.p.state !== 'dead') {
      const flick = 0.97 + 0.03 * Math.sin(this.frame * 0.21) + 0.015 * Math.cos(this.frame * 0.53);
      const slashBoost = this.p.atkAnim > 0 ? 10 : 0;
      const baseR = this.stats.playerLightRadius + slashBoost;
      out.push({
        x: this.p.x + this.p.w * 0.5 + this.p.facing * 2,
        y: this.p.y + 4,
        radius: baseR * flick,
        shadowRadius: this.stats.playerLightRadius + 14,
        r: 1.18,
        g: 0.88,
        b: 0.52,
        castShadows: true,
        revealMap: true,
        isPlayer: true,
        roomId: this.activeRoomId,
      });
    }

    // 2. Thrown Torches (shadow-casting; stuck torches cache their 256 shadow rays across flicker frames!)
    for (let i = 0; i < this.torches.length; i++) {
      const t = this.torches[i];
      if (t.x < cx0 || t.x > cx1 || t.y < cy0 || t.y > cy1) continue;
      const rid = hasRooms ? this.roomIdAtWorld(t.x, t.y) : -1;
      const rv = visFor(t.x, rid);
      if (rv <= 0.02) continue;
      const fade = Math.min(1, t.life / 180) * rv;
      const flick = 0.94 + 0.06 * Math.sin(this.frame * 0.28 + t.seed);
      out.push({
        x: t.x + 1.5,
        y: t.y + 1,
        radius: this.stats.torchLightRadius * Math.min(1, t.life / 180) * flick,
        shadowRadius: this.stats.torchLightRadius + 2,
        r: 1.24 * fade,
        g: 0.76 * fade,
        b: 0.34 * fade,
        castShadows: true,
        revealMap: !hasRooms || rid === this.activeRoomId,
        cacheKey: t.stuck ? t.cacheKey : undefined,
        roomId: rid,
      });
    }

    // 3. Static Dungeon & Camp Braziers (culled to visible rooms — NEVER spoil adjacent boss/dungeon rooms!)
    for (let i = 0; i < this.staticTorches.length; i++) {
      const st = this.staticTorches[i];
      if (st.x < cx0 || st.x > cx1 || st.y < cy0 || st.y > cy1) continue;
      const rv = visFor(st.x, st.roomId);
      if (rv <= 0.02) continue;
      const flick = 0.94 + 0.06 * Math.sin(this.frame * 0.24 + st.seed);
      out.push({
        x: st.x,
        y: st.y,
        radius: 58 * flick,
        shadowRadius: 60,
        r: 1.1 * rv,
        g: 0.72 * rv,
        b: 0.34 * rv,
        castShadows: true,
        revealMap: !hasRooms || st.roomId === this.activeRoomId,
        cacheKey: st.cacheKey,
        roomId: st.roomId,
      });
    }

    // 4. Biolume Shrooms (room & secret culled so glows never bleed through sealed walls)
    const sg = this.floor.theme.shroomGlow;
    for (let i = 0; i < this.shrooms.length; i++) {
      const m = this.shrooms[i];
      if (m.x < cx0 || m.x > cx1 || m.y < cy0 || m.y > cy1) continue;
      const rv = visFor(m.x, m.roomId, m.y);
      if (rv <= 0.02) continue;
      out.push({
        x: m.x,
        y: m.y,
        radius: 22 + 2 * Math.sin(this.frame * 0.07 + m.seed),
        r: sg.r * 0.65 * rv,
        g: sg.g * 0.65 * rv,
        b: sg.b * 0.65 * rv,
        castShadows: false,
      });
    }

    // 4b. Ambient micro-lights from flickering candles, hanging lanterns & camp bunting
    const props = this.floor.props;
    for (let i = 0; i < props.length; i++) {
      const pr = props[i];
      if (pr.kind !== 'candle' && pr.kind !== 'lantern' && pr.kind !== 'bunting') continue;
      const sv = this.secretVisById(pr.secretId);
      if (sv <= 0.02) continue;
      const px = pr.tx * TILE + 4;
      const py = pr.ty * TILE + 4;
      if (pr.kind === 'bunting') {
        const endX = (pr.span ?? pr.tx + 8) * TILE;
        if (endX < cx0 || px > cx1 || py < cy0 || py > cy1) continue;
        const midX = (px + endX) * 0.5;
        out.push({ x: midX, y: py + 6, radius: 34, r: 0.42, g: 0.28, b: 0.12, castShadows: false });
        continue;
      }
      if (px < cx0 || px > cx1 || py < cy0 || py > cy1) continue;
      const rid = hasRooms ? this.roomIdAtTile(pr.tx, pr.ty) : -1;
      const rv = (hasRooms ? (rid >= 0 ? rAlpha[rid] : 1) : this.hasOpenSky && px >= 67 * TILE ? d0CaveFade : 1) * sv;
      if (rv <= 0.02) continue;
      if (pr.kind === 'candle') {
        const flick = 0.92 + 0.08 * Math.sin(this.frame * 0.27 + pr.tx * 7);
        out.push({ x: px, y: py, radius: 19 * flick, r: 0.72 * rv, g: 0.46 * rv, b: 0.19 * rv, castShadows: false });
      } else {
        const teal = pr.variant === 1;
        out.push({
          x: px,
          y: py + 1,
          radius: 30,
          r: (teal ? 0.26 : 0.88) * rv,
          g: (teal ? 0.78 : 0.58) * rv,
          b: (teal ? 0.92 : 0.24) * rv,
          castShadows: false,
        });
      }
    }

    // 5. Special Pre-indexed Tile Glows (Campfire, Obelisk, Shrine, Stairs, Lift, Precious Ore Veins)
    for (let i = 0; i < this.specialLights.length; i++) {
      const sl = this.specialLights[i];
      if (sl.wx < cx0 || sl.wx > cx1 || sl.wy < cy0 || sl.wy > cy1) continue;
      const rv = visFor(sl.wx, sl.roomId, sl.wy);
      if (rv <= 0.02) continue;
      const ch = sl.ch;
      if (ch === 'F') {
        out.push({
          x: sl.wx,
          y: sl.wy,
          radius: 80 + 3 * Math.sin(this.frame * 0.3),
          shadowRadius: 84,
          r: 1.35 * rv,
          g: 0.78 * rv,
          b: 0.32 * rv,
          castShadows: true,
          revealMap: true,
          cacheKey: sl.cacheKey,
          roomId: sl.roomId,
        });
      } else if (ch === 'K') {
        out.push({ x: sl.wx, y: sl.wy - 2, radius: 36, r: 0.85 * rv, g: 0.38 * rv, b: 1.2 * rv, castShadows: false });
      } else if (ch === 'R') {
        const used = this.usedShrines.has(sl.ty * this.lw + sl.tx);
        const rad = used ? 14 : 38 + 3 * Math.sin(this.frame * 0.12);
        const mult = used ? 0.25 : 1.05;
        out.push({ x: sl.wx, y: sl.wy - 3, radius: rad, r: 1.15 * mult * rv, g: 0.84 * mult * rv, b: 0.34 * mult * rv, castShadows: false });
      } else if (ch === 'E') {
        out.push({
          x: sl.wx,
          y: sl.wy,
          radius: 38,
          shadowRadius: 40,
          r: 0.32 * rv,
          g: 0.95 * rv,
          b: 1.15 * rv,
          castShadows: true,
          revealMap: !hasRooms || sl.roomId === this.activeRoomId,
          cacheKey: sl.cacheKey,
          roomId: sl.roomId,
        });
      } else if (ch === 'U' || ch === 'L') {
        out.push({ x: sl.wx, y: sl.wy, radius: 32, r: 0.4 * rv, g: 0.95 * rv, b: 0.55 * rv, castShadows: false });
      } else if (ch === '4') {
        out.push({ x: sl.wx, y: sl.wy, radius: 13, r: 0.55 * rv, g: 0.42 * rv, b: 0.1 * rv, castShadows: false });
      } else if (ch === '5') {
        out.push({ x: sl.wx, y: sl.wy, radius: 16, r: 0.18 * rv, g: 0.65 * rv, b: 0.72 * rv, castShadows: false });
      } else if (ch === '6') {
        out.push({ x: sl.wx, y: sl.wy, radius: 18, r: 0.78 * rv, g: 0.18 * rv, b: 0.35 * rv, castShadows: false });
      }
    }

    // 6. Unopened Dungeon/Boss Chests & Rare/Epic/Legendary Loot Drops (room-culled!)
    for (let i = 0; i < this.chests.length; i++) {
      const c = this.chests[i];
      if (c.opened || c.tier === 'wooden') continue;
      const wx = c.tx * TILE + 5;
      const wy = c.ty * TILE + 3;
      if (wx < cx0 || wx > cx1 || wy < cy0 || wy > cy1) continue;
      const rv = visFor(wx, hasRooms ? this.roomIdAtTile(c.tx, c.ty) : -1, wy);
      if (rv <= 0.02) continue;
      out.push({
        x: wx,
        y: wy,
        radius: c.tier === 'boss' ? 34 : 24,
        r: (c.tier === 'boss' ? 1.1 : 0.95) * rv,
        g: (c.tier === 'boss' ? 0.45 : 0.78) * rv,
        b: 0.25 * rv,
        castShadows: false,
      });
    }

    for (let i = 0; i < this.drops.length; i++) {
      const d = this.drops[i];
      if (d.x < cx0 || d.x > cx1 || d.y < cy0 || d.y > cy1) continue;
      const rv = visFor(d.x, hasRooms ? this.roomIdAtWorld(d.x, d.y) : -1);
      if (rv <= 0.02) continue;
      if (d.kind === 'item' && d.item) {
        const ri = RARITY_INFO[d.item.rarity];
        out.push({
          x: d.x + 2,
          y: d.y + 2,
          radius: ri.lightRadius,
          r: ri.lightR * rv,
          g: ri.lightG * rv,
          b: ri.lightB * rv,
          castShadows: d.item.rarity === 'legendary' || d.item.rarity === 'epic',
        });
      } else if (d.kind === 'torch') {
        out.push({ x: d.x + 2, y: d.y + 2, radius: 18, r: 0.85 * rv, g: 0.5 * rv, b: 0.2 * rv });
      }
    }

    // 7. Projectiles & Elite/Boss Monster Auras (strictly room-culled so boss aura NEVER bleeds across walls!)
    for (let i = 0; i < this.projectiles.length; i++) {
      const pr = this.projectiles[i];
      if (pr.x < cx0 || pr.x > cx1 || pr.y < cy0 || pr.y > cy1) continue;
      const rv = visFor(pr.x, hasRooms ? this.roomIdAtWorld(pr.x, pr.y) : -1);
      if (rv <= 0.02) continue;
      out.push({
        x: pr.x,
        y: pr.y,
        radius: pr.light.rad,
        r: pr.light.r * rv,
        g: pr.light.g * rv,
        b: pr.light.b * rv,
        castShadows: true,
      });
    }

    for (let i = 0; i < this.enemies.length; i++) {
      const e = this.enemies[i];
      if (e.dead || (!e.elite && !e.isBoss && e.burnTimer <= 0)) continue;
      const ex = e.x + e.w * 0.5;
      const ey = e.y + e.h * 0.5;
      if (ex < cx0 || ex > cx1 || ey < cy0 || ey > cy1) continue;
      const rv = visFor(ex, hasRooms ? this.roomIdAtWorld(ex, ey) : -1);
      if (rv <= 0.02) continue;
      out.push({
        x: ex,
        y: ey,
        radius: e.isBoss ? 40 : 24,
        r: (e.burnTimer > 0 ? 1.1 : e.elite === 'vampiric' ? 0.8 : 1.0) * rv,
        g: (e.burnTimer > 0 ? 0.5 : e.elite === 'gilded' ? 0.8 : 0.3) * rv,
        b: (e.elite === 'vampiric' ? 1.0 : 0.25) * rv,
        castShadows: false,
      });
    }

    return out;
  }

  private buffer: HTMLCanvasElement;
  private outCtx: CanvasRenderingContext2D;
  private presentFit = -1;

  private render() {
    this.renderFrame();
    this.present();
  }

  /**
   * Blit the native 320x180 frame to the visible canvas without reading layout properties.
   * Backing store is capped at 6x (1920x1080) to keep GPU fillrate blazingly fast on 4K/HiDPI displays
   * while remaining an exact integer multiple of 320x180 (zero shimmering columns).
   */
  private present() {
    const out = this.canvas;
    const cssW = this.canvasClientW || out.clientWidth || 0;
    this.canvasClientW = cssW;
    const dpr = (typeof window !== 'undefined' && window.devicePixelRatio) || 1;
    const fit = cssW > 0 ? (cssW * dpr) / VIEW_W : 1;
    const k = clamp(Math.ceil(fit - 0.02), 1, 6);
    const targetW = VIEW_W * k;
    const targetH = VIEW_H * k;
    if (out.width !== targetW || out.height !== targetH) {
      out.width = targetW;
      out.height = targetH;
      this.outCtx.imageSmoothingEnabled = false;
    }
    if (fit !== this.presentFit) {
      this.presentFit = fit;
      if (out.style) {
        const ratio = fit / k;
        const isExact = Math.abs(fit - k) < 0.02 || (ratio >= 1 && Math.abs(ratio - Math.round(ratio)) < 0.02);
        out.style.imageRendering = isExact ? 'pixelated' : 'auto';
      }
    }
    this.outCtx.drawImage(this.buffer, 0, 0, targetW, targetH);
  }

  private renderFrame() {
    const ctx = this.ctx;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = 'source-over';

    // Pixel-stable camera: quantise the camera with the same sub-pixel phase as the hero, so
    // the sprite never jitters by a pixel against the scrolling world while running.
    const maxCamX = Math.max(0, this.lw * TILE - VIEW_W);
    const maxCamY = Math.max(0, this.lh * TILE - VIEW_H);
    const cx = clamp(Math.round(this.camX - this.p.rx), 0, maxCamX);
    const cy = clamp(Math.round(this.camY - this.p.ry), 0, maxCamY);
    let sx = 0;
    let sy = 0;
    if (this.shake > 0 && this.settings.shake) {
      sx = Math.round((Math.random() * 2 - 1) * this.shakeMag);
      sy = Math.round((Math.random() * 2 - 1) * this.shakeMag);
    }
    const vx0 = cx - sx;
    const vy0 = cy - sy;

    // 1. Background sky / pre-baked parallax ridges (Depth 0 only; underground floors have opaque backwalls)
    if (this.hasOpenSky) {
      this.drawParallaxCavern(ctx);
    } else {
      ctx.fillStyle = this.floor.theme.bgDark;
      ctx.fillRect(0, 0, VIEW_W, VIEW_H);
    }

    ctx.setTransform(1, 0, 0, 1, -vx0, -vy0);

    // 2. Blit pre-rendered static backwalls, rock/brick tiles, bridges, spikes, shrooms & stone props in 1 call!
    const srcX = clamp(vx0, 0, Math.max(0, this.tileLayer.width - 1));
    const srcY = clamp(vy0, 0, Math.max(0, this.tileLayer.height - 1));
    const srcW = Math.min(VIEW_W + (vx0 < 0 ? vx0 : 0), this.tileLayer.width - srcX);
    const srcH = Math.min(VIEW_H + (vy0 < 0 ? vy0 : 0), this.tileLayer.height - srcY);
    if (srcW > 0 && srcH > 0) {
      ctx.drawImage(this.tileLayer, srcX, srcY, srcW, srcH, srcX, srcY, srcW, srcH);
    }

    const hasRooms = this.activeRoomId >= 0;
    const rAlpha = this.roomAlpha;
    const cullX0 = vx0 - 20;
    const cullX1 = vx0 + VIEW_W + 20;
    const cullY0 = vy0 - 20;
    const cullY1 = vy0 + VIEW_H + 24;

    // 2a. Handcrafted background & architectural props (tent, bunting, well, minecart, banners, cellar furniture...)
    const pCx = this.p.x + this.p.w * 0.5;
    const pCy = this.p.y + this.p.h * 0.5;
    const props = this.floor.props;
    for (let i = 0; i < props.length; i++) {
      const pr = props[i];
      if (this.secretVisById(pr.secretId) <= 0.02) continue;
      const wx = pr.tx * TILE;
      const wy = pr.ty * TILE;
      const maxX = pr.kind === 'bunting' ? (pr.span ?? pr.tx + 8) * TILE + 8 : pr.kind === 'rail' ? wx + (pr.span ?? 4) * TILE : wx + 28;
      if (maxX < cullX0 - 16 || wx > cullX1 + 16 || wy + 48 < cullY0 - 28 || wy - 42 > cullY1) continue;
      if (hasRooms && this.roomAlphaAt(wx + 4, wy + 4) <= 0.02) continue;
      drawSpecialProp(ctx, pr, this.floor.theme, this.frame, pCx, pCy);
    }

    // 2b. Compact animated / interactive tile overlays (torches, crates, urns, shrines, bounce shrooms, crumble, stations)
    for (let i = 0; i < this.animTiles.length; i++) {
      const at = this.animTiles[i];
      if (hasRooms && at.roomId >= 0 && rAlpha[at.roomId] <= 0.02) continue;
      if (this.secretVisAtTile(at.tx, at.ty) <= 0.02) continue;
      const wx = at.tx * TILE;
      const wy = at.ty * TILE;
      if (wx < cullX0 || wx > cullX1 || wy < cullY0 || wy > cullY1) continue;
      this.drawTile(ctx, at.ch, at.tx, at.ty);
    }

    // 2b2. Fading dissolved illusory wall tiles
    for (let i = 0; i < this.dissolveTiles.length; i++) {
      const dt = this.dissolveTiles[i];
      ctx.globalAlpha = (dt.life / dt.maxLife) * 0.85;
      ctx.fillStyle = dt.brick ? this.floor.theme.brick : this.floor.theme.stone;
      ctx.fillRect(dt.tx * TILE, dt.ty * TILE, TILE, TILE);
    }
    ctx.globalAlpha = 1;

    // 2c. Ore twinkle glints & mining crack overlays (base rock + nuggets already baked in tileLayer!)
    const glintFrame = this.frame >> 3;
    for (let i = 0; i < this.oreTiles.length; i++) {
      const ot = this.oreTiles[i];
      if (hasRooms && ot.roomId >= 0 && rAlpha[ot.roomId] <= 0.02) continue;
      const wx = ot.tx * TILE;
      const wy = ot.ty * TILE;
      if (wx < cullX0 || wx > cullX1 || wy < cullY0 || wy > cullY1) continue;
      if ((glintFrame + ot.tx * 5 + ot.ty * 3) % 14 === 0) {
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(wx + 2, wy + 2, 1, 1);
        ctx.globalAlpha = 0.5;
        ctx.fillRect(wx + 1, wy + 2, 3, 1);
        ctx.fillRect(wx + 2, wy + 1, 1, 3);
        ctx.globalAlpha = 1;
      }
      if (this.oreDamage.has(ot.key)) {
        ctx.fillStyle = '#120d1a';
        ctx.fillRect(wx + 3, wy + 1, 1, 5);
        ctx.fillRect(wx + 2, wy + 4, 3, 1);
      }
    }

    this.drawDecor(ctx, false);
    this.drawDrips(ctx);
    this.drawCritters(ctx, false);

    // 3. Chests (frustum + room + secret culled)
    for (let i = 0; i < this.chests.length; i++) {
      const c = this.chests[i];
      const wx = c.tx * TILE;
      const wy = c.ty * TILE;
      if (wx < cullX0 || wx > cullX1 || wy < cullY0 || wy > cullY1) continue;
      if (this.secretVisAtTile(c.tx, c.ty) <= 0.02) continue;
      if (hasRooms && this.roomAlphaAt(wx + 4, wy + 4) <= 0.02) continue;
      const pal = c.tier === 'boss' ? CHEST_BOSS_PAL : c.tier === 'dungeon' ? CHEST_DUNGEON_PAL : CHEST_PAL;
      drawBlobShadow(ctx, wx + 4, wy + 8, 11, 0.5);
      drawSprite(ctx, c.opened ? CHEST_OPEN : CHEST_CLOSED, pal, wx - 1, wy + 1);
    }

    // 4. Thrown Torches (frustum + room culled)
    for (let i = 0; i < this.torches.length; i++) {
      const t = this.torches[i];
      if (t.x < cullX0 || t.x > cullX1 || t.y < cullY0 || t.y > cullY1) continue;
      if (hasRooms && this.roomAlphaAt(t.x, t.y) <= 0.02) continue;
      const fl = ((this.frame + (t.seed | 0)) >> 2) & 1;
      drawSprite(ctx, fl ? TORCH_A : TORCH_B, TORCH_PAL, Math.round(t.x) - 1, Math.round(t.y) - 2);
    }

    // 5. Loot Drops (frustum + room culled)
    for (let i = 0; i < this.drops.length; i++) {
      const d = this.drops[i];
      if (d.x < cullX0 || d.x > cullX1 || d.y < cullY0 || d.y > cullY1) continue;
      if (hasRooms && this.roomAlphaAt(d.x, d.y) <= 0.02) continue;
      this.drawDrop(ctx, d);
    }

    // 6. Enemies & Player (strictly frustum + room culled — never draw bosses in hidden rooms!)
    for (let i = 0; i < this.enemies.length; i++) {
      const e = this.enemies[i];
      if (e.dead) continue;
      if (e.x + e.w < cullX0 || e.x > cullX1 || e.y + e.h < cullY0 || e.y > cullY1) continue;
      if (hasRooms && this.roomAlphaAt(e.x + e.w * 0.5, e.y + e.h * 0.5) <= 0.02) continue;
      this.drawEnemy(ctx, e);
    }
    this.drawPlayer(ctx);

    // 7. Non-emissive dust/stone particles
    for (let i = 0; i < this.particles.length; i++) {
      const q = this.particles[i];
      if (q.emissive) continue;
      if (q.x < cullX0 || q.x > cullX1 || q.y < cullY0 || q.y > cullY1) continue;
      if (hasRooms && this.roomAlphaAt(q.x, q.y) <= 0.02) continue;
      const lf = Math.max(0, q.life / q.max);
      ctx.globalAlpha = q.shrink ? (lf > 0.45 ? 0.85 : lf > 0.2 ? 0.6 : 0.35) : lf;
      const sz = q.shrink && lf < 0.55 ? Math.max(1, q.size - 1) : q.size;
      ctx.fillStyle = q.color;
      ctx.fillRect(Math.round(q.x), Math.round(q.y) - (sz - 1), sz, sz);
    }
    this.drawMotes(ctx, false);
    ctx.globalAlpha = 1;

    // 8. OPTIMIZED PIXEL-ART LIGHTING + INTEGRATED ROOM SHROUD (Shadow-cast + 4x4 Bayer Dither + Glow)
    const lights = this.gatherLights();
    const amb = this.floor.theme.ambientLight;
    this.lighting.renderAndComposite(
      ctx,
      vx0,
      vy0,
      lights,
      this.opaqueGrid,
      this.opaqueVersion,
      amb.r * 1.6,
      amb.g * 1.6,
      amb.b * 1.6,
      this.floor.surfaceLightCutoffX,
      this.revealed,
      this.lw,
      this.lh,
      this.roomVisObj
    );

    // 9. EMISSIVE POST-PASS (Room & line-of-sight masked so nothing leaks through walls!)
    ctx.setTransform(1, 0, 0, 1, -vx0, -vy0);
    const pcx = this.p.x + this.p.w * 0.5;
    const pcy = this.p.y + this.p.h * 0.5;

    // Eerie glowing monster eyes glinting inside YOUR visible room (never through walls or other rooms!)
    for (let i = 0; i < this.enemies.length; i++) {
      const e = this.enemies[i];
      if (e.dead) continue;
      if (e.x + e.w < cullX0 || e.x > cullX1 || e.y + e.h < cullY0 || e.y > cullY1) continue;
      const ecx = e.x + e.w * 0.5;
      const ecy = e.y + e.h * 0.5;
      const rv = hasRooms ? this.roomAlphaAt(ecx, ecy) : 1;
      if (rv <= 0.15) continue;
      if (e.kind === 'bat' || e.kind === 'spider' || e.kind === 'skeleton') {
        if (this.hasLineOfSight(pcx, pcy, ecx, ecy)) {
          ctx.fillStyle = '#ff3b5c';
          ctx.globalAlpha = 0.75 * rv;
          ctx.fillRect(Math.round(e.x + 2), Math.round(e.y + 2), 1, 1);
          ctx.fillRect(Math.round(e.x + 5), Math.round(e.y + 2), 1, 1);
        }
      }
      // Mini HP bar above damaged visible enemies
      if (!e.isBoss && e.hp < e.maxHp) {
        const bw = Math.max(10, e.w + 2);
        const bx = Math.round(ecx - bw / 2);
        const by = Math.round(e.y - 4);
        ctx.globalAlpha = 0.9 * rv;
        ctx.fillStyle = '#120b1c';
        ctx.fillRect(bx, by, bw, 2);
        ctx.fillStyle = e.elite ? '#ffd23f' : '#ff4d6a';
        ctx.fillRect(bx, by, Math.max(1, Math.round((e.hp / e.maxHp) * bw)), 2);
      }
      if (e.alertT > 0) {
        ctx.globalAlpha = rv;
        drawPixelText(ctx, '!', Math.round(ecx), Math.round(e.y - 13), '#ff4d6a', {
          align: 'center',
          scale: 2,
          outline: '#12060c',
        });
      }
    }
    ctx.globalAlpha = 1;

    // Vertical Loot Beams for Rare / Epic / Legendary Item Drops (room-masked!)
    for (let i = 0; i < this.drops.length; i++) {
      const d = this.drops[i];
      if (d.kind !== 'item' || !d.item) continue;
      if (d.x < cullX0 || d.x > cullX1 || d.y < cullY0 || d.y > cullY1 + 30) continue;
      const rv = hasRooms ? this.roomAlphaAt(d.x, d.y) : 1;
      if (rv <= 0.1) continue;
      const r = d.item.rarity;
      if (r === 'rare' || r === 'epic' || r === 'legendary') {
        const col = RARITY_INFO[r].color;
        const beamH = r === 'legendary' ? 28 : r === 'epic' ? 20 : 13;
        const bx = Math.round(d.x + 2);
        const by = Math.round(d.y);
        ctx.globalAlpha = (0.35 + 0.2 * Math.sin(this.frame * 0.15 + d.age)) * rv;
        ctx.fillStyle = col;
        ctx.fillRect(bx, by - beamH, 1, beamH);
        if (r === 'legendary') {
          ctx.globalAlpha = 0.2 * rv;
          ctx.fillRect(bx - 1, by - beamH + 4, 3, beamH - 4);
        }
      }
    }
    ctx.globalAlpha = 1;

    // Glowing prop accents (candle flames, lanterns, bunting bulbs, cauldron wisps, nearby secret runes)
    for (let i = 0; i < props.length; i++) {
      const pr = props[i];
      if (pr.kind !== 'candle' && pr.kind !== 'lantern' && pr.kind !== 'bunting' && pr.kind !== 'cauldron' && pr.kind !== 'rune') continue;
      const sv = this.secretVisById(pr.secretId);
      if (sv <= 0.1) continue;
      const wx = pr.tx * TILE;
      const wy = pr.ty * TILE;
      const maxX = pr.kind === 'bunting' ? (pr.span ?? pr.tx + 8) * TILE + 8 : wx + 12;
      if (maxX < cullX0 || wx > cullX1 || wy < cullY0 - 16 || wy > cullY1 + 16) continue;
      if (hasRooms && this.roomAlphaAt(wx + 4, wy + 4) <= 0.2) continue;
      if (!hasRooms && this.hasOpenSky && wx >= 67 * TILE && this.p.x < 52 * TILE) continue;
      drawSpecialPropEmissive(ctx, pr, this.floor.theme, this.frame, pcx, pcy);
    }

    // Glowing crystals, lava vents, fireflies, drifting spores and tight station markers
    this.drawDecor(ctx, true);
    this.drawCritters(ctx, true);
    this.drawMotes(ctx, true);
    this.drawMarkers(ctx);
    this.drawSlash(ctx);

    // Projectiles (Crescent Waves & Necro Spells)
    for (let i = 0; i < this.projectiles.length; i++) {
      const pr = this.projectiles[i];
      if (pr.x < cullX0 || pr.x > cullX1 || pr.y < cullY0 || pr.y > cullY1) continue;
      if (hasRooms && this.roomAlphaAt(pr.x, pr.y) <= 0.1) continue;
      fillCircle(ctx, pr.x, pr.y, pr.radius, pr.color);
      fillCircle(ctx, pr.x, pr.y, Math.max(1, pr.radius - 1.5), '#ffffff');
    }

    // Shockwave Rings (Sunburst Nova, Level Up, Boss Slam)
    for (let i = 0; i < this.rings.length; i++) {
      const r = this.rings[i];
      if (hasRooms && this.roomAlphaAt(r.x, r.y) <= 0.1) continue;
      drawPixelRing(ctx, r.x, r.y, r.r, r.color, Math.max(0, r.life / r.maxLife));
    }
    ctx.globalAlpha = 1;

    // Emissive sparks & embers
    for (let i = 0; i < this.particles.length; i++) {
      const q = this.particles[i];
      if (!q.emissive) continue;
      if (q.x < cullX0 || q.x > cullX1 || q.y < cullY0 || q.y > cullY1) continue;
      const rv = hasRooms ? this.roomAlphaAt(q.x, q.y) : 1;
      if (rv <= 0.1) continue;
      const lf = Math.max(0, q.life / q.max) * rv;
      ctx.fillStyle = q.color;
      if (q.vx * q.vx + q.vy * q.vy > 0.5) {
        ctx.globalAlpha = lf * 0.45;
        ctx.fillRect(Math.round(q.x - q.vx), Math.round(q.y - q.vy), q.size, q.size);
      }
      ctx.globalAlpha = lf;
      ctx.fillRect(Math.round(q.x), Math.round(q.y), q.size, q.size);
    }
    ctx.globalAlpha = 1;

    // Crisp Pixel Floating Combat Numbers (4x5 bitmap font, no antialiasing)
    for (let i = 0; i < this.texts.length; i++) {
      const t = this.texts[i];
      const s = t.big && t.text.length <= 12 ? 2 : 1;
      ctx.globalAlpha = Math.min(1, (t.life / t.maxLife) * 1.6);
      drawPixelText(ctx, t.text, t.x, t.y - 5 * s, t.color, { align: 'center', scale: s, outline: '#090612' });
    }
    ctx.globalAlpha = 1;

    // Subtle Aim Reticle when using Mouse Aim inside caves
    if (this.useMouseAim && !this.paused && this.p.state !== 'dead') {
      const mx = Math.round(this.mouseWorldX);
      const my = Math.round(this.mouseWorldY);
      ctx.fillStyle = 'rgba(255, 210, 102, 0.75)';
      ctx.fillRect(mx - 2, my, 1, 1);
      ctx.fillRect(mx + 2, my, 1, 1);
      ctx.fillRect(mx, my - 2, 1, 1);
      ctx.fillRect(mx, my + 2, 1, 1);
    }

    if (this.debug.hitboxes) this.drawDebugBoxes(ctx);

    // Screen-space pre-baked vignette, damage flash, low-health pulse and transition fade
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.drawImage(this.vignetteCanvas, 0, 0);

    const hpFrac = this.p.hp / Math.max(1, this.stats.maxHp);
    const red = Math.max(this.hurtFlash / 10, this.p.state !== 'dead' && hpFrac < 0.3 ? 0.3 + 0.2 * Math.sin(this.frame * 0.16) : 0);
    if (red > 0) {
      ctx.globalAlpha = Math.min(0.6, red * 0.7);
      ctx.drawImage(this.dmgVigCanvas, 0, 0);
      ctx.globalAlpha = 1;
    }

    const fade =
      this.p.state === 'dead'
        ? Math.min(1, (65 - this.deadTimer) / 28)
        : this.fadeIn > 0
          ? Math.min(1, this.fadeIn / 22)
          : 0;
    if (fade > 0) {
      ctx.globalAlpha = fade;
      ctx.fillStyle = '#08050f';
      ctx.fillRect(0, 0, VIEW_W, VIEW_H);
      ctx.globalAlpha = 1;
    }

    if (this.debug.overlay) {
      const p = this.p;
      const lines = [
        `FPS ${Math.round(this.fpsEma)}  ${this.frameMsEma.toFixed(1)}MS`,
        `POS ${Math.round(p.x)},${Math.round(p.y)}  RM ${this.activeRoomId >= 0 ? this.activeRoomId : 'CAMP'}`,
        `VEL ${p.vx.toFixed(2)},${p.vy.toFixed(2)}`,
        `${p.state.toUpperCase()}${p.onGround ? ' GROUND' : ''}${p.onWall ? ' WALL' : ''}`,
      ];
      for (let i = 0; i < lines.length; i++) {
        drawPixelText(ctx, lines[i], 4, 40 + i * 7, '#9dffb0', { outline: '#06120a' });
      }
    }
  }

  /** Hitbox overlay (world space). */
  private drawDebugBoxes(ctx: CanvasRenderingContext2D) {
    const box = (b: { x: number; y: number; w: number; h: number }, col: string) => {
      ctx.strokeStyle = col;
      ctx.lineWidth = 1;
      ctx.strokeRect(Math.round(b.x) + 0.5, Math.round(b.y) + 0.5, b.w - 1, b.h - 1);
    };
    ctx.globalAlpha = 0.95;
    box(this.p, '#5cffa0');
    for (const e of this.enemies) if (!e.dead) box(e, '#ff4d6a');
    for (const d of this.drops) box(d, '#ffe066');
    for (const c of this.chests) box({ x: c.tx * TILE, y: c.ty * TILE, w: TILE, h: TILE }, '#5ceeff');
    // camera centre + player anchor
    ctx.fillStyle = '#ff00ff';
    ctx.fillRect(Math.round(this.camX + VIEW_W / 2), Math.round(this.camY + VIEW_H / 2), 1, 1);
    ctx.globalAlpha = 1;
  }

  // ----- Debug / cheat actions (driven by the React debug panel) ------------

  private applyInfiniteResources() {
    const s = this.stats;
    this.rpg.torches = Math.max(this.rpg.torches, s.maxTorches);
    this.rpg.flasks = Math.max(this.rpg.flasks, s.maxFlasks);
    this.p.dashesLeft = Math.max(this.p.dashesLeft, s.maxDashes);
  }

  getDebugInfo(): DebugInfo {
    const p = this.p;
    return {
      fps: Math.round(this.fpsEma),
      frameMs: Math.round(this.frameMsEma * 10) / 10,
      x: p.x + p.rx,
      y: p.y + p.ry,
      vx: p.vx,
      vy: p.vy,
      state: p.state,
      onGround: p.onGround,
      onWall: p.onWall,
      camX: this.camX,
      camY: this.camY,
      enemies: this.enemies.filter((e) => !e.dead).length,
      drops: this.drops.length,
      particles: this.particles.length,
      torches: this.torches.length,
      frame: this.frame,
      levelW: this.lw,
      levelH: this.lh,
    };
  }

  setDebug(patch: Partial<DebugFlags>) {
    this.debug = { ...this.debug, ...patch };
    if (patch.fly === false) {
      this.p.vx = 0;
      this.p.vy = 0;
    }
  }

  /** Advance the frozen simulation by `n` ticks. */
  debugStep(n = 1) {
    if (this.debug.freeze) this.debugStepReq += n;
  }

  debugTeleport(x: number, y: number) {
    const p = this.p;
    p.x = Math.round(clamp(x, 0, this.lw * TILE - p.w));
    p.y = Math.round(clamp(y, 0, this.lh * TILE - p.h));
    p.rx = 0;
    p.ry = 0;
    p.vx = 0;
    p.vy = 0;
    if (this.roomAlpha.length > 0) {
      const rid = this.roomIdAtWorld(p.x + p.w * 0.5, p.y + p.h * 0.5);
      this.activeRoomId = rid;
      this.roomAlpha.fill(0);
      if (rid >= 0) {
        this.roomAlpha[rid] = 1;
        this.roomVisited[rid] = 1;
      }
      if (this.roomVisObj) this.roomVisObj.activeId = rid;
    }
    this.snapCam = true;
    this.camTransition = false;
    this.burst(p.x + 3, p.y + 5, 10, '#d39bff', 1.6, 0, 1, true);
  }

  debugTeleportToSpawn() {
    this.debugTeleport(this.spawnPt.x, this.spawnPt.y);
  }

  debugAddGold(n: number) {
    this.rpg.gold = Math.max(0, this.rpg.gold + n);
    this.pushEvent(`${n >= 0 ? '+' : ''}${n}G`, '#ffe066', 'coin');
    saveRpgState(this.rpg);
  }

  debugAddMaterials(n: number) {
    for (const m of Object.keys(this.rpg.materials) as MaterialId[]) this.rpg.materials[m] += n;
    this.pushEvent(`+${n} OF EVERY ORE`, '#5ceeff');
    saveRpgState(this.rpg);
  }

  debugLevelUp(levels = 1) {
    for (let i = 0; i < levels; i++) {
      const need = Math.max(1, this.rpg.xpNext - this.rpg.xp);
      this.gainXp(Math.ceil(need / Math.max(0.01, this.stats.xpMult)) + 1);
    }
  }

  debugAddSkillPoints(n: number) {
    this.rpg.skillPoints += n;
    this.rpg.totalSkillPointsEarned += n;
    this.pushEvent(`+${n} SKILL POINTS`, '#ffe066', 'star');
    saveRpgState(this.rpg);
  }

  debugMaxSkills() {
    for (const n of SKILL_NODES) this.rpg.skills[n.id] = n.maxRank;
    this.syncStats(false);
    this.pushEvent('ALL SKILLS MAXED', '#cf6eff', 'star');
  }

  debugGiveItem(rarity: Rarity, slot?: EquipSlot, count = 1) {
    let n = 0;
    const depth = Math.max(1, this.floor.depth, this.rpg.maxDepthReached);
    for (let i = 0; i < count; i++) {
      if (this.rpg.bag.length >= MAX_BAG_SIZE) break;
      this.rpg.bag.push(generateItem(depth, this.stats.luckPct, 0, slot, rarity));
      n++;
    }
    this.newBagCount += n;
    if (n === 0) this.pushEvent('BAG IS FULL', '#ff4d6a', 'skull');
    else this.sfx.play('loot');
    saveRpgState(this.rpg);
  }

  debugRefill() {
    this.p.hp = this.stats.maxHp;
    this.rpg.torches = Math.max(this.rpg.torches, this.stats.maxTorches);
    this.rpg.flasks = this.stats.maxFlasks;
    this.p.dashesLeft = this.stats.maxDashes;
    this.sfx.play('heal');
  }

  debugSetTorches(n: number) {
    this.rpg.torches = Math.max(0, n);
  }

  debugKillAll() {
    for (const e of this.enemies) {
      if (e.dead) continue;
      e.hp = 0;
      this.killEnemy(e);
    }
  }

  debugSpawnEnemy(kind: EnemyKind, elite?: EliteAffix, boss = false) {
    const p = this.p;
    const ty = Math.floor((p.y + p.h - 1) / TILE);
    const depth = Math.max(1, this.floor.depth);
    for (const off of [30, 22, 38, -30, -22, 0]) {
      const tx = Math.floor((p.x + p.w / 2 + p.facing * off) / TILE);
      if (this.solidAt(tx * TILE, (ty - 1) * TILE, TILE, TILE * 2)) continue;
      this.enemies.push(this.createEnemy(kind, tx, ty, depth, elite, boss));
      this.totalFloorEnemies++;
      return;
    }
    this.pushEvent('NO ROOM TO SPAWN', '#ff4d6a');
  }

  debugRevealMap() {
    this.revealed.fill(1);
    this.pushEvent('MAP REVEALED', '#5ceeff', 'star');
  }

  debugDropGold(n = 10) {
    for (let i = 0; i < n; i++) this.spawnDrop(this.p.x + 3, this.p.y, 'coin', 10);
  }

  debugUnlockDepth(d: number) {
    this.rpg.maxDepthReached = Math.max(this.rpg.maxDepthReached, d);
    saveRpgState(this.rpg);
  }
}
