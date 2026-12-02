# Tutti – handover (v6.6)

**6.8 (2 Dec 2026) – Safari 17 Export, spacing, Look field.** `setSheet` in `frame.js` adds `flat-sheets` for Safari before 18, and for anything whose sheet is still shut 480 ms after opening – the 0fr-to-1fr slide can stick there (Steve's 17.6), as the shared core already handled for the other tools. Spacing: `S.tLetter` and `S.tLine` from −40 to 60 (% of the row, one scale), `S.tLink`; `spaceText()` shows Butted / ±n%. `lookNow()` / `showLook()` keep the Look field on the look in use, or Custom (`S.lookUsed`). Checks: Export under a Safari 17.6 identity; the Look field; linked overlapping spacing.

**6.6 (20 Nov 2026) – Type spacing, no hairlines.** Type is set letter by letter: `glyph()` reads each letter's ink box from pixels at 600px, to a fraction of a pixel (`inkEdges` – the edge column's coverage); `tWord()` gathers a word's letters; `letterBoxes()` places them on whole pixels with one gap `g` (Letters, `S.tLetter`, % of the row) between letters and between neighbouring words – Stretch shares what the gaps leave among the letters, Keep shape keeps their proportions and repeats whole words. Lines (`S.tLine`) is the gap between rows. `typePlacements()` gives every stretch whole-pixel ends (`l0,l1,c0,c1`). `stretchSprite()` draws each letter a fraction over its box (more, the more it's drawn out) and clips to it, so butted letters and rows meet with no hairline; `tests/tutti_check.py` checks butted I's are solid. Mixed sizes: `S.mixBars` 'repeat' | 'stretch' (In bars). Export: `svgWeight()` / `noteSvg()` – a note in the sheet over ~12 MB or 60,000 shapes. Stop: `finishing()`.

**6.5 (live 14 Nov 2026, after a preview at `/tutti/next/`) – Type, Looks, True colour.** `S.style` 'marks' | 'type'. In Type, `placements()` returns `typePlacements()`: each row (or column) read as runs of one band, runs under Shortest joined to the longer neighbour, runs over Longest shared out; each gets a word (`S.states[i].text` per tone, or `S.tRun`). `tLayout()` places letters by the width of the word up to each (kerning kept) and reads the ink box from pixels (`measureInk`, at 300px) – the browser's own text metrics are rounded to 1/64 em, too coarse. Cap height and x-height come from H and x the same way (`tLines`). Stretch draws each word as vector type at its size (`stretchSprite`), scans its ink and redraws once if an edge is off; Keep shape uses `keepAt()` to space whole words to the end. True colour in Type is one black layer tinted per stretch (`drawTypeTrue`), so video doesn't redraw words. SVG: `svgWord()` – live text set at 1000 for Aktiv, outlines via opentype.js (fetched on upload) for an uploaded font. `tests/tutti_check.py` checks the pixels (64 cases, worst 0px).

**6.4 (13 Nov 2026) – Mixed sizes, the house marks, big marks.** Under it, `placements()` in `index.html`: the one list of marks the canvas and the SVG both draw (`render()`, `svgBlock()`); with Mixed sizes off it is `cellParams` for every cell in the old order, so the 12 export hashes are identical to 6.3. With it on, blocks are chosen biggest first, each on its own grid (`x % w == 0`), from free cells only, all in one band unless Where allows more; whether a slot gets a block is `rnd(x, y, salt)` against Amount, so it is stable on video and Shuffle (`mixSeed`) deals another. Block sprites are cached per band and shape (`blockSprite`, cleared with the sprites). Each band row's **Mark** drawer sets `key`/`inner` (Dot, the `HOUSE` set, or an upload) and a **Big mark** (`bigKey`/`bigInner`/`bigImg`); `loadStateSVG(i, txt, big, key)` loads either. Presets carry it all; a preset from before 6.4 loads with Mixed sizes off.

**6.3 (13 Nov 2026) – change dots, Reset, Undo and Redo.** A row moved from where it started (its value when the page opened) has a blue dot in the change column – click it to put the row back; an open card with anything moved has a **Reset** chip, a shut card or group a dot. **Undo and Redo** in the top bar and on ⌘Z / ⇧⌘Z. Both are in `tutti/frame.js` and go through `snapState()` / `putState()` in `index.html` – the same set of settings a preset holds (`PRESET_KEYS`), with each band's drawn mark kept – so nothing reaches a render: the 12 export hashes are identical to 6.2, 90 of 90 checks pass. One fix: a new cell size (Format, W:H, a portrait source) draws the marks again rather than stretching the last ones. Settings audit: `tests/audit/tutti.py`.

