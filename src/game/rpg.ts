import { MATERIAL_INFO, RARITY_INFO, type MaterialId, type Rarity } from './constants';
import { rollContracts, type Contract } from './contracts';

export type EquipSlot = 'weapon' | 'helm' | 'armor' | 'lantern' | 'relic';

export const EQUIP_SLOTS: { slot: EquipSlot; label: string; short: string }[] = [
  { slot: 'weapon', label: 'Weapon', short: 'WPN' },
  { slot: 'helm', label: 'Headgear', short: 'HLM' },
  { slot: 'armor', label: 'Armor', short: 'ARM' },
  { slot: 'lantern', label: 'Lantern', short: 'LNT' },
  { slot: 'relic', label: 'Relic', short: 'RLC' },
];

export const SLOT_ICON: Record<EquipSlot, string> = {
  weapon: 'sword',
  helm: 'helm',
  armor: 'armor',
  lantern: 'lantern',
  relic: 'relic',
};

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

// ---------------------------------------------------------------------------
// Skill Tree — a single rooted graph laid out in tree space (1000 x 760 units)
// ---------------------------------------------------------------------------

export type SkillBranch = 'core' | 'slayer' | 'luminary' | 'prospector';

export const BRANCH_INFO: Record<
  SkillBranch,
  { title: string; subtitle: string; color: string; dark: string; glow: string }
> = {
  core: { title: 'DELVER', subtitle: 'The heart of every delve', color: '#ffe066', dark: '#5a4a1c', glow: 'rgba(255,224,102,0.22)' },
  slayer: { title: 'SLAYER', subtitle: 'Melee fury, crits & momentum', color: '#ff5970', dark: '#5a1826', glow: 'rgba(255,89,112,0.20)' },
  luminary: { title: 'LUMINARY', subtitle: 'Lantern light & wildfire torches', color: '#ffb84d', dark: '#5a3a12', glow: 'rgba(255,184,77,0.20)' },
  prospector: { title: 'PROSPECTOR', subtitle: 'Mining, vigor & greed', color: '#5ce68a', dark: '#144a28', glow: 'rgba(92,230,138,0.18)' },
};

export interface SkillNode {
  id: string;
  branch: SkillBranch;
  name: string;
  x: number;
  y: number;
  tier: number;
  maxRank: number;
  /** Parent nodes; `reqCount` of them must be allocated for this node to unlock. */
  reqs: string[];
  reqCount: number;
  keystone?: boolean;
  icon: string;
  desc: (rank: number) => string;
}

export const TREE_W = 1000;
export const TREE_H = 760;
export const ROOT_ID = 'heart';

