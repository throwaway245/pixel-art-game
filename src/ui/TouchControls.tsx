import { useRef, useState } from 'react';
import type { Game } from '../game/engine';
import type { Action } from '../game/input';
import { PixelIcon, u } from './ui';

function PadButton({
  game,
  action,
  icon,
  size,
  color,
}: {
  game: Game;
  action: Action;
  icon: string;
  size: number;
  color: string;
}) {
  const [down, setDown] = useState(false);
  const set = (v: boolean) => {
    setDown(v);
    game.setVirtual(action, v);
  };
  return (
    <button
      type="button"
      onPointerDown={(e) => {
        e.preventDefault();
        e.currentTarget.setPointerCapture(e.pointerId);
        set(true);
      }}
      onPointerUp={() => set(false)}
      onPointerCancel={() => set(false)}
      onLostPointerCapture={() => set(false)}
      className="flex items-center justify-center"
      style={{
        width: u(size),
        height: u(size),
        borderRadius: '50%',
        background: down ? color : 'rgba(20, 15, 32, 0.72)',
        border: `${u(0.8)} solid ${color}`,
        touchAction: 'none',
        opacity: down ? 1 : 0.85,
      }}
    >
      <PixelIcon name={icon} scale={2} />
    </button>
  );
}

/** Virtual stick + action buttons for phones and tablets. */
export function TouchControls({ game }: { game: Game }) {
  const stickRef = useRef<HTMLDivElement>(null);
  const [knob, setKnob] = useState({ x: 0, y: 0 });

  const move = (e: React.PointerEvent) => {
    const el = stickRef.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    let dx = (e.clientX - (r.left + r.width / 2)) / (r.width / 2);
    let dy = (e.clientY - (r.top + r.height / 2)) / (r.height / 2);
    const len = Math.hypot(dx, dy);
    if (len > 1) {
      dx /= len;
      dy /= len;
    }
    setKnob({ x: dx, y: dy });
    game.setVirtualAxis(dx, dy);
  };
  const end = () => {
    setKnob({ x: 0, y: 0 });
    game.setVirtualAxis(0, 0);
  };

  return (
    <div className="pointer-events-none absolute inset-0">
      {/* Left: movement stick */}
      <div
        ref={stickRef}
        onPointerDown={(e) => {
          e.preventDefault();
          e.currentTarget.setPointerCapture(e.pointerId);
          move(e);
        }}
        onPointerMove={(e) => {
          if (e.buttons || e.pressure > 0) move(e);
        }}
        onPointerUp={end}
        onPointerCancel={end}
        onLostPointerCapture={end}
        style={{
          position: 'absolute',
          left: u(6),
          bottom: u(6),
          width: u(46),
          height: u(46),
          borderRadius: '50%',
          background: 'rgba(20, 15, 32, 0.5)',
          border: `${u(0.8)} solid rgba(156, 137, 184, 0.7)`,
          touchAction: 'none',
          pointerEvents: 'auto',
        }}
      >
        <div
          style={{
            position: 'absolute',
            left: '50%',
            top: '50%',
            width: u(18),
            height: u(18),
            marginLeft: u(-9),
            marginTop: u(-9),
            borderRadius: '50%',
            background: 'rgba(255, 184, 92, 0.85)',
            transform: `translate(calc(var(--u) * ${(knob.x * 14).toFixed(2)}), calc(var(--u) * ${(knob.y * 14).toFixed(2)}))`,
          }}
        />
      </div>

      {/* Right: action cluster */}
      <div className="pointer-events-auto" style={{ position: 'absolute', right: u(5), bottom: u(5), width: u(78), height: u(62) }}>
        <div style={{ position: 'absolute', right: u(24), bottom: 0 }}>
          <PadButton game={game} action="jump" icon="arrow" size={20} color="#63e683" />
        </div>
        <div style={{ position: 'absolute', right: 0, bottom: u(18) }}>
          <PadButton game={game} action="attack" icon="sword" size={22} color="#ffb85c" />
        </div>
        <div style={{ position: 'absolute', right: u(26), bottom: u(26) }}>
          <PadButton game={game} action="torch" icon="torch" size={16} color="#ff9a3c" />
        </div>
        <div style={{ position: 'absolute', right: u(48), bottom: u(8) }}>
          <PadButton game={game} action="dash" icon="dash" size={15} color="#5ceeff" />
        </div>
        <div style={{ position: 'absolute', right: u(56), bottom: u(30) }}>
          <PadButton game={game} action="heal" icon="flask" size={13} color="#ff6b88" />
        </div>
        <div style={{ position: 'absolute', right: u(40), bottom: u(46) }}>
          <PadButton game={game} action="interact" icon="star" size={12} color="#ffe066" />
        </div>
      </div>
    </div>
  );
}
