// Hand-authored 8x8 pixel icons shared by the canvas HUD sprites, React UI and the skill tree.
// Every icon uses the same single-character palette below; '.' is transparent.

import type { MaterialId } from './constants';

export const ICON_PAL: Record<string, string> = {
  k: '#0d0a14',
  w: '#ffffff',
  s: '#cfd8eb',
  g: '#8f9bb3',
  G: '#56607a',
  y: '#ffd23f',
  Y: '#c98a12',
  o: '#ff9a3c',
  v: '#ff6a1f',
  r: '#ff4d6a',
  R: '#a8203c',
  e: '#63e683',
  E: '#2f8f4e',
  b: '#52b4ff',
  B: '#2a5fae',
  p: '#cf6eff',
  P: '#7a3fb0',
  c: '#5ceeff',
  C: '#2a8fa8',
  t: '#b5743f',
  T: '#6e4424',
  n: '#ffb85c',
  d: '#ffd9bf',
  m: '#ff3d6e',
  // materials
  x: '#4a4658',
  X: '#221f2c',
  z: '#8f8aa3',
  a: '#c96c3e',
  A: '#ffa570',
  q: '#7a3d20',
  h: '#dce5f7',
  i: '#fff08a',
  j: '#9c6f12',
  u: '#3ed4d9',
  U: '#1f8a94',
  l: '#b8ffff',
  M: '#a81c44',
  f: '#ffb8cc',
};

