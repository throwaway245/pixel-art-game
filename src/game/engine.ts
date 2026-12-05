import {
  VIEW_W,
  VIEW_H,
  TILE,
  STEP,
  PHYS,
  PLAYER_W,
  PLAYER_H,
  WONDER_DURATION,
  FLOWER_COOLDOWN,
  CRYSTAL_RESPAWN,
  CRUMBLE_DELAY,
  CRUMBLE_RESPAWN,
  QUIPS,
} from './constants';
import { LEVELS, type LevelData, type Theme } from './levels';
import { Sfx } from './audio';
import {
  PLAYER_POSES,
  playerPalette,
  PUFF_ROWS,
  PUFF_PAL,
  PUFF_BLOOM_PAL,
  SNAP_CLOSED,
  SNAP_OPEN,
  SNAP_PAL,
  drawRows,
  fillCircle,
  drawFlowerHead,
  hash,
  type Palette,
} from './sprites';

// ---------------------------------------------------------------------------
// Input
// ---------------------------------------------------------------------------

type Action = 'left' | 'right' | 'up' | 'down' | 'jump' | 'dash';

const KEYMAP: Record<string, Action> = {
  ArrowLeft: 'left',
  KeyA: 'left',
  ArrowRight: 'right',
  KeyD: 'right',
  ArrowUp: 'up',
  KeyW: 'up',
  ArrowDown: 'down',
  KeyS: 'down',
  Space: 'jump',
  KeyZ: 'jump',
  KeyC: 'jump',
  KeyX: 'dash',
  KeyK: 'dash',
  ShiftLeft: 'dash',
  ShiftRight: 'dash',
};

export const GAME_KEYS = new Set(Object.keys(KEYMAP));

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

interface Box {
  x: number;
  y: number;
  w: number;
  h: number;
}

interface Body extends Box {
  rx: number;
  ry: number;
}

interface Solid extends Box {
  px: number;
  py: number;
}

interface Player extends Body {
  vx: number;
  vy: number;
  facing: number;
  state: 'normal' | 'dash' | 'dead';
  dashAvail: boolean;
  dashTime: number;
  dirX: number;
  dirY: number;
  trail: { x: number; y: number }[];
  coyote: number;
  jumpBuf: number;
  dashBuf: number;
  jumpCut: boolean;
  wallDir: number;
  wallTimer: number;
  lockTimer: number;
  onGround: boolean;
  onWall: boolean;
  moving: boolean;
  prevBottom: number;
  squash: number;
  runT: number;
}

type EnemyKind = 'puff' | 'seeker' | 'snap' | 'wisp' | 'crusher';

interface Enemy extends Body, Solid {
  kind: EnemyKind;
  ox: number;
  oy: number;
  dir: number;
  vx: number;
  vy: number;
  t: number;
  cool: number;
  state: string;
  open: boolean;
  dead: boolean;
}

interface Plat extends Solid {
  ox: number;
  oy: number;
  axis: 'x' | 'y';
  t: number;
}

interface Thorn {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
}

interface Flower {
  tx: number;
  ty: number;
  cd: number;
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  max: number;
  color: string;
  size: number;
  grav: number;
}

interface Mote {
  x: number;
  y: number;
  vx: number;
  vy: number;
  ph: number;
}

export interface HudState {
  levelIndex: number;
  levelName: string;
  subtitle: string;
  deaths: number;
  time: number;
  seeds: number;
  seedsTotal: number;
  dashReady: boolean;
  wonderActive: boolean;
  wonderFrac: number;
  wonderState: number;
  message: string;
  cleared: boolean;
  clearTime: number;
  paused: boolean;
  muted: boolean;
}

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function approach(v: number, target: number, step: number) {
  if (v < target) return Math.min(v + step, target);
  return Math.max(v - step, target);
}

function overlaps(a: Box, b: Box) {
  return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
}

function mod(a: number, n: number) {
  return ((a % n) + n) % n;
}

function mixHex(a: string, b: string, t: number) {
  const pa = parseInt(a.slice(1), 16);
  const pb = parseInt(b.slice(1), 16);
  const r = Math.round(((pa >> 16) & 255) * (1 - t) + ((pb >> 16) & 255) * t);
  const g = Math.round(((pa >> 8) & 255) * (1 - t) + ((pb >> 8) & 255) * t);
  const bl = Math.round((pa & 255) * (1 - t) + (pb & 255) * t);
  return `rgb(${r},${g},${bl})`;
}

function buildSky(th: Theme): HTMLCanvasElement {
  const c = document.createElement('canvas');
  c.width = VIEW_W;
  c.height = VIEW_H;
  const g = c.getContext('2d');
  if (!g) return c;
  const bands = 20;
  for (let i = 0; i < bands; i++) {
    g.fillStyle = mixHex(th.skyTop, th.skyBottom, i / (bands - 1));
    g.fillRect(0, Math.floor((i * VIEW_H) / bands), VIEW_W, Math.ceil(VIEW_H / bands) + 1);
  }
  if (th.ambient === 'snow') {
    for (let i = 0; i < 80; i++) {
      const x = Math.floor(hash(i, 3) * VIEW_W);
      const y = Math.floor(hash(i, 9) * VIEW_H * 0.6);
      g.fillStyle = hash(i, 5) > 0.8 ? '#ffffff' : '#c8c8ff';
      g.globalAlpha = 0.45 + hash(i, 7) * 0.55;
      g.fillRect(x, y, 1, 1);
    }
    g.globalAlpha = 1;
  }
  return c;
}

function makeMotes(kind: Theme['ambient']): Mote[] {
  const out: Mote[] = [];
  for (let i = 0; i < 40; i++) {
    const x = Math.random() * VIEW_W;
    const y = Math.random() * VIEW_H;
    const ph = Math.random() * 6;
    if (kind === 'petals') out.push({ x, y, vx: 0.3 + Math.random() * 0.4, vy: 0.15 + Math.random() * 0.3, ph });
    else if (kind === 'snow') out.push({ x, y, vx: -0.2 + Math.random() * 0.2, vy: 0.4 + Math.random() * 0.5, ph });
    else out.push({ x, y, vx: -0.2 + Math.random() * 0.4, vy: -0.2 + Math.random() * 0.4, ph });
  }
  return out;
}

const CRYSTAL_ROWS = [
  '...##...',
  '..+###..',
  '.+#####.',
  '########',
  '.######.',
  '..####..',
  '...##...',
];

const SEED_ROWS = ['.PP.', 'PWWP', 'PWWP', '.PP.'];
const SEED_PAL: Palette = { P: '#ff7edb', W: '#fff0ff' };
const CRYSTAL_PAL_BASE = { '#': '', '+': '#ffffff' };

function newPlayer(x: number, y: number): Player {
  return {
    x,
    y,
    w: PLAYER_W,
    h: PLAYER_H,
    rx: 0,
    ry: 0,
    vx: 0,
    vy: 0,
    facing: 1,
    state: 'normal',
    dashAvail: true,
    dashTime: 0,
    dirX: 0,
    dirY: 0,
    trail: [],
    coyote: 0,
    jumpBuf: 0,
    dashBuf: 0,
    jumpCut: false,
    wallDir: 0,
    wallTimer: 0,
    lockTimer: 0,
    onGround: false,
    onWall: false,
    moving: false,
    prevBottom: y + PLAYER_H,
    squash: 0,
    runT: 0,
  };
}

function makeEnemy(kind: EnemyKind, x: number, y: number, w: number, h: number, seed: number): Enemy {
  return {
    kind,
    x,
    y,
    w,
    h,
    rx: 0,
    ry: 0,
    px: x,
    py: y,
    ox: x,
    oy: y,
    dir: 1,
    vx: 0,
    vy: 0,
    t: Math.floor(seed * 150),
    cool: 0,
    state: kind === 'crusher' ? 'wait' : 'idle',
    open: false,
    dead: false,
  };
}

