import { MATERIAL_INFO, RARITY_INFO, type MaterialId, type Rarity } from './constants';

export type EquipSlot = 'weapon' | 'helm' | 'armor' | 'lantern' | 'relic';

export const EQUIP_SLOTS: { slot: EquipSlot; label: string; short: string }[] = [
  { slot: 'weapon', label: 'Weapon', short: 'WPN' },
  { slot: 'helm', label: 'Headgear', short: 'HLM' },
  { slot: 'armor', label: 'Armor', short: 'ARM' },
  { slot: 'lantern', label: 'Lantern', short: 'LNT' },
  { slot: 'relic', label: 'Relic', short: 'RLC' },
];

export interface ItemStats {
  atk?: number;
  atkSpd?: number; // %
  crit?: number; // %
  critDmg?: number; // %
  maxHp?: number;
  def?: number;
  moveSpd?: number; // %
  lightRadius?: number; // px
  luck?: number; // %
  xpBonus?: number; // %
  mining?: number; // %
  lifesteal?: number; // %
  torchBurn?: number; // flat DPS
}

export interface LootItem {
  id: string;
  name: string;
  slot: EquipSlot;
  rarity: Rarity;
  level: number;
  upgrade: number;
  stats: ItemStats;
  value: number;
  visualTint: string;
  locked?: boolean;
}

export type SkillBranch = 'slayer' | 'luminary' | 'prospector';

export interface SkillNode {
  id: string;
  branch: SkillBranch;
  name: string;
  row: number; // 0..3
  col: number; // -1, 0, 1
  maxRank: number;
  req?: string;
  keystone?: boolean;
  icon: string;
  desc: (rank: number) => string;
}