export const ICONS: Record<string, string[]> = {
  // ---- HUD ----
  torch: ['...o....', '..oyo...', '..oyo...', '.oyvyo..', '..ovv...', '..kTk...', '..kTk...', '...k....'],
  flask: ['..kkkk..', '...ss...', '...ss...', '..krrk..', '.krrrrk.', '.kRrrRk.', '.kRRRRk.', '..kkkk..'],
  coin: ['..kkkk..', '.kyyyyk.', 'kyywwyyk', 'kyyyyyyk', 'kyyYYyyk', '.kyyyyk.', '..kkkk..', '........'],
  heart: ['.kk..kk.', 'krrkkrrk', 'krwrrrrk', 'krrrrrrk', '.krrrrk.', '..krrk..', '...kk...', '........'],
  dash: ['.k...k..', '.kk..kk.', 'kck.kck.', 'kckkkck.', 'kck.kck.', '.kk..kk.', '.k...k..', '........'],
  skull: ['.kkkkkk.', 'kssssssk', 'kskssksk', 'kssssssk', '.kskksk.', '.kssssk.', '..kkkk..', '........'],
  star: ['...kk...', '..kyyk..', 'kkyyyykk', '.kywwyk.', '.kyyyyk.', '.kykkyk.', '.kk..kk.', '........'],
  bolt: ['....kkk.', '...koyk.', '..koyk..', '.koykkk.', 'kkoyk...', '.koyk...', '.kok....', '.kk.....'],
  // ---- Equipment ----
  sword: ['.....kkk', '....kssk', '...kssk.', '..kssk..', '.tksk...', '..ttk...', '.tk.tk..', 'k.....k.'],
  pickaxe: ['..kkkk..', '.kssssk.', 'ksk..ksk', 'kk.tk.kk', '...tk...', '..tk....', '.tk.....', '.k......'],
  axe: ['.kkkk...', 'kssssk..', 'ksksskk.', 'kskkssk.', 'kk..ktk.', '...ktk..', '..ktk...', '..kk....'],
  helm: ['..kkkk..', '.kssssk.', 'kssnnssk', 'kssssssk', 'ksk..ksk', 'ksk..ksk', 'kkk..kkk', '........'],
  armor: ['kk....kk', 'ksk..ksk', 'ksskkssk', 'kssssssk', '.ksggsk.', '.ksggsk.', '.kssssk.', '..kkkk..'],
  lantern: ['..kkkk..', '...kk...', '.kyyyyk.', '.kywwyk.', '.kywwyk.', '.kyyyyk.', '.kyyyyk.', '..kkkk..'],
  relic: ['..kkkk..', '.kppppk.', '.kpwwpk.', '..kkkk..', '..kkkk..', '.kyyyyk.', '.kyYYyk.', '..kkkk..'],
  // ---- Combat ----
  crit: ['...kk...', '.kk..kk.', 'k..kk..k', 'k.kyyk.k', 'k.kyyk.k', 'k..kk..k', '.kk..kk.', '...kk...'],
  drop: ['...kk...', '..krrk..', '.krrrrk.', '.krwwrk.', '.krrrrk.', '.krrrrk.', '..kRRk..', '...kk...'],
  wing: ['.....kk.', '...kkssk', '.kkkssk.', 'kssssk..', 'ksskk...', '.kk.....', '........', '........'],
  rage: ['.kk..kk.', 'krrkkrrk', 'krkrrkrk', 'krrrrrrk', 'krkkkkrk', 'krrkrrrk', '.krrrrk.', '..kkkk..'],
  wave: ['..kkkk..', '.kcckk..', 'kcck....', 'kck.....', 'kck.....', 'kcck....', '.kcckk..', '..kkkk..'],
  // ---- Light ----
  sun: ['...kk...', '.koyyok.', '..kyyk..', 'koywwyok', 'koywwyok', '..kyyk..', '.koyyok.', '...kk...'],
  nova: ['k..kk..k', '.koyyok.', '..kyyk..', 'kkywwykk', 'kkywwykk', '..kyyk..', '.koyyok.', 'k..kk..k'],
  torches: ['..o.o.o.', '..o.o.o.', '..v.v.v.', '..k.k.k.', '.ktktktk', '..k.k.k.', '..t.t.t.', '..k.k.k.'],
  flame: ['...k....', '..kok...', '.koyok..', '.koyvok.', 'koyvvok.', 'kovvvok.', '.kvvvk..', '..kkk...'],
  hearth: ['.kkkkkk.', 'kssssssk', 'kskkkksk', 'kskoyksk', 'kskovksk', 'kskkkksk', 'kkkkkkkk', '........'],
  feather: ['.....kk.', '...kkcck', '.kkccck.', 'kcccck..', 'kcckk...', '.kk.....', '........', '........'],
  hourglass: ['kkkkkkkk', '.yyyyyy.', '..kyyk..', '...kk...', '..kyyk..', '.yyyyyy.', 'kkkkkkkk', '........'],
  beacon: ['...oy...', '..oyyo..', '..oyyo..', '..oyyo..', '.kyyyyk.', '.kyyyyk.', 'kkkkkkkk', '........'],
  burst: ['...k....', '.k.k.k..', '..kok...', 'k.oyo.k.', 'koywyok.', '.k.ovk..', '..k.k...', '...k....'],
  // ---- Prospecting ----
  shield: ['kkkkkkkk', 'kssssssk', 'kssrrssk', 'ksrrrrsk', '.ksrrsk.', '.kssssk.', '..kssk..', '...kk...'],
  magnet: ['krr..rrk', 'krr..rrk', 'krr..rrk', 'krr..rrk', 'kss..ssk', 'kkk..kkk', '........', '........'],
  clover: ['..kk.kk.', '.keekek.', 'kekekek.', '.kekek..', '..kek...', '..kEk...', '.kEk....', '.kk.....'],
  book: ['.kkkkkk.', 'kssssssk', 'kskksksk', 'kssssssk', 'kskksksk', 'kssssssk', 'kkkkkkkk', '........'],
  down: ['........', '.kkkkkk.', '..kcck..', '..kcck..', '.kkcckk.', 'k.kcck.k', '...kk...', '........'],
  gem: ['..kkkk..', '.kyyyyk.', 'kyywwyyk', '.kyyyyk.', '..kyyk..', '...kk...', '........', '........'],
  crown: ['k..kk..k', 'ky.ky.ky', 'kyykyyky', 'kyyyyyyk', 'kyrryrry', 'kyyyyyyk', 'kkkkkkkk', '........'],
  ascend: ['...kk...', '..kyyk..', '.kyyyyk.', 'kyywwyyk', '..kyyk..', '..kyyk..', '..kyyk..', '..kkkk..'],
  // ---- UI ----
  close: ['........', '.k....k.', '.kk..kk.', '..kkkk..', '..kkkk..', '.kk..kk.', '.k....k.', '........'],
  lock: ['..kkkk..', '..kggk..', '.kkkkkk.', 'kyyyyyyk', 'kyyYYyyk', 'kyyyyyyk', 'kkkkkkkk', '........'],
  gear: ['..kkkk..', '.kggggk.', 'kggkkggk', 'kgk..kgk', 'kgk..kgk', 'kggkkggk', '.kggggk.', '..kkkk..'],
  map: ['.kkkkkk.', 'kkwkkkwk', 'kkkkkkkk', 'kkwkkkwk', 'kkkkkkkk', 'kkwkkkwk', '.kkkkkk.', '........'],
  pause: ['.kkk.kk.', '.ksk.ksk', '.ksk.ksk', '.ksk.ksk', '.ksk.ksk', '.ksk.ksk', '.kkk.kk.', '........'],
  bag: ['..kkkk..', '.k....k.', 'kkkkkkkk', 'kttttttk', 'ktTttTtk', 'kttttttk', 'kttttttk', 'kkkkkkkk'],
  scroll: ['.kkkkkk.', 'kssssssk', 'kskkkksk', 'kssssssk', 'kskkkksk', 'kssssssk', 'ksskkssk', '.kkkkk..'],
  anvil: ['.kkkkkk.', 'kssssssk', '.kkkkkk.', '...kk...', '...kk...', '..kkkk..', '.kkkkkk.', '........'],
  lift: ['.kkkkkk.', '.k....k.', '.kkkkkk.', '.kyyyyk.', '.kyyyyk.', '.kyyyyk.', '.kkkkkk.', '........'],
  stairs: ['kkkkkkkk', 'kssssssk', 'kkkkkkk.', 'ksssssk.', 'kkkkkk..', 'kssssk..', 'kkkkk...', '........'],
  check: ['........', '......kk', '.....kek', 'kk..kek.', '.kekek..', '..kek...', '...k....', '........'],
  arrow: ['........', '..kk....', '...kk...', 'kkkkkkkk', '...kk...', '..kk....', '........', '........'],
};

