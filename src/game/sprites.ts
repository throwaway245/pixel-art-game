// Pixel-art sprites built on Wonderpeak's row-palette renderer.
// Each character in a row maps to a hex colour in Palette; '.' is transparent.

export type Palette = Record<string, string>;

export function drawRows(
  ctx: CanvasRenderingContext2D,
  rows: string[],
  pal: Palette,
  x: number,
  y: number,
  flip = false,
  scale = 1
) {
  const rx = Math.round(x);
  const ry = Math.round(y);
  for (let r = 0; r < rows.length; r++) {
    const row = rows[r];
    for (let c = 0; c < row.length; c++) {
      const col = pal[row[c]];
      if (!col) continue;
      const px = flip ? row.length - 1 - c : c;
      ctx.fillStyle = col;
      if (scale === 1) {
        ctx.fillRect(rx + px, ry + r, 1, 1);
      } else {
        ctx.fillRect(rx + px * scale, ry + r * scale, scale, scale);
      }
    }
  }
}

// --- Player: The Delver (8x10) with helm lamp, cloak, and belt lantern ---
const P_HEAD = [
  '..HHHH..',
  '.HHHHLL.',
  '.HSSSSH.',
  '.HSESES.',
  '..CCCC..',
];

export const PLAYER_POSES = {
  stand: [...P_HEAD, '.CBBBBC.', '.GBBBBL.', '..BBBB..', '..D..D..', '..D..D..'],
  runA: [...P_HEAD, '.CBBBBC.', '.GBBBBL.', '..BBBB..', '.DD..D..', '.D...DD.'],
  runB: [...P_HEAD, '.CBBBBC.', '.GBBBBL.', '..BBBB..', '..D.DD..', '..DD....'],
  air: [...P_HEAD, 'CCBBBBCC', '.GBBBBL.', '..BBBB..', '.D....D.', 'D......D'],
  slide: [...P_HEAD, '.BBBBCC.', 'BBBBBBC.', '.BBBBBL.', 'DD......', 'D.......'],
  slash: [...P_HEAD, 'CCBBBB..', '.GBBBBL.', '..BBBB..', '.D...DD.', 'D.....D.'],
};

export function playerPalette(cloak: string, helmColor = '#8d99ae', lampGlow = '#ffe380'): Palette {
  return {
    H: helmColor,
    L: lampGlow,
    S: '#ffd9bf',
    E: '#161524',
    C: cloak,
    B: '#3a3454',
    G: '#8f6239',
    D: '#1d192b',
  };
}

// --- Thrown / Placed Torch (4x7) ---
export const TORCH_A = [
  '.YY.',
  'YWYO',
  '.OO.',
  '.WW.',
  '.ss.',
  '.ss.',
  '.s..',
];

export const TORCH_B = [
  '..Y.',
  '.YWY',
  'OYOO',
  '.WW.',
  '.ss.',
  '.ss.',
  '..s.',
];

export const TORCH_PAL: Palette = {
  W: '#fffbe0',
  Y: '#ffd24c',
  O: '#ff7724',
  s: '#7a4b2a',
};

// --- Cave Slime (8x7) ---
export const SLIME_IDLE = [
  '........',
  '..GGGG..',
  '.GgGGNN.',
  'GGGGGGGG',
  'GWEGGWEG',
  'GGGGGGGG',
  '.GGGGGG.',
];

export const SLIME_JUMP = [
  '..GGGG..',
  '.GgGGNN.',
  '.GGGGGG.',
  '.GWEGWE.',
  '.GGGGGG.',
  '..GGGG..',
  '...GG...',
];

// --- Echo Bat (10x7) ---
export const BAT_HANG = [
  '...BBBB...',
  '..BBBBBB..',
  '..BbbbbB..',
  '..BERRER..',
  '...BBBB...',
  '....BB....',
  '..........',
];

export const BAT_UP = [
  'B........B',
  'BB..BB..BB',
  'BBBBBBBBBB',
  '.BBERRERB.',
  '..BBBBBB..',
  '...B..B...',
  '..........',
];

export const BAT_DOWN = [
  '..........',
  '...BBBB...',
  '.BBBBBBBB.',
  'BBBERRERBB',
  'BB.BBBB.BB',
  'B...BB...B',
  '..........',
];

// --- Skitter Spider (10x7) ---
export const SPIDER_A = [
  '..........',
  '..SSSSSS..',
  '.SSRRRRSS.',
  'L.SSSSSS.L',
  'LL.SSSS.LL',
  'L..L..L..L',
  '..L....L..',
];