export const SKILL_NODES: SkillNode[] = [
  // ================= SLAYER (Crimson) =================
  {
    id: 's_edge',
    branch: 'slayer',
    name: 'Keen Edge',
    row: 0,
    col: 0,
    maxRank: 5,
    icon: '⚔',
    desc: (r) => `+${r * 4} ATK & +${r * 10}% Melee Damage`,
  },
  {
    id: 's_haste',
    branch: 'slayer',
    name: 'Quicksteel',
    row: 1,
    col: -1,
    maxRank: 5,
    req: 's_edge',
    icon: '⚡',
    desc: (r) => `+${r * 10}% Attack Speed & wider slash`,
  },
  {
    id: 's_crit',
    branch: 'slayer',
    name: 'Lethal Precision',
    row: 1,
    col: 1,
    maxRank: 5,
    req: 's_edge',
    icon: '✦',
    desc: (r) => `+${r * 5}% Crit Chance & +${r * 20}% Crit DMG`,
  },
  {
    id: 's_leech',
    branch: 'slayer',
    name: 'Bloodthirst',
    row: 2,
    col: -1,
    maxRank: 3,
    req: 's_haste',
    icon: '♥',
    desc: (r) => `Heal ${r * 3} HP on kill & +${r * 3}% Lifesteal`,
  },
  {
    id: 's_dash',
    branch: 'slayer',
    name: 'Bladed Dash',
    row: 2,
    col: 1,
    maxRank: 3,
    req: 's_crit',
    icon: '»',
    desc: (r) => `Dashing through foes deals ${60 + r * 45}% ATK`,
  },
  {
    id: 's_wave',
    branch: 'slayer',
    name: 'Crescent Wave',
    row: 3,
    col: 0,
    maxRank: 1,
    req: 's_crit',
    keystone: true,
    icon: '☾',
    desc: () => `KEYSTONE: Every 3rd slash fires a piercing light-wave projectile!`,
  },

  // ================= LUMINARY (Amber) =================
  {
    id: 'l_core',
    branch: 'luminary',
    name: 'Radiant Core',
    row: 0,
    col: 0,
    maxRank: 5,
    icon: '☀',
    desc: (r) => `+${r * 9}px Player Light Radius & brighter glow`,
  },
  {
    id: 'l_pack',
    branch: 'luminary',
    name: 'Torch Bandolier',
    row: 1,
    col: -1,
    maxRank: 5,
    req: 'l_core',
    icon: '🕯',
    desc: (r) => `+${r * 5} Max Torches & craft 1 free Torch / ${Math.max(5, 16 - r * 2)}s`,
  },
  {
    id: 'l_pyro',
    branch: 'luminary',
    name: 'Wildfire Pitch',
    row: 1,
    col: 1,
    maxRank: 4,
    req: 'l_core',
    icon: '🔥',
    desc: (r) => `Torches burn nearby foes (${r * 7} DPS) & +${r * 10}px torch radius`,
  },
  {
    id: 'l_warmth',
    branch: 'luminary',
    name: 'Hearth Sanctuary',
    row: 2,
    col: -1,
    maxRank: 3,
    req: 'l_pack',
    icon: '✚',
    desc: (r) => `Near lit torches: +${(r * 2.5).toFixed(1)} HP/s regen & +${r * 3} DEF`,
  },
  {
    id: 'l_airdash',
    branch: 'luminary',
    name: 'Zephyr Step',
    row: 2,
    col: 1,
    maxRank: 1,
    req: 'l_pyro',
    icon: '◈',
    desc: () => `+1 Extra Mid-Air Dash charge before landing!`,
  },
  {
    id: 'l_nova',
    branch: 'luminary',
    name: 'Sunburst Nova',
    row: 3,
    col: 0,
    maxRank: 1,
    req: 'l_pyro',
    keystone: true,
    icon: '✴',
    desc: () => `KEYSTONE: Thrown torches erupt in a solar blast on impact, stunning & scorching foes!`,
  },

  // ================= PROSPECTOR (Emerald) =================
  {
    id: 'p_vigor',
    branch: 'prospector',
    name: "Delver's Vigor",
    row: 0,
    col: 0,
    maxRank: 5,
    icon: '🛡',
    desc: (r) => `+${r * 25} Max HP & +${r * 2} Defense`,
  },
  {
    id: 'p_mine',
    branch: 'prospector',
    name: 'Motherlode',
    row: 1,
    col: -1,
    maxRank: 5,
    req: 'p_vigor',
    icon: '⛏',
    desc: (r) => `+${r * 30}% Mining Power & +${r * 22}% Double Ore chance`,
  },
  {
    id: 'p_magnet',
    branch: 'prospector',
    name: 'Lodestone Boots',
    row: 1,
    col: 1,
    maxRank: 4,
    req: 'p_vigor',
    icon: '🧲',
    desc: (r) => `+${r * 16}px Loot Magnet Radius & +${r * 6}% Move Speed`,
  },
  {
    id: 'p_luck',
    branch: 'prospector',
    name: 'Fortune Seeker',
    row: 2,
    col: -1,
    maxRank: 5,
    req: 'p_mine',
    icon: '🍀',
    desc: (r) => `+${r * 20}% Loot Rarity Luck & +${r * 15}% Gold`,
  },
  {
    id: 'p_scholar',
    branch: 'prospector',
    name: 'Deep Scholar',
    row: 2,
    col: 1,
    maxRank: 4,
    req: 'p_magnet',
    icon: '★',
    desc: (r) => `+${r * 16}% XP Gain & +${Math.floor(r / 2)} Max Healing Flask`,
  },
  {
    id: 'p_midas',
    branch: 'prospector',
    name: 'Midas Jackpot',
    row: 3,
    col: 0,
    maxRank: 1,
    req: 'p_luck',
    keystone: true,
    icon: '👑',
    desc: () => `KEYSTONE: 25% chance on kill/chest for a Treasure Shower; Gold grants Haste!`,
  },
];

