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
| Dash (8-way; jump during a grounded dash to leap) | `Shift` / `K` / `X` | — | B |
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

## Movement & graphics pass

**Bug fix: endless landing dust** — gravity kept building up while the player stood on the
ground, so every other frame the floor "caught" them again and the engine replayed the full
landing feedback: a dust burst *and* the landing squash, forever. Touch-down is now detected
only on a real air → ground transition and a resting body has zero vertical velocity. The same
block also zeroed the velocity a bounce shroom had just applied, so shrooms now actually launch
you. Rising through a one-way plank no longer counts as "grounded" (it used to refill dashes
and coyote time mid-air), and you can no longer end up standing one pixel inside a plank.

**Movement**

- *Corner correction* — a jump (or upward dash) that clips a ceiling corner by up to 3px slips
  around it instead of being cancelled.
- *Ledge forgiveness* — clipping a lip with your toes while steering into it (3px, 4px when
  dashing) pops you onto the ledge.
- *Momentum* — speed above the run cap (dash exit, haste ending) bleeds off gradually while
  you keep holding that direction instead of snapping back to run speed.
- *Dash-jump* — press jump during a grounded dash to convert it into a long, low leap.
- *Snappier turn-arounds* with a single skid puff, instead of a burst every frame.
- *Jitter-free camera* — the camera follows the hero's sub-pixel position and is quantised in
  the same phase, so the sprite no longer wobbles a pixel back and forth against the scrolling
  world while running.
- *Frame pacing* — frame times near 60 / 120 Hz are snapped to the fixed step, which removes
  occasional skipped or doubled simulation steps.

Jump height, air time and run speed are unchanged, so every level plays exactly as before.

**Graphics**

- *Pixel-perfect scaling* — the game renders to a native 320×180 buffer and is presented at an
  integer multiple, so every game pixel has the same on-screen size at any window size (the
  canvas used to be stretched by a fractional factor, giving uneven, shimmering columns).
- *Readable hero* — the overbright glow pass no longer bleaches sprites standing in light to
  white, and the tunic / trousers were lifted off the outline colour.
- *Scarf* — a small rope-simulated scarf trails from the hero's neck: it hangs at rest, streams
  and ripples at speed, and whips around on turns, jumps and wall slides.
- *Dust* — ground-hugging puffs tinted by the biome's rock that skid sideways, shrink and fade
  in crisp steps (footfalls, take-off, landing scaled by impact, skids, wall jumps, dashes).
- *Reactive foliage* — grass, flowers and hanging vines bend when the hero brushes through and
  spring back afterwards.
- Run cycle bounce, idle breathing that keeps the feet planted, longer landing squash / jump
  stretch, and motion streaks on glowing sparks.

Progress saves automatically to `localStorage` (`emberdelve-arpg-v2`).

## Polish pass 3 — font, feel & debug menu

**Font** — the UI now uses **Tiny5**, a true 5px-cap bitmap face on an 8-pixel em grid (the same
visual language as the 4x5 font drawn inside the canvas). It is bundled with the build
(`@fontsource/tiny5`), so there is no network request and no fallback flash. Every UI font size goes
through `fs()` in `src/ui/ui.tsx`, which snaps each design pixel to a whole number of screen pixels
so glyphs stay razor sharp at any window size. Line heights were retuned for the shorter glyphs.

**Movement (less floaty)** — the jump arc rises exactly as before (same jump height) but the hero
now falls 1.5x harder, has a much shorter apex hang, faster terminal velocity, crisper ground
acceleration / braking and far less air drift. Landing shake thresholds were retuned to match.
Enemies keep the original gravity.

**Camera** — a stiffer follow: a firm base rate (no soft start), faster lookahead easing, a
smaller ground dead zone, a faster landing-dip decay and a hard cap on how far the view can ever
trail the hero.

**Debug / cheat menu** — press `` ` `` (backquote) or `F2`, or use *Debug Menu* in the pause menu.
It never pauses the game.

| Tab | Contents |
| --- | --- |
| CHEATS | God mode, infinite torches/flasks/dashes, one-hit kills, freeze enemies, fly/noclip, click-to-teleport, heal/refill, levels, skill points, max all skills, gold, ores |
| LOOT | Give items of any rarity and slot (x1 / x5 / x10) |
| WORLD | Travel to any depth, spawn any enemy (elite affixes, boss), kill all, reveal map, game speed, freeze + frame step, hitbox and stats overlays |
| FEEL | Live sliders for run / air / jump / fall physics and camera follow, with per-value reset |