// ---------------------------------------------------------------------------
// Game
// ---------------------------------------------------------------------------

export class Game {
  private ctx: CanvasRenderingContext2D;
  private sfx = new Sfx();
  private held = new Set<Action>();
  private pressed = new Set<Action>();
  private running = false;
  private raf = 0;
  private lastTime = 0;
  private acc = 0;

  paused = true;
  status: 'playing' | 'cleared' = 'playing';
  levelIndex = 0;
  deaths = 0;
  time = 0;
  clearTime = 0;

  private level: LevelData = LEVELS[0];
  private rows: string[] = [];
  private grid: string[][] = [];
  private lw = 0;
  private lh = 0;
  private totalSeeds = 0;
  private sky!: HTMLCanvasElement;
  private motes: Mote[] = [];
  private moteKind: Theme['ambient'] = 'petals';

  private checkpoint: { x: number; y: number; key: string } | null = null;
  private p!: Player;
  private deadTimer = 0;
  private fadeIn = 0;
  private enemies: Enemy[] = [];
  private platforms: Plat[] = [];
  private thorns: Thorn[] = [];
  private flowers: Flower[] = [];
  private seedGot = new Set<string>();
  private crumbleShake = new Map<string, number>();
  private crumbleGone = new Map<string, number>();
  private crystalGone = new Map<string, number>();
  private springSquash = new Map<string, number>();
  private wonderState = 0;
  private wonderTimer = 0;
  private hitstop = 0;
  private shake = 0;
  private shakeMag = 0;
  private particles: Particle[] = [];
  private camX = 0;
  private camY = 0;
  private snapCam = true;
  private frame = 0;
  private msg = '';
  private msgT = 0;

  constructor(canvas: HTMLCanvasElement) {
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('2D canvas context unavailable');
    this.ctx = ctx;
    ctx.imageSmoothingEnabled = false;
    this.loadLevel(0);
    // The title screen shows the first level immediately, without a fade.
    this.fadeIn = 0;
  }

  // ----- Public API -------------------------------------------------------

  start() {
    if (this.running) return;
    this.running = true;
    this.lastTime = performance.now();
    this.raf = requestAnimationFrame(this.loop);
  }

  stop() {
    this.running = false;
    cancelAnimationFrame(this.raf);
  }

  setKey(code: string, down: boolean) {
    const action = KEYMAP[code];
    if (!action) return;
    if (down) {
      this.sfx.unlock();
      if (!this.held.has(action)) {
        this.held.add(action);
        this.pressed.add(action);
      }
    } else {
      this.held.delete(action);
    }
  }

  releaseAll() {
    this.held.clear();
    this.pressed.clear();
  }

  setPaused(v: boolean) {
    this.paused = v;
    if (v) this.releaseAll();
  }

  toggleMute() {
    const m = !this.sfx.isMuted();
    this.sfx.setMuted(m);
    return m;
  }

  unlockAudio() {
    this.sfx.unlock();
  }

  loadLevel(i: number) {
    this.levelIndex = i;
    this.level = LEVELS[i];
    this.rows = this.level.rows;
    this.lh = this.rows.length;
    this.lw = this.rows[0].length;
    this.totalSeeds = this.rows.reduce((n, r) => n + r.split('o').length - 1, 0);
    this.sky = buildSky(this.level.theme);
    this.moteKind = this.level.theme.ambient;
    this.motes = makeMotes(this.moteKind);
    this.deaths = 0;
    this.time = 0;
    this.clearTime = 0;
    this.status = 'playing';
    this.seedGot = new Set();
    this.checkpoint = null;
    this.particles = [];
    this.resetWorld();
    this.snapCam = true;
    this.fadeIn = 30;
  }

  getHud(): HudState {
    return {
      levelIndex: this.levelIndex,
      levelName: this.level.name,
      subtitle: this.level.subtitle,
      deaths: this.deaths,
      time: this.time,
      seeds: this.seedGot.size,
      seedsTotal: this.totalSeeds,
      dashReady: this.p.dashAvail,
      wonderActive: this.wonderTimer > 0,
      wonderFrac: this.wonderTimer / WONDER_DURATION,
      wonderState: this.wonderState,
      message: this.msgT > 0 ? this.msg : '',
      cleared: this.status === 'cleared',
      clearTime: this.clearTime,
      paused: this.paused,
      muted: this.sfx.isMuted(),
    };
  }

  // ----- World setup ------------------------------------------------------

  private resetWorld() {
    this.grid = this.rows.map((r) => r.split(''));
    this.enemies = [];
    this.platforms = [];
    this.thorns = [];
    this.flowers = [];
    this.crumbleShake.clear();
    this.crumbleGone.clear();
    this.crystalGone.clear();
    this.springSquash.clear();
    this.wonderState = 0;
    this.wonderTimer = 0;
    this.hitstop = 0;
    this.msgT = 0;

    let start = { x: 16, y: 136 };
    for (let ty = 0; ty < this.lh; ty++) {
      for (let tx = 0; tx < this.lw; tx++) {
        const ch = this.grid[ty][tx];
        const x = tx * TILE;
        const y = ty * TILE;
        const seed = hash(tx, ty);
        switch (ch) {
          case 'S':
            start = { x: x + 1, y: y + TILE - PLAYER_H };
            this.grid[ty][tx] = '.';
            break;
          case 'g':
            this.enemies.push(makeEnemy('puff', x, y, 8, 8, seed));
            this.grid[ty][tx] = '.';
            break;
          case 'k':
            this.enemies.push(makeEnemy('seeker', x - 2, y - 2, 12, 12, seed));
            this.grid[ty][tx] = '.';
            break;
          case 'n':
            this.enemies.push(makeEnemy('snap', x, y - 2, 8, 10, seed));
            this.grid[ty][tx] = '.';
            break;
          case 'v':
            this.enemies.push(makeEnemy('wisp', x, y, 8, 8, seed));
            this.grid[ty][tx] = '.';
            break;
          case 'K':
            this.enemies.push(makeEnemy('crusher', x, y, 16, 16, seed));
            this.grid[ty][tx] = '.';
            break;
          case 'm':
          case 'M':
            this.platforms.push({
              x,
              y,
              w: 24,
              h: 8,
              px: x,
              py: y,
              ox: x,
              oy: y,
              axis: ch === 'm' ? 'x' : 'y',
              t: 0,
            });
            this.grid[ty][tx] = '.';
            break;
          case 'w':
            this.flowers.push({ tx, ty, cd: 0 });
            break;
        }
      }
    }

    const sp = this.checkpoint ? { x: this.checkpoint.x, y: this.checkpoint.y } : start;
    this.p = newPlayer(sp.x, sp.y);
    this.p.prevBottom = sp.y + PLAYER_H;
    this.deadTimer = 0;
  }

  // ----- Tile + collision helpers ----------------------------------------

  private tileAt(tx: number, ty: number): string {
    if (tx < 0 || tx >= this.lw) return '#';
    if (ty < 0 || ty >= this.lh) return '.';
    return this.grid[ty][tx];
  }

  private tileSolid(tx: number, ty: number): boolean {
    if (tx < 0 || tx >= this.lw) return true;
    if (ty < 0 || ty >= this.lh) return false;
    switch (this.grid[ty][tx]) {
      case '#':
      case 'B':
      case 'b':
        return true;
      case 'c':
        return !this.crumbleGone.has(`${tx},${ty}`);
      case 'P':
        return this.wonderState === 0;
      case 'Q':
        return this.wonderState === 1;
      default:
        return false;
    }
  }