export interface RpgState {
  level: number;
  xp: number;
  xpNext: number;
  skillPoints: number;
  totalSkillPointsEarned: number;
  skills: Record<string, number>;
  gold: number;
  torches: number;
  flasks: number;
  materials: Record<MaterialId, number>;
  equipped: Record<EquipSlot, LootItem | null>;
  bag: LootItem[];
  maxDepthReached: number;
  totalKills: number;
  totalOresMined: number;
}

export interface DerivedStats {
  maxHp: number;
  atk: number;
  atkSpdMult: number;
  critChance: number; // 0..100
  critMult: number; // e.g. 1.75
  def: number;
  moveSpdMult: number;
  playerLightRadius: number;
  torchLightRadius: number;
  maxTorches: number;
  torchRegenFrames: number; // 0 = disabled
  torchBurnDps: number;
  hearthRegenPerSec: number;
  hearthDefBonus: number;
  maxDashes: number;
  dashDamageMult: number; // 0 = no damage
  crescentWave: boolean;
  sunburstNova: boolean;
  midasJackpot: boolean;
  luckPct: number;
  goldMult: number;
  xpMult: number;
  miningPower: number;
  doubleOreChance: number;
  magnetRadius: number;
  lifestealPct: number;
  killHeal: number;
  maxFlasks: number;
}

const SAVE_KEY = 'emberdelve-arpg-v1';

export function xpForLevel(lvl: number): number {
  return Math.floor(45 * Math.pow(lvl, 1.38) + 20 * lvl);
}

let uidCounter = 1;
function makeUid(): string {
  uidCounter++;
  return `it_${Date.now().toString(36)}_${uidCounter}_${Math.floor(Math.random() * 9999)}`;
}

const BASE_NAMES: Record<EquipSlot, { name: string; tint: string }[]> = {
  weapon: [
    { name: 'Iron Pickblade', tint: '#b0b9cc' },
    { name: 'Cavern Broadsword', tint: '#dce6f7' },
    { name: 'Skitterfang Daggers', tint: '#75e695' },
    { name: 'Dwarven Waraxe', tint: '#e6a84c' },
    { name: 'Mythril Runeblade', tint: '#5ceeff' },
    { name: 'Obsidian Dreadcleaver', tint: '#ff5277' },
  ],
  helm: [
    { name: 'Spelunker Cap', tint: '#b88356' },
    { name: 'Brass Miner Helm', tint: '#e6b84c' },
    { name: 'Chitin Guard', tint: '#59c982' },
    { name: 'Catacomb Visor', tint: '#a8b2cc' },
    { name: 'Mythril Crest', tint: '#63f2ff' },
    { name: 'Abyssal Crown', tint: '#ff6699' },
  ],
  armor: [
    { name: 'Delver Brigandine', tint: '#8a6245' },
    { name: 'Chainmail Hauberk', tint: '#9aa7bf' },
    { name: 'Grotto Carapace', tint: '#47b881' },
    { name: 'Warden Plate', tint: '#8b7ad9' },
    { name: 'Mythril Cuirass', tint: '#4ce8f5' },
    { name: 'Emberforged Mail', tint: '#ff6b4a' },
  ],
  lantern: [
    { name: 'Tallow Cage', tint: '#d99b52' },
    { name: "Miner's Oil Lamp", tint: '#ffbe4f' },
    { name: 'Biolume Vessel', tint: '#5cffd6' },
    { name: 'Alchemist Sunflask', tint: '#ffe366' },
    { name: 'Soulfire Censer', tint: '#c975ff' },
    { name: 'Astral Beacon', tint: '#fff2a6' },
  ],
  relic: [
    { name: 'Copper Lodestone', tint: '#d97c4c' },
    { name: 'Fang Talisman', tint: '#e6dfd5' },
    { name: 'Bloodstone Signet', tint: '#ff4d6a' },
    { name: 'Gilded Compass', tint: '#ffd23f' },
    { name: 'Mythril Starband', tint: '#66f7ff' },
    { name: 'Heart of the Deep', tint: '#ff59b2' },
  ],
};

