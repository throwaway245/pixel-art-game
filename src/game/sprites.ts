// Pixel-art sprites built on Wonderpeak's row-palette renderer.
// Each character in a row maps to a hex colour in Palette; '.' is transparent.
import type { BossKind } from './levels';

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

// --- Player: The Delver (8x10) with helm lamp, cloak, belt and sword (W) ---
const P_HEAD = [
  '..HhHH..',
  '.HhHLLL.',
  '.HSSSSH.',
  '.HSESES.',
  '..CCCC..',
];

const P_HEAD_BLINK = ['..HhHH..', '.HhHLLL.', '.HSSSSH.', '.HSSSSS.', '..CCCC..'];

const P_TORSO = ['CcBBBBcC', '.GBBBBG.', '..BbBB..'];
const P_LEGS_STAND = ['..D..D..', '..D..D..'];

export const PLAYER_POSES = {
  stand: [...P_HEAD, ...P_TORSO, ...P_LEGS_STAND],
  standBlink: [...P_HEAD_BLINK, ...P_TORSO, ...P_LEGS_STAND],
  runA: [...P_HEAD, ...P_TORSO, '.D...D..', 'D.....D.'],
  runB: [...P_HEAD, ...P_TORSO, '...DD...', '...DD...'],
  runC: [...P_HEAD, ...P_TORSO, '..D...D.', '.D.....D'],
  jump: [...P_HEAD, ...P_TORSO, '.D....D.', 'D......D'],
  fall: [...P_HEAD, 'C.BBBB.C', '.GBBBG..', '..BBBB..', '..DD....', '..D.D...'],
  slide: [...P_HEAD, '.BBBBCC.', 'BBBBBBC.', '.BBBBBG.', 'DD......', 'D.......'],
  dash: [...P_HEAD, ...P_TORSO, 'DD......', '.D......'],
  // Slash: wind-up (sword back) then strike (sword forward), with up / down / finisher variants
  slashWind: [...P_HEAD, 'CCWBBB..', '.WBBBB..', '..BBBB..', ...P_LEGS_STAND],
  slash: [...P_HEAD, '.CBBBBWW', '.GBBBBG.', '..BBBB..', '..D..D..', '.D....D.'],
  slashUpWind: [...P_HEAD, 'CCBBBB..', '.WBBBB..', '..WBBB..', ...P_LEGS_STAND],
  slashUp: ['..HHHH..', '.HHHLLL.', '.HSSSSH.', '.HSESEW.', '..CCCCW.', '.CBBBBW.', '.GBBBBG.', '..BBBB..', ...P_LEGS_STAND],
  slashDownWind: [...P_HEAD.slice(0, 4), 'W.CCCC..', 'WWBBBBCC', '.GBBBBG.', '..BBBB..', ...P_LEGS_STAND],
  slashDown: [...P_HEAD, '.CBBBB..', '.GBBBBW.', '..BBBW..', ...P_LEGS_STAND],
  slashFinWind: [...P_HEAD, 'CCWBBB..', 'W.WBBB..', '..BBBB..', ...P_LEGS_STAND],
  slashFin: [...P_HEAD, '.CBBBWWW', '.GBBBBG.', '..BBBB..', '.D...D..', 'D.....D.'],
};

const shadeCache = new Map<string, string>();

/** Lighten (amt > 0) or darken (amt < 0) a #rrggbb colour (memoized). */
export function shade(hex: string, amt: number): string {
  const key = `${hex}|${amt}`;
  const hit = shadeCache.get(key);
  if (hit !== undefined) return hit;
  if (hex.length !== 7 || hex.charCodeAt(0) !== 35) return hex;
  const n = parseInt(hex.slice(1), 16);
  if (Number.isNaN(n)) return hex;
  const f = (v: number) =>
    Math.max(0, Math.min(255, Math.round(amt >= 0 ? v + (255 - v) * amt : v * (1 + amt))));
  const r = f((n >> 16) & 255);
  const g = f((n >> 8) & 255);
  const b = f(n & 255);
  const out = '#' + ((1 << 24) | (r << 16) | (g << 8) | b).toString(16).slice(1);
  if (shadeCache.size < 512) shadeCache.set(key, out);
  return out;
}

