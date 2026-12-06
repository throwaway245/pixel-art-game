import { useEffect, useRef, useState } from 'react';
import type { Game, HudState } from '../game/engine';
import { ACTIONS, codeLabel, getBindings, resetBindings, setBinding, type Action } from '../game/input';
import { getBiomeForDepth } from '../game/levels';
import {
  getGearPowerRating,
  getMaxMineDifficulty,
  getMineDifficulty,
  MINE_DIFFICULTIES,
  type DerivedStats,
  type MineDifficultyId,
  type RpgState,
} from '../game/rpg';
import type { Settings } from '../game/settings';
import { Bar, Btn, C, INSET, KeyCap, MODAL, ModalHeader, PixelIcon, fs, u } from './ui';

// ---------------------------------------------------------------------------
// Mine Lift — fast travel between unlocked depths
// ---------------------------------------------------------------------------

export function LiftModal({
  rpg,
  currentDepth,
  onSelect,
  onClose,
}: {
  rpg: RpgState;
  currentDepth: number;
  onSelect: (d: number) => void;
  onClose: () => void;
}) {
  const maxUnlocked = Math.max(1, rpg.maxDepthReached);
  const depths = [0, ...Array.from({ length: Math.max(5, maxUnlocked + 1) }, (_, i) => i + 1)];

  return (
    <div className="pixel pointer-events-auto" style={{ ...MODAL, width: u(268), height: u(152) }}>
      <ModalHeader
        title="MINE LIFT"
        color={C.green}
        right={
          <Btn tone="ghost" onClick={onClose}>
            [ESC] CLOSE
          </Btn>
        }
      >
        <span style={{ fontSize: fs(2.3), color: C.dim }}>DEEPEST REACHED: DEPTH {rpg.maxDepthReached}</span>
      </ModalHeader>
      <div className="pixel-scroll grid flex-1 grid-cols-2 overflow-y-auto" style={{ gap: u(2.5), paddingRight: u(1) }}>
        {depths.map((d) => {
          const unlocked = d <= maxUnlocked;
          const biome = getBiomeForDepth(d);
          const isCurrent = d === currentDepth;
          return (
            <button
              key={d}
              type="button"
              disabled={!unlocked}
              onClick={() => onSelect(d)}
              className="pixel flex cursor-pointer flex-col justify-between text-left transition-[filter] hover:brightness-115 disabled:cursor-not-allowed disabled:opacity-40"
              style={{
                padding: u(3),
                background: '#161124',
                border: `${u(isCurrent ? 0.9 : 0.6)} solid ${isCurrent ? '#ffffff' : biome.accent}`,
              }}
            >
              <div className="flex items-center justify-between" style={{ gap: u(1) }}>
                <span className="flex items-center" style={{ gap: u(1.5), fontSize: fs(2.8), color: biome.accent }}>
                  <PixelIcon name={d === 0 ? 'flame' : unlocked ? 'stairs' : 'lock'} scale={1} />
                  {d === 0 ? 'OUTPOST CAMP' : `DEPTH ${d}`}
                </span>
                {isCurrent && <span style={{ fontSize: fs(2), color: C.gold }}>HERE</span>}
              </div>
              <div style={{ fontSize: fs(2.1), color: '#c9bfe0', marginTop: u(1.5), lineHeight: 1.09 }}>
                {d === 0
                  ? 'Rest at the fire, forge gear, take contracts.'
                  : unlocked
                    ? `${biome.name} • Monster Lvl ${d * 2 - 1}+`
                    : `Reach the Depth ${d - 1} stairs to unlock`}
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}

export function DifficultyModal({
  depth,
  rpg,
  stats,
  currentDifficulty,
  onSelect,
  onClose,
}: {
  depth: number;
  rpg: RpgState;
  stats: DerivedStats;
  currentDifficulty: MineDifficultyId;
  onSelect: (difficulty: MineDifficultyId) => void;
  onClose: () => void;
}) {
  const maxDifficulty = getMaxMineDifficulty(rpg, stats);
  const gearRating = getGearPowerRating(rpg, stats);
  const [selected, setSelected] = useState<MineDifficultyId>(Math.min(currentDifficulty, maxDifficulty) as MineDifficultyId);

  useEffect(() => {
    setSelected(Math.min(currentDifficulty, maxDifficulty) as MineDifficultyId);
  }, [currentDifficulty, depth, maxDifficulty]);

  const active = getMineDifficulty(selected);

  return (
    <div className="pixel pointer-events-auto" style={{ ...MODAL, width: u(286), height: u(162) }}>
      <ModalHeader
        title={`DEPTH ${depth} - SET THREAT`}
        color={active.color}
        right={
          <Btn tone="ghost" size={2.1} onClick={onClose}>
            [ESC] BACK
          </Btn>
        }
      >
        <span style={{ fontSize: fs(2.05), color: C.dim }}>
          GEAR RATING {gearRating} <span style={{ color: active.color }}> / MAX {getMineDifficulty(maxDifficulty).name.toUpperCase()}</span>
        </span>
      </ModalHeader>

      <div className="grid flex-1 grid-cols-2" style={{ gap: u(1.5) }}>
        {MINE_DIFFICULTIES.map((option) => {
          const unlocked = option.id <= maxDifficulty;
          const isSelected = selected === option.id;
          const threat = Math.round((option.enemyMultiplier - 1) * 100);
          const rewards = Math.round((option.rewardMultiplier - 1) * 100);
          return (
            <button
              key={option.id}
              type="button"
              disabled={!unlocked}
              onClick={() => setSelected(option.id)}
              className="pixel flex cursor-pointer flex-col justify-center text-left transition-[filter] hover:brightness-125 disabled:cursor-not-allowed disabled:opacity-35"
              style={{
                minHeight: u(17),
                padding: `${u(1.25)} ${u(2)}`,
                background: isSelected ? `${option.color}22` : '#15101f',
                border: `${u(isSelected ? 0.9 : 0.5)} solid ${isSelected ? option.color : '#4d405f'}`,
              }}
            >
              <div className="flex items-center justify-between" style={{ gap: u(1), color: option.color, fontSize: fs(2.5) }}>
                <span>{option.name.toUpperCase()}</span>
                {!unlocked && <span style={{ color: C.faint, fontSize: fs(1.8) }}>RATING {option.gearRequirement}</span>}
                {isSelected && <span style={{ color: C.gold, fontSize: fs(1.8) }}>SELECTED</span>}
              </div>
              <div style={{ marginTop: u(0.7), fontSize: fs(1.85), color: '#d4cadd' }}>
                {threat > 0 ? `+${threat}` : threat}% THREAT  /  {rewards > 0 ? `+${rewards}` : rewards}% LOOT
              </div>
            </button>
          );
        })}
      </div>

      <div className="flex items-center justify-between" style={{ gap: u(2), marginTop: u(1.7) }}>
        <div style={{ flex: 1, fontSize: fs(1.8), color: C.dim, lineHeight: 1.05 }}>{active.blurb}</div>
        <Btn tone="amber" size={2.7} onClick={() => onSelect(selected)}>
          DESCEND
        </Btn>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Delve Contracts
// ---------------------------------------------------------------------------

export function ContractsModal({
  game,
  rpg,
  onRefresh,
  onClose,
}: {
  game: Game;
  rpg: RpgState;
  onRefresh: () => void;
  onClose: () => void;
}) {
  return (
    <div className="pixel pointer-events-auto" style={{ ...MODAL, width: u(250), height: u(152) }}>
      <ModalHeader
        title="DELVE CONTRACTS"
        color={C.gold}
        right={
          <>
            <Btn
              tone="ghost"
              onClick={() => {
                game.rerollContracts();
                onRefresh();
              }}
              disabled={rpg.gold < 30}
            >
              REROLL (30G)
            </Btn>
            <Btn tone="ghost" onClick={onClose}>
              [ESC] CLOSE
            </Btn>
          </>
        }
      >
        <span style={{ fontSize: fs(2.3), color: C.dim }}>COMPLETED: {rpg.contractsCompleted}</span>
      </ModalHeader>
      <div className="flex flex-1 flex-col" style={{ gap: u(2.5) }}>
        {rpg.contracts.map((c) => (
          <div key={c.id} className="flex items-center" style={{ ...INSET, gap: u(3), padding: `${u(2.5)} ${u(3)}` }}>
            <PixelIcon name={c.icon} scale={2} />
            <div className="flex-1">
              <div className="flex justify-between" style={{ fontSize: fs(2.7), color: C.text }}>
                <span>{c.title.toUpperCase()}</span>
                <span style={{ color: C.gold }}>
                  {c.progress}/{c.target}
                </span>
              </div>
              <div style={{ fontSize: fs(2.1), color: C.dim, margin: `${u(1.2)} 0` }}>{c.desc}</div>
              <Bar pct={(c.progress / c.target) * 100} color={C.gold} height={2} />
            </div>
            <div style={{ fontSize: fs(2.1), textAlign: 'right', lineHeight: 1.29 }}>
              <div style={{ color: '#ffd23f' }}>+{c.rewardGold}G</div>
              <div style={{ color: C.cyan }}>+{c.rewardXp} XP</div>
            </div>
          </div>
        ))}
        <div style={{ fontSize: fs(2.1), color: C.faint, lineHeight: 1.22, marginTop: 'auto' }}>
          Contracts pay out the moment they are fulfilled. Every 3rd contract also pays +1 SKILL POINT. New contracts scale with your deepest depth.
        </div>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Full cavern map
// ---------------------------------------------------------------------------

export function MapModal({ game, hud, onClose }: { game: Game; hud?: HudState | null; onClose: () => void }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const draw = () => {
      if (ref.current) game.renderMinimap(ref.current);
    };
    draw();
    const id = window.setInterval(draw, 150);
    return () => window.clearInterval(id);
  }, [game]);

  const legend: [string, string][] = [
    ['#ffffff', 'YOU'],
    ['#5ceeff', 'STAIRS'],
    ['#ffd23f', 'CHEST'],
    ['#cf6eff', 'SHRINE'],
    ['#ffb85c', 'ELITE'],
    ['#ff3b5c', 'WARDEN'],
    ['#ff9933', 'TORCH'],
  ];

  return (
    <div className="pixel pointer-events-auto" style={{ ...MODAL, height: u(172) }}>
      <ModalHeader
        title="CAVERN MAP"
        color={C.cyan}
        right={
          <Btn tone="ghost" onClick={onClose}>
            [ESC] CLOSE
          </Btn>
        }
      >
        {hud && (
          <span style={{ fontSize: fs(2.1), color: C.dim }}>
            {hud.floorName.toUpperCase()}
            {hud.secretsTotalFloor > 0 && (
              <span style={{ color: C.gold, marginLeft: u(3) }}>
                SECRETS {hud.secretsFoundFloor}/{hud.secretsTotalFloor}
              </span>
            )}
          </span>
        )}
      </ModalHeader>
      <div className="flex flex-1 items-center justify-center overflow-hidden" style={INSET}>
        <canvas
          ref={ref}
          style={{ width: '100%', height: '100%', objectFit: 'contain', imageRendering: 'pixelated', display: 'block' }}
        />
      </div>
      <div className="flex items-center justify-center" style={{ gap: u(4), marginTop: u(2), fontSize: fs(2), color: C.dim }}>
        {legend.map(([color, label]) => (
          <span key={label} className="flex items-center" style={{ gap: u(1) }}>
            <span style={{ width: u(2.4), height: u(2.4), background: color, display: 'inline-block' }} />
            {label}
          </span>
        ))}
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Settings: options + rebindable controls
// ---------------------------------------------------------------------------

export function SettingsModal({ game, onClose }: { game: Game; onClose: () => void }) {
  const [settings, setSettings] = useState<Settings>(() => game.getSettings());
  const [binds, setBinds] = useState(() => getBindings());
  const [capture, setCapture] = useState<{ action: Action; slot: number } | null>(null);

  useEffect(() => {
    if (!capture) return;
    const onKey = (e: KeyboardEvent) => {
      e.preventDefault();
      e.stopImmediatePropagation();
      if (e.code !== 'Escape') setBinding(capture.action, capture.slot, e.code);
      setBinds(getBindings());
      setCapture(null);
    };
    window.addEventListener('keydown', onKey, true);
    return () => window.removeEventListener('keydown', onKey, true);
  }, [capture]);

  const toggle = (key: keyof Settings) => {
    const next = { ...settings, [key]: !settings[key] };
    setSettings(next);
    game.updateSettings(next);
  };

  const options: [keyof Settings, string][] = [
    ['music', 'MUSIC'],
    ['sfx', 'SOUND FX'],
    ['shake', 'SCREEN SHAKE'],
    ['smoothCam', 'SMOOTH CAMERA'],
    ['roomCam', 'ROOM CAMERA'],
    ['showMinimap', 'CORNER MINIMAP'],
    ['showContracts', 'HUD CONTRACTS'],
    ['hints', 'HUD KEY HINTS'],
    ['showFps', 'FPS COUNTER'],
  ];

  return (
    <div className="pixel pointer-events-auto" style={MODAL}>
      <ModalHeader
        title="SETTINGS"
        right={
          <Btn tone="ghost" onClick={onClose}>
            [ESC] CLOSE
          </Btn>
        }
      />
      <div className="flex flex-1 overflow-hidden" style={{ gap: u(4) }}>
        <div className="flex flex-col justify-between" style={{ width: u(104), ...INSET }}>
          <div>
            <div style={{ fontSize: fs(2.4), color: C.amber, marginBottom: u(1.2) }}>OPTIONS</div>
            <div className="flex flex-col" style={{ gap: u(0.75) }}>
              {options.map(([key, label]) => (
                <div key={key} className="flex items-center justify-between" style={{ fontSize: fs(2.0) }}>
                  <span>{label}</span>
                  <Btn tone={settings[key] ? 'green' : 'ghost'} size={1.8} onClick={() => toggle(key)} style={{ minWidth: u(16), padding: `${u(0.55)} ${u(1.2)}` }}>
                    {settings[key] ? 'ON' : 'OFF'}
                  </Btn>
                </div>
              ))}
            </div>
          </div>
          <div style={{ borderTop: `${u(0.5)} solid ${C.line2}`, paddingTop: u(1.2), fontSize: fs(1.75), color: C.dim, lineHeight: 1.28 }}>
            <div style={{ color: C.amber, fontSize: fs(2.2), marginBottom: u(0.8) }}>ALSO SUPPORTED</div>
            MOUSE — LMB slash/mine, RMB torch, aims at cursor
            <br />
            GAMEPAD — A jump, B dash, X slash, Y torch, RB flask, LB interact
            <br />
            START menu, BACK map. Touch screens get on-screen controls.
          </div>
        </div>

        <div className="flex flex-1 flex-col" style={INSET}>
          <div className="flex items-center justify-between" style={{ marginBottom: u(2) }}>
            <span style={{ fontSize: fs(2.6), color: C.amber }}>KEYBOARD BINDINGS</span>
            <Btn
              tone="ghost"
              size={2.1}
              onClick={() => {
                resetBindings();
                setBinds(getBindings());
              }}
            >
              RESET
            </Btn>
          </div>
          <div className="flex flex-col" style={{ gap: u(1.4) }}>
            {ACTIONS.map((a) => (
              <div key={a.id} className="flex items-center justify-between" style={{ fontSize: fs(2.2) }}>
                <span>{a.label.toUpperCase()}</span>
                <span className="flex" style={{ gap: u(1.2) }}>
                  {[0, 1].map((slot) => {
                    const code = binds[a.id][slot];
                    const active = capture?.action === a.id && capture?.slot === slot;
                    return (
                      <button
                        key={slot}
                        type="button"
                        onClick={() => setCapture({ action: a.id, slot })}
                        className={`pixel cursor-pointer ${active ? 'pulse-pixel' : ''}`}
                        style={{
                          fontSize: fs(2),
                          minWidth: u(24),
                          padding: `${u(0.9)} ${u(1.5)}`,
                          background: active ? C.gold : '#2a2238',
                          color: active ? '#1f1204' : code ? C.text : C.faint,
                          border: `${u(0.5)} solid ${active ? '#ffffff' : '#8c7aa8'}`,
                          textAlign: 'center',
                        }}
                      >
                        {active ? 'PRESS KEY' : code ? codeLabel(code) : '—'}
                      </button>
                    );
                  })}
                </span>
              </div>
            ))}
          </div>
          <div style={{ fontSize: fs(1.9), color: C.faint, marginTop: 'auto' }}>Click a slot, then press the new key. ESC cancels.</div>
        </div>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Pause menu
// ---------------------------------------------------------------------------

function formatTime(sec: number): string {
  const m = Math.floor(sec / 60);
  return m >= 60 ? `${Math.floor(m / 60)}h ${m % 60}m` : `${m}m`;
}

export function PauseMenu({
  hud,
  onResume,
  onOpen,
  onSettings,
  onCamp,
  onTitle,
  onReset,
  onDebug,
}: {
  hud: HudState;
  onResume: () => void;
  onOpen: (s: 'bag' | 'skills' | 'map' | 'contracts') => void;
  onSettings: () => void;
  onCamp: () => void;
  onTitle: () => void;
  onReset: () => void;
  onDebug?: () => void;
}) {
  const [confirmReset, setConfirmReset] = useState(false);
  const r = hud.rpg;
  const stats: [string, string][] = [
    ['LEVEL', `${r.level} (${r.xp}/${r.xpNext})`],
    ['SLAIN', `${r.totalKills}`],
    ['ORES MINED', `${r.totalOresMined}`],
    ['SECRETS FOUND', `${r.secretsFound ?? 0}`],
    ['FLOOR SECRETS', `${hud.secretsFoundFloor}/${hud.secretsTotalFloor}`],
    ['DEEPEST', `DEPTH ${r.maxDepthReached}`],
    ['FLOORS CLEARED', `${r.floorsCleared}`],
    ['CONTRACTS', `${r.contractsCompleted}`],
    ['PLAY TIME', formatTime(r.playSeconds)],
  ];

  return (
    <div className="pixel pointer-events-auto" style={{ ...MODAL, width: u(196), height: 'auto' }}>
      <ModalHeader title="DELVE PAUSED" />
      {/* Quick-jump bar for every menu removed from the minimal gameplay HUD */}
      <div className="grid grid-cols-4" style={{ gap: u(1.8), marginBottom: u(3) }}>
        <Btn tone={hud.newBagCount > 0 ? 'green' : 'ghost'} size={2.2} onClick={() => onOpen('bag')}>
          BAG [TAB]{hud.newBagCount > 0 ? ` +${hud.newBagCount}` : ''}
        </Btn>
        <Btn tone={r.skillPoints > 0 ? 'amber' : 'ghost'} size={2.2} onClick={() => onOpen('skills')}>
          SKILLS [T]{r.skillPoints > 0 ? ` (${r.skillPoints})` : ''}
        </Btn>
        <Btn tone="ghost" size={2.2} onClick={() => onOpen('map')}>
          MAP [M]
        </Btn>
        <Btn tone="ghost" size={2.2} onClick={() => onOpen('contracts')}>
          JOBS [O]
        </Btn>
      </div>
      <div className="flex" style={{ gap: u(4) }}>
        <div className="flex flex-col" style={{ gap: u(2.2), width: u(74) }}>
          <Btn tone="amber" size={3.2} onClick={onResume}>
            RESUME
          </Btn>
          <Btn tone="ghost" size={2.8} onClick={onSettings}>
            SETTINGS &amp; CONTROLS
          </Btn>
          {hud.depth > 0 && (
            <Btn tone="green" size={2.8} onClick={onCamp}>
              RETURN TO CAMP
            </Btn>
          )}
          {onDebug && (
            <Btn tone="purple" size={2.4} onClick={onDebug} title="Cheats & live tuning ( ` or F2 )">
              DEBUG MENU [`]
            </Btn>
          )}
          <Btn tone="ghost" size={2.8} onClick={onTitle}>
            QUIT TO TITLE
          </Btn>
          {!confirmReset ? (
            <Btn tone="crimson" size={2.4} onClick={() => setConfirmReset(true)}>
              WIPE SAVE
            </Btn>
          ) : (
            <Btn
              tone="crimson"
              size={2.4}
              onClick={() => {
                setConfirmReset(false);
                onReset();
              }}
            >
              CONFIRM WIPE?
            </Btn>
          )}
        </div>
        <div style={{ flex: 1, ...INSET, fontSize: fs(2.2), lineHeight: 1.39 }}>
          {stats.map(([k, v]) => (
            <div key={k} className="flex justify-between">
              <span style={{ color: C.dim }}>{k}</span>
              <span style={{ color: C.text }}>{v}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Title screen
// ---------------------------------------------------------------------------

export function TitleScreen({
  hud,
  onStart,
  onDeep,
  onNewGame,
  onSettings,
}: {
  hud: HudState | null;
  onStart: () => void;
  onDeep: (d: number) => void;
  onNewGame: () => void;
  onSettings: () => void;
}) {
  const [confirmNew, setConfirmNew] = useState(false);
  const r = hud?.rpg;
  const hasSave = Boolean(r && (r.level > 1 || r.playSeconds > 45));
  const binds = getBindings();
  const key = (a: Action) => codeLabel(binds[a][0] ?? '');

  const tips: [string, string][] = [
    [`${key('jump')} / ${key('left')} ${key('right')}`, 'Jump, run, wall-climb'],
    [`${key('attack')} / LMB`, 'Slash & mine ore'],
    [`${key('torch')} / RMB`, 'Throw a torch'],
    [`${key('dash')}`, '8-way dash, jump to leap'],
    [`${key('heal')}`, 'Drink flask'],
    [`${key('interact')}`, 'Use stairs, chests, stations'],
    ['T', 'Skill tree'],
    ['TAB', 'Bag & forge'],
    ['M', 'Cavern map'],
  ];

  return (
    <div className="pixel title-in absolute inset-0 flex flex-col items-center justify-center overflow-hidden" style={{ background: 'rgba(5, 3, 10, 0.44)' }}>
      {Array.from({ length: 26 }, (_, i) => (
        <span
          key={i}
          className="ember"
          style={{
            left: `${(i * 37 + 11) % 100}%`,
            width: u(i % 4 === 0 ? 1.4 : 1),
            height: u(i % 4 === 0 ? 1.4 : 1),
            animationDuration: `${5 + (i % 7)}s`,
            animationDelay: `-${(i * 1.7) % 9}s`,
            background: i % 3 === 0 ? '#ffe9a8' : i % 3 === 1 ? '#ff9a3c' : '#ff6a2a',
          }}
        />
      ))}
      <div
        className="title-glow"
        style={{
          fontSize: fs(21),
          color: '#ffd27d',
          textShadow: `0 ${u(1.6)} 0 #6e3512, 0 0 ${u(9)} rgba(255, 162, 64, 0.8)`,
          letterSpacing: u(0.6),
        }}
      >
        EMBERDELVE
      </div>
      <div style={{ fontSize: fs(3), color: '#e6d8c3', marginTop: u(3), marginBottom: u(8), textAlign: 'center', lineHeight: 1.22 }}>
        THROW TORCHES • MINE THE DEEP • SLAY THE HORDE • GROW YOUR SKILL TREE
      </div>

      <div className="flex flex-wrap items-center justify-center" style={{ gap: u(3) }}>
        <Btn tone="amber" size={4.4} onClick={onStart}>
          {hasSave ? 'CONTINUE AT CAMP' : 'BEGIN DELVE'}
        </Btn>
        {hasSave && r && r.maxDepthReached > 1 && (
          <Btn tone="green" size={4.4} onClick={() => onDeep(r.maxDepthReached)}>
            DESCEND TO DEPTH {r.maxDepthReached}
          </Btn>
        )}
      </div>

      <div className="blink-step" style={{ fontSize: fs(2.4), color: '#b9a98f', marginTop: u(3.5) }}>
        PRESS ENTER
      </div>

      <div className="flex items-center" style={{ gap: u(3), marginTop: u(3) }}>
        {hasSave &&
          (!confirmNew ? (
            <Btn tone="crimson" size={2.8} onClick={() => setConfirmNew(true)}>
              NEW GAME
            </Btn>
          ) : (
            <Btn
              tone="crimson"
              size={2.8}
              onClick={() => {
                setConfirmNew(false);
                onNewGame();
              }}
            >
              ERASE SAVE &amp; START OVER?
            </Btn>
          ))}
        <Btn tone="ghost" size={2.8} onClick={onSettings}>
          SETTINGS &amp; CONTROLS
        </Btn>
      </div>

      <div
        style={{
          marginTop: u(7),
          background: 'rgba(12, 9, 20, 0.86)',
          border: `${u(0.6)} solid #594433`,
          padding: `${u(3)} ${u(4)}`,
          display: 'grid',
          gridTemplateColumns: 'repeat(3, auto)',
          gap: `${u(1.6)} ${u(5)}`,
          fontSize: fs(2.3),
          color: '#d8cfe8',
        }}
      >
        {tips.map(([k, label]) => (
          <div key={label} className="flex items-center" style={{ gap: u(1.6) }}>
            <KeyCap label={k} />
            <span>{label}</span>
          </div>
        ))}
      </div>

      {hasSave && r && (
        <div style={{ fontSize: fs(2.5), color: C.amber, marginTop: u(5) }}>
          SAVED HERO: LVL {r.level} • DEPTH {r.maxDepthReached} • {r.totalKills} SLAIN • {r.gold}G
        </div>
      )}
    </div>
  );
}
