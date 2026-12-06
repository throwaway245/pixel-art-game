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
export type BossKind =
  | 'granite-sentinel'
  | 'ash-wyrm'
  | 'ossuary-king'
  | 'spore-matriarch'
  | 'prism-seer'
  | 'rift-wing'
  | 'ironmaw'
  | 'thorn-hydra';

export interface BossArchetype {
  id: BossKind;
  name: string;
  kind: EnemyKind;
  width: number;
  height: number;
  baseHp: number;
  baseAtk: number;
  baseXp: number;
  accent: string;
}

export const BOSS_ARCHETYPES: BossArchetype[] = [
  { id: 'granite-sentinel', name: 'The Granite Sentinel', kind: 'golem', width: 28, height: 26, baseHp: 82, baseAtk: 22, baseXp: 96, accent: '#ffbe3d' },
  { id: 'ash-wyrm', name: 'Cindercoil, the Ash Wyrm', kind: 'slime', width: 30, height: 20, baseHp: 68, baseAtk: 20, baseXp: 92, accent: '#ff713d' },
  { id: 'ossuary-king', name: 'The Ossuary King', kind: 'skeleton', width: 22, height: 29, baseHp: 74, baseAtk: 21, baseXp: 102, accent: '#e7d5a5' },
  { id: 'spore-matriarch', name: 'The Spore Matriarch', kind: 'spider', width: 30, height: 23, baseHp: 78, baseAtk: 19, baseXp: 100, accent: '#a6f06c' },
  { id: 'prism-seer', name: 'The Prism Seer', kind: 'necro', width: 24, height: 29, baseHp: 66, baseAtk: 19, baseXp: 104, accent: '#5ceeff' },
  { id: 'rift-wing', name: 'Vesper, Rift-Wing', kind: 'bat', width: 32, height: 21, baseHp: 64, baseAtk: 21, baseXp: 98, accent: '#c975ff' },
  { id: 'ironmaw', name: 'Ironmaw the Burrower', kind: 'golem', width: 30, height: 21, baseHp: 92, baseAtk: 23, baseXp: 112, accent: '#ff9b49' },
  { id: 'thorn-hydra', name: 'The Thorn Hydra', kind: 'spider', width: 30, height: 25, baseHp: 80, baseAtk: 22, baseXp: 108, accent: '#72df88' },
];

export type SecretKind = 'smuggler' | 'geode' | 'crypt' | 'shrine' | 'miner' | 'alchemist' | 'vault';

export interface SecretRoom {
  id: number;
  name: string;
  kind: SecretKind;
  /** Solid terrain used to disguise the chamber until its entrance is found. */
  coverTile?: '#' | 'D';
  /** Interior tile rectangle (shrouded until discovered; entrance walls sit just outside). */
  tx: number;
  ty: number;
  tw: number;
  th: number;
  /** Optional subtle environmental clue position right outside the secret seam. */
  clueTx: number;
  clueTy: number;
  /** Parent procedural room id, or -1 on Depth 0. */
  roomId: number;
  discovered: boolean;
}

export type SpecialPropKind =
  | 'tent'
  | 'minecart'
  | 'arch'
  | 'well'
  | 'fence'
  | 'logs'
  | 'barrel'
  | 'rack'
  | 'trough'
  | 'bunting'
  | 'bedroll'
  | 'bookshelf'
  | 'cauldron'
  | 'statue'
  | 'skeleton'
  | 'banner'
  | 'cage'
  | 'rail'
  | 'sign'
  | 'tablet'
  | 'cairn'
  | 'pillar'
  | 'lantern'
  | 'candle'
  | 'rune'
  | 'tree';

export interface SpecialProp {
  kind: SpecialPropKind;
  /** Tile coordinate anchor (usually resting tile above floor, or ceiling tile for hanging props). */
  tx: number;
  ty: number;
  /** Optional secondary span/variant value (e.g. bunting end tx, rail width, color index). */
  span?: number;
  variant?: number;
  /** Optional secret room index if this prop lives strictly inside a hidden chamber. */
  secretId?: number;
}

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
  bossKind?: BossKind;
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
  isTablet?: boolean;
  secretId?: number;
}

