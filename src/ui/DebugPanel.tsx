import { useEffect, useReducer, useRef, useState, type ReactNode } from 'react';
import { CAM, CAM_DEFAULTS, PHYS, PHYS_DEFAULTS, RARITY_INFO, RARITY_ORDER, type Rarity } from '../game/constants';
import type { DebugFlags, DebugInfo, Game } from '../game/engine';
import type { EliteAffix, EnemyKind } from '../game/levels';
import { EQUIP_SLOTS, type EquipSlot } from '../game/rpg';
import { fs, u, C } from './ui';

// ---------------------------------------------------------------------------
// Debug / cheat menu. Toggle with ` (backquote) or F2, or from the pause menu.
// It never pauses the game, so movement and camera sliders can be felt live.
// ---------------------------------------------------------------------------

type Tab = 'cheats' | 'items' | 'world' | 'tune';

const TABS: { id: Tab; label: string }[] = [
  { id: 'cheats', label: 'CHEATS' },
  { id: 'items', label: 'LOOT' },
  { id: 'world', label: 'WORLD' },
  { id: 'tune', label: 'FEEL' },
];

const ENEMY_KINDS: EnemyKind[] = ['slime', 'bat', 'spider', 'skeleton', 'necro', 'golem'];
const ELITES: (EliteAffix | 'none')[] = ['none', 'blazing', 'frenzied', 'vampiric', 'gilded'];

const GREEN = '#63e683';
const LINE = '#2f2742';

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div style={{ marginBottom: u(3) }}>
      <div
        style={{
          fontSize: fs(2),
          color: C.amber,
          borderBottom: `${u(0.5)} solid ${LINE}`,
          paddingBottom: u(0.8),
          marginBottom: u(1.6),
        }}
      >
        {title}
      </div>
      {children}
    </div>
  );
}

function Chip({
  children,
  onClick,
  active = false,
  color = '#8c7aa8',
  title,
  wide = false,
}: {
  children: ReactNode;
  onClick: () => void;
  active?: boolean;
  color?: string;
  title?: string;
  wide?: boolean;
}) {
  return (
    <button
      type="button"
      title={title}
      onClick={onClick}
      className="pixel cursor-pointer select-none hover:brightness-125 active:translate-y-[1px]"
      style={{
        fontSize: fs(2),
        padding: `${u(0.9)} ${u(1.8)}`,
        background: active ? color : '#241c33',
        color: active ? '#0d0a14' : '#e8dff5',
        border: `${u(0.5)} solid ${active ? '#ffffff55' : color}`,
        whiteSpace: 'nowrap',
        lineHeight: 1.1,
        flex: wide ? '1 1 100%' : undefined,
      }}
    >
      {children}
    </button>
  );
}

function Row({ children }: { children: ReactNode }) {
  return (
    <div className="flex flex-wrap" style={{ gap: u(1.2), marginBottom: u(1.2) }}>
      {children}
    </div>
  );
}

function Toggle({ label, on, onChange, hint }: { label: string; on: boolean; onChange: (v: boolean) => void; hint?: string }) {
  return (
    <button
      type="button"
      onClick={() => onChange(!on)}
      className="pixel flex w-full cursor-pointer select-none items-center justify-between hover:brightness-125"
      style={{
        fontSize: fs(2),
        padding: `${u(0.9)} ${u(1.4)}`,
        marginBottom: u(0.8),
        background: on ? '#14281c' : '#1a1428',
        border: `${u(0.5)} solid ${on ? GREEN : LINE}`,
        color: on ? '#d6ffe2' : C.dim,
        textAlign: 'left',
      }}
    >
      <span className="flex flex-col" style={{ gap: u(0.4) }}>
        <span>{label}</span>
        {hint && <span style={{ fontSize: fs(2), color: C.faint }}>{hint}</span>}
      </span>
      <span
        style={{
          width: u(9),
          textAlign: 'center',
          padding: `${u(0.4)} 0`,
          background: on ? GREEN : '#3a3250',
          color: on ? '#06200f' : '#a89ec4',
        }}
      >
        {on ? 'ON' : 'OFF'}
      </span>
    </button>
  );
}

