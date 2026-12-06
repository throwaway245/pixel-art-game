// Handcrafted pixel-art micro-props & secret-room furnishings at native 320x180 resolution.

import { TILE } from './constants';
import type { BiomeTheme, SpecialProp } from './levels';
import { hash, shade } from './sprites';

/** Draws a non-emissive (lit by shadow-cast pixel lighting) world prop at its tile anchor. */
export function drawSpecialProp(
  ctx: CanvasRenderingContext2D,
  prop: SpecialProp,
  th: BiomeTheme,
  frame: number,
  playerCx: number,
  playerCy: number
) {
  const x = prop.tx * TILE;
  const y = prop.ty * TILE;
  const v = prop.variant ?? 0;
  const seed = hash(prop.tx * 13 + 7, prop.ty * 17 + 3) * 100;

  switch (prop.kind) {
    case 'tree': {
      // Softly swaying twilight pine silhouette framing the outpost meadow
      const h = v === 0 ? 34 : v === 1 ? 28 : 24;
      const sway = Math.sin(frame * 0.025 + seed) > 0.65 ? 1 : 0;
      const baseY = y + TILE;
      // Trunk
      ctx.fillStyle = '#2d1f26';
      ctx.fillRect(x + 2, baseY - 12, 3, 12);
      ctx.fillStyle = '#473136';
      ctx.fillRect(x + 2, baseY - 12, 1, 12);
      // Layered boughs (dark shadow + muted teal-pine highlight)
      const layers = v === 0 ? 5 : 4;
      for (let i = 0; i < layers; i++) {
        const w = 15 - i * 2;
        const ly = baseY - 10 - i * Math.floor((h - 10) / layers);
        const sx = i >= layers - 2 ? sway : 0;
        const bx = x + 3 - Math.floor(w / 2) + sx;
        ctx.fillStyle = '#192a30';
        ctx.fillRect(bx, ly, w, 4);
        ctx.fillRect(bx + 1, ly - 2, w - 2, 2);
        ctx.fillStyle = '#264447';
        ctx.fillRect(bx + 1, ly - 2, Math.max(2, Math.floor(w * 0.55)), 2);
        ctx.fillRect(bx, ly, Math.max(2, Math.floor(w * 0.4)), 2);
        ctx.fillStyle = '#38635e';
        ctx.fillRect(bx + 2, ly - 2, Math.max(1, Math.floor(w * 0.28)), 1);
      }
      // Crown tip
      ctx.fillStyle = '#264447';
      ctx.fillRect(x + 3 + sway, baseY - h, 1, 3);
      break;
    }

    case 'tent': {
      // Cozy patched explorer's canvas tent behind camp spawn (24x13 px)
      const tx0 = x - 8;
      const base = y + TILE;
      const flap = Math.sin(frame * 0.06 + seed) > 0.5 ? 1 : 0;
      // Back shadow / poles
      ctx.fillStyle = '#3b2416';
      ctx.fillRect(tx0 + 1, base - 1, 1, 1);
      ctx.fillRect(tx0 + 21, base - 1, 1, 1);
      ctx.fillRect(tx0 + 11, base - 14, 1, 14);
      // Warm sloped canvas roof
      for (let row = 0; row < 12; row++) {
        const hw = Math.floor(1 + (row * 10) / 11);
        ctx.fillStyle = row < 2 ? '#c99768' : '#9c6644';
        ctx.fillRect(tx0 + 11 - hw, base - 12 + row, hw * 2 + 1, 1);
        ctx.fillStyle = '#75482e';
        ctx.fillRect(tx0 + 12, base - 12 + row, hw, 1);
      }
      // Stitched cloth patch + trim stripes
      ctx.fillStyle = '#c98850';
      ctx.fillRect(tx0 + 5, base - 5, 3, 2);
      ctx.fillStyle = '#5c3422';
      ctx.fillRect(tx0 + 1, base - 1, 21, 1);
      ctx.fillStyle = '#d9b582';
      ctx.fillRect(tx0 + 10, base - 13, 3, 1);
      // Dark open doorway + warm interior glimpse + fluttering flap
      ctx.fillStyle = '#1b111c';
      ctx.fillRect(tx0 + 9, base - 7, 5, 7);
      ctx.fillRect(tx0 + 10, base - 9, 3, 2);
      ctx.fillStyle = '#472a24';
      ctx.fillRect(tx0 + 10, base - 2, 3, 2); // rolled mat inside
      ctx.fillStyle = '#b57b50';
      ctx.fillRect(tx0 + 8 - flap, base - 6, 1, 5);
      // Guy-ropes & wooden stakes
      ctx.fillStyle = '#8c7258';
      ctx.fillRect(tx0 - 1, base - 2, 1, 2);
      ctx.fillRect(tx0 + 23, base - 2, 1, 2);
      break;
    }

    case 'bunting': {
      // Draped warm rope line with tiny paper lanterns & pennants between two tile X coords
      const x1 = (prop.span ?? prop.tx + 8) * TILE + 4;
      const x0 = x + 4;
      const len = Math.max(8, x1 - x0);
      const colors = ['#d95763', '#e6b84c', '#5fbf6a', '#639bff'];
      for (let px = 0; px <= len; px++) {
        const t = px / len;
        const sag = Math.sin(t * Math.PI) * Math.min(9, len * 0.085);
        const breeze = Math.sin(frame * 0.04 + t * 4 + seed) * 0.6;
        const ry = Math.round(y + sag + breeze);
        ctx.fillStyle = '#5c422c';
        ctx.fillRect(x0 + px, ry, 1, 1);
        if (px > 4 && px < len - 4 && px % 11 === 0) {
          const ci = ((px / 11) | 0) % colors.length;
          ctx.fillStyle = colors[ci];
          ctx.fillRect(x0 + px - 1, ry + 1, 3, 1);
          ctx.fillRect(x0 + px, ry + 2, 1, 1);
        }
        if (px > 10 && px < len - 10 && px % 22 === 11) {
          ctx.fillStyle = '#4a311e';
          ctx.fillRect(x0 + px, ry + 1, 1, 1);
          ctx.fillStyle = '#ffbe55';
          ctx.fillRect(x0 + px - 1, ry + 2, 3, 2);
        }
      }
      break;
    }

    case 'fence': {
      const span = prop.span ?? 2;
      const base = y + TILE;
      ctx.fillStyle = '#4f311d';
      ctx.fillRect(x, base - 5, span * TILE, 1);
      ctx.fillRect(x, base - 2, span * TILE, 1);
      ctx.fillStyle = '#754b2d';
      ctx.fillRect(x, base - 5, span * TILE, 1);
      for (let i = 0; i <= span; i++) {
        const px = x + i * TILE - (i === span ? 2 : 0);
        ctx.fillStyle = '#4f311d';
        ctx.fillRect(px, base - 7, 2, 7);
        ctx.fillStyle = '#8c5c38';
        ctx.fillRect(px, base - 7, 1, 6);
      }
      break;
    }

    case 'logs': {
      // Stacked chopped firewood pile beside the campfire
      const base = y + TILE;
      const drawLog = (lx: number, ly: number) => {
        ctx.fillStyle = '#472a18';
        ctx.fillRect(lx, ly, 3, 2);
        ctx.fillStyle = '#c9935b';
        ctx.fillRect(lx + 1, ly, 1, 1);
      };
      drawLog(x, base - 2);
      drawLog(x + 3, base - 2);
      drawLog(x + 6, base - 2);
      drawLog(x + 1, base - 4);
      drawLog(x + 4, base - 4);
      drawLog(x + 3, base - 6);
      break;
    }

    case 'barrel': {
      const base = y + TILE;
      const bx = x + (v ? 1 : 0);
      ctx.fillStyle = '#3d2213';
      ctx.fillRect(bx + 1, base - 7, 5, 7);
      ctx.fillRect(bx, base - 6, 7, 5);
      ctx.fillStyle = '#8f5932';
      ctx.fillRect(bx + 1, base - 6, 5, 5);
      ctx.fillStyle = '#ba7c49';
      ctx.fillRect(bx + 2, base - 6, 2, 5);
      // Iron hoops
      ctx.fillStyle = '#5d687d';
      ctx.fillRect(bx, base - 5, 7, 1);
      ctx.fillRect(bx, base - 2, 7, 1);
      ctx.fillStyle = '#9aa8c4';
      ctx.fillRect(bx + 1, base - 5, 2, 1);
      break;
    }

    case 'well': {
      // Tiny mossy stone outpost well with pitched shingle roof & hanging bucket
      const base = y + TILE;
      // Support posts
      ctx.fillStyle = '#4f311d';
      ctx.fillRect(x, base - 13, 1, 9);
      ctx.fillRect(x + 9, base - 13, 1, 9);
      // Pitched shingle roof
      ctx.fillStyle = '#3b2e47';
      ctx.fillRect(x - 1, base - 14, 12, 2);
      ctx.fillRect(x, base - 16, 10, 2);
      ctx.fillRect(x + 2, base - 17, 6, 1);
      ctx.fillStyle = '#635275';
      ctx.fillRect(x, base - 16, 5, 1);
      ctx.fillRect(x - 1, base - 14, 6, 1);
      // Rope + swaying bucket
      const sw = Math.sin(frame * 0.04 + seed) > 0.6 ? 1 : 0;
      ctx.fillStyle = '#a88c65';
      ctx.fillRect(x + 4, base - 12, 1, 5);
      ctx.fillStyle = '#7a4d2c';
      ctx.fillRect(x + 3 + sw, base - 8, 3, 2);
      // Stone rim
      ctx.fillStyle = '#4c4961';
      ctx.fillRect(x, base - 5, 10, 5);
      ctx.fillStyle = '#7a7696';
      ctx.fillRect(x, base - 5, 10, 1);
      ctx.fillRect(x + 1, base - 3, 3, 1);
      ctx.fillRect(x + 6, base - 2, 2, 1);
      ctx.fillStyle = '#2d293b';
      ctx.fillRect(x + 4, base - 4, 1, 4);
      ctx.fillStyle = '#3f8f4e';
      ctx.fillRect(x + 1, base - 5, 2, 1);
      ctx.fillRect(x + 8, base - 1, 2, 1);
      break;
    }

    case 'trough': {
      // Blacksmith water quenching trough + subtle steam wisp
      const base = y + TILE;
      ctx.fillStyle = '#4d2e1b';
      ctx.fillRect(x, base - 4, 8, 4);
      ctx.fillStyle = '#75492c';
      ctx.fillRect(x + 1, base - 3, 6, 2);
      ctx.fillStyle = '#3d8eb5';
      ctx.fillRect(x + 1, base - 4, 6, 1);
      ctx.fillStyle = '#8ce3ff';
      ctx.fillRect(x + 2 + ((frame >> 5) & 1), base - 4, 2, 1);
      break;
    }

    case 'rack': {
      // Leaning pickaxe & shovel beside the anvil
      const base = y + TILE;
      ctx.fillStyle = '#5c3a22';
      ctx.fillRect(x + 1, base - 8, 1, 8);
      ctx.fillRect(x + 5, base - 7, 1, 7);
      ctx.fillStyle = '#8c5a36';
      ctx.fillRect(x, base - 5, 7, 1);
      // Pickaxe steel head
      ctx.fillStyle = '#9aa8c4';
      ctx.fillRect(x, base - 9, 4, 1);
      ctx.fillStyle = '#dce6ff';
      ctx.fillRect(x + 1, base - 9, 2, 1);
      // Shovel blade
      ctx.fillStyle = '#75829c';
      ctx.fillRect(x + 4, base - 3, 3, 3);
      break;
    }

    case 'rail': {
      // Low iron minecart track rails & wooden crossties sitting flush on floor
      const span = (prop.span ?? 4) * TILE;
      const base = y + TILE;
      ctx.fillStyle = '#4d2e1b';
      for (let rx = 0; rx < span; rx += 4) {
        ctx.fillRect(x + rx, base - 1, 2, 1);
      }
      ctx.fillStyle = '#6f7c96';
      ctx.fillRect(x, base - 1, span, 1);
      ctx.fillStyle = '#a8b5cf';
      for (let rx = 1; rx < span; rx += 6) {
        ctx.fillRect(x + rx, base - 1, 2, 1);
      }
      break;
    }

    case 'minecart': {
      // Weathered ore-filled iron minecart parked on rails
      const base = y + TILE;
      // Wheels
      ctx.fillStyle = '#2d3242';
      ctx.fillRect(x + 1, base - 2, 2, 2);
      ctx.fillRect(x + 8, base - 2, 2, 2);
      ctx.fillStyle = '#8a95ad';
      ctx.fillRect(x + 1, base - 2, 1, 1);
      ctx.fillRect(x + 8, base - 2, 1, 1);
      // Heap of coal/copper/gold ore inside
      ctx.fillStyle = '#363240';
      ctx.fillRect(x + 2, base - 8, 7, 2);
      ctx.fillStyle = v === 0 ? '#c96c3e' : '#e6ad29';
      ctx.fillRect(x + 3, base - 9, 2, 2);
      ctx.fillRect(x + 6, base - 8, 2, 1);
      ctx.fillStyle = v === 0 ? '#ffa570' : '#fff08a';
      ctx.fillRect(x + 3, base - 9, 1, 1);
      // Cart tub
      ctx.fillStyle = '#3c4254';
      ctx.fillRect(x, base - 7, 11, 5);
      ctx.fillStyle = '#5a637d';
      ctx.fillRect(x + 1, base - 6, 9, 3);
      ctx.fillStyle = '#8a95ad';
      ctx.fillRect(x - 1, base - 7, 13, 1);
      // Rusty side rivets
      ctx.fillStyle = '#8c4c32';
      ctx.fillRect(x + 2, base - 5, 1, 2);
      ctx.fillRect(x + 8, base - 5, 1, 2);
      break;
    }

    case 'arch': {
      // Heavy mine timber doorway frame with angled braces & iron brackets
      const h = (prop.span ?? 6) * TILE;
      ctx.fillStyle = '#3d2213';
      ctx.fillRect(x - 1, y, 3, h);
      ctx.fillRect(x - 2, y, 11, 3);
      ctx.fillStyle = '#704425';
      ctx.fillRect(x, y, 1, h);
      ctx.fillRect(x - 1, y + 1, 9, 1);
      ctx.fillStyle = '#996038';
      ctx.fillRect(x - 1, y, 9, 1);
      // Diagonal knee brace
      ctx.fillStyle = '#59341b';
      ctx.fillRect(x + 2, y + 3, 2, 1);
      ctx.fillRect(x + 2, y + 4, 1, 2);
      // Iron bolt plate
      ctx.fillStyle = '#75829c';
      ctx.fillRect(x, y + 1, 1, 1);
      ctx.fillRect(x + 6, y + 1, 1, 1);
      break;
    }

    case 'pillar': {
      // Recessed vertical mine support strut
      const h = (prop.span ?? 4) * TILE;
      ctx.fillStyle = '#361f12';
      ctx.fillRect(x + 2, y, 3, h);
      ctx.fillStyle = '#5c3820';
      ctx.fillRect(x + 3, y, 1, h);
      ctx.fillStyle = '#24140c';
      for (let py = 4; py < h - 2; py += 10) {
        ctx.fillRect(x + 2, y + py, 3, 1);
      }
      break;
    }

    case 'lantern': {
      // Tiny iron cage lantern hanging from ceiling beam, gently swaying (plus swings if bumped!)
      const dx = playerCx - (x + 4);
      const dy = playerCy - (y + 5);
      const bump = Math.abs(dx) < 8 && Math.abs(dy) < 9 ? (dx >= 0 ? -1 : 1) : 0;
      const sway = (Math.sin(frame * 0.045 + seed) > 0.55 ? 1 : Math.sin(frame * 0.045 + seed) < -0.55 ? -1 : 0) || bump;
      ctx.fillStyle = '#4a5266';
      ctx.fillRect(x + 3, y, 1, 3);
      ctx.fillRect(x + 2 + sway, y + 3, 3, 1);
      ctx.fillRect(x + 2 + sway, y + 6, 3, 1);
      ctx.fillStyle = v === 1 ? '#5ceeff' : '#ffaa3b';
      ctx.fillRect(x + 2 + sway, y + 4, 3, 2);
      ctx.fillStyle = '#fff5cc';
      ctx.fillRect(x + 3 + sway, y + 4, 1, 1);
      break;
    }

    case 'candle': {
      // Cluster of 1-3 tiny melting wax stubs sitting on floor/shelf
      const base = y + TILE;
      ctx.fillStyle = '#d9ccb2';
      ctx.fillRect(x + 2, base - 3, 2, 3);
      if (v === 0) {
        ctx.fillStyle = '#f2e8d5';
        ctx.fillRect(x + 5, base - 2, 1, 2);
      } else {
        ctx.fillStyle = '#bfb095';
        ctx.fillRect(x + 5, base - 4, 1, 4);
      }
      break;
    }

    case 'bedroll': {
      // Rolled blanket & tiny cloth pillow inside secret hideouts
      const base = y + TILE;
      ctx.fillStyle = '#4d2232';
      ctx.fillRect(x, base - 2, 11, 2);
      ctx.fillStyle = '#8f3b52';
      ctx.fillRect(x + 1, base - 2, 8, 1);
      ctx.fillStyle = '#e0d3be';
      ctx.fillRect(x, base - 3, 3, 2);
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(x + 1, base - 3, 1, 1);
      break;
    }

    case 'bookshelf': {
      // Tiny timber shelf holding colorful glass potion bottles & old books
      const base = y + TILE;
      ctx.fillStyle = '#3d2415';
      ctx.fillRect(x, base - 6, 10, 1);
      ctx.fillRect(x, base - 2, 10, 1);
      ctx.fillRect(x + 1, base - 6, 1, 6);
      ctx.fillRect(x + 8, base - 6, 1, 6);
      // Tiny books & flasks
      ctx.fillStyle = '#c43b52';
      ctx.fillRect(x + 2, base - 9, 1, 3);
      ctx.fillStyle = '#52b4ff';
      ctx.fillRect(x + 3, base - 8, 1, 2);
      ctx.fillStyle = '#e0b84c';
      ctx.fillRect(x + 4, base - 9, 1, 3);
      ctx.fillStyle = '#63e683';
      ctx.fillRect(x + 6, base - 8, 2, 2);
      ctx.fillStyle = '#cf6eff';
      ctx.fillRect(x + 2, base - 4, 2, 2);
      ctx.fillStyle = '#ff9a3c';
      ctx.fillRect(x + 5, base - 5, 1, 3);
      ctx.fillStyle = '#f2eadf';
      ctx.fillRect(x + 6, base - 4, 2, 2);
      break;
    }

    case 'cauldron': {
      // Bubbling iron pot over faint red embers
      const base = y + TILE;
      ctx.fillStyle = '#252633';
      ctx.fillRect(x + 1, base - 5, 6, 4);
      ctx.fillRect(x + 2, base - 1, 1, 1);
      ctx.fillRect(x + 5, base - 1, 1, 1);
      ctx.fillStyle = '#484d66';
      ctx.fillRect(x, base - 6, 8, 1);
      ctx.fillRect(x + 2, base - 4, 1, 2);
      ctx.fillStyle = th.shroomGlow.hex;
      ctx.fillRect(x + 1, base - 6, 6, 1);
      break;
    }

    case 'statue': {
      // Mossy carved stone sentinel / bust inside shrines & boss halls
      const base = y + TILE;
      ctx.fillStyle = th.brickDark;
      ctx.fillRect(x, base - 3, 8, 3);
      ctx.fillStyle = th.brick;
      ctx.fillRect(x + 1, base - 11, 6, 8);
      ctx.fillRect(x + 2, base - 14, 4, 3);
      ctx.fillStyle = th.brickLight;
      ctx.fillRect(x + 1, base - 11, 2, 7);
      ctx.fillRect(x + 2, base - 14, 2, 2);
      ctx.fillRect(x, base - 3, 8, 1);
      // Moss patch
      ctx.fillStyle = '#387a4e';
      ctx.fillRect(x + 5, base - 10, 2, 2);
      ctx.fillRect(x + 1, base - 3, 2, 1);
      break;
    }

    case 'skeleton': {
      // Quiet seated bones of a past delver
      const base = y + TILE;
      ctx.fillStyle = '#bdb5a4';
      ctx.fillRect(x + 2, base - 5, 3, 3); // skull
      ctx.fillStyle = '#1d1826';
      ctx.fillRect(x + 2, base - 4, 1, 1);
      ctx.fillRect(x + 4, base - 4, 1, 1);
      ctx.fillStyle = '#d9d1c1';
      ctx.fillRect(x + 3, base - 5, 1, 1);
      // Ribs / legs
      ctx.fillStyle = '#9e9686';
      ctx.fillRect(x + 2, base - 2, 4, 1);
      ctx.fillRect(x + 1, base - 1, 6, 1);
      ctx.fillStyle = '#5e3c28'; // old leather satchel dot
      ctx.fillRect(x + 6, base - 2, 2, 2);
      break;
    }

    case 'banner': {
      // Tattered dungeon tapestry waving gently in cavern drafts
      const wave = Math.sin(frame * 0.04 + seed) > 0.55 ? 1 : 0;
      const col =
        v === 1 ? '#8c233a' : v === 2 ? '#236e82' : th.id === 'catacombs' ? '#633280' : th.id === 'obsidian' ? '#8c2c23' : '#4a3d73';
      const hi = shade(col, 0.35);
      // Iron mounting rod
      ctx.fillStyle = '#6f7c96';
      ctx.fillRect(x, y, 8, 1);
      // Cloth body
      ctx.fillStyle = col;
      ctx.fillRect(x + 1, y + 1, 6, 8);
      ctx.fillRect(x + 1 + wave, y + 9, 6, 4);
      ctx.fillRect(x + 1 + wave, y + 13, 2, 2);
      ctx.fillRect(x + 5 + wave, y + 13, 2, 1);
      ctx.fillRect(x + 3 + wave, y + 13, 1, 3);
      // Gold emblem & highlight
      ctx.fillStyle = hi;
      ctx.fillRect(x + 1, y + 1, 1, 8);
      ctx.fillStyle = '#e0b84c';
      ctx.fillRect(x + 3, y + 4, 2, 3);
      ctx.fillRect(x + 2, y + 5, 4, 1);
      break;
    }

    case 'cage': {
      // Hanging rusty dungeon chain cage
      const sway = Math.sin(frame * 0.03 + seed) > 0.65 ? 1 : 0;
      ctx.fillStyle = '#4f5569';
      ctx.fillRect(x + 3, y, 1, 6);
      ctx.fillRect(x + 1 + sway, y + 6, 6, 1);
      ctx.fillRect(x + 1 + sway, y + 13, 6, 1);
      ctx.fillRect(x + 1 + sway, y + 7, 1, 6);
      ctx.fillRect(x + 3 + sway, y + 7, 1, 6);
      ctx.fillRect(x + 6 + sway, y + 7, 1, 6);
      ctx.fillStyle = '#cfc7b6'; // tiny skull inside!
      ctx.fillRect(x + 4 + sway, y + 11, 2, 2);
      break;
    }

    case 'sign': {
      // Tiny weathered wooden signpost in the world
      const base = y + TILE;
      ctx.fillStyle = '#4a2e1b';
      ctx.fillRect(x + 3, base - 8, 2, 8);
      ctx.fillStyle = '#8c5c38';
      ctx.fillRect(x, base - 9, 8, 4);
      ctx.fillStyle = '#b57b4c';
      ctx.fillRect(x, base - 9, 8, 1);
      ctx.fillStyle = '#5c3a22';
      ctx.fillRect(x + 1, base - 7, 5, 1);
      break;
    }

    case 'tablet': {
      // Open leather journal / carved stone lore tablet
      const base = y + TILE;
      ctx.fillStyle = '#4c4961';
      ctx.fillRect(x + 1, base - 6, 6, 6);
      ctx.fillStyle = '#7c7899';
      ctx.fillRect(x + 2, base - 7, 4, 1);
      ctx.fillRect(x + 1, base - 6, 1, 5);
      ctx.fillStyle = '#e6dcc5';
      ctx.fillRect(x + 2, base - 5, 4, 3);
      ctx.fillStyle = '#6b5e4c';
      ctx.fillRect(x + 2, base - 4, 3, 1);
      break;
    }

    case 'cairn': {
      // Balanced trail-marker pile of smooth flat stones
      const base = y + TILE;
      ctx.fillStyle = th.stoneDark;
      ctx.fillRect(x + 1, base - 2, 6, 2);
      ctx.fillStyle = th.stone;
      ctx.fillRect(x + 1, base - 2, 5, 1);
      ctx.fillRect(x + 2, base - 4, 4, 2);
      ctx.fillStyle = th.stoneLight;
      ctx.fillRect(x + 2, base - 4, 3, 1);
      ctx.fillRect(x + 3, base - 5, 2, 1);
      if (v === 1) ctx.fillRect(x + 3, base - 6, 1, 1);
      break;
    }

    case 'rune': {
      // Faintly carved ancient clue glyph on backwall near a secret seam
      ctx.fillStyle = th.stoneLight;
      ctx.globalAlpha = 0.25;
      ctx.fillRect(x + 3, y + 2, 2, 1);
      ctx.fillRect(x + 2, y + 3, 1, 2);
      ctx.fillRect(x + 5, y + 3, 1, 2);
      ctx.fillRect(x + 3, y + 5, 2, 1);
      ctx.globalAlpha = 1;
      break;
    }
  }
}