const ORE_ROWS = ['..kkkk..', '.kBBAAk.', 'kBAAAAAk', 'kAAAAADk', 'kAAADDDk', '.kADDDk.', '..kkkk..', '........'];
const ORE_CHARS: Record<MaterialId, [string, string, string]> = {
  coal: ['x', 'z', 'X'],
  copper: ['a', 'A', 'q'],
  iron: ['g', 'h', 'G'],
  goldOre: ['y', 'i', 'j'],
  mythril: ['u', 'l', 'U'],
  embercore: ['m', 'f', 'M'],
};

export function iconRows(name: string): string[] {
  if (name.startsWith('ore:')) {
    const [a, b, d] = ORE_CHARS[name.slice(4) as MaterialId] ?? ORE_CHARS.coal;
    return ORE_ROWS.map((r) => r.replace(/A/g, a).replace(/B/g, b).replace(/D/g, d));
  }
  return ICONS[name] ?? ICONS.star;
}

export const ICON_SIZE = 8;

const iconCache = new Map<string, HTMLCanvasElement>();

function getCachedIcon(name: string, tint?: string): HTMLCanvasElement | null {
  if (typeof document === 'undefined') return null;
  const key = tint ? `${name}|${tint}` : name;
  const hit = iconCache.get(key);
  if (hit) return hit;
  const rows = iconRows(name);
  const c = document.createElement('canvas');
  c.width = ICON_SIZE;
  c.height = ICON_SIZE;
  const g = c.getContext('2d');
  if (!g) return null;
  for (let r = 0; r < rows.length; r++) {
    const row = rows[r];
    for (let colIdx = 0; colIdx < row.length; colIdx++) {
      const ch = row[colIdx];
      if (ch === '.') continue;
      g.fillStyle = tint && ch !== 'k' ? tint : (ICON_PAL[ch] ?? '#ff00ff');
      g.fillRect(colIdx, r, 1, 1);
    }
  }
  if (iconCache.size < 256) iconCache.set(key, c);
  return c;
}

export function drawIcon(
  ctx: CanvasRenderingContext2D,
  name: string,
  x: number,
  y: number,
  scale = 1,
  tint?: string
) {
  const rx = Math.round(x);
  const ry = Math.round(y);
  const cached = getCachedIcon(name, tint);
  if (cached) {
    if (scale === 1) ctx.drawImage(cached, rx, ry);
    else ctx.drawImage(cached, rx, ry, ICON_SIZE * scale, ICON_SIZE * scale);
    return;
  }
  const rows = iconRows(name);
  for (let r = 0; r < rows.length; r++) {
    const row = rows[r];
    for (let c = 0; c < row.length; c++) {
      const ch = row[c];
      if (ch === '.') continue;
      ctx.fillStyle = tint && ch !== 'k' ? tint : (ICON_PAL[ch] ?? '#ff00ff');
      ctx.fillRect(rx + c * scale, ry + r * scale, scale, scale);
    }
  }
}
