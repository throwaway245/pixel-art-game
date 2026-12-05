// Keyboard bindings (rebindable, persisted) + gamepad mapping.

export type Action =
  | 'left'
  | 'right'
  | 'up'
  | 'down'
  | 'jump'
  | 'dash'
  | 'attack'
  | 'torch'
  | 'heal'
  | 'interact';

export const ACTIONS: { id: Action; label: string; hint: string }[] = [
  { id: 'left', label: 'Move Left', hint: '' },
  { id: 'right', label: 'Move Right', hint: '' },
  { id: 'up', label: 'Aim Up', hint: 'Slash / throw upward' },
  { id: 'down', label: 'Aim Down / Drop', hint: 'Down + Jump drops through bridges' },
  { id: 'jump', label: 'Jump', hint: 'Hold to climb higher, wall-jump off rock' },
  { id: 'attack', label: 'Slash & Mine', hint: '3-hit combo, pogo off enemies' },
  { id: 'dash', label: 'Dash', hint: '8-way, breaks crates, brief invulnerability' },
  { id: 'torch', label: 'Throw Torch', hint: 'Lights the dark, burns monsters' },
  { id: 'heal', label: 'Drink Flask', hint: 'Restores health' },
  { id: 'interact', label: 'Interact', hint: 'Stairs, chests, camp stations' },
];

export const DEFAULT_BINDINGS: Record<Action, string[]> = {
  left: ['KeyA', 'ArrowLeft'],
  right: ['KeyD', 'ArrowRight'],
  up: ['KeyW', 'ArrowUp'],
  down: ['KeyS', 'ArrowDown'],
  jump: ['Space', 'KeyZ'],
  attack: ['KeyJ', 'KeyC'],
  torch: ['KeyF', 'KeyV'],
  dash: ['ShiftLeft', 'ShiftRight', 'KeyK', 'KeyX'],
  heal: ['KeyQ', 'Digit1'],
  interact: ['KeyE', 'Enter'],
};

const STORE_KEY = 'emberdelve-binds-v2';

function sanitize(raw: unknown): Record<Action, string[]> {
  const out = {} as Record<Action, string[]>;
  for (const a of ACTIONS) {
    const v = (raw as Record<string, unknown> | null)?.[a.id];
    out[a.id] = Array.isArray(v) && v.every((s) => typeof s === 'string') && v.length ? (v as string[]) : [...DEFAULT_BINDINGS[a.id]];
  }
  return out;
}

let bindings: Record<Action, string[]> = sanitize(null);
let lookup = new Map<string, Action>();

function rebuild() {
  lookup = new Map();
  for (const a of ACTIONS) for (const code of bindings[a.id]) lookup.set(code, a.id);
}
rebuild();

export function loadBindings() {
  try {
    const raw = localStorage.getItem(STORE_KEY);
    if (raw) bindings = sanitize(JSON.parse(raw));
  } catch {
    // ignore
  }
  rebuild();
}

export function getBindings(): Record<Action, string[]> {
  return bindings;
}

export function setBinding(action: Action, slot: number, code: string) {
  const next = { ...bindings, [action]: [...bindings[action]] };
  // A key can only drive one action: strip it from everywhere else first.
  for (const a of ACTIONS) next[a.id] = next[a.id].filter((c) => c !== code);
  next[action][slot] = code;
  bindings = next;
  rebuild();
  try {
    localStorage.setItem(STORE_KEY, JSON.stringify(bindings));
  } catch {
    // ignore
  }
}

export function resetBindings() {
  bindings = sanitize(null);
  rebuild();
  try {
    localStorage.removeItem(STORE_KEY);
  } catch {
    // ignore
  }
}

export function actionForCode(code: string): Action | undefined {
  return lookup.get(code);
}

export function isGameKey(code: string): boolean {
  return lookup.has(code);
}

export function codeLabel(code: string): string {
  if (code.startsWith('Key')) return code.slice(3);
  if (code.startsWith('Digit')) return code.slice(5);
  if (code.startsWith('Numpad')) return 'NUM ' + code.slice(6).toUpperCase();
  const map: Record<string, string> = {
    Space: 'SPACE',
    ShiftLeft: 'L-SHIFT',
    ShiftRight: 'R-SHIFT',
    ControlLeft: 'L-CTRL',
    ControlRight: 'R-CTRL',
    AltLeft: 'L-ALT',
    AltRight: 'R-ALT',
    ArrowUp: '↑',
    ArrowDown: '↓',
    ArrowLeft: '←',
    ArrowRight: '→',
    Enter: 'ENTER',
    Tab: 'TAB',
    Backspace: 'BKSP',
    Comma: ',',
    Period: '.',
    Slash: '/',
    Semicolon: ';',
    Quote: "'",
    BracketLeft: '[',
    BracketRight: ']',
    Backslash: '\\',
    Minus: '-',
    Equal: '=',
    Backquote: '`',
  };
  return map[code] ?? code.toUpperCase();
}

/** Label of the primary key bound to an action (used by HUD hints). */
export function keyLabel(action: Action): string {
  return codeLabel(bindings[action][0] ?? '');
}

// Standard-gamepad button index -> action
export const PAD_BUTTONS: Record<number, Action> = {
  0: 'jump', // A / Cross
  1: 'dash', // B / Circle
  2: 'attack', // X / Square
  3: 'torch', // Y / Triangle
  4: 'interact', // LB
  5: 'heal', // RB
  6: 'torch', // LT
  7: 'attack', // RT
  12: 'up',
  13: 'down',
  14: 'left',
  15: 'right',
};

export const PAD_LABELS: Record<Action, string> = {
  left: 'L-STICK',
  right: 'L-STICK',
  up: 'L-STICK',
  down: 'L-STICK',
  jump: 'A',
  dash: 'B',
  attack: 'X',
  torch: 'Y',
  heal: 'RB',
  interact: 'LB',
};
