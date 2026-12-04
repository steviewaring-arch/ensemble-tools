# What each tool keeps to itself

Every component here is styled in one tool and nowhere else. That is not automatically
wrong - a tool is entitled to its own things. What matters is knowing which is which.

`tests/one_tool_only.py` reads this file. A component styled in one tool that is
**not listed here fails the check**, so the list cannot grow quietly: anything new is
either a house component or it is written down here with a reason.

Three kinds, sorted 2 Dec 2026 by reading what each rule actually sets:

- **placing** - it only says where something sits in that tool's own layout: width,
  margin, which grid cell, what order. The house has no opinion on where a tool puts
  its own things, so these are not a backlog. 56 of them.
- **a hook, not a look** - code or a test selects on it, and it carries no look of its
  own beyond what is genuinely that tool's. Fine to keep: the look lives in the house,
  the name stays so the tool can find its own elements. This is usually what is left
  behind when a component moves into the house.
- **sets a look** - colour, corner, type, shadow, background. These are the ones that
  could belong to the house, and the real backlog. 163 of them, though many will turn
  out to be genuinely one tool's job once looked at.


## Rubato (42: 35 set a look, 7 placing)

| component | what it is |
|---|---|
| `.auto` | sets a look (background, box-shadow) – not yet looked at |
| `.chip-b` | sets a look (border, border-radius, color) – not yet looked at |
| `.chip-val` | sets a look (color) – not yet looked at |
| `.chip-x` | sets a look (color) – not yet looked at |
| `.chips` | placing only – where it sits in this tool's layout |
| `.d-hub` | sets a look (fill) – not yet looked at |
| `.d-needle` | sets a look (stroke) – not yet looked at |
| `.d-ring` | sets a look (fill, stroke) – not yet looked at |
| `.d-wedge` | sets a look (fill, opacity) – not yet looked at |
| `.dest-grid` | sets a look (background, border-radius) – not yet looked at |
| `.dest-n` | sets a look (color, font-size) – not yet looked at |
| `.dest-name` | placing only – where it sits in this tool's layout |
| `.dest-pt` | sets a look (background, border, border-radius) – not yet looked at |
| `.dest-row` | placing only – where it sits in this tool's layout |
| `.dest-t` | sets a look (font-size) – not yet looked at |
| `.dests` | placing only – where it sits in this tool's layout |
| `.from` | sets a look (background, border) – not yet looked at |
| `.hold` | sets a look (background, opacity) – not yet looked at |
| `.in` | sets a look (background, border-radius, opacity) – not yet looked at |
| `.kbtn` | sets a look (background, border, border-radius) – not yet looked at |
| `.kern-list` | placing only – where it sits in this tool's layout |
| `.khint` | sets a look (background, border, color) – not yet looked at |
| `.kval` | sets a look (background, border, color) – not yet looked at |
| `.lbar` | sets a look (background, border, border-radius) – not yet looked at |
| `.lbar-h` | sets a look (background, border, border-radius) – not yet looked at |
| `.lbar-legend` | sets a look (background, border-radius, color) – not yet looked at |
| `.lg` | sets a look (background, border-radius, opacity) – not yet looked at |
| `.lseg` | sets a look (background, border-radius, opacity) – not yet looked at |
| `.p-axis` | sets a look (fill, stroke) – not yet looked at |
| `.p-dot` | sets a look (fill) – not yet looked at |
| `.p-shape` | sets a look (fill, stroke) – not yet looked at |
| `.pad` | sets a look (background, border, border-radius) – not yet looked at |
| `.pair-fill` | sets a look (background, border-radius, opacity) – not yet looked at |
| `.pair-h` | sets a look (background, border, border-radius) – not yet looked at |
| `.pair-track` | sets a look (background, border, border-radius) – not yet looked at |
| `.seed-row` | sets a look (color, font-size) – not yet looked at |
| `.tb-font` | sets a look (font-size) – not yet looked at |
| `.tb-name` | sets a look (color, font-size) – not yet looked at |
| `.tb-size` | placing only – where it sits in this tool's layout |
| `.tblock` | sets a look (border-top) – not yet looked at |
| `.tblock-head` | placing only – where it sits in this tool's layout |
| `.to` | sets a look (background, border) – not yet looked at |

