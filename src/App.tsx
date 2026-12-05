import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
} from 'react';
import { Game, GAME_KEYS, type HudState } from './game/engine';
import { BagForgeModal, DepthLiftModal, SkillTreeModal, u } from './game/uiModals';

type Screen = 'title' | 'play' | 'pause' | 'bag' | 'skills' | 'lift';

const PANEL: CSSProperties = {
  background: 'rgba(15, 11, 24, 0.96)',
  border: `${u(1)} solid #ffb85c`,
  boxShadow: `0 ${u(1.6)} 0 #050308, inset 0 0 0 ${u(0.8)} #3d2e24`,
  padding: u(8),
};

const CONTROLS = [
  'WASD / ARROWS   Move & Aim   |  SPACE / Z   Jump & Wall-Climb',
  'J / LEFT CLICK  Slash & Mine |  F / RIGHT CLICK  Throw Torch',
  'SHIFT / K       8-Way Dash   |  Q / 1   Drink Healing Flask',
  'E  Interact (Stairs/Chests)  |  TAB  Bag/Forge  |  T  Skill Tree',
];

function PxButton({
  children,
  onClick,
  tone = 'amber',
  size = 5.4,
}: {
  children: ReactNode;
  onClick: () => void;
  tone?: 'amber' | 'emerald' | 'ghost' | 'crimson';
  size?: number;
}) {
  const colors =
    tone === 'amber'
      ? { bg: '#ffb85c', fg: '#1c1005', border: '#ffe5b8' }
      : tone === 'emerald'
        ? { bg: '#63e683', fg: '#071f0e', border: '#c4ffd2' }
        : tone === 'crimson'
          ? { bg: '#9e2a3f', fg: '#ffe6eb', border: '#ff8fa3' }
          : { bg: '#261e36', fg: '#f2eadf', border: '#8c7aa8' };

  return (
    <button
      type="button"
      onClick={onClick}
      className="pixel cursor-pointer select-none transition-[filter,transform] hover:brightness-110 active:translate-y-[1px]"
      style={{
        fontSize: u(size),
        padding: `${u(size * 0.45)} ${u(size * 0.85)}`,
        background: colors.bg,
        color: colors.fg,
        border: `${u(0.8)} solid ${colors.border}`,
        boxShadow: `0 ${u(1)} 0 #050308`,
        whiteSpace: 'nowrap',
      }}
    >
      {children}
    </button>
  );
}

function Overlay({ children, dim = 0.55 }: { children: ReactNode; dim?: number }) {
  return (
    <div
      className="absolute inset-0 flex flex-col items-center justify-center"
      style={{ background: `rgba(5, 3, 10, ${dim})` }}
    >
      {children}
    </div>
  );
}