  private isSolidGlyph(ch: string) {
    return ch === '#' || ch === 'B' || ch === 'c' || ch === 'P' || ch === 'Q' || ch === 'b';
  }

  private solidAt(x: number, y: number, w: number, h: number, self?: Box): boolean {
    const x0 = Math.floor(x / TILE);
    const x1 = Math.floor((x + w - 0.001) / TILE);
    const y0 = Math.floor(y / TILE);
    const y1 = Math.floor((y + h - 0.001) / TILE);
    for (let ty = y0; ty <= y1; ty++) {
      for (let tx = x0; tx <= x1; tx++) {
        if (this.tileSolid(tx, ty)) return true;
      }
    }
    const box = { x, y, w, h };
    for (const m of this.platforms) {
      if (m !== self && overlaps(box, m)) return true;
    }
    for (const e of this.enemies) {
      if (e.kind === 'crusher' && !e.dead && e !== self && overlaps(box, e)) return true;
    }
    return false;
  }

  private moveX(b: Body, amount: number, self: Box = b): boolean {
    b.rx += amount;
    const step = Math.round(b.rx);
    if (step === 0) return false;
    b.rx -= step;
    const s = step > 0 ? 1 : -1;
    for (let i = 0; i < Math.abs(step); i++) {
      if (this.solidAt(b.x + s, b.y, b.w, b.h, self)) {
        b.rx = 0;
        return true;
      }
      b.x += s;
    }
    return false;
  }

  private moveY(b: Body, amount: number, self: Box = b): boolean {
    b.ry += amount;
    const step = Math.round(b.ry);
    if (step === 0) return false;
    b.ry -= step;
    const s = step > 0 ? 1 : -1;
    for (let i = 0; i < Math.abs(step); i++) {
      if (this.solidAt(b.x, b.y + s, b.w, b.h, self)) {
        b.ry = 0;
        return true;
      }
      b.y += s;
    }
    return false;
  }

  private tileRange(b: Box) {
    return {
      x0: Math.floor(b.x / TILE),
      x1: Math.floor((b.x + b.w - 0.01) / TILE),
      y0: Math.floor(b.y / TILE),
      y1: Math.floor((b.y + b.h - 0.01) / TILE),
    };
  }

  private isDead(): boolean {
    return this.p.state === 'dead';
  }

  private playerOverlapsTile(key: string) {
    const [tx, ty] = key.split(',').map(Number);
    return overlaps(this.p, { x: tx * TILE, y: ty * TILE, w: TILE, h: TILE });
  }

  // ----- Main loop --------------------------------------------------------

  private loop = (now: number) => {
    if (!this.running) return;
    const dt = Math.min(0.1, Math.max(0, (now - this.lastTime) / 1000));
    this.lastTime = now;
    if (!this.paused) {
      this.acc += dt;
      while (this.acc >= STEP) {
        this.update();
        this.acc -= STEP;
      }
    }
    this.render();
    this.raf = requestAnimationFrame(this.loop);
  };

  private update() {
    this.frame++;
    if (this.msgT > 0) this.msgT--;
    if (this.shake > 0) this.shake--;
    if (this.fadeIn > 0) this.fadeIn--;
    this.updateMotes();

    if (this.status === 'cleared') {
      this.updateParticles();
      this.updateCamera();
      return;
    }

    this.time += STEP;

    if (this.hitstop > 0) {
      this.hitstop--;
      this.updateParticles();
      return;
    }

    if (this.wonderTimer > 0) this.wonderTimer--;
    for (const f of this.flowers) if (f.cd > 0) f.cd--;
    this.tickTimers();

    // Movers: remember previous positions, then advance.
    for (const m of this.platforms) {
      m.px = m.x;
      m.py = m.y;
      m.t++;
      const off = 40 * (0.5 - 0.5 * Math.cos(m.t * 0.03));
      if (m.axis === 'x') m.x = m.ox + off;
      else m.y = m.oy + off;
    }
    for (const e of this.enemies) {
      e.px = e.x;
      e.py = e.y;
    }

    this.updateEnemies();
    this.updateThorns();
    this.carry();

    if (this.p.state === 'dead') {
      this.pressed.clear();
      this.deadTimer--;
      if (this.deadTimer <= 0) {
        this.fadeIn = 24;
        this.resetWorld();
        this.snapCam = true;
      }
    } else {
      this.updatePlayer();
    }

    this.updateCamera();
    this.updateParticles();
  }

  private tickTimers() {
    for (const [k, t] of Array.from(this.crystalGone)) {
      if (t <= 1) this.crystalGone.delete(k);
      else this.crystalGone.set(k, t - 1);
    }
    for (const [k, t] of Array.from(this.springSquash)) {
      if (t <= 1) this.springSquash.delete(k);
      else this.springSquash.set(k, t - 1);
    }
    for (const [k, t] of Array.from(this.crumbleShake)) {
      if (t <= 1) {
        this.crumbleShake.delete(k);
        this.crumbleGone.set(k, CRUMBLE_RESPAWN);
        const [tx, ty] = k.split(',').map(Number);
        this.burst(tx * TILE + 4, ty * TILE + 4, 12, this.level.theme.stoneLight, 1.4, 0.08, 1);
        this.shake = 3;
        this.shakeMag = 1;
      } else {
        this.crumbleShake.set(k, t - 1);
      }
    }
    for (const [k, t] of Array.from(this.crumbleGone)) {
      if (t <= 1) {
        if (!this.playerOverlapsTile(k)) this.crumbleGone.delete(k);
        else this.crumbleGone.set(k, 1);
      } else {
        this.crumbleGone.set(k, t - 1);
      }
    }
  }

  // Moving platforms and crushers carry the player when standing on them,
  // and push the player out if they slide into the player's body.
  private carry() {
    const p = this.p;
    if (p.state === 'dead') return;
    const movers: Solid[] = [
      ...this.platforms,
      ...this.enemies.filter((e) => e.kind === 'crusher' && !e.dead),
    ];
    for (const m of movers) {
      const dx = m.x - m.px;
      const dy = m.y - m.py;
      if (dx === 0 && dy === 0) continue;
      const standing = Math.abs(p.y + p.h - m.py) <= 1.01 && p.x + p.w > m.px && p.x < m.px + m.w;
      if (standing) {
        p.x += dx;
        p.y += dy;
      }
    }
    for (const m of this.platforms) this.depenetrate(m);
  }

  private depenetrate(m: Plat) {
    const p = this.p;
    if (p.state === 'dead' || !overlaps(p, m)) return;
    const cands = [
      { dx: m.x - (p.x + p.w), dy: 0 },
      { dx: m.x + m.w - p.x, dy: 0 },
      { dx: 0, dy: m.y - (p.y + p.h) },
      { dx: 0, dy: m.y + m.h - p.y },
    ];
    cands.sort((a, b) => Math.abs(a.dx + a.dy) - Math.abs(b.dx + b.dy));
    const best = cands[0];
    if (Math.abs(best.dx + best.dy) <= 8) {
      p.x += best.dx;
      p.y += best.dy;
    } else {
      this.killPlayer();
    }
  }

  // ----- Player -----------------------------------------------------------

