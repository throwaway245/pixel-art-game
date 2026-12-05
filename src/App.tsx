import { useCallback, useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { Game, GAME_KEYS, type HudState } from './game/engine';
import { LEVELS } from './game/levels';

type Screen = 'title' | 'select' | 'play' | 'pause' | 'clear';

interface LevelSave {
  cleared: boolean;
  seeds: number;
  bestTime: number | null;
}

type SaveData = Record<number, LevelSave>;

const SAVE_KEY = 'wonderpeak-save-v1';
const SEED_TOTALS = LEVELS.map((l) => l.rows.join('').split('o').length - 1);

// Every UI length is expressed in "canvas pixels" so the HUD scales with the
// 320x180 game view. --u is set on the stage to one canvas pixel.
const u = (n: number) => `calc(var(--u) * ${n})`;

function loadSave(): SaveData {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    return raw ? (JSON.parse(raw) as SaveData) : {};
  } catch {
    return {};
  }
}

function formatTime(t: number) {
  const m = Math.floor(t / 60);
  const s = Math.floor(t % 60);
  const c = Math.floor((t * 100) % 100);
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}.${String(c).padStart(2, '0')}`;
}

const PANEL: CSSProperties = {
  background: 'rgba(20, 11, 38, 0.95)',
  border: `${u(1)} solid #ffd1e0`,
  boxShadow: `0 ${u(1.4)} 0 #0a0514, inset 0 0 0 ${u(1)} #2b1d4d`,
  padding: u(10),
};

const CONTROLS = [
  'ARROWS / WASD  Move',
  'SPACE / Z / C  Jump  (hold = higher, wall = climb)',
  'X / K / SHIFT  Dash  (8 ways, refills on ground)',
  'ESC / P  Pause',
];

function PxButton({
  children,
  onClick,
  tone = 'pink',
  size = 6,
}: {
  children: ReactNode;
  onClick: () => void;
  tone?: 'pink' | 'ghost' | 'blue';
  size?: number;
}) {
  const colors =
    tone === 'pink'
      ? { bg: '#ff8fb8', fg: '#2a0f24' }
      : tone === 'blue'
        ? { bg: '#7fd8ff', fg: '#0a1a2a' }
        : { bg: '#2b1d4d', fg: '#ffd1e0' };
  return (
    <button
      type="button"
      onClick={onClick}
      className="pixel cursor-pointer select-none transition-[filter,transform] hover:brightness-110 active:translate-y-[0.6em]"
      style={{
        fontSize: u(size),
        padding: `${u(size * 0.45)} ${u(size * 0.8)}`,
        background: colors.bg,
        color: colors.fg,
        border: `${u(0.9)} solid #ffd1e0`,
        boxShadow: `0 ${u(0.9)} 0 #0a0514`,
        whiteSpace: 'nowrap',
      }}
    >
      {children}
    </button>
  );
}

function Overlay({ children, dim = 0.45 }: { children: ReactNode; dim?: number }) {
  return (
    <div
      className="absolute inset-0 flex flex-col items-center justify-center"
      style={{ background: `rgba(8, 4, 16, ${dim})` }}
    >
      {children}
    </div>
  );
}

function ControlsList({ size = 4 }: { size?: number }) {
  return (
    <div className="pixel" style={{ fontSize: u(size), lineHeight: 1.9, color: '#c9b8e6', textAlign: 'left' }}>
      {CONTROLS.map((c) => (
        <div key={c}>{c}</div>
      ))}
    </div>
  );
}

