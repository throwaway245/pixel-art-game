# Emberdelve

A torch-lit, pixel-art cave exploration ARPG — an improved clone of
[`throwaway245/pixel-art-game`](https://github.com/throwaway245/pixel-art-game).

Throw torches into the dark, mine ore veins, slay monsters and wardens, collect and
forge loot, and grow a real skill tree. Everything renders on a native 320×180 canvas
with shadow-casting, dithered pixel lighting; the UI is a React overlay scaled to the
same pixel grid.

## Run

```bash
npm install
npm run dev      # or: npm run build && npm run preview
```

## Controls

| Action | Keyboard (rebindable) | Mouse | Gamepad |
| --- | --- | --- | --- |
| Move / aim | `A` `D` `W` `S` or arrows | — | left stick / d-pad |
| Jump, wall-jump | `Space` / `Z` | — | A |
| Slash & mine (3-hit combo, pogo) | `J` / `C` (hold to repeat) | LMB (aims at cursor) | X / RT |
| Throw torch | `F` / `V` | RMB | Y / LT |
| Dash (8-way) | `Shift` / `K` / `X` | — | B |
| Drink flask | `Q` / `1` | — | RB |
| Interact | `E` / `Enter` | — | LB |
| Bag & forge / Skill tree / Map / Contracts | `Tab` / `T` / `M` / `O` | HUD buttons | — |
| Lift (at camp) / Pause | `L` / `Esc` | HUD buttons | Start / Back |

Touch screens get an on-screen stick and buttons. Keys can be rebound in
**Settings & Controls**.

## What changed from the original

**Skill tree** — the three-column list became a single rooted graph (32 nodes: root →
Slayer / Luminary / Prospector trunks → sub-branches → keystones → capstone). Full-screen,
pan with drag, zoom with the wheel, hover to highlight the path to a node, click to
allocate, shift/right-click to refund a rank, and respec at any time. Fourteen new nodes
add mechanics such as Executioner, Battle Trance, Blood Rush, Long Fuse, Pyre, Iron
Hide, Deep Delver and Vein Seeker.

**UI** — rebuilt HUD (trailing damage bar, status chips, combo pips, action hotbar with
live key labels, toasts, boss bar, contract tracker), inventory with equip-best / sort /
compare, full map, contracts board, settings with key rebinding, pause stats and a
death screen. All icons are hand-drawn pixel sprites instead of emoji.

**Controls** — rebindable keys, hold-to-attack, gamepad support, touch controls,
auto-pause when the tab is hidden, and station markers floating over interactables.

**Visuals** — crisp 4×5 bitmap font for in-canvas text, pixel-perfect slash crescents and
shockwaves, attack telegraphs, ambient motes per biome, procedural cave dressing
(stalactites, vines, crystals, grass), softer light falloff, vignette and damage flash,
4-frame run cycle.

**Gameplay** — Delve Contracts (repeatable objectives; every third pays a skill point),
floor-clear bonuses with the stairs revealed on the map, enemy attack wind-ups, torches
recovered when leaving a floor, new elite/boss telegraphs, and richer minimap.

**Audio** — generative chiptune ambience that changes mood per biome.

## Polish pass

**Pixel-art style** — every sprite now has a cached 1px outline (elites and attack wind-ups get a
tinted one), plus soft blob shadows on the ground under the player, monsters, chests and loot.
The player gets helm/cloak highlights; hit-flashes are white silhouettes instead of boxes. The
sky is an ordered-dither gradient with a pixel moon and halo, twinkling stars, drifting clouds
and three crisp parallax ridge layers with rim light (no more anti-aliased polygons). Stone tiles
gained strata, pebbles, cracks, soft top lips and rounded corners; camp ground has turf, the
Mosstone Caverns have moss and drips, obsidian has glowing cracks; ore veins glint. The campfire,
anvil and obelisk are redrawn as animated sprites.

**Game feel** — slimes wobble and stretch in the air, spinning coins, item glints, bobbing elite
crowns, and a title screen with rising embers, flickering title glow and a blinking prompt.

Progress saves automatically to `localStorage` (`emberdelve-arpg-v2`).
