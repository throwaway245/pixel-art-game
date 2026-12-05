// Core rendering, physics, lighting, and ARPG constants for Emberdelve.
// Built on the native 320x180 pixel-art resolution with nearest-neighbour scaling.

export const VIEW_W = 320;
export const VIEW_H = 180;
export const TILE = 8;
export const STEP = 1 / 60;

export const PLAYER_W = 6;
export const PLAYER_H = 10;

// Tuned in "pixels per frame" at a fixed 60 Hz step, Celeste style (from base game).
export const PHYS = {
  maxRun: 2.15,
  runAccel: 0.8,
  airAccel: 0.62,
  groundFriction: 0.62,
  airFriction: 0.24,
  gravity: 0.3,
  maxFall: 4.1,
  fastFall: 5.3,
  wallSlide: 0.95,
  jumpSpeed: -4.35,
  jumpCutSpeed: -2.0,
  jumpBuffer: 8,
  coyote: 7,
  springSpeed: -6.4,
  wallJumpX: 3.15,
  wallJumpY: -4.05,
  wallJumpLock: 10,
  wallGrace: 7,
  dashSpeed: 5.45,
  dashTime: 9,
  dashBuffer: 7,
  pogoBounce: -3.9,
  // --- Game-feel helpers ---
  /** The hero falls this much harder than they rise (enemies keep plain gravity). Rising is untouched, so jump height is unchanged. */
  fallGravityMult: 1.5,
  /** Gravity multiplier at the top of a held jump. 1 = no hang time. */
  apexHang: 0.86,
  /** Extra ground acceleration while reversing direction (snappier turn-arounds). */
  turnBoost: 1.6,
  /** How slowly speed above the run cap bleeds off while still holding that direction. */
  overSpeedDecelGround: 0.16,
  overSpeedDecelAir: 0.07,
  /** Pixels the hero may be nudged sideways to slip past a ceiling corner when jumping. */
  cornerSlip: 3,
  /** Pixels the hero may be lifted to clear a ledge lip clipped with the toes. */
  ledgePop: 3,
  dashLedgePop: 4,
  /** Jumping out of a grounded dash keeps this much horizontal speed. */
  dashJumpX: 3.3,
  dashJumpY: -3.95,
};

/** Camera feel. Stiffer = the view stays locked to the hero; lower = looser and floatier. */
export const CAM = {
  /** Per-frame ease of the velocity/facing lookahead (0..1). */
  lookRate: 0.2,
  /** Base + distance-proportional follow rate (per frame). */
  followBaseX: 0.15,
  followBaseY: 0.12,
  /** Farthest the view may ever trail the hero, in native pixels. */
  maxLagX: 14,
  maxLagY: 18,
  /** Half-height of the dead zone while standing/running on the ground. */
  groundDeadzone: 12,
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