export default function App() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const minimapRef = useRef<HTMLCanvasElement>(null);
  const gameRef = useRef<Game | null>(null);
  const screenRef = useRef<Screen>('title');

  const [screen, setScreenState] = useState<Screen>('title');
  const [hud, setHud] = useState<HudState | null>(null);
  const [muted, setMuted] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);

  const setScreen = useCallback((s: Screen) => {
    screenRef.current = s;
    setScreenState(s);
    const game = gameRef.current;
    if (game) {
      game.setPaused(s !== 'play');
      if (s === 'bag') game.clearNewBagBadge();
    }
  }, []);

  const refreshHud = useCallback(() => {
    const game = gameRef.current;
    if (!game) return;
    setHud(game.getHud());
  }, []);

  // Boot the pixel engine once
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const game = new Game(canvas);
    gameRef.current = game;
    game.setPaused(true);
    game.start();
    setHud(game.getHud());
    return () => {
      game.stop();
      gameRef.current = null;
    };
  }, []);

  const beginPlayAtDepth = useCallback(
    (depth: number) => {
      const game = gameRef.current;
      if (!game) return;
      game.unlockAudio();
      game.enterDepth(depth);
      setHud(game.getHud());
      setScreen('play');
    },
    [setScreen]
  );

  const toggleMute = useCallback(() => {
    const m = gameRef.current?.toggleMute();
    if (m !== undefined) setMuted(m);
  }, []);

  // Keyboard bindings
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const game = gameRef.current;
      if (!game) return;
      const s = screenRef.current;

      if (e.code === 'Tab') {
        e.preventDefault();
        if (s === 'play') setScreen('bag');
        else if (s === 'bag') setScreen('play');
        return;
      }

      if (!e.repeat) {
        if (e.code === 'KeyI' || e.code === 'KeyB') {
          if (s === 'play') {
            e.preventDefault();
            setScreen('bag');
            return;
          }
          if (s === 'bag') {
            e.preventDefault();
            setScreen('play');
            return;
          }
        }
        if (e.code === 'KeyT' || e.code === 'KeyU') {
          if (s === 'play') {
            e.preventDefault();
            setScreen('skills');
            return;
          }
          if (s === 'skills') {
            e.preventDefault();
            setScreen('play');
            return;
          }
        }
        if (e.code === 'KeyL') {
          if (s === 'play') {
            e.preventDefault();
            setScreen('lift');
            return;
          }
          if (s === 'lift') {
            e.preventDefault();
            setScreen('play');
            return;
          }
        }
        if (e.code === 'Escape' || e.code === 'KeyP') {
          e.preventDefault();
          if (s === 'play') setScreen('pause');
          else if (s === 'pause' || s === 'bag' || s === 'skills' || s === 'lift') setScreen('play');
          return;
        }
        if (e.code === 'Enter' && s === 'title') {
          e.preventDefault();
          beginPlayAtDepth(0);
          return;
        }
      }

      if (GAME_KEYS.has(e.code)) {
        e.preventDefault();
        if (s === 'play') game.setKey(e.code, true);
      }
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
  }, [beginPlayAtDepth, setScreen]);

  // Poll engine HUD + render minimap + handle station modal requests
  useEffect(() => {
    const id = window.setInterval(() => {
      const game = gameRef.current;
      if (!game) return;
      const h = game.getHud();
      setHud(h);
      if (minimapRef.current && screenRef.current === 'play') {
        game.renderMinimap(minimapRef.current);
      }
      if (h.modalRequest && screenRef.current === 'play') {
        const req = h.modalRequest;
        game.clearModalRequest();
        if (req === 'forge' || req === 'bag') setScreen('bag');
        else if (req === 'skills') setScreen('skills');
        else if (req === 'lift') setScreen('lift');
      }
    }, 65);
    return () => window.clearInterval(id);
  }, [setScreen]);

  const hpPct = hud ? Math.max(0, Math.min(100, (hud.hp / Math.max(1, hud.maxHp)) * 100)) : 100;
  const xpPct = hud
    ? Math.max(0, Math.min(100, (hud.rpg.xp / Math.max(1, hud.rpg.xpNext)) * 100))
    : 0;

  return (
    <div className="flex h-screen w-screen items-center justify-center overflow-hidden bg-[#06050a]">
      <div
        className="relative overflow-hidden"
        onContextMenu={(e) => e.preventDefault()}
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
          onMouseMove={(e) => gameRef.current?.onPointerMove(e.clientX, e.clientY)}
          onMouseDown={(e) => gameRef.current?.onPointerDown(e.button, e.clientX, e.clientY)}
          onMouseUp={(e) => gameRef.current?.onPointerUp(e.button)}
          className="block h-full w-full cursor-crosshair"
          style={{ imageRendering: 'pixelated' }}
        />

        {/* ==================== TITLE SCREEN ==================== */}
        {screen === 'title' && (
          <Overlay dim={0.56}>
            <div
              className="pixel text-center"
              style={{
                fontSize: u(19),
                color: '#ffd27d',
                textShadow: `0 ${u(1.5)} 0 #6e3512, 0 0 ${u(8)} rgba(255, 162, 64, 0.75)`,
              }}
            >
              EMBERDELVE
            </div>
            <div
              className="pixel text-center"
              style={{ fontSize: u(3.9), color: '#e6d8c3', marginTop: u(4), marginBottom: u(9) }}
            >
              enter the dark • throw torches • slay hordes &amp; level your skill tree
            </div>

            <div className="flex items-center" style={{ gap: u(5) }}>
              <PxButton onClick={() => beginPlayAtDepth(0)} size={5.2}>
                ENTER OUTPOST CAMP
              </PxButton>
              {hud && hud.rpg.maxDepthReached >= 1 && (
                <PxButton
                  tone="emerald"
                  size={5.2}
                  onClick={() => beginPlayAtDepth(hud.rpg.maxDepthReached)}
                >
                  DELVE DEPTH {hud.rpg.maxDepthReached}
                </PxButton>
              )}
            </div>

            <div style={{ marginTop: u(6) }}>
              <PxButton onClick={toggleMute} tone="ghost" size={3.8}>
                SOUND: {muted ? 'OFF' : 'ON'}
              </PxButton>
            </div>

            <div
              className="pixel"
              style={{
                marginTop: u(8),
                background: 'rgba(12, 9, 20, 0.85)',
                border: `${u(0.6)} solid #594433`,
                padding: `${u(3.5)} ${u(5)}`,
                fontSize: u(2.95),
                lineHeight: 1.95,
                color: '#d8cfe8',
              }}
            >
              {CONTROLS.map((line) => (
                <div key={line}>{line}</div>
              ))}
            </div>

            {hud && hud.rpg.level > 1 && (
              <div
                className="pixel"
                style={{ fontSize: u(3.1), color: '#ffb85c', marginTop: u(5) }}
              >
                SAVED HERO: LVL {hud.rpg.level} • {hud.rpg.totalKills} SLAIN • {hud.rpg.gold}G
              </div>
            )}
          </Overlay>
        )}

        {/* ==================== LIVE PLAY HUD ==================== */}
        {screen === 'play' && hud && (
          <div
            className="pixel pointer-events-none absolute inset-0 text-white"
            style={{ textShadow: `0 ${u(0.8)} 0 #050308` }}
          >
            {/* Top-Left: Level, HP Bar, XP Bar & Consumables */}
            <div style={{ position: 'absolute', left: u(4), top: u(3.5), width: u(104) }}>
              <div className="flex items-center" style={{ gap: u(2) }}>
                <div
                  style={{
                    background: '#2a1f16',
                    border: `${u(0.7)} solid #ffb85c`,
                    padding: `${u(0.9)} ${u(2)}`,
                    fontSize: u(3.2),
                    color: '#ffe066',
                  }}
                >
                  LV.{hud.rpg.level}
                </div>

                {/* HP Bar */}
                <div
                  className="relative flex-1"
                  style={{
                    height: u(6.2),
                    background: '#1c0d16',
                    border: `${u(0.7)} solid #d98299`,
                  }}
                >
                  <div
                    style={{
                      width: `${hpPct}%`,
                      height: '100%',
                      background: 'linear-gradient(90deg, #b82547, #ff4d6a)',
                    }}
                  />
                  <div
                    style={{
                      position: 'absolute',
                      inset: 0,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontSize: u(2.8),
                    }}
                  >
                    HP {hud.hp}/{hud.maxHp}
                  </div>
                </div>
              </div>

              {/* XP Bar */}
              <div
                style={{
                  marginTop: u(1.4),
                  height: u(2.4),
                  background: '#141022',
                  border: `${u(0.5)} solid #594b78`,
                }}
              >
                <div
                  style={{
                    width: `${xpPct}%`,
                    height: '100%',
                    background: '#ffe066',
                  }}
                />
              </div>

              {/* Torch, Flask, Dash & Gold Strip */}
              <div
                className="flex items-center"
                style={{ gap: u(3.2), marginTop: u(2), fontSize: u(3.1) }}
              >
                <span style={{ color: hud.rpg.torches > 0 ? '#ffb84d' : '#ff5268' }}>
                  🕯{hud.rpg.torches}/{hud.stats.maxTorches}
                </span>
                <span style={{ color: '#ff6b88' }}>
                  ♥{hud.rpg.flasks}/{hud.stats.maxFlasks}
                </span>
                <span style={{ color: '#ffd23f' }}>●{hud.rpg.gold}G</span>
                <span className="flex items-center" style={{ gap: u(1) }}>
                  {Array.from({ length: hud.maxDashes }).map((_, i) => (
                    <span
                      key={`dash_${i}`}
                      style={{
                        display: 'inline-block',
                        width: u(2.8),
                        height: u(2.8),
                        transform: 'rotate(45deg)',
                        background: i < hud.dashesLeft ? '#63f2ff' : 'transparent',
                        border: `${u(0.6)} solid #63f2ff`,
                      }}
                    />
                  ))}
                </span>
              </div>

              {hud.nearHearth && (
                <div style={{ fontSize: u(2.5), color: '#63e683', marginTop: u(1.2) }}>
                  ✚ HEARTH SANCTUARY ACTIVE
                </div>
              )}
            </div>

            {/* Top-Center: Warden Boss Health Bar when Aggroed */}
            {hud.bossName && (
              <div
                style={{
                  position: 'absolute',
                  left: '50%',
                  top: u(4),
                  transform: 'translateX(-50%)',
                  width: u(108),
                  textAlign: 'center',
                }}
              >
                <div style={{ fontSize: u(3), color: '#ffbe3d', marginBottom: u(1) }}>
                  👑 {hud.bossName.toUpperCase()}
                </div>
                <div
                  style={{
                    height: u(4.5),
                    background: '#1f0b14',
                    border: `${u(0.7)} solid #ffbe3d`,
                  }}
                >
                  <div
                    style={{
                      width: `${Math.max(0, (hud.bossHp / Math.max(1, hud.bossMaxHp)) * 100)}%`,
                      height: '100%',
                      background: 'linear-gradient(90deg, #b81d3a, #ff5947)',
                    }}
                  />
                </div>
              </div>
            )}

            {/* Top-Right: Fog-of-War Cave Minimap + Depth Info */}
            <div
              style={{
                position: 'absolute',
                right: u(4),
                top: u(3.5),
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'flex-end',
              }}
            >
              <div
                style={{
                  background: '#07060d',
                  border: `${u(0.8)} solid #7a6248`,
                  padding: u(0.8),
                  boxShadow: `0 ${u(1)} 0 #050308`,
                }}
              >
                <canvas
                  ref={minimapRef}
                  width={114}
                  height={56}
                  style={{
                    width: u(56),
                    height: u(28),
                    display: 'block',
                    imageRendering: 'pixelated',
                  }}
                />
              </div>
              <div
                style={{
                  fontSize: u(2.9),
                  color: '#ffd27d',
                  marginTop: u(1.5),
                  textAlign: 'right',
                }}
              >
                {hud.floorName.toUpperCase()}
              </div>
              {hud.depth > 0 && (
                <div style={{ fontSize: u(2.5), color: '#b5abc9', marginTop: u(0.8) }}>
                  MONSTERS: {hud.enemiesAlive}/{hud.enemiesTotal}
                </div>
              )}
            </div>

            {/* Bottom-Left: Subtle Hotkey Hint */}
            <div
              style={{
                position: 'absolute',
                left: u(4),
                bottom: u(4),
                fontSize: u(2.5),
                color: '#b5abc9',
                opacity: 0.85,
              }}
            >
              [LMB/J] SLASH/MINE • [RMB/F] TORCH • [Q] HEAL
            </div>

            {/* Bottom-Center: Interactive Station / Chest / Stairs Prompt or Sign */}
            {(hud.interactPrompt || hud.signText) && (
              <div
                style={{
                  position: 'absolute',
                  left: '50%',
                  bottom: u(14),
                  transform: 'translateX(-50%)',
                  background: 'rgba(18, 13, 29, 0.94)',
                  border: `${u(0.8)} solid ${hud.interactPrompt ? '#63e683' : '#ffb85c'}`,
                  padding: `${u(2.2)} ${u(4.5)}`,
                  textAlign: 'center',
                  maxWidth: u(210),
                }}
              >
                {hud.interactPrompt ? (
                  <div style={{ fontSize: u(3.5), color: '#63e683' }}>{hud.interactPrompt}</div>
                ) : (
                  <>
                    <div style={{ fontSize: u(2.8), color: '#ffb85c', marginBottom: u(1) }}>
                      * {hud.signTitle}
                    </div>
                    <div style={{ fontSize: u(2.7), color: '#f2eadf', lineHeight: 1.5 }}>
                      {hud.signText}
                    </div>
                  </>
                )}
              </div>
            )}

            {/* Bottom-Right: Clickable RPG Action Dock */}
            <div
              className="pointer-events-auto flex items-center"
              style={{ position: 'absolute', right: u(4), bottom: u(3.5), gap: u(2) }}
            >
              <button
                type="button"
                onClick={() => setScreen('bag')}
                className="pixel relative cursor-pointer hover:brightness-115"
                style={{
                  fontSize: u(2.8),
                  padding: `${u(1.6)} ${u(2.6)}`,
                  background: '#221a30',
                  color: '#f2eadf',
                  border: `${u(0.7)} solid #9c89b8`,
                }}
              >
                [TAB] BAG
                {hud.newBagCount > 0 && (
                  <span
                    style={{
                      marginLeft: u(1.2),
                      background: '#63e683',
                      color: '#061f0d',
                      padding: `${u(0.3)} ${u(1)}`,
                      fontSize: u(2.4),
                    }}
                  >
                    +{hud.newBagCount}
                  </span>
                )}
              </button>

              <button
                type="button"
                onClick={() => setScreen('skills')}
                className={`pixel cursor-pointer hover:brightness-115 ${
                  hud.rpg.skillPoints > 0 ? 'pulse-pixel' : ''
                }`}
                style={{
                  fontSize: u(2.8),
                  padding: `${u(1.6)} ${u(2.6)}`,
                  background: hud.rpg.skillPoints > 0 ? '#3d2c10' : '#221a30',
                  color: hud.rpg.skillPoints > 0 ? '#ffe066' : '#f2eadf',
                  border: `${u(0.7)} solid ${hud.rpg.skillPoints > 0 ? '#ffe066' : '#9c89b8'}`,
                }}
              >
                [T] SKILLS {hud.rpg.skillPoints > 0 ? `(${hud.rpg.skillPoints})` : ''}
              </button>

              <button
                type="button"
                onClick={() => setScreen('lift')}
                className="pixel cursor-pointer hover:brightness-115"
                style={{
                  fontSize: u(2.8),
                  padding: `${u(1.6)} ${u(2.6)}`,
                  background: '#162922',
                  color: '#63e683',
                  border: `${u(0.7)} solid #47b872`,
                }}
              >
                [L] LIFT
              </button>

              <button
                type="button"
                onClick={() => setScreen('pause')}
                className="pixel cursor-pointer hover:brightness-115"
                style={{
                  fontSize: u(2.8),
                  padding: `${u(1.6)} ${u(2.2)}`,
                  background: '#221a30',
                  color: '#cfc6e6',
                  border: `${u(0.7)} solid #6e638a`,
                }}
              >
                II
              </button>
            </div>
          </div>
        )}

        {/* ==================== INVENTORY & ORE FORGE MODAL ==================== */}
        {screen === 'bag' && hud && gameRef.current && (
          <Overlay dim={0.68}>
            <BagForgeModal
              game={gameRef.current}
              rpg={hud.rpg}
              stats={hud.stats}
              onRefresh={refreshHud}
              onClose={() => setScreen('play')}
            />
          </Overlay>
        )}

        {/* ==================== SKILL TREE MODAL ==================== */}
        {screen === 'skills' && hud && gameRef.current && (
          <Overlay dim={0.68}>
            <SkillTreeModal
              game={gameRef.current}
              rpg={hud.rpg}
              onRefresh={refreshHud}
              onClose={() => setScreen('play')}
            />
          </Overlay>
        )}

        {/* ==================== MINE LIFT DEPTH SELECTOR ==================== */}
        {screen === 'lift' && hud && (
          <Overlay dim={0.68}>
            <DepthLiftModal
              rpg={hud.rpg}
              currentDepth={hud.depth}
              onSelectDepth={(d) => beginPlayAtDepth(d)}
              onClose={() => setScreen('play')}
            />
          </Overlay>
        )}

        {/* ==================== PAUSE MENU ==================== */}
        {screen === 'pause' && hud && (
          <Overlay dim={0.72}>
            <div style={{ ...PANEL, textAlign: 'center', minWidth: u(155) }}>
              <div
                className="pixel"
                style={{ fontSize: u(8), color: '#ffd27d', marginBottom: u(6) }}
              >
                DELVE PAUSED
              </div>

              <div className="flex flex-col items-center" style={{ gap: u(4) }}>
                <PxButton onClick={() => setScreen('play')} size={4.8}>
                  RESUME DELVE
                </PxButton>
                {hud.depth > 0 && (
                  <PxButton
                    tone="emerald"
                    size={4.4}
                    onClick={() => beginPlayAtDepth(0)}
                  >
                    RETURN TO OUTPOST CAMP
                  </PxButton>
                )}
                <PxButton tone="ghost" size={4.2} onClick={toggleMute}>
                  SOUND: {muted ? 'OFF' : 'ON'}
                </PxButton>
                <PxButton
                  tone="ghost"
                  size={4.2}
                  onClick={() => {
                    setConfirmReset(false);
                    setScreen('title');
                  }}
                >
                  TITLE SCREEN
                </PxButton>

                {!confirmReset ? (
                  <PxButton
                    tone="crimson"
                    size={3.5}
                    onClick={() => setConfirmReset(true)}
                  >
                    RESET CHARACTER SAVE
                  </PxButton>
                ) : (
                  <PxButton
                    tone="crimson"
                    size={3.5}
                    onClick={() => {
                      gameRef.current?.resetSaveAndRestart();
                      setConfirmReset(false);
                      refreshHud();
                      setScreen('play');
                    }}
                  >
                    CONFIRM WIPE SAVE?
                  </PxButton>
                )}
              </div>

              <div
                className="pixel"
                style={{
                  marginTop: u(6),
                  fontSize: u(2.7),
                  lineHeight: 1.85,
                  color: '#c9bfe0',
                  textAlign: 'left',
                }}
              >
                {CONTROLS.map((c) => (
                  <div key={c}>{c}</div>
                ))}
              </div>
            </div>
          </Overlay>
        )}
      </div>
    </div>
  );
}
