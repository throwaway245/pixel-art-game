// Crisp 4x5 bitmap font drawn with fillRect — no font loading, no antialiasing.
// Used for in-canvas floating combat text, signs and labels.

const RAW: Record<string, string> = {
  ' ': '0000 0000 0000 0000 0000',
  '0': '0110 1001 1001 1001 0110',
  '1': '0010 0110 0010 0010 0111',
  '2': '0110 1001 0010 0100 1111',
  '3': '1110 0001 0110 0001 1110',
  '4': '0010 0110 1010 1111 0010',
  '5': '1111 1000 1110 0001 1110',
  '6': '0110 1000 1110 1001 0110',
  '7': '1111 0001 0010 0100 0100',
  '8': '0110 1001 0110 1001 0110',
  '9': '0110 1001 0111 0001 0110',
  A: '0110 1001 1111 1001 1001',
  B: '1110 1001 1110 1001 1110',
  C: '0111 1000 1000 1000 0111',
  D: '1110 1001 1001 1001 1110',
  E: '1111 1000 1110 1000 1111',
  F: '1111 1000 1110 1000 1000',
  G: '0111 1000 1011 1001 0111',
  H: '1001 1001 1111 1001 1001',
  I: '0111 0010 0010 0010 0111',
  J: '0011 0001 0001 1001 0110',
  K: '1001 1010 1100 1010 1001',
  L: '1000 1000 1000 1000 1111',
  M: '1001 1111 1111 1001 1001',
  N: '1001 1101 1011 1001 1001',
  O: '0110 1001 1001 1001 0110',
  P: '1110 1001 1110 1000 1000',
  Q: '0110 1001 1001 1010 0101',
  R: '1110 1001 1110 1010 1001',
  S: '0111 1000 0110 0001 1110',
  T: '1111 0100 0100 0100 0100',
  U: '1001 1001 1001 1001 0110',
  V: '1001 1001 1001 0110 0110',
  W: '1001 1001 1111 1111 1001',
  X: '1001 1001 0110 1001 1001',
  Y: '1001 1001 0110 0100 0100',
  Z: '1111 0010 0100 1000 1111',
  '!': '0100 0100 0100 0000 0100',
  '?': '0110 1001 0010 0000 0010',
  '+': '0000 0100 1110 0100 0000',
  '-': '0000 0000 1110 0000 0000',
  '.': '0000 0000 0000 0000 0100',
  ',': '0000 0000 0000 0100 1000',
  ':': '0000 0100 0000 0100 0000',
  "'": '0100 0100 0000 0000 0000',
  '/': '0001 0001 0010 0100 1000',
  '%': '1001 0001 0010 0100 1001',
  '(': '0010 0100 0100 0100 0010',
  ')': '0100 0010 0010 0010 0100',
  '*': '0000 1010 0100 1010 0000',
  '&': '0100 1010 0100 1011 0110',
  '=': '0000 1110 0000 1110 0000',
  '#': '1010 1111 1010 1111 1010',
  _: '0000 0000 0000 0000 1111',
  '>': '1000 0100 0010 0100 1000',
  '<': '0001 0010 0100 0010 0001',
  x: '0000 1001 0110 1001 0000',
};

type Run = [number, number, number]; // x, y, length

const GLYPHS = new Map<string, Run[]>();
for (const [ch, raw] of Object.entries(RAW)) {
  const bits = raw.replace(/\s/g, '');
  const runs: Run[] = [];
  for (let r = 0; r < 5; r++) {
    let c = 0;
    while (c < 4) {
      if (bits[r * 4 + c] === '1') {
        let e = c;
        while (e < 4 && bits[r * 4 + e] === '1') e++;
        runs.push([c, r, e - c]);
        c = e;
      } else c++;
    }
  }
  GLYPHS.set(ch, runs);
}

export const GLYPH_ADVANCE = 5; // 4px glyph + 1px spacing

export function measurePixelText(text: string, scale = 1): number {
  return Math.max(0, text.length * GLYPH_ADVANCE * scale - scale);
}

const OUTLINE = [
  [1, 0],
  [-1, 0],
  [0, 1],
  [0, -1],
  [1, 1],
  [-1, 1],
  [1, -1],
  [-1, -1],
];

export function drawPixelText(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  color: string,
  opts: { scale?: number; align?: 'left' | 'center' | 'right'; outline?: string | null } = {}
) {
  if (!text) return;
  const s = opts.scale ?? 1;
  const str = text.toUpperCase();
  const w = measurePixelText(str, s);
  const ox = Math.round(x - (opts.align === 'center' ? w / 2 : opts.align === 'right' ? w : 0));
  const oy = Math.round(y);

  const drawPass = (dx: number, dy: number, col: string) => {
    ctx.fillStyle = col;
    let cx = ox + dx;
    for (const ch of str) {
      const runs = GLYPHS.get(ch) ?? GLYPHS.get('?')!;
      for (const [rx, ry, len] of runs) {
        ctx.fillRect(cx + rx * s, oy + dy + ry * s, len * s, s);
      }
      cx += GLYPH_ADVANCE * s;
    }
  };

  if (opts.outline) {
    for (const [dx, dy] of OUTLINE) drawPass(dx * s, dy * s, opts.outline);
  }
  drawPass(0, 0, color);
}
