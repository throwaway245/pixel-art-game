import { useState, type CSSProperties } from 'react';
import { MATERIAL_INFO, RARITY_INFO, type MaterialId } from './constants';
import { getBiomeForDepth } from './levels';
import {
  EQUIP_SLOTS,
  SKILL_NODES,
  canUnlockSkill,
  effectiveStat,
  getUpgradeCost,
  salvageValue,
  type DerivedStats,
  type EquipSlot,
  type ItemStats,
  type LootItem,
  type RpgState,
  type SkillBranch,
  type SkillNode,
} from './rpg';
import { MAX_BAG_SIZE, type Game } from './engine';

export const u = (n: number) => `calc(var(--u) * ${n})`;

export const STAT_LABELS: { key: keyof ItemStats; label: string; suffix?: string }[] = [
  { key: 'atk', label: 'ATK' },
  { key: 'atkSpd', label: 'ATK SPD', suffix: '%' },
  { key: 'crit', label: 'CRIT', suffix: '%' },
  { key: 'critDmg', label: 'CRIT DMG', suffix: '%' },
  { key: 'maxHp', label: 'MAX HP' },
  { key: 'def', label: 'DEF' },
  { key: 'lightRadius', label: 'LIGHT', suffix: 'px' },
  { key: 'torchBurn', label: 'BURN DPS' },
  { key: 'mining', label: 'MINING', suffix: '%' },
  { key: 'luck', label: 'LUCK', suffix: '%' },
  { key: 'xpBonus', label: 'XP GAIN', suffix: '%' },
  { key: 'moveSpd', label: 'SPEED', suffix: '%' },
  { key: 'lifesteal', label: 'LEECH', suffix: '%' },
];

const SLOT_GLYPH: Record<EquipSlot, string> = {
  weapon: '⚔',
  helm: '⛑',
  armor: '🛡',
  lantern: '🏮',
  relic: '◈',
};

const MODAL_SHELL: CSSProperties = {
  width: u(296),
  height: u(164),
  background: 'rgba(14, 11, 22, 0.97)',
  border: `${u(1)} solid #ffb85c`,
  boxShadow: `0 ${u(2)} 0 #050308, inset 0 0 0 ${u(0.8)} #3d2e24`,
  padding: u(5),
  display: 'flex',
  flexDirection: 'column',
  color: '#f2eadf',
};

function SmallBtn({
  children,
  onClick,
  disabled = false,
  color = '#ffb85c',
  textColor = '#1a1008',
}: {
  children: React.ReactNode;
  onClick: () => void;
  disabled?: boolean;
  color?: string;
  textColor?: string;
}) {
  return (
    <button
      type="button"
      disabled={disabled}
      onClick={onClick}
      className="pixel cursor-pointer select-none transition-[filter,transform] hover:brightness-110 active:translate-y-[1px] disabled:cursor-not-allowed disabled:opacity-40"
      style={{
        fontSize: u(3.1),
        padding: `${u(1.6)} ${u(3)}`,
        background: color,
        color: textColor,
        border: `${u(0.6)} solid rgba(255,255,255,0.45)`,
        whiteSpace: 'nowrap',
      }}
    >
      {children}
    </button>
  );
}

// ============================================================================
// 1. INVENTORY, PAPERDOLL EQUIPMENT & ORE FORGE MODAL
// ============================================================================