export interface GeneratedFloor {
  depth: number;
  name: string;
  subtitle: string;
  theme: BiomeTheme;
  rows: string[];
  backwall: string[]; // '.' = open sky, 'r' = rough cave wall, 'd' = dungeon masonry wall, 't' = timber support wall
  enemies: EnemySpawn[];
  chests: ChestSpawn[];
  signs: SignPost[];
  secrets: SecretRoom[];
  props: SpecialProp[];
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

const SECRET_LORE: Record<SecretKind, { title: string; text: string }[]> = {
  smuggler: [
    { title: 'FADED LEDGER', text: 'Hid three sacks behind the loose mortar. Even the watch captain never taps the walls.' },
    { title: 'SCRATCHED NOTE', text: 'Keep a candle burning low; the draft through cracked limestone tells you where air still moves.' },
  ],
  geode: [
    { title: 'PROSPECTOR NOTES', text: 'The crystal veins hum when a torch is thrown near. Strange how they bloom inside sealed stone.' },
    { title: 'MINERAL SKETCH', text: 'Never strip a pocket bare — leave one shard glowing for the next lost soul.' },
  ],
  crypt: [
    { title: 'WEATHERED EPITAPH', text: 'Here rests a mason of the First Delve. May his lantern stay warm beneath the roots.' },
    { title: 'CHIPPED STONE', text: 'We bricked up the side vaults before the deep stirred. Only the rune marks still remember.' },
  ],
  shrine: [
    { title: 'CARVED PRAYER', text: 'Offer quiet flame to the ash-stone, and the dark loosens its grip on your bones.' },
    { title: 'OLD INSCRIPTION', text: 'Those who step off the beaten tunnel find gentler fires than kings ever built.' },
  ],
  miner: [
    { title: 'SHIFT TALLY', text: 'Broke through a hollow seam at midnight. Stashed the best iron behind this brace till morning.' },
    { title: 'FOREMAN CHALK', text: 'Cracked floor timbers on the flank — strike twice if you want what rolled underneath.' },
  ],
  alchemist: [
    { title: 'STAINED PAGE', text: 'Boil two phosphor caps in cavern dripwater. Bitter as rust, keeps the heart beating.' },
    { title: 'GLASS LABEL', text: 'Distilled in silence far above the bats. Handle the clay jars gently.' },
  ],
  vault: [
    { title: 'GUILD SEAL', text: 'Emergency tithe sealed behind false masonry. Look for pale seams where dust gathers.' },
  ],
};

// ---------------------------------------------------------------------------
// Depth 0: Ashenwatch Outpost + Starter Cave + 5 Handcrafted Secret Rooms
// ---------------------------------------------------------------------------
function buildOutpostFloor(): GeneratedFloor {
  const W = 118;
  const H = 34;
  const g = makeGrid(W, H, '.');
  const bw = makeGrid(W, H, '.');
  const enemies: EnemySpawn[] = [];
  const chests: ChestSpawn[] = [];
  const signs: SignPost[] = [];
  const secrets: SecretRoom[] = [];
  const props: SpecialProp[] = [];

  // Deep bedrock & surface ground (surface feet tile = y 19, grass top = y 20)
  rect(g, 0, 20, W, H - 20, '#');
  rect(bw, 0, 20, W, H - 20, 'r');

  // Rich thick left mountain cliff (x = 0..8) with organic stepped overhang
  rect(g, 0, 0, 9, H, '#');
  rect(bw, 0, 0, 9, H, 'r');
  rect(g, 7, 0, 2, 7, '.');
  rect(bw, 7, 0, 2, 7, '.');
  put(g, 7, 6, '#');
  put(bw, 7, 6, 'r');
  put(g, 8, 8, '#');
  put(g, 9, 19, '#'); // mossy boulder step at cliff base
  put(g, 9, 18, '.');

  // Twilight pine trees framing the outpost backdrop
  props.push({ kind: 'tree', tx: 10, ty: 19, variant: 0 });
  props.push({ kind: 'tree', tx: 31, ty: 19, variant: 1 });
  props.push({ kind: 'tree', tx: 45, ty: 19, variant: 2 });

  // Raised wooden watchtower (2 tiers -> effortless climb up to Secret #1!)
  rect(g, 10, 16, 8, 1, '=');
  rect(g, 9, 13, 5, 1, '='); // upper perch right beside the cliff vines!
  put(g, 11, 15, 't');
  put(g, 16, 15, 'B');
  props.push({ kind: 'barrel', tx: 15, ty: 15, variant: 0 });
  props.push({ kind: 'pillar', tx: 10, ty: 17, span: 3 });
  props.push({ kind: 'pillar', tx: 17, ty: 17, span: 3 });
  props.push({ kind: 'pillar', tx: 13, ty: 14, span: 2 });
  props.push({ kind: 'lantern', tx: 13, ty: 17, variant: 0 });

  // ----- SECRET #1: Watchman's Cliff Nook (behind illusory vine-draped wall 'h'!) -----
  const s1Id = secrets.length;
  rect(g, 2, 10, 5, 4, '.');
  rect(bw, 2, 10, 5, 4, 't');
  put(g, 7, 10, '#');
  put(g, 8, 10, '#');
  // 2-tile-thick passable illusory wall at x=7..8, y=11..13 (step straight in from upper perch!)
  rect(g, 7, 11, 2, 3, 'h');
  rect(bw, 7, 11, 2, 3, 'r');
  chests.push({ tx: 3, ty: 13, tier: 'wooden' });
  put(g, 5, 13, 'P');
  put(g, 6, 13, 'P');
  props.push({ kind: 'bedroll', tx: 2, ty: 13, secretId: s1Id });
  props.push({ kind: 'candle', tx: 4, ty: 13, secretId: s1Id, variant: 0 });
  props.push({ kind: 'bookshelf', tx: 5, ty: 12, secretId: s1Id });
  props.push({ kind: 'tablet', tx: 6, ty: 13, secretId: s1Id });
  props.push({ kind: 'rune', tx: 9, ty: 12, variant: 0 }); // subtle clue on cliff edge!
  signs.push({
    tx: 6,
    ty: 13,
    title: "WATCHMAN'S PERCH",
    text: 'Best seat in Ashenwatch to watch the moonrise. Left a spare pouch behind the moss — and check under the watchtower crates.',
    isTablet: true,
    secretId: s1Id,
  });
  secrets.push({
    id: s1Id,
    name: "WATCHMAN'S CLIFF NOOK",
    kind: 'smuggler',
    coverTile: '#',
    tx: 2,
    ty: 10,
    tw: 5,
    th: 4,
    clueTx: 8,
    clueTy: 12,
    roomId: -1,
    discovered: false,
  });

  // ----- Camp Courtyard Stations & Rich Cozy Details (x = 10..49, y = 19) -----
  put(g, 11, 19, 'B'); // crate & clay urn partially concealing the cracked cellar hatch!
  put(g, 12, 19, 'P');
  put(g, 13, 19, 'P');
  props.push({ kind: 'tent', tx: 14, ty: 19, variant: 0 });
  props.push({ kind: 'fence', tx: 18, ty: 19, span: 2 });
  props.push({ kind: 'logs', tx: 19, ty: 19, variant: 0 });

  put(g, 17, 19, 'S'); // Player Spawn (between tent & cozy campfire)
  put(g, 21, 19, 'F'); // Campfire (auto-heals & restores flasks/torches)
  props.push({ kind: 'candle', tx: 20, ty: 19, variant: 1 });
  props.push({ kind: 'barrel', tx: 23, ty: 19, variant: 1 });
  props.push({ kind: 'well', tx: 24, ty: 19, variant: 0 });

  props.push({ kind: 'trough', tx: 26, ty: 19, variant: 0 });
  put(g, 28, 19, 'A'); // Forge Anvil
  props.push({ kind: 'rack', tx: 30, ty: 19, variant: 0 });

  props.push({ kind: 'cairn', tx: 33, ty: 19, variant: 0 });
  put(g, 35, 19, 'K'); // Skill Obelisk
  props.push({ kind: 'candle', tx: 34, ty: 19, variant: 0 });
  props.push({ kind: 'candle', tx: 36, ty: 19, variant: 1 });

  put(g, 39, 19, 'C'); // Delve Contract Board
  props.push({ kind: 'fence', tx: 40, ty: 19, span: 2 });
  put(g, 43, 19, 'L'); // Mine Lift Teleporter
  put(g, 45, 19, 't');

  // Festive warm rope lanterns / camp bunting across courtyard
  props.push({ kind: 'bunting', tx: 17, ty: 16, span: 28 });
  props.push({ kind: 'bunting', tx: 28, ty: 15, span: 43 });

  // Rusty minecart & rails approaching the timber cave portal
  props.push({ kind: 'rail', tx: 46, ty: 19, span: 15 });
  props.push({ kind: 'minecart', tx: 47, ty: 19, variant: 0 });
  props.push({ kind: 'arch', tx: 50, ty: 14, span: 6 });

  // ----- SECRET #2: Smuggler's Cellar under the Outpost Courtyard -----
  const s2Id = secrets.length;
  rect(g, 9, 22, 17, 5, '.');
  rect(bw, 9, 22, 17, 5, 't');
  // Hidden floor hatch directly beneath the two watchtower crates at x=11..12!
  put(g, 11, 20, 'w');
  put(g, 12, 20, 'w');
  put(g, 11, 21, 'w');
  put(g, 12, 21, 'w');
  rect(bw, 11, 20, 2, 2, 't');
  // Wooden climb-out rungs so exiting is effortless
  put(g, 11, 22, '=');
  put(g, 12, 22, '=');
  put(g, 11, 25, '=');
  put(g, 12, 25, '=');
  // Subtle cellar interior props
  props.push({ kind: 'pillar', tx: 14, ty: 22, span: 5, secretId: s2Id });
  props.push({ kind: 'pillar', tx: 21, ty: 22, span: 5, secretId: s2Id });
  props.push({ kind: 'barrel', tx: 9, ty: 26, variant: 0, secretId: s2Id });
  props.push({ kind: 'barrel', tx: 10, ty: 26, variant: 1, secretId: s2Id });
  props.push({ kind: 'bedroll', tx: 15, ty: 26, secretId: s2Id });
  props.push({ kind: 'bookshelf', tx: 17, ty: 25, secretId: s2Id });
  props.push({ kind: 'candle', tx: 13, ty: 26, variant: 0, secretId: s2Id });
  props.push({ kind: 'candle', tx: 19, ty: 26, variant: 1, secretId: s2Id });
  props.push({ kind: 'candle', tx: 24, ty: 26, variant: 0, secretId: s2Id });
  props.push({ kind: 'lantern', tx: 18, ty: 22, secretId: s2Id });
  put(g, 16, 26, 'P');
  put(g, 23, 26, 'P');
  put(g, 24, 26, 'P');
  chests.push({ tx: 20, ty: 26, tier: 'wooden' });
  put(g, 18, 27, '1');
  put(g, 19, 27, '2');
  put(g, 22, 27, '2');
  props.push({ kind: 'tablet', tx: 18, ty: 26, secretId: s2Id });
  signs.push({
    tx: 18,
    ty: 26,
    title: "SMUGGLER'S LEDGER",
    text: 'Cracked stone gives under a blade or a sharp dash. Even deeper floors hide rooms like this behind odd seams.',
    isTablet: true,
    secretId: s2Id,
  });
  secrets.push({
    id: s2Id,
    name: "SMUGGLER'S CELLAR",
    kind: 'smuggler',
    coverTile: '#',
    tx: 9,
    ty: 22,
    tw: 17,
    th: 5,
    clueTx: 12,
    clueTy: 20,
    roomId: -1,
    discovered: false,
  });

  // Bonus tiny nested coin pocket behind illusory wall inside the cellar!
  const s2bId = secrets.length;
  put(g, 26, 24, 'h');
  put(g, 26, 25, 'h');
  put(g, 26, 26, 'h');
  rect(g, 27, 24, 5, 3, '.');
  rect(bw, 27, 24, 5, 3, 'd');
  put(g, 28, 26, 'P');
  put(g, 29, 26, 'P');
  put(g, 30, 27, '4'); // glinting sun-gold nugget!
  put(g, 31, 27, '4');
  props.push({ kind: 'skeleton', tx: 31, ty: 26, secretId: s2bId });
  props.push({ kind: 'candle', tx: 27, ty: 26, variant: 1, secretId: s2bId });
  props.push({ kind: 'rune', tx: 25, ty: 25, variant: 2, secretId: s2Id });
  secrets.push({
    id: s2bId,
    name: 'BURIED ALCOVE',
    kind: 'crypt',
    coverTile: '#',
    tx: 27,
    ty: 24,
    tw: 5,
    th: 3,
    clueTx: 26,
    clueTy: 25,
    roomId: -1,
    discovered: false,
  });

  // ----- Mountain Hillside rising over the Cave Mouth (x = 50..117) -----
  rect(g, 50, 0, W - 50, 14, '#');
  rect(bw, 50, 0, W - 50, H, 'r');
  // Organic stepped climbable cliff silhouette leading up to Secret #3!
  rect(g, 48, 10, 2, 4, '#');
  rect(bw, 48, 10, 2, 4, 'r');
  rect(g, 46, 12, 2, 2, '#');
  rect(bw, 46, 12, 2, 2, 'r');
  // Wooden mine awning + ladder ledges for easy climb above cave mouth
  rect(g, 45, 16, 4, 1, '=');
  rect(g, 42, 13, 4, 1, '=');
  rect(g, 44, 10, 4, 1, '=');
  props.push({ kind: 'cairn', tx: 49, ty: 9, variant: 1 });
  props.push({ kind: 'candle', tx: 48, ty: 9, variant: 0 });
  put(g, 49, 13, 't'); // Lantern outside cave mouth

  // ----- SECRET #3: Hermit's Ridge Hollow (above the cave mouth behind cracked rock!) -----
  const s3Id = secrets.length;
  rect(g, 52, 5, 12, 5, '.');
  rect(bw, 52, 5, 12, 5, 'r');
  put(g, 50, 7, 'w');
  put(g, 50, 8, 'w');
  put(g, 50, 9, 'w');
  put(g, 51, 7, 'w');
  put(g, 51, 8, 'w');
  put(g, 51, 9, 'w');
  put(g, 54, 9, 'm');
  put(g, 62, 9, 'm');
  put(g, 56, 4, '3');
  put(g, 57, 4, '3');
  put(g, 58, 4, '4');
  put(g, 55, 9, 'P');
  put(g, 61, 9, 'P');
  chests.push({ tx: 59, ty: 9, tier: 'wooden' });
  props.push({ kind: 'cauldron', tx: 53, ty: 9, secretId: s3Id });
  props.push({ kind: 'skeleton', tx: 57, ty: 9, secretId: s3Id });
  props.push({ kind: 'candle', tx: 58, ty: 9, variant: 0, secretId: s3Id });
  props.push({ kind: 'bookshelf', tx: 62, ty: 8, secretId: s3Id });
  props.push({ kind: 'tablet', tx: 56, ty: 9, secretId: s3Id });
  signs.push({
    tx: 56,
    ty: 9,
    title: "HERMIT'S NOTES",
    text: 'The masons sealed a brick vault behind the high chest deeper inside. Walk straight through the pale mortar.',
    isTablet: true,
    secretId: s3Id,
  });
  secrets.push({
    id: s3Id,
    name: "HERMIT'S RIDGE HOLLOW",
    kind: 'alchemist',
    coverTile: '#',
    tx: 52,
    ty: 5,
    tw: 12,
    th: 5,
    clueTx: 50,
    clueTy: 8,
    roomId: -1,
    discovered: false,
  });

  // ----- Starter Cave Entrance Tunnel (x = 50..67, y = 14..19) -----
  rect(g, 50, 14, 18, 6, '.');
  props.push({ kind: 'pillar', tx: 55, ty: 14, span: 6 });
  props.push({ kind: 'pillar', tx: 62, ty: 14, span: 6 });
  props.push({ kind: 'lantern', tx: 58, ty: 14, variant: 0 });
  put(g, 55, 13, '1');
  put(g, 56, 13, '2');
  put(g, 62, 20, '2');
  put(g, 63, 20, '1');
  put(g, 58, 19, 'm');
  put(g, 60, 19, 'P');
  props.push({ kind: 'sign', tx: 53, ty: 19 });
  signs.push({
    tx: 53,
    ty: 19,
    title: 'CAVERN THRESHOLD',
    text: 'Slash ore veins to mine, throw torches to push back the dark, and strike cracked stone for hidden rooms.',
  });

  // ----- Sunken Cavern Threshold Chamber (x = 67..102, y = 12..24) -----
  rect(g, 67, 12, 36, 13, '.');
  rect(g, 103, 0, W - 103, H, '#');
  rect(g, 67, 25, W - 67, H - 25, '#');

  // Wooden mine platforms & ledges (every vertical jump <= 3 tiles!)
  rect(g, 68, 19, 6, 1, '=');
  rect(g, 77, 16, 8, 1, '=');
  rect(g, 77, 21, 7, 4, '#');
  rect(g, 87, 18, 6, 1, '=');
  rect(g, 94, 22, 9, 3, '#');

  // Atmospheric props inside threshold cavern
  props.push({ kind: 'pillar', tx: 73, ty: 20, span: 5 });
  props.push({ kind: 'barrel', tx: 69, ty: 18, variant: 0 });
  props.push({ kind: 'lantern', tx: 80, ty: 17, variant: 1 });
  props.push({ kind: 'cairn', tx: 80, ty: 20, variant: 0 });
  props.push({ kind: 'skeleton', tx: 85, ty: 24 });
  props.push({ kind: 'candle', tx: 95, ty: 21, variant: 0 });
  put(g, 71, 24, 'm');
  put(g, 86, 24, 'm');
  put(g, 73, 24, 'B');
  put(g, 74, 24, 'B');
  put(g, 88, 24, 'P');
  put(g, 90, 24, 'P');
  put(g, 80, 11, '2');
  put(g, 81, 11, '3');
  put(g, 91, 25, '2');
  put(g, 92, 25, '3');

  enemies.push({ kind: 'slime', tx: 70, ty: 23 });
  enemies.push({ kind: 'bat', tx: 81, ty: 13 });
  enemies.push({ kind: 'slime', tx: 89, ty: 23 });

  // ----- SECRET #4: Sunken Geode Pocket (beneath cracked floor under the crates at x=73..74!) -----
  const s4Id = secrets.length;
  rect(g, 68, 26, 16, 5, '.');
  rect(bw, 68, 26, 16, 5, 'r');
  put(g, 73, 25, 'w');
  put(g, 74, 25, 'w');
  // Climb-out rungs right under the floor break
  put(g, 73, 27, '=');
  put(g, 74, 27, '=');
  put(g, 73, 29, '=');
  put(g, 74, 29, '=');
  put(g, 70, 30, 'R'); // Ancient Ember Shrine!
  put(g, 72, 30, 'm');
  put(g, 77, 30, 'm');
  put(g, 82, 30, 'm');
  put(g, 76, 30, 'P');
  put(g, 78, 30, 'P');
  put(g, 79, 31, '3');
  put(g, 80, 31, '4');
  put(g, 69, 31, '2');
  put(g, 77, 25, '3');
  put(g, 78, 25, '4');
  chests.push({ tx: 81, ty: 30, tier: 'dungeon' });
  props.push({ kind: 'statue', tx: 69, ty: 30, secretId: s4Id });
  props.push({ kind: 'candle', tx: 71, ty: 30, variant: 1, secretId: s4Id });
  props.push({ kind: 'rune', tx: 74, ty: 24, variant: 1 });
  secrets.push({
    id: s4Id,
    name: 'SUNKEN GEODE SHRINE',
    kind: 'geode',
    coverTile: '#',
    tx: 68,
    ty: 26,
    tw: 16,
    th: 5,
    clueTx: 73,
    clueTy: 25,
    roomId: -1,
    discovered: false,
  });

  // Upper dungeon brick ledge inside threshold cave + chest
  rect(g, 86, 15, 5, 1, '=');
  rect(g, 92, 13, 11, 1, 'D');
  rect(bw, 91, 9, 12, 4, 'd');
  put(g, 99, 12, 't');
  chests.push({ tx: 96, ty: 12, tier: 'wooden' });
  props.push({ kind: 'banner', tx: 93, ty: 10, variant: 0 });
  props.push({ kind: 'rune', tx: 102, ty: 11, variant: 2 }); // subtle glow pointing right into Secret #5!

  // ----- SECRET #5: Mason's Hidden Vault (behind illusory brick wall 'H' on far right!) -----
  const s5Id = secrets.length;
  rect(g, 103, 9, 13, 5, 'D');
  rect(g, 105, 9, 10, 4, '.');
  rect(bw, 103, 8, 13, 6, 'd');
  put(g, 103, 10, 'H');
  put(g, 103, 11, 'H');
  put(g, 103, 12, 'H');
  put(g, 104, 10, 'H');
  put(g, 104, 11, 'H');
  put(g, 104, 12, 'H');
  rect(g, 103, 13, 13, 1, 'D');
  put(g, 106, 12, 'P');
  put(g, 107, 12, 'P');
  put(g, 113, 12, 'P');
  chests.push({ tx: 111, ty: 12, tier: 'dungeon' });
  props.push({ kind: 'banner', tx: 106, ty: 9, variant: 1, secretId: s5Id });
  props.push({ kind: 'banner', tx: 113, ty: 9, variant: 1, secretId: s5Id });
  props.push({ kind: 'skeleton', tx: 109, ty: 12, secretId: s5Id });
  props.push({ kind: 'candle', tx: 108, ty: 12, variant: 0, secretId: s5Id });
  props.push({ kind: 'candle', tx: 110, ty: 12, variant: 1, secretId: s5Id });
  props.push({ kind: 'candle', tx: 112, ty: 12, variant: 0, secretId: s5Id });
  props.push({ kind: 'tablet', tx: 108, ty: 12, secretId: s5Id });
  signs.push({
    tx: 108,
    ty: 12,
    title: "MASON'S SEAL",
    text: 'Built in the quiet years before the lift failed. Take what glitters; leave the dark behind.',
    isTablet: true,
    secretId: s5Id,
  });
  secrets.push({
    id: s5Id,
    name: "MASON'S HIDDEN VAULT",
    kind: 'vault',
    coverTile: 'D',
    tx: 105,
    ty: 9,
    tw: 10,
    th: 4,
    clueTx: 103,
    clueTy: 11,
    roomId: -1,
    discovered: false,
  });

  // Main Abyssal Descent Stairs at x = 99, y = 21 -> Delve to Depth 1!
  put(g, 96, 21, 't');
  put(g, 99, 21, 'E');
  props.push({ kind: 'banner', tx: 97, ty: 18, variant: 2 });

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
    secrets,
    props,
    surfaceLightCutoffX: 51 * 8,
    rooms: [],
    roomCols: 0,
    roomRows: 0,
    roomW: 0,
    roomH: 0,
    roomPad: 0,
  };
}