  private updatePlayer() {
    const p = this.p;
    const held = this.held;
    const jumpPress = this.pressed.has('jump');
    const dashPress = this.pressed.has('dash');
    this.pressed.clear();

    if (jumpPress) p.jumpBuf = PHYS.jumpBuffer;
    else if (p.jumpBuf > 0) p.jumpBuf--;
    if (dashPress) p.dashBuf = PHYS.dashBuffer;
    else if (p.dashBuf > 0) p.dashBuf--;

    const ax = (held.has('right') ? 1 : 0) - (held.has('left') ? 1 : 0);
    const ay = (held.has('down') ? 1 : 0) - (held.has('up') ? 1 : 0);
    if (ax !== 0) p.facing = ax;
    p.prevBottom = p.y + p.h;

    if (p.state === 'dash') {
      this.updateDash();
      this.afterMove();
      return;
    }

    const onGround = this.solidAt(p.x, p.y + p.h, p.w, 1);
    p.onGround = onGround;
    if (onGround) {
      p.coyote = PHYS.coyote;
      p.dashAvail = true;
    } else if (p.coyote > 0) {
      p.coyote--;
    }

    const wallR = !onGround && this.solidAt(p.x + p.w, p.y + 2, 1, p.h - 4);
    const wallL = !onGround && this.solidAt(p.x - 1, p.y + 2, 1, p.h - 4);
    const touch = wallR ? 1 : wallL ? -1 : 0;
    p.onWall = touch !== 0;
    if (touch !== 0) {
      p.wallDir = touch;
      p.wallTimer = PHYS.wallGrace;
    } else if (p.wallTimer > 0) {
      p.wallTimer--;
    }
    const sliding = touch !== 0 && p.vy > 0 && ax === touch;

    // Dash start (dash refill from ground has already happened above).
    if (p.dashBuf > 0 && p.dashAvail) {
      let dx = ax;
      let dy = ay;
      if (dx === 0 && dy === 0) dx = p.facing;
      const len = Math.hypot(dx, dy);
      p.dirX = (dx / len) * PHYS.dashSpeed;
      p.dirY = (dy / len) * PHYS.dashSpeed;
      p.state = 'dash';
      p.dashTime = PHYS.dashTime;
      p.dashAvail = false;
      p.dashBuf = 0;
      p.jumpCut = false;
      p.trail = [];
      this.hitstop = 2;
      this.shake = 3;
      this.shakeMag = 1;
      this.sfx.play('dash');
      this.burst(p.x + p.w / 2, p.y + p.h / 2, 10, '#ffffff', 1.6, 0, 1);
      return;
    }

    // Horizontal
    if (p.lockTimer > 0) {
      p.lockTimer--;
    } else if (ax !== 0) {
      p.vx = approach(p.vx, ax * PHYS.maxRun, onGround ? PHYS.runAccel : PHYS.airAccel);
    } else {
      p.vx = approach(p.vx, 0, onGround ? PHYS.groundFriction : PHYS.airFriction);
    }

    // Vertical
    let maxFall = ay > 0 ? PHYS.fastFall : PHYS.maxFall;
    if (sliding) maxFall = PHYS.wallSlide;
    p.vy = approach(p.vy, maxFall, PHYS.gravity);

    // Jumps
    if (p.jumpBuf > 0) {
      if (onGround || p.coyote > 0) {
        p.vy = PHYS.jumpSpeed;
        p.coyote = 0;
        p.jumpBuf = 0;
        p.jumpCut = true;
        p.squash = 3;
        this.sfx.play('jump');
        this.burst(p.x + p.w / 2, p.y + p.h, 5, '#f0e6ff', 0.8, 0.02, 1);
      } else if (touch !== 0 || p.wallTimer > 0) {
        const wd = touch !== 0 ? touch : p.wallDir;
        p.vx = -wd * PHYS.wallJumpX;
        p.vy = PHYS.wallJumpY;
        p.lockTimer = PHYS.wallJumpLock;
        p.facing = -wd;
        p.jumpBuf = 0;
        p.wallTimer = 0;
        p.jumpCut = true;
        this.sfx.play('wallJump');
        this.burst(p.x + (wd > 0 ? p.w : 0), p.y + p.h / 2, 7, '#f0e6ff', 1.1, 0.02, 1);
      }
    }
    // Variable jump height: releasing jump early cuts the ascent short.
    if (p.jumpCut && !held.has('jump') && p.vy < PHYS.jumpCutSpeed) p.vy = PHYS.jumpCutSpeed;
    if (p.vy >= 0) p.jumpCut = false;

    // Move
    const vyBefore = p.vy;
    if (this.moveX(p, p.vx)) p.vx = 0;
    if (this.moveY(p, p.vy)) {
      if (vyBefore > 0) this.onLand();
      p.vy = 0;
    }
    p.moving = ax !== 0 && onGround;
    if (p.moving) p.runT++;
    if (p.squash > 0) p.squash--;

    this.afterMove();
  }

  private onLand() {
    const p = this.p;
    const ty = Math.floor(Math.round(p.y + p.h) / TILE);
    const { x0, x1 } = this.tileRange(p);
    for (let tx = x0; tx <= x1; tx++) {
      if (this.tileAt(tx, ty) === 'b') {
        p.vy = PHYS.springSpeed;
        p.jumpCut = false;
        p.coyote = 0;
        this.springSquash.set(`${tx},${ty}`, 8);
        this.sfx.play('spring');
        this.burst(tx * TILE + 4, ty * TILE, 8, '#ffd23f', 1.4, 0.05, 1);
        return;
      }
    }
    p.squash = 2;
  }

  private updateDash() {
    const p = this.p;
    p.dashTime--;
    p.trail.push({ x: p.x, y: p.y });
    if (p.trail.length > 6) p.trail.shift();
    const hx = this.moveX(p, p.dirX);
    const hy = this.moveY(p, p.dirY);
    this.breakBlocks();
    if (p.dashTime <= 0 || hx || hy) {
      p.state = 'normal';
      p.trail = [];
      p.vx = p.dirX !== 0 && !hx ? Math.sign(p.dirX) * 2.4 : 0;
      if (p.dirY < 0 && !hy) p.vy = -2.0;
      else if (p.dirY > 0 && !hy) p.vy = 2.0;
      else p.vy = 0;
      p.lockTimer = 0;
    }
  }

  private breakBlocks() {
    const p = this.p;
    const { x0, x1, y0, y1 } = this.tileRange(p);
    for (let ty = y0; ty <= y1; ty++) {
      for (let tx = x0; tx <= x1; tx++) {
        if (this.tileAt(tx, ty) === 'B') {
          this.grid[ty][tx] = '.';
          this.burst(tx * TILE + 4, ty * TILE + 4, 14, '#f2c083', 2.2, 0.1, 1);
          this.sfx.play('break');
          this.shake = 4;
          this.shakeMag = 1;
        }
      }
    }
  }

  private afterMove() {
    const p = this.p;
    if (p.state === 'dead') return;

    // Standing on crumble stone starts its countdown.
    if (this.solidAt(p.x, p.y + p.h, p.w, 1)) {
      const ty = Math.floor(Math.round(p.y + p.h) / TILE);
      const { x0, x1 } = this.tileRange(p);
      for (let tx = x0; tx <= x1; tx++) {
        const k = `${tx},${ty}`;
        if (this.tileAt(tx, ty) === 'c' && !this.crumbleGone.has(k) && !this.crumbleShake.has(k)) {
          this.crumbleShake.set(k, CRUMBLE_DELAY);
        }
      }
    }

    this.checkTiles();
    if (this.isDead()) return;
    this.checkFlowers();
    this.checkEnemyContacts();
    if (!this.isDead() && p.y > this.lh * TILE + 16) this.killPlayer();
  }