export const SKILL_NODES: SkillNode[] = [
  {
    id: 'heart',
    branch: 'core',
    name: "Delver's Heart",
    x: 500,
    y: 700,
    tier: 0,
    maxRank: 1,
    reqs: [],
    reqCount: 0,
    keystone: true,
    icon: 'heart',
    desc: () => 'The root of every path. Grants +5 Max HP per hero level.',
  },

  // ============================ SLAYER ============================
  {
    id: 's_edge',
    branch: 'slayer',
    name: 'Keen Edge',
    x: 230,
    y: 590,
    tier: 1,
    maxRank: 5,
    reqs: ['heart'],
    reqCount: 1,
    icon: 'sword',
    desc: (r) => `+${r * 4} ATK & +${r * 10}% melee damage`,
  },
  {
    id: 's_haste',
    branch: 'slayer',
    name: 'Quicksteel',
    x: 130,
    y: 480,
    tier: 2,
    maxRank: 5,
    reqs: ['s_edge'],
    reqCount: 1,
    icon: 'bolt',
    desc: (r) => `+${r * 10}% attack speed & +${r}px slash reach`,
  },
  {
    id: 's_crit',
    branch: 'slayer',
    name: 'Lethal Precision',
    x: 330,
    y: 480,
    tier: 2,
    maxRank: 5,
    reqs: ['s_edge'],
    reqCount: 1,
    icon: 'crit',
    desc: (r) => `+${r * 5}% crit chance & +${r * 20}% crit damage`,
  },
  {
    id: 's_leech',
    branch: 'slayer',
    name: 'Bloodthirst',
    x: 80,
    y: 370,
    tier: 3,
    maxRank: 3,
    reqs: ['s_haste'],
    reqCount: 1,
    icon: 'drop',
    desc: (r) => `Heal ${r * 3} HP on kill & +${r * 3}% lifesteal`,
  },
  {
    id: 's_dash',
    branch: 'slayer',
    name: 'Bladed Dash',
    x: 190,
    y: 370,
    tier: 3,
    maxRank: 3,
    reqs: ['s_haste'],
    reqCount: 1,
    icon: 'dash',
    desc: (r) => `Dashing through foes deals ${60 + r * 45}% ATK`,
  },
  {
    id: 's_exec',
    branch: 'slayer',
    name: 'Executioner',
    x: 320,
    y: 370,
    tier: 3,
    maxRank: 3,
    reqs: ['s_crit'],
    reqCount: 1,
    icon: 'axe',
    desc: (r) => `+${r * 25}% damage to enemies below 40% HP`,
  },
  {
    id: 's_reaper',
    branch: 'slayer',
    name: 'Blood Rush',
    x: 90,
    y: 255,
    tier: 4,
    maxRank: 2,
    reqs: ['s_leech', 's_dash'],
    reqCount: 1,
    icon: 'wing',
    desc: (r) => `Kills restore a dash charge & grant +${r * 15}% speed for 3s`,
  },
  {
    id: 's_berserk',
    branch: 'slayer',
    name: 'Battle Trance',
    x: 320,
    y: 255,
    tier: 4,
    maxRank: 3,
    reqs: ['s_exec'],
    reqCount: 1,
    icon: 'rage',
    desc: (r) => `Up to +${r * 30}% ATK as your health drops`,
  },
  {
    id: 's_wave',
    branch: 'slayer',
    name: 'Crescent Wave',
    x: 205,
    y: 140,
    tier: 5,
    maxRank: 1,
    reqs: ['s_reaper', 's_berserk'],
    reqCount: 2,
    keystone: true,
    icon: 'wave',
    desc: () => 'KEYSTONE — Every 3rd slash launches a piercing crescent wave',
  },

  // ============================ LUMINARY ============================
  {
    id: 'l_core',
    branch: 'luminary',
    name: 'Radiant Core',
    x: 500,
    y: 590,
    tier: 1,
    maxRank: 5,
    reqs: ['heart'],
    reqCount: 1,
    icon: 'sun',
    desc: (r) => `+${r * 9}px lantern radius & brighter glow`,
  },
  {
    id: 'l_pack',
    branch: 'luminary',
    name: 'Torch Bandolier',
    x: 420,
    y: 480,
    tier: 2,
    maxRank: 5,
    reqs: ['l_core'],
    reqCount: 1,
    icon: 'torches',
    desc: (r) => `+${r * 5} max torches & craft 1 free torch / ${Math.max(5, 16 - r * 2)}s`,
  },
  {
    id: 'l_pyro',
    branch: 'luminary',
    name: 'Wildfire Pitch',
    x: 580,
    y: 480,
    tier: 2,
    maxRank: 4,
    reqs: ['l_core'],
    reqCount: 1,
    icon: 'flame',
    desc: (r) => `Torches burn nearby foes (${r * 7} DPS) & +${r * 10}px torch radius`,
  },
  {
    id: 'l_warmth',
    branch: 'luminary',
    name: 'Hearth Sanctuary',
    x: 390,
    y: 370,
    tier: 3,
    maxRank: 3,
    reqs: ['l_pack'],
    reqCount: 1,
    icon: 'hearth',
    desc: (r) => `Near lit torches: +${(r * 2.5).toFixed(1)} HP/s & +${r * 3} DEF`,
  },
  {
    id: 'l_airdash',
    branch: 'luminary',
    name: 'Zephyr Step',
    x: 500,
    y: 370,
    tier: 3,
    maxRank: 2,
    reqs: ['l_pack', 'l_pyro'],
    reqCount: 1,
    icon: 'feather',
    desc: (r) => `+${r} mid-air dash charge${r > 1 ? 's' : ''}`,
  },
  {
    id: 'l_fuse',
    branch: 'luminary',
    name: 'Long Fuse',
    x: 600,
    y: 370,
    tier: 3,
    maxRank: 3,
    reqs: ['l_pyro'],
    reqCount: 1,
    icon: 'hourglass',
    desc: (r) => `Torches burn ${r * 25}% longer & fly ${r * 12}% faster`,
  },
  {
    id: 'l_beacon',
    branch: 'luminary',
    name: 'Guiding Beacon',
    x: 410,
    y: 255,
    tier: 4,
    maxRank: 2,
    reqs: ['l_warmth', 'l_airdash'],
    reqCount: 1,
    icon: 'beacon',
    desc: (r) => `+${r * 18}px torch radius; torchlight reveals chests on the map`,
  },
  {
    id: 'l_pyre',
    branch: 'luminary',
    name: 'Pyre',
    x: 590,
    y: 255,
    tier: 4,
    maxRank: 2,
    reqs: ['l_fuse', 'l_airdash'],
    reqCount: 1,
    icon: 'burst',
    desc: (r) => `Burning foes explode on death for ${r * 60}% ATK`,
  },
  {
    id: 'l_nova',
    branch: 'luminary',
    name: 'Sunburst Nova',
    x: 500,
    y: 140,
    tier: 5,
    maxRank: 1,
    reqs: ['l_beacon', 'l_pyre'],
    reqCount: 2,
    keystone: true,
    icon: 'nova',
    desc: () => 'KEYSTONE — Thrown torches erupt in a solar blast, stunning & scorching foes',
  },

  // ============================ PROSPECTOR ============================
  {
    id: 'p_vigor',
    branch: 'prospector',
    name: "Delver's Vigor",
    x: 770,
    y: 590,
    tier: 1,
    maxRank: 5,
    reqs: ['heart'],
    reqCount: 1,
    icon: 'shield',
    desc: (r) => `+${r * 25} Max HP & +${r * 2} DEF`,
  },
  {
    id: 'p_mine',
    branch: 'prospector',
    name: 'Motherlode',
    x: 690,
    y: 480,
    tier: 2,
    maxRank: 5,
    reqs: ['p_vigor'],
    reqCount: 1,
    icon: 'pickaxe',
    desc: (r) => `+${r * 30}% mining power & +${r * 22}% double ore`,
  },
  {
    id: 'p_magnet',
    branch: 'prospector',
    name: 'Lodestone Boots',
    x: 850,
    y: 480,
    tier: 2,
    maxRank: 4,
    reqs: ['p_vigor'],
    reqCount: 1,
    icon: 'magnet',
    desc: (r) => `+${r * 16}px loot magnet & +${r * 6}% move speed`,
  },
  {
    id: 'p_luck',
    branch: 'prospector',
    name: 'Fortune Seeker',
    x: 670,
    y: 370,
    tier: 3,
    maxRank: 5,
    reqs: ['p_mine'],
    reqCount: 1,
    icon: 'clover',
    desc: (r) => `+${r * 20}% loot luck & +${r * 15}% gold`,
  },
  {
    id: 'p_scholar',
    branch: 'prospector',
    name: 'Deep Scholar',
    x: 770,
    y: 370,
    tier: 3,
    maxRank: 4,
    reqs: ['p_mine', 'p_magnet'],
    reqCount: 1,
    icon: 'book',
    desc: (r) => `+${r * 16}% XP & +${Math.floor(r / 2)} healing flask`,
  },
  {
    id: 'p_guard',
    branch: 'prospector',
    name: 'Iron Hide',
    x: 870,
    y: 370,
    tier: 3,
    maxRank: 3,
    reqs: ['p_magnet'],
    reqCount: 1,
    icon: 'armor',
    desc: (r) => `+${r * 5} DEF; attackers take ${r * 20}% of their hit back`,
  },
  {
    id: 'p_deep',
    branch: 'prospector',
    name: 'Deep Delver',
    x: 690,
    y: 255,
    tier: 4,
    maxRank: 3,
    reqs: ['p_luck', 'p_scholar'],
    reqCount: 1,
    icon: 'down',
    desc: (r) => `+${r * 10}% XP & gold, plus +${r}% per depth reached`,
  },
  {
    id: 'p_prospect',
    branch: 'prospector',
    name: 'Vein Seeker',
    x: 850,
    y: 255,
    tier: 4,
    maxRank: 3,
    reqs: ['p_guard', 'p_scholar'],
    reqCount: 1,
    icon: 'gem',
    desc: (r) => `+${r * 25}% mining power & +${r * 10}% double ore`,
  },
  {
    id: 'p_midas',
    branch: 'prospector',
    name: 'Midas Jackpot',
    x: 770,
    y: 140,
    tier: 5,
    maxRank: 1,
    reqs: ['p_deep', 'p_prospect'],
    reqCount: 2,
    keystone: true,
    icon: 'crown',
    desc: () => 'KEYSTONE — 25% chance on kill or chest for a treasure shower; gold grants haste',
  },

  // ============================ CAPSTONE ============================
  {
    id: 'ascendant',
    branch: 'core',
    name: 'Ascendant Delver',
    x: 500,
    y: 30,
    tier: 6,
    maxRank: 1,
    reqs: ['s_wave', 'l_nova', 'p_midas'],
    reqCount: 2,
    keystone: true,
    icon: 'ascend',
    desc: () => 'CAPSTONE — +20% ATK, +60 Max HP, +1 dash, +25% XP & gold',
  },
];

