export interface Settings {
  music: boolean;
  sfx: boolean;
  shake: boolean;
  hints: boolean;
  smoothCam: boolean;
  /** Clamp camera to the current room with smooth transitions so neighboring rooms & bosses stay hidden. */
  roomCam: boolean;
  /** Display a compact live FPS / frame-time readout in the HUD corner. */
  showFps: boolean;
}

const KEY = 'emberdelve-settings-v3';
const DEFAULTS: Settings = {
  music: true,
  sfx: true,
  shake: true,
  hints: true,
  smoothCam: true,
  roomCam: true,
  showFps: false,
};

export function loadSettings(): Settings {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) return { ...DEFAULTS, ...(JSON.parse(raw) as Partial<Settings>) };
  } catch {
    // ignore
  }
  return { ...DEFAULTS };
}

export function saveSettings(s: Settings) {
  try {
    localStorage.setItem(KEY, JSON.stringify(s));
  } catch {
    // ignore
  }
}