export const SPIDER_B = [
  '..........',
  '..SSSSSS..',
  '.SSRRRRSS.',
  '.LSSSSSSL.',
  'L..SSSS..L',
  '.LL.SS.LL.',
  'L........L',
];

// --- Skeletal Vanguard (8x11) ---
export const SKEL_A = [
  '..WWWW..',
  '.WWWWWW.',
  '.WKWKWW.',
  '..WWWW..',
  '.AAAAAA.',
  'WAWWWWAC',
  '.AAAAAAc',
  '..WWWW.c',
  '..W..W..',
  '.WW..WW.',
  '........',
];

export const SKEL_B = [
  '..WWWW..',
  '.WWWWWW.',
  '.WKWKWW.',
  '..WWWW..',
  '.AAAAAA.',
  'WAWWWWAC',
  '.AAAAAAc',
  '..WWWW..',
  '.WW..WW.',
  '..W..W..',
  '........',
];

// --- Crypt Necrolyte (8x11) ---
export const NECRO_A = [
  '..PPPP..',
  '.PPPPPP.',
  '.PKGYKP.',
  '.PKKKKP.',
  '..PPPP..',
  '.pPPPPpS',
  'ppPPPPpG',
  '.PPPPPPg',
  '.pPPPPp.',
  '..pppp..',
  '........',
];

export const NECRO_B = [
  '..PPPP..',
  '.PPPPPP.',
  '.PKGYKP.',
  '.PKKKKP.',
  '..PPPP.G',
  '.pPPPPpS',
  'ppPPPPpg',
  '.PPPPPP.',
  '..PPPP..',
  '.pp..pp.',
  '........',
];

// --- Stone / Obsidian Golem Warden (12x12) ---
export const GOLEM_ROWS = [
  '...RRRRRR...',
  '..RRRRRRRR..',
  '.RRdRRRRdRR.',
  '.RREEYYEERR.',
  '.RRRRRRRRRR.',
  'RRRRRYYRRRRR',
  'RRdRRRRRRdRR',
  'RRRRRYYRRRRR',
  '.RRRRRRRRRR.',
  '..RRR..RRR..',
  '.dRRR..RRRd.',
  '.dddd..dddd.',
];

export const CROWN_ROWS = [
  'G.GG.G',
  'GGGGGG',
  'GRGGRG',
];

export const CROWN_PAL: Palette = {
  G: '#ffd23f',
  R: '#ff3b5c',
};

// --- Chests & Props ---
export const CHEST_CLOSED = [
  '.BBBBBBBB.',
  'BGGGGGGGGB',
  'BwwwwwwwwB',
  'BBBBYYBBBB',
  'BwwwwwwwwB',
  'BddddddddB',
  'BBBBBBBBBB',
];

export const CHEST_OPEN = [
  'BGGGGGGGGB',
  'BwwwwwwwwB',
  '.BBBBBBBB.',
  '..........',
  'BYYYYYYYYB',
  'BwwwwwwwwB',
  'BBBBBBBBBB',
];

export const CHEST_PAL: Palette = {
  B: '#261b2e',
  G: '#ffd23f',
  Y: '#fff799',
  w: '#9e5c32',
  d: '#63371e',
};

// --- World Loot Icons (6x6) ---
export const ICON_WEAPON = [
  '....SS',
  '...SSS',
  '..SSS.',
  '.G.S..',
  'GGG...',
  'H.G...',
];

export const ICON_HELM = [
  '.SSSS.',
  'SSSSSS',
  'SSYYSS',
  'SS..SS',
  'S....S',
  '......',
];

export const ICON_ARMOR = [
  'SS..SS',
  'SSSSSS',
  '.SSSS.',
  '.SSSS.',
  '.SSSS.',
  '..SS..',
];

export const ICON_LANTERN = [
  '..GG..',
  '.GGGG.',
  '.GYYG.',
  '.GWWG.',
  '.GGGG.',
  '..GG..',
];

export const ICON_RELIC = [
  '..YY..',
  '.GGGG.',
  'G....G',
  'G....G',
  '.GGGG.',
  '......',
];

export const COIN_ROWS = [
  '.GG.',
  'GYYG',
  'GYYG',
  '.GG.',
];

export const FLASK_ROWS = [
  '.WW.',
  '..W.',
  '.RRR',
  'RRRR',
  '.RR.',
];

// --- Generic pixel helpers from Wonderpeak ---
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
