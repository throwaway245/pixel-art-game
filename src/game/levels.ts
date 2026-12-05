export interface BiomeTheme {
  id: string;
  name: string;
  subtitle: string;
  skyTop: string;
  skyBottom: string;
  bgDark: string;
  bgMid: string;
  stone: string;
  stoneLight: string;
  stoneDark: string;
  brick: string;
  brickLight: string;
  brickDark: string;
  accent: string;
  shroomGlow: { r: number; g: number; b: number; hex: string };
  ambientLight: { r: number; g: number; b: number };
}

export type EnemyKind = 'slime' | 'bat' | 'spider' | 'skeleton' | 'necro' | 'golem';
export type EliteAffix = 'blazing' | 'frenzied' | 'vampiric' | 'gilded';
export type RoomRole = 'start' | 'exit' | 'dungeon' | 'boss' | 'mine' | 'cavern';

export interface FloorRoom {
  id: number;
  rx: number;
  ry: number;
  tx: number;
  ty: number;
  tw: number;
  th: number;
  role: RoomRole;
  openL: boolean;
  openR: boolean;
  openU: boolean;
  openD: boolean;
}

export interface EnemySpawn {
  kind: EnemyKind;
  tx: number;
  ty: number;
  elite?: EliteAffix;
  isBoss?: boolean;
}

export interface ChestSpawn {
  tx: number;
  ty: number;
  tier: 'wooden' | 'dungeon' | 'boss';
}

export interface SignPost {
  tx: number;
  ty: number;
  title: string;
  text: string;
}

export interface GeneratedFloor {
  depth: number;
  name: string;
  subtitle: string;
  theme: BiomeTheme;
  rows: string[];
  backwall: string[]; // '.' = open sky, 'r' = rough cave wall, 'd' = dungeon masonry wall
  enemies: EnemySpawn[];
  chests: ChestSpawn[];
  signs: SignPost[];
  surfaceLightCutoffX: number | null;
  rooms: FloorRoom[];
  roomCols: number;
  roomRows: number;
  roomW: number;
  roomH: number;
  roomPad: number;
}

export const BIOMES: BiomeTheme[] = [
  // 0: Surface Outpost + Mossstone Threshold
  {
    id: 'outpost',
    name: 'Ashenwatch Outpost',
    subtitle: 'Rest by the fire, forge gear, and enter the cavern mouth.',
    skyTop: '#0e1129',
    skyBottom: '#3c294f',
    bgDark: '#12101c',
    bgMid: '#1e192e',
    stone: '#48435c',
    stoneLight: '#766f94',
    stoneDark: '#292538',
    brick: '#544663',
    brickLight: '#857299',
    brickDark: '#31273b',
    accent: '#ffb85c',
    shroomGlow: { r: 0.35, g: 0.95, b: 0.72, hex: '#5cf2b8' },
    ambientLight: { r: 0.055, g: 0.06, b: 0.095 },
  },
  // 1: Mossstone Caverns
  {
    id: 'moss',
    name: 'Mossstone Caverns',
    subtitle: 'Damp limestone tunnels crawling with slimes and echo-bats.',
    skyTop: '#090d16',
    skyBottom: '#141c2b',
    bgDark: '#0f131f',
    bgMid: '#182133',
    stone: '#435266',
    stoneLight: '#6e87a3',
    stoneDark: '#26303d',
    brick: '#4f4a66',
    brickLight: '#7d769e',
    brickDark: '#2d293d',
    accent: '#63e683',
    shroomGlow: { r: 0.3, g: 0.95, b: 0.55, hex: '#5ce68a' },
    ambientLight: { r: 0.048, g: 0.055, b: 0.085 },
  },
  // 2: Biolume Grottoes
  {
    id: 'biolume',
    name: 'Biolume Grottoes',
    subtitle: 'Phosphor-spores and skittering fangs lurk in deep teal pockets.',
    skyTop: '#06151c',
    skyBottom: '#0f2e38',
    bgDark: '#091821',
    bgMid: '#112a36',
    stone: '#2f5966',
    stoneLight: '#599ca8',
    stoneDark: '#1b353d',
    brick: '#3b4a6b',
    brickLight: '#6882b5',
    brickDark: '#212b40',
    accent: '#5ceeff',
    shroomGlow: { r: 0.25, g: 0.92, b: 1.05, hex: '#4df0ff' },
    ambientLight: { r: 0.042, g: 0.058, b: 0.088 },
  },
  // 3: Sunken Catacombs
  {
    id: 'catacombs',
    name: 'Sunken Catacombs',
    subtitle: 'Forgotten mason vaults guarded by skeletal vanguards and necrolytes.',
    skyTop: '#12091c',
    skyBottom: '#27143b',
    bgDark: '#140c21',
    bgMid: '#221536',
    stone: '#4e4263',
    stoneLight: '#806fa1',
    stoneDark: '#2c243b',
    brick: '#5e466b',
    brickLight: '#9975ab',
    brickDark: '#362640',
    accent: '#cf6eff',
    shroomGlow: { r: 0.85, g: 0.35, b: 1.1, hex: '#d46bff' },
    ambientLight: { r: 0.05, g: 0.042, b: 0.082 },
  },
  // 4: Obsidian Dreadvault
  {
    id: 'obsidian',
    name: 'Obsidian Dreadvault',
    subtitle: 'Volcanic basalt halls rich with mythril and abyssal cores.',
    skyTop: '#1c080d',
    skyBottom: '#3b1219',
    bgDark: '#1a0a0f',
    bgMid: '#2e121b',
    stone: '#4a353d',
    stoneLight: '#825c68',
    stoneDark: '#291c21',
    brick: '#5c323b',
    brickLight: '#9c5664',
    brickDark: '#361b21',
    accent: '#ff6647',
    shroomGlow: { r: 1.1, g: 0.38, b: 0.25, hex: '#ff6347' },
    ambientLight: { r: 0.058, g: 0.04, b: 0.055 },
  },
];