const PREFIXES: { name: string; key: keyof ItemStats; scale: number }[] = [
  { name: 'Fierce', key: 'atk', scale: 1.0 },
  { name: 'Swift', key: 'atkSpd', scale: 1.0 },
  { name: 'Keen', key: 'crit', scale: 1.0 },
  { name: 'Savage', key: 'critDmg', scale: 1.0 },
  { name: 'Stout', key: 'maxHp', scale: 1.0 },
  { name: 'Radiant', key: 'lightRadius', scale: 1.0 },
  { name: 'Lucky', key: 'luck', scale: 1.0 },
  { name: 'Vampiric', key: 'lifesteal', scale: 1.0 },
  { name: 'Prospector', key: 'mining', scale: 1.0 },
  { name: 'Scorching', key: 'torchBurn', scale: 1.0 },
];

const SUFFIXES: { name: string; key: keyof ItemStats }[] = [
  { name: 'of Might', key: 'atk' },
  { name: 'of Zeal', key: 'atkSpd' },
  { name: 'of Ruin', key: 'critDmg' },
  { name: 'of the Titan', key: 'maxHp' },
  { name: 'of the Beacon', key: 'lightRadius' },
  { name: 'of Fortune', key: 'luck' },
  { name: 'of Wisdom', key: 'xpBonus' },
  { name: 'of Stoneward', key: 'def' },
  { name: 'of Haste', key: 'moveSpd' },
];

export function rollRarity(luckPct: number, rarityBoost = 0): Rarity {
  const luckMult = 1 + luckPct / 100 + rarityBoost;
  const r = Math.random() * 100;
  const leg = Math.min(22, 1.1 * luckMult);
  const epic = Math.min(36, 4.8 * luckMult);
  const rare = Math.min(58, 15 * luckMult);
  const unc = Math.min(82, 38 * luckMult);
  if (r < leg) return 'legendary';
  if (r < leg + epic) return 'epic';
  if (r < leg + epic + rare) return 'rare';
  if (r < leg + epic + rare + unc) return 'uncommon';
  return 'common';
}

function addStatValue(stats: ItemStats, key: keyof ItemStats, lvl: number, mult: number) {
  const add = (k: keyof ItemStats, v: number) => {
    stats[k] = Math.round((stats[k] ?? 0) + Math.max(1, v));
  };
  switch (key) {
    case 'atk':
      add('atk', (2.2 + lvl * 1.65) * mult);
      break;
    case 'atkSpd':
      add('atkSpd', (3 + lvl * 0.55) * mult);
      break;
    case 'crit':
      add('crit', (2 + lvl * 0.4) * mult);
      break;
    case 'critDmg':
      add('critDmg', (8 + lvl * 1.5) * mult);
      break;
    case 'maxHp':
      add('maxHp', (10 + lvl * 5.5) * mult);
      break;
    case 'def':
      add('def', (1 + lvl * 0.85) * mult);
      break;
    case 'moveSpd':
      add('moveSpd', (2 + lvl * 0.35) * mult);
      break;
    case 'lightRadius':
      add('lightRadius', (4 + lvl * 0.8) * mult);
      break;
    case 'luck':
      add('luck', (5 + lvl * 1.2) * mult);
      break;
    case 'xpBonus':
      add('xpBonus', (4 + lvl * 0.9) * mult);
      break;
    case 'mining':
      add('mining', (7 + lvl * 1.6) * mult);
      break;
    case 'lifesteal':
      add('lifesteal', Math.min(12, (1.2 + lvl * 0.25) * mult));
      break;
    case 'torchBurn':
      add('torchBurn', (2.5 + lvl * 1.1) * mult);
      break;
  }
}