export function playerPalette(cloak: string, helmColor = '#8d99ae', lampGlow = '#ffe380', weapon = '#dce6ff'): Palette {
  return {
    H: helmColor,
    h: shade(helmColor, 0.35),
    c: shade(cloak, -0.3),
    b: '#37325a',
    L: lampGlow,
    S: '#ffd9bf',
    E: '#161524',
    C: cloak,
    // tunic + trousers sit a few steps above the outline colour so the body reads in the dark
    B: '#4f4879',
    G: '#a06f3f',
    D: '#40365c',
    W: weapon,
  };
}

function drawRowAt(
  ctx: CanvasRenderingContext2D,
  row: string,
  pal: Palette,
  rx: number,
  ry: number,
  flip: boolean
) {
  for (let c = 0; c < row.length; c++) {
    const col = pal[row[c]];
    if (!col) continue;
    const px = flip ? row.length - 1 - c : c;
    ctx.fillStyle = col;
    ctx.fillRect(rx + px, ry, 1, 1);
  }
}

/**
 * Like drawRows, but with integer squash & stretch: squash > 0 compresses the sprite
 * (drops a middle row, feet stay planted), squash < 0 stretches it (duplicates a middle
 * row). Keeps pixels crisp — no sub-pixel blurring.
 */
export function drawRowsFx(
  ctx: CanvasRenderingContext2D,
  rows: string[],
  pal: Palette,
  x: number,
  y: number,
  flip = false,
  squash = 0
) {
  const rx = Math.round(x);
  const ry = Math.round(y);
  const h = rows.length;
  if (squash > 0) {
    const mid = h >> 1;
    for (let r = 0; r < h; r++) {
      if (r === mid) continue;
      drawRowAt(ctx, rows[r], pal, rx, ry + 1 + (r > mid ? r - 1 : r), flip);
    }
    return;
  }
  if (squash < 0) {
    const mid = h >> 1;
    for (let r = 0; r < h; r++) {
      const dr = r > mid ? r + 1 : r;
      drawRowAt(ctx, rows[r], pal, rx, ry - 1 + dr, flip);
      if (r === mid) drawRowAt(ctx, rows[r], pal, rx, ry + dr, flip);
    }
    return;
  }
  for (let r = 0; r < h; r++) drawRowAt(ctx, rows[r], pal, rx, ry + r, flip);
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

export interface BossArt {
  rows: string[];
  palette: Palette;
}

const bossRows = (width: number, rows: string[]) => rows.map((row) => row.padEnd(width, '.').slice(0, width));

export const BOSS_ART: Record<BossKind, BossArt> = {
  'granite-sentinel': {
    rows: bossRows(28, [
      '...........G..G...........',
      '..........GGGGGG..........',
      '.........GGRYYRGG.........',
      '......RRRRGGGGGGRRRR.......',
      '.....RRRRRRRRRRRRRRRR......',
      '....RRRRDRRRRRRRDRRRRR.....',
      '....RRRROOYYRRYYOORRRR.....',
      '....RRRRRRRYYYRRRRRRRR.....',
      '...RRRRRRRRRRRRRRRRRRRR....',
      '...RRRRRYYRRRRRRYYRRRRR....',
      '...RRRRRRRRYYRRRRRRRRRR....',
      '....RRRRRRRRRRRRRRRRRR......',
      '....RRRRRRRRRRRRRRRRRR......',
      '.....RRRRRRRRRRRRRRRR.......',
      '.....RRRRR......RRRRR.......',
      '....RRRRRR......RRRRRR......',
      '...RRRRRRR......RRRRRRR.....',
      '...RRRRRR........RRRRRR.....',
      '...DDDDD..........DDDDD.....',
      '....DDD............DDD......',
      '....DDD............DDD......',
      '...DDDD............DDDD.....',
      '...DDDD............DDDD.....',
      '...DDDD............DDDD.....',
      '....DD..............DD......',
      '....DD..............DD......',
    ]),
    palette: { R: '#777d93', D: '#3e4357', L: '#a8b4c8', K: '#202236', Y: '#ffd75e', G: '#b38735', O: '#ff6647' },
  },
  'ash-wyrm': {
    rows: bossRows(30, [
      '.............H..H...........',
      '............RRRRRR...........',
      '.........RRRRRYYRRRR..........',
      '......RRRRRRRRRRRRRRRRRR.......',
      '....RRRRRRRRRRRRRRRRRRRRRR.....',
      '...RRRRDRRRRRRRRRRRRDRRRRRR....',
      '..RRRRROORRRRRRRRRRROORRRRRR....',
      '..RRRRRRRRRYYRRRRRRRRRRRRRRRR...',
      '...RRRRRRRRRRRRRRRRRRRRRRRRRRR...',
      '....RRRRRRRRRRRRRRRRRRRRRRRRRR....',
      '.....RRRRRRRRRRRRRRRRRRRRRRRRR.....',
      '......RRRRRRRRRRRRRRRRRRRRRRRRRR....',
      '........RRRRRRRRRRRRRRRRRRRRRRRRRR...',
      '.........RRRRRRRRRRRRRRRRRRRRRRRRRRRR.',
      '..........RRRRRRRRRRRRRRRRRRRRRRRRRRRRR',
      '...........RRRRRRRRRRRRRRRRRRRRRRRRRRRR.',
      '............RRRRRRRRRRRRRRRRRRRRRRRRRR...',
      '.............RRRRRRRRRRRRRRRRRRRRRRRR......',
      '..............RRRRRRRRRRRRRRRRRRRR..........',
      '................RRRRRRRRRRRRRR..............',
    ]),
    palette: { R: '#b84932', D: '#642b32', L: '#e66b38', O: '#ffbf46', Y: '#ffe47d', H: '#f2a34e', K: '#281724' },
  },
  'ossuary-king': {
    rows: bossRows(22, [
      '.......G..G.......',
      '......GGGGGG......',
      '.....GRGYYRGR.....',
      '.......BBBB.......',
      '......BBBBBB......',
      '......BEBBEB......',
      '......BBEEBB......',
      '.......BBBB.......',
      '......PPPPPP......',
      '.....PPPRRPPP.....',
      '....PPPPPPPPPP....',
      '....PPPBBBBPPP....',
      '...PPPBBBBBBPPP...',
      '..PPPBBPPBBPPPPP..',
      '..PPPPPPPPPPPPPP..',
      '.PPPPP.PPPP.PPPPP.',
      '.PPPP..PPPP..PPPP.',
      '...BB..BBBB..BB...',
      '...BB..BBBB..BB...',
      '..BBB..BBBB..BBB..',
      '..BBB..BBBB..BBB..',
      '..BBB..BBBB..BBB..',
      '..DDD..DDDD..DDD..',
      '..DDD..DDDD..DDD..',
      '..DDD..DDDD..DDD..',
      '..DDD..DDDD..DDD..',
      '..DDD..DDDD..DDD..',
      '..DDD..DDDD..DDD..',
      '..DDD..DDDD..DDD..',
    ]),
    palette: { B: '#e2d8bf', L: '#fff3d4', D: '#857a78', S: '#393047', P: '#674077', p: '#3e294f', G: '#c89c46', Y: '#ffe066', R: '#a52d48', E: '#ff4461' },
  },
  'spore-matriarch': {
    rows: bossRows(30, [
      '..............G...............',
      '...........GGGGGGG............',
      '........GGGGGGGGGGGGG..........',
      '......GGGGGGGGGGGGGGGGGG........',
      '....GGGGGDDGGGGGGGGDDGGGGG......',
      '...GGGGGYYGGGGGGGGGGYYGGGGG......',
      '..GGGGGGGGGGGGGGGGGGGGGGGGG.....',
      '..GGGGGGGGGGGGGGGGGGGGGGGGG.....',
      '...GGGGGGGGGGGGGGGGGGGGGGG......',
      '.....GGGGGGGGGGGGGGGGGGG........',
      '......GGGGGYYYYYYGGGGG...........',
      '.......GGGYYOYYOYYGGG.............',
      '........GGGYYYYYYGGG..............',
      '.........GGGGGGGGG................',
      '.........GGGDDGGG.................',
      '........GGGGGDDGGGG................',
      '......DDDDDDDDDDDDDDDD.............',
      '.....DDDDD..........DDDDD...........',
      '....DDDD..............DDDD..........',
      '..DDDD..................DDDD........',
      '..DDD....................DDD.........',
      '.DDD......................DDD........',
      '.DD........................DD........',
    ]),
    palette: { G: '#6cbf65', L: '#b4ec71', D: '#304d46', Y: '#dbf76d', O: '#ff5970', P: '#9b4b8d', S: '#182a31' },
  },
  'prism-seer': {
    rows: bossRows(24, [
      '..........C.............',
      '.........CCC............',
      '........CCYCC...........',
      '.........CCC............',
      '......PPPPPPPP..........',
      '.....PPPPPPPPPP.........',
      '.....PPCCPPCCPP.........',
      '.....PPPEEPPPP..........',
      '......PPPPPPPP..........',
      '.......PPYYPP...........',
      '......PPPPPPPP..........',
      '.....PPPPYYPPPP.........',
      '....PPPPCYYCPPPP........',
      '...PPPPPCCCCPPPPP.......',
      '..PPPPPCCYYCCPPPPP......',
      '..PPPPCCYYYYCCPPPP......',
      '...PPPCCYYYYCCPPP.......',
      '....PPCCYYYYCCPP........',
      '.....PCCYYYYCCP.........',
      '......CCYYYYCC..........',
      '......C......C..........',
      '.....CC......CC.........',
      '....CC........CC........',
      '...CC..........CC.......',
      '..CC............CC......',
      '.CC..............CC.....',
      '.C................C.....',
      '........................',
      '........................',
    ]),
    palette: { P: '#70428d', p: '#3d285d', C: '#4ec8df', c: '#25768f', Y: '#c7fbff', G: '#fff2a6', E: '#ff4d88', D: '#231931' },
  },
  'rift-wing': {
    rows: bossRows(32, [
      '...V..........................V...',
      '..VVV........................VVV..',
      '.VVVVV......................VVVVV.',
      'VVVVVVV....................VVVVVVV',
      'VVVVVVVVV..................VVVVVVVVV',
      'VVVVVVVVVVV..............VVVVVVVVVVV',
      '.VVVVVVVVVVVV..........VVVVVVVVVVVV.',
      '..VVVVVVVVVVVVV......VVVVVVVVVVVVV..',
      '...VVVVVVVVVVVVVV..VVVVVVVVVVVVVV...',
      '....VVVVVVVVVVVVVVVVVVVVVVVVVVV....',
      '........VVVVVVVVVVVVVVVVVVV..........',
      '..........VVVVVVVVVVVVVV..............',
      '............VVVYYYYVVV.................',
      '...........VVVYYOOYYVVV................',
      '............VVVYYYYVVV..................',
      '..............VVVVVV....................',
      '..............VDDDDV....................',
      '.............VVDDDDVV...................',
      '............VVVVDDVVVV..................',
      '............VVV......VVV.................',
      '...........VVV........VVV................',
    ]),
    palette: { V: '#7c4aa7', L: '#c17fff', D: '#302344', Y: '#ffd6ff', O: '#ff496c', G: '#64f3ff' },
  },
  ironmaw: {
    rows: bossRows(30, [
      '...............H..............',
      '..............HHH.............',
      '.........RRRRRRRRRRR..........',
      '......RRRRRRRRRRRRRRRRR........',
      '....RRRRRRRRRRRRRRRRRRRRR......',
      '...RRRRRRRRRRRRRRRRRRRRRRR.....',
      '..RRRRDDRRRRRRRRRRDDRRRRRRR.....',
      '..RRRROORRRRRRRRRROORRRRRRR.....',
      '..RRRRRRRRRRRRRRRRRRRRRRRRRR....',
      '..RRRRRRRRRRRRRRRRRRRRRRRRRR....',
      '...RRRRRRRYYYYYYRRRRRRRRRRR......',
      '...RRRRRRYYYYYYYYYRRRRRRRRR......',
      '....RRRRRYYYYYYYYYRRRRRRRR.......',
      '.....RRRRRRYYYYYYRRRRRRRR.........',
      '......RRRRRRRRRRRRRRRRRR..........',
      '.......RRRRRRRRRRRRRRRR............',
      '........RRRRRRRRRRRRRR.............',
      '.......RRRRR......RRRRR............',
      '......RRRRR........RRRRR...........',
      '.....DDDDD..........DDDDD..........',
      '.....DDDDD..........DDDDD..........',
    ]),
    palette: { R: '#626b7b', D: '#252936', L: '#a3a9a7', H: '#d7e0d4', Y: '#ffb43c', O: '#ff633e', K: '#141923' },
  },
  'thorn-hydra': {
    rows: bossRows(30, [
      '..H....H....H....H....H....H...',
      '..G....G....G....G....G....G...',
      '.GGG..GGG..GGG..GGG..GGG..GGG..',
      '.GGG..GGG..GGG..GGG..GGG..GGG..',
      '..GGG..GGG..GGG..GGG..GGG..GGG.',
      '...GGG..GGG..GGG..GGG..GGG..GGG.',
      '....GGGGGGGGGGGGGGGGGGGGGGGG....',
      '.....GGGGGGGGGGGGGGGGGGGGGG......',
      '......GGDDGGGGGGGGGGGGDDGGG........',
      '......GGOOGGGGGGGGGGGGOOGGG........',
      '.......GGGGGGGGGGGGGGGGGGG..........',
      '........GGGGGGGGGGGGGGGG.............',
      '.........GGGGYYYYGGGGG................',
      '.........GGGYYYYYYGGGG................',
      '..........GGGYYYYGGG..................',
      '...........GGGGGGG....................',
      '..........GGGDDGGG....................',
      '.........GGGDDDDGGG...................',
      '........GGGGDDDDGGGG..................',
      '.......GGGGGDDDDGGGGG.................',
      '......DDDDD......DDDDD................',
      '.....DDDDD........DDDDD...............',
      '....DDDDD..........DDDDD..............',
      '...DDDDD............DDDDD.............',
      '..DDDDD..............DDDDD............',
    ]),
    palette: { G: '#57976c', L: '#9fd577', D: '#233d38', H: '#cbf68b', Y: '#ffe066', O: '#ff5970', P: '#a54663' },
  },
};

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
  const r2 = r * r;
  const y0 = Math.floor(cy - r);
  const y1 = Math.ceil(cy + r);
  for (let y = y0; y <= y1; y++) {
    const py = y + 0.5 - cy;
    const rem = r2 - py * py;
    if (rem < 0) continue;
    const hw = Math.sqrt(rem);
    const sx0 = Math.ceil(cx - hw - 0.5);
    const sx1 = Math.floor(cx + hw - 0.5);
    if (sx1 >= sx0) ctx.fillRect(sx0, y, sx1 - sx0 + 1, 1);
  }
}