export const SKILL_BY_ID: Record<string, SkillNode> = Object.fromEntries(SKILL_NODES.map((n) => [n.id, n]));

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
  contracts: Contract[];
  contractsCompleted: number;
  deaths: number;
  floorsCleared: number;
  torchesThrown: number;
  chestsOpened: number;
  secretsFound: number;
  playSeconds: number;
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
  slashReach: number;
  execPct: number;
  berserkPct: number;
  thornsPct: number;
  pyreMult: number;
  torchLifeMult: number;
  torchThrowMult: number;
  rushSpeedPct: number;
  rushDash: boolean;
  beaconReveal: boolean;
}

export type MineDifficultyId = 0 | 1 | 2 | 3 | 4;

export interface MineDifficulty {
  id: MineDifficultyId;
  name: string;
  blurb: string;
  enemyMultiplier: number;
  rewardMultiplier: number;
  gearRequirement: number;
  color: string;
}

export const MINE_DIFFICULTIES: MineDifficulty[] = [
  { id: 0, name: 'Scout', blurb: 'A gentler route through the dark.', enemyMultiplier: 0.72, rewardMultiplier: 0.68, gearRequirement: 0, color: '#63e683' },
  { id: 1, name: 'Standard', blurb: 'The intended balance of danger and salvage.', enemyMultiplier: 1, rewardMultiplier: 1, gearRequirement: 42, color: '#ffb85c' },
  { id: 2, name: 'Hard', blurb: 'Heavier blows. Better treasure.', enemyMultiplier: 1.32, rewardMultiplier: 1.45, gearRequirement: 78, color: '#cf6eff' },
  { id: 3, name: 'Veteran', blurb: 'A punishing delve with rich returns.', enemyMultiplier: 1.68, rewardMultiplier: 1.95, gearRequirement: 118, color: '#ff5970' },
  { id: 4, name: 'Nightmare', blurb: 'Only a fully forged delver should descend.', enemyMultiplier: 2.05, rewardMultiplier: 2.55, gearRequirement: 165, color: '#ffe066' },
];