## Segue (105: 76 set a look, 29 placing)

| component | what it is |
|---|---|
| `.arrow` | sets a look (background, color, opacity) – not yet looked at |
| `.bars` | sets a look (opacity) – not yet looked at |
| `.beat-fit` | placing only – where it sits in this tool's layout |
| `.below` | placing only – the house's drop line (`.slot.over::after`) moved under the row instead of over it, when a row will land after the one it's dropped on (Segue 1.6). Only Segue's Media list is dragged to reorder; if another tool's list gets that, it belongs beside the house rule |
| `.det-fold` | placing only – 1.8, a group in a piece's open row (Movement, Place, Look): the same room above its name as below, less than the panel's folds. Only Segue's Media rows hold groups |
| `.eq-bar` | placing only – 1.8, the bottom line at set widths, flush with the timeline: the project and the presets one width (the presets' menu opens at it), the play bar the rest. Only Segue has a project chip on the bottom line |
| `.keyline` | sets a look (position, pointer) – Segue 1.7's see-through layer over the stage, carrying a selected picture's outline and handles past the canvas. Only Segue draws pieces on a canvas that's an artboard |
| `.media-find` | sets a look (input field) – 1.7, finding a piece in a long Media list by name, clips or changed. Only Segue's lists run to hundreds |
| `.media-picked` | sets a look (background, keyline) – 1.7, the box that sets several picked pieces at once |
| `.mp-head` | placing only – the picked box's top line |
| `.mp-n` | sets a look (type) – how many are picked |
| `.ph` | sets a look (opacity) – 1.7, every fourth bar on the timeline, a little stronger |
| `.picked` | sets a look (outline) – 1.7, a Media row picked to set with others |
| `.timeline` | sets a look (keyline, corner) – 1.7, the loop across the stage: cuts, bars, clips, the piece you've got. Only Segue has a timeline |
| `.tl-at` | sets a look (fill, type) – 1.7, which slide is under the pointer on the timeline |
| `.tl-bars` | placing only – the timeline's bar notches |
| `.tl-clips` | sets a look (fill) – the timeline's bands where clips play |
| `.tl-sel` | sets a look (fill, outline) – the piece you've got, outlined on the timeline |
| `.tl-th` | sets a look (corner, fill) – the slide's thumbnail in the timeline's label |
| `.beats` | sets a look (color) – not yet looked at |
| `.chip-lab` | sets a look (color, font-size) – not yet looked at |
| `.det-arrows` | placing only – where it sits in this tool's layout |
| `.det-end` | placing only – where it sits in this tool's layout |
| `.dragging` | sets a look (opacity) – not yet looked at |
| `.editing` | sets a look (background) – not yet looked at |
| `.enl` | sets a look (color) – not yet looked at |
| `.err-note` | sets a look (background, border-radius, color) – not yet looked at |
| `.feel-pic` | sets a look (background, border-radius, color) – not yet looked at |
| `.first` | sets a look (opacity) – not yet looked at |
| `.flash` | placing only – where it sits in this tool's layout |
| `.fp-base` | sets a look (fill, stroke) – not yet looked at |
| `.fp-cap` | sets a look (color, font-size, line-height) – not yet looked at |
| `.fp-curve` | sets a look (fill, stroke) – not yet looked at |
| `.grab` | placing only – where it sits in this tool's layout |
| `.grabbing` | placing only – where it sits in this tool's layout |
| `.has-sw` | sets a look (opacity) – not yet looked at |
| `.head-sw` | placing only – where it sits in this tool's layout |
| `.held` | sets a look (color) – not yet looked at |
| `.hover` | sets a look (background, box-shadow) – not yet looked at |
| `.img-in` | placing only – where it sits in this tool's layout |
| `.img-lab` | sets a look (color, font-size, font-weight) – not yet looked at |
| `.in` | placing only – where it sits in this tool's layout |
| `.kind` | sets a look (background, border, border-radius) – not yet looked at |
| `.kinds` | placing only – where it sits in this tool's layout |
| `.labelled` | placing only – where it sits in this tool's layout |
| `.layer` | sets a look (border-bottom, border-left) – not yet looked at |
| `.muted` | sets a look (color, font-size) – not yet looked at |
| `.no-dots` | placing only – where it sits in this tool's layout |
| `.off` | sets a look (color, opacity) – not yet looked at |
| `.path-pic` | sets a look (background, border-radius, color) – not yet looked at |
| `.pd-a` | sets a look (fill) – not yet looked at |
| `.pd-b` | sets a look (fill) – not yet looked at |
| `.pd-bg` | sets a look (fill) – not yet looked at |
| `.pd-f` | sets a look (fill, stroke) – not yet looked at |
| `.pd-o` | sets a look (fill, stroke) – not yet looked at |
| `.pd-out` | sets a look (fill) – not yet looked at |
| `.pin` | sets a look (background, border-radius, color) – not yet looked at |
| `.pinned` | sets a look (color, opacity) – not yet looked at |
| `.place` | sets a look (background, border-radius) – not yet looked at |
| `.pp-dot` | sets a look (fill) – not yet looked at |
| `.pp-line` | sets a look (fill, stroke) – not yet looked at |
| `.pp-stop` | sets a look (fill, opacity) – not yet looked at |
| `.proj-acts` | sets a look (border-radius, font-size) – not yet looked at |
| `.proj-btn` | sets a look (backdrop-filter, background, border-radius) – not yet looked at |
| `.proj-field` | sets a look (font-weight) – not yet looked at |
| `.proj-ic` | sets a look (background, border-radius, color) – not yet looked at |
| `.proj-list` | placing only – where it sits in this tool's layout |
| `.proj-name` | sets a look (color, font-size, font-weight) – not yet looked at |
| `.proj-pop` | sets a look (border-top) – not yet looked at |
| `.proj-row` | sets a look (background, box-shadow, color) – not yet looked at |
| `.proj-state` | sets a look (color, font-size) – not yet looked at |
| `.proj-thumb` | sets a look (background, border-radius) – not yet looked at |
| `.projbar` | sets a look (opacity) – not yet looked at |
| `.run-bars` | sets a look (font-weight) – not yet looked at |
| `.run-head` | placing only – where it sits in this tool's layout |
| `.run-n` | sets a look (color) – not yet looked at |
| `.run-size` | sets a look (background, color) – not yet looked at |
| `.run-tog` | sets a look (background, border, color) – not yet looked at |
| `.scrubw` | placing only – where it sits in this tool's layout |
| `.selhint` | sets a look (backdrop-filter, background, border-radius) – not yet looked at |
| `.shut` | placing only – where it sits in this tool's layout |
| `.spot` | sets a look (background, border, border-radius) – not yet looked at |
| `.squeezed` | placing only – where it sits in this tool's layout |
| `.strip` | placing only – where it sits in this tool's layout |
| `.strip-g` | placing only – where it sits in this tool's layout |
| `.ticks` | sets a look (background) – not yet looked at |
| `.tight` | placing only – where it sits in this tool's layout |
| `.tight-bar` | placing only – where it sits in this tool's layout |
| `.tp-bg` | sets a look (fill, stroke) – not yet looked at |
| `.tp-go` | sets a look (fill, stroke) – not yet looked at |
| `.trans-pic` | sets a look (background, border-radius, color) – not yet looked at |
| `.trim` | placing only – where it sits in this tool's layout |
| `.trim-bar` | sets a look (background, border-radius) – not yet looked at |
| `.trim-chips` | sets a look (background, border-radius, box-shadow) – not yet looked at |
| `.trim-frame` | sets a look (background, border-radius, color) – not yet looked at |
| `.trim-frames` | placing only – where it sits in this tool's layout |
| `.trim-h` | sets a look (background, border-radius) – not yet looked at |
| `.trim-head` | sets a look (background, box-shadow) – not yet looked at |
| `.trim-strip` | placing only – where it sits in this tool's layout |
| `.trim-win` | sets a look (border-radius, box-shadow) – not yet looked at |
| `.trk-ico` | sets a look (color) – not yet looked at |
| `.wave` | sets a look (background, border-radius) – not yet looked at |
| `.wave-lab` | sets a look (color, font-size) – not yet looked at |
| `.way` | sets a look (background, border, border-radius) – not yet looked at |
| `.x` | sets a look (color, font-size) – not yet looked at |

## Tempo (35: 23 set a look, 12 placing)

| component | what it is |
|---|---|
| `.dev-list` | placing only – where it sits in this tool's layout |
| `.dev-meta` | sets a look (color, font-size) – not yet looked at |
| `.dev-name` | sets a look (font-size) – not yet looked at |
| `.dev-row` | sets a look (background, border-radius, box-shadow) – not yet looked at |
| `.dev-text` | placing only – where it sits in this tool's layout |
| `.hour-strip` | placing only – where it sits in this tool's layout |
| `.hs-axis` | sets a look (color, font-size) – not yet looked at |
| `.hs-cell` | sets a look (border, border-radius, box-shadow) – not yet looked at |
| `.in` | placing only – where it sits in this tool's layout |
| `.inline` | placing only – where it sits in this tool's layout |
| `.layer-eye` | sets a look (background, border, border-radius) – not yet looked at |
| `.layer-foot` | placing only – where it sits in this tool's layout |
| `.layer-list` | placing only – where it sits in this tool's layout |
| `.layer-mv` | sets a look (background, border, border-radius) – not yet looked at |
| `.layer-name` | sets a look (color, font-size) – not yet looked at |
| `.layer-row` | sets a look (background, border-radius, box-shadow) – not yet looked at |
| `.look` | sets a look (box-shadow) – not yet looked at |
| `.look-line` | sets a look (color, font-weight) – not yet looked at |
| `.mine` | sets a look (opacity) – not yet looked at |
| `.now` | placing only – where it sits in this tool's layout |
| `.off` | sets a look (color, opacity) – not yet looked at |
| `.p-status` | sets a look (color, font-size) – not yet looked at |
| `.row-chev` | placing only – where it sits in this tool's layout |
| `.theme-grid` | a hook, not a look – `refreshThemes()` selects on it. The grid is the house `.thumbs`; this only sets `--tile:76px` |
| `.theme-tile` | a hook, not a look – three test suites select on it. The tile is the house `.thumb`; this only adds what is really Tempo's |
| `.tt-clock` | sets a look (font-size, font-weight, letter-spacing) – not yet looked at |
| `.tt-dial` | placing only – where it sits in this tool's layout |
| `.tt-name` | sets a look (font-size, opacity) – not yet looked at |
| `.tt-prev` | sets a look (border-radius, box-shadow) – not yet looked at |
| `.tt-small` | sets a look (font-size) – not yet looked at |
| `.tt-stack` | sets a look (font-size, letter-spacing, line-height) – not yet looked at |
| `.tt-tick` | sets a look (background, border-radius, box-shadow) – not yet looked at |
| `.tt-type` | sets a look (font-size, line-height) – not yet looked at |
| `.tt-words` | sets a look (font-size, line-height) – not yet looked at |
| `.up` | placing only – where it sits in this tool's layout |

## Tutti (53: 40 set a look, 13 placing)

| component | what it is |
|---|---|
| `.active` | sets a look (background, box-shadow, color) – not yet looked at |
| `.btn` | sets a look (background, border, border-radius) – not yet looked at |
| `.busy` | placing only – where it sits in this tool's layout |
| `.cancel` | placing only – where it sits in this tool's layout |
| `.cap-activity` | sets a look (border-radius, color, font-size) – not yet looked at |
| `.cap-choose` | sets a look (background, border-radius, box-shadow) – not yet looked at |
| `.card-tools` | sets a look (background, border-radius, box-shadow) – not yet looked at |
| `.cxm` | placing only – where it sits in this tool's layout |
| `.edge` | sets a look (color, font-size) – not yet looked at |
| `.edges` | sets a look (font-size, font-weight) – not yet looked at |
| `.empty-s` | sets a look (color, font-size, letter-spacing) – not yet looked at |
| `.emptymark` | sets a look (color) – not yet looked at |
| `.ep-sublabel` | sets a look (color, font-size, font-weight) – not yet looked at |
| `.file` | placing only – where it sits in this tool's layout |
| `.fmt` | sets a look (background, border-radius, box-shadow) – not yet looked at |
| `.fontpick` | sets a look (font-size, text-decoration) – not yet looked at |
| `.grow` | sets a look (color, font-weight, line-height) – not yet looked at |
| `.idx` | sets a look (color, font-size) – not yet looked at |
| `.inner` | sets a look (font-size, font-weight) – not yet looked at |
| `.lane-panel` | placing only – where it sits in this tool's layout |
| `.lbl` | sets a look (color, font-size, font-weight) – not yet looked at |
| `.lead-q` | placing only – where it sits in this tool's layout |
| `.live-dot` | sets a look (background, border-radius) – not yet looked at |
| `.markbox` | sets a look (background, border-radius) – not yet looked at |
| `.marks` | placing only – where it sits in this tool's layout |
| `.markseg` | sets a look (background) – not yet looked at |
| `.meta` | sets a look (color, font-size, font-weight) – not yet looked at |
| `.mixgrp` | sets a look (color, font-weight, line-height) – not yet looked at |
| `.mk` | sets a look (background, border, border-radius) – not yet looked at |
| `.on-left` | placing only – where it sits in this tool's layout |
| `.own` | placing only – where it sits in this tool's layout |
| `.pp` | sets a look (background, border, border-radius) – not yet looked at |
| `.ppdot` | sets a look (background, border, border-radius) – not yet looked at |
| `.pre` | sets a look (background, border-radius, box-shadow) – not yet looked at |
| `.rec` | sets a look (background, border-radius, box-shadow) – not yet looked at |
| `.rec-btn` | sets a look (background, border, border-radius) – not yet looked at |
| `.row` | sets a look (border-radius, color, font-size) – not yet looked at |
| `.run-wrap` | placing only – where it sits in this tool's layout |
| `.seg2` | sets a look (background, border, border-radius) – not yet looked at |
| `.set` | sets a look (background, color) – not yet looked at |
| `.show` | sets a look (opacity) – not yet looked at |
| `.spin` | sets a look (border, border-radius) – not yet looked at |
| `.state` | sets a look (background, border, border-radius) – not yet looked at |
| `.stop` | sets a look (border, border-radius, opacity) – not yet looked at |
| `.stop-ic` | placing only – where it sits in this tool's layout |
| `.sttext` | sets a look (background, border, border-radius) – not yet looked at |
| `.svg-note` | sets a look (color) – not yet looked at |
| `.svgbtn` | sets a look (background, border, border-radius) – not yet looked at |
| `.svgprev` | sets a look (background, border-radius, box-shadow) – not yet looked at |
| `.swatch` | sets a look (background, border, border-radius) – not yet looked at |
| `.txt-wrap` | placing only – where it sits in this tool's layout |
| `.typegrp` | placing only – where it sits in this tool's layout |
| `.working` | sets a look (opacity) – not yet looked at |