  private checkTiles() {
    const p = this.p;
    const { x0, x1, y0, y1 } = this.tileRange(p);
    for (let ty = y0; ty <= y1; ty++) {
      for (let tx = x0; tx <= x1; tx++) {
        const ch = this.tileAt(tx, ty);
        const key = `${tx},${ty}`;
        switch (ch) {
          case '^':
            if (p.y + p.h > ty * TILE + 3 && p.state !== 'dead') {
              this.killPlayer();
              return;
            }
            break;
          case 'o':
            if (!this.seedGot.has(key)) {
              this.seedGot.add(key);
              this.sfx.play('collect');
              this.burst(tx * TILE + 4, ty * TILE + 4, 14, '#ff9ee6', 1.8, 0.02, 1);
            }
            break;
          case 'd':
            if (!this.crystalGone.has(key)) {
              p.dashAvail = true;
              this.crystalGone.set(key, CRYSTAL_RESPAWN);
              this.sfx.play('crystal');
              this.burst(tx * TILE + 4, ty * TILE + 4, 12, this.level.theme.accent, 1.6, 0, 1);
            }
            break;
          case 'C':
            if (!this.checkpoint || this.checkpoint.key !== key) {
              this.checkpoint = { x: tx * TILE + 1, y: (ty + 1) * TILE - PLAYER_H, key };
              this.sfx.play('checkpoint');
              this.burst(tx * TILE + 4, ty * TILE, 12, this.level.theme.accent, 1.2, 0.02, 1);
            }
            break;
          case 'E':
            if (this.status === 'playing') {
              this.status = 'cleared';
              this.clearTime = this.time;
              this.sfx.play('clear');
              this.burst(tx * TILE + 4, ty * TILE, 40, '#ffd1e0', 3, 0.03, 1);
              p.vx = 0;
              p.vy = 0;
            }
            break;
        }
      }
    }
  }

  private checkFlowers() {
    for (const f of this.flowers) {
      if (f.cd > 0) continue;
      if (!overlaps(this.p, { x: f.tx * TILE, y: f.ty * TILE - 4, w: TILE, h: TILE + 4 })) continue;
      f.cd = FLOWER_COOLDOWN;
      this.wonderState ^= 1;
      this.wonderTimer = WONDER_DURATION;
      this.msg = QUIPS[Math.floor(Math.random() * QUIPS.length)];
      this.msgT = 260;
      this.sfx.play('flower');
      this.shake = 6;
      this.shakeMag = 2;
      const cx = f.tx * TILE + 4;
      const cy = f.ty * TILE;
      this.burst(cx, cy, 26, '#ffb3d9', 2.6, 0.03, 1);
      this.burst(cx, cy, 14, '#ffe066', 1.8, 0.03, 1);
    }
  }

  private checkEnemyContacts() {
    const p = this.p;
    const bloom = this.wonderTimer > 0;
    for (const e of this.enemies) {
      if (e.dead || e.kind === 'crusher') continue;
      if (!overlaps(p, e)) continue;
      if (p.state === 'dash') {
        this.popEnemy(e);
        p.dashAvail = true;
        this.hitstop = 3;
        this.shake = 3;
        this.shakeMag = 1;
        continue;
      }
      if (bloom) {
        this.popEnemy(e);
        p.vy = PHYS.bloomBounce;
        p.jumpCut = false;
        continue;
      }
      if (e.kind === 'puff' && p.vy > 0 && p.prevBottom <= e.y + 5) {
        this.popEnemy(e);
        p.vy = this.held.has('jump') ? PHYS.stompBounceHigh : PHYS.stompBounce;
        this.sfx.play('stomp');
        continue;
      }
      this.killPlayer();
      return;
    }
  }

  private killPlayer() {
    const p = this.p;
    if (p.state === 'dead' || this.status !== 'playing') return;
    p.state = 'dead';
    this.deadTimer = 40;
    this.deaths++;
    this.sfx.play('death');
    this.burst(p.x + 3, p.y + 5, 28, '#ff9ec0', 2.6, 0.04, 1);
    this.shake = 8;
    this.shakeMag = 3;
  }

  private popEnemy(e: Enemy) {
    e.dead = true;
    this.burst(e.x + e.w / 2, e.y + e.h / 2, 16, '#ffd1e0', 2.2, 0.04, 1);
    this.sfx.play('pop');
  }

  // ----- Enemies ----------------------------------------------------------

  private updateEnemies() {
    const p = this.p;
    const bloom = this.wonderTimer > 0;
    const pcx = p.x + p.w / 2;
    const pcy = p.y + p.h / 2;

    for (const e of this.enemies) {
      if (e.dead) continue;
      e.t++;
      switch (e.kind) {
        case 'puff': {
          e.vy = Math.min(e.vy + PHYS.gravity, 4);
          if (this.moveX(e, 0.35 * e.dir)) e.dir *= -1;
          const grounded = this.solidAt(e.x, e.y + e.h, e.w, 1);
          const ahead = this.solidAt(e.dir > 0 ? e.x + e.w : e.x - 1, e.y + e.h, 1, 1);
          if (grounded && !ahead) e.dir *= -1;
          if (this.moveY(e, e.vy)) e.vy = 0;
          break;
        }
        case 'seeker': {
          if (bloom) {
            e.state = 'idle';
            e.x += (e.ox + Math.sin(e.t * 0.03) * 6 - e.x) * 0.05;
            e.y += (e.oy + Math.cos(e.t * 0.04) * 6 - e.y) * 0.05;
            break;
          }
          if (e.state === 'idle') {
            if (e.cool > 0) e.cool--;
            e.x = e.ox;
            e.y = e.oy + Math.sin(e.t * 0.06) * 2;
            const dx = pcx - (e.x + e.w / 2);
            const dy = pcy - (e.y + e.h / 2);
            const d = Math.hypot(dx, dy);
            if (d < 80 && e.cool <= 0 && p.state !== 'dead') {
              const len = d || 1;
              e.state = 'charge';
              e.t = 0;
              e.vx = (dx / len) * 3.2;
              e.vy = (dy / len) * 3.2;
              this.sfx.play('seek');
            }
          } else if (e.state === 'charge') {
            if (this.moveX(e, e.vx)) e.vx = -e.vx;
            if (this.moveY(e, e.vy)) e.vy = -e.vy;
            if (e.t > 80) {
              e.state = 'rest';
              e.t = 0;
              e.vx = 0;
              e.vy = 0;
            }
          } else {
            e.x += (e.ox - e.x) * 0.04;
            e.y += (e.oy - e.y) * 0.04;
            if (e.t > 60) {
              e.state = 'idle';
              e.t = 0;
              e.cool = 90;
            }
          }
          break;
        }
        case 'snap': {
          const period = e.t % 150;
          e.open = !bloom && period > 105;
          if (!bloom && period === 140) {
            const ecx = e.x + e.w / 2;
            const dx = pcx - ecx;
            if (Math.abs(dx) < 150) {
              this.thorns.push({
                x: ecx,
                y: e.y + 2,
                vx: (dx === 0 ? 1 : Math.sign(dx)) * 1.6,
                vy: -2.4,
                life: 220,
              });
              this.sfx.play('thorn');
            }
          }
          break;
        }
        case 'wisp': {
          e.x = e.ox + Math.sin(e.t * 0.025) * 36;
          e.y = e.oy + Math.sin(e.t * 0.05) * 8;
          break;
        }
        case 'crusher':
          this.updateCrusher(e);
          break;
      }
    }
  }

  private crusherSees(e: Enemy) {
    const p = this.p;
    if (p.state === 'dead') return false;
    const pcx = p.x + p.w / 2;
    return pcx > e.x - 4 && pcx < e.x + e.w + 4 && p.y > e.y + e.h && p.y - (e.y + e.h) < 150;
  }

  private crushes(e: Enemy) {
    const p = this.p;
    if (p.state === 'dead') return false;
    return p.x < e.x + e.w && p.x + p.w > e.x && p.y < e.y + e.h && p.y + p.h > e.y + 3;
  }