/** Pixel slider driven by pointer events (never takes keyboard focus, so it can't eat game keys). */
function Slider({
  label,
  value,
  min,
  max,
  step,
  def,
  onChange,
  digits = 2,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  def: number;
  onChange: (v: number) => void;
  digits?: number;
}) {
  const track = useRef<HTMLDivElement>(null);
  const setFromX = (clientX: number) => {
    const r = track.current?.getBoundingClientRect();
    if (!r || r.width <= 0) return;
    const f = Math.min(1, Math.max(0, (clientX - r.left) / r.width));
    const raw = min + f * (max - min);
    const snapped = Math.round(raw / step) * step;
    onChange(Number(Math.min(max, Math.max(min, snapped)).toFixed(4)));
  };
  const pct = ((value - min) / (max - min)) * 100;
  const changed = Math.abs(value - def) > 1e-6;
  return (
    <div style={{ marginBottom: u(1.8) }}>
      <div className="flex items-center justify-between" style={{ fontSize: fs(2), marginBottom: u(0.6) }}>
        <span style={{ color: changed ? C.gold : C.dim }}>{label}</span>
        <span className="flex items-center" style={{ gap: u(1.2), color: C.text }}>
          {value.toFixed(digits)}
          <span
            title="Reset to default"
            onClick={() => onChange(def)}
            className="cursor-pointer hover:brightness-150"
            style={{ color: changed ? C.amber : C.faint, fontSize: fs(1.8) }}
          >
            [R]
          </span>
        </span>
      </div>
      <div
        ref={track}
        onPointerDown={(e) => {
          (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
          setFromX(e.clientX);
        }}
        onPointerMove={(e) => {
          if (e.buttons & 1) setFromX(e.clientX);
        }}
        className="relative cursor-pointer select-none"
        style={{ height: u(3.6), background: '#0b0812', border: `${u(0.5)} solid #594b78`, touchAction: 'none' }}
      >
        <div style={{ position: 'absolute', inset: 0, width: `${pct}%`, background: changed ? '#7a5a1c' : '#2f4a7a' }} />
        <div
          style={{
            position: 'absolute',
            top: u(-0.6),
            bottom: u(-0.6),
            left: `calc(${pct}% - ${u(0.8)})`,
            width: u(1.6),
            background: changed ? C.gold : '#cfd8eb',
          }}
        />
      </div>
    </div>
  );
}

function fmt(n: number, d = 1) {
  return (Math.abs(n) < 0.005 ? 0 : n).toFixed(d);
}

export function DebugPanel({
  game,
  onClose,
  onRefresh,
  onDepth,
  depth,
}: {
  game: Game;
  onClose: () => void;
  onRefresh: () => void;
  onDepth: (d: number) => void;
  depth: number;
}) {
  const [tab, setTab] = useState<Tab>('cheats');
  const [dockLeft, setDockLeft] = useState(false);
  const [info, setInfo] = useState<DebugInfo>(() => game.getDebugInfo());
  const [, force] = useReducer((n: number) => n + 1, 0);

  const [rarity, setRarity] = useState<Rarity>('epic');
  const [slot, setSlot] = useState<EquipSlot | 'any'>('any');
  const [kind, setKind] = useState<EnemyKind>('slime');
  const [elite, setElite] = useState<EliteAffix | 'none'>('none');
  const [boss, setBoss] = useState(false);
  const [target, setTarget] = useState(Math.max(1, depth));

  useEffect(() => {
    const id = window.setInterval(() => setInfo(game.getDebugInfo()), 120);
    return () => window.clearInterval(id);
  }, [game]);

  const flags = game.debug;
  const setFlag = <K extends keyof DebugFlags>(k: K, v: DebugFlags[K]) => {
    game.setDebug({ [k]: v } as Partial<DebugFlags>);
    force();
  };
  const act = (fn: () => void) => () => {
    fn();
    onRefresh();
    force();
  };

  const phys = (key: keyof typeof PHYS, label: string, min: number, max: number, step: number, digits = 2) => (
    <Slider
      key={key}
      label={label}
      value={PHYS[key]}
      min={min}
      max={max}
      step={step}
      def={PHYS_DEFAULTS[key]}
      digits={digits}
      onChange={(v) => {
        PHYS[key] = v;
        force();
      }}
    />
  );
  const cam = (key: keyof typeof CAM, label: string, min: number, max: number, step: number, digits = 2) => (
    <Slider
      key={key}
      label={label}
      value={CAM[key]}
      min={min}
      max={max}
      step={step}
      def={CAM_DEFAULTS[key]}
      digits={digits}
      onChange={(v) => {
        CAM[key] = v;
        force();
      }}
    />
  );

  return (
    <div
      className="pixel pointer-events-auto absolute flex flex-col"
      onContextMenu={(e) => e.preventDefault()}
      style={{
        top: u(4),
        bottom: u(4),
        [dockLeft ? 'left' : 'right']: u(4),
        width: u(112),
        background: 'rgba(12, 9, 20, 0.95)',
        border: `${u(1)} solid #b45cff`,
        boxShadow: `0 ${u(1.5)} 0 #050308`,
        color: C.text,
        padding: u(3),
        zIndex: 40,
      }}
    >
      {/* header */}
      <div className="flex items-center justify-between" style={{ marginBottom: u(2) }}>
        <span style={{ fontSize: fs(3.2), color: '#d9a8ff' }}>DEBUG MENU</span>
        <span className="flex" style={{ gap: u(1.2) }}>
          <Chip onClick={() => setDockLeft((v) => !v)} title="Move panel to the other side">
            {dockLeft ? '>' : '<'}
          </Chip>
          <Chip onClick={onClose} color="#ff4d6a">
            X
          </Chip>
        </span>
      </div>

      {/* tabs */}
      <div className="flex" style={{ gap: u(1), marginBottom: u(2.5) }}>
        {TABS.map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id)}
            className="pixel flex-1 cursor-pointer select-none hover:brightness-125"
            style={{
              fontSize: fs(2),
              padding: `${u(1)} 0`,
              background: tab === t.id ? '#b45cff' : '#1c1630',
              color: tab === t.id ? '#12061f' : C.dim,
              border: `${u(0.5)} solid ${tab === t.id ? '#e6c8ff' : LINE}`,
            }}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* body */}
      <div className="pixel-scroll flex-1 overflow-y-auto" style={{ paddingRight: u(1.2) }}>
        {tab === 'cheats' && (
          <>
            <Section title="TOGGLES">
              <Toggle label="GOD MODE" hint="Take no damage" on={flags.god} onChange={(v) => setFlag('god', v)} />
              <Toggle
                label="INFINITE SUPPLIES"
                hint="Torches, flasks & dashes never run out"
                on={flags.infinite}
                onChange={(v) => setFlag('infinite', v)}
              />
              <Toggle label="ONE-HIT KILLS" on={flags.oneHit} onChange={(v) => setFlag('oneHit', v)} />
              <Toggle label="FREEZE ENEMIES" on={flags.freezeEnemies} onChange={(v) => setFlag('freezeEnemies', v)} />
              <Toggle
                label="FLY / NOCLIP"
                hint="Arrows to glide, DASH key to go fast"
                on={flags.fly}
                onChange={(v) => setFlag('fly', v)}
              />
              <Toggle
                label="CLICK TO TELEPORT"
                hint="Left-click anywhere in the world"
                on={flags.clickTeleport}
                onChange={(v) => setFlag('clickTeleport', v)}
              />
            </Section>
            <Section title="HERO">
              <Row>
                <Chip onClick={act(() => game.debugRefill())} color={GREEN}>
                  FULL HEAL + REFILL
                </Chip>
              </Row>
              <Row>
                <Chip onClick={act(() => game.debugLevelUp(1))}>+1 LEVEL</Chip>
                <Chip onClick={act(() => game.debugLevelUp(5))}>+5 LEVELS</Chip>
              </Row>
              <Row>
                <Chip onClick={act(() => game.debugAddSkillPoints(1))}>+1 SKILL PT</Chip>
                <Chip onClick={act(() => game.debugAddSkillPoints(10))}>+10 SKILL PTS</Chip>
              </Row>
              <Row>
                <Chip onClick={act(() => game.debugMaxSkills())} color="#cf6eff">
                  MAX ALL SKILLS
                </Chip>
              </Row>
            </Section>
            <Section title="RESOURCES">
              <Row>
                <Chip onClick={act(() => game.debugAddGold(100))} color="#ffe066">
                  +100G
                </Chip>
                <Chip onClick={act(() => game.debugAddGold(1000))} color="#ffe066">
                  +1K G
                </Chip>
                <Chip onClick={act(() => game.debugAddGold(10000))} color="#ffe066">
                  +10K G
                </Chip>
              </Row>
              <Row>
                <Chip onClick={act(() => game.debugAddMaterials(10))} color="#5ceeff">
                  +10 EACH ORE
                </Chip>
                <Chip onClick={act(() => game.debugAddMaterials(100))} color="#5ceeff">
                  +100 EACH
                </Chip>
              </Row>
              <Row>
                <Chip onClick={act(() => game.debugSetTorches(99))} color="#ffb85c">
                  99 TORCHES
                </Chip>
                <Chip onClick={act(() => game.debugDropGold(12))} color="#ffe066">
                  COIN SHOWER
                </Chip>
              </Row>
            </Section>
          </>
        )}

        {tab === 'items' && (
          <>
            <Section title="RARITY">
              <Row>
                {RARITY_ORDER.map((r) => (
                  <Chip key={r} active={rarity === r} color={RARITY_INFO[r].color} onClick={() => setRarity(r)}>
                    {RARITY_INFO[r].label.toUpperCase()}
                  </Chip>
                ))}
              </Row>
            </Section>
            <Section title="SLOT">
              <Row>
                <Chip active={slot === 'any'} onClick={() => setSlot('any')}>
                  ANY
                </Chip>
                {EQUIP_SLOTS.map((s) => (
                  <Chip key={s.slot} active={slot === s.slot} onClick={() => setSlot(s.slot)}>
                    {s.label.toUpperCase()}
                  </Chip>
                ))}
              </Row>
            </Section>
            <Section title="GIVE TO BAG">
              <Row>
                {[1, 5, 10].map((n) => (
                  <Chip
                    key={n}
                    color={GREEN}
                    onClick={act(() => game.debugGiveItem(rarity, slot === 'any' ? undefined : slot, n))}
                  >
                    GIVE x{n}
                  </Chip>
                ))}
              </Row>
              <div style={{ fontSize: fs(2), color: C.faint, marginTop: u(1) }}>
                Item level follows the deepest floor reached. Open the bag with TAB.
              </div>
            </Section>
          </>
        )}

        {tab === 'world' && (
          <>
            <Section title={`TRAVEL (NOW: DEPTH ${depth})`}>
              <Row>
                <Chip onClick={() => setTarget((t) => Math.max(0, t - 1))}>-</Chip>
                <span style={{ fontSize: fs(2.6), padding: `${u(0.6)} ${u(2)}`, color: C.gold }}>DEPTH {target}</span>
                <Chip onClick={() => setTarget((t) => t + 1)}>+</Chip>
                <Chip color={GREEN} onClick={() => onDepth(target)}>
                  GO
                </Chip>
              </Row>
              <Row>
                <Chip onClick={() => onDepth(0)}>CAMP</Chip>
                <Chip onClick={act(() => game.debugTeleportToSpawn())}>TO SPAWN</Chip>
                <Chip onClick={act(() => game.debugRevealMap())} color="#5ceeff">
                  REVEAL MAP
                </Chip>
              </Row>
            </Section>
            <Section title="SPAWN ENEMY">
              <Row>
                {ENEMY_KINDS.map((k) => (
                  <Chip key={k} active={kind === k} color="#ff4d6a" onClick={() => setKind(k)}>
                    {k.toUpperCase()}
                  </Chip>
                ))}
              </Row>
              <Row>
                {ELITES.map((e) => (
                  <Chip key={e} active={elite === e} color="#ffd23f" onClick={() => setElite(e)}>
                    {e.toUpperCase()}
                  </Chip>
                ))}
              </Row>
              <Row>
                <Chip active={boss} color="#ff4d6a" onClick={() => setBoss((b) => !b)}>
                  BOSS
                </Chip>
                <Chip color={GREEN} onClick={act(() => game.debugSpawnEnemy(kind, elite === 'none' ? undefined : elite, boss))}>
                  SPAWN
                </Chip>
                <Chip color="#ff4d6a" onClick={act(() => game.debugKillAll())}>
                  KILL ALL
                </Chip>
              </Row>
            </Section>
            <Section title="TIME">
              <Slider
                label="GAME SPEED"
                value={flags.timeScale}
                min={0.1}
                max={3}
                step={0.1}
                def={1}
                onChange={(v) => setFlag('timeScale', v)}
              />
              <Toggle
                label="FREEZE TIME"
                hint="Use STEP to advance frame by frame"
                on={flags.freeze}
                onChange={(v) => setFlag('freeze', v)}
              />
              <Row>
                <Chip onClick={() => game.debugStep(1)}>STEP 1</Chip>
                <Chip onClick={() => game.debugStep(5)}>STEP 5</Chip>
                <Chip onClick={() => game.debugStep(30)}>STEP 30</Chip>
              </Row>
            </Section>
            <Section title="OVERLAYS">
              <Toggle label="HITBOXES" on={flags.hitboxes} onChange={(v) => setFlag('hitboxes', v)} />
              <Toggle label="ON-SCREEN STATS" on={flags.overlay} onChange={(v) => setFlag('overlay', v)} />
            </Section>
          </>
        )}

        {tab === 'tune' && (
          <>
            <div style={{ fontSize: fs(1.8), color: C.faint, marginBottom: u(2.5), lineHeight: 1.5 }}>
              Live tuning. Changes apply instantly; gold values differ from the defaults. Not saved on reload.
            </div>
            <Section title="RUNNING">
              {phys('maxRun', 'MAX RUN SPEED', 0.8, 3.2, 0.04)}
              {phys('runAccel', 'GROUND ACCEL', 0.15, 2, 0.02)}
              {phys('groundFriction', 'GROUND BRAKE', 0.1, 2, 0.02)}
              {phys('turnBoost', 'TURN-AROUND BOOST', 1, 3.5, 0.05)}
            </Section>
            <Section title="AIR">
              {phys('airAccel', 'AIR ACCEL', 0.1, 1.5, 0.02)}
              {phys('airFriction', 'AIR DRAG', 0, 0.8, 0.01)}
              {phys('jumpSpeed', 'JUMP SPEED', -7, -2.5, 0.05)}
              {phys('fallGravityMult', 'FALL GRAVITY x', 1, 3, 0.05)}
              {phys('apexHang', 'APEX HANG GRAVITY', 0.3, 1.2, 0.02)}
              {phys('maxFall', 'MAX FALL SPEED', 2, 8, 0.1)}
              {phys('coyote', 'COYOTE FRAMES', 0, 14, 1, 0)}
              {phys('jumpBuffer', 'JUMP BUFFER FRAMES', 0, 14, 1, 0)}
            </Section>
            <Section title="CAMERA">
              {cam('lookRate', 'LOOKAHEAD EASE', 0.02, 0.6, 0.01)}
              {cam('followBaseX', 'FOLLOW X', 0.03, 0.6, 0.01)}
              {cam('followBaseY', 'FOLLOW Y', 0.03, 0.6, 0.01)}
              {cam('maxLagX', 'MAX LAG X (PX)', 0, 40, 1, 0)}
              {cam('maxLagY', 'MAX LAG Y (PX)', 0, 40, 1, 0)}
              {cam('groundDeadzone', 'GROUND DEADZONE', 0, 30, 1, 0)}
            </Section>
            <Row>
              <Chip
                wide
                color="#ffb85c"
                onClick={() => {
                  Object.assign(PHYS, PHYS_DEFAULTS);
                  Object.assign(CAM, CAM_DEFAULTS);
                  force();
                }}
              >
                RESET ALL TO DEFAULTS
              </Chip>
            </Row>
          </>
        )}
      </div>

      {/* live readout */}
      <div
        style={{
          marginTop: u(2),
          paddingTop: u(1.6),
          borderTop: `${u(0.5)} solid ${LINE}`,
          fontSize: fs(1.8),
          color: C.dim,
          lineHeight: 1.45,
        }}
      >
        <div className="flex justify-between">
          <span>
            FPS <b style={{ color: info.fps >= 55 ? GREEN : C.red, fontWeight: 400 }}>{info.fps}</b>{' '}
            <span style={{ color: C.dim }}>({info.frameMs.toFixed(1)}ms)</span>
          </span>
          <span>
            POS {fmt(info.x, 0)},{fmt(info.y, 0)}
          </span>
          <span>
            VEL {fmt(info.vx, 2)},{fmt(info.vy, 2)}
          </span>
        </div>
        <div className="flex justify-between">
          <span>
            {info.state.toUpperCase()}
            {info.onGround ? ' GND' : ''}
            {info.onWall ? ' WALL' : ''}
          </span>
          <span>
            CAM {fmt(info.camX, 0)},{fmt(info.camY, 0)}
          </span>
          <span>
            E{info.enemies} D{info.drops} P{info.particles}
          </span>
        </div>
      </div>
    </div>
  );
}
