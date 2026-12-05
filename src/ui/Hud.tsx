import { useEffect, useState, type RefObject } from 'react';
import type { HudState } from '../game/engine';
import { keyLabel } from '../game/input';
import { Bar, C, KeyCap, PixelIcon, fs, u, type Screen, type Toast } from './ui';

// Remembers the last floor announced so the banner only plays when the floor actually changes.
let lastAnnouncedFloor = '';

function Chip({ color, icon, label }: { color: string; icon: string; label: string }) {
  return (
    <span
      className="flex items-center"
      style={{
        gap: u(0.8),
        fontSize: fs(1.9),
        color,
        background: 'rgba(12, 9, 20, 0.8)',
        border: `${u(0.4)} solid ${color}`,
        padding: `${u(0.6)} ${u(1.2)}`,
      }}
    >
      <PixelIcon name={icon} scale={1} />
      {label}
    </span>
  );
}

function HotSlot({ icon, k, label, disabled = false }: { icon: string; k: string; label: string; disabled?: boolean }) {
  return (
    <div className="flex flex-col items-center" style={{ gap: u(1), opacity: disabled ? 0.4 : 1 }}>
      <div
        className="flex items-center justify-center"
        style={{
          width: u(13),
          height: u(13),
          background: 'rgba(14, 11, 22, 0.82)',
          border: `${u(0.6)} solid ${C.line2}`,
        }}
      >
        <PixelIcon name={icon} scale={1} />
      </div>
      <KeyCap label={k} dim={disabled} />
      <span style={{ fontSize: fs(1.7), color: C.dim }}>{label}</span>
    </div>
  );
}

function MenuButton({
  icon,
  label,
  hotkey,
  badge,
  hot,
  onClick,
}: {
  icon: string;
  label: string;
  hotkey: string;
  badge?: number;
  hot?: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`pixel relative flex cursor-pointer items-center hover:brightness-115 ${hot ? 'pulse-pixel' : ''}`}
      style={{
        gap: u(1.2),
        fontSize: fs(2.4),
        padding: `${u(1.6)} ${u(2.2)}`,
        background: hot ? '#3d2c10' : 'rgba(26, 20, 40, 0.92)',
        color: hot ? C.gold : C.text,
        border: `${u(0.6)} solid ${hot ? C.gold : '#9c89b8'}`,
        boxShadow: `0 ${u(0.8)} 0 #050308`,
      }}
    >
      <PixelIcon name={icon} scale={1} />
      <span>{label}</span>
      <KeyCap label={hotkey} />
      {badge !== undefined && badge > 0 && (
        <span
          style={{
            position: 'absolute',
            top: u(-2),
            right: u(-2),
            background: hot ? C.gold : C.green,
            color: '#061f0d',
            fontSize: fs(2),
            padding: `${u(0.4)} ${u(1)}`,
            border: `${u(0.4)} solid #050308`,
          }}
        >
          {badge}
        </span>
      )}
    </button>
  );
}