  private updateCrusher(e: Enemy) {
    const bloom = this.wonderTimer > 0;
    switch (e.state) {
      case 'wait':
        if (!bloom && this.crusherSees(e)) {
          e.state = 'warn';
          e.t = 0;
        }
        break;
      case 'warn':
        if (e.t > 28) {
          e.state = 'fall';
          e.t = 0;
          e.vy = 0;
        }
        break;
      case 'fall': {
        e.vy = Math.min(e.vy + 0.5, 6);
        const hit = this.moveY(e, e.vy);
        if (this.crushes(e)) this.killPlayer();
        if (hit) {
          e.vy = 0;
          e.state = 'rest';
          e.t = 0;
          this.shake = 10;
          this.shakeMag = 2;
          this.burst(e.x + 8, e.y + 16, 16, '#b9bdd9', 1.8, 0.05, 1);
          this.sfx.play('crush');
        }
        break;
      }
      case 'rest':
        if (e.t > 50) {
          e.state = 'rise';
          e.t = 0;
        }
        break;
      case 'rise': {
        const blocked = this.moveY(e, -0.45);
        if (this.crushes(e)) this.killPlayer();
        if (blocked || e.y <= e.oy) {
          if (e.y < e.oy) e.y = e.oy;
          e.state = 'wait';
        }
        break;
      }
    }
  }

  private updateThorns() {
    const p = this.p;
    const bloom = this.wonderTimer > 0;
    for (let i = this.thorns.length - 1; i >= 0; i--) {
      const t = this.thorns[i];
      t.vy += 0.12;
      t.x += t.vx;
      t.y += t.vy;
      t.life--;
      if (t.life <= 0 || this.solidAt(t.x, t.y, 3, 3)) {
        this.thorns.splice(i, 1);
        this.burst(t.x, t.y, 4, '#e6ff6b', 1, 0.05, 1);
        continue;
      }
      if (p.state !== 'dead' && overlaps(p, { x: t.x, y: t.y, w: 3, h: 3 })) {
        this.thorns.splice(i, 1);
        if (p.state === 'dash' || bloom) {
          this.burst(t.x, t.y, 6, '#e6ff6b', 1.2, 0.04, 1);
          continue;
        }
        this.killPlayer();
      }
    }
  }

  // ----- Effects & camera -------------------------------------------------

  private burst(x: number, y: number, n: number, color: string, speed: number, grav = 0.04, size = 1) {
    for (let i = 0; i < n; i++) {
      const a = Math.random() * Math.PI * 2;
      const s = speed * (0.3 + Math.random() * 0.7);
      const life = 18 + Math.random() * 22;
      this.particles.push({
        x,
        y,
        vx: Math.cos(a) * s,
        vy: Math.sin(a) * s - (grav > 0 ? 0.6 : 0),
        life,
        max: life,
        color,
        size,
        grav,
      });
    }
    if (this.particles.length > 500) this.particles.splice(0, this.particles.length - 500);
  }

  private updateParticles() {
    for (const q of this.particles) {
      q.x += q.vx;
      q.y += q.vy;
      q.vy += q.grav;
      q.vx *= 0.96;
      q.life--;
    }
    this.particles = this.particles.filter((q) => q.life > 0);
  }

  private updateMotes() {
    for (const m of this.motes) {
      m.ph += 0.05;
      m.x += m.vx + (this.moteKind === 'petals' ? Math.sin(m.ph) * 0.3 : 0);
      m.y += m.vy;
      m.x = mod(m.x, VIEW_W);
      m.y = mod(m.y, VIEW_H);
    }
  }

  private updateCamera() {
    const p = this.p;
    const maxX = Math.max(0, this.lw * TILE - VIEW_W);
    const maxY = Math.max(0, this.lh * TILE - VIEW_H);
    const targetX = p.x + p.w / 2 - VIEW_W / 2 + p.facing * 22;
    const targetY = p.y + p.h / 2 - VIEW_H / 2 + 6;
    const cx = Math.max(0, Math.min(maxX, targetX));
    const cy = Math.max(0, Math.min(maxY, targetY));
    if (this.snapCam) {
      this.camX = cx;
      this.camY = cy;
      this.snapCam = false;
    } else {
      this.camX += (cx - this.camX) * 0.14;
      this.camY += (cy - this.camY) * 0.14;
    }
  }

  // ----- Rendering --------------------------------------------------------

  private drawRange(
    ctx: CanvasRenderingContext2D,
    color: string,
    base: number,
    amp: number,
    f1: number,
    f2: number,
    par: number,
    seed: number
  ) {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(0, VIEW_H);
    for (let sx = 0; sx <= VIEW_W; sx += 2) {
      const wx = sx + this.camX * par;
      const h = base + amp * Math.sin(wx * f1 + seed) + amp * 0.6 * Math.sin(wx * f2 + seed * 1.7);
      ctx.lineTo(sx, Math.round(h));
    }
    ctx.lineTo(VIEW_W, VIEW_H);
    ctx.closePath();
    ctx.fill();
  }

  private drawMotes(ctx: CanvasRenderingContext2D) {
    const th = this.level.theme;
    for (const m of this.motes) {
      const sx = Math.floor(mod(m.x - this.camX * 0.1, VIEW_W));
      const sy = Math.floor(mod(m.y - this.camY * 0.1, VIEW_H));
      if (this.moteKind === 'petals') {
        ctx.globalAlpha = 0.85;
        ctx.fillStyle = th.particle;
        ctx.fillRect(sx, sy, 2, 1);
        ctx.fillRect(sx + 1, sy + 1, 1, 1);
      } else if (this.moteKind === 'fireflies') {
        ctx.globalAlpha = 0.25 + 0.75 * Math.max(0, Math.sin(m.ph));
        ctx.fillStyle = th.accent;
        ctx.fillRect(sx, sy, 1, 1);
      } else {
        ctx.globalAlpha = 0.8;
        ctx.fillStyle = th.particle;
        ctx.fillRect(sx, sy, 1, 1);
      }
    }
    ctx.globalAlpha = 1;
  }

  private drawStone(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    tx: number,
    ty: number,
    base: string,
    light: string,
    dark: string
  ) {
    ctx.fillStyle = base;
    ctx.fillRect(x, y, TILE, TILE);
    if (!this.isSolidGlyph(this.tileAt(tx, ty - 1))) {
      ctx.fillStyle = light;
      ctx.fillRect(x, y, TILE, 1);
    }
    if (!this.isSolidGlyph(this.tileAt(tx, ty + 1))) {
      ctx.fillStyle = dark;
      ctx.fillRect(x, y + TILE - 1, TILE, 1);
    }
    const h1 = hash(tx, ty);
    const h2 = hash(ty + 7, tx + 3);
    ctx.fillStyle = light;
    ctx.fillRect(x + Math.floor(h1 * 6) + 1, y + 2 + Math.floor(h2 * 3), 1, 1);
    ctx.fillStyle = dark;
    ctx.fillRect(x + Math.floor(h2 * 6) + 1, y + 3 + Math.floor(h1 * 3), 1, 1);
    if (h1 > 0.6) ctx.fillRect(x + 1, y + 5, 2, 1);
  }