const SAVE_KEY = 'emberdelve-arpg-v2';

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

export const MAX_UPGRADE = 10;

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
    effectiveStat(item.stats.torchBurn, u) * 1.8 +
    effectiveStat(item.stats.xpBonus, u) * 0.8 +
    effectiveStat(item.stats.moveSpd, u) * 1.2
  );
}

export function getGearPowerRating(rpg: RpgState, stats: DerivedStats): number {
  const equippedScore = Object.values(rpg.equipped).reduce((sum, item) => sum + (item ? itemPowerScore(item) : 0), 0);
  const statScore =
    Math.max(0, stats.atk - 8) * 2.2 +
    Math.max(0, stats.maxHp - 85) * 0.1 +
    stats.def * 1.3 +
    Math.max(0, stats.critChance - 6) * 0.45 +
    Math.max(0, stats.atkSpdMult - 1) * 25 +
    Math.max(0, stats.maxDashes - 1) * 6 +
    Math.max(0, stats.playerLightRadius - 62) * 0.15;
  return Math.round(equippedScore + statScore);
}

export function getMaxMineDifficulty(rpg: RpgState, stats: DerivedStats): MineDifficultyId {
  const rating = getGearPowerRating(rpg, stats);
  let max: MineDifficultyId = 0;
  for (const option of MINE_DIFFICULTIES) {
    if (rating >= option.gearRequirement) max = option.id;
  }
  return max;
}

