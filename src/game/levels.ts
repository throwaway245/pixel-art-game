// Level data for Wonderpeak.
//
// Levels are authored with small helper functions that paint an ASCII grid.
// Legend:
//   #  stone (solid)            B  bloom-crate (dash through it)
//   c  crumble stone (falls)    P  phase block (solid when Wonder state = 0)
//   Q  phase block (solid when Wonder state = 1)
//   b  bounce spring            ^  thorn spikes (hazard)
//   d  dash crystal (refills)   o  wonder seed (collectible)
//   w  wonder flower (toggles phase blocks + bloom enemies)
//   C  checkpoint               E  summit exit           S  spawn
//   g  puffbug (stompable)      k  seeker (dash to break, charges)
//   n  snapdrake (spits thorns) v  gust wisp (flies in arcs)
//   K  crusher (slams down)     m  sideways moving platform
//   M  vertical moving platform

export interface Theme {
  skyTop: string;
  skyBottom: string;
  far: string;
  mid: string;
  near: string;
  stone: string;
  stoneLight: string;
  stoneDark: string;
  accent: string;
  particle: string;
  ambient: 'petals' | 'fireflies' | 'snow';
}

export interface LevelData {
  name: string;
  subtitle: string;
  theme: Theme;
  rows: string[];
}

type Grid = string[][];

function makeGrid(w: number, h: number): Grid {
  return Array.from({ length: h }, () => Array<string>(w).fill('.'));
}

function rect(g: Grid, x: number, y: number, w: number, h: number, ch: string) {
  for (let yy = y; yy < y + h; yy++) {
    for (let xx = x; xx < x + w; xx++) {
      if (g[yy] && g[yy][xx] !== undefined) g[yy][xx] = ch;
    }
  }
}

function put(g: Grid, x: number, y: number, ch: string) {
  if (g[y] && g[y][x] !== undefined) g[y][x] = ch;
}

function build(w: number, h: number, paint: (g: Grid) => void): string[] {
  const g = makeGrid(w, h);
  paint(g);
  return g.map((row) => row.join(''));
}

const THEME_DUSK: Theme = {
  skyTop: '#2a1b4a',
  skyBottom: '#d0607f',
  far: '#6b3f83',
  mid: '#43286c',
  near: '#261742',
  stone: '#5f4c74',
  stoneLight: '#8f7ca6',
  stoneDark: '#3a2c4f',
  accent: '#7fffd4',
  particle: '#ffd1e0',
  ambient: 'petals',
};

const THEME_HOLLOW: Theme = {
  skyTop: '#06252c',
  skyBottom: '#1f6b68',
  far: '#15505a',
  mid: '#0d3a43',
  near: '#082730',
  stone: '#3b5e66',
  stoneLight: '#6fb0ad',
  stoneDark: '#22393f',
  accent: '#9ffcff',
  particle: '#c9fff3',
  ambient: 'fireflies',
};

const THEME_SUMMIT: Theme = {
  skyTop: '#080a26',
  skyBottom: '#3c2a70',
  far: '#2c3170',
  mid: '#1d2151',
  near: '#11133a',
  stone: '#4b4b72',
  stoneLight: '#9092c0',
  stoneDark: '#2b2b47',
  accent: '#ffd166',
  particle: '#ffffff',
  ambient: 'snow',
};

// ---------------------------------------------------------------------------
// Level 1: Dusk Ridge - teaches jump, bounce, dash, wall climb, wonder flower.
// ---------------------------------------------------------------------------
const LEVEL_1 = build(112, 24, (g) => {
  // Start + first pit
  rect(g, 0, 19, 14, 5, '#');
  put(g, 2, 18, 'S');
  // Puffbug valley with checkpoint
  rect(g, 18, 19, 12, 5, '#');
  put(g, 22, 18, 'g');
  put(g, 26, 18, 'C');
  // Spring + floating platform + spikes
  put(g, 30, 18, 'b');
  rect(g, 30, 19, 20, 5, '#');
  put(g, 40, 18, '^');
  put(g, 41, 18, '^');
  rect(g, 33, 12, 5, 1, '#');
  put(g, 36, 9, 'd');
  put(g, 44, 16, 'o');
  // Wall-climb shaft
  rect(g, 50, 19, 12, 5, '#');
  rect(g, 52, 8, 1, 11, '#');
  rect(g, 56, 8, 1, 11, '#');
  put(g, 54, 6, 'o');
  put(g, 56, 6, 'd');
  put(g, 60, 18, 'C');
  // Stepping ledges back down
  rect(g, 58, 4, 7, 1, '#');
  rect(g, 66, 8, 5, 1, '#');
  rect(g, 73, 12, 5, 1, '#');
  rect(g, 80, 16, 5, 1, '#');
  // Final stretch with snapdrake and wonder gate
  rect(g, 84, 19, 28, 5, '#');
  put(g, 88, 18, 'n');
  put(g, 92, 18, 'w');
  rect(g, 97, 14, 1, 5, 'P');
  put(g, 100, 16, 'o');
  put(g, 104, 18, 'E');
});

