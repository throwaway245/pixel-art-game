import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import type { Game } from '../game/engine';
import { drawIcon } from '../game/icons';
import {
  BRANCH_INFO,
  ROOT_ID,
  SKILL_BY_ID,
  SKILL_NODES,
  TREE_H,
  TREE_W,
  canAllocate,
  canRefund,
  nodeRank,
  pathToNode,
  reqsMet,
  spentSkillPoints,
  type RpgState,
  type SkillNode,
} from '../game/rpg';
import { Btn, C, KeyCap, PixelIcon, fs, u } from './ui';

// A node badge is drawn on a tiny canvas, then scaled up with nearest-neighbour filtering.
const NODE_PX = 22;
const KEY_PX = 30;
const NODE_U = 56;
const KEY_U = 76;

type NodeState = 'locked' | 'open' | 'available' | 'invested' | 'maxed';

function nodeState(rpg: RpgState, n: SkillNode): NodeState {
  const rank = nodeRank(rpg, n.id);
  if (rank >= n.maxRank) return 'maxed';
  if (rank > 0) return 'invested';
  if (!reqsMet(rpg, n)) return 'locked';
  return rpg.skillPoints > 0 ? 'available' : 'open';
}

function NodeBadge({
  node,
  state,
  rank,
  selected,
  scale = 1,
}: {
  node: SkillNode;
  state: NodeState;
  rank: number;
  selected: boolean;
  scale?: number;
}) {
  const ref = useRef<HTMLCanvasElement>(null);
  const px = node.keystone ? KEY_PX : NODE_PX;
  const info = BRANCH_INFO[node.branch];

  useEffect(() => {
    const g = ref.current?.getContext('2d');
    if (!g) return;
    g.clearRect(0, 0, px, px + 4);
    const c = px / 2;
    const R = c - 0.5;
    const border = state === 'locked' ? '#4d4566' : state === 'maxed' ? '#ffffff' : info.color;
    const fill =
      state === 'locked'
        ? '#120e1c'
        : state === 'maxed'
          ? info.color
          : state === 'invested'
            ? info.dark
            : state === 'available'
              ? '#2a2140'
              : '#1a1528';
    for (let y = 0; y < px; y++) {
      for (let x = 0; x < px; x++) {
        const dx = Math.abs(x + 0.5 - c);
        const dy = Math.abs(y + 0.5 - c);
        // Keystones get an octagonal frame; regular nodes are round.
        const d = node.keystone ? dx + dy - 0.586 * Math.min(dx, dy) : Math.sqrt(dx * dx + dy * dy);
        if (d > R) continue;
        g.fillStyle = d > R - 2 ? border : fill;
        g.fillRect(x, y, 1, 1);
      }
    }
    const iconScale = node.keystone ? 3 : 2;
    const off = Math.round(c - (8 * iconScale) / 2);
    if (state === 'locked') drawIcon(g, node.icon, off, off, iconScale, '#6b638a');
    else drawIcon(g, node.icon, off, off, iconScale);

    // Rank pips under the frame
    const w = node.maxRank * 4 - 1;
    const x0 = Math.round(c - w / 2);
    for (let i = 0; i < node.maxRank; i++) {
      g.fillStyle = i < rank ? (state === 'maxed' ? '#ffffff' : info.color) : '#2e2740';
      g.fillRect(x0 + i * 4, px + 1, 3, 2);
    }
  }, [node, state, rank, px, info]);

  const sizeU = node.keystone ? KEY_U : NODE_U;
  const glow =
    state === 'available'
      ? `drop-shadow(0 0 ${u(1.6)} ${info.color})`
      : selected
        ? `drop-shadow(0 0 ${u(0.9)} #ffffff)`
        : undefined;
  return (
    <canvas
      ref={ref}
      width={px}
      height={px + 4}
      className={state === 'available' ? 'node-glow' : undefined}
      style={{
        width: u(sizeU * scale),
        height: u(((sizeU * (px + 4)) / px) * scale),
        imageRendering: 'pixelated',
        display: 'block',
        filter: glow,
      }}
    />
  );
}

function edgePath(a: SkillNode, b: SkillNode): string {
  const mid = (a.y + b.y) / 2;
  return `M ${a.x} ${a.y} C ${a.x} ${mid}, ${b.x} ${mid}, ${b.x} ${b.y}`;
}