export function getMineDifficulty(id: number): MineDifficulty {
  return MINE_DIFFICULTIES[Math.max(0, Math.min(MINE_DIFFICULTIES.length - 1, Math.floor(id)))];
}

export function computeStats(rpg: RpgState): DerivedStats {
  const sk = (id: string) => rpg.skills[id] ?? 0;
  const asc = sk('ascendant') > 0;
  const lvl = rpg.level;

  let maxHp = 80 + (lvl - 1) * 12 + lvl * 5 + sk('p_vigor') * 25 + (asc ? 60 : 0);
  let atk = 8 + (lvl - 1) * 2 + sk('s_edge') * 4;
  let atkSpdPct = sk('s_haste') * 10;
  let critChance = 6 + sk('s_crit') * 5;
  let critDmgPct = 160 + sk('s_crit') * 20;
  let def = sk('p_vigor') * 2 + sk('p_guard') * 5;
  let moveSpdPct = sk('p_magnet') * 6;
  let lightRadius = 62 + sk('l_core') * 9;
  let luckPct = sk('p_luck') * 20;
  let xpBonusPct = sk('p_scholar') * 16;
  let miningPct = sk('p_mine') * 30 + sk('p_prospect') * 25;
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

  atk = Math.round(atk * (1 + sk('s_edge') * 0.1) * (asc ? 1.2 : 1));
  const deepMult = 1 + sk('p_deep') * (0.1 + 0.01 * Math.min(10, rpg.maxDepthReached));
  const packRank = sk('l_pack');
  const dashRank = sk('s_dash');

  return {
    maxHp: Math.round(maxHp),
    atk: Math.max(1, atk),
    atkSpdMult: 1 + Math.min(1.6, atkSpdPct / 100),
    critChance: Math.min(85, critChance),
    critMult: critDmgPct / 100,
    def: Math.round(def),
    moveSpdMult: 1 + Math.min(0.32, (moveSpdPct * 0.62) / 100),
    playerLightRadius: Math.min(150, lightRadius),
    torchLightRadius: 66 + sk('l_pyro') * 10 + sk('l_beacon') * 18,
    maxTorches: 12 + packRank * 5,
    torchRegenFrames: packRank > 0 ? Math.max(300, (16 - packRank * 2) * 60) : 0,
    torchBurnDps,
    hearthRegenPerSec: sk('l_warmth') * 2.5,
    hearthDefBonus: sk('l_warmth') * 3,
    maxDashes: 1 + sk('l_airdash') + (asc ? 1 : 0),
    dashDamageMult: dashRank > 0 ? (60 + dashRank * 45) / 100 : 0,
    crescentWave: sk('s_wave') > 0,
    sunburstNova: sk('l_nova') > 0,
    midasJackpot: sk('p_midas') > 0,
    luckPct,
    goldMult: (1 + sk('p_luck') * 0.15) * deepMult * (asc ? 1.25 : 1),
    xpMult: (1 + xpBonusPct / 100) * deepMult * (asc ? 1.25 : 1),
    miningPower: 1 + miningPct / 100,
    doubleOreChance: Math.min(0.95, sk('p_mine') * 0.22 + sk('p_prospect') * 0.1),
    magnetRadius: 24 + sk('p_magnet') * 16,
    lifestealPct: Math.min(35, lifestealPct),
    killHeal: sk('s_leech') * 3,
    maxFlasks: 3 + Math.floor(sk('p_scholar') / 2),
    slashReach: sk('s_haste'),
    execPct: sk('s_exec') * 0.25,
    berserkPct: sk('s_berserk') * 0.3,
    thornsPct: sk('p_guard') * 0.2,
    pyreMult: sk('l_pyre') * 0.6,
    torchLifeMult: 1 + sk('l_fuse') * 0.25,
    torchThrowMult: 1 + sk('l_fuse') * 0.12,
    rushSpeedPct: sk('s_reaper') * 0.15,
    rushDash: sk('s_reaper') > 0,
    beaconReveal: sk('l_beacon') > 0,
  };
}