export function generateItem(
  depth: number,
  luckPct = 0,
  rarityBoost = 0,
  forcedSlot?: EquipSlot,
  forcedRarity?: Rarity
): LootItem {
  const slots: EquipSlot[] = ['weapon', 'helm', 'armor', 'lantern', 'relic'];
  const slot = forcedSlot ?? slots[Math.floor(Math.random() * slots.length)];
  const rarity = forcedRarity ?? rollRarity(luckPct, rarityBoost);
  const info = RARITY_INFO[rarity];
  const lvl = Math.max(1, depth * 2 - 1 + Math.floor(Math.random() * 2));
  const tierIdx = Math.min(BASE_NAMES[slot].length - 1, Math.floor((depth - 1) * 0.9 + (rarity === 'legendary' ? 1 : 0)));
  const base = BASE_NAMES[slot][Math.max(0, tierIdx)];

  const stats: ItemStats = {};
  const m = info.mult * (0.92 + Math.random() * 0.18);

  // Guaranteed primary implicit per slot
  if (slot === 'weapon') {
    addStatValue(stats, 'atk', lvl, m * 1.45);
    addStatValue(stats, 'mining', lvl, m * 0.7);
  } else if (slot === 'helm') {
    addStatValue(stats, 'maxHp', lvl, m * 0.95);
    addStatValue(stats, 'def', lvl, m * 0.9);
    addStatValue(stats, 'lightRadius', lvl, m * 0.55);
  } else if (slot === 'armor') {
    addStatValue(stats, 'maxHp', lvl, m * 1.35);
    addStatValue(stats, 'def', lvl, m * 1.3);
  } else if (slot === 'lantern') {
    addStatValue(stats, 'lightRadius', lvl, m * 1.6);
    addStatValue(stats, 'torchBurn', lvl, m * 0.95);
  } else {
    addStatValue(stats, 'luck', lvl, m * 1.1);
    addStatValue(stats, 'crit', lvl, m * 0.9);
  }

  // Bonus affixes by rarity
  const affixCount =
    rarity === 'common' ? 0 : rarity === 'uncommon' ? 1 : rarity === 'rare' ? 2 : rarity === 'epic' ? 3 : 4;

  let itemName = base.name;
  if (affixCount >= 1) {
    const pre = PREFIXES[Math.floor(Math.random() * PREFIXES.length)];
    addStatValue(stats, pre.key, lvl, m * 0.8);
    itemName = `${pre.name} ${itemName}`;
  }
  if (affixCount >= 2) {
    const suf = SUFFIXES[Math.floor(Math.random() * SUFFIXES.length)];
    addStatValue(stats, suf.key, lvl, m * 0.8);
    itemName = `${itemName} ${suf.name}`;
  }
  for (let i = 2; i < affixCount; i++) {
    const extra = PREFIXES[Math.floor(Math.random() * PREFIXES.length)];
    addStatValue(stats, extra.key, lvl, m * 0.75);
  }

  const value = Math.round((12 + lvl * 9) * info.mult);

  return {
    id: makeUid(),
    name: itemName,
    slot,
    rarity,
    level: lvl,
    upgrade: 0,
    stats,
    value,
    visualTint: rarity === 'legendary' ? '#ffd23f' : rarity === 'epic' ? '#d47aff' : base.tint,
  };
}

export function effectiveStat(val: number | undefined, upgrade: number): number {
  if (!val) return 0;
  return Math.round(val * (1 + upgrade * 0.16));
}

export function getUpgradeCost(item: LootItem): { gold: number; mat: MaterialId; matAmt: number } {
  const next = item.upgrade + 1;
  const gold = Math.round((25 + item.level * 12) * Math.pow(1.45, item.upgrade));
  const mat: MaterialId =
    next <= 2
      ? 'copper'
      : next <= 4
        ? 'iron'
        : next <= 6
          ? 'goldOre'
          : next <= 8
            ? 'mythril'
            : 'embercore';
  const matAmt = Math.max(2, Math.min(12, 2 + Math.floor(item.upgrade * 1.2)));
  return { gold, mat, matAmt };
}