*An earlier "6.3" round (11 Nov: Advanced dissolved, renames) was written up here but never released – the 12 and 13 Nov rounds superseded it (labels C1–C5, "Fine tuning").* 

**6.2 (6 Nov 2026) – the house kit.** `build.py` adds `shared/kit.css` after the shared tokens and components; `tutti/frame.css` ends with Tutti's parts in kit terms (rows on the label column, switches, buttons, choices, bands, Edges, the Export sheet); `tutti/frame.js` has the house slider (drag by distance, Shift finer, click to jump, label beside the bar; the Edges keep their label inside) and keyboard-only focus rings; the panel drags 280–480. It only moves and dresses controls – the 12 export hashes in `tests/tutti_check.py` match 6.1.1, and 84 of 84 checks pass, framed (`?embed`) and edge to edge (`?app`). Rules: `shared/UI.md`.

**Status, 6 October 2026:** step 1 of "Joining the repo" is done – `tutti/index.html` is Tutti 6.0 byte for byte, and `build.py` copies it to `docs/tutti/index.html` for GitHub Pages. Point the Squarespace embed at `https://<username>.github.io/ensemble-tools/tutti/`.

## Where things are
- **Source:** `tutti/index.html` v6.4 – its own page and script; `build.py` adds the shared tokens and components, `tutti/frame.css` and `tutti/frame.js`, and the shared GIF encoder (`shared/gif.js`). Only the Adobe Fonts kit (`rhx3hsl`) is loaded from outside, for Aktiv Grotesk.
- **Checks:** `python3 tests/tutti_check.py` (every part, on its own, framed and full screen; add `firefox webkit` for other engines) `python3 tests/xbrowser.py` (Export across engines) and `python3 tests/audit/tutti.py` (does every setting do something – after a round that adds or moves settings).
- **Build history:** the chat "Building a pixel art converter tool" (started as a pixel/ASCII idea before becoming Tutti).
- **Hosting:** GitHub Pages, iframe-embedded on weareensemble.co.uk (Squarespace).

## What it does
A halftone tool: image, video, webcam or live type in; marks mapped from tone out. Panels:
- **Source** – image/video file, camera, or Type (text, upload a typeface, size, line height, align, tracking, gradient fill, warp: width, height, slant).
- **Canvas** – colour, format (incl. custom W:H), grid, resolution, source zoom, source blur.
- **Shape** – filled or outline, invert, size by tone, smallest, mark size, opacity, and a **Rotation** group (rotation, rotation jitter, position jitter).
- **Mapping** – the tonal bands (colour and shape, including custom SVGs), SVG colours, band count, and a **Thresholds** group (master, per band, Even).
- **Presets** – save and load every setting as a JSON file.
- **Export capsule** – Still (PNG, SVG) or Motion (MP4, GIF with ping-pong), countdown before recording.

## Its role in Ensemble Tools
Tutti is the reference for the shared design system. Rubato's interface was rebuilt from Tutti 6.0's styles: tokens, the inset rounded app, brand header, resizable panel, cards with keyline titles, pill sliders, round tick toggles, segmented buttons, ? tooltips, the floating export capsule, light and dark modes. Those now live in `shared/tokens.css` and `shared/components.css`.

When Tutti joins the shared core:
- **Tutti gives:** its recording flow (countdown, ping-pong GIF).
- **Tutti gains:** the shared font engine (alternates, multiple styles, variable fonts) for its Type source, Rubato's levelled randomiser, and shared exporters.
- **Tutti keeps its own:** the halftone engine and its panels.

## Roadmap (from Steve, carried over)
- Audio-reactive mode (react to sound).
- Global randomise across all settings, not just band colours – Rubato's "Within limits / Everything" randomiser is a ready model.
- Video timeline/scrub controls (play/pause exists).
- Ways to animate still sources (image, type) – the old Auto-spin was removed in 5.4 pending a better approach. Rubato's motion engine is a candidate.
- 3D type; stretching live type further.
- Small explainer visuals (in the style of the dynamic-island mockup) to show what Tutti does.
- Done in 6.0: master threshold control.

## Joining the repo
1. ~~Day one: copy `tutti.html` into `ensemble-tools/tutti/index.html` unchanged.~~ Done.
2. In its own chat: move Tutti onto the shared tokens and UI kit only. Check it looks and exports exactly as before.
3. Then pick roadmap items one at a time.

**Trying a version before it goes live:** build it on a branch, copy its built `docs/tutti/index.html` to `preview/tutti-next.html` on main and add `('tutti', 'next', 'preview/tutti-next.html')` to `PREVIEW` in `build.py` – it publishes, unlisted and not indexed, at `/tutti/next/` while `/tutti` stays as it is. Take both out when it goes live.
