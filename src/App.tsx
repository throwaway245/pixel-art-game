import { useCallback, useEffect, useRef, useState, type CSSProperties } from 'react';
import { Game, type HudState } from './game/engine';
import { isGameKey } from './game/input';
import { DebugPanel } from './ui/DebugPanel';
import { Hud } from './ui/Hud';
import { Inventory } from './ui/Inventory';
import { ContractsModal, DifficultyModal, LiftModal, MapModal, PauseMenu, SettingsModal, TitleScreen } from './ui/Modals';
import { SkillTree } from './ui/SkillTree';
import { TouchControls } from './ui/TouchControls';
import { Overlay, fs, u, type Screen, type Toast } from './ui/ui';
import type { MineDifficultyId } from './game/rpg';

let toastId = 1;

export default function App() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const minimapRef = useRef<HTMLCanvasElement>(null);
  const gameRef = useRef<Game | null>(null);
  const screenRef = useRef<Screen>('title');
  const hudRef = useRef<HudState | null>(null);

  const [screen, setScreenState] = useState<Screen>('title');
  const [hud, setHud] = useState<HudState | null>(null);
  const [difficultyDepth, setDifficultyDepth] = useState(1);
  const [difficultyFrom, setDifficultyFrom] = useState<Screen>('play');
  const [toasts, setToasts] = useState<Toast[]>([]);
  const [settingsFrom, setSettingsFrom] = useState<Screen>('title');
  const [touchMode, setTouchMode] = useState(false);
  const [debugOpen, setDebugOpen] = useState(false);
  const debugOpenRef = useRef(false);

  // On-screen controls appear the first time the player actually touches the screen.
  useEffect(() => {
    const onTouch = (e: PointerEvent) => {
      if (e.pointerType === 'touch') setTouchMode(true);
    };
    window.addEventListener('pointerdown', onTouch, true);
    return () => window.removeEventListener('pointerdown', onTouch, true);
  }, []);

  const setScreen = useCallback((s: Screen) => {
    screenRef.current = s;
    setScreenState(s);
    // Drop focus so a focused menu button cannot be re-triggered by the jump key.
    (document.activeElement as HTMLElement | null)?.blur?.();
    const game = gameRef.current;
    if (game) {
      game.setPaused(s !== 'play');
      if (s === 'bag') game.clearNewBagBadge();
    }
  }, []);

  const refresh = useCallback(() => {
    const game = gameRef.current;
    if (!game) return;
    const h = game.getHud();
    hudRef.current = h;
    setHud(h);
  }, []);

  // Boot the pixel engine once
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const game = new Game(canvas);
    gameRef.current = game;
    (window as unknown as { __game?: Game }).__game = game;
    game.setPaused(true);
    game.start();
    setHud(game.getHud());
    return () => {
      game.stop();
      gameRef.current = null;
    };
  }, []);

  const beginPlay = useCallback(
    (depth: number, difficulty?: MineDifficultyId) => {
      const game = gameRef.current;
      if (!game) return;
      game.unlockAudio();
      game.enterDepth(depth, difficulty);
      setToasts([]);
      refresh();
      setScreen('play');
    },
    [refresh, setScreen]
  );

  const chooseDifficulty = (depth: number) => {
    const from = screenRef.current;
    setDifficultyFrom(from === 'title' || from === 'lift' ? from : 'play');
    setDifficultyDepth(depth);
    setScreen('difficulty');
  };

  const toggleDebug = useCallback((v?: boolean) => {
    const next = v ?? !debugOpenRef.current;
    debugOpenRef.current = next;
    setDebugOpen(next);
    (document.activeElement as HTMLElement | null)?.blur?.();
  }, []);

  const openSettings = (from: Screen) => {
    setSettingsFrom(from);
    setScreen('settings');
  };

  // Poll engine HUD (dirty-checked to avoid idle React re-renders), minimap, toasts and station requests
  useEffect(() => {
    let mmTick = 0;
    const id = window.setInterval(() => {
      const game = gameRef.current;
      if (!game) return;
      const playing = screenRef.current === 'play';
      const changed = playing ? game.getHudIfChanged() : null;
      if (changed) {
        hudRef.current = changed;
        setHud(changed);
      }
      if (playing && minimapRef.current && (mmTick++ & 1) === 0) {
        game.renderMinimap(minimapRef.current);
      }

      const evs = game.drainEvents();
      if (evs.length) {
        const added = evs.map((e) => ({ ...e, id: toastId++ }));
        setToasts((prev) => [...prev, ...added].slice(-2));
        for (const t of added) {
          window.setTimeout(() => setToasts((prev) => prev.filter((x) => x.id !== t.id)), 2700);
        }
      }

      const req = changed?.modalRequest;
      if (req && playing) {
        game.clearModalRequest();
        if (req === 'forge' || req === 'bag') setScreen('bag');
        else if (req === 'skills' || req === 'lift' || req === 'map' || req === 'contracts' || req === 'pause') setScreen(req);
        else if (req === 'difficulty') {
          setDifficultyDepth((hudRef.current?.depth ?? 0) + 1);
          setDifficultyFrom('play');
          setScreen('difficulty');
        }
      }
    }, 66);
    return () => window.clearInterval(id);
  }, [setScreen]);

  // Keyboard: menus + gameplay
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const game = gameRef.current;
      if (!game) return;
      const s = screenRef.current;

      // A focused button should handle its own Enter/Space; never let it eat gameplay keys.
      const focused = document.activeElement as HTMLElement | null;
      if (focused?.tagName === 'BUTTON') {
        if (s === 'play') focused.blur();
        else if (e.code === 'Enter' || e.code === 'Space') return;
      }

      // Debug / cheat menu: ` or F2 (never pauses the game).
      if ((e.code === 'Backquote' || e.code === 'F2') && s !== 'title') {
        e.preventDefault();
        if (!e.repeat) toggleDebug();
        return;
      }

      if (e.code === 'Tab') {
        e.preventDefault();
        if (s === 'play') setScreen('bag');
        else if (s === 'bag') setScreen('play');
        return;
      }
      if (e.repeat) {
        if (s === 'play' && isGameKey(e.code)) e.preventDefault();
        return;
      }

      const toggle = (target: Screen) => {
        if (s === 'play') {
          e.preventDefault();
          setScreen(target);
          return true;
        }
        if (s === target) {
          e.preventDefault();
          setScreen('play');
          return true;
        }
        return false;
      };

      if (e.code === 'KeyI' || e.code === 'KeyB') {
        if (toggle('bag')) return;
      } else if (e.code === 'KeyT' || e.code === 'KeyU') {
        if (toggle('skills')) return;
      } else if (e.code === 'KeyM') {
        if (toggle('map')) return;
      } else if (e.code === 'KeyO') {
        if (toggle('contracts')) return;
      } else if (e.code === 'KeyL') {
        if (s === 'lift') {
          e.preventDefault();
          setScreen('play');
          return;
        }
        if (s === 'play') {
          e.preventDefault();
          if (hudRef.current?.nearStation === 'lift') setScreen('lift');
          else game.pushEvent('THE MINE LIFT IS AT CAMP', '#ffb85c', 'lift');
          return;
        }
      } else if (e.code === 'Escape' || e.code === 'KeyP') {
        e.preventDefault();
        if (s === 'play') setScreen('pause');
        else if (s === 'difficulty') setScreen(difficultyFrom);
        else if (s !== 'title') setScreen('play');
        return;
      } else if (e.code === 'Enter' && s === 'title') {
        e.preventDefault();
        beginPlay(0);
        return;
      }

      if (s === 'play' && isGameKey(e.code)) {
        e.preventDefault();
        game.setKey(e.code, true);
      }
    };

    const onKeyUp = (e: KeyboardEvent) => {
      if (isGameKey(e.code)) gameRef.current?.setKey(e.code, false);
    };
    const onBlur = () => gameRef.current?.releaseAll();
    const onVisibility = () => {
      if (document.hidden && screenRef.current === 'play') setScreen('pause');
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    window.addEventListener('blur', onBlur);
    document.addEventListener('visibilitychange', onVisibility);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('blur', onBlur);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, [beginPlay, difficultyFrom, setScreen]);

  // Gamepad START / BACK open and close menus
  useEffect(() => {
    let start = false;
    let back = false;
    const id = window.setInterval(() => {
      let pads: (Gamepad | null)[] = [];
      try {
        pads = typeof navigator.getGamepads === 'function' ? navigator.getGamepads() : [];
      } catch {
        return;
      }
      let gp: Gamepad | null = null;
      for (const g of pads) {
        if (g && g.connected) {
          gp = g;
          break;
        }
      }
      if (!gp) return;
      const s = Boolean(gp.buttons[9]?.pressed);
      const b = Boolean(gp.buttons[8]?.pressed);
      const cur = screenRef.current;
      if (s && !start) {
        if (cur === 'play') setScreen('pause');
        else if (cur === 'difficulty') setScreen(difficultyFrom);
        else if (cur !== 'title') setScreen('play');
      }
      if (b && !back) {
        if (cur === 'play') setScreen('map');
        else if (cur === 'map') setScreen('play');
      }
      start = s;
      back = b;
    }, 110);
    return () => window.clearInterval(id);
  }, [difficultyFrom, setScreen, toggleDebug]);

  const game = gameRef.current;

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
          onPointerMove={(e) => gameRef.current?.onPointerMove(e.clientX, e.clientY)}
          onPointerDown={(e) => gameRef.current?.onPointerDown(e.button, e.clientX, e.clientY)}
          onPointerUp={(e) => gameRef.current?.onPointerUp(e.button)}
          className="block h-full w-full cursor-crosshair"
          // image-rendering is managed by the engine's pixel-perfect presenter
          style={{ touchAction: 'none' }}
        />

        {screen === 'title' && (
          <TitleScreen
            hud={hud}
            onStart={() => beginPlay(0)}
            onDeep={(d) => chooseDifficulty(d)}
            onNewGame={() => {
              gameRef.current?.resetSaveAndRestart();
              beginPlay(0);
            }}
            onSettings={() => openSettings('title')}
          />
        )}

        {screen === 'play' && hud && (
          <Hud hud={hud} toasts={toasts} onOpen={setScreen} touch={touchMode} minimapRef={minimapRef} />
        )}
        {screen === 'play' && touchMode && game && <TouchControls game={game} />}

        {screen === 'skills' && hud && game && (
          <SkillTree game={game} rpg={hud.rpg} onRefresh={refresh} onClose={() => setScreen('play')} />
        )}

        {screen === 'bag' && hud && game && (
          <Overlay>
            <Inventory game={game} rpg={hud.rpg} stats={hud.stats} onRefresh={refresh} onClose={() => setScreen('play')} />
          </Overlay>
        )}

        {screen === 'lift' && hud && (
          <Overlay>
            <LiftModal
              rpg={hud.rpg}
              currentDepth={hud.depth}
              onSelect={(d) => (d === 0 ? beginPlay(0) : chooseDifficulty(d))}
              onClose={() => setScreen('play')}
            />
          </Overlay>
        )}

        {screen === 'difficulty' && hud && (
          <Overlay>
            <DifficultyModal
              depth={difficultyDepth}
              rpg={hud.rpg}
              stats={hud.stats}
              currentDifficulty={hud.difficulty}
              onSelect={(tier) => beginPlay(difficultyDepth, tier)}
              onClose={() => setScreen(difficultyFrom)}
            />
          </Overlay>
        )}

        {screen === 'contracts' && hud && game && (
          <Overlay>
            <ContractsModal game={game} rpg={hud.rpg} onRefresh={refresh} onClose={() => setScreen('play')} />
          </Overlay>
        )}

        {screen === 'map' && game && (
          <Overlay>
            <MapModal game={game} hud={hud} onClose={() => setScreen('play')} />
          </Overlay>
        )}

        {screen === 'settings' && game && (
          <Overlay>
            <SettingsModal game={game} onClose={() => setScreen(settingsFrom)} />
          </Overlay>
        )}

        {screen === 'pause' && hud && (
          <Overlay>
            <PauseMenu
              hud={hud}
              onResume={() => setScreen('play')}
              onOpen={(target) => setScreen(target)}
              onSettings={() => openSettings('pause')}
              onCamp={() => beginPlay(0)}
              onTitle={() => setScreen('title')}
              onDebug={() => {
                setScreen('play');
                toggleDebug(true);
              }}
              onReset={() => {
                gameRef.current?.resetSaveAndRestart();
                refresh();
                setScreen('play');
              }}
            />
          </Overlay>
        )}

        {debugOpen && screen !== 'title' && game && (
          <DebugPanel
            game={game}
            depth={hud?.depth ?? 0}
            onClose={() => toggleDebug(false)}
            onRefresh={refresh}
            onDepth={(d) => {
              game.enterDepth(d);
              setToasts([]);
              refresh();
            }}
          />
        )}

        <div className="rotate-hint pixel absolute inset-0 flex-col items-center justify-center text-center" style={{ background: '#06050a', color: '#ffd27d', fontSize: fs(5), gap: u(4) }}>
          ROTATE YOUR DEVICE
          <span style={{ fontSize: fs(3), color: '#e6d8c3' }}>Emberdelve plays in landscape.</span>
        </div>
      </div>
    </div>
  );
}