export default function App() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const gameRef = useRef<Game | null>(null);
  const screenRef = useRef<Screen>('title');
  const savedRef = useRef(false);

  const [screen, setScreenState] = useState<Screen>('title');
  const [levelIdx, setLevelIdx] = useState(0);
  const [hud, setHud] = useState<HudState | null>(null);
  const [save, setSave] = useState<SaveData>(loadSave);
  const [muted, setMuted] = useState(false);

  const setScreen = useCallback((s: Screen) => {
    screenRef.current = s;
    setScreenState(s);
  }, []);

  // Create the engine once. The loop keeps rendering even while paused so the
  // level stays visible behind the menus.
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const game = new Game(canvas);
    gameRef.current = game;
    game.setPaused(true);
    game.start();
    return () => {
      game.stop();
      gameRef.current = null;
    };
  }, []);

  const startLevel = useCallback(
    (i: number) => {
      const game = gameRef.current;
      if (!game) return;
      game.unlockAudio();
      savedRef.current = false;
      game.loadLevel(i);
      game.setPaused(false);
      setLevelIdx(i);
      setHud(game.getHud());
      setScreen('play');
    },
    [setScreen]
  );

  const pauseGame = useCallback(() => {
    gameRef.current?.setPaused(true);
    setScreen('pause');
  }, [setScreen]);

  const resumeGame = useCallback(() => {
    gameRef.current?.setPaused(false);
    setScreen('play');
  }, [setScreen]);

  const toSelect = useCallback(() => {
    gameRef.current?.setPaused(true);
    setScreen('select');
  }, [setScreen]);

  const toggleMute = useCallback(() => {
    const m = gameRef.current?.toggleMute();
    if (m !== undefined) setMuted(m);
  }, []);

  // Keyboard handling
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const game = gameRef.current;
      if (!game) return;
      const s = screenRef.current;
      if (GAME_KEYS.has(e.code)) {
        e.preventDefault();
        if (s === 'play') game.setKey(e.code, true);
        return;
      }
      if (e.repeat) return;
      if (e.code === 'Escape' || e.code === 'KeyP') {
        if (s === 'play') pauseGame();
        else if (s === 'pause') resumeGame();
        return;
      }
      if (e.code === 'Enter' && s === 'title') setScreen('select');
      if (s === 'select' && /^Digit[1-3]$/.test(e.code)) startLevel(Number(e.code.slice(5)) - 1);
    };
    const onKeyUp = (e: KeyboardEvent) => {
      if (GAME_KEYS.has(e.code)) {
        e.preventDefault();
        gameRef.current?.setKey(e.code, false);
      }
    };
    const onBlur = () => gameRef.current?.releaseAll();
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    window.addEventListener('blur', onBlur);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('blur', onBlur);
    };
  }, [pauseGame, resumeGame, startLevel, setScreen]);

  // Poll engine state for HUD and detect level completion.
  useEffect(() => {
    if (screen === 'title' || screen === 'select') return;
    const id = window.setInterval(() => {
      const game = gameRef.current;
      if (!game) return;
      const h = game.getHud();
      setHud(h);
      if (h.cleared && screenRef.current === 'play') {
        game.setPaused(true);
        setScreen('clear');
      }
    }, 90);
    return () => window.clearInterval(id);
  }, [screen, setScreen]);

  // Persist progress once per clear.
  useEffect(() => {
    if (screen !== 'clear' || !hud || savedRef.current) return;
    savedRef.current = true;
    setSave((prev) => {
      const old = prev[hud.levelIndex];
      const next: SaveData = {
        ...prev,
        [hud.levelIndex]: {
          cleared: true,
          seeds: Math.max(old?.seeds ?? 0, hud.seeds),
          bestTime: old?.bestTime != null ? Math.min(old.bestTime, hud.clearTime) : hud.clearTime,
        },
      };
      try {
        localStorage.setItem(SAVE_KEY, JSON.stringify(next));
      } catch {
        /* storage unavailable, progress is session-only */
      }
      return next;
    });
  }, [screen, hud]);

  const theme = LEVELS[levelIdx].theme;

  return (
    <div className="flex h-screen w-screen items-center justify-center overflow-hidden bg-[#0b0716]">
      <div
        className="relative overflow-hidden"
        style={
          {
            width: 'min(100vw, 177.78vh)',
            aspectRatio: '16 / 9',
            ['--u' as string]: 'calc(min(100vw, 177.78vh) / 320)',
            background: '#000',
          } as CSSProperties
        }
      >
        <canvas
          ref={canvasRef}
          width={320}
          height={180}
          className="block h-full w-full"
          style={{ imageRendering: 'pixelated' }}
        />

        {screen === 'title' && (
          <Overlay dim={0.5}>
            <div className="pixel text-center" style={{ fontSize: u(20), color: '#ffd1e0', textShadow: `0 ${u(1.4)} 0 #7a2c6a, 0 0 ${u(5)} rgba(255,143,184,0.7)` }}>
              WONDERPEAK
            </div>
            <div className="pixel" style={{ fontSize: u(4.6), color: '#c9b8e6', marginTop: u(5), marginBottom: u(12) }}>
              a pixel climb through blooming mountains
            </div>
            <PxButton onClick={() => setScreen('select')}>START CLIMBING</PxButton>
            <div style={{ marginTop: u(10) }}>
              <PxButton onClick={toggleMute} tone="ghost" size={4.5}>
                SOUND: {muted ? 'OFF' : 'ON'}
              </PxButton>
            </div>
            <div style={{ marginTop: u(12) }}>
              <ControlsList />
            </div>
            <div className="pixel" style={{ fontSize: u(3.6), color: '#ff8fb8', marginTop: u(8), opacity: 0.85 }}>
              PRESS ENTER TO BEGIN
            </div>
          </Overlay>
        )}

        {screen === 'select' && (
          <Overlay dim={0.6}>
            <div className="pixel" style={{ fontSize: u(9), color: '#ffd1e0', marginBottom: u(10), textShadow: `0 ${u(1)} 0 #7a2c6a` }}>
              SUMMIT MAP
            </div>
            <div className="flex" style={{ gap: u(8) }}>
              {LEVELS.map((lvl, i) => {
                const s = save[i];
                return (
                  <button
                    key={lvl.name}
                    type="button"
                    onClick={() => startLevel(i)}
                    className="pixel cursor-pointer text-left transition-[filter,transform] hover:brightness-110 active:translate-y-[0.6em]"
                    style={{
                      width: u(88),
                      padding: u(4),
                      background: '#170d2e',
                      border: `${u(1)} solid ${lvl.theme.accent}`,
                      boxShadow: `0 ${u(1.4)} 0 #0a0514`,
                      color: '#ffd1e0',
                    }}
                  >
                    <div
                      style={{
                        height: u(26),
                        marginBottom: u(4),
                        background: `linear-gradient(${lvl.theme.skyTop}, ${lvl.theme.skyBottom})`,
                        borderBottom: `${u(1)} solid ${lvl.theme.stoneLight}`,
                        position: 'relative',
                        overflow: 'hidden',
                      }}
                    >
                      <div
                        style={{
                          position: 'absolute',
                          left: 0,
                          right: 0,
                          bottom: 0,
                          height: u(8),
                          background: lvl.theme.near,
                          clipPath: 'polygon(0 60%, 20% 20%, 40% 55%, 60% 10%, 80% 50%, 100% 25%, 100% 100%, 0 100%)',
                        }}
                      />
                      <div style={{ position: 'absolute', left: u(4), top: u(4), width: u(3), height: u(3), background: lvl.theme.accent }} />
                    </div>
                    <div style={{ fontSize: u(5.4), marginBottom: u(2.5) }}>
                      {i + 1}. {lvl.name}
                    </div>
                    <div style={{ fontSize: u(3.3), color: '#c9b8e6', lineHeight: 1.7, minHeight: u(12) }}>{lvl.subtitle}</div>
                    <div style={{ fontSize: u(3.6), marginTop: u(3), lineHeight: 1.9 }}>
                      <div>
                        SEEDS {s ? s.seeds : 0}/{SEED_TOTALS[i]}
                      </div>
                      <div>{s?.cleared ? `BEST ${formatTime(s.bestTime ?? 0)}` : 'NOT CLEARED'}</div>
                      {s?.cleared && <div style={{ color: lvl.theme.accent }}>* SUMMIT REACHED</div>}
                    </div>
                  </button>
                );
              })}
            </div>
            <div style={{ marginTop: u(12), display: 'flex', gap: u(8) }}>
              <PxButton onClick={() => setScreen('title')} tone="ghost" size={4.5}>
                BACK
              </PxButton>
            </div>
            <div className="pixel" style={{ fontSize: u(3.6), color: '#c9b8e6', marginTop: u(8) }}>
              PRESS 1 / 2 / 3 OR CLICK A SUMMIT
            </div>
          </Overlay>
        )}

        {screen === 'play' && hud && (
          <div className="pixel pointer-events-none absolute inset-0 text-white" style={{ textShadow: `0 ${u(0.8)} 0 #0a0514` }}>
            <div style={{ position: 'absolute', left: u(5), top: u(4) }}>
              <div style={{ fontSize: u(4.2), color: theme.accent }}>{hud.levelName.toUpperCase()}</div>
              <div style={{ fontSize: u(5.5), marginTop: u(2.5) }}>{formatTime(hud.time)}</div>
            </div>
            <div style={{ position: 'absolute', right: u(5), top: u(4), textAlign: 'right', lineHeight: 1.8 }}>
              <div style={{ fontSize: u(4.2), color: '#ffb3d9' }}>
                SEEDS {hud.seeds}/{hud.seedsTotal}
              </div>
              <div style={{ fontSize: u(4.2), color: '#c9b8e6' }}>DEATHS {hud.deaths}</div>
            </div>
            <div style={{ position: 'absolute', left: '50%', top: u(4), transform: 'translateX(-50%)', fontSize: u(3.2), opacity: 0.55 }}>
              ESC: PAUSE
            </div>
            <div style={{ position: 'absolute', left: u(5), bottom: u(5), display: 'flex', alignItems: 'center', gap: u(3) }}>
              <div
                style={{
                  width: u(5),
                  height: u(5),
                  transform: 'rotate(45deg)',
                  background: hud.dashReady ? theme.accent : 'transparent',
                  border: `${u(0.9)} solid ${theme.accent}`,
                  boxShadow: hud.dashReady ? `0 0 ${u(3)} ${theme.accent}` : 'none',
                }}
              />
              <div style={{ fontSize: u(4), color: hud.dashReady ? theme.accent : '#7d6b8f' }}>
                {hud.dashReady ? 'DASH READY' : 'DASH SPENT'}
              </div>
            </div>
            {hud.wonderActive && (
              <div style={{ position: 'absolute', right: u(5), bottom: u(5), textAlign: 'right' }}>
                <div style={{ fontSize: u(4), color: '#ffe066', marginBottom: u(2) }}>BLOOM  ~ {hud.wonderState ? 'DREAM' : 'SOLID'}</div>
                <div style={{ width: u(60), height: u(4), background: '#1a0f2e', border: `${u(0.7)} solid #ffd1e0` }}>
                  <div
                    style={{
                      width: `${Math.max(0, hud.wonderFrac) * 100}%`,
                      height: '100%',
                      background: `hsl(${(hud.wonderFrac * 360) % 360}, 90%, 70%)`,
                    }}
                  />
                </div>
              </div>
            )}
            {hud.message && (
              <div
                key={hud.message}
                style={{
                  position: 'absolute',
                  left: '50%',
                  bottom: u(20),
                  transform: 'translateX(-50%)',
                  width: u(250),
                  ...PANEL,
                  padding: u(5),
                  background: 'rgba(43, 12, 40, 0.94)',
                  border: `${u(1)} solid #ffb3d9`,
                }}
              >
                <div style={{ fontSize: u(3.6), color: '#ffe066', marginBottom: u(3) }}>* TALKING FLOWER</div>
                <div style={{ fontSize: u(4.8), lineHeight: 1.6 }}>{hud.message}</div>
              </div>
            )}
          </div>
        )}

        {screen === 'pause' && (
          <Overlay dim={0.7}>
            <div style={{ ...PANEL, textAlign: 'center' }}>
              <div className="pixel" style={{ fontSize: u(9), color: '#ffd1e0', marginBottom: u(8) }}>
                PAUSED
              </div>
              <div className="flex flex-col items-center" style={{ gap: u(5) }}>
                <PxButton onClick={resumeGame} size={5.5}>
                  RESUME
                </PxButton>
                <PxButton onClick={() => startLevel(levelIdx)} tone="blue" size={5.5}>
                  RESTART SUMMIT
                </PxButton>
                <PxButton onClick={toSelect} tone="ghost" size={5.5}>
                  SUMMIT MAP
                </PxButton>
                <PxButton onClick={toggleMute} tone="ghost" size={4.5}>
                  SOUND: {muted ? 'OFF' : 'ON'}
                </PxButton>
              </div>
              <div style={{ marginTop: u(8) }}>
                <ControlsList size={3.6} />
              </div>
            </div>
          </Overlay>
        )}

        {screen === 'clear' && hud && (
          <Overlay dim={0.6}>
            <div style={{ ...PANEL, textAlign: 'center', minWidth: u(160) }}>
              <div className="pixel" style={{ fontSize: u(3.8), color: '#ffe066', marginBottom: u(3) }}>
                * LEVEL CLEAR *
              </div>
              <div className="pixel" style={{ fontSize: u(9), color: '#ffd1e0', marginBottom: u(6), textShadow: `0 ${u(1)} 0 #7a2c6a` }}>
                SUMMIT REACHED
              </div>
              <div className="pixel" style={{ fontSize: u(5), lineHeight: 2.1, color: '#f4eaff' }}>
                <div>{hud.levelName.toUpperCase()}</div>
                <div>TIME {formatTime(hud.clearTime)}</div>
                <div>
                  SEEDS {hud.seeds}/{hud.seedsTotal}
                </div>
                <div>DEATHS {hud.deaths}</div>
              </div>
              <div className="flex flex-wrap justify-center" style={{ gap: u(5), marginTop: u(8) }}>
                {levelIdx < LEVELS.length - 1 && (
                  <PxButton onClick={() => startLevel(levelIdx + 1)} size={5}>
                    NEXT SUMMIT
                  </PxButton>
                )}
                <PxButton onClick={() => startLevel(levelIdx)} tone="blue" size={5}>
                  RETRY
                </PxButton>
                <PxButton onClick={toSelect} tone="ghost" size={5}>
                  SUMMIT MAP
                </PxButton>
              </div>
            </div>
          </Overlay>
        )}
      </div>
    </div>
  );
}
