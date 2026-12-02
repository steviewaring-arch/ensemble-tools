# What each tool keeps to itself

Every component here is styled in one tool and nowhere else. Some belong to one
tool for good reasons - Tutti's halftone dials are no business of Segue's. Others
are just the same thing built twice and have not been moved into the house yet.

`tests/one_tool_only.py` reads this file. A component styled in one tool that is
**not listed here fails the check**, so the list cannot grow quietly: anything new
is either a house component or it is written down here with a reason. The list is
the backlog, and it only ever shrinks.

Seeded 2 Dec 2026 from what was already there. "not yet looked at" means exactly
that - no one has decided whether it belongs to the house.

Some entries are **hooks, not looks**: a class that code or a test selects on, which
carries no styling of its own beyond what is genuinely that tool's. Those are fine to
keep - the look lives in the house, the name stays so the tool can find its own
elements. When a component moves into the house, this is usually what is left behind.

## Rubato (42)

| component | why it is one tool's |
|---|---|
| `.auto` | not yet looked at |
| `.chip-b` | not yet looked at |
| `.chip-val` | not yet looked at |
| `.chip-x` | not yet looked at |
| `.chips` | not yet looked at |
| `.d-hub` | not yet looked at |
| `.d-needle` | not yet looked at |
| `.d-ring` | not yet looked at |
| `.d-wedge` | not yet looked at |
| `.dest-grid` | not yet looked at |
| `.dest-n` | not yet looked at |
| `.dest-name` | not yet looked at |
| `.dest-pt` | not yet looked at |
| `.dest-row` | not yet looked at |
| `.dest-t` | not yet looked at |
| `.dests` | not yet looked at |
| `.from` | not yet looked at |
| `.hold` | not yet looked at |
| `.in` | not yet looked at |
| `.kbtn` | not yet looked at |
| `.kern-list` | not yet looked at |
| `.khint` | not yet looked at |
| `.kval` | not yet looked at |
| `.lbar` | not yet looked at |
| `.lbar-h` | not yet looked at |
| `.lbar-legend` | not yet looked at |
| `.lg` | not yet looked at |
| `.lseg` | not yet looked at |
| `.p-axis` | not yet looked at |
| `.p-dot` | not yet looked at |
| `.p-shape` | not yet looked at |
| `.pad` | not yet looked at |
| `.pair-fill` | not yet looked at |
| `.pair-h` | not yet looked at |
| `.pair-track` | not yet looked at |
| `.seed-row` | not yet looked at |
| `.tb-font` | not yet looked at |
| `.tb-name` | not yet looked at |
| `.tb-size` | not yet looked at |
| `.tblock` | not yet looked at |
| `.tblock-head` | not yet looked at |
| `.to` | not yet looked at |

## Segue (89)

| component | why it is one tool's |
|---|---|
| `.arrow` | not yet looked at |
| `.bars` | not yet looked at |
| `.beat-fit` | not yet looked at |
| `.beats` | not yet looked at |
| `.chip-lab` | not yet looked at |
| `.det-arrows` | not yet looked at |
| `.det-end` | not yet looked at |
| `.dragging` | not yet looked at |
| `.editing` | not yet looked at |
| `.enl` | not yet looked at |
| `.err-note` | not yet looked at |
| `.feel-pic` | not yet looked at |
| `.first` | not yet looked at |
| `.flash` | not yet looked at |
| `.fp-base` | not yet looked at |
| `.fp-cap` | not yet looked at |
| `.fp-curve` | not yet looked at |
| `.grab` | not yet looked at |
| `.grabbing` | not yet looked at |
| `.has-sw` | not yet looked at |
| `.head-sw` | not yet looked at |
| `.held` | not yet looked at |
| `.hover` | not yet looked at |
| `.img-in` | not yet looked at |
| `.img-lab` | not yet looked at |
| `.in` | not yet looked at |
| `.kind` | not yet looked at |
| `.kinds` | not yet looked at |
| `.labelled` | not yet looked at |
| `.layer` | not yet looked at |
| `.muted` | not yet looked at |
| `.no-dots` | not yet looked at |
| `.off` | not yet looked at |
| `.path-pic` | not yet looked at |
| `.pd-a` | not yet looked at |
| `.pd-b` | not yet looked at |
| `.pd-bg` | not yet looked at |
| `.pd-f` | not yet looked at |
| `.pd-o` | not yet looked at |
| `.pd-out` | not yet looked at |
| `.pin` | not yet looked at |
| `.pinned` | not yet looked at |
| `.place` | not yet looked at |
| `.pp-dot` | not yet looked at |
| `.pp-line` | not yet looked at |
| `.pp-stop` | not yet looked at |
| `.proj-acts` | not yet looked at |
| `.proj-btn` | not yet looked at |
| `.proj-field` | not yet looked at |
| `.proj-ic` | not yet looked at |
| `.proj-list` | not yet looked at |
| `.proj-name` | not yet looked at |
| `.proj-pop` | not yet looked at |
| `.proj-row` | not yet looked at |
| `.proj-state` | not yet looked at |
| `.proj-thumb` | not yet looked at |
| `.projbar` | not yet looked at |
| `.run-bars` | not yet looked at |
| `.run-head` | not yet looked at |
| `.run-n` | not yet looked at |
| `.run-size` | not yet looked at |
| `.run-tog` | not yet looked at |
| `.scrubw` | not yet looked at |
| `.selhint` | not yet looked at |
| `.shut` | not yet looked at |
| `.spot` | not yet looked at |
| `.squeezed` | not yet looked at |
| `.strip` | not yet looked at |
| `.strip-g` | not yet looked at |
| `.ticks` | not yet looked at |
| `.tight` | not yet looked at |
| `.tight-bar` | not yet looked at |
| `.tp-bg` | not yet looked at |
| `.tp-go` | not yet looked at |
| `.trans-pic` | not yet looked at |
| `.trim` | not yet looked at |
| `.trim-bar` | not yet looked at |
| `.trim-chips` | not yet looked at |
| `.trim-frame` | not yet looked at |
| `.trim-frames` | not yet looked at |
| `.trim-h` | not yet looked at |
| `.trim-head` | not yet looked at |
| `.trim-strip` | not yet looked at |
| `.trim-win` | not yet looked at |
| `.trk-ico` | not yet looked at |
| `.wave` | not yet looked at |
| `.wave-lab` | not yet looked at |
| `.way` | not yet looked at |
| `.x` | not yet looked at |