// ---------------------------------------------------------------------------
// Outlined sprites, shadows and hit-flash silhouettes
// ---------------------------------------------------------------------------

export const OUTLINE = '#0c0812';

const maskCache = new WeakMap<string[], Int16Array>();
const squashCache = new WeakMap<string[], { up?: string[]; down?: string[] }>();

const isSolidCh = (ch: string | undefined) => ch !== undefined && ch !== '.' && ch !== ' ';

/** Outline pixels (4-neighbour border around opaque pixels), cached per sprite. */
function outlineMask(rows: string[]): Int16Array {
  const hit = maskCache.get(rows);
  if (hit) return hit;
  const out: number[] = [];
  const h = rows.length;
  const w = rows[0].length;
  for (let r = -1; r <= h; r++) {
    for (let c = -1; c <= w; c++) {
      if (isSolidCh(rows[r]?.[c])) continue;
      if (
        isSolidCh(rows[r - 1]?.[c]) ||
        isSolidCh(rows[r + 1]?.[c]) ||
        isSolidCh(rows[r]?.[c - 1]) ||
        isSolidCh(rows[r]?.[c + 1])
      ) {
        out.push(c, r);
      }
    }
  }
  const arr = Int16Array.from(out);
  maskCache.set(rows, arr);
  return arr;
}