function firstAllocatable(rpg: RpgState): string {
  return SKILL_NODES.find((n) => canAllocate(rpg, n))?.id ?? 's_edge';
}

export function SkillTree({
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
  const viewportRef = useRef<HTMLDivElement>(null);
  const probeRef = useRef<HTMLDivElement>(null);
  const metrics = useRef({ w: 0, h: 0, upx: 1, s0: 1 });
  const drag = useRef<{ x: number; y: number; tx: number; ty: number; active: boolean } | null>(null);

  const [view, setView] = useState({ k: 1, tx: 0, ty: 0 });
  const [sel, setSel] = useState<string>(() => firstAllocatable(rpg));
  const [hover, setHover] = useState<string | null>(null);
  const [confirmRespec, setConfirmRespec] = useState(false);

  const fit = () => {
    const m = metrics.current;
    setView({ k: 1, tx: (m.w - TREE_W * m.upx * m.s0) / 2, ty: (m.h - TREE_H * m.upx * m.s0) / 2 });
  };

  useLayoutEffect(() => {
    const vp = viewportRef.current;
    const pr = probeRef.current;
    if (!vp || !pr) return;
    const measure = () => {
      const r = vp.getBoundingClientRect();
      const upx = pr.getBoundingClientRect().width / 100;
      if (r.width < 10 || upx <= 0) return;
      const s0 = Math.min(r.width / (TREE_W * upx), r.height / (TREE_H * upx)) * 0.97;
      const first = metrics.current.s0 === 1 && metrics.current.w === 0;
      metrics.current = { w: r.width, h: r.height, upx, s0 };
      if (first) setView({ k: 1, tx: (r.width - TREE_W * upx * s0) / 2, ty: (r.height - TREE_H * upx * s0) / 2 });
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(vp);
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    const vp = viewportRef.current;
    if (!vp) return;
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      const r = vp.getBoundingClientRect();
      const mx = e.clientX - r.left;
      const my = e.clientY - r.top;
      setView((v) => {
        const nk = Math.max(0.7, Math.min(3.2, v.k * Math.exp(-e.deltaY * 0.0016)));
        const f = nk / v.k;
        return { k: nk, tx: mx - (mx - v.tx) * f, ty: my - (my - v.ty) * f };
      });
    };
    vp.addEventListener('wheel', onWheel, { passive: false });
    return () => vp.removeEventListener('wheel', onWheel);
  }, []);

  const edges = useMemo(() => {
    const out: [SkillNode, SkillNode][] = [];
    for (const n of SKILL_NODES) for (const r of n.reqs) out.push([SKILL_BY_ID[r], n]);
    return out;
  }, []);

  const pathEdges = useMemo(() => {
    if (!hover || nodeRank(rpg, hover) > 0) return new Set<string>();
    return new Set(pathToNode(hover).map(([a, b]) => `${a}>${b}`));
  }, [hover, rpg]);

  const allocate = (id: string) => {
    if (game.unlockSkill(id)) onRefresh();
  };
  const refund = (id: string) => {
    if (game.refundSkill(id)) onRefresh();
  };

  const node = SKILL_BY_ID[sel] ?? SKILL_BY_ID[ROOT_ID];
  const rank = nodeRank(rpg, node.id);
  const state = nodeState(rpg, node);
  const allocatable = canAllocate(rpg, node);
  const refundable = canRefund(rpg, node);
  const info = BRANCH_INFO[node.branch];
  const spent = spentSkillPoints(rpg.skills);
  const route = useMemo(() => pathToNode(node.id).map(([a]) => SKILL_BY_ID[a].name), [node.id]);

  const zoomBy = (f: number) => {
    const m = metrics.current;
    setView((v) => {
      const nk = Math.max(0.7, Math.min(3.2, v.k * f));
      const g = nk / v.k;
      const cx = m.w / 2;
      const cy = m.h / 2;
      return { k: nk, tx: cx - (cx - v.tx) * g, ty: cy - (cy - v.ty) * g };
    });
  };

  return (
    <div
      className="pixel absolute inset-0 flex flex-col select-none"
      style={{ background: 'rgba(8, 6, 14, 0.95)', color: C.text }}
    >
      {/* ---------- Header ---------- */}
      <div
        className="flex items-center justify-between"
        style={{ padding: `${u(3.5)} ${u(5)} ${u(3)}`, borderBottom: `${u(0.6)} solid ${C.line}` }}
      >
        <div className="flex items-center" style={{ gap: u(4) }}>
          <PixelIcon name="star" scale={3} />
          <span style={{ fontSize: fs(5.2), color: C.gold }}>DELVER SKILL TREE</span>
          <span style={{ fontSize: fs(2.8), color: C.dim }}>LVL {rpg.level}</span>
          <span
            className={rpg.skillPoints > 0 ? 'pulse-pixel' : ''}
            style={{
              fontSize: fs(3.2),
              color: rpg.skillPoints > 0 ? '#1f1204' : C.faint,
              background: rpg.skillPoints > 0 ? C.gold : '#1f1a2e',
              padding: `${u(1.2)} ${u(2.5)}`,
              border: `${u(0.5)} solid ${rpg.skillPoints > 0 ? '#fff7c2' : '#3b334f'}`,
            }}
          >
            {rpg.skillPoints} POINT{rpg.skillPoints === 1 ? '' : 'S'} AVAILABLE
          </span>
          <span style={{ fontSize: fs(2.6), color: C.faint }}>{spent} SPENT</span>
        </div>
        <div className="flex items-center" style={{ gap: u(2) }}>
          {confirmRespec ? (
            <>
              <Btn tone="crimson" onClick={() => { game.respecSkills(); setConfirmRespec(false); onRefresh(); }} disabled={spent === 0}>
                CONFIRM REFUND ALL
              </Btn>
              <Btn tone="ghost" onClick={() => setConfirmRespec(false)}>CANCEL</Btn>
            </>
          ) : (
            <Btn tone="ghost" onClick={() => setConfirmRespec(true)} disabled={spent === 0}>
              RESPEC
            </Btn>
          )}
          <Btn tone="ghost" onClick={onClose}>[ESC] CLOSE</Btn>
        </div>
      </div>

      {/* ---------- Body: tree viewport + details ---------- */}
      <div className="flex flex-1 overflow-hidden">
        <div
          ref={viewportRef}
          onPointerDown={(e) => {
            if ((e.target as HTMLElement).closest('button')) return;
            drag.current = { x: e.clientX, y: e.clientY, tx: view.tx, ty: view.ty, active: false };
            e.currentTarget.setPointerCapture(e.pointerId);
          }}
          onPointerMove={(e) => {
            const d = drag.current;
            if (!d) return;
            const dx = e.clientX - d.x;
            const dy = e.clientY - d.y;
            if (!d.active && Math.hypot(dx, dy) < 4) return;
            d.active = true;
            setView((v) => ({ ...v, tx: d.tx + dx, ty: d.ty + dy }));
          }}
          onPointerUp={() => { drag.current = null; }}
          onPointerCancel={() => { drag.current = null; }}
          onDoubleClick={fit}
          style={{
            position: 'relative',
            flex: 1,
            overflow: 'hidden',
            cursor: 'grab',
            touchAction: 'none',
            background: 'radial-gradient(ellipse at 50% 100%, #1b1530 0%, #0b0812 62%)',
          }}
        >
          <div ref={probeRef} style={{ position: 'absolute', width: u(100), height: 0, visibility: 'hidden' }} />

          {/* Branch auras */}
          {(['slayer', 'luminary', 'prospector'] as const).map((br) => (
            <div
              key={br}
              style={{
                position: 'absolute',
                left: u(br === 'slayer' ? 20 : br === 'luminary' ? 310 : 580),
                top: u(90),
                width: u(400),
                height: u(560),
                background: `radial-gradient(ellipse at 50% 60%, ${BRANCH_INFO[br].glow} 0%, rgba(0,0,0,0) 68%)`,
                pointerEvents: 'none',
              }}
            />
          ))}

          {/* Pannable / zoomable tree world */}
          <div
            style={{
              position: 'absolute',
              left: 0,
              top: 0,
              width: u(TREE_W),
              height: u(TREE_H),
              transformOrigin: '0 0',
              transform: `translate(${view.tx}px, ${view.ty}px) scale(${view.k * metrics.current.s0})`,
            }}
          >
            <svg
              viewBox={`0 0 ${TREE_W} ${TREE_H}`}
              style={{ position: 'absolute', left: 0, top: 0, width: u(TREE_W), height: u(TREE_H), overflow: 'visible' }}
            >
              {edges.map(([a, b]) => {
                const ra = nodeRank(rpg, a.id);
                const rb = nodeRank(rpg, b.id);
                const lit = ra > 0 && rb > 0;
                const open = reqsMet(rpg, b);
                const color = lit ? BRANCH_INFO[b.branch].color : open ? '#6b6282' : '#2e2740';
                const d = edgePath(a, b);
                const onPath = pathEdges.has(`${a.id}>${b.id}`);
                return (
                  <g key={`${a.id}>${b.id}`}>
                    <path d={d} fill="none" stroke="#050308" strokeWidth={b.keystone ? 9 : 7} strokeLinecap="round" />
                    <path
                      d={d}
                      fill="none"
                      stroke={color}
                      strokeWidth={b.keystone ? 6 : 4}
                      strokeLinecap="round"
                      strokeDasharray={lit || open ? undefined : '3 7'}
                    />
                    {lit && (
                      <path d={d} fill="none" stroke="#ffffff" strokeOpacity={0.55} strokeWidth={2} className="edge-flow" />
                    )}
                    {onPath && <path d={d} fill="none" stroke="#ffffff" strokeOpacity={0.85} strokeWidth={2} />}
                  </g>
                );
              })}
            </svg>

            {/* Branch banners, anchored in tree space above each keystone */}
            {(['slayer', 'luminary', 'prospector'] as const).map((br) => (
              <div
                key={br}
                className="pointer-events-none"
                style={{
                  position: 'absolute',
                  left: u((br === 'slayer' ? 205 : br === 'luminary' ? 500 : 770) - 100),
                  top: u(74),
                  width: u(200),
                  textAlign: 'center',
                }}
              >
                <span
                  style={{
                    display: 'inline-block',
                    fontSize: fs(15),
                    color: BRANCH_INFO[br].color,
                    background: 'rgba(8, 6, 14, 0.86)',
                    padding: `${u(3)} ${u(7)}`,
                    border: `${u(1.5)} solid ${BRANCH_INFO[br].dark}`,
                  }}
                >
                  {BRANCH_INFO[br].title}
                </span>
              </div>
            ))}

            {SKILL_NODES.map((n) => {
              const st = nodeState(rpg, n);
              const sizeU = n.keystone ? KEY_U : NODE_U;
              const selected = sel === n.id;
              return (
                <button
                  key={n.id}
                  type="button"
                  title={n.name}
                  onClick={(e) => {
                    setSel(n.id);
                    if (e.shiftKey) refund(n.id);
                    else allocate(n.id);
                  }}
                  onContextMenu={(e) => {
                    e.preventDefault();
                    setSel(n.id);
                    refund(n.id);
                  }}
                  onMouseEnter={() => setHover(n.id)}
                  onMouseLeave={() => setHover((h) => (h === n.id ? null : h))}
                  onFocus={() => setSel(n.id)}
                  style={{
                    position: 'absolute',
                    left: u(n.x - sizeU / 2),
                    top: u(n.y - sizeU / 2),
                    width: u(sizeU),
                    height: u(sizeU),
                    background: 'transparent',
                    border: 0,
                    padding: 0,
                    cursor: st === 'locked' ? 'default' : 'pointer',
                  }}
                >
                  <NodeBadge node={n} state={st} rank={nodeRank(rpg, n.id)} selected={selected} />
                </button>
              );
            })}
          </div>

          {/* Zoom controls */}
          <div className="flex items-center" style={{ position: 'absolute', left: u(3), top: u(3), gap: u(1.5) }}>
            <Btn tone="ghost" size={2.6} onClick={() => zoomBy(1 / 1.25)}>-</Btn>
            <Btn tone="ghost" size={2.6} onClick={() => zoomBy(1.25)}>+</Btn>
            <Btn tone="ghost" size={2.6} onClick={fit}>FIT</Btn>
          </div>
        </div>

        {/* ---------- Details panel ---------- */}
        <div
          className="flex flex-col justify-between"
          style={{ width: u(86), borderLeft: `${u(0.6)} solid ${C.line}`, background: 'rgba(15, 11, 24, 0.96)', padding: u(4) }}
        >
          <div>
            <div className="flex items-center" style={{ gap: u(3) }}>
              <NodeBadge node={node} state={state} rank={rank} selected={false} scale={0.62} />
              <div>
                <div style={{ fontSize: fs(3.5), color: info.color, lineHeight: 1.3 }}>{node.name.toUpperCase()}</div>
                <div style={{ fontSize: fs(2.2), color: C.dim, marginTop: u(1) }}>
                  {node.id === ROOT_ID ? 'ROOT' : node.id === 'ascendant' ? 'CAPSTONE' : node.keystone ? 'KEYSTONE' : `TIER ${node.tier} ${info.title}`}
                </div>
              </div>
            </div>

            <div className="flex items-center" style={{ gap: u(1), marginTop: u(3) }}>
              {Array.from({ length: node.maxRank }).map((_, i) => (
                <div
                  key={i}
                  style={{
                    width: u(5),
                    height: u(2),
                    background: i < rank ? (state === 'maxed' ? '#ffffff' : info.color) : '#2e2740',
                  }}
                />
              ))}
              <span style={{ fontSize: fs(2.4), color: C.dim, marginLeft: u(1.5) }}>
                RANK {rank}/{node.maxRank}
              </span>
            </div>

            <div style={{ marginTop: u(3), fontSize: fs(2.5), lineHeight: 1.16 }}>
              {rank > 0 && (
                <div style={{ color: C.text }}>
                  <span style={{ color: C.green }}>NOW: </span>
                  {node.desc(rank)}
                </div>
              )}
              {rank < node.maxRank && (
                <div style={{ color: rank > 0 ? C.dim : C.text }}>
                  <span style={{ color: C.gold }}>{rank > 0 ? 'NEXT: ' : ''}</span>
                  {node.desc(rank + 1)}
                </div>
              )}
              {rank >= node.maxRank && node.maxRank > 1 && <div style={{ color: C.gold }}>MASTERED</div>}
            </div>

            {node.reqs.length > 0 && node.id !== ROOT_ID && (
              <div style={{ marginTop: u(3), fontSize: fs(2.2), color: C.dim, lineHeight: 1.22 }}>
                <div style={{ color: reqsMet(rpg, node) ? C.green : C.amber }}>
                  REQUIRES {node.reqCount > 1 ? `${node.reqCount} OF:` : node.reqs.length > 1 ? 'ANY 1 OF:' : ''}
                </div>
                {node.reqs.map((rid) => {
                  const r = SKILL_BY_ID[rid];
                  const has = nodeRank(rpg, rid) > 0;
                  return (
                    <div key={rid} style={{ color: has ? C.green : C.faint }}>
                      {has ? '✓' : '·'} {r.name}
                    </div>
                  );
                })}
              </div>
            )}

            {state === 'locked' && route.length > 0 && (
              <div style={{ marginTop: u(3), fontSize: fs(2.1), color: C.faint, lineHeight: 1.16 }}>
                PATH: {route.map((nm) => nm.toUpperCase()).join(' > ')}
              </div>
            )}
          </div>

          <div className="flex flex-col" style={{ gap: u(2) }}>
            {node.id === ROOT_ID ? (
              <div style={{ fontSize: fs(2.3), color: C.dim, lineHeight: 1.16 }}>
                Every branch grows from here. Spend points on the glowing nodes above it.
              </div>
            ) : (
              <>
                <Btn
                  tone="amber"
                  size={3}
                  disabled={!allocatable}
                  onClick={() => allocate(node.id)}
                  style={{ width: '100%' }}
                >
                  {rank >= node.maxRank
                    ? 'MAXED OUT'
                    : allocatable
                      ? 'ALLOCATE  +1 RANK'
                      : !reqsMet(rpg, node)
                        ? 'LOCKED — SEE REQUIREMENTS'
                        : 'NO SKILL POINTS'}
                </Btn>
                <Btn tone="ghost" size={2.6} disabled={!refundable} onClick={() => refund(node.id)} style={{ width: '100%' }}>
                  {rank <= 0 ? 'NOT ALLOCATED' : refundable ? 'REFUND 1 RANK' : 'NEEDED BY OTHER NODES'}
                </Btn>
              </>
            )}
            <div style={{ fontSize: fs(1.8), color: C.faint, lineHeight: 1.29 }}>
              CLICK NODE: +1 RANK • SHIFT / RIGHT-CLICK: REFUND
              <br />
              DRAG: PAN • SCROLL: ZOOM • HOVER: SHOW PATH
              <br />
              KEYSTONES NEED 2 PARENTS • <KeyCap label="ESC" /> CLOSES
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
