import { useEffect, useState, type RefObject } from 'react';
import type { HudState } from '../game/engine';
import { keyLabel } from '../game/input';
import { getMineDifficulty } from '../game/rpg';
import { Bar, C, PixelIcon, fs, u, type Screen, type Toast } from './ui';

// Remembers the last floor announced so the banner only plays when the floor actually changes.
let lastAnnouncedFloor = '';

function CornerIconBtn({
  icon,
  title,
  badge,
  accent,
  hot,
  quiet = false,
  onClick,
}: {
  icon: string;
  title: string;
  badge?: number;
  accent?: string;
  hot?: boolean;
  quiet?: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      title={title}
      onClick={onClick}
      className={`pixel relative flex cursor-pointer items-center justify-center transition-opacity hover:opacity-100 ${hot ? 'pulse-pixel' : ''}`}
      style={{
        width: u(10.5),
        height: u(10.5),
        opacity: hot ? 0.95 : quiet ? 0.5 : 0.78,
        background: hot ? 'rgba(56, 38, 12, 0.85)' : 'rgba(10, 8, 16, 0.68)',
        border: `${u(0.45)} solid ${accent ?? 'rgba(156, 137, 184, 0.5)'}`,
      }}
    >
      <PixelIcon name={icon} scale={0.75} />
      {badge !== undefined && badge > 0 && (
        <span
          style={{
            position: 'absolute',
            top: u(-1.8),
            right: u(-1.8),
            background: hot ? C.gold : C.green,
            color: '#061f0d',
            fontSize: fs(1.6),
            lineHeight: 1,
            padding: `${u(0.35)} ${u(0.7)}`,
            border: `${u(0.35)} solid #050308`,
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
    const t = window.setTimeout(() => setBanner(null), 3000);
    return () => window.clearTimeout(t);
  }, [hud.floorName, hud.subtitle]);

  const bossPct = Math.max(0, (hud.bossHp / Math.max(1, hud.bossMaxHp)) * 100);
  const visibleToasts = toasts.slice(-2);

  return (
    <div className="pixel pointer-events-none absolute inset-0 text-white" style={{ textShadow: `0 ${u(0.55)} 0 #050308` }}>
      {low && (
        <div
          className="absolute inset-0"
          style={{ boxShadow: `inset 0 0 ${u(22)} rgba(255, 40, 70, 0.45)`, animation: 'lowHp 0.9s ease-in-out infinite' }}
        />
      )}

      {/* ---------------- Top-left: compact vitals ---------------- */}
      <div style={{ position: 'absolute', left: u(3.5), top: u(3), width: u(66) }}>
        <div className="flex items-center" style={{ gap: u(1.2) }}>
          <span
            className="flex items-center justify-center"
            style={{
              minWidth: u(8.5),
              height: u(4.6),
              background: 'rgba(22, 16, 14, 0.82)',
              border: `${u(0.45)} solid rgba(255, 184, 92, 0.72)`,
              padding: `0 ${u(1)}`,
              fontSize: fs(2.0),
              color: C.gold,
            }}
          >
            {hud.rpg.level}
          </span>
          <div
            className="relative flex-1"
            style={{
              height: u(4.6),
              background: 'rgba(18, 9, 14, 0.84)',
              border: `${u(0.45)} solid ${low ? C.red : 'rgba(217, 130, 153, 0.72)'}`,
            }}
          >
            <div
              style={{
                position: 'absolute',
                inset: 0,
                width: `${hpPct}%`,
                background: '#ffe9a8',
                transition: 'width 0.65s ease-out 0.2s',
              }}
            />
            <div
              style={{
                position: 'absolute',
                inset: 0,
                width: `${hpPct}%`,
                background: '#d93657',
                transition: 'width 0.1s linear',
              }}
            />
            <div
              className="absolute inset-0 flex items-center justify-center"
              style={{ fontSize: fs(1.9), color: '#fff5f7', opacity: 0.92 }}
            >
              {hud.hp}/{hud.maxHp}
            </div>
          </div>
          {hud.nearHearth && <PixelIcon name="hearth" scale={0.5} />}
          {hud.haste && <PixelIcon name="bolt" scale={0.5} />}
          {hud.rush && <PixelIcon name="wing" scale={0.5} />}
        </div>

        {/* Hairline XP strip flush under HP (no redundant text) */}
        <div
          style={{
            height: u(0.95),
            marginTop: u(0.7),
            background: 'rgba(14, 10, 22, 0.72)',
          }}
        >
          <div style={{ width: `${xpPct}%`, height: '100%', background: 'rgba(255, 224, 102, 0.82)', transition: 'width 0.25s ease-out' }} />
        </div>

        {/* Quiet inline resource counts + dash pips */}
        <div className="flex items-center" style={{ gap: u(2.6), marginTop: u(1.3), fontSize: fs(2.05), opacity: 0.9 }}>
          <span className="flex items-center" style={{ gap: u(0.65), color: hud.rpg.torches > 0 ? '#ffc46b' : C.red }}>
            <PixelIcon name="torch" scale={0.75} />
            {hud.rpg.torches}
          </span>
          <span className="flex items-center" style={{ gap: u(0.65), color: hud.rpg.flasks > 0 ? '#ff7d96' : C.faint }}>
            <PixelIcon name="flask" scale={0.75} />
            {hud.rpg.flasks}
          </span>
          <span className="flex items-center" style={{ gap: u(0.65), color: '#ffd859' }}>
            <PixelIcon name="coin" scale={0.75} />
            {hud.rpg.gold}
          </span>
          <span className="flex items-center" style={{ gap: u(1.0), marginLeft: u(0.4) }}>
            {Array.from({ length: hud.maxDashes }).map((_, i) => (
              <span
                key={i}
                style={{
                  display: 'inline-block',
                  width: u(1.9),
                  height: u(1.9),
                  transform: 'rotate(45deg)',
                  background: i < hud.dashesLeft ? '#63f2ff' : 'transparent',
                  border: `${u(0.45)} solid rgba(99, 242, 255, 0.85)`,
                }}
              />
            ))}
          </span>
        </div>
      </div>

      {/* ---------------- Top-right: sleek micro-minimap (optional) ---------------- */}
      <div
        style={{
          position: 'absolute',
          right: u(3.5),
          top: u(3),
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'flex-end',
        }}
      >
        {hud.settings.showMinimap && (
          <button
            type="button"
            title="Full Cavern Map [M]"
            onClick={() => onOpen('map')}
            className="pointer-events-auto cursor-pointer transition-opacity hover:opacity-100"
            style={{
              background: 'rgba(7, 6, 13, 0.78)',
              border: `${u(0.45)} solid rgba(130, 108, 86, 0.58)`,
              padding: u(0.45),
              opacity: 0.78,
            }}
          >
            <canvas
              ref={minimapRef}
              width={118}
              height={56}
              style={{
                width: u(38),
                height: u((38 * hud.mapH) / Math.max(1, hud.mapW)),
                display: 'block',
                imageRendering: 'pixelated',
              }}
            />
          </button>
        )}

        {hud.depth > 0 && (
          <div
            className="flex items-center"
            style={{ gap: u(1.4), fontSize: fs(1.85), color: hud.floorCleared ? C.green : 'rgba(218, 208, 232, 0.72)', marginTop: u(0.9) }}
          >
            <span style={{ color: 'rgba(255, 210, 125, 0.82)' }}>D{hud.depth}</span>
            <span style={{ color: getMineDifficulty(hud.difficulty).color }}>{hud.difficultyName.toUpperCase()}</span>
            <span className="flex items-center" style={{ gap: u(0.5) }}>
              <PixelIcon name={hud.floorCleared ? 'check' : 'skull'} scale={0.5} />
              {hud.floorCleared ? 'CLEAR' : hud.enemiesAlive}
            </span>
          </div>
        )}

        {hud.settings.showFps && (
          <div
            style={{
              fontSize: fs(1.6),
              color: hud.fps >= 58 ? C.green : C.amber,
              opacity: 0.78,
              marginTop: u(0.6),
            }}
          >
            {hud.fps} FPS
          </div>
        )}

        {/* Contract tracker hidden by default — toggleable in Settings */}
        {hud.settings.showContracts && (
          <div style={{ marginTop: u(1.8), width: u(52), display: 'flex', flexDirection: 'column', gap: u(1) }}>
            {hud.rpg.contracts.map((c) => (
              <div
                key={c.id}
                style={{
                  background: 'rgba(10, 8, 16, 0.62)',
                  border: `${u(0.35)} solid rgba(90, 78, 118, 0.5)`,
                  padding: `${u(0.6)} ${u(1.1)}`,
                }}
              >
                <div className="flex items-center justify-between" style={{ fontSize: fs(1.65) }}>
                  <span style={{ color: C.dim }}>{c.title.toUpperCase()}</span>
                  <span style={{ color: C.gold }}>
                    {c.progress}/{c.target}
                  </span>
                </div>
                <div style={{ marginTop: u(0.45) }}>
                  <Bar pct={(c.progress / c.target) * 100} color={C.gold} height={0.85} />
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* ---------------- Top-centre: boss bar & compact toasts ---------------- */}
      {hud.bossName && (
        <div style={{ position: 'absolute', left: '50%', top: u(3.2), transform: 'translateX(-50%)', width: u(96), textAlign: 'center' }}>
          <div className="flex items-center justify-center" style={{ fontSize: fs(2.2), color: '#ffbe3d', marginBottom: u(0.7), gap: u(1) }}>
            <PixelIcon name="crown" scale={0.75} />
            {hud.bossName.toUpperCase()}
          </div>
          <div style={{ height: u(3.2), background: 'rgba(28, 9, 16, 0.88)', border: `${u(0.5)} solid #ffbe3d` }}>
            <div style={{ width: `${bossPct}%`, height: '100%', background: 'linear-gradient(90deg, #b81d3a, #ff5947)', transition: 'width 0.14s linear' }} />
          </div>
        </div>
      )}

      {visibleToasts.length > 0 && (
        <div
          style={{
            position: 'absolute',
            left: '50%',
            top: u(hud.bossName ? 13 : 3.5),
            transform: 'translateX(-50%)',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: u(0.9),
          }}
        >
          {visibleToasts.map((t) => (
            <div
              key={t.id}
              className="toast-in flex items-center"
              style={{
                gap: u(1.1),
                fontSize: fs(2.05),
                color: t.color,
                background: 'rgba(10, 8, 18, 0.8)',
                border: `${u(0.4)} solid ${t.color}`,
                padding: `${u(0.8)} ${u(2.1)}`,
                whiteSpace: 'nowrap',
              }}
            >
              {t.icon && <PixelIcon name={t.icon} scale={0.75} />}
              {t.text}
            </div>
          ))}
        </div>
      )}

      {banner && !hud.dead && (
        <div
          className="banner-fade"
          style={{ position: 'absolute', left: '50%', top: u(42), transform: 'translateX(-50%)', textAlign: 'center', width: u(220) }}
        >
          <div style={{ fontSize: fs(5.4), color: '#ffd27d', textShadow: `0 ${u(1)} 0 #59290d, 0 0 ${u(5)} rgba(255,162,64,0.45)` }}>
            {banner.title.toUpperCase()}
          </div>
          <div style={{ fontSize: fs(2.2), color: 'rgba(230, 216, 195, 0.88)', marginTop: u(1.6), lineHeight: 1.1 }}>{banner.sub}</div>
        </div>
      )}

      {/* ---------------- Subtle combo pips (only mid-combo) ---------------- */}
      {hud.combo >= 2 && !hud.dead && (
        <div className="flex items-center" style={{ position: 'absolute', left: u(3.5), top: u(16.5), gap: u(0.8), opacity: 0.88 }}>
          {[1, 2, 3].map((n) => (
            <span
              key={n}
              style={{
                width: u(3.4),
                height: u(1.1),
                background: n <= hud.combo ? (hud.combo === 3 ? C.gold : '#ffffff') : 'rgba(255,255,255,0.18)',
              }}
            />
          ))}
        </div>
      )}

      {/* ---------------- Bottom-left: optional compact key hints (OFF by default) ---------------- */}
      {!touch && hud.settings.hints && (
        <div
          className="flex items-center"
          style={{
            position: 'absolute',
            left: u(3.5),
            bottom: u(2.8),
            gap: u(2.4),
            fontSize: fs(1.65),
            color: 'rgba(210, 200, 224, 0.62)',
            background: 'rgba(8, 6, 14, 0.5)',
            padding: `${u(0.7)} ${u(1.8)}`,
          }}
        >
          <span>[{keyLabel('attack')}] SLASH</span>
          <span style={{ opacity: hud.rpg.torches > 0 ? 1 : 0.4 }}>[{keyLabel('torch')}] TORCH</span>
          <span>[{keyLabel('dash')}] DASH</span>
          <span style={{ opacity: hud.rpg.flasks > 0 ? 1 : 0.4 }}>[{keyLabel('heal')}] FLASK</span>
        </div>
      )}

      {/* ---------------- Bottom-centre: sleek contextual interact / lore pill ---------------- */}
      {(hud.interactPrompt || hud.signText) && !hud.dead && (
        <div
          style={{
            position: 'absolute',
            left: '50%',
            bottom: u(touch ? 56 : 9),
            transform: 'translateX(-50%)',
            background: 'rgba(11, 8, 19, 0.82)',
            border: `${u(0.45)} solid ${hud.interactPrompt ? 'rgba(99, 230, 131, 0.72)' : 'rgba(255, 184, 92, 0.58)'}`,
            padding: hud.interactPrompt ? `${u(0.95)} ${u(2.4)}` : `${u(1.4)} ${u(3)}`,
            textAlign: 'center',
            maxWidth: u(188),
          }}
        >
          {hud.interactPrompt ? (
            <div style={{ fontSize: fs(2.25), color: C.green, whiteSpace: 'nowrap' }}>{hud.interactPrompt}</div>
          ) : (
            <>
              <div style={{ fontSize: fs(1.9), color: C.amber, marginBottom: u(0.6) }}>{hud.signTitle}</div>
              <div style={{ fontSize: fs(1.95), color: '#e8dfd1', lineHeight: 1.15 }}>{hud.signText}</div>
            </>
          )}
        </div>
      )}

      {/* ---------------- Bottom-right: whisper-quiet menu icon (+ badge icons ONLY when pending) ---------------- */}
      <div
        className="pointer-events-auto flex items-center"
        style={
          touch
            ? { position: 'absolute', left: '50%', bottom: u(2.5), transform: 'translateX(-50%)', gap: u(1.2) }
            : { position: 'absolute', right: u(3.5), bottom: u(2.8), gap: u(1.2) }
        }
      >
        {(touch || hud.newBagCount > 0) && (
          <CornerIconBtn
            icon="bag"
            title="Bag & Forge [TAB]"
            badge={hud.newBagCount}
            accent={hud.newBagCount > 0 ? C.green : undefined}
            quiet={touch && hud.newBagCount === 0}
            onClick={() => onOpen('bag')}
          />
        )}
        {(touch || hud.rpg.skillPoints > 0) && (
          <CornerIconBtn
            icon="star"
            title="Skill Tree [T]"
            badge={hud.rpg.skillPoints}
            accent={hud.rpg.skillPoints > 0 ? C.gold : undefined}
            hot={hud.rpg.skillPoints > 0}
            quiet={touch && hud.rpg.skillPoints === 0}
            onClick={() => onOpen('skills')}
          />
        )}
        {touch && <CornerIconBtn icon="map" title="Map [M]" quiet onClick={() => onOpen('map')} />}
        {touch && <CornerIconBtn icon="scroll" title="Contracts [O]" quiet onClick={() => onOpen('contracts')} />}
        <CornerIconBtn icon="gear" title="Menu [ESC]  •  TAB Bag  •  T Skills  •  M Map  •  O Contracts" quiet onClick={() => onOpen('pause')} />
      </div>

      {/* ---------------- Death ---------------- */}
      {hud.dead && (
        <div
          className="absolute inset-0 flex flex-col items-center justify-center"
          style={{ background: 'rgba(20, 2, 8, 0.55)' }}
        >
          <div style={{ fontSize: fs(9), color: C.red, textShadow: `0 ${u(1.4)} 0 #2a0410` }}>YOU FELL</div>
          <div style={{ fontSize: fs(2.6), color: C.text, marginTop: u(4), lineHeight: 1.29, textAlign: 'center' }}>
            The dark takes you back to camp.
            <br />
            Your gear, gold and skills are safe.
          </div>
        </div>
      )}
    </div>
  );
}
