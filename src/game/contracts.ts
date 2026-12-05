// Delve Contracts: small repeatable objectives that give the grind a short-term purpose.

export type ContractKind =
  | 'slay'
  | 'elite'
  | 'boss'
  | 'mine'
  | 'chest'
  | 'torch'
  | 'depth'
  | 'clear'
  | 'gold'
  | 'level';

export interface Contract {
  id: string;
  kind: ContractKind;
  title: string;
  desc: string;
  icon: string;
  target: number;
  progress: number;
  rewardGold: number;
  rewardXp: number;
  tier: number;
}

export type ContractEvent =
  | { type: 'kill'; elite?: boolean; boss?: boolean }
  | { type: 'mine' }
  | { type: 'chest' }
  | { type: 'torch' }
  | { type: 'depth'; depth: number }
  | { type: 'clear' }
  | { type: 'gold'; amount: number }
  | { type: 'level'; level: number };

let uid = 1;

export const CONTRACT_KINDS: ContractKind[] = [
  'slay',
  'elite',
  'boss',
  'mine',
  'chest',
  'torch',
  'depth',
  'clear',
  'gold',
  'level',
];

export function makeContract(
  tier: number,
  hero: { level: number; maxDepthReached: number },
  kind: ContractKind
): Contract {
  const t = Math.max(1, tier);
  let title = '';
  let desc = '';
  let icon = 'scroll';
  let target = 1;
  let weight = 1;

  switch (kind) {
    case 'slay':
      title = 'Cull the Horde';
      desc = 'Slay cave monsters';
      icon = 'skull';
      target = 10 + t * 5;
      break;
    case 'elite':
      title = 'Elite Hunter';
      desc = 'Slay elite monsters';
      icon = 'crown';
      target = 2 + Math.floor(t * 0.8);
      weight = 1.4;
      break;
    case 'boss':
      title = 'Warden Slayer';
      desc = 'Defeat Dreadvault Wardens';
      icon = 'rage';
      target = 1 + Math.floor(t / 4);
      weight = 1.8;
      break;
    case 'mine':
      title = 'Motherlode';
      desc = 'Mine ore veins';
      icon = 'pickaxe';
      target = 6 + t * 3;
      break;
    case 'chest':
      title = 'Treasure Hunter';
      desc = 'Open chests';
      icon = 'bag';
      target = 2 + t;
      weight = 1.2;
      break;
    case 'torch':
      title = 'Lightbringer';
      desc = 'Throw torches into the dark';
      icon = 'torch';
      target = 8 + t * 3;
      break;
    case 'depth':
      title = 'Deeper Still';
      desc = 'Reach a new depth';
      icon = 'down';
      target = hero.maxDepthReached + 1;
      weight = 1.5;
      break;
    case 'clear':
      title = 'Clean Sweep';
      desc = 'Clear every monster on a floor';
      icon = 'check';
      target = 1 + Math.floor(t / 3);
      weight = 1.5;
      break;
    case 'gold':
      title = 'Gilded Purse';
      desc = 'Pick up gold';
      icon = 'coin';
      target = Math.round(120 * Math.pow(t, 1.35));
      break;
    case 'level':
      title = 'Seasoned Delver';
      desc = 'Reach hero level';
      icon = 'star';
      target = hero.level + 2;
      weight = 1.3;
      break;
  }

  return {
    id: `ct_${Date.now().toString(36)}_${uid++}`,
    kind,
    title,
    desc,
    icon,
    target,
    progress: 0,
    rewardGold: Math.round(34 * Math.pow(t, 1.35) * weight),
    rewardXp: Math.round(42 * Math.pow(t, 1.45) * weight),
    tier: t,
  };
}

export function rollContracts(tier: number, count: number, exclude: ContractKind[], hero: { level: number; maxDepthReached: number }): Contract[] {
  const pool = CONTRACT_KINDS.filter((k) => !exclude.includes(k));
  const out: Contract[] = [];
  while (out.length < count && pool.length) {
    const k = pool.splice(Math.floor(Math.random() * pool.length), 1)[0];
    out.push(makeContract(tier, hero, k));
  }
  return out;
}

/** Applies an event to a contract; returns true when the contract just got completed. */
export function applyContractEvent(c: Contract, ev: ContractEvent): boolean {
  if (c.progress >= c.target) return false;
  let next = c.progress;
  switch (ev.type) {
    case 'kill':
      if (c.kind === 'slay') next += 1;
      else if (c.kind === 'elite' && ev.elite) next += 1;
      else if (c.kind === 'boss' && ev.boss) next += 1;
      break;
    case 'mine':
      if (c.kind === 'mine') next += 1;
      break;
    case 'chest':
      if (c.kind === 'chest') next += 1;
      break;
    case 'torch':
      if (c.kind === 'torch') next += 1;
      break;
    case 'clear':
      if (c.kind === 'clear') next += 1;
      break;
    case 'gold':
      if (c.kind === 'gold') next += ev.amount;
      break;
    case 'depth':
      if (c.kind === 'depth') next = Math.max(next, ev.depth);
      break;
    case 'level':
      if (c.kind === 'level') next = Math.max(next, ev.level);
      break;
  }
  if (next === c.progress) return false;
  c.progress = Math.min(c.target, next);
  return c.progress >= c.target;
}