export function itemPowerScore(item: LootItem): number {
  const u = item.upgrade;
  return (
    effectiveStat(item.stats.atk, u) * 3.2 +
    effectiveStat(item.stats.atkSpd, u) * 1.5 +
    effectiveStat(item.stats.crit, u) * 2.4 +
    effectiveStat(item.stats.critDmg, u) * 0.8 +
    effectiveStat(item.stats.maxHp, u) * 0.55 +
    effectiveStat(item.stats.def, u) * 2.5 +
    effectiveStat(item.stats.lightRadius, u) * 1.4 +
    effectiveStat(item.stats.luck, u) * 1.0 +
    effectiveStat(item.stats.mining, u) * 0.7 +
    effectiveStat(item.stats.lifesteal, u) * 4.0 +
    effectiveStat(item.stats.torchBurn, u) * 1.8
  );
}

export function computeStats(rpg: RpgState): DerivedStats {
  const sk = (id: string) => rpg.skills[id] ?? 0;

  let maxHp = 85 + (rpg.level - 1) * 12 + sk('p_vigor') * 25;
  let atk = 8 + (rpg.level - 1) * 2 + sk('s_edge') * 4;
  let atkSpdPct = sk('s_haste') * 10;
  let critChance = 6 + sk('s_crit') * 5;
  let critDmgPct = 160 + sk('s_crit') * 20;
  let def = sk('p_vigor') * 2;
  let moveSpdPct = sk('p_magnet') * 6;
  let lightRadius = 56 + sk('l_core') * 9;
  let luckPct = sk('p_luck') * 20;
  let xpBonusPct = sk('p_scholar') * 16;
  let miningPct = sk('p_mine') * 30;
  let lifestealPct = sk('s_leech') * 3;
  let torchBurnDps = sk('l_pyro') * 7;

  for (const slot of Object.keys(rpg.equipped) as EquipSlot[]) {
    const it = rpg.equipped[slot];
    if (!it) continue;
    const u = it.upgrade;
    atk += effectiveStat(it.stats.atk, u);
    atkSpdPct += effectiveStat(it.stats.atkSpd, u);
    critChance += effectiveStat(it.stats.crit, u);
    critDmgPct += effectiveStat(it.stats.critDmg, u);
    maxHp += effectiveStat(it.stats.maxHp, u);
    def += effectiveStat(it.stats.def, u);
    moveSpdPct += effectiveStat(it.stats.moveSpd, u);
    lightRadius += effectiveStat(it.stats.lightRadius, u);
    luckPct += effectiveStat(it.stats.luck, u);
    xpBonusPct += effectiveStat(it.stats.xpBonus, u);
    miningPct += effectiveStat(it.stats.mining, u);
    lifestealPct += effectiveStat(it.stats.lifesteal, u);
    torchBurnDps += effectiveStat(it.stats.torchBurn, u);
  }

  atk = Math.round(atk * (1 + sk('s_edge') * 0.1));
  const packRank = sk('l_pack');
  const dashRank = sk('s_dash');

  return {
    maxHp: Math.round(maxHp),
    atk: Math.max(1, atk),
    atkSpdMult: 1 + Math.min(1.6, atkSpdPct / 100),
    critChance: Math.min(85, critChance),
    critMult: critDmgPct / 100,
    def: Math.round(def),
    moveSpdMult: 1 + Math.min(0.55, moveSpdPct / 100),
    playerLightRadius: Math.min(145, lightRadius),
    torchLightRadius: 58 + sk('l_pyro') * 10,
    maxTorches: 12 + packRank * 5,
    torchRegenFrames: packRank > 0 ? Math.max(300, (16 - packRank * 2) * 60) : 0,
    torchBurnDps,
    hearthRegenPerSec: sk('l_warmth') * 2.5,
    hearthDefBonus: sk('l_warmth') * 3,
    maxDashes: 1 + sk('l_airdash'),
    dashDamageMult: dashRank > 0 ? (60 + dashRank * 45) / 100 : 0,
    crescentWave: sk('s_wave') > 0,
    sunburstNova: sk('l_nova') > 0,
    midasJackpot: sk('p_midas') > 0,
    luckPct,
    goldMult: 1 + sk('p_luck') * 0.15,
    xpMult: 1 + xpBonusPct / 100,
    miningPower: 1 + miningPct / 100,
    doubleOreChance: sk('p_mine') * 0.22,
    magnetRadius: 24 + sk('p_magnet') * 16,
    lifestealPct: Math.min(35, lifestealPct),
    killHeal: sk('s_leech') * 3,
    maxFlasks: 3 + Math.floor(sk('p_scholar') / 2),
  };
}