// ---------------------------------------------------------------------------
// Level 2: Crystal Hollow - crumbles, bloom crates, moving platforms, seekers,
// crushers and a double-flower phase puzzle.
// ---------------------------------------------------------------------------
const LEVEL_2 = build(132, 24, (g) => {
  rect(g, 0, 19, 12, 5, '#');
  put(g, 2, 18, 'S');
  put(g, 9, 18, 'C');
  // Crumble bridge over the first pit
  rect(g, 12, 16, 5, 1, 'c');
  rect(g, 18, 19, 16, 5, '#');
  put(g, 22, 18, 'g');
  put(g, 26, 18, '^');
  put(g, 27, 18, '^');
  put(g, 28, 12, 'k');
  put(g, 30, 13, 'd');
  // Bloom crate wall
  rect(g, 34, 19, 12, 5, '#');
  rect(g, 36, 15, 1, 4, 'B');
  put(g, 40, 15, 'o');
  // Moving platform over the next pit
  put(g, 46, 17, 'm');
  rect(g, 56, 19, 16, 5, '#');
  // Spring up to a ledge, crusher guarding the drop
  put(g, 58, 18, 'b');
  rect(g, 60, 11, 4, 1, '#');
  put(g, 61, 9, 'o');
  put(g, 64, 3, 'K');
  put(g, 72, 18, 'C');
  // Phase puzzle: flower A opens the first gate, flower B closes it again
  rect(g, 72, 19, 33, 5, '#');
  put(g, 76, 18, 'w');
  rect(g, 80, 12, 1, 7, 'P');
  put(g, 83, 18, 'w');
  rect(g, 86, 12, 1, 7, 'Q');
  put(g, 96, 12, 'k');
  put(g, 93, 13, 'd');
  // Crumble stepping stones over the final pit
  rect(g, 105, 16, 6, 1, 'c');
  rect(g, 111, 19, 19, 5, '#');
  put(g, 111, 18, 'C');
  put(g, 102, 18, 'n');
  put(g, 115, 16, 'o');
  put(g, 124, 18, 'E');
});

// ---------------------------------------------------------------------------
// Level 3: Summit Bloom - vertical platform, wisps, crumble staircase,
// crushers, snapdrakes and one last wonder gate before the summit.
// ---------------------------------------------------------------------------
const LEVEL_3 = build(152, 24, (g) => {
  rect(g, 0, 19, 11, 5, '#');
  put(g, 2, 18, 'S');
  put(g, 14, 11, 'M');
  put(g, 17, 8, 'v');
  rect(g, 21, 19, 19, 5, '#');
  put(g, 27, 18, 'n');
  put(g, 28, 18, '^');
  put(g, 29, 18, '^');
  put(g, 31, 12, 'k');
  put(g, 33, 15, 'o');
  // Crate + wonder gate
  rect(g, 40, 19, 20, 5, '#');
  rect(g, 40, 16, 1, 3, 'B');
  put(g, 41, 18, 'C');
  rect(g, 48, 13, 1, 6, 'Q');
  put(g, 50, 18, 'w');
  rect(g, 52, 13, 1, 6, 'P');
  // Spring to a high ledge, then a crumble staircase
  put(g, 60, 18, 'b');
  rect(g, 63, 11, 4, 1, '#');
  put(g, 63, 10, 'C');
  put(g, 66, 8, 'd');
  rect(g, 69, 14, 2, 1, 'c');
  rect(g, 73, 12, 2, 1, 'c');
  rect(g, 77, 10, 2, 1, 'c');
  put(g, 74, 10, 'o');
  rect(g, 80, 9, 8, 1, '#');
  put(g, 80, 8, 'C');
  put(g, 88, 6, 'k');
  // Descent with wisps and stepping stones
  rect(g, 92, 15, 4, 1, '#');
  rect(g, 97, 17, 4, 1, '#');
  put(g, 95, 11, 'v');
  put(g, 104, 13, 'v');
  rect(g, 102, 19, 48, 5, '#');
  put(g, 102, 18, 'C');
  put(g, 108, 2, 'K');
  put(g, 115, 18, 'n');
  put(g, 120, 15, 'o');
  put(g, 126, 18, '^');
  put(g, 127, 18, '^');
  put(g, 128, 18, '^');
  put(g, 132, 18, 'd');
  put(g, 142, 18, 'E');
});

export const LEVELS: LevelData[] = [
  {
    name: 'Dusk Ridge',
    subtitle: 'Learn the dash. Climb the shaft.',
    theme: THEME_DUSK,
    rows: LEVEL_1,
  },
  {
    name: 'Crystal Hollow',
    subtitle: 'Crumbling stone and blooming gates.',
    theme: THEME_HOLLOW,
    rows: LEVEL_2,
  },
  {
    name: 'Summit Bloom',
    subtitle: 'The wind remembers every petal.',
    theme: THEME_SUMMIT,
    rows: LEVEL_3,
  },
];