/** Integer squash (drop mid row) / stretch (duplicate mid row), cached. */
function squashRows(rows: string[], squash: number): string[] {
  let entry = squashCache.get(rows);
  if (!entry) {
    entry = {};
    squashCache.set(rows, entry);
  }
  const mid = rows.length >> 1;
  if (squash > 0) return (entry.down ??= rows.filter((_, i) => i !== mid));
  return (entry.up ??= rows.flatMap((r, i) => (i === mid ? [r, r] : [r])));
}

export interface SpriteOpts {
  flip?: boolean;
  /** > 0 compresses, < 0 stretches (feet planted). Ignored when scale > 1. */
  squash?: number;
  scale?: number;
  /** Outline colour; null disables. Defaults to OUTLINE. */
  outline?: string | null;
  /** Draw as a solid white silhouette (hit flash). */
  white?: boolean;
  tint?: string;
}

const rowsIdMap = new WeakMap<string[], number>();
let nextRowsId = 1;
function getRowsId(rows: string[]): number {
  let id = rowsIdMap.get(rows);
  if (id === undefined) {
    id = nextRowsId++;
    rowsIdMap.set(rows, id);
  }
  return id;
}

const palKeyMap = new WeakMap<Palette, string>();
function getPalKey(pal: Palette): string {
  let key = palKeyMap.get(pal);
  if (key !== undefined) return key;
  const parts: string[] = [];
  for (const k in pal) parts.push(`${k}:${pal[k]}`);
  key = parts.join(',');
  palKeyMap.set(pal, key);
  return key;
}