export function getBiomeForDepth(depth: number): BiomeTheme {
  if (depth <= 0) return BIOMES[0];
  const idx = ((depth - 1) % 4) + 1;
  return BIOMES[idx];
}

type Grid = string[][];

function makeGrid(w: number, h: number, fill = '#'): Grid {
  return Array.from({ length: h }, () => Array<string>(w).fill(fill));
}

function rect(g: Grid, x: number, y: number, w: number, h: number, ch: string) {
  for (let yy = y; yy < y + h; yy++) {
    const row = g[yy];
    if (!row) continue;
    for (let xx = x; xx < x + w; xx++) {
      if (row[xx] !== undefined) row[xx] = ch;
    }
  }
}

function put(g: Grid, x: number, y: number, ch: string) {
  if (g[y] && g[y][x] !== undefined) g[y][x] = ch;
}

function get(g: Grid, x: number, y: number): string {
  if (!g[y] || g[y][x] === undefined) return '#';
  return g[y][x];
}

// Seeded PRNG for reproducible floor layouts per run
function mulberry32(seed: number) {
  let a = seed | 0;
  return function () {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// ---------------------------------------------------------------------------
// Depth 0: Surface Camp + Seamless Cave Mouth Entrance
// ---------------------------------------------------------------------------
function buildOutpostFloor(): GeneratedFloor {
  const W = 104;
  const H = 28;
  const g = makeGrid(W, H, '.');
  const enemies: EnemySpawn[] = [];
  const chests: ChestSpawn[] = [];
  const signs: SignPost[] = [];

  // Bedrock bottom & surface ground
  rect(g, 0, 20, W, 8, '#');
  // Left cliff wall
  rect(g, 0, 0, 3, 28, '#');

  // Raised wooden watch-platform on left
  rect(g, 5, 16, 8, 1, '=');
  put(g, 6, 15, 't');
  put(g, 11, 15, 'B');

  // Camp stations on flat stone courtyard (x = 8..44, y = 19)
  put(g, 10, 19, 'S'); // Spawn
  put(g, 15, 19, 'F'); // Campfire (heals & restores flasks/torches)
  put(g, 22, 19, 'A'); // Forge Anvil
  put(g, 29, 19, 'K'); // Skill Obelisk
  put(g, 32, 19, 'C'); // Delve Contract Board
  put(g, 36, 19, 'L'); // Mine Lift Teleporter (select any unlocked cave depth!)
  put(g, 39, 19, 't');

  signs.push({
    tx: 15,
    ty: 19,
    title: 'ASHENWATCH CAMPFIRE',
    text: 'Warmth restores HP, Flasks & Torches. Walk right to enter the cave!',
  });

  // Mountain hillside rising over the Cave Mouth at x = 45..103
  rect(g, 45, 0, 59, 13, '#');
  // Natural mountain slope silhouette on top-left of cave mouth
  rect(g, 41, 8, 4, 5, '#');
  rect(g, 43, 5, 2, 3, '#');
  rect(g, 39, 11, 2, 2, '#');
  put(g, 44, 13, 't'); // Lantern outside cave mouth

  // Carve the Starter Cave Tunnel & Grotto (x = 45..100)
  // Upper entrance corridor
  rect(g, 45, 14, 18, 6, '.');
  // Embed starter Coal & Copper veins in ceiling/walls
  put(g, 50, 13, '1');
  put(g, 51, 13, '2');
  put(g, 57, 20, '2');
  put(g, 58, 20, '1');
  put(g, 53, 19, 'm');

  signs.push({
    tx: 48,
    ty: 19,
    title: 'CAVERN THRESHOLD',
    text: 'Slash ore veins to mine them, and throw torches to push back the dark. Work the Contract Board at camp for bonus gold and skill points.',
  });

  // Descend into sunken cavern chamber (x = 63..99, y = 11..24)
  rect(g, 62, 12, 38, 13, '.');
  rect(g, 100, 0, 4, 28, '#');
  rect(g, 62, 25, 42, 3, '#');

  // Wooden mine platforms & ledges inside threshold cavern
  rect(g, 63, 19, 6, 1, '=');
  rect(g, 72, 16, 8, 1, '=');
  rect(g, 72, 21, 7, 4, '#');
  rect(g, 83, 18, 6, 1, '=');
  rect(g, 90, 22, 10, 3, '#');

  // Glowing mushrooms, crates, ores & starter monsters
  put(g, 66, 24, 'm');
  put(g, 81, 24, 'm');
  put(g, 68, 24, 'B');
  put(g, 69, 24, 'B');
  put(g, 75, 11, '2');
  put(g, 76, 11, '3');
  put(g, 86, 24, '2');
  put(g, 87, 24, '3');

  enemies.push({ kind: 'slime', tx: 66, ty: 23 });
  enemies.push({ kind: 'bat', tx: 76, ty: 13 });
  enemies.push({ kind: 'slime', tx: 84, ty: 23 });

  // Stepping platform + Hidden upper ledge chest inside threshold cave!
  rect(g, 82, 15, 5, 1, '=');
  rect(g, 88, 13, 9, 1, 'D');
  put(g, 95, 12, 't');
  chests.push({ tx: 92, ty: 12, tier: 'wooden' });

  // Main Abyssal Descent Stairs at x = 96, y = 21 -> Delve to Depth 1!
  put(g, 92, 21, 't');
  put(g, 96, 21, 'E');

  const bw = makeGrid(W, H, '.');
  rect(bw, 45, 0, W - 45, H, 'r');
  rect(bw, 0, 20, 45, 8, 'r');
  rect(bw, 87, 11, 11, 4, 'd');

  return {
    depth: 0,
    name: BIOMES[0].name,
    subtitle: BIOMES[0].subtitle,
    theme: BIOMES[0],
    rows: g.map((r) => r.join('')),
    backwall: bw.map((r) => r.join('')),
    enemies,
    chests,
    signs,
    surfaceLightCutoffX: 46 * 8,
    rooms: [],
    roomCols: 0,
    roomRows: 0,
    roomW: 0,
    roomH: 0,
    roomPad: 0,
  };
}

// ---------------------------------------------------------------------------
// Depths 1..Infinity: Full-Screen Procedural Caves & Ancient Vaults
// Each room is 42x24 tiles (336x192 px), filling the entire 320x180 screen
// with thick 2-tile outer rock frames (4 tiles = 32px between neighbors) so
// every chamber stands on its own and bosses are never spoiled prematurely.
// ---------------------------------------------------------------------------

interface RoomMeta {
  rx: number;
  ry: number;
  openL: boolean;
  openR: boolean;
  openU: boolean;
  openD: boolean;
  role: RoomRole;
  dist: number;
}

function pickOreChar(depth: number, rnd: () => number): string {
  const r = rnd();
  if (r < 0.24) return '1'; // Coal (crafts torches + gold)
  if (depth === 1) return r < 0.72 ? '2' : '3';
  if (depth === 2) return r < 0.45 ? '2' : r < 0.82 ? '3' : '4';
  if (depth === 3) return r < 0.38 ? '3' : r < 0.76 ? '4' : '5';
  return r < 0.3 ? '3' : r < 0.58 ? '4' : r < 0.85 ? '5' : '6';
}

function pickCavernEnemy(depth: number, rnd: () => number): EnemyKind {
  const r = rnd();
  if (depth <= 1) {
    return r < 0.46 ? 'slime' : r < 0.78 ? 'bat' : 'spider';
  }
  if (depth === 2) {
    return r < 0.32 ? 'slime' : r < 0.58 ? 'bat' : r < 0.86 ? 'spider' : 'skeleton';
  }
  return r < 0.24 ? 'slime' : r < 0.45 ? 'bat' : r < 0.68 ? 'spider' : r < 0.88 ? 'skeleton' : 'necro';
}

function pickEliteAffix(rnd: () => number): EliteAffix {
  const affixes: EliteAffix[] = ['blazing', 'frenzied', 'vampiric', 'gilded'];
  return affixes[Math.floor(rnd() * affixes.length)];
}

function degreeOf(rm: RoomMeta): number {
  return (rm.openL ? 1 : 0) + (rm.openR ? 1 : 0) + (rm.openU ? 1 : 0) + (rm.openD ? 1 : 0);
}

function computeDistances(rooms: RoomMeta[][], startRx: number, startRy: number) {
  const rows = rooms.length;
  const cols = rooms[0].length;
  for (let ry = 0; ry < rows; ry++) {
    for (let rx = 0; rx < cols; rx++) rooms[ry][rx].dist = 999;
  }
  rooms[startRy][startRx].dist = 0;
  const q: [number, number][] = [[startRx, startRy]];
  for (let qi = 0; qi < q.length; qi++) {
    const [rx, ry] = q[qi];
    const rm = rooms[ry][rx];
    const nd = rm.dist + 1;
    if (rm.openL && rx > 0 && rooms[ry][rx - 1].dist > nd) {
      rooms[ry][rx - 1].dist = nd;
      q.push([rx - 1, ry]);
    }
    if (rm.openR && rx < cols - 1 && rooms[ry][rx + 1].dist > nd) {
      rooms[ry][rx + 1].dist = nd;
      q.push([rx + 1, ry]);
    }
    if (rm.openU && ry > 0 && rooms[ry - 1][rx].dist > nd) {
      rooms[ry - 1][rx].dist = nd;
      q.push([rx, ry - 1]);
    }
    if (rm.openD && ry < rows - 1 && rooms[ry + 1][rx].dist > nd) {
      rooms[ry + 1][rx].dist = nd;
      q.push([rx, ry + 1]);
    }
  }
}

export function generateFloor(depth: number, seed = Date.now()): GeneratedFloor {
  if (depth <= 0) return buildOutpostFloor();

  const rnd = mulberry32(seed ^ (depth * 7919));
  const theme = getBiomeForDepth(depth);

  const COLS = 4;
  const ROWS = 4;
  const RW = 42; // 336 px (> 320 VIEW_W — fills 100% of screen with gentle camera room play)
  const RH = 24; // 192 px (> 180 VIEW_H — fills 100% of screen height)
  const PAD = 2;
  const W = COLS * RW + PAD * 2;
  const H = ROWS * RH + PAD * 2;

  const SHAFT_X = 18; // vertical shaft spans ox+18 .. ox+23 (6 tiles wide, centered in 42)
  const SHAFT_W = 6;
  const FLOOR_Y = RH - 2; // 22 — top row of 2-tile outer bottom stone border
  const STAND_Y = FLOOR_Y - 1; // 21 — feet tile resting on main floor

  const g = makeGrid(W, H, '#');
  const bw = makeGrid(W, H, 'r');
  const enemies: EnemySpawn[] = [];
  const chests: ChestSpawn[] = [];
  const signs: SignPost[] = [];

  const rooms: RoomMeta[][] = Array.from({ length: ROWS }, (_, ry) =>
    Array.from({ length: COLS }, (__, rx) => ({
      rx,
      ry,
      openL: false,
      openR: false,
      openU: false,
      openD: false,
      role: 'cavern',
      dist: 999,
    }))
  );

  // 1. Build guaranteed Spelunky-style winding main path from Row 0 down to Row 3
  let cx = Math.floor(rnd() * COLS);
  const startRx = cx;
  let cy = 0;
  rooms[0][startRx].role = 'start';
  const mainPath = new Set<string>([`${cx},${cy}`]);

  while (cy < ROWS - 1) {
    const dir = rnd() < 0.5 ? -1 : 1;
    const steps = 1 + Math.floor(rnd() * 3);
    for (let s = 0; s < steps; s++) {
      const nx = cx + dir;
      if (nx < 0 || nx >= COLS) break;
      if (dir > 0) {
        rooms[cy][cx].openR = true;
        rooms[cy][nx].openL = true;
      } else {
        rooms[cy][cx].openL = true;
        rooms[cy][nx].openR = true;
      }
      cx = nx;
      mainPath.add(`${cx},${cy}`);
    }
    rooms[cy][cx].openD = true;
    rooms[cy + 1][cx].openU = true;
    cy++;
    mainPath.add(`${cx},${cy}`);
  }
  rooms[ROWS - 1][cx].role = 'exit';

  // 2. Connect ALL unvisited rooms into the cave network (spanning tree first)
  const visited = new Set<string>(mainPath);
  while (visited.size < COLS * ROWS) {
    const candidates: { ax: number; ay: number; bx: number; by: number }[] = [];
    for (let ry = 0; ry < ROWS; ry++) {
      for (let rx = 0; rx < COLS; rx++) {
        if (!visited.has(`${rx},${ry}`)) continue;
        const dirs = [
          [1, 0],
          [-1, 0],
          [0, 1],
          [0, -1],
        ];
        for (const [dx, dy] of dirs) {
          const nx = rx + dx;
          const ny = ry + dy;
          if (nx >= 0 && nx < COLS && ny >= 0 && ny < ROWS && !visited.has(`${nx},${ny}`)) {
            candidates.push({ ax: rx, ay: ry, bx: nx, by: ny });
          }
        }
      }
    }
    if (!candidates.length) break;
    const pick = candidates[Math.floor(rnd() * candidates.length)];
    const A = rooms[pick.ay][pick.ax];
    const B = rooms[pick.by][pick.bx];
    if (pick.bx > pick.ax) {
      A.openR = true;
      B.openL = true;
    } else if (pick.bx < pick.ax) {
      A.openL = true;
      B.openR = true;
    } else if (pick.by > pick.ay) {
      A.openD = true;
      B.openU = true;
    } else {
      A.openU = true;
      B.openD = true;
    }
    visited.add(`${pick.bx},${pick.by}`);
  }

  // 3. Assign Boss Vault far from start (preferring dead-end / low-degree deep chambers!)
  computeDistances(rooms, startRx, 0);
  const sideRooms: RoomMeta[] = [];
  for (let ry = 0; ry < ROWS; ry++) {
    for (let rx = 0; rx < COLS; rx++) {
      const rm = rooms[ry][rx];
      if (rm.role === 'cavern') sideRooms.push(rm);
    }
  }
  // Prefer low degree (dramatic sanctum) + deep row + far BFS distance from start
  const bossCandidates = [...sideRooms].sort((a, b) => {
    const scoreA = a.dist * 2.2 + a.ry * 1.4 - degreeOf(a) * 2.6 + (rnd() - 0.5) * 0.8;
    const scoreB = b.dist * 2.2 + b.ry * 1.4 - degreeOf(b) * 2.6 + (rnd() - 0.5) * 0.8;
    return scoreB - scoreA;
  });
  const bossRoom = bossCandidates.find((r) => r.dist >= 2) ?? bossCandidates[0];
  if (bossRoom) bossRoom.role = 'boss';

  // Add a few extra horizontal shortcut loops for flowy exploration,
  // but NEVER punch extra shortcuts into the Boss Vault so its entry stays dramatic!
  for (let ry = 0; ry < ROWS; ry++) {
    for (let rx = 0; rx < COLS - 1; rx++) {
      const L = rooms[ry][rx];
      const R = rooms[ry][rx + 1];
      if (L.role === 'boss' || R.role === 'boss') continue;
      if (rnd() < 0.28) {
        L.openR = true;
        R.openL = true;
      }
    }
  }

  // Assign Dungeon vaults & Motherlode mines to remaining side rooms
  const rest = sideRooms.filter((r) => r.role === 'cavern');
  for (let i = rest.length - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1));
    [rest[i], rest[j]] = [rest[j], rest[i]];
  }
  // Prefer deeper rooms for dungeons
  rest.sort((a, b) => (b.dist >= 2 ? 1 : 0) - (a.dist >= 2 ? 1 : 0));
  if (rest[0]) rest[0].role = 'dungeon';
  if (rest[1]) rest[1].role = 'dungeon';
  if (rest[2]) rest[2].role = 'mine';
  if (rest[3]) rest[3].role = 'mine';

  // Helper: checks if local tile x is inside doorway or central drop-shaft safe zone
  const inShaft = (lx: number) => lx >= SHAFT_X - 1 && lx <= SHAFT_X + SHAFT_W;
  const pickSafeFloorX = (rm: RoomMeta, ox: number, oy: number, prefer: 'left' | 'right' | 'center' | 'any'): number => {
    const minL = rm.openL ? 9 : 4;
    const maxR = rm.openR ? RW - 10 : RW - 5;
    const pool: number[] = [];
    for (let lx = minL; lx <= maxR; lx++) {
      if ((rm.openU || rm.openD) && lx >= SHAFT_X - 2 && lx <= SHAFT_X + SHAFT_W + 1) continue;
      if (prefer === 'left' && lx > 16) continue;
      if (prefer === 'right' && lx < RW - 17) continue;
      if (prefer === 'center' && (lx < 12 || lx > RW - 13)) continue;
      if (
        get(g, ox + lx, oy + STAND_Y) === '.' &&
        get(g, ox + lx, oy + STAND_Y - 1) === '.' &&
        get(g, ox + lx, oy + FLOOR_Y) !== '.'
      ) {
        pool.push(lx);
      }
    }
    if (!pool.length) {
      for (let lx = minL; lx <= maxR; lx++) {
        if (get(g, ox + lx, oy + STAND_Y) === '.' && get(g, ox + lx, oy + FLOOR_Y) !== '.') {
          return ox + lx;
        }
      }
      return ox + Math.floor((minL + maxR) / 2);
    }
    return ox + pool[Math.floor(rnd() * pool.length)];
  };

  // Embed an ore cluster safely inside solid '#' rock
  const embedOre = (ox: number, oy: number, vx: number, vy: number, oreCh: string, len = 3) => {
    const half = Math.floor(len / 2);
    for (let dx = -half; dx <= half; dx++) {
      const lx = vx + dx;
      if (lx < 2 || lx >= RW - 2) continue;
      if (inShaft(lx)) continue;
      const tx = ox + lx;
      const ty = oy + vy;
      if (get(g, tx, ty) === '#' && rnd() < 0.85) {
        put(g, tx, ty, oreCh);
      }
    }
  };

  // 4. Carve each spacious 42x24 chamber
  const flatRooms: FloorRoom[] = [];
  for (let ry = 0; ry < ROWS; ry++) {
    for (let rx = 0; rx < COLS; rx++) {
      const rm = rooms[ry][rx];
      const ox = PAD + rx * RW;
      const oy = PAD + ry * RH;
      const isDungeon = rm.role === 'dungeon' || rm.role === 'boss';

      flatRooms.push({
        id: ry * COLS + rx,
        rx,
        ry,
        tx: ox,
        ty: oy,
        tw: RW,
        th: RH,
        role: rm.role,
        openL: rm.openL,
        openR: rm.openR,
        openU: rm.openU,
        openD: rm.openD,
      });

      if (isDungeon) {
        // Grand Ancient Dungeon Brick chamber + masonry backwall
        rect(bw, ox, oy, RW, RH, 'd');
        rect(g, ox, oy, RW, RH, 'D');
        rect(g, ox + 2, oy + 2, RW - 4, RH - 4, '.');

        // Sculpted vaulted upper corners for grand silhouette
        rect(g, ox + 2, oy + 2, 3, 2, 'D');
        rect(g, ox + 2, oy + 4, 1, 2, 'D');
        rect(g, ox + RW - 5, oy + 2, 3, 2, 'D');
        rect(g, ox + RW - 3, oy + 4, 1, 2, 'D');

        // Symmetrical multi-level arena catwalks (every 3 tiles vertically -> effortless jumps!)
        rect(g, ox + 5, oy + FLOOR_Y - 3, 8, 1, '=');
        rect(g, ox + RW - 13, oy + FLOOR_Y - 3, 8, 1, '=');
        rect(g, ox + 9, oy + FLOOR_Y - 6, 7, 1, '=');
        rect(g, ox + RW - 16, oy + FLOOR_Y - 6, 7, 1, '=');
        if (!rm.openU && !rm.openD) {
          rect(g, ox + 16, oy + FLOOR_Y - 9, 10, 1, '=');
        }

        // Decorative high ceiling arches / sconces
        rect(g, ox + 11, oy + 2, 2, 3, 'D');
        rect(g, ox + RW - 13, oy + 2, 2, 3, 'D');
        put(g, ox + 7, oy + FLOOR_Y - 8, 't');
        put(g, ox + RW - 8, oy + FLOOR_Y - 8, 't');
        if (rm.role === 'boss') {
          put(g, ox + 14, oy + 7, 't');
          put(g, ox + RW - 15, oy + 7, 't');
          // Decorative floor braziers framing the arena flanks (away from doors)
          put(g, ox + 11, oy + STAND_Y, 't');
          put(g, ox + RW - 12, oy + STAND_Y, 't');
        }
      } else {
        // Organic spacious cavern room
        rect(g, ox + 2, oy + 2, RW - 4, RH - 4, '.');

        // Organic uneven rock ceiling ribs (leaving shaft clear)
        for (let lx = 2; lx < RW - 2; lx++) {
          if (rm.openU && inShaft(lx)) continue;
          const edge = lx < 6 || lx >= RW - 6;
          if (rnd() < (edge ? 0.65 : 0.42)) put(g, ox + lx, oy + 2, '#');
          if (rnd() < (edge ? 0.45 : 0.2)) put(g, ox + lx, oy + 3, '#');
          if (edge && rnd() < 0.35) put(g, ox + lx, oy + 4, '#');
        }

        // Organic low ceiling stalagmite/arch pockets on normal caverns
        if (rm.role === 'cavern') {
          const variant = Math.floor(rnd() * 4);
          const hasShaft = rm.openU || rm.openD;

          if (variant === 0) {
            // Sunken Grotto: raised flank stone shelves + wooden mid-bridges
            rect(g, ox + 6, oy + FLOOR_Y - 3, 8, 1, '=');
            rect(g, ox + RW - 14, oy + FLOOR_Y - 3, 8, 1, '=');
            rect(g, ox + 4, oy + FLOOR_Y - 6, 7, 1, '#');
            rect(g, ox + RW - 11, oy + FLOOR_Y - 6, 7, 1, '#');
            if (!hasShaft) {
              rect(g, ox + 15, oy + FLOOR_Y - 5, 12, 1, '=');
              rect(g, ox + 17, oy + FLOOR_Y - 8, 8, 1, '=');
            } else {
              rect(g, ox + 8, oy + FLOOR_Y - 9, 8, 1, '=');
              rect(g, ox + RW - 16, oy + FLOOR_Y - 9, 8, 1, '=');
            }
          } else if (variant === 1) {
            // Stepped Terraces rising toward an elevated treasure span
            rect(g, ox + 8, oy + FLOOR_Y - 2, 5, 2, '#');
            rect(g, ox + RW - 13, oy + FLOOR_Y - 2, 5, 2, '#');
            rect(g, ox + 11, oy + FLOOR_Y - 5, 6, 1, '=');
            rect(g, ox + RW - 17, oy + FLOOR_Y - 5, 6, 1, '=');
            rect(g, ox + 5, oy + FLOOR_Y - 8, 8, 1, '=');
            rect(g, ox + RW - 13, oy + FLOOR_Y - 8, 8, 1, '=');
            if (!hasShaft) {
              rect(g, ox + 16, oy + FLOOR_Y - 8, 10, 1, '#');
              rect(g, ox + 17, oy + FLOOR_Y - 11, 8, 1, '=');
            }
          } else if (variant === 2) {
            // Pillared Chasm: rock columns framing multi-tier timber catwalks
            rect(g, ox + 12, oy + 5, 2, 7, '#');
            rect(g, ox + RW - 14, oy + 5, 2, 7, '#');
            rect(g, ox + 5, oy + FLOOR_Y - 3, 9, 1, '=');
            rect(g, ox + RW - 14, oy + FLOOR_Y - 3, 9, 1, '=');
            rect(g, ox + 9, oy + FLOOR_Y - 6, 7, 1, '=');
            rect(g, ox + RW - 16, oy + FLOOR_Y - 6, 7, 1, '=');
            rect(g, ox + 4, oy + 11, 8, 1, '=');
            rect(g, ox + RW - 12, oy + 11, 8, 1, '=');
            if (!hasShaft) {
              rect(g, ox + 16, oy + FLOOR_Y - 4, 10, 1, '=');
              if (rnd() < 0.55) {
                rect(g, ox + 19, oy + FLOOR_Y - 10, 4, 1, 'c'); // crumbling bridge!
              }
            }
          } else {
            // Twin Alcoves: high rock galleries reachable via bounce shroom or steps
            rect(g, ox + 3, oy + 11, 10, 2, '#');
            rect(g, ox + RW - 13, oy + 11, 10, 2, '#');
            rect(g, ox + 6, oy + FLOOR_Y - 3, 6, 1, '=');
            rect(g, ox + 10, oy + FLOOR_Y - 6, 6, 1, '=');
            rect(g, ox + RW - 12, oy + FLOOR_Y - 3, 6, 1, '=');
            rect(g, ox + RW - 16, oy + FLOOR_Y - 6, 6, 1, '=');
            put(g, ox + 14, oy + STAND_Y, 'b'); // bounce shroom shortcut!
          }
        }
      }

      // Solid role-specific floor bases before carving doors & shafts
      if (rm.role === 'start') {
        rect(g, ox + 2, oy + FLOOR_Y - 4, RW - 4, 4, '.');
        rect(g, ox + 2, oy + FLOOR_Y, RW - 4, 2, '#');
        // Cozy upper shelf in start room with starter ore & crate
        rect(g, ox + 6, oy + FLOOR_Y - 3, 7, 1, '=');
        rect(g, ox + RW - 14, oy + FLOOR_Y - 3, 8, 1, '=');
        rect(g, ox + RW - 12, oy + FLOOR_Y - 6, 8, 1, '=');
      } else if (rm.role === 'exit') {
        rect(bw, ox + 12, oy + 10, RW - 24, FLOOR_Y - 10, 'd');
        rect(g, ox + 2, oy + FLOOR_Y - 4, RW - 4, 4, '.');
        rect(g, ox + 2, oy + FLOOR_Y, RW - 4, 2, 'D');
        rect(g, ox + 6, oy + FLOOR_Y - 3, 7, 1, '=');
        rect(g, ox + RW - 13, oy + FLOOR_Y - 3, 7, 1, '=');
        rect(g, ox + 10, oy + FLOOR_Y - 6, 6, 1, '=');
        rect(g, ox + RW - 16, oy + FLOOR_Y - 6, 6, 1, '=');
      } else if (rm.role === 'boss' || rm.role === 'dungeon') {
        rect(g, ox + 2, oy + FLOOR_Y - 2, RW - 4, 2, '.');
        rect(g, ox + 2, oy + FLOOR_Y, RW - 4, 2, 'D');
      } else if (rm.role === 'mine') {
        rect(g, ox + 2, oy + FLOOR_Y, RW - 4, 2, '#');
        // Multi-tier timber mining decks (every 3-4 tiles for crisp climbing)
        rect(g, ox + 4, oy + FLOOR_Y - 3, 12, 1, '=');
        rect(g, ox + RW - 16, oy + FLOOR_Y - 3, 12, 1, '=');
        rect(g, ox + 6, oy + FLOOR_Y - 6, RW - 12, 1, '=');
        rect(g, ox + 4, oy + FLOOR_Y - 9, 13, 1, '=');
        rect(g, ox + RW - 17, oy + FLOOR_Y - 9, 13, 1, '=');
        rect(g, ox + 8, oy + FLOOR_Y - 12, RW - 16, 1, '=');
        // Embedded rock ore pillars inside the mine!
        rect(g, ox + 3, oy + 5, 3, 4, '#');
        rect(g, ox + RW - 6, oy + 5, 3, 4, '#');
      }

      // Embed ore veins along ceiling, floor & inner shelves
      const oreClusters = rm.role === 'mine' ? 9 : isDungeon ? 1 : 3 + Math.floor(rnd() * 3);
      for (let oc = 0; oc < oreClusters; oc++) {
        const oreCh = pickOreChar(depth, rnd);
        const vx = 4 + Math.floor(rnd() * (RW - 8));
        const vy = rnd() < 0.55 ? 1 : FLOOR_Y;
        embedOre(ox, oy, vx, vy, oreCh, rm.role === 'mine' ? 4 : 3);
      }
      if (rm.role === 'mine') {
        // Rich seams in side wall & upper rock pillars
        for (let py = 5; py <= 8; py++) {
          put(g, ox + 5, oy + py, pickOreChar(depth, rnd));
          put(g, ox + RW - 6, oy + py, pickOreChar(depth, rnd));
        }
        embedOre(ox, oy, 7, 2, pickOreChar(depth, rnd), 3);
        embedOre(ox, oy, RW - 8, 2, pickOreChar(depth, rnd), 3);
      }

      // Carve flush horizontal doorways (6 tiles tall above FLOOR_Y: oy+16 .. oy+21)
      if (rm.openL) rect(g, ox, oy + FLOOR_Y - 6, 5, 6, '.');
      if (rm.openR) rect(g, ox + RW - 5, oy + FLOOR_Y - 6, 5, 6, '.');

      // Carve wide centered vertical shafts AFTER floor setup
      if (rm.openU) rect(g, ox + SHAFT_X, oy, SHAFT_W, 5, '.');
      if (rm.openD) rect(g, ox + SHAFT_X, oy + RH - 5, SHAFT_W, 5, '.');

      // Guarantee <= 3-tile vertical scaffolding steps spanning every open shaft (including across room seams)!
      if (rm.openU || rm.openD) {
        if (rm.openU) {
          rect(g, ox + SHAFT_X, oy, SHAFT_W, 1, '=');
          rect(g, ox + SHAFT_X, oy + 3, SHAFT_W, 1, '=');
        }
        const steps = rm.openU ? [6, 9, 12, 15, 18, 20] : [10, 13, 16, 19];
        for (const sy of steps) {
          rect(g, ox + SHAFT_X - 1, oy + sy, SHAFT_W + 2, 1, '=');
        }
        if (rm.openD) {
          rect(g, ox + SHAFT_X, oy + FLOOR_Y, SHAFT_W, 1, '=');
        }
      }

      // 5. Place stations, chests, props & monsters safely away from doorways
      if (rm.role === 'start') {
        const spawnLx = rm.openL ? 11 : 8;
        put(g, ox + spawnLx - 1, oy + STAND_Y, 'U'); // Return Rope Lift
        put(g, ox + spawnLx, oy + STAND_Y, 'S'); // Player Spawn
        put(g, ox + spawnLx - 2, oy + STAND_Y, 't'); // Welcome wall torch
        put(g, ox + spawnLx + 3, oy + STAND_Y, 't');
        put(g, ox + RW - 9, oy + FLOOR_Y - 7, 'B'); // Starter crate on upper shelf
        put(g, ox + RW - 8, oy + FLOOR_Y - 7, 'B');
        embedOre(ox, oy, RW - 10, 1, '1', 3); // Guaranteed starter coal
      } else if (rm.role === 'exit') {
        const exitLx = rm.openR ? 13 : RW - 10;
        put(g, ox + exitLx, oy + STAND_Y, 'E');
        put(g, ox + exitLx - 2, oy + STAND_Y, 't');
        put(g, ox + exitLx + 2, oy + STAND_Y, 't');
        const guardX = pickSafeFloorX(rm, ox, oy, rm.openR ? 'right' : 'left');
        enemies.push({
          kind: depth >= 2 ? 'skeleton' : 'spider',
          tx: guardX,
          ty: oy + STAND_Y,
          elite: pickEliteAffix(rnd),
        });
        enemies.push({
          kind: 'bat',
          tx: ox + (exitLx > RW / 2 ? 12 : RW - 13),
          ty: oy + 6,
        });
      } else if (rm.role === 'boss') {
        // Place boss & chest away from whichever doorway or drop-shaft leads in!
        const entryLeft = rm.openL && !rm.openR;
        const entryRight = rm.openR && !rm.openL;
        const bossLx = entryLeft ? RW - 16 : entryRight ? 13 : rm.openU || rm.openD ? RW - 15 : 20;
        const bossTx = ox + bossLx;
        const chestTx = ox + (entryLeft ? RW - 7 : entryRight ? 6 : bossLx > 20 ? RW - 7 : 6);
        chests.push({ tx: chestTx, ty: oy + STAND_Y, tier: 'boss' });
        put(g, ox + (entryLeft ? RW - 5 : 4), oy + STAND_Y, 'B');
        put(g, ox + (entryLeft ? RW - 6 : 5), oy + STAND_Y, 'B');
        enemies.push({
          kind: 'golem',
          tx: bossTx,
          ty: oy + STAND_Y - 1,
          elite: pickEliteAffix(rnd),
          isBoss: true,
        });
        // Supporting necrolyte on upper catwalk opposite entry
        enemies.push({
          kind: 'necro',
          tx: ox + (entryLeft ? RW - 13 : 11),
          ty: oy + FLOOR_Y - 7,
        });
      } else if (rm.role === 'dungeon') {
        const chestOnRight = !rm.openR || rm.openL;
        chests.push({ tx: ox + (chestOnRight ? RW - 11 : 10), ty: oy + FLOOR_Y - 4, tier: 'dungeon' });
        put(g, ox + 7, oy + FLOOR_Y - 4, 'B');
        put(g, ox + RW - 8, oy + FLOOR_Y - 4, 'B');
        enemies.push({
          kind: 'skeleton',
          tx: pickSafeFloorX(rm, ox, oy, 'left'),
          ty: oy + STAND_Y,
          elite: rnd() < 0.6 ? pickEliteAffix(rnd) : undefined,
        });
        enemies.push({
          kind: 'necro',
          tx: ox + (chestOnRight ? RW - 14 : 12),
          ty: oy + FLOOR_Y - 7,
        });
        enemies.push({
          kind: depth >= 2 ? 'skeleton' : 'spider',
          tx: pickSafeFloorX(rm, ox, oy, 'right'),
          ty: oy + STAND_Y,
        });
      } else if (rm.role === 'mine') {
        put(g, ox + 10, oy + STAND_Y, 'b'); // Left bounce shroom
        put(g, ox + RW - 11, oy + STAND_Y, 'b'); // Right bounce shroom
        put(g, ox + 10, oy + FLOOR_Y - 7, 'B');
        put(g, ox + 11, oy + FLOOR_Y - 7, 'B');
        put(g, ox + RW - 11, oy + FLOOR_Y - 10, 'B');
        if (rnd() < 0.9) chests.push({ tx: ox + RW - 14, ty: oy + FLOOR_Y - 13, tier: 'wooden' });
        put(g, ox + 13, oy + STAND_Y, 'm');
        put(g, ox + RW - 14, oy + STAND_Y, 'm');
        enemies.push({ kind: pickCavernEnemy(depth, rnd), tx: pickSafeFloorX(rm, ox, oy, 'left'), ty: oy + STAND_Y - 1 });
        enemies.push({ kind: pickCavernEnemy(depth, rnd), tx: pickSafeFloorX(rm, ox, oy, 'right'), ty: oy + STAND_Y - 1 });
        enemies.push({ kind: 'bat', tx: ox + 13, ty: oy + 5 });
      } else {
        // Organic cavern props
        for (let m = 0; m < 2; m++) {
          if (rnd() < 0.65) {
            const mx = m === 0 ? ox + 8 + Math.floor(rnd() * 6) : ox + RW - 14 + Math.floor(rnd() * 6);
            if (get(g, mx, oy + STAND_Y) === '.' && get(g, mx, oy + FLOOR_Y) === '#') {
              put(g, mx, oy + STAND_Y, 'm');
            }
          }
        }
        if (rnd() < 0.6) {
          const bx = rnd() < 0.5 ? ox + 9 : ox + RW - 10;
          if (get(g, bx, oy + STAND_Y) === '.' && get(g, bx, oy + FLOOR_Y) === '#') {
            put(g, bx, oy + STAND_Y, 'B');
          }
        }
        if (rnd() < 0.3 && !rm.openD) {
          const sx = ox + 16 + Math.floor(rnd() * 8);
          if (get(g, sx, oy + STAND_Y) === '.' && get(g, sx, oy + FLOOR_Y) === '#') {
            put(g, sx, oy + STAND_Y, '^');
            if (get(g, sx + 1, oy + STAND_Y) === '.' && get(g, sx + 1, oy + FLOOR_Y) === '#') {
              put(g, sx + 1, oy + STAND_Y, '^');
            }
          }
        }
        if (rnd() < 0.32) {
          const cxChest = rnd() < 0.5 ? ox + 8 : ox + RW - 9;
          const cyChest = get(g, cxChest, oy + FLOOR_Y - 6) === '=' || get(g, cxChest, oy + FLOOR_Y - 6) === '#'
            ? oy + FLOOR_Y - 7
            : oy + STAND_Y;
          if (get(g, cxChest, cyChest) === '.') {
            chests.push({ tx: cxChest, ty: cyChest, tier: 'wooden' });
          }
        }

        const count = 2 + (rnd() < 0.65 ? 1 : 0);
        for (let k = 0; k < count; k++) {
          const kind = pickCavernEnemy(depth, rnd);
          const pref = k === 0 ? 'left' : k === 1 ? 'right' : 'center';
          let ex: number;
          let ey: number;
          if (kind === 'bat') {
            ex = ox + 20;
            ey = oy + 6;
            for (let tries = 0; tries < 16; tries++) {
              const cxBat = ox + 8 + Math.floor(rnd() * (RW - 16));
              const cyBat = oy + 5 + Math.floor(rnd() * 4);
              if (get(g, cxBat, cyBat) === '.' && get(g, cxBat + 1, cyBat) === '.') {
                ex = cxBat;
                ey = cyBat;
                break;
              }
            }
          } else {
            ex = pickSafeFloorX(rm, ox, oy, pref);
            ey = oy + STAND_Y - 1;
          }
          const elite = rnd() < 0.1 + depth * 0.03 ? pickEliteAffix(rnd) : undefined;
          enemies.push({ kind, tx: ex, ty: ey, elite });
        }
      }
    }
  }

  return {
    depth,
    name: `Depth ${depth}: ${theme.name}`,
    subtitle: theme.subtitle,
    theme,
    rows: g.map((r) => r.join('')),
    backwall: bw.map((r) => r.join('')),
    enemies,
    chests,
    signs,
    surfaceLightCutoffX: null,
    rooms: flatRooms,
    roomCols: COLS,
    roomRows: ROWS,
    roomW: RW,
    roomH: RH,
    roomPad: PAD,
  };
}
