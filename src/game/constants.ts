// Core rendering and physics constants for Wonderpeak.
// The game renders at a native 320x180 resolution and is scaled up with
// nearest-neighbour filtering to keep the pixel-art crisp.

export const VIEW_W = 320;
export const VIEW_H = 180;
export const TILE = 8;
export const STEP = 1 / 60;

export const PLAYER_W = 6;
export const PLAYER_H = 10;

// Tuned in "pixels per frame" at a fixed 60 Hz step, Celeste style.
export const PHYS = {
  maxRun: 2.0,
  runAccel: 0.45,
  airAccel: 0.3,
  groundFriction: 0.5,
  airFriction: 0.12,
  gravity: 0.32,
  maxFall: 3.4,
  fastFall: 4.8,
  wallSlide: 1.1,
  jumpSpeed: -4.2,
  jumpCutSpeed: -2.3,
  jumpBuffer: 6,
  coyote: 6,
  springSpeed: -6.4,
  wallJumpX: 3.1,
  wallJumpY: -3.9,
  wallJumpLock: 12,
  wallGrace: 6,
  dashSpeed: 5,
  dashTime: 9,
  dashBuffer: 5,
  stompBounce: -3.4,
  stompBounceHigh: -4.6,
  bloomBounce: -3.6,
};

export const WONDER_DURATION = 360; // frames enemies stay "bloomed"
export const FLOWER_COOLDOWN = 240;
export const CRYSTAL_RESPAWN = 150;
export const CRUMBLE_DELAY = 26;
export const CRUMBLE_RESPAWN = 170;

export const QUIPS: string[] = [
  "Ooh! Hold on to your petals!",
  "The whole mountain just bloomed!",
  "Pink ones are solid now. Blue ones are dreamy.",
  "Shh... the bugs are feeling very silly.",
  "Did you feel that? The wind changed direction!",
  "Tap the petals. Watch the world rearrange.",
  "Every bloom is a door. Every door is a bloom.",
  "Careful! Some things are still very much sharp.",
  "Take a breath, then take the dash.",
  "Fly true, little one. The summit is listening.",
];