/** Draws subtle emissive highlights for props (candle flames, lantern cores, cauldron bubbles, secret runes). */
export function drawSpecialPropEmissive(
  ctx: CanvasRenderingContext2D,
  prop: SpecialProp,
  th: BiomeTheme,
  frame: number,
  playerCx: number,
  playerCy: number
) {
  const x = prop.tx * TILE;
  const y = prop.ty * TILE;
  const v = prop.variant ?? 0;
  const seed = hash(prop.tx * 13 + 7, prop.ty * 17 + 3) * 100;

  if (prop.kind === 'candle') {
    const base = y + TILE;
    const fl = ((frame + (seed | 0)) >> 3) & 1;
    ctx.fillStyle = '#ff9a3c';
    ctx.fillRect(x + 2, base - 4 - fl, 1, 1);
    ctx.fillStyle = '#fff3b0';
    ctx.fillRect(x + 3, base - 4, 1, 1);
    if (v === 0) {
      ctx.fillStyle = '#ffd24c';
      ctx.fillRect(x + 5, base - 3 - (fl ^ 1), 1, 1);
    } else {
      ctx.fillStyle = '#ffbe4d';
      ctx.fillRect(x + 5, base - 5 - (fl ^ 1), 1, 1);
    }
  } else if (prop.kind === 'bunting') {
    const x1 = (prop.span ?? prop.tx + 8) * TILE + 4;
    const x0 = x + 4;
    const len = Math.max(8, x1 - x0);
    for (let px = 11; px < len - 10; px += 22) {
      const t = px / len;
      const sag = Math.sin(t * Math.PI) * Math.min(9, len * 0.085);
      const breeze = Math.sin(frame * 0.04 + t * 4 + seed) * 0.6;
      const ry = Math.round(y + sag + breeze);
      ctx.globalAlpha = 0.72 + 0.25 * Math.sin(frame * 0.09 + px);
      ctx.fillStyle = '#ffd875';
      ctx.fillRect(x0 + px, ry + 2, 1, 2);
      ctx.globalAlpha = 0.22;
      ctx.fillStyle = '#ffaa3b';
      ctx.fillRect(x0 + px - 1, ry + 1, 3, 4);
    }
    ctx.globalAlpha = 1;
  } else if (prop.kind === 'cauldron') {
    const base = y + TILE;
    const b1 = (frame + (seed | 0)) % 28;
    ctx.fillStyle = th.shroomGlow.hex;
    ctx.globalAlpha = 0.7;
    ctx.fillRect(x + 2, base - 6, 4, 1);
    if (b1 < 18) {
      ctx.globalAlpha = 1 - b1 / 18;
      ctx.fillRect(x + 2 + ((seed | 0) % 3), base - 7 - (b1 >> 2), 1, 1);
    }
    // Faint glowing coals underneath
    ctx.globalAlpha = 0.65 + 0.25 * Math.sin(frame * 0.12 + seed);
    ctx.fillStyle = '#ff6a1f';
    ctx.fillRect(x + 3, base - 1, 2, 1);
    ctx.globalAlpha = 1;
  } else if (prop.kind === 'rune') {
    // Only glimmers faintly when the player walks close — rewarding curious exploration!
    const dist = Math.hypot(playerCx - (x + 4), playerCy - (y + 4));
    if (dist > 58) return;
    const near = 1 - dist / 58;
    const pulse = 0.45 + 0.55 * Math.sin(frame * 0.09 + seed);
    ctx.globalAlpha = near * pulse * 0.72;
    ctx.fillStyle = v === 2 ? '#ffd875' : th.shroomGlow.hex;
    ctx.fillRect(x + 3, y + 2, 2, 1);
    ctx.fillRect(x + 2, y + 3, 1, 1);
    ctx.fillRect(x + 5, y + 4, 1, 1);
    ctx.fillRect(x + 3, y + 5, 2, 1);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(x + 3 + (v === 2 ? 1 : 0), y + 3, 1, 1);
    ctx.globalAlpha = 1;
  } else if (prop.kind === 'lantern') {
    const sway = Math.sin(frame * 0.045 + seed) > 0.55 ? 1 : Math.sin(frame * 0.045 + seed) < -0.55 ? -1 : 0;
    ctx.globalAlpha = 0.75 + 0.2 * Math.sin(frame * 0.15 + seed);
    ctx.fillStyle = v === 1 ? '#b8ffff' : '#fff3b0';
    ctx.fillRect(x + 3 + sway, y + 4, 1, 1);
    ctx.globalAlpha = 1;
  }
}
