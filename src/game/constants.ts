// Core rendering, physics, lighting, and ARPG constants for Emberdelve.
// Built on the native 320x180 pixel-art resolution with nearest-neighbour scaling.

export const VIEW_W = 320;
export const VIEW_H = 180;
export const TILE = 8;
export const STEP = 1 / 60;

export const PLAYER_W = 6;
export const PLAYER_H = 10;

// Tuned in "pixels per frame" at a fixed 60 Hz step for deliberate, grounded cave exploration.
export const PHYS = {
  maxRun: 1.42,
  runAccel: 0.5,
  airAccel: 0.42,
  groundFriction: 0.86,
  airFriction: 0.52,
  gravity: 0.37,
  maxFall: 4.5,
  fastFall: 5.7,
  wallSlide: 0.62,
  jumpSpeed: -4.78,
  jumpCutSpeed: -1.1,
  jumpBuffer: 7,
  coyote: 6,
  springSpeed: -6.85,
  wallJumpX: 2.05,
  wallJumpY: -4.3,
  wallJumpLock: 6,
  wallGrace: 6,
  dashSpeed: 3.55,
  dashTime: 9,
  dashBuffer: 6,
  pogoBounce: -4.15,
  // --- Game-feel helpers ---
  /** The hero falls harder than they rise so jumps feel crisp and weighty rather than floaty. */
  fallGravityMult: 1.72,
  /** Gravity multiplier near jump apex (close to 1 = almost no artificial float). */
  apexHang: 0.98,
  /** Extra ground acceleration while reversing direction for crisp turn-arounds. */
  turnBoost: 2.2,
  /** How quickly speed above the run cap settles back to normal pace. */
  overSpeedDecelGround: 0.46,
  overSpeedDecelAir: 0.32,
  /** Pixels the hero may be nudged sideways to slip past a ceiling corner when jumping. */
  cornerSlip: 3,
  /** Pixels the hero may be lifted to clear a ledge lip clipped with the toes. */
  ledgePop: 3,
  dashLedgePop: 4,
  /** Jumping out of a grounded dash keeps a controlled forward burst. */
  dashJumpX: 2.15,
  dashJumpY: -4.25,
};

/** Camera feel. Grounded, steady tracking with subtle lookahead and minimal lag. */
export const CAM = {
  /** Per-frame ease of the gentle facing/velocity lookahead (0..1). */
  lookRate: 0.1,
  /** Base + distance-proportional follow rate (per frame). */
  followBaseX: 0.32,
  followBaseY: 0.28,
  /** Farthest the view may ever trail the hero, in native pixels. */
  maxLagX: 6,
  maxLagY: 8,
  /** Half-height of the tiny vertical dead zone while running on flat ground. */
  groundDeadzone: 4,
};

export const PHYS_DEFAULTS = { ...PHYS };
export const CAM_DEFAULTS = { ...CAM };

export const TORCH_BASE_LIFE = 60 * 75; // 75 seconds per thrown torch
export const CRUMBLE_DELAY = 26;
export const CRUMBLE_RESPAWN = 180;

export type Rarity = 'common' | 'uncommon' | 'rare' | 'epic' | 'legendary';

export const RARITY_ORDER: Rarity[] = ['common', 'uncommon', 'rare', 'epic', 'legendary'];

export const RARITY_INFO: Record<
  Rarity,
  {
    label: string;
    color: string;
    bg: string;
    border: string;
    lightR: number;
    lightG: number;
    lightB: number;
    lightRadius: number;
    mult: number;
  }
> = {
  common: {
    label: 'Common',
    color: '#d8d6e4',
    bg: '#1c1926',
    border: '#6e6a82',
    lightR: 0.35,
    lightG: 0.35,
    lightB: 0.4,
    lightRadius: 12,
    mult: 1.0,
  },
  uncommon: {
    label: 'Uncommon',
    color: '#63e683',
    bg: '#13261b',
    border: '#35a856',
    lightR: 0.25,
    lightG: 0.85,
    lightB: 0.42,
    lightRadius: 18,
    mult: 1.28,
  },
  rare: {
    label: 'Rare',
    color: '#52b4ff',
    bg: '#121f33',
    border: '#3282db',
    lightR: 0.28,
    lightG: 0.68,
    lightB: 1.05,
    lightRadius: 26,
    mult: 1.65,
  },
  epic: {
    label: 'Epic',
    color: '#cf6eff',
    bg: '#241333',
    border: '#a142db',
    lightR: 0.85,
    lightG: 0.35,
    lightB: 1.15,
    lightRadius: 34,
    mult: 2.15,
  },
  legendary: {
    label: 'Legendary',
    color: '#ffbe3d',
    bg: '#30200e',
    border: '#f59e1b',
    lightR: 1.25,
    lightG: 0.82,
    lightB: 0.22,
    lightRadius: 46,
    mult: 2.9,
  },
};

export type MaterialId = 'coal' | 'copper' | 'iron' | 'goldOre' | 'mythril' | 'embercore';

export const MATERIAL_INFO: Record<
  MaterialId,
  { name: string; short: string; color: string; shine: string; minDepth: number; value: number }
> = {
  coal: { name: 'Ember Coal', short: 'COAL', color: '#3b3745', shine: '#ff8533', minDepth: 1, value: 4 },
  copper: { name: 'Copper Ore', short: 'COPR', color: '#c96c3e', shine: '#ffa570', minDepth: 1, value: 8 },
  iron: { name: 'Iron Ore', short: 'IRON', color: '#8f9bb3', shine: '#dce5f7', minDepth: 1, value: 14 },
  goldOre: { name: 'Sun Gold', short: 'GOLD', color: '#e6ad29', shine: '#fff08a', minDepth: 2, value: 26 },
  mythril: { name: 'Mythril Shard', short: 'MYTH', color: '#3ed4d9', shine: '#b8ffff', minDepth: 3, value: 48 },
  embercore: { name: 'Abyssal Core', short: 'CORE', color: '#ff3d6e', shine: '#ffb8cc', minDepth: 4, value: 90 },
};
