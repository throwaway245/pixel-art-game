import { memo, useEffect, useRef, type CSSProperties, type ReactNode } from 'react';
import { drawIcon } from '../game/icons';

/** One "native pixel" of the 320x180 game view, as a CSS length. */
export const u = (n: number) => `calc(var(--u) * ${n})`;

/**
 * Font size for UI text, given in the legacy "native pixel" units.
 * The UI font (Tiny5) is drawn on an 8-pixel em grid, so each of its design pixels
 * is snapped to a whole number of screen pixels. Glyphs stay razor sharp at any window size.
 */
export const fs = (n: number) => `calc(max(1px, round(nearest, calc(var(--u) * ${(n * 0.2).toFixed(3)} + 0.12px), 1px)) * 8)`;

export type Screen = 'title' | 'play' | 'pause' | 'bag' | 'skills' | 'lift' | 'difficulty' | 'map' | 'contracts' | 'settings';

export interface Toast {
  id: number;
  text: string;
  color: string;
  icon?: string;
}

export const C = {
  bg: '#0e0b16',
  panel: '#15101f',
  panel2: '#1c1630',
  inset: '#0b0812',
  line: '#3d2e24',
  line2: '#2f2742',
  amber: '#ffb85c',
  gold: '#ffe066',
  text: '#f2eadf',
  dim: '#a89ec4',
  faint: '#6e638a',
  green: '#63e683',
  red: '#ff4d6a',
  cyan: '#5ceeff',
  purple: '#cf6eff',
};

export const MODAL: CSSProperties = {
  width: u(300),
  height: u(166),
  background: 'rgba(14, 11, 22, 0.97)',
  border: `${u(1)} solid ${C.amber}`,
  boxShadow: `0 ${u(2)} 0 #050308, inset 0 0 0 ${u(0.8)} ${C.line}`,
  padding: u(5),
  display: 'flex',
  flexDirection: 'column',
  color: C.text,
};

export const INSET: CSSProperties = {
  background: C.panel,
  border: `${u(0.6)} solid ${C.line2}`,
  padding: u(3),
};

/** Renders one of the 8x8 pixel icons at an integer multiple of the native pixel size. */
export const PixelIcon = memo(function PixelIcon({
  name,
  scale = 2,
  style,
  className,
}: {
  name: string;
  scale?: number;
  style?: CSSProperties;
  className?: string;
}) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const g = ref.current?.getContext('2d');
    if (!g) return;
    g.clearRect(0, 0, 8, 8);
    drawIcon(g, name, 0, 0, 1);
  }, [name]);
  return (
    <canvas
      ref={ref}
      width={8}
      height={8}
      className={className}
      style={{
        width: u(8 * scale),
        height: u(8 * scale),
        imageRendering: 'pixelated',
        display: 'inline-block',
        flexShrink: 0,
        ...style,
      }}
    />
  );
});

type Tone = 'amber' | 'green' | 'ghost' | 'crimson' | 'purple' | 'cyan';

const TONES: Record<Tone, { bg: string; fg: string; border: string }> = {
  amber: { bg: '#ffb85c', fg: '#1c1005', border: '#ffe5b8' },
  green: { bg: '#63e683', fg: '#071f0e', border: '#c4ffd2' },
  cyan: { bg: '#5ceeff', fg: '#05202a', border: '#d2fbff' },
  purple: { bg: '#b45cff', fg: '#160726', border: '#e6c8ff' },
  crimson: { bg: '#9e2a3f', fg: '#ffe6eb', border: '#ff8fa3' },
  ghost: { bg: '#261e36', fg: C.text, border: '#8c7aa8' },
};

export function Btn({
  children,
  onClick,
  disabled = false,
  tone = 'amber',
  size = 3,
  style,
  title,
  className = '',
}: {
  children: ReactNode;
  onClick?: () => void;
  disabled?: boolean;
  tone?: Tone;
  size?: number;
  style?: CSSProperties;
  title?: string;
  className?: string;
}) {
  const t = TONES[tone];
  return (
    <button
      type="button"
      disabled={disabled}
      onClick={onClick}
      title={title}
      className={`pixel cursor-pointer select-none transition-[filter,transform] hover:brightness-110 active:translate-y-[1px] disabled:cursor-not-allowed disabled:opacity-40 ${className}`}
      style={{
        fontSize: fs(size),
        padding: `${u(size * 0.5)} ${u(size * 0.9)}`,
        background: t.bg,
        color: t.fg,
        border: `${u(0.6)} solid ${t.border}`,
        boxShadow: `0 ${u(0.8)} 0 #050308`,
        whiteSpace: 'nowrap',
        lineHeight: 1.2,
        ...style,
      }}
    >
      {children}
    </button>
  );
}

export function KeyCap({ label, dim = false }: { label: string; dim?: boolean }) {
  return (
    <span
      className="pixel inline-block"
      style={{
        fontSize: fs(2.2),
        padding: `${u(0.5)} ${u(1)}`,
        background: dim ? '#191425' : '#2a2238',
        color: dim ? C.faint : C.text,
        border: `${u(0.5)} solid ${dim ? '#3a3250' : '#8c7aa8'}`,
        borderBottomWidth: u(1),
        lineHeight: 1.1,
        whiteSpace: 'nowrap',
      }}
    >
      {label}
    </span>
  );
}

export function ModalHeader({
  title,
  color = C.amber,
  right,
  children,
}: {
  title: string;
  color?: string;
  right?: ReactNode;
  children?: ReactNode;
}) {
  return (
    <div
      className="flex items-center justify-between"
      style={{ borderBottom: `${u(0.6)} solid ${C.line}`, paddingBottom: u(2.5), marginBottom: u(3), gap: u(3) }}
    >
      <div className="flex items-center" style={{ gap: u(4) }}>
        <span style={{ fontSize: fs(4.4), color }}>{title}</span>
        {children}
      </div>
      <div className="flex items-center" style={{ gap: u(2) }}>{right}</div>
    </div>
  );
}

export function Overlay({ children, dim = 0.66 }: { children: ReactNode; dim?: number }) {
  return (
    <div
      className="absolute inset-0 flex flex-col items-center justify-center"
      style={{ background: `rgba(5, 3, 10, ${dim})` }}
    >
      {children}
    </div>
  );
}

/** Thin progress bar. */
export function Bar({
  pct,
  color,
  height = 2.4,
  bg = '#141022',
  border = '#594b78',
}: {
  pct: number;
  color: string;
  height?: number;
  bg?: string;
  border?: string;
}) {
  return (
    <div style={{ height: u(height), background: bg, border: `${u(0.5)} solid ${border}`, position: 'relative' }}>
      <div style={{ width: `${Math.max(0, Math.min(100, pct))}%`, height: '100%', background: color }} />
    </div>
  );
}