  private drawTile(ctx: CanvasRenderingContext2D, ch: string, tx: number, ty: number) {
    const th = this.level.theme;
    const x = tx * TILE;
    const y = ty * TILE;
    const key = `${tx},${ty}`;
    switch (ch) {
      case '#':
        this.drawStone(ctx, x, y, tx, ty, th.stone, th.stoneLight, th.stoneDark);
        break;
      case 'B': {
        this.drawStone(ctx, x, y, tx, ty, '#c98b4a', '#f2c083', '#7a4d26');
        ctx.fillStyle = '#7a4d26';
        ctx.fillRect(x + 1, y + 1, 1, 1);
        ctx.fillRect(x + 2, y + 2, 1, 1);
        ctx.fillRect(x + 5, y + 4, 1, 1);
        ctx.fillRect(x + 6, y + 5, 1, 1);
        ctx.fillRect(x + 3, y + 6, 1, 1);
        break;
      }
      case 'c': {
        const shaking = this.crumbleShake.has(key);
        const gone = this.crumbleGone.has(key);
        if (gone) {
          ctx.globalAlpha = 0.2;
          this.drawStone(ctx, x, y, tx, ty, th.stoneDark, th.stoneDark, th.stoneDark);
          ctx.globalAlpha = 1;
          break;
        }
        const sh = shaking ? (this.frame >> 1) & 1 : 0;
        this.drawStone(ctx, x + sh, y, tx, ty, th.stoneLight, '#c4b6d8', th.stone);
        ctx.fillStyle = th.stoneDark;
        ctx.fillRect(x + 2 + sh, y + 1, 1, 3);
        ctx.fillRect(x + 3 + sh, y + 4, 1, 2);
        ctx.fillRect(x + 5 + sh, y + 2, 1, 4);
        break;
      }
      case 'P':
      case 'Q': {
        const solid = ch === 'P' ? this.wonderState === 0 : this.wonderState === 1;
        const col = ch === 'P' ? '#ff8fb8' : '#7fd8ff';
        const dark = ch === 'P' ? '#b8457a' : '#3a80b8';
        if (solid) {
          ctx.fillStyle = col;
          ctx.fillRect(x, y, TILE, TILE);
          ctx.fillStyle = dark;
          for (let i = 0; i < TILE; i += 4) ctx.fillRect(x + i, y + 4, 2, 2);
          ctx.fillRect(x, y + TILE - 1, TILE, 1);
          ctx.fillStyle = '#ffffff';
          ctx.fillRect(x, y, TILE, 1);
        } else {
          ctx.globalAlpha = 0.45 + 0.15 * Math.sin(this.frame * 0.1 + tx);
          ctx.fillStyle = col;
          ctx.fillRect(x, y, TILE, 1);
          ctx.fillRect(x, y + TILE - 1, TILE, 1);
          ctx.fillRect(x, y, 1, TILE);
          ctx.fillRect(x + TILE - 1, y, 1, TILE);
          ctx.globalAlpha = 1;
        }
        break;
      }
      case 'b': {
        const sq = this.springSquash.get(key) ?? 0;
        const dy = sq > 5 ? 2 : sq > 0 ? 1 : 0;
        ctx.fillStyle = th.stoneDark;
        ctx.fillRect(x, y + 4, TILE, 4);
        ctx.fillStyle = '#fff3b0';
        ctx.fillRect(x + 2, y + 3 + dy, 4, 1);
        ctx.fillStyle = '#ffd23f';
        ctx.fillRect(x, y + dy, TILE, 3);
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(x + 2, y + dy + 1, 1, 1);
        ctx.fillRect(x + 5, y + dy + 1, 1, 1);
        ctx.fillStyle = '#c8861a';
        ctx.fillRect(x, y + dy + 2, TILE, 1);
        break;
      }
      case '^': {
        const hs = [3, 6, 6, 3];
        for (let c = 0; c < TILE; c++) {
          const hgt = hs[c % 4];
          ctx.fillStyle = '#e4ecff';
          ctx.fillRect(x + c, y + TILE - hgt, 1, hgt);
          ctx.fillStyle = '#6a7fb0';
          ctx.fillRect(x + c, y + TILE - 1, 1, 1);
        }
        break;
      }
      case 'd': {
        if (this.crystalGone.has(key)) break;
        ctx.globalAlpha = 0.85 + 0.15 * Math.sin(this.frame * 0.12 + tx);
        drawRows(ctx, CRYSTAL_ROWS, { ...CRYSTAL_PAL_BASE, '#': th.accent }, x, y);
        ctx.globalAlpha = 1;
        break;
      }
      case 'o': {
        if (this.seedGot.has(key)) break;
        const bob = Math.round(Math.sin(this.frame * 0.08 + tx) * 1);
        drawRows(ctx, SEED_ROWS, SEED_PAL, x + 2, y + 2 + bob);
        break;
      }
      case 'w': {
        const f = this.flowers.find((q) => q.tx === tx && q.ty === ty);
        const ready = !f || f.cd === 0;
        const petal = ready ? '#ffb3d9' : '#6f5f86';
        const core = ready ? '#ffe066' : '#8a7aa6';
        ctx.fillStyle = '#3fa86a';
        ctx.fillRect(x + 4, y - 1, 1, 10);
        ctx.fillRect(x + 2, y + 3, 2, 1);
        ctx.fillRect(x + 5, y + 5, 2, 1);
        const sway = Math.round(Math.sin(this.frame * 0.05 + tx) * 0.6);
        drawFlowerHead(ctx, x + 4 + sway, y - 2, petal, core);
        break;
      }
      case 'C': {
        const active = this.checkpoint?.key === key;
        ctx.fillStyle = '#2b2040';
        ctx.fillRect(x + 3, y - 10, 1, 18);
        ctx.fillStyle = active ? th.accent : '#8a7aa6';
        ctx.fillRect(x + 4, y - 10, 4, 3);
        ctx.fillRect(x + 4, y - 7, 3, 1);
        if (active) {
          ctx.globalAlpha = 0.4 + 0.2 * Math.sin(this.frame * 0.15);
          ctx.fillRect(x + 3, y - 12, 6, 1);
          ctx.globalAlpha = 1;
        }
        break;
      }
      case 'E': {
        ctx.fillStyle = '#2b2040';
        ctx.fillRect(x + 3, y - 22, 1, 30);
        for (let i = 0; i < 12; i++) {
          ctx.fillStyle = i % 2 ? '#ff8fd0' : '#ffb3d9';
          ctx.fillRect(x + 4 + i, y - 22 + Math.round(Math.sin(this.frame * 0.1 + i * 0.6)), 1, 6);
        }
        const sp = (this.frame >> 3) % 4;
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(x - 4 + sp, y - 26, 1, 1);
        ctx.fillRect(x + 14 - sp, y - 14, 1, 1);
        break;
      }
    }
  }