const spriteCanvasCache = new Map<string, HTMLCanvasElement>();
const MAX_SPRITE_CACHE = 768;

function getCachedSprite(
  rows: string[],
  pal: Palette,
  flip: boolean,
  outline: string | null,
  white: boolean
): HTMLCanvasElement | null {
  if (typeof document === 'undefined') return null;
  const rid = getRowsId(rows);
  const pkey = white ? 'W' : getPalKey(pal);
  const key = `${rid}|${flip ? 1 : 0}|${outline ?? ''}|${pkey}`;
  const hit = spriteCanvasCache.get(key);
  if (hit) return hit;

  const w = rows[0].length;
  const h = rows.length;
  const pad = outline ? 1 : 0;
  const c = document.createElement('canvas');
  c.width = w + pad * 2;
  c.height = h + pad * 2;
  const g = c.getContext('2d');
  if (!g) return null;

  if (outline) {
    const m = outlineMask(rows);
    g.fillStyle = outline;
    for (let i = 0; i < m.length; i += 2) {
      const px = flip ? w - 1 - m[i] : m[i];
      g.fillRect(pad + px, pad + m[i + 1], 1, 1);
    }
  }
  for (let r = 0; r < h; r++) {
    const row = rows[r];
    for (let colIdx = 0; colIdx < w; colIdx++) {
      const ch = row[colIdx];
      const col = white ? (isSolidCh(ch) ? '#ffffff' : undefined) : pal[ch];
      if (!col) continue;
      const px = flip ? w - 1 - colIdx : colIdx;
      g.fillStyle = col;
      g.fillRect(pad + px, pad + r, 1, 1);
    }
  }
  if (spriteCanvasCache.size >= MAX_SPRITE_CACHE) spriteCanvasCache.clear();
  spriteCanvasCache.set(key, c);
  return c;
}

