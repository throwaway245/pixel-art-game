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
    for (let xx = x; xx < x + w; xx++) {
      if (g[yy] && g[yy][xx] !== undefined) g[yy][xx] = ch;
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
  };
}

// ---------------------------------------------------------------------------
// Depths 1..Infinity: Procedural Interconnected Caves & Ancient Dungeons
// ---------------------------------------------------------------------------
interface RoomMeta {
  rx: number;
  ry: number;
  openL: boolean;
  openR: boolean;
  openU: boolean;
  openD: boolean;
  role: 'start' | 'exit' | 'dungeon' | 'boss' | 'mine' | 'cavern';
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

export function generateFloor(depth: number, seed = Date.now()): GeneratedFloor {
  if (depth <= 0) return buildOutpostFloor();

  const rnd = mulberry32(seed ^ (depth * 7919));
  const theme = getBiomeForDepth(depth);

  const COLS = 5;
  const ROWS = 4;
  const RW = 22;
  const RH = 13;
  const W = COLS * RW + 4; // +2 border each side
  const H = ROWS * RH + 4;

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
    }))
  );

  // 1. Build guaranteed Spelunky-style winding path from Row 0 down to Row 3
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
  const exitRx = cx;
  rooms[ROWS - 1][exitRx].role = 'exit';

  // 2. Connect ALL unvisited rooms into the cave network (spanning tree + extra loops)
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

  // Add a few extra horizontal shortcuts for flowy exploration
  for (let ry = 0; ry < ROWS; ry++) {
    for (let rx = 0; rx < COLS - 1; rx++) {
      if (rnd() < 0.35) {
        rooms[ry][rx].openR = true;
        rooms[ry][rx + 1].openL = true;
      }
    }
  }

  // 3. Assign special Dungeon, Boss Vault & Motherlode Mine rooms
  const sideRooms: RoomMeta[] = [];
  for (let ry = 0; ry < ROWS; ry++) {
    for (let rx = 0; rx < COLS; rx++) {
      const rm = rooms[ry][rx];
      if (rm.role === 'cavern') sideRooms.push(rm);
    }
  }
  // Shuffle sideRooms
  for (let i = sideRooms.length - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1));
    [sideRooms[i], sideRooms[j]] = [sideRooms[j], sideRooms[i]];
  }
  if (sideRooms[0]) sideRooms[0].role = 'boss';
  if (sideRooms[1]) sideRooms[1].role = 'dungeon';
  if (sideRooms[2]) sideRooms[2].role = 'dungeon';
  if (sideRooms[3]) sideRooms[3].role = 'mine';
  if (sideRooms[4]) sideRooms[4].role = 'mine';

  // 4. Carve each room interior
  for (let ry = 0; ry < ROWS; ry++) {
    for (let rx = 0; rx < COLS; rx++) {
      const rm = rooms[ry][rx];
      const ox = 2 + rx * RW;
      const oy = 2 + ry * RH;
      const isDungeon = rm.role === 'dungeon' || rm.role === 'boss';

      if (isDungeon) {
        // Frame room in Ancient Dungeon Bricks 'D' + Dungeon masonry backwall
        rect(bw, ox, oy, RW, RH, 'd');
        rect(g, ox, oy, RW, RH, 'D');
        rect(g, ox + 2, oy + 2, RW - 4, RH - 4, '.');
        // Decorative upper catwalks (3 tiles above floor oy + 11 -> oy + 8)
        rect(g, ox + 4, oy + 8, 5, 1, '=');
        rect(g, ox + RW - 9, oy + 8, 5, 1, '=');
        put(g, ox + 3, oy + 5, 't');
        put(g, ox + RW - 4, oy + 5, 't');
      } else {
        // Organic cavern room
        rect(g, ox + 2, oy + 2, RW - 4, RH - 4, '.');
        // Rough organic ceiling & floor pockets
        for (let xx = 2; xx < RW - 2; xx++) {
          if (rnd() < 0.32 && !(rm.openU && xx >= 7 && xx <= 14)) put(g, ox + xx, oy + 2, '#');
          if (rnd() < 0.22 && xx > 5 && xx < RW - 6 && !rm.openD) put(g, ox + xx, oy + RH - 3, '#');
        }
        // Mid-air ledges / bridges (3 tiles above floor -> oy + 8)
        if (rnd() < 0.75 && !rm.openU && !rm.openD) {
          const lx = ox + 4 + Math.floor(rnd() * 4);
          const lw = 5 + Math.floor(rnd() * 5);
          rect(g, lx, oy + 8, lw, 1, rnd() < 0.6 ? '=' : '#');
        }
      }

      // Embed ore veins along ceiling/walls/floor of room (avoiding central shaft x = ox+8..ox+13)
      const oreClusters = rm.role === 'mine' ? 5 : isDungeon ? 1 : 2 + Math.floor(rnd() * 2);
      for (let oc = 0; oc < oreClusters; oc++) {
        const oreCh = pickOreChar(depth, rnd);
        const vx = ox + 2 + Math.floor(rnd() * (RW - 4));
        const vy = rnd() < 0.5 ? oy + 1 : oy + RH - 2;
        for (let dx = -1; dx <= 1; dx++) {
          const tx = vx + dx;
          if (tx >= ox + 8 && tx <= ox + 13) continue;
          if (get(g, tx, vy) === '#' && rnd() < 0.8) {
            put(g, tx, vy, oreCh);
          }
        }
      }

      // Role-specific solid floor bases BEFORE carving doors & shafts
      if (rm.role === 'start') {
        rect(g, ox + 3, oy + RH - 4, RW - 6, 2, '.');
        rect(g, ox + 3, oy + RH - 2, RW - 6, 2, '#');
      } else if (rm.role === 'exit') {
        rect(g, ox + 3, oy + RH - 4, RW - 6, 2, '.');
        rect(g, ox + 3, oy + RH - 2, RW - 6, 2, 'D');
      } else if (rm.role === 'boss' || rm.role === 'dungeon') {
        rect(g, ox + 3, oy + RH - 3, RW - 6, 1, '.');
        rect(g, ox + 3, oy + RH - 2, RW - 6, 2, 'D');
      }

      // Carve flush horizontal doors (oy + 6 .. oy + 10) & wide vertical shafts AFTER floor setup!
      if (rm.openL) rect(g, ox, oy + 6, 4, 5, '.');
      if (rm.openR) rect(g, ox + RW - 4, oy + 6, 4, 5, '.');
      if (rm.openU) rect(g, ox + 8, oy, 6, 4, '.');
      if (rm.openD) rect(g, ox + 8, oy + RH - 4, 6, 4, '.');

      // Guarantee <= 3-tile vertical scaffolding steps up & down every shaft!
      if (rm.openU || rm.openD) {
        if (rm.openU) {
          rect(g, ox + 8, oy, 6, 1, '=');
          rect(g, ox + 8, oy + 3, 6, 1, '=');
        }
        rect(g, ox + 7, oy + 6, 8, 1, '=');
        rect(g, ox + 7, oy + 9, 8, 1, '=');
        if (rm.openD) rect(g, ox + 8, oy + RH - 2, 6, 1, '=');
      }

      // Place stations, chests & monsters safely on solid flanks (ox+4..ox+7 and ox+14..ox+17)
      if (rm.role === 'start') {
        put(g, ox + 5, oy + RH - 3, 'U'); // Return Rope Lift
        put(g, ox + 6, oy + RH - 3, 'S'); // Player Spawn
        put(g, ox + 4, oy + RH - 3, 't'); // Welcome wall torch
        put(g, ox + 16, oy + RH - 3, 'B'); // Starter crate
      } else if (rm.role === 'exit') {
        put(g, ox + 15, oy + RH - 3, 'E'); // Deeper Stairs on solid right flank!
        put(g, ox + 14, oy + RH - 3, 't');
        put(g, ox + 17, oy + RH - 3, 't');
        enemies.push({
          kind: depth >= 2 ? 'skeleton' : 'spider',
          tx: ox + 6,
          ty: oy + RH - 3,
          elite: pickEliteAffix(rnd),
        });
      } else if (rm.role === 'boss') {
        chests.push({ tx: ox + 16, ty: oy + RH - 3, tier: 'boss' });
        put(g, ox + 4, oy + RH - 3, 'B');
        put(g, ox + 5, oy + RH - 3, 'B');
        enemies.push({
          kind: 'golem',
          tx: ox + 6,
          ty: oy + RH - 4,
          elite: pickEliteAffix(rnd),
          isBoss: true,
        });
        enemies.push({ kind: 'necro', tx: ox + 15, ty: oy + 5 });
      } else if (rm.role === 'dungeon') {
        chests.push({ tx: ox + 15, ty: oy + RH - 3, tier: 'dungeon' });
        put(g, ox + 4, oy + RH - 3, 'B');
        put(g, ox + 17, oy + RH - 3, 'B');
        enemies.push({
          kind: 'skeleton',
          tx: ox + 6,
          ty: oy + RH - 3,
          elite: rnd() < 0.55 ? pickEliteAffix(rnd) : undefined,
        });
        enemies.push({ kind: 'necro', tx: ox + 15, ty: oy + 5 });
        if (rnd() < 0.7) enemies.push({ kind: 'skeleton', tx: ox + 14, ty: oy + RH - 3 });
      } else if (rm.role === 'mine') {
        rect(g, ox + 4, oy + 6, RW - 8, 1, '=');
        put(g, ox + 5, oy + RH - 3, 'b'); // Bounce shroom!
        put(g, ox + 5, oy + 5, 'B');
        put(g, ox + 6, oy + 5, 'B');
        if (rnd() < 0.85) chests.push({ tx: ox + 15, ty: oy + 5, tier: 'wooden' });
        enemies.push({ kind: pickCavernEnemy(depth, rnd), tx: ox + 6, ty: oy + RH - 4 });
        enemies.push({ kind: 'bat', tx: ox + 15, ty: oy + 3 });
      } else {
        if (rnd() < 0.55) {
          const mx = rnd() < 0.5 ? ox + 5 : ox + 15;
          if (get(g, mx, oy + RH - 3) === '.' && get(g, mx, oy + RH - 2) === '#') {
            put(g, mx, oy + RH - 3, 'm');
          }
        }
        if (rnd() < 0.45) {
          const bx = rnd() < 0.5 ? ox + 6 : ox + 16;
          if (get(g, bx, oy + RH - 3) === '.' && get(g, bx, oy + RH - 2) === '#') {
            put(g, bx, oy + RH - 3, 'B');
          }
        }
        if (rnd() < 0.2 && !rm.openD) {
          const sx = ox + 6;
          if (get(g, sx, oy + RH - 3) === '.' && get(g, sx, oy + RH - 2) === '#') {
            put(g, sx, oy + RH - 3, '^');
          }
        }
        if (rnd() < 0.24) {
          const cxChest = ox + 15;
          if (get(g, cxChest, oy + RH - 3) === '.' && get(g, cxChest, oy + RH - 2) === '#') {
            chests.push({ tx: cxChest, ty: oy + RH - 3, tier: 'wooden' });
          }
        }

        const count = 2 + (rnd() < 0.45 ? 1 : 0);
        for (let k = 0; k < count; k++) {
          const kind = pickCavernEnemy(depth, rnd);
          const ex = k % 2 === 0 ? ox + 5 + Math.floor(rnd() * 3) : ox + 14 + Math.floor(rnd() * 3);
          const ey = kind === 'bat' ? oy + 3 : oy + RH - 4;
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
  };
}