// ---------------------------------------------------------------------------
// Skill allocation rules
// ---------------------------------------------------------------------------

function reqsMetWith(skills: Record<string, number>, node: SkillNode): boolean {
  if (!node.reqs.length) return true;
  let have = 0;
  for (const id of node.reqs) if ((skills[id] ?? 0) > 0) have++;
  return have >= node.reqCount;
}

export function reqsMet(rpg: RpgState, node: SkillNode): boolean {
  return reqsMetWith(rpg.skills, node);
}

export function nodeRank(rpg: RpgState, id: string): number {
  return rpg.skills[id] ?? 0;
}

export function canAllocate(rpg: RpgState, node: SkillNode): boolean {
  if (node.id === ROOT_ID) return false;
  if (rpg.skillPoints <= 0) return false;
  if (nodeRank(rpg, node.id) >= node.maxRank) return false;
  return reqsMet(rpg, node);
}

/** True when a point can be taken back out of this node without orphaning other nodes. */
export function canRefund(rpg: RpgState, node: SkillNode): boolean {
  if (node.id === ROOT_ID) return false;
  const cur = nodeRank(rpg, node.id);
  if (cur <= 0) return false;
  if (cur > 1) return true;
  const next = { ...rpg.skills, [node.id]: 0 };
  for (const other of SKILL_NODES) {
    if (other.id === node.id) continue;
    if ((next[other.id] ?? 0) > 0 && !reqsMetWith(next, other)) return false;
  }
  return true;
}

export function spentSkillPoints(skills: Record<string, number>): number {
  let n = 0;
  for (const [id, rank] of Object.entries(skills)) if (id !== ROOT_ID) n += rank;
  return n;
}

/** Shortest chain of edges from the root to a node — used to highlight the way there. */
export function pathToNode(targetId: string): [string, string][] {
  const prev = new Map<string, string>();
  const queue = [ROOT_ID];
  const seen = new Set([ROOT_ID]);
  while (queue.length) {
    const cur = queue.shift()!;
    if (cur === targetId) break;
    for (const n of SKILL_NODES) {
      if (n.reqs.includes(cur) && !seen.has(n.id)) {
        seen.add(n.id);
        prev.set(n.id, cur);
        queue.push(n.id);
      }
    }
  }
  const edges: [string, string][] = [];
  let c = targetId;
  while (prev.has(c)) {
    const p = prev.get(c)!;
    edges.push([p, c]);
    c = p;
  }
  return edges.reverse();
}

// ---------------------------------------------------------------------------
// Save / load
// ---------------------------------------------------------------------------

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

  const base: RpgState = {
    level: 1,
    xp: 0,
    xpNext: xpForLevel(1),
    skillPoints: 1,
    totalSkillPointsEarned: 1,
    skills: { [ROOT_ID]: 1 },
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
    contracts: [],
    contractsCompleted: 0,
    deaths: 0,
    floorsCleared: 0,
    torchesThrown: 0,
    chestsOpened: 0,
    secretsFound: 0,
    playSeconds: 0,
  };
  base.contracts = rollContracts(1, 3, [], base);
  return base;
}

export function loadRpgState(): RpgState {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) return createInitialRpgState();
    const parsed = JSON.parse(raw) as Partial<RpgState>;
    const base = createInitialRpgState();
    const merged: RpgState = {
      ...base,
      ...parsed,
      materials: { ...base.materials, ...(parsed.materials ?? {}) },
      equipped: { ...base.equipped, ...(parsed.equipped ?? {}) },
      skills: { ...(parsed.skills ?? {}), [ROOT_ID]: 1 },
      bag: Array.isArray(parsed.bag) ? parsed.bag : [],
      contracts: Array.isArray(parsed.contracts) && parsed.contracts.length ? parsed.contracts : base.contracts,
    };
    if (typeof merged.level !== 'number' || merged.level < 1) merged.level = 1;
    merged.xpNext = xpForLevel(merged.level);
    return merged;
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
    item.level <= 3 ? 'copper' : item.level <= 6 ? 'iron' : item.level <= 9 ? 'goldOre' : 'mythril';
  const amt = item.rarity === 'common' ? 1 : item.rarity === 'uncommon' ? 2 : item.rarity === 'rare' ? 3 : 5;
  return { gold, mat, amt };
}

export { MATERIAL_INFO };