const DEFAULT_OPTS: SpriteOpts = {};

export function drawSprite(
  ctx: CanvasRenderingContext2D,
  srcRows: string[],
  pal: Palette,
  x: number,
  y: number,
  o: SpriteOpts = DEFAULT_OPTS
) {
  const scale = o.scale ?? 1;
  const flip = o.flip ?? false;
  const rx = Math.round(x);
  let ry = Math.round(y);
  let rows = srcRows;
  if (scale === 1 && o.squash) {
    rows = squashRows(srcRows, o.squash);
    ry += o.squash > 0 ? 1 : -1;
  }
  const outline = o.outline === undefined ? OUTLINE : o.outline;
  const white = Boolean(o.white);
  const cached = getCachedSprite(rows, pal, flip, outline, white);
  if (cached) {
    const pad = outline ? 1 : 0;
    if (scale === 1) {
      ctx.drawImage(cached, rx - pad, ry - pad);
    } else {
      ctx.drawImage(cached, rx - pad * scale, ry - pad * scale, cached.width * scale, cached.height * scale);
    }
    return;
  }

  const w = rows[0].length;
  if (outline) {
    const m = outlineMask(rows);
    ctx.fillStyle = outline;
    for (let i = 0; i < m.length; i += 2) {
      const px = flip ? w - 1 - m[i] : m[i];
      ctx.fillRect(rx + px * scale, ry + m[i + 1] * scale, scale, scale);
    }
  }
  for (let r = 0; r < rows.length; r++) {
    const row = rows[r];
    for (let c = 0; c < row.length; c++) {
      const ch = row[c];
      const col = white ? (isSolidCh(ch) ? '#ffffff' : undefined) : pal[ch];
      if (!col) continue;
      const px = flip ? w - 1 - c : c;
      ctx.fillStyle = col;
      ctx.fillRect(rx + px * scale, ry + r * scale, scale, scale);
    }
  }
}