// ---------------------------------------------------------------------------
// Depths 1..Infinity: Procedural Caves, Ancient Vaults & Hidden Secret Rooms
// Each room is 48x28 tiles (384x224 px), giving cozy camera framing AND thick
// surrounding rock strata to carve genuine small secret chambers inside floors,
// walls, and upper corners without spoiling neighboring rooms or bosses.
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

function pickOreChar(depth: number, rnd: () => number, bonusTier = 0): string {
  const eff = depth + bonusTier;
  const r = rnd();
  if (bonusTier === 0 && r < 0.24) return '1'; // Coal (crafts torches + gold)
  if (eff <= 1) return r < 0.68 ? '2' : '3';
  if (eff === 2) return r < 0.42 ? '2' : r < 0.8 ? '3' : '4';
  if (eff === 3) return r < 0.34 ? '3' : r < 0.72 ? '4' : '5';
  return r < 0.24 ? '3' : r < 0.54 ? '4' : r < 0.82 ? '5' : '6';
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
  const RW = 48; // 384 px (> 320 VIEW_W, room to breathe + carve hidden flank pockets!)
  const RH = 28; // 224 px (> 180 VIEW_H, room for sub-floor secret cellars & high lofts!)
  const PAD = 2;
  const W = COLS * RW + PAD * 2;
  const H = ROWS * RH + PAD * 2;

  const SHAFT_X = 21; // centered 6-tile shaft: ox+21 .. ox+26
  const SHAFT_W = 6;
  const FLOOR_Y = 22; // leaves rows 23..26 (4 tiles!) of solid earth for hidden sub-floor rooms + row 27 bedrock!
  const STAND_Y = FLOOR_Y - 1; // 21 — feet tile resting on main floor

  const g = makeGrid(W, H, '#');
  const bw = makeGrid(W, H, 'r');
  const enemies: EnemySpawn[] = [];
  const chests: ChestSpawn[] = [];
  const signs: SignPost[] = [];
  const secrets: SecretRoom[] = [];
  const props: SpecialProp[] = [];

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

  // 1. Build guaranteed winding main path from Row 0 down to Row 3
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

  // 2. Connect all unvisited rooms (spanning tree)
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

  // 3. Assign Boss Vault far from start
  computeDistances(rooms, startRx, 0);
  const sideRooms: RoomMeta[] = [];
  for (let ry = 0; ry < ROWS; ry++) {
    for (let rx = 0; rx < COLS; rx++) {
      const rm = rooms[ry][rx];
      if (rm.role === 'cavern') sideRooms.push(rm);
    }
  }
  const bossCandidates = [...sideRooms].sort((a, b) => {
    const scoreA = a.dist * 2.2 + a.ry * 1.4 - degreeOf(a) * 2.6 + (rnd() - 0.5) * 0.8;
    const scoreB = b.dist * 2.2 + b.ry * 1.4 - degreeOf(b) * 2.6 + (rnd() - 0.5) * 0.8;
    return scoreB - scoreA;
  });
  const bossRoom = bossCandidates.find((r) => r.dist >= 2) ?? bossCandidates[0];
  if (bossRoom) bossRoom.role = 'boss';
  const bossArchetype = BOSS_ARCHETYPES[Math.floor(rnd() * BOSS_ARCHETYPES.length)];

  // Extra horizontal loops (never punching into Boss Vault)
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

  // Assign Dungeon vaults & Motherlode mines
  const rest = sideRooms.filter((r) => r.role === 'cavern');
  for (let i = rest.length - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1));
    [rest[i], rest[j]] = [rest[j], rest[i]];
  }
  rest.sort((a, b) => (b.dist >= 2 ? 1 : 0) - (a.dist >= 2 ? 1 : 0));
  if (rest[0]) rest[0].role = 'dungeon';
  if (rest[1]) rest[1].role = 'dungeon';
  if (rest[2]) rest[2].role = 'mine';
  if (rest[3]) rest[3].role = 'mine';

  const inShaft = (lx: number) => lx >= SHAFT_X - 1 && lx <= SHAFT_X + SHAFT_W;

  const pickSafeFloorX = (
    rm: RoomMeta,
    ox: number,
    oy: number,
    prefer: 'left' | 'right' | 'center' | 'any',
    minOverride?: number,
    maxOverride?: number
  ): number => {
    const minL = minOverride ?? (rm.openL ? 9 : 5);
    const maxR = maxOverride ?? (rm.openR ? RW - 10 : RW - 6);
    const pool: number[] = [];
    for (let lx = minL; lx <= maxR; lx++) {
      if ((rm.openU || rm.openD) && lx >= SHAFT_X - 2 && lx <= SHAFT_X + SHAFT_W + 1) continue;
      if (prefer === 'left' && lx > 19) continue;
      if (prefer === 'right' && lx < RW - 20) continue;
      if (prefer === 'center' && (lx < 14 || lx > RW - 15)) continue;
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

  const embedOre = (ox: number, oy: number, vx: number, vy: number, oreCh: string, len = 3) => {
    const half = Math.floor(len / 2);
    for (let dx = -half; dx <= half; dx++) {
      const lx = vx + dx;
      if (lx < 3 || lx >= RW - 3) continue;
      if (inShaft(lx)) continue;
      const tx = ox + lx;
      const ty = oy + vy;
      if (get(g, tx, ty) === '#' && rnd() < 0.85) {
        put(g, tx, ty, oreCh);
      }
    }
  };

  // Helper: decorate the interior of a freshly carved small secret room
  const furnishSecretRoom = (
    sr: SecretRoom,
    isBrick: boolean,
    skipXMin?: number,
    skipXMax?: number
  ) => {
    const { tx, ty, tw, th, kind, id } = sr;
    const floorY = ty + th - 1;
    const freeX = (x: number) =>
      x >= tx &&
      x < tx + tw &&
      (skipXMin === undefined || skipXMax === undefined || x < skipXMin || x > skipXMax) &&
      get(g, x, floorY) === '.';

    const usable: number[] = [];
    for (let x = tx; x < tx + tw; x++) if (freeX(x)) usable.push(x);
    if (usable.length === 0) return;

    const mid = usable[Math.floor(usable.length / 2)];
    const leftX = usable[0];
    const rightX = usable[usable.length - 1];

    // Pick atmospheric backwall for the secret interior
    const wallCh =
      kind === 'crypt' || kind === 'vault' || kind === 'shrine' || isBrick
        ? 'd'
        : kind === 'smuggler' || kind === 'miner'
          ? 't'
          : 'r';
    rect(bw, tx, ty, tw, th, wallCh);

    // Optional lore tablet (42% chance)
    const addLore = (lx: number) => {
      const pool = SECRET_LORE[kind];
      if (!pool?.length || rnd() > 0.45) return;
      const pick = pool[Math.floor(rnd() * pool.length)];
      props.push({ kind: 'tablet', tx: lx, ty: floorY, secretId: id });
      signs.push({ tx: lx, ty: floorY, title: pick.title, text: pick.text, isTablet: true, secretId: id });
    };

    if (kind === 'shrine') {
      put(g, mid, floorY, 'R');
      props.push({ kind: 'statue', tx: Math.max(tx, mid - 1), ty: floorY, secretId: id });
      props.push({ kind: 'candle', tx: leftX, ty: floorY, variant: 0, secretId: id });
      props.push({ kind: 'candle', tx: rightX, ty: floorY, variant: 1, secretId: id });
      if (tw >= 8) {
        props.push({ kind: 'banner', tx: tx + 1, ty, variant: 1, secretId: id });
        props.push({ kind: 'banner', tx: tx + tw - 2, ty, variant: 1, secretId: id });
      }
      if (freeX(leftX + 1)) put(g, leftX + 1, floorY, 'P');
      if (freeX(rightX - 1)) put(g, rightX - 1, floorY, 'P');
      addLore(leftX);
    } else if (kind === 'geode') {
      // Rich bonus-tier ore seams embedded right into ceiling & floor of the geode!
      for (let x = tx + 1; x < tx + tw - 1; x++) {
        if (rnd() < 0.55 && get(g, x, ty + th) === '#') put(g, x, ty + th, pickOreChar(depth, rnd, 1));
        if (rnd() < 0.4 && get(g, x, ty - 1) === '#') put(g, x, ty - 1, pickOreChar(depth, rnd, 1));
      }
      if (freeX(leftX)) put(g, leftX, floorY, 'm');
      if (freeX(rightX)) put(g, rightX, floorY, 'm');
      if (freeX(mid)) {
        if (rnd() < 0.65) chests.push({ tx: mid, ty: floorY, tier: rnd() < 0.45 ? 'dungeon' : 'wooden' });
        else put(g, mid, floorY, 'P');
      }
      if (freeX(leftX + 1)) put(g, leftX + 1, floorY, 'P');
      if (freeX(rightX - 1)) put(g, rightX - 1, floorY, 'P');
      addLore(leftX + 1 < mid ? leftX + 2 : leftX);
    } else if (kind === 'crypt' || kind === 'vault') {
      const chestX = mid;
      chests.push({ tx: chestX, ty: floorY, tier: 'dungeon' });
      props.push({ kind: 'skeleton', tx: leftX, ty: floorY, secretId: id });
      props.push({ kind: 'candle', tx: Math.max(tx, chestX - 1), ty: floorY, variant: 0, secretId: id });
      props.push({ kind: 'candle', tx: Math.min(tx + tw - 1, chestX + 1), ty: floorY, variant: 1, secretId: id });
      props.push({ kind: 'banner', tx: tx + 1, ty, variant: 0, secretId: id });
      props.push({ kind: 'banner', tx: tx + tw - 2, ty, variant: 0, secretId: id });
      if (freeX(rightX)) put(g, rightX, floorY, 'P');
      if (freeX(rightX - 1)) put(g, rightX - 1, floorY, 'P');
      if (freeX(leftX + 1)) put(g, leftX + 1, floorY, 'P');
      if (th >= 4) props.push({ kind: 'cage', tx: tx + Math.floor(tw / 2), ty, secretId: id });
      addLore(leftX);
    } else if (kind === 'miner') {
      props.push({ kind: 'pillar', tx: tx + 1, ty, span: th, secretId: id });
      props.push({ kind: 'pillar', tx: tx + tw - 2, ty, span: th, secretId: id });
      props.push({ kind: 'lantern', tx: mid, ty, secretId: id });
      props.push({ kind: 'rail', tx: tx, ty: floorY, span: tw, secretId: id });
      props.push({ kind: 'barrel', tx: leftX, ty: floorY, variant: 0, secretId: id });
      if (freeX(rightX)) put(g, rightX, floorY, 'B');
      if (freeX(rightX - 1)) put(g, rightX - 1, floorY, 'P');
      if (freeX(mid)) chests.push({ tx: mid, ty: floorY, tier: 'wooden' });
      for (let x = tx; x < tx + tw; x++) {
        if (rnd() < 0.5 && get(g, x, ty + th) === '#') put(g, x, ty + th, pickOreChar(depth, rnd, 1));
      }
      addLore(leftX + 1);
    } else if (kind === 'alchemist') {
      props.push({ kind: 'cauldron', tx: leftX, ty: floorY, secretId: id });
      props.push({ kind: 'bookshelf', tx: Math.max(tx, rightX - 1), ty: Math.max(ty, floorY - 1), secretId: id });
      props.push({ kind: 'candle', tx: mid, ty: floorY, variant: 1, secretId: id });
      if (freeX(mid - 1)) put(g, mid - 1, floorY, 'm');
      if (freeX(rightX)) put(g, rightX, floorY, 'P');
      if (freeX(leftX + 1)) put(g, leftX + 1, floorY, 'P');
      if (freeX(mid + 1)) {
        if (rnd() < 0.7) chests.push({ tx: mid + 1, ty: floorY, tier: rnd() < 0.35 ? 'dungeon' : 'wooden' });
        else put(g, mid + 1, floorY, 'R');
      }
      addLore(mid);
    } else {
      // Smuggler's cozy nook
      props.push({ kind: 'bedroll', tx: leftX, ty: floorY, secretId: id });
      props.push({ kind: 'barrel', tx: rightX, ty: floorY, variant: 1, secretId: id });
      props.push({ kind: 'candle', tx: leftX + 1, ty: floorY, variant: 0, secretId: id });
      props.push({ kind: 'lantern', tx: mid, ty, secretId: id });
      if (freeX(mid)) chests.push({ tx: mid, ty: floorY, tier: rnd() < 0.25 ? 'dungeon' : 'wooden' });
      if (freeX(mid + 1)) put(g, mid + 1, floorY, 'P');
      if (freeX(rightX - 1)) put(g, rightX - 1, floorY, 'P');
      if (freeX(leftX + 2) && leftX + 2 !== mid) put(g, leftX + 2, floorY, 'B');
      addLore(leftX + 1);
    }
  };

  // Pick which rooms receive small secret rooms (~7-10 secrets per floor!)
  const secretRoomSlots = new Set<string>();
  secretRoomSlots.add(`${startRx},0`); // Always hide 1 tiny welcome secret in the start room!
  for (let ry = 0; ry < ROWS; ry++) {
    for (let rx = 0; rx < COLS; rx++) {
      const rm = rooms[ry][rx];
      if (rm.role === 'start') continue;
      if (rm.role === 'dungeon' || rm.role === 'mine') {
        if (rnd() < 0.75) secretRoomSlots.add(`${rx},${ry}`);
      } else if (rm.role === 'boss') {
        if (rnd() < 0.5) secretRoomSlots.add(`${rx},${ry}`);
      } else if (rm.role === 'exit') {
        if (rnd() < 0.55) secretRoomSlots.add(`${rx},${ry}`);
      } else if (rnd() < 0.52) {
        secretRoomSlots.add(`${rx},${ry}`);
      }
    }
  }

  // 4. Carve each 48x28 chamber
  const flatRooms: FloorRoom[] = [];
  for (let ry = 0; ry < ROWS; ry++) {
    for (let rx = 0; rx < COLS; rx++) {
      const rm = rooms[ry][rx];
      const roomId = ry * COLS + rx;
      const ox = PAD + rx * RW;
      const oy = PAD + ry * RH;
      const isDungeon = rm.role === 'dungeon' || rm.role === 'boss';

      flatRooms.push({
        id: roomId,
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
        rect(bw, ox, oy, RW, RH, 'd');
        rect(g, ox, oy, RW, RH, 'D');
        rect(g, ox + 2, oy + 2, RW - 4, FLOOR_Y - 2, '.');

        // Sculpted vaulted upper corners
        rect(g, ox + 2, oy + 2, 3, 2, 'D');
        rect(g, ox + 2, oy + 4, 1, 2, 'D');
        rect(g, ox + RW - 5, oy + 2, 3, 2, 'D');
        rect(g, ox + RW - 3, oy + 4, 1, 2, 'D');

        // Multi-level arena catwalks (every 3 tiles vertically)
        rect(g, ox + 6, oy + FLOOR_Y - 3, 9, 1, '=');
        rect(g, ox + RW - 15, oy + FLOOR_Y - 3, 9, 1, '=');
        rect(g, ox + 11, oy + FLOOR_Y - 6, 8, 1, '=');
        rect(g, ox + RW - 19, oy + FLOOR_Y - 6, 8, 1, '=');
        if (!rm.openU && !rm.openD) {
          rect(g, ox + 18, oy + FLOOR_Y - 9, 12, 1, '=');
        }

        // High arches, sconces, banners & hanging cages
        rect(g, ox + 12, oy + 2, 2, 3, 'D');
        rect(g, ox + RW - 14, oy + 2, 2, 3, 'D');
        put(g, ox + 8, oy + FLOOR_Y - 8, 't');
        put(g, ox + RW - 9, oy + FLOOR_Y - 8, 't');
        props.push({ kind: 'banner', tx: ox + 10, ty: oy + 3, variant: rm.role === 'boss' ? 1 : 0 });
        props.push({ kind: 'banner', tx: ox + RW - 11, ty: oy + 3, variant: rm.role === 'boss' ? 1 : 0 });
        if (!rm.openU) {
          props.push({ kind: 'cage', tx: ox + 23, ty: oy + 2 });
        }
        if (rm.role === 'boss') {
          put(g, ox + 16, oy + 7, 't');
          put(g, ox + RW - 17, oy + 7, 't');
          put(g, ox + 12, oy + STAND_Y, 't');
          put(g, ox + RW - 13, oy + STAND_Y, 't');
          props.push({ kind: 'statue', tx: ox + 10, ty: oy + STAND_Y });
          props.push({ kind: 'statue', tx: ox + RW - 11, ty: oy + STAND_Y });
          props.push({ kind: 'banner', tx: ox + 18, ty: oy + 3, variant: 1 });
          props.push({ kind: 'banner', tx: ox + RW - 19, ty: oy + 3, variant: 1 });
        }
      } else {
        // Organic cavern room
        rect(g, ox + 2, oy + 2, RW - 4, FLOOR_Y - 2, '.');

        // Uneven rock ceiling ribs
        for (let lx = 2; lx < RW - 2; lx++) {
          if (rm.openU && inShaft(lx)) continue;
          const edge = lx < 7 || lx >= RW - 7;
          if (rnd() < (edge ? 0.68 : 0.44)) put(g, ox + lx, oy + 2, '#');
          if (rnd() < (edge ? 0.48 : 0.22)) put(g, ox + lx, oy + 3, '#');
          if (edge && rnd() < 0.36) put(g, ox + lx, oy + 4, '#');
        }

        if (rm.role === 'cavern') {
          const variant = Math.floor(rnd() * 4);
          const hasShaft = rm.openU || rm.openD;

          if (variant === 0) {
            rect(g, ox + 7, oy + FLOOR_Y - 3, 9, 1, '=');
            rect(g, ox + RW - 16, oy + FLOOR_Y - 3, 9, 1, '=');
            rect(g, ox + 4, oy + FLOOR_Y - 6, 8, 1, '#');
            rect(g, ox + RW - 12, oy + FLOOR_Y - 6, 8, 1, '#');
            if (!hasShaft) {
              rect(g, ox + 18, oy + FLOOR_Y - 5, 12, 1, '=');
              rect(g, ox + 20, oy + FLOOR_Y - 8, 8, 1, '=');
            } else {
              rect(g, ox + 9, oy + FLOOR_Y - 9, 8, 1, '=');
              rect(g, ox + RW - 17, oy + FLOOR_Y - 9, 8, 1, '=');
            }
          } else if (variant === 1) {
            rect(g, ox + 9, oy + FLOOR_Y - 2, 5, 2, '#');
            rect(g, ox + RW - 14, oy + FLOOR_Y - 2, 5, 2, '#');
            rect(g, ox + 12, oy + FLOOR_Y - 5, 7, 1, '=');
            rect(g, ox + RW - 19, oy + FLOOR_Y - 5, 7, 1, '=');
            rect(g, ox + 6, oy + FLOOR_Y - 8, 8, 1, '=');
            rect(g, ox + RW - 14, oy + FLOOR_Y - 8, 8, 1, '=');
            if (!hasShaft) {
              rect(g, ox + 19, oy + FLOOR_Y - 8, 10, 1, '#');
              rect(g, ox + 20, oy + FLOOR_Y - 11, 8, 1, '=');
            }
          } else if (variant === 2) {
            rect(g, ox + 14, oy + 5, 2, 7, '#');
            rect(g, ox + RW - 16, oy + 5, 2, 7, '#');
            rect(g, ox + 6, oy + FLOOR_Y - 3, 9, 1, '=');
            rect(g, ox + RW - 15, oy + FLOOR_Y - 3, 9, 1, '=');
            rect(g, ox + 10, oy + FLOOR_Y - 6, 8, 1, '=');
            rect(g, ox + RW - 18, oy + FLOOR_Y - 6, 8, 1, '=');
            rect(g, ox + 5, oy + 11, 8, 1, '=');
            rect(g, ox + RW - 13, oy + 11, 8, 1, '=');
            if (!hasShaft) {
              rect(g, ox + 19, oy + FLOOR_Y - 4, 10, 1, '=');
              if (rnd() < 0.55) rect(g, ox + 22, oy + FLOOR_Y - 10, 4, 1, 'c');
            }
          } else {
            rect(g, ox + 3, oy + 11, 10, 2, '#');
            rect(g, ox + RW - 13, oy + 11, 10, 2, '#');
            rect(g, ox + 7, oy + FLOOR_Y - 3, 6, 1, '=');
            rect(g, ox + 11, oy + FLOOR_Y - 6, 6, 1, '=');
            rect(g, ox + RW - 13, oy + FLOOR_Y - 3, 6, 1, '=');
            rect(g, ox + RW - 17, oy + FLOOR_Y - 6, 6, 1, '=');
            put(g, ox + 15, oy + STAND_Y, 'b');
          }
        }
      }

      // Solid role-specific floor bases (5-tile thick rock base rows 22..27)
      if (rm.role === 'start') {
        rect(g, ox + 2, oy + FLOOR_Y - 4, RW - 4, 4, '.');
        rect(g, ox + 2, oy + FLOOR_Y, RW - 4, RH - FLOOR_Y, '#');
        rect(g, ox + 7, oy + FLOOR_Y - 3, 8, 1, '=');
        rect(g, ox + RW - 16, oy + FLOOR_Y - 3, 9, 1, '=');
        rect(g, ox + RW - 13, oy + FLOOR_Y - 6, 8, 1, '=');
        props.push({ kind: 'cairn', tx: ox + 14, ty: oy + STAND_Y, variant: 0 });
      } else if (rm.role === 'exit') {
        rect(bw, ox + 13, oy + 10, RW - 26, FLOOR_Y - 10, 'd');
        rect(g, ox + 2, oy + FLOOR_Y - 4, RW - 4, 4, '.');
        rect(g, ox + 2, oy + FLOOR_Y, RW - 4, RH - FLOOR_Y, 'D');
        rect(g, ox + 7, oy + FLOOR_Y - 3, 8, 1, '=');
        rect(g, ox + RW - 15, oy + FLOOR_Y - 3, 8, 1, '=');
        rect(g, ox + 11, oy + FLOOR_Y - 6, 7, 1, '=');
        rect(g, ox + RW - 18, oy + FLOOR_Y - 6, 7, 1, '=');
      } else if (rm.role === 'boss' || rm.role === 'dungeon') {
        rect(g, ox + 2, oy + FLOOR_Y - 2, RW - 4, 2, '.');
        rect(g, ox + 2, oy + FLOOR_Y, RW - 4, RH - FLOOR_Y, 'D');
      } else if (rm.role === 'mine') {
        rect(g, ox + 2, oy + FLOOR_Y, RW - 4, RH - FLOOR_Y, '#');
        rect(bw, ox + 5, oy + FLOOR_Y - 12, RW - 10, 12, 't');
        rect(g, ox + 4, oy + FLOOR_Y - 3, 14, 1, '=');
        rect(g, ox + RW - 18, oy + FLOOR_Y - 3, 14, 1, '=');
        rect(g, ox + 7, oy + FLOOR_Y - 6, RW - 14, 1, '=');
        rect(g, ox + 5, oy + FLOOR_Y - 9, 14, 1, '=');
        rect(g, ox + RW - 19, oy + FLOOR_Y - 9, 14, 1, '=');
        rect(g, ox + 10, oy + FLOOR_Y - 12, RW - 20, 1, '=');
        rect(g, ox + 3, oy + 5, 3, 4, '#');
        rect(g, ox + RW - 6, oy + 5, 3, 4, '#');
        // Mine carpentry details: rails, parked minecart, vertical timber posts, hanging lanterns
        props.push({ kind: 'rail', tx: ox + 7, ty: oy + FLOOR_Y - 7, span: RW - 14 });
        props.push({ kind: 'minecart', tx: ox + 15, ty: oy + FLOOR_Y - 7, variant: 1 });
        props.push({ kind: 'pillar', tx: ox + 8, ty: oy + FLOOR_Y - 6, span: 6 });
        props.push({ kind: 'pillar', tx: ox + RW - 9, ty: oy + FLOOR_Y - 6, span: 6 });
        props.push({ kind: 'lantern', tx: ox + 14, ty: oy + FLOOR_Y - 5, variant: 0 });
        props.push({ kind: 'lantern', tx: ox + RW - 15, ty: oy + FLOOR_Y - 5, variant: 1 });
        props.push({ kind: 'barrel', tx: ox + 9, ty: oy + STAND_Y, variant: 0 });
      }

      // Embed ore veins
      const oreClusters = rm.role === 'mine' ? 10 : isDungeon ? 1 : 4 + Math.floor(rnd() * 3);
      for (let oc = 0; oc < oreClusters; oc++) {
        const oreCh = pickOreChar(depth, rnd);
        const vx = 5 + Math.floor(rnd() * (RW - 10));
        const vy = rnd() < 0.55 ? 1 : FLOOR_Y;
        embedOre(ox, oy, vx, vy, oreCh, rm.role === 'mine' ? 4 : 3);
      }
      if (rm.role === 'mine') {
        for (let py = 5; py <= 8; py++) {
          put(g, ox + 5, oy + py, pickOreChar(depth, rnd));
          put(g, ox + RW - 6, oy + py, pickOreChar(depth, rnd));
        }
        embedOre(ox, oy, 8, 2, pickOreChar(depth, rnd), 3);
        embedOre(ox, oy, RW - 9, 2, pickOreChar(depth, rnd), 3);
      }

      // Carve flush horizontal doorways
      if (rm.openL) {
        rect(g, ox, oy + FLOOR_Y - 6, 5, 6, '.');
        if (rm.role === 'mine' || (rm.role === 'cavern' && rnd() < 0.45)) {
          props.push({ kind: 'arch', tx: ox + 2, ty: oy + FLOOR_Y - 6, span: 6 });
        }
      }
      if (rm.openR) {
        rect(g, ox + RW - 5, oy + FLOOR_Y - 6, 5, 6, '.');
        if (rm.role === 'mine' || (rm.role === 'cavern' && rnd() < 0.45)) {
          props.push({ kind: 'arch', tx: ox + RW - 3, ty: oy + FLOOR_Y - 6, span: 6 });
        }
      }

      // Carve vertical shafts (extending full 6 tiles down through our thicker bottom floor!)
      if (rm.openU) rect(g, ox + SHAFT_X, oy, SHAFT_W, 5, '.');
      if (rm.openD) rect(g, ox + SHAFT_X, oy + FLOOR_Y, SHAFT_W, RH - FLOOR_Y, '.');

      // Shaft scaffolding (<= 3-tile vertical spacing everywhere, including across thicker bottom floor!)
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
          rect(g, ox + SHAFT_X, oy + FLOOR_Y + 3, SHAFT_W, 1, '=');
        }
      }

      // 4b. Carve a cozy handcrafted SMALL SECRET ROOM inside selected chambers!
      let minSafeX: number | undefined;
      let maxSafeX: number | undefined;
      if (secretRoomSlots.has(`${rx},${ry}`)) {
        const modes: ('cellarL' | 'cellarR' | 'sideL' | 'sideR' | 'loftL' | 'loftR')[] = [];
        if (rm.role !== 'start' && !(rm.role === 'exit' && rm.openR)) modes.push('cellarL');
        if (!(rm.role === 'exit' && !rm.openR)) modes.push('cellarR');
        if (!rm.openL && rm.role !== 'boss' && rm.role !== 'start') modes.push('sideL');
        if (!rm.openR && rm.role !== 'boss' && rm.role !== 'exit') modes.push('sideR');
        if (rm.role === 'cavern' || rm.role === 'mine') {
          modes.push('loftL', 'loftR');
        }
        if (modes.length === 0) modes.push('cellarR');
        const mode = modes[Math.floor(rnd() * modes.length)];
        const wallSolid = isDungeon ? 'D' : '#';
        const crackWall = isDungeon ? 'W' : 'w';
        const fakeWall = isDungeon ? 'H' : 'h';

        const pickKind = (): { kind: SecretKind; name: string } => {
          if (isDungeon) {
            const p: [SecretKind, string][] = [
              ['vault', 'SEALED MASON VAULT'],
              ['crypt', 'SUNKEN BONE CRYPT'],
              ['shrine', 'WHISPERING SHRINE'],
            ];
            const [kind, name] = p[Math.floor(rnd() * p.length)];
            return { kind, name };
          }
          if (rm.role === 'mine') {
            const p: [SecretKind, string][] = [
              ['miner', "FORGOTTEN MINER'S CACHE"],
              ['geode', 'HIDDEN ORE GEODE'],
              ['smuggler', "SMUGGLER'S STASH"],
            ];
            const [kind, name] = p[Math.floor(rnd() * p.length)];
            return { kind, name };
          }
          const p: [SecretKind, string][] = [
            ['smuggler', "SMUGGLER'S NOOK"],
            ['geode', 'PHOSPHOR GEODE'],
            ['shrine', 'EMBER SHRINE ALCOVE'],
            ['alchemist', "HERMIT'S DEN"],
            ['crypt', 'ANCIENT HOLLOW'],
            ['miner', 'ABANDONED SEAM'],
          ];
          const [kind, name] = p[Math.floor(rnd() * p.length)];
          return { kind, name };
        };

        const { kind, name } = pickKind();
        const sid = secrets.length;

        if (mode === 'cellarL' || mode === 'cellarR') {
          // Sub-floor secret cellar tucked neatly inside rows oy+23 .. oy+26 (solid row 27 bedrock below!)
          const sx = mode === 'cellarL' ? ox + 5 : ox + RW - 18;
          const sw = 13;
          const sy = oy + FLOOR_Y + 1; // 23
          const sh = 4; // 23..26 (floor resting tile = 26, bedrock = 27)
          rect(g, sx, sy, sw, sh, '.');
          const holeX = mode === 'cellarL' ? sx + 4 : sx + sw - 6;
          // Cracked floor entrance slab right on main floor row FLOOR_Y
          put(g, holeX, oy + FLOOR_Y, crackWall);
          put(g, holeX + 1, oy + FLOOR_Y, crackWall);
          // Clear 2 tiles above the crack so player can hit it cleanly
          put(g, holeX, oy + STAND_Y, '.');
          put(g, holeX + 1, oy + STAND_Y, '.');
          // Optional smashable crate or urn sitting right over half the hatch as a playful classic clue!
          if (rnd() < 0.55) put(g, holeX, oy + STAND_Y, 'P');
          props.push({ kind: rnd() < 0.5 ? 'candle' : 'rune', tx: holeX - 1, ty: oy + STAND_Y, variant: 0 });
          // Easy climb-out wooden steps straight below the hole
          put(g, holeX, sy + 1, '=');
          put(g, holeX + 1, sy + 1, '=');
          put(g, holeX, sy + 3, '=');
          put(g, holeX + 1, sy + 3, '=');

          const sr: SecretRoom = {
            id: sid,
            name,
            kind,
            coverTile: isDungeon ? 'D' : '#',
            tx: sx,
            ty: sy,
            tw: sw,
            th: sh,
            clueTx: holeX,
            clueTy: oy + FLOOR_Y,
            roomId,
            discovered: false,
          };
          secrets.push(sr);
          furnishSecretRoom(sr, isDungeon, holeX, holeX + 1);
        } else if (mode === 'sideL' || mode === 'sideR') {
          // Ground-level secret pocket carved into a closed left/right flank behind fake or cracked wall!
          const useFake = rnd() < 0.52;
          const doorCh = useFake ? fakeWall : crackWall;
          const sw = 8;
          const sh = 4;
          const sy = oy + FLOOR_Y - sh; // 18..21
          const sx = mode === 'sideL' ? ox + 2 : ox + RW - 2 - sw;
          const wallX = mode === 'sideL' ? sx + sw : sx - 1;
          // Frame top & front of pocket in solid stone/brick so it looks like a natural buttress/shelf!
          rect(g, sx, sy - 2, sw + 1, 2, wallSolid);
          if (mode === 'sideR') rect(g, wallX, sy - 2, sw + 1, 2, wallSolid);
          rect(g, sx, sy, sw, sh, '.');
          put(g, wallX, sy, wallSolid);
          put(g, wallX, sy + 1, doorCh);
          put(g, wallX, sy + 2, doorCh);
          put(g, wallX, sy + 3, doorCh);
          // Clear any solid stone just outside the secret seam (preserving pass-through '=' catwalks!)
          const outX = mode === 'sideL' ? wallX + 1 : wallX - 1;
          for (let cy0 = sy + 1; cy0 <= sy + 3; cy0++) {
            const cur = get(g, outX, cy0);
            if (cur === '#' || cur === 'D') put(g, outX, cy0, '.');
          }
          props.push({ kind: useFake ? 'rune' : 'cairn', tx: outX, ty: oy + STAND_Y, variant: 1 });
          if (mode === 'sideL') minSafeX = wallX - ox + 3;
          else maxSafeX = wallX - ox - 3;

          const sr: SecretRoom = {
            id: sid,
            name,
            kind,
            coverTile: isDungeon ? 'D' : '#',
            tx: sx,
            ty: sy,
            tw: sw,
            th: sh,
            clueTx: wallX,
            clueTy: oy + STAND_Y,
            roomId,
            discovered: false,
          };
          secrets.push(sr);
          furnishSecretRoom(sr, isDungeon);
        } else {
          // High corner loft secret room (reachable via stepping wooden planks!)
          const isLeft = mode === 'loftL';
          const useFake = rnd() < 0.6;
          const doorCh = useFake ? fakeWall : crackWall;
          const sw = 8;
          const sh = 4;
          const sy = oy + 4; // rows 4..7, floor row 8
          const sx = isLeft ? ox + 2 : ox + RW - 2 - sw;
          const wallX = isLeft ? sx + sw : sx - 1;
          rect(g, sx, sy - 2, sw + 2, 2, wallSolid);
          rect(g, isLeft ? sx : wallX - 1, sy + sh, sw + 2, 1, wallSolid);
          rect(g, sx, sy, sw, sh, '.');
          put(g, wallX, sy, wallSolid);
          put(g, wallX, sy + 1, doorCh);
          put(g, wallX, sy + 2, doorCh);
          put(g, wallX, sy + 3, doorCh);
          // Build crisp stepping-stone platforms right up to the loft threshold (y = 8 <- 11 <- 14 <- 17 <- 20)
          const stepBase = isLeft ? wallX + 1 : wallX - 4;
          rect(g, stepBase, oy + 11, 4, 1, '=');
          rect(g, isLeft ? stepBase + 2 : stepBase - 2, oy + 14, 4, 1, '=');
          rect(g, stepBase, oy + 17, 4, 1, '=');
          rect(g, isLeft ? stepBase + 1 : stepBase - 1, oy + 19, 4, 1, '=');
          const outX = isLeft ? wallX + 1 : wallX - 1;
          props.push({ kind: 'rune', tx: outX, ty: sy + sh - 1, variant: 2 });

          const sr: SecretRoom = {
            id: sid,
            name,
            kind,
            coverTile: isDungeon ? 'D' : '#',
            tx: sx,
            ty: sy,
            tw: sw,
            th: sh,
            clueTx: wallX,
            clueTy: sy + sh - 1,
            roomId,
            discovered: false,
          };
          secrets.push(sr);
          furnishSecretRoom(sr, isDungeon);
        }
      }

      // 5. Place stations, chests, ambient details & monsters safely away from doorways & secrets
      if (rm.role === 'start') {
        const spawnLx = rm.openL ? 12 : 9;
        put(g, ox + spawnLx - 1, oy + STAND_Y, 'U');
        put(g, ox + spawnLx, oy + STAND_Y, 'S');
        put(g, ox + spawnLx - 2, oy + STAND_Y, 't');
        put(g, ox + spawnLx + 3, oy + STAND_Y, 't');
        put(g, ox + RW - 10, oy + FLOOR_Y - 7, 'B');
        put(g, ox + RW - 9, oy + FLOOR_Y - 7, 'P');
        props.push({ kind: 'barrel', tx: ox + spawnLx + 2, ty: oy + STAND_Y, variant: 1 });
        props.push({ kind: 'candle', tx: ox + spawnLx + 1, ty: oy + STAND_Y, variant: 0 });
        embedOre(ox, oy, RW - 11, 1, '1', 3);
      } else if (rm.role === 'exit') {
        const exitLx = rm.openR ? 15 : RW - 12;
        put(g, ox + exitLx, oy + STAND_Y, 'E');
        put(g, ox + exitLx - 2, oy + STAND_Y, 't');
        put(g, ox + exitLx + 2, oy + STAND_Y, 't');
        props.push({ kind: 'banner', tx: ox + exitLx - 3, ty: oy + FLOOR_Y - 5, variant: 2 });
        props.push({ kind: 'banner', tx: ox + exitLx + 3, ty: oy + FLOOR_Y - 5, variant: 2 });
        if (get(g, ox + exitLx - 4, oy + STAND_Y) === '.') put(g, ox + exitLx - 4, oy + STAND_Y, 'P');
        if (get(g, ox + exitLx + 4, oy + STAND_Y) === '.') put(g, ox + exitLx + 4, oy + STAND_Y, 'P');
        const guardX = pickSafeFloorX(rm, ox, oy, rm.openR ? 'right' : 'left', minSafeX, maxSafeX);
        enemies.push({
          kind: depth >= 2 ? 'skeleton' : 'spider',
          tx: guardX,
          ty: oy + STAND_Y,
          elite: pickEliteAffix(rnd),
        });
        enemies.push({
          kind: 'bat',
          tx: ox + (exitLx > RW / 2 ? 14 : RW - 15),
          ty: oy + 6,
        });
      } else if (rm.role === 'boss') {
        const entryLeft = rm.openL && !rm.openR;
        const entryRight = rm.openR && !rm.openL;
        const bossLx = entryLeft ? RW - 18 : entryRight ? 15 : rm.openU || rm.openD ? RW - 17 : 23;
        const bossTx = ox + bossLx;
        const chestTx = ox + (entryLeft ? RW - 8 : entryRight ? 7 : bossLx > 23 ? RW - 8 : 7);
        chests.push({ tx: chestTx, ty: oy + STAND_Y, tier: 'boss' });
        put(g, ox + (entryLeft ? RW - 6 : 5), oy + STAND_Y, 'B');
        put(g, ox + (entryLeft ? RW - 5 : 4), oy + STAND_Y, 'P');
        props.push({ kind: 'skeleton', tx: ox + (entryLeft ? 10 : RW - 11), ty: oy + STAND_Y });
        enemies.push({
          kind: bossArchetype.kind,
          tx: bossTx,
          ty: oy + STAND_Y - 1,
          isBoss: true,
          bossKind: bossArchetype.id,
        });
        enemies.push({
          kind: 'necro',
          tx: ox + (entryLeft ? RW - 15 : 13),
          ty: oy + FLOOR_Y - 7,
        });
      } else if (rm.role === 'dungeon') {
        const chestOnRight = !rm.openR || rm.openL;
        const cLx = chestOnRight ? RW - 14 : 13;
        if (get(g, ox + cLx, oy + FLOOR_Y - 3) === '.') put(g, ox + cLx, oy + FLOOR_Y - 3, '=');
        chests.push({ tx: ox + cLx, ty: oy + FLOOR_Y - 4, tier: 'dungeon' });
        if (get(g, ox + 12, oy + FLOOR_Y - 4) === '.' && get(g, ox + 12, oy + FLOOR_Y - 3) === '=') put(g, ox + 12, oy + FLOOR_Y - 4, 'P');
        if (get(g, ox + RW - 13, oy + FLOOR_Y - 4) === '.' && get(g, ox + RW - 13, oy + FLOOR_Y - 3) === '=') put(g, ox + RW - 13, oy + FLOOR_Y - 4, 'P');
        if (!minSafeX && get(g, ox + 8, oy + FLOOR_Y - 4) === '.' && get(g, ox + 8, oy + FLOOR_Y - 3) === '=') put(g, ox + 8, oy + FLOOR_Y - 4, 'B');
        props.push({ kind: 'candle', tx: ox + 13, ty: oy + FLOOR_Y - 7, variant: 0 });
        props.push({ kind: 'candle', tx: ox + RW - 14, ty: oy + FLOOR_Y - 7, variant: 1 });
        if (rnd() < 0.7) props.push({ kind: 'skeleton', tx: pickSafeFloorX(rm, ox, oy, 'center', minSafeX, maxSafeX), ty: oy + STAND_Y });
        enemies.push({
          kind: 'skeleton',
          tx: pickSafeFloorX(rm, ox, oy, 'left', minSafeX, maxSafeX),
          ty: oy + STAND_Y,
          elite: rnd() < 0.6 ? pickEliteAffix(rnd) : undefined,
        });
        enemies.push({
          kind: 'necro',
          tx: ox + (chestOnRight ? RW - 16 : 14),
          ty: oy + FLOOR_Y - 7,
        });
        enemies.push({
          kind: depth >= 2 ? 'skeleton' : 'spider',
          tx: pickSafeFloorX(rm, ox, oy, 'right', minSafeX, maxSafeX),
          ty: oy + STAND_Y,
        });
      } else if (rm.role === 'mine') {
        if (get(g, ox + 12, oy + STAND_Y) === '.') put(g, ox + 12, oy + STAND_Y, 'b');
        if (get(g, ox + RW - 13, oy + STAND_Y) === '.') put(g, ox + RW - 13, oy + STAND_Y, 'b');
        put(g, ox + 11, oy + FLOOR_Y - 7, 'B');
        put(g, ox + 12, oy + FLOOR_Y - 7, 'P');
        put(g, ox + RW - 12, oy + FLOOR_Y - 10, 'B');
        if (rnd() < 0.9) chests.push({ tx: ox + RW - 15, ty: oy + FLOOR_Y - 13, tier: 'wooden' });
        if (get(g, ox + 15, oy + STAND_Y) === '.') put(g, ox + 15, oy + STAND_Y, 'm');
        if (get(g, ox + RW - 16, oy + STAND_Y) === '.') put(g, ox + RW - 16, oy + STAND_Y, 'm');
        enemies.push({ kind: pickCavernEnemy(depth, rnd), tx: pickSafeFloorX(rm, ox, oy, 'left', minSafeX, maxSafeX), ty: oy + STAND_Y - 1 });
        enemies.push({ kind: pickCavernEnemy(depth, rnd), tx: pickSafeFloorX(rm, ox, oy, 'right', minSafeX, maxSafeX), ty: oy + STAND_Y - 1 });
        enemies.push({ kind: 'bat', tx: ox + 16, ty: oy + 5 });
      } else {
        // Organic cavern micro-details: glowing shrooms, smashable urns, crates, cairns, lanterns, skeletons
        for (let m = 0; m < 3; m++) {
          if (rnd() < 0.65) {
            const mx = ox + 12 + Math.floor(rnd() * (RW - 24));
            if (get(g, mx, oy + STAND_Y) === '.' && get(g, mx, oy + FLOOR_Y) === '#') {
              put(g, mx, oy + STAND_Y, 'm');
            }
          }
        }
        // Scatter 1-3 clay urns in cozy corners/shelves
        const urns = 1 + Math.floor(rnd() * 3);
        for (let u = 0; u < urns; u++) {
          const ux = pickSafeFloorX(rm, ox, oy, 'any', minSafeX, maxSafeX);
          if (get(g, ux, oy + STAND_Y) === '.' && get(g, ux, oy + FLOOR_Y) === '#') {
            put(g, ux, oy + STAND_Y, 'P');
          }
        }
        if (rnd() < 0.55) {
          const bx = pickSafeFloorX(rm, ox, oy, rnd() < 0.5 ? 'left' : 'right', minSafeX, maxSafeX);
          if (get(g, bx, oy + STAND_Y) === '.' && get(g, bx, oy + FLOOR_Y) === '#') {
            put(g, bx, oy + STAND_Y, 'B');
          }
        }
        if (rnd() < 0.5) {
          const cxCairn = pickSafeFloorX(rm, ox, oy, 'any', minSafeX, maxSafeX);
          props.push({ kind: rnd() < 0.5 ? 'cairn' : 'skeleton', tx: cxCairn, ty: oy + STAND_Y, variant: Math.floor(rnd() * 2) });
        }
        if (rnd() < 0.4) {
          const lxLan = ox + 14 + Math.floor(rnd() * (RW - 28));
          if (get(g, lxLan, oy + 2) === '#' && get(g, lxLan, oy + 3) === '.') {
            props.push({ kind: 'lantern', tx: lxLan, ty: oy + 3, variant: Math.floor(rnd() * 2) });
          }
        }
        if (rnd() < 0.3 && !rm.openD) {
          const sx = ox + 18 + Math.floor(rnd() * 10);
          if (get(g, sx, oy + STAND_Y) === '.' && get(g, sx, oy + FLOOR_Y) === '#') {
            put(g, sx, oy + STAND_Y, '^');
            if (get(g, sx + 1, oy + STAND_Y) === '.' && get(g, sx + 1, oy + FLOOR_Y) === '#') {
              put(g, sx + 1, oy + STAND_Y, '^');
            }
          }
        }
        if (rnd() < 0.3) {
          const cxChest = rnd() < 0.5 ? ox + 13 : ox + RW - 14;
          const cyChest =
            get(g, cxChest, oy + FLOOR_Y - 6) === '=' || get(g, cxChest, oy + FLOOR_Y - 6) === '#'
              ? oy + FLOOR_Y - 7
              : oy + STAND_Y;
          if (get(g, cxChest, cyChest) === '.' && get(g, cxChest, cyChest + 1) !== '.') {
            chests.push({ tx: cxChest, ty: cyChest, tier: 'wooden' });
          }
        }

        const count = 2 + (rnd() < 0.6 ? 1 : 0);
        for (let k = 0; k < count; k++) {
          const kind = pickCavernEnemy(depth, rnd);
          const pref = k === 0 ? 'left' : k === 1 ? 'right' : 'center';
          let ex: number;
          let ey: number;
          if (kind === 'bat') {
            ex = ox + 23;
            ey = oy + 6;
            for (let tries = 0; tries < 16; tries++) {
              const cxBat = ox + 12 + Math.floor(rnd() * (RW - 24));
              const cyBat = oy + 5 + Math.floor(rnd() * 4);
              if (get(g, cxBat, cyBat) === '.' && get(g, cxBat + 1, cyBat) === '.') {
                ex = cxBat;
                ey = cyBat;
                break;
              }
            }
          } else {
            ex = pickSafeFloorX(rm, ox, oy, pref, minSafeX, maxSafeX);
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
    secrets,
    props,
    surfaceLightCutoffX: null,
    rooms: flatRooms,
    roomCols: COLS,
    roomRows: ROWS,
    roomW: RW,
    roomH: RH,
    roomPad: PAD,
  };
}