export function canUnlockSkill(rpg: RpgState, node: SkillNode): boolean {
  if (rpg.skillPoints <= 0) return false;
  const cur = rpg.skills[node.id] ?? 0;
  if (cur >= node.maxRank) return false;
  if (node.req && (rpg.skills[node.req] ?? 0) <= 0) return false;
  return true;
}

export function createInitialRpgState(): RpgState {
  const starterWeapon: LootItem = {
    id: 'starter_wpn',
    name: "Miner's Pickblade",
    slot: 'weapon',
    rarity: 'common',
    level: 1,
    upgrade: 0,
    stats: { atk: 5, mining: 12 },
    value: 10,
    visualTint: '#b0b9cc',
  };
  const starterLantern: LootItem = {
    id: 'starter_lnt',
    name: 'Brass Tallow Lamp',
    slot: 'lantern',
    rarity: 'common',
    level: 1,
    upgrade: 0,
    stats: { lightRadius: 10 },
    value: 10,
    visualTint: '#ffbe4f',
  };

  return {
    level: 1,
    xp: 0,
    xpNext: xpForLevel(1),
    skillPoints: 1, // Give 1 point at start so player can immediately taste the skill tree!
    totalSkillPointsEarned: 1,
    skills: {},
    gold: 25,
    torches: 12,
    flasks: 3,
    materials: {
      coal: 3,
      copper: 0,
      iron: 0,
      goldOre: 0,
      mythril: 0,
      embercore: 0,
    },
    equipped: {
      weapon: starterWeapon,
      helm: null,
      armor: null,
      lantern: starterLantern,
      relic: null,
    },
    bag: [],
    maxDepthReached: 1,
    totalKills: 0,
    totalOresMined: 0,
  };
}

export function loadRpgState(): RpgState {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) return createInitialRpgState();
    const parsed = JSON.parse(raw) as Partial<RpgState>;
    const base = createInitialRpgState();
    return {
      ...base,
      ...parsed,
      materials: { ...base.materials, ...(parsed.materials ?? {}) },
      equipped: { ...base.equipped, ...(parsed.equipped ?? {}) },
      skills: { ...(parsed.skills ?? {}) },
      bag: Array.isArray(parsed.bag) ? parsed.bag : [],
    };
  } catch {
    return createInitialRpgState();
  }
}

export function saveRpgState(state: RpgState) {
  try {
    localStorage.setItem(SAVE_KEY, JSON.stringify(state));
  } catch {
    // ignore storage quota errors
  }
}

export function resetRpgSave(): RpgState {
  const fresh = createInitialRpgState();
  saveRpgState(fresh);
  return fresh;
}

export function salvageValue(item: LootItem): { gold: number; mat: MaterialId; amt: number } {
  const gold = Math.max(3, Math.round(item.value * 0.55));
  const mat: MaterialId =
    item.level <= 3
      ? 'copper'
      : item.level <= 6
        ? 'iron'
        : item.level <= 9
          ? 'goldOre'
          : 'mythril';
  const amt = item.rarity === 'common' ? 1 : item.rarity === 'uncommon' ? 2 : item.rarity === 'rare' ? 3 : 5;
  return { gold, mat, amt };
}

export { MATERIAL_INFO };