export function BagForgeModal({
  game,
  rpg,
  stats,
  onRefresh,
  onClose,
}: {
  game: Game;
  rpg: RpgState;
  stats: DerivedStats;
  onRefresh: () => void;
  onClose: () => void;
}) {
  const [selectedId, setSelectedId] = useState<string | null>(
    rpg.bag[0]?.id ?? rpg.equipped.weapon?.id ?? null
  );

  const allItems: { item: LootItem; isEquipped: boolean }[] = [];
  for (const s of EQUIP_SLOTS) {
    const eq = rpg.equipped[s.slot];
    if (eq) allItems.push({ item: eq, isEquipped: true });
  }
  for (const b of rpg.bag) {
    allItems.push({ item: b, isEquipped: false });
  }

  const selectedEntry =
    allItems.find((e) => e.item.id === selectedId) ?? allItems[0] ?? null;
  const sel = selectedEntry?.item ?? null;
  const selEquipped = selectedEntry?.isEquipped ?? false;
  const compareAgainst = sel && !selEquipped ? rpg.equipped[sel.slot] : null;

  const upgCost = sel ? getUpgradeCost(sel) : null;
  const canAffordUpg =
    sel &&
    upgCost &&
    sel.upgrade < 10 &&
    rpg.gold >= upgCost.gold &&
    rpg.materials[upgCost.mat] >= upgCost.matAmt;

  return (
    <div className="pixel pointer-events-auto" style={MODAL_SHELL}>
      {/* Top Bar */}
      <div
        className="flex items-center justify-between"
        style={{ borderBottom: `${u(0.6)} solid #3d2e24`, paddingBottom: u(2.5), marginBottom: u(3) }}
      >
        <div className="flex items-center" style={{ gap: u(5) }}>
          <span style={{ fontSize: u(4.6), color: '#ffb85c' }}>PACK &amp; ORE FORGE</span>
          <span style={{ fontSize: u(3.2), color: '#ffd23f' }}>● {rpg.gold}G</span>
          <span style={{ fontSize: u(3.1), color: '#a89ec4' }}>
            BAG {rpg.bag.length}/{MAX_BAG_SIZE}
          </span>
        </div>
        <div className="flex items-center" style={{ gap: u(2.5) }}>
          <SmallBtn
            color="#36284a"
            textColor="#ffd9bf"
            onClick={() => {
              game.craftTorches();
              onRefresh();
            }}
            disabled={rpg.materials.coal < 1 && rpg.gold < 12}
          >
            +5 TORCH ({rpg.materials.coal >= 1 ? '1 COAL' : '12G'})
          </SmallBtn>
          <SmallBtn
            color="#4a1f2d"
            textColor="#ffb8cc"
            onClick={() => {
              game.refillFlaskWithGold();
              onRefresh();
            }}
            disabled={rpg.flasks >= stats.maxFlasks || rpg.gold < 20}
          >
            REFILL FLASKS (20G)
          </SmallBtn>
          <SmallBtn color="#2b2238" textColor="#f2eadf" onClick={onClose}>
            [ESC] CLOSE
          </SmallBtn>
        </div>
      </div>

      {/* Materials Strip */}
      <div
        className="flex items-center justify-between"
        style={{
          background: '#161222',
          border: `${u(0.5)} solid #2e2640`,
          padding: `${u(1.4)} ${u(3)}`,
          marginBottom: u(3),
          fontSize: u(2.9),
        }}
      >
        <span style={{ color: '#9c92b8' }}>ORES:</span>
        {(Object.keys(MATERIAL_INFO) as MaterialId[]).map((m) => (
          <span key={m} style={{ color: MATERIAL_INFO[m].shine }}>
            {MATERIAL_INFO[m].short}: {rpg.materials[m]}
          </span>
        ))}
      </div>

      {/* Main 2-Column Body */}
      <div className="flex flex-1 overflow-hidden" style={{ gap: u(4) }}>
        {/* Left: Equipped Slots + Hero Stats */}
        <div
          className="flex flex-col justify-between"
          style={{
            width: u(104),
            background: '#141020',
            border: `${u(0.6)} solid #2f2742`,
            padding: u(3),
          }}
        >
          <div>
            <div style={{ fontSize: u(3.1), color: '#ffb85c', marginBottom: u(2) }}>EQUIPPED GEAR</div>
            <div className="flex flex-col" style={{ gap: u(1.6) }}>
              {EQUIP_SLOTS.map(({ slot, short }) => {
                const it = rpg.equipped[slot];
                const ri = it ? RARITY_INFO[it.rarity] : null;
                const active = sel?.id === it?.id && Boolean(it);
                return (
                  <button
                    key={slot}
                    type="button"
                    onClick={() => it && setSelectedId(it.id)}
                    className="pixel flex cursor-pointer items-center justify-between text-left hover:brightness-110"
                    style={{
                      padding: `${u(1.4)} ${u(2)}`,
                      background: ri ? ri.bg : '#0d0a14',
                      border: `${u(0.6)} solid ${active ? '#ffffff' : ri ? ri.border : '#2a2438'}`,
                      fontSize: u(2.8),
                    }}
                  >
                    <span style={{ color: ri ? ri.color : '#665e7a', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', maxWidth: u(76) }}>
                      {SLOT_GLYPH[slot]} {it ? `${it.name}${it.upgrade > 0 ? ` +${it.upgrade}` : ''}` : `${short}: Empty`}
                    </span>
                    {it && <span style={{ color: '#9c92b8', fontSize: u(2.5) }}>L{it.level}</span>}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Derived Hero Stats Summary */}
          <div
            style={{
              borderTop: `${u(0.5)} solid #2e2640`,
              paddingTop: u(2),
              fontSize: u(2.7),
              lineHeight: 1.65,
              color: '#cfc6e6',
            }}
          >
            <div className="flex justify-between">
              <span>ATK {stats.atk}</span>
              <span>CRIT {stats.critChance}%</span>
            </div>
            <div className="flex justify-between">
              <span>HP {stats.maxHp}</span>
              <span>DEF {stats.def}</span>
            </div>
            <div className="flex justify-between">
              <span style={{ color: '#ffd27d' }}>LIGHT {stats.playerLightRadius}px</span>
              <span style={{ color: '#63e683' }}>LUCK +{stats.luckPct}%</span>
            </div>
            <div className="flex justify-between">
              <span>MINE {Math.round(stats.miningPower * 100)}%</span>
              <span>BURN {stats.torchBurnDps}/s</span>
            </div>
          </div>
        </div>

        {/* Right: Loot Bag Grid + Item Inspector / Upgrade Box */}
        <div className="flex flex-1 flex-col justify-between overflow-hidden" style={{ gap: u(3) }}>
          {/* 7x4 Bag Grid */}
          <div
            style={{
              background: '#141020',
              border: `${u(0.6)} solid #2f2742`,
              padding: u(2.5),
            }}
          >
            <div className="flex items-center justify-between" style={{ marginBottom: u(2) }}>
              <span style={{ fontSize: u(3.1), color: '#c9bfe0' }}>LOOT SATCHEL</span>
              <SmallBtn
                color="#2e243d"
                textColor="#63e683"
                onClick={() => {
                  game.salvageJunk();
                  onRefresh();
                }}
              >
                SALVAGE COMMON/UNC
              </SmallBtn>
            </div>
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(7, 1fr)',
                gap: u(1.5),
              }}
            >
              {Array.from({ length: MAX_BAG_SIZE }).map((_, i) => {
                const it = rpg.bag[i];
                if (!it) {
                  return (
                    <div
                      key={`empty_${i}`}
                      style={{
                        height: u(11),
                        background: '#0b0812',
                        border: `${u(0.5)} solid #211b2e`,
                      }}
                    />
                  );
                }
                const ri = RARITY_INFO[it.rarity];
                const isSel = sel?.id === it.id;
                return (
                  <button
                    key={it.id}
                    type="button"
                    onClick={() => setSelectedId(it.id)}
                    onDoubleClick={() => {
                      game.equipItem(it.id);
                      onRefresh();
                    }}
                    className="pixel relative flex cursor-pointer items-center justify-center hover:brightness-125"
                    style={{
                      height: u(11),
                      background: ri.bg,
                      border: `${u(isSel ? 0.9 : 0.6)} solid ${isSel ? '#ffffff' : ri.border}`,
                      color: ri.color,
                      fontSize: u(4.2),
                    }}
                    title={it.name}
                  >
                    <span>{SLOT_GLYPH[it.slot]}</span>
                    {it.upgrade > 0 && (
                      <span
                        style={{
                          position: 'absolute',
                          right: u(0.6),
                          top: u(0.4),
                          fontSize: u(2.2),
                          color: '#ffe066',
                        }}
                      >
                        +{it.upgrade}
                      </span>
                    )}
                    {it.locked && (
                      <span
                        style={{
                          position: 'absolute',
                          left: u(0.6),
                          bottom: u(0.3),
                          fontSize: u(2.1),
                          color: '#ff9e66',
                        }}
                      >
                        L
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Item Inspector & Forge Upgrade Panel */}
          <div
            className="flex flex-1 flex-col justify-between"
            style={{
              background: '#141020',
              border: `${u(0.6)} solid ${sel ? RARITY_INFO[sel.rarity].border : '#2f2742'}`,
              padding: u(3),
            }}
          >
            {sel ? (
              <>
                <div>
                  <div className="flex items-center justify-between">
                    <span style={{ fontSize: u(3.4), color: RARITY_INFO[sel.rarity].color }}>
                      {sel.name} {sel.upgrade > 0 ? `+${sel.upgrade}` : ''}
                    </span>
                    <span style={{ fontSize: u(2.7), color: '#a89ec4' }}>
                      {RARITY_INFO[sel.rarity].label.toUpperCase()} {sel.slot.toUpperCase()} • LVL {sel.level}
                    </span>
                  </div>

                  {/* Stat Lines + Comparison Diff */}
                  <div
                    className="flex flex-wrap"
                    style={{ gap: `${u(1.2)} ${u(5)}`, marginTop: u(2), fontSize: u(2.8) }}
                  >
                    {STAT_LABELS.map(({ key, label, suffix = '' }) => {
                      const val = effectiveStat(sel.stats[key], sel.upgrade);
                      const cmpVal = compareAgainst
                        ? effectiveStat(compareAgainst.stats[key], compareAgainst.upgrade)
                        : 0;
                      if (!val && !cmpVal) return null;
                      const diff = val - cmpVal;
                      return (
                        <div key={key}>
                          <span style={{ color: '#f2eadf' }}>
                            +{val}
                            {suffix} {label}
                          </span>
                          {!selEquipped && diff !== 0 && (
                            <span
                              style={{
                                marginLeft: u(1.2),
                                color: diff > 0 ? '#63e683' : '#ff5268',
                              }}
                            >
                              ({diff > 0 ? `+${diff}` : diff})
                            </span>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>

                <div className="flex items-center justify-between" style={{ marginTop: u(2) }}>
                  <div className="flex items-center" style={{ gap: u(2) }}>
                    {selEquipped ? (
                      <SmallBtn
                        color="#38304c"
                        textColor="#f2eadf"
                        onClick={() => {
                          game.unequipSlot(sel.slot);
                          onRefresh();
                        }}
                        disabled={rpg.bag.length >= MAX_BAG_SIZE}
                      >
                        UNEQUIP
                      </SmallBtn>
                    ) : (
                      <SmallBtn
                        color="#63e683"
                        textColor="#091f10"
                        onClick={() => {
                          game.equipItem(sel.id);
                          onRefresh();
                        }}
                      >
                        EQUIP ITEM
                      </SmallBtn>
                    )}

                    {upgCost && sel.upgrade < 10 && (
                      <SmallBtn
                        color="#ffb85c"
                        textColor="#1f1104"
                        disabled={!canAffordUpg}
                        onClick={() => {
                          game.upgradeItem(sel.id);
                          onRefresh();
                        }}
                      >
                        FORGE +{sel.upgrade + 1} ({upgCost.gold}G + {upgCost.matAmt}{' '}
                        {MATERIAL_INFO[upgCost.mat].short})
                      </SmallBtn>
                    )}
                  </div>

                  <div className="flex items-center" style={{ gap: u(2) }}>
                    <SmallBtn
                      color="#292238"
                      textColor="#ffd27d"
                      onClick={() => {
                        game.toggleLockItem(sel.id);
                        onRefresh();
                      }}
                    >
                      {sel.locked ? 'UNLOCK' : 'LOCK'}
                    </SmallBtn>
                    {!selEquipped && (
                      <SmallBtn
                        color="#4f1f2c"
                        textColor="#ffb3c1"
                        disabled={Boolean(sel.locked)}
                        onClick={() => {
                          const sv = salvageValue(sel);
                          void sv;
                          game.salvageItem(sel.id);
                          setSelectedId(null);
                          onRefresh();
                        }}
                      >
                        SALVAGE (+{salvageValue(sel).gold}G)
                      </SmallBtn>
                    )}
                  </div>
                </div>
              </>
            ) : (
              <div style={{ fontSize: u(3.2), color: '#7d7396', margin: 'auto' }}>
                Slay cave monsters and open dungeon chests to collect gear!
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

// ============================================================================
// 2. 3-BRANCH CONSTELLATION SKILL TREE MODAL
// ============================================================================

const BRANCH_META: { id: SkillBranch; title: string; subtitle: string; color: string; bg: string }[] = [
  {
    id: 'slayer',
    title: 'SLAYER',
    subtitle: 'Melee Fury & Crits',
    color: '#ff5970',
    bg: 'rgba(56, 18, 28, 0.55)',
  },
  {
    id: 'luminary',
    title: 'LUMINARY',
    subtitle: 'Lantern & Wildfire Torches',
    color: '#ffb84d',
    bg: 'rgba(56, 36, 14, 0.55)',
  },
  {
    id: 'prospector',
    title: 'PROSPECTOR',
    subtitle: 'Mining, Vigor & Greed',
    color: '#5ce68a',
    bg: 'rgba(16, 48, 30, 0.55)',
  },
];

export function SkillTreeModal({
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
  const [inspectNode, setInspectNode] = useState<SkillNode>(SKILL_NODES[6]); // Radiant Core default

  const nodePosPct = (col: number, row: number) => ({
    x: col === -1 ? 26 : col === 1 ? 74 : 50,
    y: 15 + row * 23,
  });

  return (
    <div className="pixel pointer-events-auto" style={MODAL_SHELL}>
      {/* Header */}
      <div
        className="flex items-center justify-between"
        style={{ borderBottom: `${u(0.6)} solid #3d2e24`, paddingBottom: u(2.5), marginBottom: u(3) }}
      >
        <div className="flex items-center" style={{ gap: u(5) }}>
          <span style={{ fontSize: u(4.6), color: '#ffe066' }}>DELVER SKILL TREE</span>
          <span style={{ fontSize: u(3.2), color: '#c9bfe0' }}>LVL {rpg.level}</span>
          <span
            className={rpg.skillPoints > 0 ? 'pulse-pixel' : ''}
            style={{
              fontSize: u(3.3),
              color: rpg.skillPoints > 0 ? '#1f1204' : '#8e84a8',
              background: rpg.skillPoints > 0 ? '#ffe066' : '#1f1a2e',
              padding: `${u(1)} ${u(2.5)}`,
            }}
          >
            SKILL POINTS: {rpg.skillPoints}
          </span>
        </div>
        <div className="flex items-center" style={{ gap: u(2.5) }}>
          <SmallBtn
            color="#36284a"
            textColor="#ffd9bf"
            onClick={() => {
              game.respecSkills();
              onRefresh();
            }}
          >
            RESPEC ALL
          </SmallBtn>
          <SmallBtn color="#2b2238" textColor="#f2eadf" onClick={onClose}>
            [ESC] CLOSE
          </SmallBtn>
        </div>
      </div>

      {/* 3 Constellation Columns */}
      <div className="grid flex-1 grid-cols-3" style={{ gap: u(3.5) }}>
        {BRANCH_META.map((br) => {
          const nodes = SKILL_NODES.filter((n) => n.branch === br.id);
          return (
            <div
              key={br.id}
              className="relative flex flex-col"
              style={{
                background: br.bg,
                border: `${u(0.6)} solid ${br.color}`,
                padding: u(2.5),
              }}
            >
              <div className="text-center" style={{ marginBottom: u(1) }}>
                <div style={{ fontSize: u(3.5), color: br.color }}>{br.title}</div>
                <div style={{ fontSize: u(2.3), color: '#cfc6e6', marginTop: u(0.8) }}>{br.subtitle}</div>
              </div>

              {/* Constellation Graph Box */}
              <div className="relative flex-1">
                <svg
                  viewBox="0 0 100 100"
                  preserveAspectRatio="none"
                  className="pointer-events-none absolute inset-0 h-full w-full"
                >
                  {nodes.map((n) => {
                    if (!n.req) return null;
                    const parent = nodes.find((q) => q.id === n.req);
                    if (!parent) return null;
                    const a = nodePosPct(parent.col, parent.row);
                    const b = nodePosPct(n.col, n.row);
                    const unlocked = (rpg.skills[parent.id] ?? 0) > 0;
                    return (
                      <line
                        key={`${parent.id}-${n.id}`}
                        x1={a.x}
                        y1={a.y}
                        x2={b.x}
                        y2={b.y}
                        stroke={unlocked ? br.color : '#3b334f'}
                        strokeWidth={unlocked ? 2.4 : 1.4}
                      />
                    );
                  })}
                </svg>

                {nodes.map((n) => {
                  const pos = nodePosPct(n.col, n.row);
                  const rank = rpg.skills[n.id] ?? 0;
                  const maxed = rank >= n.maxRank;
                  const avail = canUnlockSkill(rpg, n);
                  const selected = inspectNode.id === n.id;

                  return (
                    <button
                      key={n.id}
                      type="button"
                      onMouseEnter={() => setInspectNode(n)}
                      onClick={() => {
                        setInspectNode(n);
                        if (avail) {
                          game.unlockSkill(n.id, n.req, n.maxRank);
                          onRefresh();
                        }
                      }}
                      className="pixel absolute flex -translate-x-1/2 -translate-y-1/2 cursor-pointer flex-col items-center justify-center transition-transform hover:scale-110"
                      style={{
                        left: `${pos.x}%`,
                        top: `${pos.y}%`,
                        width: n.keystone ? u(16) : u(13.5),
                        height: n.keystone ? u(14) : u(12.5),
                        background: maxed ? br.color : rank > 0 ? '#2b2038' : '#120e1c',
                        color: maxed ? '#140c06' : rank > 0 || avail ? '#ffffff' : '#6b6282',
                        border: `${u(selected ? 0.9 : 0.6)} solid ${
                          selected ? '#ffffff' : rank > 0 || avail ? br.color : '#3b334f'
                        }`,
                        boxShadow: avail ? `0 0 ${u(3)} ${br.color}` : 'none',
                      }}
                    >
                      <span style={{ fontSize: u(4.2), lineHeight: 1 }}>{n.icon}</span>
                      <span style={{ fontSize: u(2.2), marginTop: u(0.8) }}>
                        {rank}/{n.maxRank}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>

      {/* Bottom Selected Skill Detail Bar */}
      <div
        className="flex items-center justify-between"
        style={{
          marginTop: u(3),
          background: '#141020',
          border: `${u(0.6)} solid #3d2e24`,
          padding: `${u(2.2)} ${u(3.5)}`,
        }}
      >
        <div>
          <div style={{ fontSize: u(3.4), color: '#ffe066' }}>
            {inspectNode.icon} {inspectNode.name.toUpperCase()} (RANK {rpg.skills[inspectNode.id] ?? 0}/
            {inspectNode.maxRank})
          </div>
          <div style={{ fontSize: u(2.7), color: '#e6deff', marginTop: u(1.2) }}>
            {inspectNode.desc(Math.max(1, (rpg.skills[inspectNode.id] ?? 0) + (canUnlockSkill(rpg, inspectNode) ? 1 : 0)))}
          </div>
        </div>
        <SmallBtn
          color="#ffe066"
          textColor="#1f1204"
          disabled={!canUnlockSkill(rpg, inspectNode)}
          onClick={() => {
            game.unlockSkill(inspectNode.id, inspectNode.req, inspectNode.maxRank);
            onRefresh();
          }}
        >
          {(rpg.skills[inspectNode.id] ?? 0) >= inspectNode.maxRank
            ? 'MAXED'
            : canUnlockSkill(rpg, inspectNode)
              ? 'UNLOCK (+1 PT)'
              : inspectNode.req && (rpg.skills[inspectNode.req] ?? 0) === 0
                ? 'LOCKED (REQ PARENT)'
                : 'NEED SKILL PT'}
        </SmallBtn>
      </div>
    </div>
  );
}

// ============================================================================
// 3. MINE LIFT — SUBTERRANEAN DEPTH SELECTOR MODAL
// ============================================================================

export function DepthLiftModal({
  rpg,
  currentDepth,
  onSelectDepth,
  onClose,
}: {
  rpg: RpgState;
  currentDepth: number;
  onSelectDepth: (d: number) => void;
  onClose: () => void;
}) {
  const maxUnlocked = Math.max(1, rpg.maxDepthReached);
  const depths = [0, ...Array.from({ length: Math.max(5, maxUnlocked + 1) }, (_, i) => i + 1)];

  return (
    <div
      className="pixel pointer-events-auto"
      style={{
        ...MODAL_SHELL,
        width: u(248),
        height: u(142),
      }}
    >
      <div
        className="flex items-center justify-between"
        style={{ borderBottom: `${u(0.6)} solid #3d2e24`, paddingBottom: u(2.5), marginBottom: u(3) }}
      >
        <div>
          <span style={{ fontSize: u(4.6), color: '#63e683' }}>SUBTERRANEAN MINE LIFT</span>
          <span style={{ fontSize: u(2.8), color: '#a89ec4', marginLeft: u(4) }}>
            DEEPEST REACHED: DEPTH {rpg.maxDepthReached}
          </span>
        </div>
        <SmallBtn color="#2b2238" textColor="#f2eadf" onClick={onClose}>
          [ESC] CLOSE
        </SmallBtn>
      </div>

      <div
        className="pixel-scroll grid flex-1 grid-cols-2 overflow-y-auto"
        style={{ gap: u(2.5), paddingRight: u(1) }}
      >
        {depths.map((d) => {
          const unlocked = d <= maxUnlocked;
          const biome = getBiomeForDepth(d);
          const isCurrent = d === currentDepth;
          return (
            <button
              key={d}
              type="button"
              disabled={!unlocked}
              onClick={() => onSelectDepth(d)}
              className="pixel flex cursor-pointer flex-col justify-between text-left transition-[filter] hover:brightness-115 disabled:cursor-not-allowed disabled:opacity-40"
              style={{
                padding: u(3),
                background: '#161124',
                border: `${u(isCurrent ? 0.9 : 0.6)} solid ${isCurrent ? '#ffffff' : biome.accent}`,
              }}
            >
              <div className="flex items-center justify-between">
                <span style={{ fontSize: u(3.3), color: biome.accent }}>
                  {d === 0 ? 'SURFACE: OUTPOST CAMP' : `DEPTH ${d}: ${biome.name.toUpperCase()}`}
                </span>
                {isCurrent && <span style={{ fontSize: u(2.4), color: '#ffe066' }}>HERE</span>}
              </div>
              <div style={{ fontSize: u(2.5), color: '#c9bfe0', marginTop: u(1.5), lineHeight: 1.5 }}>
                {d === 0
                  ? 'Heal at campfire, forge gear & enter the threshold.'
                  : unlocked
                    ? `Monster Lvl ${d * 2 - 1}+ • Dungeon Vaults & Rich Ores`
                    : `Reach Depth ${d - 1} stairs to unlock`}
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
