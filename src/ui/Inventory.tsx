import { useState } from 'react';
import { MATERIAL_INFO, RARITY_INFO, type MaterialId } from '../game/constants';
import { MAX_BAG_SIZE, type Game } from '../game/engine';
import {
  EQUIP_SLOTS,
  MAX_UPGRADE,
  SLOT_ICON,
  effectiveStat,
  getUpgradeCost,
  salvageValue,
  type DerivedStats,
  type ItemStats,
  type LootItem,
  type RpgState,
} from '../game/rpg';
import { Btn, C, INSET, MODAL, ModalHeader, PixelIcon, fs, u } from './ui';

const STAT_LABELS: { key: keyof ItemStats; label: string; suffix?: string }[] = [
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

const MATERIALS = Object.keys(MATERIAL_INFO) as MaterialId[];

export function Inventory({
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
  const [selectedId, setSelectedId] = useState<string | null>(rpg.bag[0]?.id ?? rpg.equipped.weapon?.id ?? null);

  const allItems: { item: LootItem; isEquipped: boolean }[] = [];
  for (const s of EQUIP_SLOTS) {
    const eq = rpg.equipped[s.slot];
    if (eq) allItems.push({ item: eq, isEquipped: true });
  }
  for (const b of rpg.bag) allItems.push({ item: b, isEquipped: false });

  const selectedEntry = allItems.find((e) => e.item.id === selectedId) ?? allItems[0] ?? null;
  const sel = selectedEntry?.item ?? null;
  const selEquipped = selectedEntry?.isEquipped ?? false;
  const compareAgainst = sel && !selEquipped ? rpg.equipped[sel.slot] : null;

  const upgCost = sel ? getUpgradeCost(sel) : null;
  const canAffordUpg =
    sel && upgCost && sel.upgrade < MAX_UPGRADE && rpg.gold >= upgCost.gold && rpg.materials[upgCost.mat] >= upgCost.matAmt;

  const act = (fn: () => void) => {
    fn();
    onRefresh();
  };

  const heroStats: [string, string, string?][] = [
    ['ATK', `${stats.atk}`],
    ['MAX HP', `${stats.maxHp}`],
    ['DEF', `${stats.def}`],
    ['CRIT', `${stats.critChance}%`],
    ['CRIT DMG', `${Math.round(stats.critMult * 100)}%`],
    ['ATK SPD', `${Math.round(stats.atkSpdMult * 100)}%`],
    ['SPEED', `${Math.round(stats.moveSpdMult * 100)}%`],
    ['LIGHT', `${stats.playerLightRadius}px`, '#ffd27d'],
    ['LUCK', `+${stats.luckPct}%`, C.green],
    ['MINING', `${Math.round(stats.miningPower * 100)}%`],
    ['BURN', `${stats.torchBurnDps}/s`],
    ['XP', `${Math.round(stats.xpMult * 100)}%`],
  ];

  return (
    <div className="pixel pointer-events-auto" style={MODAL}>
      <ModalHeader
        title="PACK & FORGE"
        right={
          <>
            <Btn
              tone="purple"
              onClick={() => act(() => game.craftTorches())}
              disabled={rpg.materials.coal < 1 && rpg.gold < 12}
              title="Craft 5 torches from 1 Ember Coal (or 12 gold)"
            >
              +5 TORCH ({rpg.materials.coal >= 1 ? '1 COAL' : '12G'})
            </Btn>
            <Btn tone="crimson" onClick={() => act(() => game.refillFlaskWithGold())} disabled={rpg.flasks >= stats.maxFlasks || rpg.gold < 20}>
              REFILL FLASKS (20G)
            </Btn>
            <Btn tone="ghost" onClick={onClose}>
              [ESC] CLOSE
            </Btn>
          </>
        }
      >
        <span className="flex items-center" style={{ gap: u(1), fontSize: fs(3), color: '#ffd23f' }}>
          <PixelIcon name="coin" scale={1} />
          {rpg.gold}G
        </span>
        <span style={{ fontSize: fs(2.6), color: rpg.bag.length >= MAX_BAG_SIZE ? C.red : C.dim }}>
          BAG {rpg.bag.length}/{MAX_BAG_SIZE}
        </span>
      </ModalHeader>

      {/* Materials strip */}
      <div
        className="flex items-center justify-between"
        style={{ background: '#161222', border: `${u(0.5)} solid ${C.line2}`, padding: `${u(1.2)} ${u(3)}`, marginBottom: u(3) }}
      >
        <span style={{ fontSize: fs(2.4), color: C.dim }}>ORES</span>
        {MATERIALS.map((m) => (
          <span key={m} className="flex items-center" style={{ gap: u(1), fontSize: fs(2.6), color: MATERIAL_INFO[m].shine }}>
            <PixelIcon name={`ore:${m}`} scale={1} />
            {MATERIAL_INFO[m].short} {rpg.materials[m]}
          </span>
        ))}
      </div>

      <div className="flex flex-1 overflow-hidden" style={{ gap: u(4) }}>
        {/* ---------- Left: equipment + hero stats ---------- */}
        <div className="flex flex-col justify-between" style={{ width: u(76), ...INSET }}>
          <div>
            <div style={{ fontSize: fs(2.6), color: C.amber, marginBottom: u(2) }}>EQUIPPED</div>
            <div className="flex flex-col" style={{ gap: u(1.4) }}>
              {EQUIP_SLOTS.map(({ slot, label }) => {
                const it = rpg.equipped[slot];
                const ri = it ? RARITY_INFO[it.rarity] : null;
                const active = Boolean(it) && sel?.id === it?.id;
                return (
                  <button
                    key={slot}
                    type="button"
                    onClick={() => it && setSelectedId(it.id)}
                    className="pixel flex cursor-pointer items-center justify-between text-left hover:brightness-110"
                    style={{
                      gap: u(1.5),
                      padding: `${u(1.3)} ${u(1.6)}`,
                      background: ri ? ri.bg : '#0d0a14',
                      border: `${u(0.6)} solid ${active ? '#ffffff' : ri ? ri.border : '#2a2438'}`,
                      fontSize: fs(2.3),
                    }}
                  >
                    <PixelIcon name={SLOT_ICON[slot]} scale={1} style={{ opacity: it ? 1 : 0.3 }} />
                    <span
                      style={{
                        flex: 1,
                        color: ri ? ri.color : C.faint,
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                        whiteSpace: 'nowrap',
                      }}
                    >
                      {it ? `${it.name}${it.upgrade > 0 ? ` +${it.upgrade}` : ''}` : `${label}: empty`}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <div style={{ borderTop: `${u(0.5)} solid ${C.line2}`, paddingTop: u(2), display: 'grid', gridTemplateColumns: '1fr 1fr', gap: `${u(1.2)} ${u(3)}`, fontSize: fs(2.2) }}>
            {heroStats.map(([label, value, color]) => (
              <div key={label} className="flex justify-between">
                <span style={{ color: C.dim }}>{label}</span>
                <span style={{ color: color ?? C.text }}>{value}</span>
              </div>
            ))}
          </div>
        </div>

        {/* ---------- Middle: bag grid ---------- */}
        <div className="flex flex-col justify-between" style={{ width: u(124), ...INSET }}>
          <div className="flex items-center justify-between" style={{ marginBottom: u(2) }}>
            <span style={{ fontSize: fs(2.6), color: '#c9bfe0' }}>LOOT SATCHEL</span>
            <span style={{ fontSize: fs(2), color: C.faint }}>CLICK: INSPECT • DOUBLE-CLICK: EQUIP</span>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(6, 1fr)', gap: u(1.4) }}>
            {Array.from({ length: 30 }).map((_, i) => {
              const it = rpg.bag[i];
              if (!it) {
                return <div key={`empty_${i}`} style={{ height: u(17), background: C.inset, border: `${u(0.5)} solid #211b2e` }} />;
              }
              const ri = RARITY_INFO[it.rarity];
              const isSel = sel?.id === it.id;
              return (
                <button
                  key={it.id}
                  type="button"
                  onClick={() => setSelectedId(it.id)}
                  onDoubleClick={() => act(() => game.equipItem(it.id))}
                  title={it.name}
                  className="pixel relative flex cursor-pointer items-center justify-center hover:brightness-125"
                  style={{
                    height: u(17),
                    background: ri.bg,
                    border: `${u(isSel ? 0.9 : 0.6)} solid ${isSel ? '#ffffff' : ri.border}`,
                  }}
                >
                  <PixelIcon name={SLOT_ICON[it.slot]} scale={1} />
                  {it.upgrade > 0 && (
                    <span style={{ position: 'absolute', right: u(0.8), top: u(0.6), fontSize: fs(1.9), color: '#ffe066' }}>+{it.upgrade}</span>
                  )}
                  {it.locked && <PixelIcon name="lock" scale={1} style={{ position: 'absolute', left: u(0.6), bottom: u(0.6) }} />}
                </button>
              );
            })}
          </div>
          <div className="flex items-center justify-between" style={{ marginTop: u(2) }}>
            <Btn tone="green" size={2.4} onClick={() => act(() => game.equipBest())} disabled={rpg.bag.length === 0}>
              EQUIP BEST
            </Btn>
            <Btn tone="ghost" size={2.4} onClick={() => act(() => game.sortBag())} disabled={rpg.bag.length < 2}>
              SORT
            </Btn>
            <Btn tone="ghost" size={2.4} onClick={() => act(() => game.salvageJunk())} disabled={rpg.bag.length === 0}>
              SALVAGE JUNK
            </Btn>
          </div>
        </div>

        {/* ---------- Right: inspector + forge ---------- */}
        <div
          className="flex flex-1 flex-col justify-between"
          style={{ ...INSET, borderColor: sel ? RARITY_INFO[sel.rarity].border : C.line2, padding: u(2.5) }}
        >
          {sel ? (
            <>
              <div>
                <div className="flex items-start" style={{ gap: u(2) }}>
                  <PixelIcon name={SLOT_ICON[sel.slot]} scale={2} />
                  <div>
                    <div style={{ fontSize: fs(2.7), color: RARITY_INFO[sel.rarity].color, lineHeight: 0.95 }}>
                      {sel.name} {sel.upgrade > 0 ? `+${sel.upgrade}` : ''}
                    </div>
                    <div style={{ fontSize: fs(1.9), color: C.dim, marginTop: u(0.8) }}>
                      {RARITY_INFO[sel.rarity].label.toUpperCase()} {sel.slot.toUpperCase()} • LVL {sel.level}
                    </div>
                  </div>
                </div>

                {/* Upgrade pips */}
                <div className="flex items-center" style={{ gap: u(0.7), marginTop: u(2) }}>
                  {Array.from({ length: MAX_UPGRADE }).map((_, i) => (
                    <span key={i} style={{ width: u(3.4), height: u(1.6), background: i < sel.upgrade ? C.amber : '#2e2740' }} />
                  ))}
                  <span style={{ fontSize: fs(1.8), color: C.faint, marginLeft: u(1) }}>
                    FORGE {sel.upgrade}/{MAX_UPGRADE}
                  </span>
                </div>

                <div className="flex flex-col" style={{ gap: u(1.1), marginTop: u(2), fontSize: fs(2.2) }}>
                  {STAT_LABELS.map(({ key, label, suffix = '' }) => {
                    const val = effectiveStat(sel.stats[key], sel.upgrade);
                    const cmpVal = compareAgainst ? effectiveStat(compareAgainst.stats[key], compareAgainst.upgrade) : 0;
                    if (!val && !cmpVal) return null;
                    const diff = val - cmpVal;
                    return (
                      <div key={key} className="flex justify-between">
                        <span style={{ color: C.text }}>
                          +{val}
                          {suffix} {label}
                        </span>
                        {!selEquipped && diff !== 0 && (
                          <span style={{ color: diff > 0 ? C.green : C.red }}>
                            {diff > 0 ? `+${diff}` : diff}
                            {suffix}
                          </span>
                        )}
                      </div>
                    );
                  })}
                </div>
                {compareAgainst && (
                  <div style={{ fontSize: fs(1.8), color: C.faint, marginTop: u(1.5) }}>VS EQUIPPED: {compareAgainst.name}</div>
                )}
              </div>

              <div className="flex flex-col" style={{ gap: u(1.5) }}>
                {upgCost && sel.upgrade < MAX_UPGRADE && (
                  <Btn
                    tone="amber"
                    size={2.3}
                    disabled={!canAffordUpg}
                    onClick={() => act(() => game.upgradeItem(sel.id))}
                    style={{ width: '100%' }}
                  >
                    FORGE +{sel.upgrade + 1} • {upgCost.gold}G + {upgCost.matAmt} {MATERIAL_INFO[upgCost.mat].short}
                  </Btn>
                )}
                <div className="flex" style={{ gap: u(1.5) }}>
                  {selEquipped ? (
                    <Btn tone="ghost" size={2.2} onClick={() => act(() => game.unequipSlot(sel.slot))} disabled={rpg.bag.length >= MAX_BAG_SIZE} style={{ flex: 1 }}>
                      UNEQUIP
                    </Btn>
                  ) : (
                    <Btn tone="green" size={2.2} onClick={() => act(() => game.equipItem(sel.id))} style={{ flex: 1 }}>
                      EQUIP
                    </Btn>
                  )}
                  <Btn tone="ghost" size={2.2} onClick={() => act(() => game.toggleLockItem(sel.id))}>
                    {sel.locked ? 'UNLOCK' : 'LOCK'}
                  </Btn>
                </div>
                {!selEquipped && (
                  <Btn
                    tone="crimson"
                    size={2.2}
                    disabled={Boolean(sel.locked)}
                    onClick={() => {
                      act(() => game.salvageItem(sel.id));
                      setSelectedId(null);
                    }}
                    style={{ width: '100%' }}
                  >
                    SALVAGE +{salvageValue(sel).gold}G +{salvageValue(sel).amt} {MATERIAL_INFO[salvageValue(sel).mat].short}
                  </Btn>
                )}
              </div>
            </>
          ) : (
            <div style={{ fontSize: fs(2.6), color: C.faint, margin: 'auto', textAlign: 'center', lineHeight: 1.22 }}>
              Slay monsters, crack crates and open chests to fill your satchel.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