export function Hud({
  hud,
  toasts,
  onOpen,
  touch,
  minimapRef,
}: {
  hud: HudState;
  toasts: Toast[];
  onOpen: (s: Screen) => void;
  touch: boolean;
  minimapRef: RefObject<HTMLCanvasElement | null>;
}) {
  const hpPct = Math.max(0, Math.min(100, (hud.hp / Math.max(1, hud.maxHp)) * 100));
  const xpPct = Math.max(0, Math.min(100, (hud.rpg.xp / Math.max(1, hud.rpg.xpNext)) * 100));
  const low = hpPct < 30 && !hud.dead;
  const [banner, setBanner] = useState<{ title: string; sub: string } | null>(null);

  useEffect(() => {
    if (hud.floorName === lastAnnouncedFloor) return;
    lastAnnouncedFloor = hud.floorName;
    setBanner({ title: hud.floorName, sub: hud.subtitle });
    const t = window.setTimeout(() => setBanner(null), 3400);
    return () => window.clearTimeout(t);
  }, [hud.floorName, hud.subtitle]);

  const bossPct = Math.max(0, (hud.bossHp / Math.max(1, hud.bossMaxHp)) * 100);

  return (
    <div className="pixel pointer-events-none absolute inset-0 text-white" style={{ textShadow: `0 ${u(0.7)} 0 #050308` }}>
      {low && (
        <div
          className="absolute inset-0"
          style={{ boxShadow: `inset 0 0 ${u(24)} rgba(255, 40, 70, 0.5)`, animation: 'lowHp 0.9s ease-in-out infinite' }}
        />
      )}

      {/* ---------------- Top-left: vitals ---------------- */}
      <div style={{ position: 'absolute', left: u(4), top: u(3.5), width: u(108) }}>
        <div className="flex items-center" style={{ gap: u(2) }}>
          <div
            className="flex items-center"
            style={{
              gap: u(1),
              background: '#2a1f16',
              border: `${u(0.7)} solid ${C.amber}`,
              padding: `${u(0.9)} ${u(1.8)}`,
              fontSize: fs(3),
              color: C.gold,
            }}
          >
            <PixelIcon name="star" scale={1} />
            {hud.rpg.level}
          </div>
          <div className="relative flex-1" style={{ height: u(6.4), background: '#1c0d16', border: `${u(0.7)} solid #d98299` }}>
            <div
              style={{
                position: 'absolute',
                inset: 0,
                width: `${hpPct}%`,
                background: '#ffe9a8',
                transition: 'width 0.7s ease-out 0.25s',
              }}
            />
            <div
              style={{
                position: 'absolute',
                inset: 0,
                width: `${hpPct}%`,
                background: 'linear-gradient(90deg, #b82547, #ff4d6a)',
                transition: 'width 0.12s linear',
              }}
            />
            <div className="absolute inset-0 flex items-center justify-center" style={{ fontSize: fs(2.7), gap: u(1) }}>
              <PixelIcon name="heart" scale={1} />
              {hud.hp}/{hud.maxHp}
            </div>
          </div>
        </div>

        <div className="flex items-center" style={{ gap: u(1.5), marginTop: u(1.4) }}>
          <div className="flex-1">
            <Bar pct={xpPct} color={C.gold} height={2.2} />
          </div>
          <span style={{ fontSize: fs(1.8), color: C.dim }}>
            XP {hud.rpg.xp}/{hud.rpg.xpNext}
          </span>
        </div>

        <div className="flex items-center" style={{ gap: u(3.2), marginTop: u(2), fontSize: fs(2.8) }}>
          <span className="flex items-center" style={{ gap: u(1), color: hud.rpg.torches > 0 ? '#ffb84d' : C.red }}>
            <PixelIcon name="torch" scale={1} />
            {hud.rpg.torches}/{hud.stats.maxTorches}
          </span>
          <span className="flex items-center" style={{ gap: u(1), color: '#ff6b88' }}>
            <PixelIcon name="flask" scale={1} />
            {hud.rpg.flasks}/{hud.stats.maxFlasks}
          </span>
          <span className="flex items-center" style={{ gap: u(1), color: '#ffd23f' }}>
            <PixelIcon name="coin" scale={1} />
            {hud.rpg.gold}
          </span>
          <span className="flex items-center" style={{ gap: u(1.4) }}>
            {Array.from({ length: hud.maxDashes }).map((_, i) => (
              <span
                key={i}
                style={{
                  display: 'inline-block',
                  width: u(2.6),
                  height: u(2.6),
                  transform: 'rotate(45deg)',
                  background: i < hud.dashesLeft ? '#63f2ff' : 'transparent',
                  border: `${u(0.6)} solid #63f2ff`,
                }}
              />
            ))}
          </span>
        </div>

        <div className="flex flex-wrap" style={{ gap: u(1.2), marginTop: u(1.6) }}>
          {hud.nearHearth && <Chip color={C.green} icon="hearth" label="HEARTH" />}
          {hud.haste && <Chip color={C.cyan} icon="bolt" label="HASTE" />}
          {hud.rush && <Chip color={C.red} icon="wing" label="RUSH" />}
          {hud.floorCleared && <Chip color={C.green} icon="check" label="CLEARED" />}
        </div>
      </div>

      {/* ---------------- Top-right: minimap, depth, contracts ---------------- */}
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
        <div style={{ background: '#07060d', border: `${u(0.8)} solid #7a6248`, padding: u(0.8), boxShadow: `0 ${u(1)} 0 #050308` }}>
          <canvas
            ref={minimapRef}
            width={114}
            height={56}
            style={{
              width: u(56),
              height: u((56 * hud.mapH) / Math.max(1, hud.mapW)),
              display: 'block',
              imageRendering: 'pixelated',
            }}
          />
        </div>
        <div style={{ fontSize: fs(2.5), color: '#ffd27d', marginTop: u(1.5), textAlign: 'right' }}>{hud.floorName.toUpperCase()}</div>
        {hud.depth > 0 && (
          <div
            className="flex items-center"
            style={{ gap: u(1), fontSize: fs(2.2), color: hud.floorCleared ? C.green : '#b5abc9', marginTop: u(0.8) }}
          >
            <PixelIcon name="skull" scale={1} />
            {hud.floorCleared ? 'ALL CLEAR' : `${hud.enemiesAlive}/${hud.enemiesTotal} LEFT`}
          </div>
        )}
        {hud.settings.showFps && (
          <div
            style={{
              fontSize: fs(1.8),
              color: hud.fps >= 58 ? C.green : C.amber,
              background: 'rgba(12, 9, 20, 0.78)',
              border: `${u(0.4)} solid ${C.line2}`,
              padding: `${u(0.5)} ${u(1.2)}`,
              marginTop: u(0.9),
            }}
          >
            {hud.fps} FPS · {hud.frameMs.toFixed(1)}MS
          </div>
        )}
        <div style={{ marginTop: u(2.5), width: u(62), display: 'flex', flexDirection: 'column', gap: u(1.4) }}>
          {hud.rpg.contracts.map((c) => (
            <div
              key={c.id}
              style={{
                background: 'rgba(12, 9, 20, 0.74)',
                border: `${u(0.5)} solid ${C.line2}`,
                padding: `${u(1)} ${u(1.5)}`,
              }}
            >
              <div className="flex items-center justify-between" style={{ fontSize: fs(1.9) }}>
                <span className="flex items-center" style={{ gap: u(1), color: C.text }}>
                  <PixelIcon name={c.icon} scale={1} />
                  {c.title.toUpperCase()}
                </span>
                <span style={{ color: C.gold }}>
                  {c.progress}/{c.target}
                </span>
              </div>
              <div style={{ marginTop: u(0.8) }}>
                <Bar pct={(c.progress / c.target) * 100} color={C.gold} height={1.2} />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* ---------------- Top-centre: boss bar, toasts, floor banner ---------------- */}
      {hud.bossName && (
        <div style={{ position: 'absolute', left: '50%', top: u(4), transform: 'translateX(-50%)', width: u(104), textAlign: 'center' }}>
          <div className="flex items-center justify-center" style={{ fontSize: fs(2.6), color: '#ffbe3d', marginBottom: u(1), gap: u(1.5) }}>
            <PixelIcon name="crown" scale={1} />
            {hud.bossName.toUpperCase()}
          </div>
          <div style={{ height: u(4.2), background: '#1f0b14', border: `${u(0.7)} solid #ffbe3d` }}>
            <div style={{ width: `${bossPct}%`, height: '100%', background: 'linear-gradient(90deg, #b81d3a, #ff5947)', transition: 'width 0.15s linear' }} />
          </div>
        </div>
      )}

      <div
        style={{
          position: 'absolute',
          left: '50%',
          top: u(hud.bossName ? 16 : 5),
          transform: 'translateX(-50%)',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: u(1.2),
        }}
      >
        {toasts.map((t) => (
          <div
            key={t.id}
            className="toast-in flex items-center"
            style={{
              gap: u(1.5),
              fontSize: fs(2.5),
              color: t.color,
              background: 'rgba(12, 9, 20, 0.92)',
              border: `${u(0.6)} solid ${t.color}`,
              padding: `${u(1.4)} ${u(3)}`,
              whiteSpace: 'nowrap',
            }}
          >
            {t.icon && <PixelIcon name={t.icon} scale={1} />}
            {t.text}
          </div>
        ))}
      </div>

      {banner && !hud.dead && (
        <div
          className="banner-fade"
          style={{ position: 'absolute', left: '50%', top: u(52), transform: 'translateX(-50%)', textAlign: 'center', width: u(240) }}
        >
          <div style={{ fontSize: fs(6.4), color: '#ffd27d', textShadow: `0 ${u(1.2)} 0 #6e3512, 0 0 ${u(6)} rgba(255,162,64,0.6)` }}>
            {banner.title.toUpperCase()}
          </div>
          <div style={{ fontSize: fs(2.6), color: '#e6d8c3', marginTop: u(2.4), lineHeight: 1.09 }}>{banner.sub}</div>
        </div>
      )}

      {/* ---------------- Combo pips ---------------- */}
      {hud.combo >= 2 && !hud.dead && (
        <div style={{ position: 'absolute', right: u(6), top: u(100), textAlign: 'right' }}>
          <div style={{ fontSize: fs(2.4), color: hud.combo === 3 ? C.gold : C.dim }}>{hud.combo === 3 ? 'FINISHER!' : 'COMBO'}</div>
          <div className="flex justify-end" style={{ gap: u(1), marginTop: u(1) }}>
            {[1, 2, 3].map((n) => (
              <span
                key={n}
                style={{
                  width: u(5),
                  height: u(2.2),
                  background: n <= hud.combo ? (hud.combo === 3 ? C.gold : '#ffffff') : 'rgba(255,255,255,0.16)',
                }}
              />
            ))}
          </div>
        </div>
      )}

      {/* ---------------- Bottom-left: action hotbar ---------------- */}
      {!touch && hud.settings.hints && (
        <div className="flex items-end" style={{ position: 'absolute', left: u(4), bottom: u(3.5), gap: u(2) }}>
          <HotSlot icon="sword" k={keyLabel('attack')} label="SLASH" />
          <HotSlot icon="torch" k={keyLabel('torch')} label="TORCH" disabled={hud.rpg.torches <= 0} />
          <HotSlot icon="dash" k={keyLabel('dash')} label="DASH" />
          <HotSlot icon="flask" k={keyLabel('heal')} label="FLASK" disabled={hud.rpg.flasks <= 0} />
          {hud.interactPrompt && <HotSlot icon="arrow" k={keyLabel('interact')} label="USE" />}
        </div>
      )}

      {/* ---------------- Bottom-centre: prompts ---------------- */}
      {(hud.interactPrompt || hud.signText) && !hud.dead && (
        <div
          style={{
            position: 'absolute',
            left: '50%',
            bottom: u(touch ? 64 : 26),
            transform: 'translateX(-50%)',
            background: 'rgba(18, 13, 29, 0.94)',
            border: `${u(0.8)} solid ${hud.interactPrompt ? C.green : C.amber}`,
            padding: `${u(2)} ${u(4)}`,
            textAlign: 'center',
            maxWidth: u(200),
          }}
        >
          {hud.interactPrompt ? (
            <div style={{ fontSize: fs(3.2), color: C.green }}>{hud.interactPrompt}</div>
          ) : (
            <>
              <div style={{ fontSize: fs(2.5), color: C.amber, marginBottom: u(1.2) }}>* {hud.signTitle}</div>
              <div style={{ fontSize: fs(2.4), color: C.text, lineHeight: 1.09 }}>{hud.signText}</div>
            </>
          )}
        </div>
      )}

      {/* ---------------- Bottom-right: menu dock ---------------- */}
      <div
        className="pointer-events-auto flex items-center"
        style={
          touch
            ? { position: 'absolute', left: '50%', bottom: u(3), transform: 'translateX(-50%)', gap: u(1.5) }
            : { position: 'absolute', right: u(4), bottom: u(3.5), gap: u(1.8) }
        }
      >
        <MenuButton icon="bag" label="BAG" hotkey="TAB" badge={hud.newBagCount} onClick={() => onOpen('bag')} />
        <MenuButton
          icon="star"
          label="SKILLS"
          hotkey="T"
          badge={hud.rpg.skillPoints}
          hot={hud.rpg.skillPoints > 0}
          onClick={() => onOpen('skills')}
        />
        <MenuButton icon="map" label="MAP" hotkey="M" onClick={() => onOpen('map')} />
        <MenuButton icon="scroll" label="JOBS" hotkey="O" onClick={() => onOpen('contracts')} />
        <MenuButton icon="gear" label="MENU" hotkey="ESC" onClick={() => onOpen('pause')} />
      </div>

      {/* ---------------- Death ---------------- */}
      {hud.dead && (
        <div
          className="absolute inset-0 flex flex-col items-center justify-center"
          style={{ background: 'rgba(20, 2, 8, 0.55)' }}
        >
          <div style={{ fontSize: fs(9), color: C.red, textShadow: `0 ${u(1.4)} 0 #2a0410` }}>YOU FELL</div>
          <div style={{ fontSize: fs(2.8), color: C.text, marginTop: u(4), lineHeight: 1.29, textAlign: 'center' }}>
            The dark takes you back to camp.
            <br />
            Your gear, gold and skills are safe.
          </div>
        </div>
      )}
    </div>
  );
}
