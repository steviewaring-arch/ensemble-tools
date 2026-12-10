# Text to Image – handover (0.5, 10 December 2026)

A proof of concept for a client job: Tutti's Type style on its own, with a haze laid over the finished words –
pieces that show text as image, made big enough to crop into (the detail and the wider landscape of
information). Working name; Ensemble's name stays on it for now. Unlisted (noindex, off the front page),
live at `/text-to-image/`. The client isn't named anywhere in the repo, which is public.

## Where things are
- `text-to-image/index.html` – the page and the app: a fork of `tutti/index.html` at Tutti 6.8. Marks, SVG
  marks, Mixed, Jitter, Size by tone, Rotation and Own colours are gone; the Style choice is gone (always Type).
  Shape is now **Words**, with the copy first.
- `text-to-image/frame.js`, `frame.css` – Tutti's frame and styles, forked the same day (storage keys `tti:`).
- `text-to-image/haze.js` – the haze, a WebGL pass (see its header).
- `text-to-image/hazeui.js` – the Haze section, the handles on the canvas, the mask, the composite.
- `build.py` puts them together into `docs/text-to-image/index.html`. Nothing is shared with Tutti, so a change
  to one never reaches the other.

## Draw: As is or In words (Words › Draw, 0.5)
- **In words** (Tutti's Type): the picture – or your type – built out of small words; Words and Mapping set how.
- **As is** (`S.plain`): the source itself. For Type, your text set as type, straight onto the clear layer in its
  Type colour (`drawPlain()`), at the canvas's own size with the same layout as the type source (`setType()`,
  shared with `renderType()`), so the type stays put when you switch; the SVG is live text (`svgPlain()`). For a
  photo, video or camera (`isPhoto()`), the frame drawn to cover the canvas (`drawCover()`), and the haze runs in
  **tone mode** (`tone:1` → `uTone`): the field is the photo's darkness (1 − luminance, straight – no build-up,
  or a full frame would all read as dense); Cloud in own colours keeps the photo and blooms its highlights;
  Gradient colours everywhere (lightest = first colour). Save SVG says to use PNG for a photo.
- With As is, every Words row but Draw, Mapping, Grid, Source blur and Gradient fill step away (`syncPlain()`).
- 0.2–0.4 had this as Source › Type › Style (Plain | From words), Type only; presets carry `plain` either way.

## How a frame is drawn
1. The words (or the plain type) are drawn on a clear layer (`INK`), not onto the canvas colour. That layer is only
   redrawn when something it shows changes (`inkSig()` – the preset minus the haze, the picture, the fonts, the size).
2. The haze takes that layer, halves it all the way down (13-tap filter), then builds back up, each level mixing in
   the blurrier one above by how much haze the mask wants at that point. Levels are half-float where the browser
   can draw into it (WebGL 2 or WebGL 1 with the extensions), else 8-bit. The build-up samples bicubically, so a
   hard Melt edge never shows the grid. The pyramid is rebuilt only when the words change; moving a handle or
   drifting re-runs only the build-up and the composite.
3. The composite: Melt (a contrast push on the blurred words – liquid edges), Glow (the thinned words lifted with a
   soft curve, plus a wider bloom screened over), then colour – the words' own, or Gradient: inside the haze its
   tones (read from the blur before Melt, so Melt only shapes the edge) run through 2–6 colours, thin to dense, taking over at a line of its own (Melt makes it liquid, Flow makes
   it curl) and reaching as far as the words' wider blur. Everywhere puts the colours over the sharp words too.
   Grain, and a whisper of dither wherever there's haze so long gradients don't band.
   **0.3 – the last step is two passes.** *Colour*: the **Energy** (Cloud – the composite above; Liquid, Contour,
   Bands, Dots, Particles – each a way of drawing the same field; Volume – the sharp shapes filled), coloured in
   OKLab: the words' own colours, the gradient by density (`runT()`: once, or repeated – Snap back or mirrored –
   and Shift), or **colour points** (`pointsOk()`: a smooth weighted mix given back its lost strength, capped);
   **Depth** (`depthOk()`): a rim just inside each edge and a soft relief from the field's slope, lightness only.
   The field goes out in alpha. *Finish*: **Refract** – Ribs (the field's steps as lenses, only where it slopes)
   or Flutes (strips at an angle), only where the haze is; bevel lines; Fringe (red and blue bend differently);
   then grain and dither. The gradient texture is built in OKLCH with Catmull-Rom steps (`drawGrad()` in
   hazeui.js). The research behind it is the energy lab (10 Dec) – see the project's next-plan doc.
4. The result is drawn onto the canvas (`#out`), so PNG, MP4 and GIF carry it. The SVG holds the words alone (the
   export sheet says so).

## The mask (where the haze goes)
Whole canvas (0.3: full haze everywhere), **Shape** (0.4: a logo or shape of your own – SVG or PNG – its silhouette placed by its middle and width, softened by shrinking and growing it back (`shapeMask()`), Inside or Outside; the file is kept in `S.hz.svg`, so in presets and Undo), Sweep (a ramp from the open dot, sharp, to the solid dot, full haze), Spots (each a centre and a ring – a share of
the shorter side, so it stays round), and the Brush (soft dabs, built up; Erase takes away), added together on a
512-px canvas. Positions are shares of the canvas, so they hold through Format and Resolution changes. Drift moves
the spots and the sweep's solid end around where they were put and turns the Flow noise over; the handles stay
where you left them. Handles show while the Haze section is open, never while recording, and are drawn over the
canvas, not into it.

## Settings
`S.plain` (Draw › As is), `S.plainColour`, and the haze's – all in `S.hz` (in presets, Undo and the change dots): blur, melt, glow, flow, grain, sweep, sa, sb, spots, brush,
paint, size, grad, pal, stops, over, drift, speed, amount. The painting itself isn't kept in presets or Undo.
Tutti presets load (their Type settings; a Marks preset comes in as Type).

## Tests
`tests/text_to_image_check.py` – 26 checks, Chromium and WebKit (10 Dec, 0.5: 26 of 26 in both). The photo check
uses `tests/fixtures/tutti-photo.jpg`.

## Not done yet / ideas
- Big canvases to crop from (Max is 2,800 px; Safari tops out around 8,000 before tiling).
- Crop frames over the piece, each exported sharp at full resolution (the type is outlines, so a crop needn't be a
  blow-up).
- A haze shape from the picture itself (haze where the source is lightest); an Invert for photo tone (light = dense).
- Undo for the brush; per-spot strength.
