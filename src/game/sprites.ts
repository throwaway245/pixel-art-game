// Pixel-art sprites. Each sprite is a list of rows; every character maps to a
// colour in the palette object. '.' (or any unmapped char) is transparent.

export type Palette = Record<string, string>;

export function drawRows(
  ctx: CanvasRenderingContext2D,
  rows: string[],
  pal: Palette,
  x: number,
  y: number,
  flip = false
) {
  for (let r = 0; r < rows.length; r++) {
    const row = rows[r];
    for (let c = 0; c < row.length; c++) {
      const col = pal[row[c]];
      if (!col) continue;
      const px = flip ? row.length - 1 - c : c;
      ctx.fillStyle = col;
      ctx.fillRect(Math.round(x) + px, Math.round(y) + r, 1, 1);
    }
  }
}

// --- Player: Mira, the climber (8x10). Hair turns blue while dash is spent. ---
const P_TOP = ['..HHHH..', '.HHHHHHH', '.HSSSSH.', '.HSESES.', '..SSSS..'];
const P_BODY = ['..BBBB..', '.BBBBBB.'];

export const PLAYER_POSES = {
  stand: [...P_TOP, ...P_BODY, '..BBBB..', '..D..D..', '..D..D..'],
  runA: [...P_TOP, ...P_BODY, '..BBBB..', '.DD..D..', '.D...DD.'],
  runB: [...P_TOP, ...P_BODY, '..BBBB..', '..D.DD..', '..DD....'],
  air: [...P_TOP, ...P_BODY, '..BBBB..', '..D..D..', '.D....D.'],
  slide: [...P_TOP, '.BBBBBB.', 'BBBBBBB.', 'BBBBBB..', 'DD......', 'D.......'],
};

export function playerPalette(hair: string): Palette {
  return {
    H: hair,
    S: '#ffd9bf',
    E: '#1a1c2c',
    B: '#4b3a8f',
    D: '#1c1b2e',
  };
}

// --- Puffbug: a fuzzy purple hopper (8x8). ---
export const PUFF_ROWS = [
  '..OOOO..',
  '.OOOOOO.',
  '.OWEOWE.',
  '.OOOOOO.',
  'OOOOOOOO',
  '.OOOOOO.',
  'L.L..L.L',
  '........',
];
export const PUFF_PAL: Palette = { O: '#8f5cff', W: '#ffffff', E: '#1a1c2c', L: '#1c1b2e' };
export const PUFF_BLOOM_PAL: Palette = { O: '#ff8fd0', W: '#ffffff', E: '#7a1f58', L: '#7a1f58' };

// --- Snapdrake: a ground plant that spits thorns (8x10). ---
export const SNAP_CLOSED = [
  '...GG...',
  '..GGGG..',
  '.GGGGGG.',
  '.GgGGgG.',
  '.GGGGGG.',
  '..GGGG..',
  '...gg...',
  '..gggg..',
  '..gggg..',
  '..gggg..',
];
export const SNAP_OPEN = [
  '..GGGG..',
  '.GRRRRG.',
  'GRTRTRRG',
  'GRRRRRRG',
  '.GRRRRG.',
  '..GGGG..',
  '...gg...',
  '..gggg..',
  '..gggg..',
  '..gggg..',
];
export const SNAP_PAL: Palette = { G: '#3fbf6e', g: '#1d6b4a', R: '#b3203a', T: '#ffffff' };

// --- Generic helpers --------------------------------------------------------

export function hash(x: number, y: number): number {
  let h = (x * 374761393 + y * 668265263) | 0;
  h = (h ^ (h >>> 13)) * 1274126177;
  h = h ^ (h >>> 16);
  return (h >>> 0) / 4294967295;
}

export function fillCircle(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  r: number,
  color: string
) {
  ctx.fillStyle = color;
  const x0 = Math.floor(cx - r);
  const y0 = Math.floor(cy - r);
  const d = Math.ceil(r * 2);
  for (let yy = 0; yy < d; yy++) {
    for (let xx = 0; xx < d; xx++) {
      const px = x0 + xx + 0.5 - cx;
      const py = y0 + yy + 0.5 - cy;
      if (px * px + py * py <= r * r) ctx.fillRect(x0 + xx, y0 + yy, 1, 1);
    }
  }
}

// Draws a petal flower head (used for wonder flowers and bloom effects).
export function drawFlowerHead(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  petal: string,
  core: string
) {
  fillCircle(ctx, cx - 2, cy, 1.6, petal);
  fillCircle(ctx, cx + 2, cy, 1.6, petal);
  fillCircle(ctx, cx, cy - 2, 1.6, petal);
  fillCircle(ctx, cx, cy + 2, 1.6, petal);
  fillCircle(ctx, cx, cy, 1.2, core);
}