## Tempo (35)

| component | why it is one tool's |
|---|---|
| `.dev-list` | not yet looked at |
| `.dev-meta` | not yet looked at |
| `.dev-name` | not yet looked at |
| `.dev-row` | not yet looked at |
| `.dev-text` | not yet looked at |
| `.hour-strip` | not yet looked at |
| `.hs-axis` | not yet looked at |
| `.hs-cell` | not yet looked at |
| `.in` | not yet looked at |
| `.inline` | not yet looked at |
| `.layer-eye` | not yet looked at |
| `.layer-foot` | not yet looked at |
| `.layer-list` | not yet looked at |
| `.layer-mv` | not yet looked at |
| `.layer-name` | not yet looked at |
| `.layer-row` | not yet looked at |
| `.look` | not yet looked at |
| `.look-line` | not yet looked at |
| `.mine` | not yet looked at |
| `.now` | not yet looked at |
| `.off` | not yet looked at |
| `.p-status` | not yet looked at |
| `.row-chev` | not yet looked at |
| `.theme-grid` | a hook, not a look – `refreshThemes()` selects on it. The grid is the house `.thumbs`; this only sets `--tile:76px` |
| `.theme-tile` | a hook, not a look – three test suites select on it. The tile is the house `.thumb`; this only adds what is really Tempo's |
| `.tt-clock` | not yet looked at |
| `.tt-dial` | not yet looked at |
| `.tt-name` | not yet looked at |
| `.tt-prev` | not yet looked at |
| `.tt-small` | not yet looked at |
| `.tt-stack` | not yet looked at |
| `.tt-tick` | not yet looked at |
| `.tt-type` | not yet looked at |
| `.tt-words` | not yet looked at |
| `.up` | not yet looked at |

## Tutti (53)

| component | why it is one tool's |
|---|---|
| `.active` | not yet looked at |
| `.btn` | not yet looked at |
| `.busy` | not yet looked at |
| `.cancel` | not yet looked at |
| `.cap-activity` | not yet looked at |
| `.cap-choose` | not yet looked at |
| `.card-tools` | not yet looked at |
| `.cxm` | not yet looked at |
| `.edge` | not yet looked at |
| `.edges` | not yet looked at |
| `.empty-s` | not yet looked at |
| `.emptymark` | not yet looked at |
| `.ep-sublabel` | not yet looked at |
| `.file` | not yet looked at |
| `.fmt` | not yet looked at |
| `.fontpick` | not yet looked at |
| `.grow` | not yet looked at |
| `.idx` | not yet looked at |
| `.inner` | not yet looked at |
| `.lane-panel` | not yet looked at |
| `.lbl` | not yet looked at |
| `.lead-q` | not yet looked at |
| `.live-dot` | not yet looked at |
| `.markbox` | not yet looked at |
| `.marks` | not yet looked at |
| `.markseg` | not yet looked at |
| `.meta` | not yet looked at |
| `.mixgrp` | not yet looked at |
| `.mk` | not yet looked at |
| `.on-left` | not yet looked at |
| `.own` | not yet looked at |
| `.pp` | not yet looked at |
| `.ppdot` | not yet looked at |
| `.pre` | not yet looked at |
| `.rec` | not yet looked at |
| `.rec-btn` | not yet looked at |
| `.row` | not yet looked at |
| `.run-wrap` | not yet looked at |
| `.seg2` | not yet looked at |
| `.set` | not yet looked at |
| `.show` | not yet looked at |
| `.spin` | not yet looked at |
| `.state` | not yet looked at |
| `.stop` | not yet looked at |
| `.stop-ic` | not yet looked at |
| `.sttext` | not yet looked at |
| `.svg-note` | not yet looked at |
| `.svgbtn` | not yet looked at |
| `.svgprev` | not yet looked at |
| `.swatch` | not yet looked at |
| `.txt-wrap` | not yet looked at |
| `.typegrp` | not yet looked at |
| `.working` | not yet looked at |