/** Soft pixel blob shadow with a dithered rim, centred on cx at ground height gy. */
export function drawBlobShadow(ctx: CanvasRenderingContext2D, cx: number, gy: number, w: number, alpha = 0.45) {
  const hw = Math.max(2, Math.round(w / 2));
  const x = Math.round(cx);
  const y = Math.round(gy);
  const prevAlpha = ctx.globalAlpha;
  ctx.fillStyle = '#05030a';
  ctx.globalAlpha = alpha;
  ctx.fillRect(x - hw + 1, y, hw * 2 - 2, 1);
  ctx.globalAlpha = alpha * 0.55;
  ctx.fillRect(x - hw, y, 1, 1);
  ctx.fillRect(x + hw - 1, y, 1, 1);
  ctx.fillRect(x - hw + 2, y + 1, hw * 2 - 4, 1);
  ctx.globalAlpha = prevAlpha;
}

// --- Camp props ---------------------------------------------------------------
export const FIRE_PAL: Palette = {
  Y: '#ffd24c',
  O: '#ff6e24',
  R: '#c8321e',
  W: '#fffbe0',
  L: '#8c5832',
  d: '#4a2a16',
};

export const FIRE_A = [
  '...Y....',
  '..YOY...',
  '.OYWYO..',
  '.OYWWYO.',
  'ROYWWYOR',
  '.ROYYOR.',
  'dLLLLLLd',
  'LddLLddL',
];

export const FIRE_B = [
  '....Y...',
  '...YOY..',
  '..OYWYO.',
  '.OYWWYO.',
  'ROYWWYOR',
  '.ROYYOR.',
  'dLLLLLLd',
  'LddLLddL',
];

export const FIRE_C = [
  '..Y.....',
  '.YOY.Y..',
  '.OYWYOY.',
  '.OYWWYO.',
  'ROYWWYOR',
  '.ROYYOR.',
  'dLLLLLLd',
  'LddLLddL',
];

export const ANVIL_PAL: Palette = {
  H: '#8b97b5',
  h: '#dce6ff',
  s: '#586079',
  d: '#363c4f',
};

export const ANVIL_ROWS = [
  'hhhhhhhhhs',
  'hHHHHHHHHs',
  '.sHHHHHHs.',
  '..ssHHss..',
  '...dHHd...',
  '..dddddd..',
  '.dddddddd.',
];

export const OBELISK_PAL: Palette = {
  h: '#7a63a8',
  P: '#4a3a70',
  d: '#2a2145',
  G: '#cf6eff',
};

export const OBELISK_ROWS = [
  '...hh...',
  '..hPPd..',
  '.hPPPPd.',
  '.hPGGPd.',
  '.hPGGPd.',
  '.hPPPPd.',
  '.hPGPPd.',
  '.hPPGPd.',
  '.hPGGPd.',
  '.hPPPPd.',
  'hhPPPPdd',
  'hPPPPPPd',
  'hPPPPPPd',
  'dddddddd',
];