  private drawEnemy(ctx: CanvasRenderingContext2D, e: Enemy) {
    const bloom = this.wonderTimer > 0;
    const p = this.p;
    switch (e.kind) {
      case 'puff':
        drawRows(
          ctx,
          PUFF_ROWS,
          bloom ? PUFF_BLOOM_PAL : PUFF_PAL,
          Math.round(e.x),
          Math.round(e.y),
          e.dir < 0
        );
        break;
      case 'snap': {
        const pal = bloom ? { ...SNAP_PAL, G: '#ff9fd8', g: '#b8407f' } : SNAP_PAL;
        drawRows(ctx, e.open ? SNAP_OPEN : SNAP_CLOSED, pal, Math.round(e.x), Math.round(e.y));
        break;
      }
      case 'seeker': {
        const cx = e.x + 6;
        const cy = e.y + 6;
        const ang = Math.atan2(p.y + p.h / 2 - cy, p.x + p.w / 2 - cx);
        fillCircle(ctx, cx, cy, 6, bloom ? '#ff8fd0' : '#15152a');
        fillCircle(ctx, cx, cy, 5, bloom ? '#ffc2e6' : '#3b3b5c');
        fillCircle(ctx, cx, cy, 2.8, '#f4f4ff');
        const eyeCol =
          bloom ? '#7a1f58' : e.state === 'charge' ? '#ff3b5c' : e.state === 'rest' ? '#8888aa' : '#15152a';
        fillCircle(ctx, cx + Math.cos(ang) * 1.1, cy + Math.sin(ang) * 1.1, 1.3, eyeCol);
        break;
      }
      case 'wisp': {
        const cx = e.x + 4;
        const cy = e.y + 4;
        const flap = Math.sin(e.t * 0.4);
        ctx.fillStyle = bloom ? '#ffd1f0' : '#e8fff8';
        for (let i = 1; i <= 4; i++) {
          const wy = cy - Math.round(flap * i * 0.7);
          ctx.fillRect(cx - 2 - i, wy, 1, 1);
          ctx.fillRect(cx + 1 + i, wy, 1, 1);
        }
        fillCircle(ctx, cx, cy, 2.4, bloom ? '#ffd1f0' : '#7fffd4');
        fillCircle(ctx, cx, cy, 1, '#ffffff');
        break;
      }
      case 'crusher': {
        const sh = e.state === 'warn' ? (this.frame & 1) * 2 - 1 : 0;
        const x = Math.round(e.x) + sh;
        const y = Math.round(e.y);
        const angry = e.state === 'warn' || e.state === 'fall';
        ctx.fillStyle = '#2a2c40';
        ctx.fillRect(x, y, 16, 16);
        ctx.fillStyle = bloom ? '#ffb3d9' : '#6c6f8c';
        ctx.fillRect(x + 1, y + 1, 14, 14);
        ctx.fillStyle = '#8a8fb0';
        ctx.fillRect(x + 1, y + 1, 14, 2);
        ctx.fillStyle = '#4a4d68';
        ctx.fillRect(x + 1, y + 13, 14, 2);
        ctx.fillStyle = angry ? '#ff3b5c' : '#2a2c40';
        ctx.fillRect(x + 4, y + 5, 2, 2);
        ctx.fillRect(x + 10, y + 5, 2, 2);
        ctx.fillStyle = '#2a2c40';
        ctx.fillRect(x + 5, y + 10, 6, 2);
        ctx.fillStyle = '#e8e8ff';
        ctx.fillRect(x + 6, y + 10, 1, 1);
        ctx.fillRect(x + 9, y + 10, 1, 1);
        break;
      }
    }
  }

  private drawPlayer(ctx: CanvasRenderingContext2D) {
    const p = this.p;
    if (p.state === 'dead') return;
    const hair = p.dashAvail ? '#ff4d5e' : '#7ad8ff';
    const pal = playerPalette(hair);

    if (p.state === 'dash') {
      const ghost: Palette = { H: '#ff8fd0', S: '#ffb8e0', E: '#ff8fd0', B: '#ff8fd0', D: '#ff8fd0' };
      p.trail.forEach((t, i) => {
        ctx.globalAlpha = ((i + 1) / (p.trail.length + 1)) * 0.4;
        drawRows(ctx, PLAYER_POSES.stand, ghost, Math.round(t.x) - 1, Math.round(t.y));
      });
      ctx.globalAlpha = 1;
    }

    let pose = PLAYER_POSES.stand;
    let flip = p.facing < 0;
    if (p.state === 'dash') {
      pose = PLAYER_POSES.air;
    } else if (!p.onGround) {
      if (p.onWall && p.vy > 0) {
        pose = PLAYER_POSES.slide;
        flip = p.wallDir < 0;
      } else {
        pose = PLAYER_POSES.air;
      }
    } else if (p.moving) {
      pose = (p.runT >> 3) & 1 ? PLAYER_POSES.runA : PLAYER_POSES.runB;
    }
    const sq = p.squash > 0 ? 1 : 0;
    drawRows(ctx, pose, pal, Math.round(p.x) - 1, Math.round(p.y) + sq, flip);
  }

  private render() {
    const ctx = this.ctx;
    const th = this.level.theme;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.globalAlpha = 1;
    ctx.drawImage(this.sky, 0, 0);
    this.drawRange(ctx, th.far, 120, 10, 0.021, 0.05, 0.12, 1.3);
    this.drawRange(ctx, th.mid, 138, 9, 0.034, 0.08, 0.25, 4.1);
    this.drawRange(ctx, th.near, 158, 6, 0.05, 0.11, 0.45, 2.2);
    this.drawMotes(ctx);

    const cx = Math.round(this.camX);
    const cy = Math.round(this.camY);
    let sx = 0;
    let sy = 0;
    if (this.shake > 0) {
      sx = Math.round((Math.random() * 2 - 1) * this.shakeMag);
      sy = Math.round((Math.random() * 2 - 1) * this.shakeMag);
    }
    ctx.setTransform(1, 0, 0, 1, -cx + sx, -cy + sy);

    const tx0 = Math.max(0, Math.floor(this.camX / TILE) - 1);
    const tx1 = Math.min(this.lw - 1, Math.floor((this.camX + VIEW_W) / TILE) + 1);
    const ty0 = Math.max(0, Math.floor(this.camY / TILE) - 1);
    const ty1 = Math.min(this.lh - 1, Math.floor((this.camY + VIEW_H) / TILE) + 1);
    for (let ty = ty0; ty <= ty1; ty++) {
      for (let tx = tx0; tx <= tx1; tx++) {
        const ch = this.grid[ty][tx];
        if (ch !== '.') this.drawTile(ctx, ch, tx, ty);
      }
    }

    // Moving platforms
    for (const m of this.platforms) {
      const x = Math.round(m.x);
      const y = Math.round(m.y);
      ctx.fillStyle = th.stone;
      ctx.fillRect(x, y, m.w, m.h);
      ctx.fillStyle = th.stoneLight;
      ctx.fillRect(x, y, m.w, 2);
      ctx.fillStyle = th.stoneDark;
      ctx.fillRect(x, y + m.h - 1, m.w, 1);
      ctx.fillStyle = th.accent;
      ctx.fillRect(x + 4, y + 3, 2, 2);
      ctx.fillRect(x + 12, y + 3, 2, 2);
      ctx.fillRect(x + 20, y + 3, 2, 2);
    }

    for (const e of this.enemies) {
      if (!e.dead) this.drawEnemy(ctx, e);
    }

    for (const t of this.thorns) {
      ctx.fillStyle = '#e6ff6b';
      ctx.fillRect(Math.round(t.x) + 1, Math.round(t.y), 1, 3);
      ctx.fillRect(Math.round(t.x), Math.round(t.y) + 1, 3, 1);
    }

    this.drawPlayer(ctx);

    for (const q of this.particles) {
      ctx.globalAlpha = Math.max(0, q.life / q.max);
      ctx.fillStyle = q.color;
      ctx.fillRect(Math.round(q.x), Math.round(q.y), q.size, q.size);
    }
    ctx.globalAlpha = 1;

    // Screen-space overlays
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    if (this.wonderTimer > 0) {
      const a = Math.min(1, this.wonderTimer / 60);
      ctx.fillStyle = `rgba(255,120,200,${0.05 * a})`;
      ctx.fillRect(0, 0, VIEW_W, VIEW_H);
      ctx.strokeStyle = `hsla(${(this.frame * 3) % 360},100%,72%,${0.9 * a})`;
      ctx.lineWidth = 2;
      ctx.strokeRect(1, 1, VIEW_W - 2, VIEW_H - 2);
    }
    const fade =
      this.p.state === 'dead'
        ? Math.min(1, (40 - this.deadTimer) / 18)
        : this.fadeIn > 0
          ? Math.min(1, this.fadeIn / 24)
          : 0;
    if (fade > 0) {
      ctx.globalAlpha = fade;
      ctx.fillStyle = '#120a1f';
      ctx.fillRect(0, 0, VIEW_W, VIEW_H);
      ctx.globalAlpha = 1;
    }
  }
}
