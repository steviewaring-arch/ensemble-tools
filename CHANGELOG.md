# Changelog

## 10 December 2026 – Text to Image 0.5: Draw – As is or In words, for any source

- **Words › Draw: As is | In words** – the first row of Words. **In words** is as before (built out of small words).
  **As is** draws the source itself with the haze over it: type set plainly (what Source › Type › Style › Plain
  did – that row has moved here), or now a **photo, video or the camera** as it is.
- With a photo, the haze follows its tones: the darker a part, the denser the haze. **Cloud** with the words' own
  colours keeps the photo, softened, its highlights blooming with Glow; **Gradient** recolours the whole photo
  through the colours (its lightest parts take the first colour); the other energies, Depth, Refract and Where
  all work on it the same way.
- Save SVG is for type and words; with a photo, Save PNG (and the films) keep the photo and its haze.
- With As is on, Mapping, Grid and Source blur step away; the Words summary reads "As is".
- Tests: 26 of 26, Chromium and WebKit.


## 10 December 2026 – Text to Image 0.4: a shape of your own steers the haze

- **Where › Shape** – upload a logo or shape (SVG, or a PNG with a clear background) and it says where the haze
  goes: **Inside** it, or everywhere but (**Outside**), with a **Soft** edge. On the canvas, its middle dot moves
  it and its corner sizes it. The first shape takes over from the Sweep (and says so). Kept in presets and Undo.
- Tests: 25 of 25, Chromium and WebKit.


## 10 December 2026 – Text to Image 0.3: energies, energised colour, Depth, Refract

- **Energy** – how the haze is drawn: Cloud (as before), Liquid (one hard, merged edge), Contour (rings, like op
  art), Bands (stepped), Dots (halftone), Particles (a dissolve), Volume (the words themselves, filled with the
  colour). Each energy's own settings (Rings and Line, Steps, Size) show only with it.
- **Colour, energised** – the gradient is built in OKLCH with smooth steps, so colours meet through the hues
  between them, never through grey. **Colours by Place**: each colour is a point on the canvas – drag it, drag its
  ring to spread it – and the colours flow between them. **Repeat** runs the colours round more than once (each a
  band); **Snap back** gives each band a crisp ridge; **Shift** slides them along.
- **Depth** (a switch group) – a rim of colour just inside each edge, and a soft relief.
- **Refract** (a switch group) – the haze seen through glass: Ribs follow the haze, Flutes are strips at an Angle;
  Count, Strength, Bevel, Fringe. Only where the haze is.
- **Where › Whole canvas** – full haze over everything.
- **Drift** now also moves the colour points and runs repeated colours and ribs round.
- The haze's last step is two passes now (colour, then finish); the blur, the mask and the handles are as they were.
  A 0.2 preset opens with the new settings at their defaults.
- Tests: 24 of 24, Chromium and WebKit.


## 10 December 2026 – Text to Image 0.2: Plain type

- **Source › Type › Style: Plain or From words.** Plain sets your text as type, straight onto the canvas, in its
  own Type colour, with the haze over it – the simpler way, as in the first references. Words and Mapping (and
  Canvas's Grid and Source blur) step away while it's on; the type stays where it was when you switch. The SVG is
  live text.
- **Gradient's inside stays smooth** – its tones are read from the blur before Melt, so Melt shapes only the edge
  (the inside had gone to two colours).
- Tests: 19 of 19, Chromium and WebKit.

## 10 December 2026 – Text to Image 0.1: Tutti's Type, with a haze (client proof of concept, unlisted)

- **A new tool, forked from Tutti 6.8** at `/text-to-image/` – unlisted and kept out of search. Type only: Marks,
  SVG marks, Mixed, Jitter and the Style choice are gone; Shape is now Words, with the copy first. Opens on Type.
- **Haze** – a WebGL pass over the finished words: Blur, Melt, Glow, Flow, Grain. Where: a Sweep (two dots to
  drag), Spots (drag to move, the ring to size, double-click to add) and a Brush (Add or Erase). Gradient: 2–6
  colours over the haze, thin to dense (palettes Heat, Flare, Dusk, Ice, Mono), or Everywhere. Drift sets it all
  moving, for Export › Motion or a screen recording. PNG, MP4 and GIF carry the haze; the SVG is the words alone.
- Tutti itself is untouched. Notes in `text-to-image/HANDOVER.md`; tests in `tests/text_to_image_check.py`
  (18 Chromium, 18 WebKit).

## 4 December 2026 – Segue 1.8.1: the stills' time as one, the clips' their own

- **Each still and Each clip** in Motion › Timing (Slides, with clips in the reel): change every still's time at
  once; clips take Each clip (or the stills' time, as before), and a clip with its own time or its own length keeps
  it.
- **Several at once** gains On screen in seconds and, for the clips among them, The clip (loops, its own length, or
  fitted).

## 4 December 2026 – Segue 1.8: tidier cards, a clearer choice, Captions in the locker

- **A piece's time in its card** – On screen and Transition sit in the card, under Shows; Movement, Place and Look
  stay as groups, evenly spaced (the same room above a group's name as below it).
- **The choice you've made shows** – in a piece's card, the buttons sit bare on the grey and the white chip slides
  to the one picked (every button had been white).
- **No clipped card** – a section's name sticks at the very top of the panel without painting over the card above.
- **Layout before Media.**
- **Captions in the locker** – put away, not thrown away: each piece's words and every setting are kept. Accent,
  kerning and Fonts moved to Overlay.
- **Overlay greys what does nothing** – with Blur behind on, Blend and Opacity are greyed and say why.
- **The bottom line at set widths** – the project and Presets one width (Presets opens at it), the play bar the
  rest, edge to edge with the timeline. The timeline a little deeper.
- **Media's how-to is a tip** on the Add row instead of two paragraphs under the list.
- **Sort by colour: As set, Smooth, Rainbow, Light** – the one in use shows, and As set puts your order back.
- Tests: `tests/segue_18_check.py` (13 Chromium, 13 WebKit).

## 4 December 2026 – Segue 1.7: the timeline, the picture's outline, simpler cards

- **The timeline** – across the stage under the canvas: a line at every cut (it went blank past 80), the bars
  beside the cuts with the beat on, clips as bands, the piece you've got outlined. Hover for the slide and its
  thumbnail; double-click to pick it.
- **The picture's outline past the canvas** – a cropped picture's whole extent drawn out on the pasteboard, with
  its own corner and side handles, sizing it about its middle.
- **Shows: After it / Over it / With it** – one choice in place of Layer on above and Over the last.
- **Cards**: Timing, Movement, Place (one name for Crop and Position), Look – shut unless changed. The canvas does
  the placing.
- **Movement per piece** – pan left, right, up or down (or zoom), its own amount, and a feel: Steady, Glides
  (inertia) or Smooth.
- **Several at once** – ⌘ or Shift-click rows, set them together with one Undo; Copy settings and Paste.
- **Finding a piece** – find by name, clips only, changed only; a dot on pieces with their own settings.
- **The list no longer moves under you in Safari** (undrawn rows were guessed 17px too tall), and a section's name
  stays at the top of the panel while you're in it.
- Tests: `tests/segue_17_check.py` (28 Chromium, 28 WebKit).

## 3 December 2026 – Segue 1.6: Over the last, smaller than the frame, the drop line

- **Over the last** – a switch on a slide in Media: it lands on the slide before, which stays beneath it (and whatever
  that one sat over) until a slide that's off comes in. Only the new slide moves as it arrives; a normal slide takes
  the stack off together. Replaces the layer-duplicate-delete workaround.
- **Smaller than the frame** – a cropped picture now goes down to 20% (it stopped at 100%, which looked like snapping
  back). Below its frame both ways, the handles are on the picture, it sizes and turns about its own middle, and a
  click beside it picks what's beneath. In Slides, going under 100% turns Over the last on, with a note and one Undo.
- **A clip beneath** plays on past Out (or loops, or holds – its row's Beneath), in the preview and the MP4.
- **The drop line** in Media shows again (1.4's row skipping clipped it), above or below the row, and the row lands
  where it says. A drag whose release is missed now ends.
- Tests: `tests/segue_over_check.py` (28 Chromium, 26 WebKit).

## 3 December 2026 – House: a choice too long for a row becomes a menu

The house rule has always said a row of choices has three rungs: beside its label while every option fits
its share, full width under the label when it doesn't, and a menu when even that is too tight. Only Segue
ever had the third one. Rubato and Tempo, which share the core, stopped at a two-row grid – the rung the
rule never had – and the doc had been carrying "to move to menus" as a note to itself ever since.

- **The menu rung moved into the house.** `addSeg` and `addSegDyn` in `shared/core.js` now build a menu
  beside every row of choices, on the same state and the same handler; `fitSeg` shows it when the row runs
  out of room. Lifted from Segue's own frame, where it has been working all along.
- **Eight rows across Rubato and Tempo** sat on two or three lines. Seven are now menus at 30 px – a house
  height – and the eighth turned out to fit a row. Nothing is squeezed and no row stands taller than one
  rung. Tutti and Segue are untouched: both run their own frame.
- **The two-row grid is gone** – eight CSS rules and the `--cols` custom property with it, confirmed
  unreachable in all four tools and the kit page at both a wide and a narrow panel first.
- **Four Tempo switch labels shortened** – Match caps, Pulse separator, Fixed width, Next corner – each of
  which wrapped to two lines inside the 104 px label column. Every one already carried its full meaning in
  its tooltip, which is where the house rule puts it. No test named them.
- **The house check was letting the worst ones through.** Its height axis only looked below 60 px, so an
  86 px stack of three buttons passed while a 58 px two-row one failed. It now holds a choice row and a
  switch to a rung at any height, and keeps the ceiling for containers, which are free to be any size.
- **The tests had the old rung written into them in three separate ways** – clicking through `btn()`,
  clicking through `get_by_role('group', …)` at 33 call sites, and reading a selection off
  `button[aria-pressed=true]`. A row that has become a menu is `display:none`, so it leaves the tree the
  roles are read from and its buttons have no text to read. `choose()` and `chosen()` in
  `tests/ui_helpers.py` now work at whatever rung a row is on, so a test names the option it wants and not
  the rung it expects. Board green, 14 suites, 2742 elements read.

## 3 December 2026 – Segue 1.5.1: move, zoom and turn on the canvas

- A slide filling the canvas (and any tile) has handles of its own: corners and sides **zoom the picture**, a drag moves it.
- A round **turn handle** just inside the top of whatever's selected – the corners' turning zones sat under the bars.
- Double-click ("see all of it") keeps those handles; presses on handles just off the canvas are passed on.
- `tests/segue_canvas_check.py`: 15 of 15 in Chromium and in WebKit.


## 3 December 2026 – Rubato unlisted

- **Rubato is off the front page** and carries noindex (with /rubato/0.9/), like Segue: still live by URL, code still here, nothing in the tool changed. `UNLISTED` in `build.py` does it; Steve's call, 3 Dec. Tests: split 15/15, Rubato features 48/48, parity all match, licence 4/4.
## 2 December 2026 – Tutti 6.8: Export opens in Safari 17; Letter space and Line space; Look says what it's on

- **Fixed – Export in Safari 17** (Steve's 17.6): the sheet slides open from nothing, and Safari before 18 can leave that slide stuck shut, so Export opened onto an empty island. Segue, Rubato and Tempo already opened their sheets flat there; Tutti's own frame didn't. It does now – flat from the start in Safari before 18, and in anything else whose sheet is still shut once the slide should be over. Checked by machine with Safari 17.6's identity.
- **Letter space and Line space, on one scale.** Both are a share of the row, so equal numbers make equal gaps across and down; **Butted** at 0 (no space, no hairline), spaced out above, **overlapping below 0** (to −40%). **Link spacing** moves them together. Type's controls now run in the order you'd set them: the words (Text, Case, Font, Mix weights), then the runs (Direction, Fit, Shortest, Longest), then the spacing.
- **Looks:** Butted, Spaced, Overlapped, Columns – shape and spacing only, never your words. The Look field now says which look is in use, and *Custom* once you've changed it (it used to go straight back to "Choose…").
- With Style on Marks, the 12 export hashes are identical to 6.7.5.

## 2 December 2026 – Segue 1.5: hold on the high points

Where the music lifts, the picture sits (Steve: "moments where the music speeds but the visual sits"). In Beat, with a track:
**Hold on the high points**, then How many (Fewer | Some | More), Hold for (1 | 2 | 4 bars), While it holds (Still | Slow
push in), Into the hold (Straight in | Quicken first) – each a row of buttons. Segue finds where the track lifts; a lane on
the strip shows them – click to drop or add one. The piece that's on holds, and its row in Media says so. 60 of 60 checks.

## 1 December 2026 (evening) – Segue 1.4.1: one section at a time; Safari's sound

- **One section open at a time.** Opening a section shuts the others – except any kept open with the **pin** in its head
  (shown on hover). ⌘, Ctrl or Shift as you click keeps the others open for that click.
- **Sections with a switch fold by their name** (Beat, Captions, Overlay): the box switches them, the name folds them.
- **The track in Safari's MP4s.** WebKit's encoder mislabels its chunks' timing; Segue now times them itself, tries the
  encoder first (and measures its delay, so the sound lands on the cuts), says whether the MP4 has the sound, and can save the
  sound as a WAV.

## 1 December 2026 – Segue 1.4: starting still, the beat, a track, colour

For the end-of-year reel (Steve, 27 Nov – 1 Dec): a steady pace through a hundred pieces, cut to a track, without the
tool getting slow or getting in the way. Planned in the Project doc `claude/segue-next-plan.md`; the details are in
`segue/HANDOVER.md` › 1.4.

- **Opens paused** – plays only when you press Play.
- **Quick while you work, crisp when you stop.** The preview was redrawing every piece on screen at full quality on every
  change while paused. Now a change is drawn from the quick stand-ins and the crisp version follows a few pieces a frame
  once things are still. With 100 pieces in a busy layout: opening a row 1.2 s → 0.45 s (Chromium), 1.8 s → 0.35 s
  (WebKit); a slider dragged while paused 58 → 18 ms a frame, 107 → 73 ms. A new check, `tests/segue_speed.py`, holds it.
- **Beat** (Slides): a card with its own switch. Tempo (typed, tapped or read from a track), Each still, Each clip,
  Fill to the bar. Every slide lands on a beat; a transition takes its time from the slide before. Media groups itself
  into runs of stills between clips – each with its bars, folding away, and **8 | 16** to move the clip after it.
- **A track**: its tempo and bars read in the background (a new beat reader – no library), a strip to choose where the reel
  starts, the preview playing it with the sound as the clock, the MP4 carrying it (AAC) – or Timing only, silent, for music
  added where it's posted. Kept with the project and in the .segue file.
- **Sort by colour** in Media: Smooth, Rainbow, Light to dark – once, one Undo; within each run when the beat is on. Each
  piece's main colour is the strongest one covering about a tenth of it or more.
- **Exact on the beat.** Three hairline float errors (summing slide times, wrapping the loop, an export frame's moment) put
  a frame that fell exactly on a cut on the slide before it. Found by the new sound-and-picture check, which now holds each
  beat within 3 ms of its cut.
- Tests: `segue_beat_check.py` 39 of 39, `segue_speed.py` 8 of 8 (Chromium and WebKit), `segue_check.py` 206 of 206.

## 26 November 2026 – One colour picker (Segue 1.3.6, Tutti 6.7.4, Rubato 1.4.4, Tempo 0.21)

- **Merged rather than swapped.** On Tuesday step 3 asked for the house picker in Tempo and it was
  refused: Tempo's had RGB *and* CMYK and 48 deliberately saved colours against the house one's RGB
  and 16 automatic recents, so the swap would have deleted both from the one tool whose subject is
  colour. `shared/colour.js` now has a CMYK mode (Tempo's own conversion, unchanged) and a
  saved-colour library with `+` and `×`. The house picker is a superset, not a compromise – it also
  keeps the shade field and the In use row Tempo's never had.
- **The library is the house's, not a tool's** – `ens:swatches` on the origin, so a palette built in
  Tempo is there in Tutti. Existing Tempo colours carry over the first time it opens; the migration
  was watched, not assumed.
- **Tempo drops its own:** 70 lines of JS and 3.4KB of CSS, and `picker=False` out of `build.py`.
  Both pickers attached the same way, so removing Tempo's needed no wiring at all.
- **One failing check, four runs, worth every one.** Not quota, not the handler: the dropper
  swallows the next real click for 400ms on purpose, so picking a colour does not also press what
  is under the pointer – and the check clicked Save at that boundary. It passed by hand every time
  because a synthetic click goes around the real click path. The test waits it out now; loosening
  the assertion would have hidden a real 400ms deaf spot.

## 26 November 2026 – One declaration per token; one material for anything that opens

- **Nine tokens were declared twice with different values.** `tokens.css` and `kit.css` both set
  them and the kit loads last, so the kit's value has always won – but the file said body text is
  14px when it is 13px, `--h-ctl` 32px when it is 30px, the panel 300px when it is 360px. The dead
  declarations are gone and each token is declared once. No visual change by construction; checked
  first that every tool page loads the kit and that Decentish uses none of them.
- **One material for anything that opens.** There were two: `.pop`, flat with the card colour and a
  hairline, in all four tools, and the colour picker, frosted with a 24px blur and a lift. The
  pickers now take `.pop`'s material and the rule is in `UI.md`. The one place blur survives is the
  note (`.notice`), which is not anchored to anything and goes by itself – named as the single
  exception so anything else reaching for blur is drifting.
- Segue 1.3.4, Tutti 6.7.2, Rubato 1.4.2, Tempo 0.20.1.

## 26 November 2026 – Undo across the house (Rubato 1.4.1, Tempo 0.20)

- **A correction first.** Tutti was said to have none of the change column; it has had the whole
  thing for some time in its own `frame.js` – dots, section Resets, a guard for rows off screen,
  and putting back. It does not load `shared/core.js`, which is true, but that did not mean it had
  nothing. Measured this time before building.
- **Rubato's undo was wired but deaf.** The buttons, the stack and `putState()` all went in with
  1.3 and were correct, but `pushUndo()` was only called for chunky things – loading a preset,
  adding a block, resetting kerning. Moving a setting recorded nothing, so the button sat disabled
  however much you changed, and no ⌘Z handler existed anywhere in the tool.
- **Undo is now shared**, beside the change column in `shared/core-end.js`, because `set()` is the
  one funnel both tools pass through. A settled change is one step: a drag is one step and not
  forty, because the state is held as it was before the drag and filed once it stops. Rubato keeps
  its own stack and this feeds it rather than standing a second one beside it. Tempo gets the
  stack, the house Undo and Redo buttons, and an `appRestore()` – writing the keys back is not
  enough there, the screensaver has to be told or the canvas keeps what it had.
- Three settled changes undo as three steps with every control back where it was: 115 of them in
  Tempo, 40 in Rubato, checked one by one. That sweep is now in both suites.
- **Found on the way: Tempo's state and its panel do not agree.** `S` keeps raw arithmetic while a
  range input clamps to its `step`, so they drift – `ssDialKMFrom` holds 0.8200000000000001 where
  the panel reads 0.82, `ssDialCentreR` holds 13.2 where the panel reads 13. Undo restores the
  state it saved, the panel re-syncs, and the dial rows deriving from those values land a step
  away. The fault is the rounding and it wants fixing where Tempo sets the value, not papered over
  in the shared layer; the check reports it rather than hiding it.
- **A test that lied.** Undo was first checked by comparing the canvas before and after, and it
  reported failure in both tools – including Rubato, whose restore was already proven. Both
  canvases animate, so two snapshots never match and the test could only fail. Reading every
  control is deterministic; that is what went in.

## 25 November 2026 – The change column in Rubato and Tempo (Rubato 1.4, Tempo 0.19)

- **The house part three tools out of four lacked.** A blue dot on any row that has moved from
  where it started, click it to put that row back, and a Reset in a section's head while anything
  inside it has moved. Segue has had it since 1.0; Rubato and Tempo have it now.
- **One layer, not two.** Both load `shared/core.js`, so it lives in `shared/core-end.js`, which
  runs after each tool's own files and can see the rows they built. The kit already drew all of it,
  so this is wiring, not styling.
- **Where a setting started** is each tool's to say, through `appBaseline()`. Rubato's is its
  defaults. Tempo's is the preset that is open, kept beside `ACTIVE` in `localStorage` so it
  survives a reload – otherwise opening a preset and coming back tomorrow would light up the lot.
- Four faults found and fixed on the way: a dragged slider never lit, because a slider sets
  silently and the repaint was hanging off the wrong call; a group could never go dark again,
  because asking the DOM found the group's own head; a row you cannot see was lighting a whole
  section, because Tempo boots with a ring fill colour the default does not have; and the paint had
  to be a no-op until its own data exists, because it is called while a tool is still building.
- **Not yet:** Tutti has its own frame and does not load `shared/core.js`, so it has none of this –
  next, and carefully, since it is the live public one. Tempo still has no undo, so putting a row
  back there cannot itself be undone.

## 25 November 2026 – Mobile tidied; the pre-kit leftovers cleared; a bench for the kit

- **Mobile, in Tutti and everywhere else.** Three causes, all in the kit. The right edge had no
  padding, because `.scroll` reserves a lane for a scrollbar a touch screen draws over the content
  instead. The panel sat off to the left, because `.card-body` reserves `16px + --gutter` on the
  right for a change column that holds nothing in Tutti – the gutter is 10px on a phone now, and
  rows went from 288px to 304px wide. And the `?` was in two places at once: every row puts it
  after its label except a slider row on a touch screen, which was pulled out to `left:-24px`. On
  a desktop that `?` is hidden altogether, which is why it only ever looked wrong on a phone.
- **The pre-kit leftovers.** `.tab`/`.lane` kept 13.5px type and `.st-btn` 14px, because the kit
  took over their corner and height but never their size; `.sheet` was padded 18px, which is not on
  the step. All on the scale now, and `button{padding:0}` says once that a button has no padding of
  its own, so Chrome's own `1px 6px` cannot show through again.
- **A bench at `/ui/kit/`.** The component page was an inventory; it is now something to judge a
  change on before it goes near a tool. Every component in a real iframe at a real viewport width,
  light and dark side by side, Desktop / Tablet / Phone, and a Touch switch that serves the kit's
  own `hover:none` rules – lifted out of `kit.css` when the page is built, so the bench cannot
  drift from the rule it shows. A width set on a div does not fire a media query, which is exactly
  how the mobile layout drifted unseen in the first place.
- The page's own source and its Python cache were being published with the site; they are not.
- Tutti 6.7.1, Rubato 1.3.3, Tempo 0.18.5, Segue 1.3.3.

## 25 November 2026 – The house check reads what you have to open; Tempo 0.18.4

- **The check had been half blind.** `tests/corner_check.py` only ever read what was on screen, so
  everything behind a click went unchecked in every tool: closed popovers and menus, **both colour
  pickers** (they hang off `<body>`, outside the panel, so the selector never reached them), and
  **shut groups** – Tutti's Jitter and Thresholds had never been read once. It now opens the overlay
  layer and every shut group first, and puts them back as they were. **2,202 elements, up from
  1,584**: a third of the UI had never been looked at. A stray found there is marked *(behind a
  click)*, because it is the kind nobody spots by eye.
- **Tempo 0.18.4, the colour picker on the house looks.** Its panel is a surface (12 px) on the house
  picker's material, not a card (8 px) on a flat one; RGB/CMYK is a house choice group (8 px track,
  6 px pills, 26 px tall, the house fill, not Tempo's `--seg`); the number boxes take the corner of
  anything inside a control; the pipette is a rounded square, because round is for dots, knobs and
  switches; saved colours take the swatch corner and the house hairline. Three labels that were set
  in `rem` (12.16, 13.12 and 12.8 px) are on the type scale.
- **Chrome's own button padding was showing through** on two picker buttons that never reset it –
  the `1px` the check reported. Worth a `padding:0` in the kit's button reset so it cannot happen
  again anywhere; noted for the next kit change rather than slipped into this one.
- **Tempo keeps its own picker's workings.** Step 3 asked for the house picker in Tempo; it has RGB
  *and* CMYK and 48 deliberately saved colours against the house one's RGB and 16 automatic recents,
  so swapping would have deleted both from the one tool whose subject is colour. The house picker
  wants a CMYK mode and saved colours before a colour-heavy tool adopts it. In `shared/UI-TODO.md`
  with three other rule gaps the sweep turned up.
- **Tutti's version was in two places** – `const VERSION` and a literal in the markup that JS
  overwrote – and had already drifted to 6.6.1. The markup no longer carries one.
- Tests: Tempo 125 of 125, 42 of 42, 18 of 18; Tutti 105 of 105; the house check reads corners 0,
  colour 0 across all five.

## 25 November 2026 – House tidy: one version list, internal pages out of search

- **Segue and the UI review pages** (/ui/review/, /ui/review/round4/) carry `noindex` now, as Decentish already did – still reachable by their addresses, but kept out of search engines while they're internal. Take Segue's out (`build.py`) when it goes on the front page.
- **One version list.** `HANDOVER.md` › Where things are › Versions is the place, updated with every release; `README.md` points to it instead of carrying its own (it said Tutti 6.1, Rubato 1.1, Tempo 0.9, Decentish 0.4). HANDOVER's *Repo* and *Live* lines describe how the site is published now (the Actions workflow, not `docs/` on the branch).
- Nothing in any tool changes; the rebuilt pages differ from 24 November's by the one `noindex` line.

## 24 November 2026 – Segue 1.3.1: turning on the canvas everywhere; bigger overlay type

- **Turn a picture on the canvas in every kind.** Where its frame is fixed – a slide filling the canvas, a tile in a grid, row, column, wall or frame – drag just outside a corner of it to turn the picture inside, as you can in crop mode; no double-click needed. Out on the pasteboard works too, for a slide that fills the canvas.
- Where a piece shows more than once (a grid that repeats), the one you click is the one that gets the handles.
- **Overlay type** goes up to 2,400 px (was 600).
- Tests: Segue 206 of 206, 83 of 83.

## 20 November 2026 – House slider: the handle fades over the words, in every tool; Tutti 6.6.1

- **No more handle through the numbers.** Where a slider's handle would cross its value (or a label inside the bar), it now fades right out; the fill's edge still shows the position. It was a handle with a faint middle and solid ends, which still ran through the letters ("53 cells"). One rule in the house kit and one way of measuring – on the words' own text, 6 px clear – shared by Tutti, Segue, Rubato and Tempo. Swept by machine: every visible slider in all four, end to end, never crosses its value. `shared/UI.md` updated; Segue's UI check now holds the new rule.
- **Tutti 6.6.1, Type panel:** the choices size to their words (Keep shape no longer runs into the edge); the Running text box is the house field, without the resize grip, growing with what's typed, and sits clear of the row below.

## 20 November 2026 – Tutti 6.6: spacing for Type, no hairlines, Repeat or Stretch in bars, a heavy-SVG note, Stop that answers

- **Type: Letters and Lines** (spacing, in place of Spacing). **Letters** is one gap between every letter and between neighbouring words, the same in every word however far it's drawn out – so a long stretched word and a short narrow one keep the same rhythm; the letters take the stretch, not the gaps. **Lines** is the gap between rows (or columns). Both run from 0 – butted, no space at all – up to spaced out (60% of a row).
- **No hairlines.** A word is now set letter by letter, each letter its own ink (no side bearings), on whole pixels – each drawn a fraction over its box and clipped to it – and rows sit on whole pixels too. At 0 and 0 a run of I's is solid ink edge to edge, checked by machine at grids whose cells fall between pixels.
- **Looks never touch your words.** "TUTTI in rows" is gone; the Type looks (Butted, Spaced rows, Columns) set shape and spacing only.
- **Mixed sizes – In bars: Repeat or Stretch.** Repeat (new, the default) keeps a band's mark at its own shape, once per square along the bar; Stretch draws it out along the bar, as 6.4 did. A preset from before 6.6 loads with Stretch.
- **A heavy SVG says so** in the export sheet before you make it – about how many shapes and megabytes, and that it may be slow to open. Save SVG still makes it.
- **Stop** is a house button now (the square, not a lozenge), and answers at once: it turns to *Finishing…* with a spinner while the video is closed off or the GIF is made, and can't be pressed twice.
- With Style on Marks, the 12 export hashes are identical to 6.5. Tests: Tutti 105 of 105.

## 14 November 2026 – Tutti 6.5: Type, Looks, True colour

*Tried by Steve at a preview address (/tutti/next/, 13 Nov) before going live.*

- **Style: Marks | Type**, at the top of Shape. Type sets words along each run of one tone – **Rows** or **Columns**; **Per tone** (each band's own words, in its Mapping row – TUTTI to start; several words take turns, and a single letter is a word too) or **Running** (one passage through the picture); **Stretch** (the word drawn out to fill its stretch) or **Keep shape** (true letter shapes, as many as fit, spaced to end on the stretch's end); **Shortest** and **Longest** (how few and how many cells a word spans); **Case**, **Spacing**; Aktiv Grotesk, or **Upload** any font; **Mix weights** – darker bands in Medium and Bold.
- **It aligns.** Every word is set from its ink, read from pixels, not its line box: its first and last letters meet the stretch's ends; capitals sit on the top line and the baseline on the bottom – a lowercase-only word aligns its x-height, as type set to an x-height does. Checked by machine on the drawn pixels: 64 cases (four words, rows and columns, Stretch and Keep shape, two grids, Aktiv's stand-in and an uploaded font) – every edge on its pixel, in Chrome, Safari's engine and Firefox.
- **SVG**: Aktiv as live text, each letter placed – it opens editable in Illustrator with Aktiv active. An uploaded font comes out as outlines, also exact.
- **Looks** – three starting points a style: Grid pieces, Rings, Bars; TUTTI in rows, Running text, Columns. One Undo takes a Look back.
- **True colour** (Mapping) – each mark or word coloured from the picture under it.
- With Style on Marks and True colour off, the 12 export hashes are identical to 6.4. Tests: Tutti 102 of 102; WebKit and Firefox 204 of 204; the settings audit has two Type set-ups.

## 13 November 2026 – Tutti 6.4: Mixed sizes, the house marks, big marks

- **Mixed sizes** – a switch in Shape. Some marks span several cells: squares 2×2 to 5×5 and bars 1×2, 1×3 and 2×3 (either way round). **Amount** goes from one or two to as many as fit; **Where** from *Even tone* (only where every cell under a block is in one band – big marks sit in flat areas) to *Anywhere*; **Shuffle** deals another pattern. Blocks always start on their own grid – a 3×3 only every third cell – and never overlap. On video they stay put and change only where the tone does.
- **A big mark** is the band's mark scaled up: a dot becomes a bigger dot, or a capsule in a bar; an SVG mark fills a square block and is stretched along a bar.
- **Each band's Mark** opens a drawer under its row: Dot, **the house set** (ring, ring and dot, square, square and dot, X, plus, asterisk, checker, grid of squares) or an SVG of your own – and a **Big mark** for blocks, if a band wants a different one there. All of them are recoloured by the band and come out as vectors in the SVG.
- **Under it all, the placement list**: the canvas (so PNG, MP4 and GIF) and the SVG now draw from one list of marks. With Mixed sizes off it's one mark per cell, exactly as before – the 12 export hashes are identical to 6.3.
- Presets, Undo and the change dots carry the new settings; a preset from before 6.4 loads with Mixed sizes off.
- Tests: Tutti 93 of 93 (was 90); the settings audit has a Mixed sizes set-up – nothing dead.
## 13 November 2026 – Segue 1.3: a clip's time, and the clean cut checked

- **A clip's time and its In and Out are one thing.** In Slides, a video's In and Out now sit in its **Timing**, under a new choice, **The clip**:
  - *Sets the time* – on screen for as long as In to Out takes, at its own speed. Trim it and the time follows, live; On screen is shown greyed, since the clip is setting it.
  - *Fits the time set* – on screen for the time you give it, with In to Out sped up or slowed down to fill exactly that, once. A note says the speed ("plays at 0.40×").
  - *Loops in the time set* – as before, and still the default.
- "Plays" no longer says itself twice; in the other kinds a clip keeps a Plays group of its own. In Slides, Lift washed-out colours sits in Look.
- **Finish on a clean cut, checked:** in every kind that comes to rest, it ends at rest. The Length is still what you ask for – the readout shows where it really ends ("13.3 s → 12.9"). Where nothing ever rests (the drifts), the switch is greyed out and says why.
- Tests: Segue 205 of 205 (two new), 83 of 83.

## 13 November 2026 – Tutti 6.3: change dots, Reset, Undo and Redo; a settings audit

- **What's moved shows.** A row moved from where it started has a blue dot at its end – click it to put that row back. An open card with anything moved has a **Reset** chip by its title; a shut card or group, a dot. "Where it started" is the value each setting had when the page opened.
- **Undo and Redo** – the arrows in the top bar, ⌘Z and ⇧⌘Z (Ctrl on Windows). Every change is a step, a drag or a burst of typing is one, and Randomise, Random and a loaded preset are one each. The arrow's tooltip says what it will take back. In the Text box ⌘Z stays the box's own.
- **Fixed:** changing Format or W:H, or a portrait source, now draws the marks for the new cell size – they were stretched from the last one, a touch soft when the cells grew.
- **A settings audit** (`tests/audit/tutti.py`): every setting showing, in five set-ups, moved and the canvas compared. None dead; every "no effect" has a reason (below in `tests/audit/README.md`).
- Nothing it makes has changed – the 12 export hashes are identical to 6.2. Tests: Tutti 90 of 90 (was 87).

## 13 November 2026 – Segue 1.2: Blur behind that blurs; no stray "?" marks

- **Blur behind** (was Glass, before that Frosted) now works: inside the letters, what's behind is blurred; the text's colour lies over it at Tint. It never worked before – the blur was cut to the letters one at a time and each cut wiped out the last, so all that showed was the tint and an outline. The white outline is gone too.
- **The "?" marks** are gone wherever a pointer can hover – resting on a row shows its note, as it already did, and reaching a control by keyboard shows it too. On touch, and in Tutti (which has no row notes), the "?" stays: one size, a circle, drawn so it sits dead centre. Rubato 1.3.1 and Tempo 0.18.2 take the same change.
- Tests: Segue 203 of 203 (the blur check now measures that it blurs) and 83 of 83; Rubato 45 of 45, looks identical; Tempo 125 of 125; Tutti's hashes identical.

## 13 November 2026 – Segue 1.1: lots of pictures, Glass, Focus, calmer – and Tutti's labels

- **Lots of big pictures.** The Media list redraws about twenty times faster (thumbnails are kept, not redrawn from the full picture), and each picture has a smaller stand-in for the moving preview so Safari isn't decoding full-size pictures every frame. Paused, and in every export, it's the picture itself.
- **Fixed:** the overlay's text now changes colour when you pick one.
- **Glass** (was Frosted): the letters blur what's behind them, with a light tint and a fine edge of light – whatever the Blend is set to.
- **Focus** – a new transition: one slide goes out of focus as the next comes into it. Works the same in Safari and Chrome.
- **Deck**: the cards behind are clearly narrower and step back further, so it reads as depth.
- **A row or column of mixed shapes is packed** – each piece its own width, the same gap between every pair.
- **The little drawings don't move**, and are in two greys throughout – no black.
- **Presets calmed**: longer rests, slower moves and drifts; Posters has no border; the Float's title sits over everything.
- Empty cards' numbers are Aktiv Bold.
- **Tutti**: labels shortened so none wrap (Colour, Format, Scale, Solid fill, Invert, Size by tone, Shape size, Own colours); "Advanced" is Fine tuning and says what's in it; the band rows have more room. Nothing it makes has changed – 12 export hashes identical.
- Tests: Segue 203 of 203 and 83 of 83; Tutti 87 of 87.

## 12 November 2026 – Segue 1.0: the hitlist – and the shared parts taken to Rubato, Tempo and Tutti

Steve's "hitlist before pushing Segue to 1.0", nineteen points with three recordings, then: "run any and all aspects that may impact Tutti and Rubato through their UI, test and update the house style accordingly."

**On the canvas**
- **Turn anything.** Drag just outside a corner – the pointer becomes a curved arrow, the angle shows beside it, it catches on every 45° and Shift goes in 15s. Corners still size from the opposite corner and a side from the middle, turned or not. Double-click a framed picture and the same gesture turns the picture inside its frame; it grows just enough to stay covering. Each has a **Turn** row in Media for typing.
- **Each media's own shape, in every kind.** Rows, columns, grids, walls and frames now fit each piece at its own shape inside its slot, with **Align vertically** and **Align horizontally** to line mixed pieces up. Slides has the same two.
- **A video as the background** – Canvas › Background takes an MP4 (or MOV, WebM); it plays behind everything and goes into every export.

**Motion**
- **Ending.** *Loops* (as before), *Once through* (plays to its natural finish – the last one at rest, or all of them in view – and doesn't go round to the first again), or a *Set length* in seconds, with **Finish on a clean cut** to stop as the nearest rest ends. A set length can be longer than the loop.
- **Deck** in Pile up – the cards beneath the top show their edges, like a deck; with Cover it goes round for ever.
- His three recordings are presets: **Straight cuts**, **Overview** and **Deck**.

**Overlay and captions**
- **Frosted** type: the letters show what's beneath them, blurred, under a tint of the text's colour – Blur and Tint set how much.
- Every Font menu ends with **+ Add a font…**, the overlay's included.

**The interface**
- **The bottom line stays put.** Play bar bottom left; the project and Presets bottom right. Nothing moves when something else opens, a preset is picked or a save begins – which is also what was nudging the export sheet between MP4, GIF and PNG.
- **A colour picker of our own**: pipette, Hex, R, G and B to type, and the colours already in use – in the house's surface and corners.
- Layout's Border, Edge and Placement are in one shut group, **More**. Section titles are a point bigger. The pasteboard's dots can be switched off in Guides. Empty cards carry their number top left in Aktiv Regular. The window's stray scrollbar is gone.
- **Presets: sixteen, was twenty-four** – three or fewer to a kind (Slides has four). The ones that left still resolve by name for older projects.
- Hover drawings do only what the kind does – a step, a rest, a step back; the general wobble is gone. Dragging a media row shows a slim line where it will land, and the grip is easier to catch.

**The other tools**
- **Rubato 1.2.1, Tempo 0.18.1**: the island is anchored bottom left and no longer slides when Presets opens; the stray window scrollbar is gone; section titles 15 px. **Rubato and Tutti** take the house colour picker (Tempo keeps its own, which has CMYK – merging the two is on the list). **Tutti** otherwise unchanged; its 12 export hashes are identical.
- House rules (`shared/UI.md`) revised; `shared/UI-TODO.md` says what's done and what still wants a yes.
- Tests: Segue 198 of 198 (12 new, 10 updated) and 83 of 83; Rubato 45 of 45 and 14 looks identical; Tempo 125 of 125; Tutti 87 of 87, hashes identical; WebKit probe clean.
## 13 November 2026 – one corner logic, and the Segue list through every tool

Steve: "spotted this in the latest version of Tempo – corner discrepancy. Need to ensure we are super consistent across the board on any new and existing tools developed... Run the list from the Segue chat through too – functionality such as zoom etc. ensure all caught."

**The corner he spotted, and the three others nobody had.** A row of choices that runs on to a second row kept `calc(h/2 + 2)` = 17 px from before the kit, so 6 px pills sat inside a 17 px box – in Tempo and in Rubato. Read by machine rather than by eye, three more were off the ladder: Rubato's XY pad at 14, Segue's placement spots at 5, and every plain slider still a lozenge (Steve, 5 Nov: "rounded corners, not lozenges. consistent corner logic"). All four are on the house ladder now – 4 · 6 · 8 · 10 · 12, and round only where a thing is a dot, a knob or a switch.

**`tests/corner_check.py`** reads all 468 corners across the four tools and fails on two things: a radius off the ladder, and a corner inside a corner that doesn't follow its parent (inner = outer less the inset). `shared/UI.md` carries the nesting rule in words. It drifted because nobody could see 17 against 16; a machine can.

**Zoom, now in all four.** Tempo took `shared/view.js` as Rubato and Tutti did on 11 November: Fit or a set size, 100% being actual size, ⌘ and a scroll to zoom where the pointer is, ⌘0 to fit. It sizes the canvas on screen only – no preview frame, GIF or MP4 can tell.

**Guides, the other half of the 6 November note** – margins and a grid to marry the work up with artwork made elsewhere. `mountGuides` in `shared/view.js` lays them over the canvas rather than drawing them into it, so Tutti, Rubato and Tempo all have the same one and no export has them: a margin as a share of each way across (None, 5%, 8%, 10%) and cells inside it (None, 4, 6, 12), kept near square. ⌘; turns them on. Segue keeps its own, because it also snaps pieces to them.

**The pop is a house part now** – the small panel under a top-bar button lived in `segue/app.css`, which is why the first guides pop in Tutti had no surface under it at all. It is in the kit with the rest.

**Tests.** Corners 468 of 468. Tutti 84 of 84 with the 12 export hashes byte-identical, Tempo 124 of 124, Rubato features 43 of 43 and 14 looks identical to 0.9, split 15 of 15, Segue 186 of 186 and 83 of 83, licence 4 of 4. `tests/parity.py` takes Rubato's renamed switches under either name, so it can still drive v0.8.1 and 1.3 from one script.

## 11 November 2026 – the house style through Tutti (6.3) and Rubato (1.3)

Steve: "following the latest release of Segue, we need to update the house UI style, consolidating rules, hierarchy logic and anything else to ensure a robust guide on any new developments or updates. equally, these should be rolled through Tutti and Rubato, with testing (especially on Tutti as that is live)."

**The rules first.** `shared/UI.md` is now the whole guide rather than a list of decisions: the ladder of levels (section → group → setting → detail, and no fifth), **where a new thing goes** – six questions that settle it before anything is built – **naming before building**, and **taking a tool onto the house style**, the seven steps in the order they pay. The house parts Segue proved are lifted out of it and into the kit, so a tool takes them rather than copying them: the pasteboard's dots, switch groups, the long-job button, the note, the group (`fold()` in `shared/core.js`), and the view's zoom (`shared/view.js`).

**Zoom, in every tool** (Steve, 6 Nov: "add in zoom functionality across the board, as standard – with actual size button"). One part, `shared/view.js`: Fit or a set size, 100% being actual size, ⌘ and a scroll to zoom where the pointer is, ⌘0 to fit; past the view's edge, the view scrolls. It sizes the canvas on screen only – no render and no export can tell.

**Tutti**
- **Warp** was a plain label used as a heading – the fifth level the rules forbid. It is a group now, and groups remember whether they are open.
- **The band rows have room** left and right (Steve's 6 Nov note).
- The labels and the colour picker came from the Segue chat's 13 November round, which Steve approved; "Advanced" is **Fine tuning** there rather than dissolved. The house rule would put its settings with what they are settings of – left as an open question in `shared/UI-TODO.md` rather than decided here.

**Rubato 1.3**
- **The panel is in the order of work:** Canvas (format, background, transparent) → Text → Fonts → Layout → Motion → Variants → Physics. The canvas's format was "Shape" inside Layout and its background was in a Colour card at the foot; both now sit where they are set.
- **No fifth level:** Spacing, Kerning, Glyphs, Repeat, Picture and the variable axis are groups with a rule and a title; the three sections called "More" say what they hold – Shaping, How they change – and Physics's is dissolved.
- **Switches head what they turn on:** Sequence, Repeat rows, Pull apart.
- **Undo and Redo are in the top bar**, where the house keeps them, with ⌘Z and ⇧⌘Z; the bottom line no longer carries an Undo.
- **The dial starts where every control starts** – its name in the label column, the dial in the control column (Steve, 6 Nov).

**Tests.** `tests/tutti_check.py` 84 of 84 with the 12 export hashes byte-identical to 6.2 (the one line that opened "Advanced" now opens Presets, and two names in its messages). `tests/rubato_features.py` 43 of 43 (the panel's order, and the Sequence switch by its new name), `tests/rubato_regress.py` 14 looks still identical to 0.9, `tests/split_check.py` 15 of 15 (Rubato opens on Canvas now). `tests/parity.py` takes the Sequence switch under either name and undoes with the key, since the bottom line has no Undo in 1.3.

## 11 November 2026 – Segue 0.18: stepping slide by slide, corners that hold still, strips that share

Steve: "would be very useful to have back / forward cursors on so individual slides can be altered (next to play button) – for example on Slides layout, moving each one about on Pile Up would be easier. secondly, allowing a resize of an object from a corner (fixed ratio), so it does not enlarge from centre, allowing easier alignment. central enlarge could be done from a mid cursor point on the line … also auto collapse of a media module if another is opened. also when using rows (and I presume same for columns), we need an option to 'add all images to 1 row' or use across all rows without duplication … wall setting says shape can be media's own but it cant."

- **Back and forward, either side of Play.** Each press goes to the next slide (or step), pauses, and selects the piece that lands there – so with Pile up you can walk the pile and move each slide as it arrives. `,` and `.` do the same, as do Alt and the arrow keys. The buttons go where a kind has no steps to take.
- **A corner holds the corner opposite still.** Dragging a corner no longer grows a piece about its middle, so an edge you've lined up stays lined up. The middle of each side grows it about the centre, as before. Both keep the shape.
- **One piece open at a time.** Opening a piece in Media shuts the one that was open.
- **Columns and Rows can share the media out.** **Each column shows** (or **Each row shows**): *All of them* – every strip runs through every piece, each starting somewhere different, as before – or *Its share* – the pieces are dealt out between the strips in order, so each appears once and the loop is as short as the longest strip. With a dozen images in three columns, that is a third of the length. It shows only when there are more pieces than strips; one strip plus Its share puts everything in that one strip.
- **The Shape menu tells the truth.** Only Columns, Rows and Float give every piece its own shape; the kinds that tile take one shape for them all, and that one is the first media's. The menu now says which it means – "Each media's own" or "The first media's shape" – instead of promising the same thing everywhere.
- Tests: `tests/segue_check.py` – 6 new (stepping and what it selects, the buttons going where nothing steps, the corner and the side, one row open, the strips sharing, the Shape menu), 2 updated (each kind's controls, the shape drag now moves what it should).

## 11 November 2026 – Segue 0.17.2: the Projects panel opens again

Steve: "The bottom left 'saved' module does not open / expand in chrome or safari, even with a hard refresh."

- When the project chip moved to the bottom line in 0.17, the rule that places its panel went with it by mistake. The panel was opening – below the foot of the page, where nothing could be seen. It opens upward from the chip again, 320 px, inside the window.
- Tests: `tests/segue_check.py` – 1 new, which checks it opens above the chip and inside the window with the name, the actions and the list (180 of 180).

## 11 November 2026 – Segue 0.17.1: the Projects panel opened too early

Steve sent the note the tool makes: `async = null is not an object (evaluating 'PROJ.name')` at `paintProjPop`, Safari 26.5.

- **What happened:** opening the project panel before start-up had finished reading the projects out of the browser. On a fast machine with little media you never catch it; on Safari with a project's worth of media to restore first, the moment is wide open. The panel now says "Getting your projects…" and fills itself in when they arrive.
- **And the cause behind it:** the projects waited on the media and the pictures being restored, so anything going wrong there left the tool with no project at all. The two are now caught on their own, and start-up always ends with a project – even in a browser that won't keep one.
- Nothing in the panel acts before there's a project to act on (New, Duplicate, Save as file).
- Tests: `tests/segue_check.py` – 1 new, which slows IndexedDB so the race happens every time (179 of 179).

## 11 November 2026 – Segue 0.17: Export as one control, the bottom line, a guide where you're looking

Steve, 13:13: "on the export panel … I have on occasion clicked this thinking that I am exporting the mp4 … the stop button should feel cleaner next to whatever we land on with the export button – matching height … can this integrate with the % left? Add in a time estimate also? On the presets (and also 'kind') how feasible is it to bring in simple animations to the little visual cues? … if I click about on export, will this affect the export? It would be useful to keep on working / collapse the export bar. A little module could appear on complete (think apple notifications) … ensure the chips top right match the same style as the ones in export." And 13:19: "If I can change something in the top right, it should have a subtle hover … can this [the double-click guide] work in a form of dynamic island … sitting top left? Where we have the Saved element, should that sit along the bottom maybe – with presets."

- **Export says what it does.** The button in the bar carries a chevron and a tip – it opens the choice of format; the Download in the sheet is what makes the file.
- **The button becomes the progress.** While a file is being made, both the sheet's Download and the bar's Export fill from the left and read "Making the GIF · 23% · about 40 s left" (the bar shows just the per cent). A thin line underneath marks the exact point. **Stop** sits beside each, the same height.
- **Work carries on.** An export now draws from a copy of the settings, pieces and pictures taken the moment it started – its own video elements, so its seeking and the preview's playing don't fight. Change anything, play, drag, open another section: the file comes out as it was when you pressed Download. The sheet can be shut and the bar keeps the progress.
- **A note when it lands.** If the sheet is shut when it finishes, a small note appears top right – a tick, the file name and its size – and goes by itself (a dash and grey if it was stopped or failed). With the sheet open it says so in the bar, as before.
- **The bottom line** is the work: **the project** (name, Saved, its list) now sits bottom left with the play bar and the presets, the same height and shape as both. It was top left. Where the line is tight the project keeps its mark and loses its name, then the play bar shortens, and a note in the bar gives way last – never one you can press Undo on.
- **The guide, top left** – where the project used to be. It says what the thing you've selected does under the pointer ("Drag to move · corners to size · the ring, or a double-click, moves the picture inside"), and nothing when there's nothing to say. The piece's own rows no longer repeat it: they say what the keyboard does instead.
- **Chips of one family.** The ones over the canvas and the ones in Export are now the same height, shape, type and numerals. Each one over the canvas does something: the loop types a new length, the size opens Canvas, the count opens Media – and all three say so on hover.
- **The drawings move when you point at them.** Every Kind tile and every preset drawing does a little of what it is – slides swap over, strips and grids travel the way they go, a pile builds. Two seconds, subtle, and off for anyone who asks for less motion.
- Tests: `tests/segue_check.py` – 7 new (Export's chevron, the progress and Stop, work carrying on, the sheet shut and the note, the chips as one family, the size chip, the drawings), 2 updated; `tests/segue_ui_check.py` – the export and Stop checks follow the new button.

## 11 November 2026 – The house rules rewritten; the sync list for Rubato, Tempo and Tutti

Steve: "run UI principles through Rubato, Tutti (if required) and let me know any action points … update the UI Ensemble house style … the call was made to pause and get Segue in a place. After this run, I think now is the time."

- `shared/UI.md` rewritten as what holds now (it had become a list of dated additions): ten principles (new: nothing bolted on; direct, no secret handshakes; every setting earns its place), and new sections – The panel as a whole, Switches, On the canvas, Checking a tool.
- `shared/UI-TODO.md` (new; the Project's `claude/ui-todo.md`): the house sync, with action points for Rubato (ten), Tutti (six) and Tempo (in passing). Nothing in Rubato or Tutti is broken; it's structure, names and the house parts they don't have yet.
- No change to Rubato, Tempo or Tutti beyond the shared Safari 17 fallback below.

## 11 November 2026 – Segue 0.16: the audit – every setting tested, Frames that change, one way to switch things on, no bolt-ons

Steve, 10 Nov: "have we lost features and flex from earlier iterations? Ensure the previous examples shared are doable. For example in the frames parameter I cannot seem to see how we can transition through each card with a different design? This feels like it needs the ability to set what is in each card, or automate … is the logic better to set the canvas, the colour in background etc, then tackle media, then the motion … a full, thorough audit of all parameters, ensure all work, all have the required flex, all feel figma level intuitive … I want to stop iterating and use." And, with a picture of Border (a slider from 0) beside Edge (a tick): "sort this inconsistent UI out – same thing in essence, two ways to go about … weave in 'Additionals' in the appropriate place – or at least name so they feel less like bolt-ons."

**The audit (by machine, not by eye).** Every preset (24) and eight further set-ups: each setting showing in the panel was changed to its other values and 14 frames of the loop compared with before – 100 settings, 700-odd trials. Each piece's own settings likewise, in ten set-ups. Result: every setting changes the picture somewhere; nothing is dead. What it did find, and what's now fixed:
- **Frames sat still with as many media as frames** (three posters, three pictures: nothing changed, and only a line of text said why). Now every frame goes through the media whatever the count – three pictures in three frames change places. With more media than frames, **Each frame** chooses Its share (dealt round, as before) or All of them. And a piece can have **a frame of its own** (its row › Frame): that frame shows only its pieces, in turn. Change › Still is still there for frames that shouldn't change.
- **Float with title showed no title** – the preset said "add it in Overlay". It now turns the title on ("Your title", unless you already have words there).
- **Shown where it couldn't work:** Pile up with full-bleed slides (each covers the last); Overlay's Margin when it's placed in the middle. Both now step aside.
- Two that do nothing in some cases and are right to: Sizes (Fit each / True to scale) when the media are all one size; Background colour behind full-bleed cuts.

**The references:** phone swipe, columns (Each its own 3, 4, 7), posters (now changing with three), depth and zoom through all still have their presets and settings; the handover's table is unchanged.

**One way to switch a thing on.** Border was a slider you raised from 0; Edge was a tick; Pile up a tick in a row; Captions and Overlay a box in their heading. Now anything optional is the same component at every level: **its box, then its name in the heading weight; its settings beneath while it's on.** Border (Width, Colour, Inner corners – the width comes back as you left it), Edge (Colour, Width) and Pile up are switch groups; Captions and Overlay are switch sections.

**No Additionals.** The panel is the order of work: **Canvas, Media, Layout, Motion, Captions, Overlay** – Canvas first and open. Captions and Overlay are sections like the rest. The whole layout's position is **Layout › Placement** (it was a section called Position, then Shift everything).

**Every tool:** the Safari 17 sheet fallback (Presets opening unseen) is now in `shared/core.js` and `shared/components.css`, so Rubato and Tempo have it too (their versions unchanged; Tutti has no Presets capsule). Checked: Tutti 84 of 84, Tempo 124 of 124, Rubato features 43 of 43 and its 14 looks identical.

- Tests: `tests/segue_check.py` – 3 new (Frames changing and looping with a frame of a piece's own; the switch groups), 5 updated; `tests/segue_ui_check.py` – helpers. The audit scripts are described in `segue/HANDOVER.md` (they live outside the repo's test run – 25 minutes).

## 10 November 2026 – Segue 0.15: cropping without a key, one outline, cleaner Additionals

Steve: "There is a double keyline around the bounding box. I still cannot crop an image freely inside the shape set. needs to be intuitive without pressing an alt key, across the board, but particularly in 'slides' … in additionals, the radio arrow isnt needed. clicking the radio button should expand, no need to have the text explaining to click a radio button … the expansion line that shows you can expand the UI on the right hand side controls looks clunky over the scroller."

- **Cropping, no Alt:** double-click any picture that its shape crops and you're working on the picture – all of it shows faintly, a drag moves it, its corners zoom it; click away, Esc or Enter to finish. In Slides › In a shape a selected shape also has a **ring at its centre**: drag it to move the picture inside straight away. A plain drag still moves the shape (Slides) or the picture in its frame (the other kinds, full bleed). Double-click no longer resets a piece – Reset is in its row.
- **One outline:** the selection and hover boxes are a single line (white through "difference", so it shows on anything) instead of white with black on top.
- **Additionals:** Captions and Overlay have no arrow and no "Off – tick the box…" line. The box – or the name – turns it on and opens it; off shuts it.
- **The panel's edge:** the drag-to-widen mark is gone (it sat over the scrollbar); the pointer turning to a resize arrow is the sign, and the strip is 4 px so it can't be caught when using the scrollbar. Every tool on the house kit.
- Tests: `tests/segue_check.py` – 1 new (double-click to crop, Esc out), 2 updated; `tests/segue_ui_check.py` – helpers only.

## 10 November 2026 – Segue 0.14: the review, built – Layout apart from Motion, one word each, the pile in one place

Steve, on the six review points sent with 0.13: "action all these, good points. go."

1. **Layout** – a new section holding the Kind, Each slide (and Sizes), how many across and down (columns, rows, offsets, Frames' across and down, Float's depth, spread and Shuffle), then the **Shapes** group (shape, size, gap, corners, media fit) and Border and edge. **Motion** now holds only what moves: transition or move, direction, Pile up, each column's way and speed, Timing, Character, After the last. The Shapes section is gone. The panel reads Media → Canvas → Layout → Motion → Additionals.
2. **One word each** – a slide's "Arrives by" is **Transition** and its "Moves" is **Movement**, as in Motion.
3. **Names that meant two things** – Canvas "Size" is **Format**; the Additionals "Position" section is **Shift everything**.
4. **The pile in one place** – Then (Cover, Clear, Unbuild) and Unbuild speed sit under Pile up, Keep and Scatter. After the last shows only when Pile up is off.
5. **A slide's row** opens on what you drag – Position and Crop (and a layer's Layer); Timing, Look, Plays and Caption are shut, each saying what it holds ("As set", "Multiply · 60%", "0.0–6.0 s").
6. **Refinements** – the layer switch is "Layer on above", its box first; every shut group in the panel says what it holds; a line in the top bar's gap says what a drag does to the selected piece ("Drag to move · corners to size · Alt-drag moves the picture inside"), where there's room.
- Tests: `tests/segue_check.py` – 4 new, 6 updated (the panel's sections, each kind's controls now read Layout then Motion, Shapes as a group, Format); `tests/segue_ui_check.py` – section names; both start with a slide's groups open so the older checks reach them.

## 10 November 2026 – Segue 0.13: shapes you can move and size; Scatter kept straight

Steve (with Slides, In a shape, Pile up on): "I cannot resize a shape (on the canvas), or move its position, only move the artwork in the bounding box. can you adapt this … on the Scatter tool … dont put images on angles, keep straight." Also asked for a full review of the UI – sent as a list of proposals, not built.

- **In a shape:** dragging a slide on the canvas now moves its shape, and its corners size it (each slide's own Position and Size, in its row too). Hold **Alt** and drag to move the picture inside the shape, as a plain drag did before; Alt and scroll still zooms the crop. Double-click puts all of it back. Full bleed is unchanged (it fills the frame); other kinds are unchanged (their shapes are placed by the layout).
- **Scatter** no longer tilts – it only nudges each slide off the last. Build up's drawing is straight too.
- Pile up, Keep and Scatter now sit below Direction, so Direction stays with the Transition it belongs to. The Media hint says "Layer on the piece above" (it still described the old Sits menu).
- Tests: `tests/segue_check.py` – 1 new (shape drag, corner, Alt-drag), 1 updated (Scatter straight).

## 10 November 2026 – Segue 0.12: Pile up

Steve: "how would I 'build' so starting with 'slides' have each build on top of each other (I can move, but ultimately keeping the previous media layers visible behind the latest one?) … A way to cleanly transition round would be good so the media loops … without complicating?" Then: "no dim … have as a preset. On the loop, build all 3 in. ability to speed up the unbuild would be good."

- **Pile up** – a switch in Slides, under the transition: each slide lands on the last by its own transition and they stay. Nothing's dimmed. **Keep** (All, or 1–12) lets the oldest fade as the next lands; **Scatter** nudges and tilts each slide a little, like dropped prints – the same for a slide every time round (0 leaves each where you put it; As it is still lets you drag and size each one).
- **Back round, three ways** – After the last › Then, in place of Carry on round / Pull back while Pile up is on: **Cover** (the first lands again over the pile, which fades beneath it), **Clear** (the whole pile is pushed off as the first comes in) and **Unbuild** (they leave last first, each going back the way it came). **Unbuild speed** (1–8×) shortens the leaving and the rests between. All three loop exactly.
- **Build up** – a new preset: As it is at 62%, Cover moves from below, Snap, Scatter 40%, Clear.
- Tests: `tests/segue_check.py` – 4 new (building 1, 2, 3… undimmed and scattered; seamless loops for all three endings; Unbuild order and speed, Keep, Scatter 0, Pile up off; the panel).

## 10 November 2026 – Segue 0.11: a blend that just works, the project chip top left, movement in every kind, a cleaner canvas

Steve, 9 Nov: "The left hand side modules dont align on the right… the bar sometimes moves when a module is expanded. Add more space both sides of the scrollbar. On media, the multiply is not intuitive. an image blend should automatically just interact with the layer below it. No idea what the 'sits on its own slide' etc is. Add subtle / sparse dots around the canvas… Sometimes when dragging a slider it grabs the whole section… when clicking on a media, the main canvas should automatically take me to that section… the 'movement' in slides… implement in other 'kinds'… the play bar… longer with vertical subtle keylines to show the amount of slides… The top module (including saved and export) should probably sit out of this – aligned to the zoom etc, but top left. Grids and columns is good – remove the need for columns though – just grids and margins… remove features that are redundant / do not work when some parameters are set." 10 Nov, his Safari note: "Presets didn't show – … sheets 0px … Version/17.6 Safari".

- **Presets in Safari 17.** His note found it: the sheets' row stayed at 0 (`grid-template-rows` never slid from 0fr to 1fr in Safari 17.6), so the sheet opened below the window. Safari before 18 now opens sheets flat (no slide), and any browser whose row is still shut once the slide should be over switches to flat sheets too. Neither WebKit here (16.4, 26.6) has the fault, so it's tested by forcing the row shut.
- **A blend works on what's beneath it.** In Slides, choosing Multiply (or any blend) on a slide of its own makes it a layer on the piece above, filling it – with a note saying so – so there is something to mix with. One Undo takes back both. The "Sits" menu is gone: a piece from the second on has one switch, **Layer on the piece above** (its tooltip names the piece); its row says "Layer".
- **Clicking a piece's row** (opening or shutting it) or its picture takes the playhead to it.
- **The panel's edges:** the scrollbar has its own lane, always kept (so nothing shifts when a section opens and the panel starts to scroll), with room either side of the bar; every section ends at the same right edge, shut or open. Every tool on the house kit.
- **No stray drags:** a piece's row only picks up from its top line, so dragging a slider in it can't drag the row (or a picture out of the browser); the panel's labels and pictures don't select or drag (inputs still do) – every tool on the house kit.
- **The project chip** (name, Saved, the Projects list) has left the panel for the top left of the canvas, in line with the top bar. Where the window is tight, the size, loop and count chips step aside first, then "Saved" – never the name or the tools.
- **Dots round the canvas** – a sparse 24 px grid of faint dots on the pasteboard, so the canvas reads as the canvas. None in Preview.
- **Movement in the other kinds:** Character › **Movement** – None, Zoom or Drift, with Amount (1–20%) – a gentle zoom or drift inside each picture, each on its own phase, about 8 s a breath, a whole number of them in the loop so it stays loop-exact. Off by default; hidden where it can't work (pictures fitted inside their shapes). Slides keeps its own.
- **The play bar** is longer (300 px, less where the window is narrow), with a fine tick where each slide (or step) starts.
- **Guides are a margin and a grid:** Margin, Grid (cells across; rows divide the space evenly into near-square cells; 0 for none) and Snap. Columns, Rows and Gutter are gone.
- **What does nothing steps aside:** no corner handles on a piece that fills its frame (full bleed, cropped – its crop zoom does that), and no Position section for full bleed; Media fit and Behind the media only when shapes aren't the media's own shape; Fonts only when captions or overlay type are on; the crop hint says what dragging does there.
- Tests: `tests/segue_check.py` – 12 new (blend making a layer and the switch back, ticks, movement, the grid, no handles on a full-bleed slide, the project chip, the drag guard, the panel's lane, the dots, settings stepping aside, flat sheets) and 4 updated (a piece's detail, guides, a piece's undo with the blend, each kind's controls).

## 9 November 2026 – Segue 0.10: projects, the top bar, Additionals, a piece's copy

Steve, 8 Nov: "The ability to save and come back to a project is key. Build in now." 9 Nov: "move guides up to top right, along side the info / dark mode etc. keep the settings but ensure it feels refined. add zoom and undo up here too. Hide Captions, Overlay and Position in 'Additionals' at the bottom. no need for a radio button to repeat 'captions on' and 'overlay' then 'over the top' simplify this … Also add in ability to duplicate a layer in the media section. When you expand a media section, have it sit in a light grey box (not the key line) … the buttons and UI should then adapt to ensure visible – white or a very subtly darker tint. Move up and move down buttons can be smaller (just arrows in little key line boxes (or white boxes bottom right). always align to our set UI principles."

- **Projects.** What's open is always a project, saved in the browser as you work (a moment after each change – "Saving…", then "Saved" beside its name at the top of the panel). The name opens **Projects**: rename it, **New** (an empty one; the last stays in the list), **Duplicate**, **Save as file**, **Open file**, and every project kept in this browser with a small picture of its frame, how many pieces, its length and when it was last changed – click one to open it, × to remove it (Undo puts it back). A project holds the settings, the media in order with every piece's own settings, the background and overlay pictures, and the preset it came from. Opening one starts its own undo history.
- **The project as a file.** Save as file packs a project – its files too – into a `.segue` file (a plain zip: `project.json` and the files, stored as they are), to keep anywhere or open in another browser (Chrome and Safari keep their own storage). Open file, or dropping a `.segue` on the window, adds it as a new project and opens it; files already in the browser aren't stored twice; fonts of your own that it uses come with it.
- **Files are shared, and cleared when nothing uses them.** A copied piece or a copied project points at the same stored file; removing a piece or a project no longer deletes its file straight away (so Undo, and every other project, keep working); at start-up, any stored file that neither the open project nor any saved one uses is cleared.
- **The top bar, top right:** beside the size, the loop and the count – **Undo** and **Redo** (off when there's nothing to undo; the tooltip says what), **zoom** (− and +, and the value: click it for 100% – one canvas pixel a screen pixel – and again to fit; ⌘+, ⌘−, ⌘0; pinch or ⌘-scroll zooms where the pointer is; zoomed in, the stage scrolls), and **Guides** (the button shows and hides them, ⌘; too; its arrow opens their settings – Margin, Columns, Rows, Gutter, Snap to guides – in a small panel; changing one shows them). Guides have left Canvas. Alt-scroll over a piece still zooms the piece.
- **Additionals.** Captions, Overlay and the shapes' **Position** (from Shapes) sit at the foot of the panel under one quiet heading, shut until wanted – its summary says what's on. Captions and Overlay switch on and off by the **box beside their name**, in the section's head: on opens it, off shuts it. The "Captions" and "Over the top" rows are gone.
- **A piece's copy:** **Duplicate** at the foot of an open row (or ⌘D with the piece selected on the canvas) – a copy, settings and all, straight after it (after a slide's layers, so they stay on their slide; a layer's copy is another layer). One Undo takes it away.
- **An open row** stays in the soft grey of a closed one, with no keyline, so it reads as one box; inside it, fills turn white (a lighter grey in dark), segments and the way arrows sit a shade darker with the chosen part white. **Move up and Move down** are two small arrow buttons, bottom right, with Duplicate on the left.
- If Segue is open in another tab while the browser's storage is updated for projects, a note asks to close it.
- Tests: `tests/segue_check.py` – 10 new (a project saved as you work; rename, New and opening again; the file both ways; removing with Undo; clearing unused files; duplicating a piece; the head switches; undo and redo buttons; zoom; guides in the top bar) and 4 updated (the panel with Additionals; Canvas without Guides; Captions and Overlay without their on rows) – 146 of 146. `tests/segue_ui_check.py`: Additionals opened with the rest; the open row's grey and white controls; head switches left out of the generic sweep (they have their own check).

## 7 November 2026 – Segue 0.9: Rows, each column its own, a piece's detail in house order, builds; thin scrollbars on every tool

Steve, on 0.8: "A little more flex on the columns one – so left and right not just up and down. Ensure the examples I shared are achievable (isolation on parameters per row or column may be needed?) When you align with the examples, show me the settings so I can replicate." The blend in a piece's detail "does not seem to interact with the layer below"; hide titles "behind a dropdown or on off button … keep this clean and all about the image / motion in the frame"; "'Look' and 'Timing' should be more prominent than the features"; preset pictures "simplify … by group … the colours can be a little more unified … remove the red arrows"; "make the scroller on the UI thinner – actioned on all tools"; Presets still not appearing in his Safari. Then: "check through the backlog and wrap in anything outstanding … review the UI and functionality. Don't bolt on when it can be integrated intuitively."

- **Rows – an eighth kind,** beside Columns: strips of work running left and right on their own. Same controls as Columns (Rows 1–8, Move, Directions, Speeds, Offset, Lag, Keep drifting); Height (10–160%) instead of Width. The kind tiles are now two even rows of four.
- **Each column (or row) its own way and speed.** Directions: Alternate, All up, All down (All left, All right for Rows) or **Each its own**; Speeds: Same, Varied (drifting) or **Each its own**. Choosing Each its own starts from what the pattern was doing, so nothing jumps, and opens a list – **Each column** / **Each row** – with each one's way (two arrows) and speed (Still, 1× to 8×: times round a loop drifting, shapes a move stepping). Touching a row of the list makes that pattern your own, in one undo step. Drifting, the slowest moving strip sets the pace (Each shape) and the loop is as long as it needs to be to join up. Columns' **Width** and Rows' **Height** go to 160%, so the outer ones run off the edges as Steve's reference does.
- **The references, matched.** Steve's Columns recording measured 60, 82 and 139 px/s (1 : 1.37 : 2.3); Each its own at 3, 4 and 7 gives 1 : 1.33 : 2.33, and with Each shape 2.8 s and 3:2 pieces Segue's columns run at 60, 80 and 140 px/s at the recording's scale. **Masonry drift** now uses 3, 4 and 7 (Width 128%, Gap 10). Two new presets: **Rows side to side** (stepping, alternate, on the snap) and **Rows drift**.
- **A piece's detail, in the panel's own terms.** Its groups – Timing, Crop or Position, Look, Plays, Caption, and a layer's Layer – are now groups as the ladder has them: a rule, a bold title and a chevron, each remembered open or shut for every piece, a blue dot when shut with something changed inside. **Caption** starts shut (with a dot once it has words). In Slides, **Sits** comes first – whether a piece is a slide of its own or sits on the one before is what everything else follows from (0.7 had put it last).
- **Blend says what it blends with.** Steve's Multiply on a slide of its own was mixing with the background – correct, but invisible on a light ground. Once a piece blends, its Look says what with: "Over the background – set Sits to On the one before to blend it with that slide", or, for a layer, "Mixes with <the slide>, beneath it" (or Behind it).
- **Builds (backlog):** a layer can arrive on its own once its slide has landed – **Arrives**: With the slide, Fades in, Rises in, Grows in, Cuts in – **After** (0–8 s) and **Over** (0.1–2 s); it leaves with its slide. This is the deck-style "previous underneath" reading of Steve's 0.6 note.
- **Undo for a piece's own settings (backlog):** blend, opacity, Sits, order, fit, position, crop, In and Out, its time on screen, captions – each a step, the same setting within 0.8 s or one drag joined up, with what and whose in the toast. Dragging and scaling on the canvas undo too.
- **The arrow keys nudge the selected piece (backlog):** a px at a time, ten with Shift; a cropped piece moves its picture inside its frame.
- **Media drawn bigger than its own pixels says so (backlog):** its Media row reads "shown at 125%" (the most it's ever drawn at, across the loop, at the export's scale), with the size it would need in the tooltip.
- **The loop's length can be typed (backlog, from SOH Motion):** click "8.8 s loop" in the top bar and type 15 – every time in the loop (rests, moves, each shape, the pull back, lags, each slide's own time) is scaled to fit, in one undo step.
- **Preset drawings:** one small white canvas for every preset, in the interface's greys – the piece in focus dark, the rest light – and each kind drawn one way, so within a group only what tells the presets apart changes. No arrows.
- **Safari:** Presets list in Safari's engine at 16.4 and 26.6 (both run here, all 23 presets), so Steve's Safari differs in a way the engine doesn't show. Each preset row now draws on its own (one that fails can't stop the list), and if the list can't be seen 0.45 s after the sheet opens, a red note on the panel says so with what the browser reports – a list that's there but invisible throws no error, so before now nothing would have said.
- **Thin scrollbars on every tool** (`shared/kit.css`): 6 px, a soft grey thumb that darkens under the pointer, no track – in Chrome and Safari; Firefox keeps its own thin one. Tempo, Rubato and Tutti take it with no other change.
- Tests: `tests/segue_check.py` – 4 checks updated for the new panel (eight kinds, Columns' Speeds, the drawings, a piece's detail) and 15 new (Rows each way, Varied, 3 : 4 : 7 joining up, a held column, stepping two at a time, Width past 100%, the list appearing and one undo step, the presets, a build, a piece's undo and the blend note, nudging, the loop's length, the enlarged flag, the Presets note) – 136 of 136. `tests/segue_ui_check.py`: a Rows set-up with each its own, and the drag-to-reorder check shuts the open row first (a piece's detail in groups is taller than the panel's view) – 83 of 83. `tests/licence_check.py` 4 of 4. Every tool loads without errors in WebKit 16.4 (now run here as well as on GitHub's machines).

## 6 November 2026 – Segue 0.8: the Wall, drawings that show, and a tidier panel

Steve, after 0.7: "I think it's the essence and flex of the examples that are good. The ability to do similar with a similar quality, but the flex to alter columns, rows etc. … Continue to audit and refine against best practice and usability. Further additions you think would benefit, again without over bloating … Add in little diagrammatic shapes to help presets and other areas that would benefit showcasing a tool, whilst being selective."

- **Wall – a seventh kind.** A camera snapping across a wall of shapes, the columns and rows yours. It moves rigidly – everything together, nothing lagging, exactly the Snap that was measured – along a **Path**: **Across** (the way Direction says), **Diagonal**, **Stairs** (along, a quarter turn, again) or **Square** (round and back). Settings: **Columns** (1–8) and **Rows** (1–6) that fit the canvas (the wall carries on past every edge), **Offset** (every other column down part of a tile, like brickwork), **Move** (Step, Drift, Still), **Direction**, **Distance** (tiles a move, 1–4), then the usual Timing (Rest, Move time, or Each move for Drift) and Character (Feel, Keep drifting). Media run in reading order, a row after the last (one on from the columns, so no two rows ever line up exactly); the loop closes after as many moves as it takes the pattern to come round – a diagonal or stairs often fewer than the media, a square four – and brickwork with an odd number of media takes two laps, which the panel says. Drift along a path with corners is eased through them. Three presets: **Wall snap**, **Wall stairs**, **Brick wall**.
- **Drawings, where a drawing says it faster – and only there.** Every preset, yours too, now carries a small drawing of itself: its shapes where they sit, on its own ground (dark or light), with an arrow the way it moves (dashed when it never stops). Slides gets a three-frame picture under **Transition** – before, halfway, after (a cut has no halfway) – that follows the choice and the direction. The Wall gets a picture of its **route**. All are drawn from the settings, so none can disagree with what the tool does. Not added: pictures for ordinary sliders, where the number already says it.
- **The kind tiles** are four to a row and grouped: what a camera moves across (Slides, Line, Grid, Wall) above the kinds with a clock each (Columns, Frames, Float).
- **Audit, with fixes.** Every control has a name, no ids repeat, no errors on the page (checked on desktop and a 390 px phone, in every kind). Steppers (Columns, Rows, Across, Down, Distance) now start where the sliders do, with their labels level – they had been floating after the label, a different place on every row. The small round buttons (remove a piece) keep their look but get a finger-sized target on touch screens. The route picture reads at a glance (it was cramped at first).
- `tests/segue_check.py`: 121 checks (13 new) – the Wall's every route, direction and number of media joins up with or without offset, the moves each route needs, the Snap curve on the camera, rigid gaps in the rest and the throw, columns and offset, drift through a corner; the Wall's presets and the kind order; a drawing for every preset; the transition and route pictures; the brickwork note; steppers lined up. `tests/segue_ui_check.py`: two Wall set-ups added (stepping with offset, drifting on a square).
- Seen and left: `drawCrisp` rounds a picture's position to whole pixels when it is drawn at exactly its own size, so the settle at the end of a move would step by a pixel in that one case; any other size keeps its sub-pixel position. Not built: lag across a wall (the references are rigid), columns drifting in alternate directions inside a wall (Columns does that), a random-walk path (it couldn't promise to loop).

## 6 November 2026 – Segue 0.7: the Snap, and the panel looked at as a whole

Steve, with two iPhone screen recordings of a motion pack's mosaics: "Appreciate that things move in them, but more about the transitions of the elements. The snap, the fluidity. Can you bake this in? Whilst there, revisit the hi [UI] and ensure things are intuitive, logical and grouped properly. It's easy to bolt on without holistically checking things make sense. This should be a given."

- **Snap, measured not guessed.** Both recordings were taken apart frame by frame (the content runs at 30 Hz inside a 60 Hz recording; phase correlation on every changed frame, then a least-squares fit over six moves). The camera is rigid – everything moves as one, no lag, no blur, no overshoot – each move is a slow start, a fast throw across the middle and a long settle, and between moves it keeps drifting. Best fit to both: `cubic-bezier(.84, .11, .01, .98)`, about 0.9 s, 1% rms error. It is the new **Snap** feel, first in the list and the default for new work; saved settings and every existing preset keep the feel they had.
- **Snap along** and **Snap up** presets (Line, a row and a column): Lag 0 so it stays rigid, Keep drifting 12–15% so a rest is never dead, a 2.2–2.4 s rest, a 0.9 s move.
- **Feel is drawn.** Under the Feel menu, the curve it makes and what it is in words – six vague names are now something you can see. The pull back's feel is **Pull feel**, with its own curve.
- **The panel, regrouped.** The audit found controls where there happened to be room. Now: **Motion** is the kind and what moves, then three groups that mean the same in every kind – **Timing**, **Character** (Feel, Lag, Keep drifting; Slides' Movement), **After the last** (with **Pull back**, its settings, a group that appears only when you pull back). **Canvas** is Size, then a **Background** group (Colour and Image together, with clear Image fit and Image strength) and Guides. **Frame rate** moved to **Export**, where it belongs with the MP4 (and Export's 1×/2× is **Scale**, so it no longer clashes with the canvas's Size). **Captions** are behaviour first (Where, Sits, Align, Arrives, Over), then **Position and spacing** – the nudge and Between lines no longer hide in a drawer with the kerning – then each role's type, then **Kerning and accent**, then Fonts. **Overlay** puts the pad, margin and nudge together in **Position** (the old Nudge fold is gone), then **Blend and opacity**. A piece's detail goes **Timing, Position or Crop, Look, Plays, Caption**, with the rare **Layer** choice last (a layer's own detail opens with it). **Lag** is one word in Line, Columns and Frames (Columns' was Out of step); Shapes' fit is **Media fit**.
- `shared/UI.md` gets the rule these followed: look at the whole panel whenever something is added.
- `tests/segue_check.py`: 108 checks (14 new) – the Snap curve against the measurements, a Snap row moving rigidly, one shape's travel along the curve in time, Keep drifting, the loop closing, and the group order of every card, kind by kind, plus Export, Feel's curve, the Snap presets and a piece's detail. `tests/segue_ui_check.py`: still 83 – it drives every control generically, so it passed the regrouped panel unchanged (every control typed, clicked, dragged, reset and undone, in every kind).

## 6 November 2026 – Segue 0.6: layers, blends, a clip's In and Out, working on the canvas, guides

Steve: "better control over certain elements" – click an image and the timeline snaps to it; see clearly where a video starts and ends; hover the artboard and see the slide on the left; move and scale pieces on the artboard ("showing previous underneath"), video too; grids and margins; and, since he can't use After Effects, clips that interact with statics – scaling, cropping, blends (multiply), behind or in front. Segue only.

- **Layers (Slides):** a piece set to sit **On the one before** joins that slide rather than being its own: **In front** or **Behind** (behind shows where the slide is see-through or blended), **As it is** (fitted inside, at its own size) or **Fill the slide**, placed anywhere with Across, Up and down and Size (5–400%), and it arrives, moves (Zoom, Drift…) and leaves with its slide. In a frame (full bleed, In a shape) it's clipped to it; As it is lets it go anywhere. Its row sits in under its slide's; the top bar counts pieces and slides.
- **Blend and Opacity on every piece**, in every kind: Normal, Multiply, Screen, Overlay, Darken, Lighten, Difference – drawn straight onto what's beneath.
- **A clip's In and Out:** a bar the length of the clip with its frames along it, the part that plays lit – drag either end, or the lit part to slide both – with the frames at In and Out under it, chips for In, Out and length, and a tick following the clip while it's on the canvas. **Start at** and the new **End at** take typing; the clip loops between them. Whole clip uses In to Out.
- **The canvas:** hover a piece and it's outlined and its row in Media lights up (and the other way round); click it to select it – Media opens at its row; drag it (a cropped piece shows the rest of its picture faintly while you do); drag a corner to scale it. Opening a row takes the playhead to that piece and selects it. Click the empty canvas or press Esc to let go.
- **Guides** (Canvas › Guides): margin, columns, rows and gutter, and the centre – on the preview only, never in an export; whole pieces catch on them as you drag (hold Alt to place freely).
- `tests/segue_check.py`: 94 checks (12 new) – layers joining a slide, Multiply, Behind showing through, placing and sizing, opacity, moving with the slide, In and Out looping, a row taking the playhead to its piece, hover and click, scaling by a corner, catching on the centre (and Alt), guides only on the preview. `tests/segue_ui_check.py`: 83 of 83 (the Guides controls included).

## 6 November 2026 – the house kit on every tool: Tempo 0.12, Rubato 1.2, Tutti 6.2

Steve's review of Segue 0.5.2: blue dots with more room; no double rules; care over Presets (type, spacing, a picture where it helps; the chosen one's keyline was clipped) and Export (it jumped as rows came and went); more space and shorter lines; the Presets title as a section title and its groups as labels; Export's summary as chips – details as moments; no section numbers; then the same through every tool (not Decentish or Patch), tested – Tutti above all, as it's live – and the rules written down for future builds. Rules: `shared/UI.md` (rewritten as the house rules).

- **All four tools** (Segue from 0.5.3, below) now build with `shared/kit.css`: sections as white cards on a 4% grey panel (360 px, 280–480), titles Bold with no numbers or summaries, one rule per group, the label column, neutral greys, corners 12 / 10 / 8 / 6 / 4, Medium labels, the white choice that slides, keyline chips, black only for the main action, focus rings for the keyboard only.
- **The house slider in every tool** (`shared/core.js` for Tempo and Rubato, `tutti/frame.js` for Tutti): label beside the bar, value inside, drag by distance with Shift finer, a press that doesn't move jumps, a notch at the default; Tempo and Rubato's values can be typed. Each sets only its range's value and fires its own input event, so nothing a tool makes changes.
- **Tempo 0.12, Rubato 1.2:** choices that won't fit sit full width or as an even grid (never a menu – their tests press them); Rubato's stepper and More in house terms. Change dots and undo come to them next.
- **Tutti 6.2:** its rows, switches, buttons, choices, bands, Edges, Advanced and the Export sheet in house terms; exports unchanged (`tests/tutti_check.py` hashes against 6.1.1).
- Tests: see the handover.

## 6 November 2026 – Segue 0.5.3: Steve's notes on 0.5.2, and Safari

Steve: blue dots, not red, with more room either side; no double rules above titles; care over Presets (type, spacing, a picture where it helps; the chosen one's keyline was clipped) and Export (it jumped as rows came and went); more space and shorter lines; no section numbers; Export's summary as chips – details as moments. And in his Safari, Presets and Export still didn't work. Segue only – Tempo, Rubato and Tutti wait for Safari to be right.

- **Change dots blue** (`--k-dot`), centred in a wider change column, so there's room between a control and its dot and between the dot and the card's edge.
- **One rule per edge:** a group's line no longer doubles with its head's.
- **No section numbers;** titles line up with everything under them.
- **Presets sheet:** titled as a section (14 Bold), groups as labels (13 Medium) with one rule between; presets as names (a picture of the kind only among yours, which mix kinds; what each does in its tooltip); the chosen one white with its keyline inside, so a scrolling sheet can't clip it; "In use" as a tag.
- **Export sheet:** holds one height whatever the format (measured at its tallest on opening), so the choice you press stays under the pointer and Download stays put; what you'll get as chips – size, length, frame rate, Loops, the most it can weigh, the last one made.
- **More room:** 10 px between settings, 20 before a group, 16 inside a card, cards 10 apart; notes with a right margin for shorter lines.
- **Safari:** in Safari's engine (WebKit 27, run on GitHub's machines with `tests/webkit_probe.py`) both 0.5.2 and 0.5.3 list every preset and download PNG and GIF – so what fails is particular to Steve's Safari (its version or what it has saved). 0.5.3: sheets hold the card's body directly (no open-and-shut wrapper, as in 0.4); start-up runs in separate steps so one failing can't stop Presets or Export; saved presets from earlier versions are tidied as they're read (one without settings stopped the list); and anything that goes wrong shows as a red note at the top of the panel with the browser's name, to send back.
- Tests: `tests/segue_ui_check.py` 83 checks (Export holding still, chips, no numbers); `tests/segue_check.py` 82 of 82.

## 5 November 2026 – Segue 0.5.2: cards back, and one ladder of levels

Steve's review of 0.5: titles up a weight, labels more obvious, it still felt bitty; the panel a 4–5% grey, a touch wider; no summaries beside the section titles, numbers the size of the titles; quieter, neutral greys (the hover read warm); a considered use of rules and space; "we have definitely lost something with the loss of these cards as sections"; "a clear defined logic of category, sub parameter, sub sub". Segue only; rules in `shared/UI.md` (the ladder of levels).

- **Sections are cards again** – white on the panel's 4% grey, 8 px apart. Titles Bold, numbers the same size in grey, no summary line.
- **Four levels, each with one look:** section (card), group (hairline and Bold title), setting (one row: label column, control column), detail (inside or under its row).
- **One row grammar:** every setting's label sits in a fixed left column and its control to the right, so controls share a left edge – sliders included (their label now sits beside the bar, and dragging it drags the slider). Controls that need the width – choices that won't fit, tiles, lists, text boxes – take it with the label above.
- **Greys** neutral and quieter; corners step down with the levels (12, 10, 8, 6, 4); space on an 8 px step.
- **Panel** 360 px by default (was 300), up to 480.
- **No blue ring** after pressing a slider (it focused its hidden range – Safari showed the ring); focus rings now only when using the keyboard.
- Tests: `tests/segue_ui_check.py` 81 of 81 (weights and corners updated to the ladder, panel 280–480); `tests/segue_check.py` 82 of 82.

## 5 November 2026 – Segue 0.5.1: Presets and Export empty after an earlier Segue

Steve, in Safari: "export doesn't work. The presets have no presets in them." Not Safari – any browser that had used an earlier Segue. 0.5 hides a shut section's contents once it has closed; Presets and Export were sections early on, and a browser that remembered them as shut (`segue:collapsed`) opened their sheets with the contents still hidden. Sheets now always open in full. `tests/segue_ui_check.py`: 81 checks (1 new) – a browser with Presets, Export and others saved as shut.

## 5 November 2026 – Segue 0.5: the round 4 kit (UI stream)

Steve's picks from round 4: A's look, our frame (no right-hand inspector), keyline chips, rounded rectangles rather than lozenges with one corner logic, and the white choice tied to how things are picked. Tried on Segue first; the other tools follow once it's signed off. Nothing about what Segue makes has changed.

- **`shared/kit.css`** (new, Segue only for now): one corner logic – 12 px surfaces, 8 px controls, 6 px for what sits inside a control and for chips, round only for true dots; Aktiv Medium for titles, the chosen option and buttons, Regular for the rest (20 / 14 / 13 / 12 px); sections as hairlines with grey numbers; black only for Export and Download; no shadows. Rules in `shared/UI.md`.
- **The slider:** a grey bar with the label and value inside, a darker fill, a 3 px handle that splits into two ticks over the words, and a notch at the start value. Drag moves by distance (Shift finer, a catch at the start value), a click jumps, the value types, double-click resets, Shift + arrow steps by ten. Ranges through zero fill from zero.
- **Choices** white on grey, the white sliding to what you pick; a choice that won't fit the panel's width becomes a menu, and back when there's room (Size, Feel, After the last, Arrives).
- **Steppers** for small counts (Columns, Across, Down).
- **Keyline chips** with icons for quiet actions (Shuffle, Clear all, Reset, Replace, + Add); media, fonts and presets as grey rows with a grip, the open one white.
- **What's changed shows:** a red dot on every row that differs from the preset in use (or the default) – click it to put the row back; changed values in ink; a dot on a shut section, and **Reset** on an open one. A preset counts as edited only while something differs from it.
- **Undo:** ⌘Z / Ctrl+Z and ⇧⌘Z / Ctrl+Y for every setting, presets, section resets and removing files (the files come back too); a drag is one step. Removing something says so in the island, with Undo.
- **Motion:** three named curves (Snap, Smooth, Morph) and numbers that roll; sections open and shut smoothly. None with reduced motion.
- `window.segue.ui` (controls, undo, redo, base, moved) for tests.
- **Export bar:** a full-size GIF used to hold the page for 5–6 s at a time (it only let go every sixth frame), so the progress and Stop lagged; it now lets go every 50 ms or each frame, whichever is longer – the longest hold here is now under a second. Nothing about the file changes.
- `tests/segue_ui_check.py` (new): 80 checks – every control a person can reach (100 across 11 set-ups: sliders typed, clamped, clicked, dragged, Shift-dragged, stepped, reset by the dot and by double-click; steppers; choices and the white that follows; menus; switches; colours; fields), undo and redo, presets, media, pictures, fonts, Preview, the panel's width, light and dark, the island, the Export bar (every format, the files it saves, progress, Stop) and a phone. `QUICK=1` runs one set-up. Found and fixed on the way: slider values had stopped taking clicks, a drag from a slider's ? did nothing, the white choice lagged a growing sheet. `tests/segue_check.py`: 82 of 82, unchanged.

## 5 November 2026 – Segue 0.4.4: coloured type stays crisp in MP4, and a 2× size

Steve's 0.4.3 MP4: "hazy around edges on some, even when the source material is not" – magenta 22,41 on orange (Numeral 01 Colour) and green on pale grey. Segue only.

- **The cause:** H.264 keeps colour at half size each way (4:2:0). Where two colours meet with little difference in brightness, the edge is carried by the colour alone, and Segue made that half-size colour by simply averaging each 2 × 2 block – so the edge went soft and spread. The drawn frame was right (as crisp as a Lanczos resample of the source), and the encoder wasn't it: on Steve's iMac it keeps colour at 64 dB. Reproduced here with his clip: 8.0 levels RMS from the drawn frame.
- **Now:** where the colour changes, each colour sample is refined against what a player will rebuild from it, and each pixel's brightness is corrected halfway towards what brings the rebuilt colour closest to the drawn one; the stream's header now says the colour sits in the middle of each block, so players put it back there. 5.5 levels on his 22,41; flat colour is untouched (#F5F5F3 still exact). About 20 ms a frame more here.
- **Size: 1× or 2×** (Export, MP4 and PNG): the same layout drawn at twice the pixels each way – 2160 × 2700 for 4:5. Type and media are drawn finer, and the colour is as fine as a 1× file's pixels: 2.5 levels from the drawn frame when shown at 1080 wide. About 2.7× the time; Instagram shrinks it to 1080 wide. Steve's Mac encodes up to 3840 × 2160 and 2160 × 3840.
- `tests/segue_check.py`: 82 checks (3 new) – colour edges nearer the drawn frame (17.9 → 13.9 levels at the edges of a magenta-on-orange and green-on-grey card), the stream says centre, 2× PNG and MP4 at twice the pixels with the same picture.

## 5 November 2026 – Segue 0.4.3: crisp media, really – drawn on the pixel grid

Steve's MP4 from Chrome: "not as crisp as it could be", and only ~4 MB against an estimate of 300+. Measured on his iMac (Chrome 152, through the Claude app's browser) and here. Segue only.

- **The cause was the drawing, not the encoder.** 0.4.1 shrank each piece carefully, then drew the result at wherever the layout put it – x + 0.6 px, say – and the browser blurred it again to get it there; anything enlarged was stretched with a plain bilinear filter. Measured with fine type against a Lanczos resample: Card stack kept 55–65% of the edge detail, Phone swipe 63–73%, Push and drift 70–87%, Straight cuts with a 16:10 piece in 4:5 (enlarged 1.125×) 79%.
- **Now** each piece is resampled once, straight onto the pixel grid, with the fraction of a pixel built into that one step (so movement stays smooth): stepped down to within 2× (kept, for stills), drawn to its exact size and place, sharpened (half strength shrunk, a third enlarged) and copied on 1:1; the same size as its own pixels is copied straight, untouched. Card stack 91–92%, Phone swipe 83–86%, Push and drift 98%, Straight cuts 93%. Turned media keeps 0.4.1's path. Full-frame video costs about 90 ms a frame more on the test machine.
- **The encoder was fine:** on Steve's iMac, Chrome's hardware encoder held to 32 Mbps gives 52 dB on busy test footage, and a Segue export of promo-like clips came back 56–59 dB from the frames it drew – visually identical. Flat colour and type cost little to encode, so the file is small: the Export sheet now says "up to" the size, not "about".
- **Encoder test:** 0.4.2's test footage panned by whole pixels, which encoders predict almost for nothing; it now zooms and drifts by fractions of a pixel, so one that follows the bitrate shows it plainly (3.1× the bytes for 3× the bitrate, here).
- `tests/segue_check.py`: 79 checks (1 new) – fine type in a card at x + 0.6 px keeps 90% or more of a Lanczos resample's edge detail with no aliasing (0.4.2: 65%).

## 5 November 2026 – Segue 0.4.2: an MP4 encoder that follows Quality

Steve's three MP4s at Standard, High and Best all came out at 16.5 MB (Safari, Intel iMac): the encoder kept its own quality whatever it was asked for. Segue only.

- **Why:** Safari makes H.264 with WebKit's video-call encoder (libwebrtc on Apple's VideoToolbox), which settles its own quality rather than taking the bitrate as a target; Chrome's hardware encoder on a Mac does the same in variable mode (w3c/webcodecs#430). Not the source clips, and not Crisp scaling.
- **Segue tests the encoder first:** each setup the browser offers (hardware or software, constant or variable bitrate, then real-time) encodes a second of panning fine detail at the bitrate asked for and at a third of it, and the first whose file grows with the bitrate is used – if none does, the one that spends the most, and it says so. Each setup gets a few seconds (some Safari versions stall for good in quality mode), and an encoder that stalls mid-export stops it with a message rather than hanging.
- **In Safari** the Export sheet says so for MP4: Quality makes no difference there, and for the crispest MP4, export in Chrome. GIF and PNG come out the same in both.
- After an MP4 the toast gives the rate it came out at, so whether Quality took is plain; the console names the encoder.
- `tests/segue_check.py`: 78 checks (1 new) – the encoder picked is one whose file grows with the bitrate.

## 5 November 2026 – Segue 0.4.1: crisp exports

Steve's MP4 of Tempo promo clips wasn't as crisp as it should be. Two causes, both fixed. Segue only.

- **Crisp scaling** (Export, on by default): media scaled down – a 16:10 screen recording into a card is 2–5× smaller – was drawn in one go on the export canvas, which softens fine type at 2× and aliases it beyond (measured: 38 levels RMS from a Lanczos resample at 4.4×). Now it's halved step by step to within 2× of its size, drawn to size, then sharpened lightly (centre-weighted 3×3, half strength) – 16 from Lanczos at 4.4×, and 98% of Lanczos's edge detail at 2.3×, much as Photoshop's Bicubic Sharper. Stills are kept once made; video is done afresh each frame (~20 ms a frame). The paused preview shows it too.
- **MP4 Quality:** Standard, High (default), Best – 16, 32, 50 Mbps at 1080 × 1350 and 30 fps, scaled to the size and frame rate (0.4 held everything to 24 Mbps, where Apple's encoder behind Chrome on a Mac softens detail). The Export sheet gives the file's size before you make it. The encoder is also told the content is detail.
- What's left is H.264 itself: colour is kept at half resolution (4:2:0), so fine coloured type on a coloured ground is a touch softer than black on white – every MP4 player and Instagram expect it.
- `tests/segue_check.py`: 77 checks (2 new) – crisp scaling nearer a Lanczos resample than a plain draw, and the three bitrates.

## 5 November 2026 – Segue 0.4: literal names, a looser pull back, artwork you can drag, values you can type

Segue only.

- **Presets are named for what they do** (the musical names were one puzzle too many): Straight cuts, Slow fades, Push and drift, Open and zoom, Zoom through, Flick across, Spring up, Fade with caption (Slides); Card stack, Phone swipe, Carousel (Line); Rows up (Grid); Columns up and down, Masonry drift (Columns); Posters (Frames); Float with title (Float). Any earlier name in use carries over.
- **Pull back, less rigid:** **Stagger** – each shape settles into the grid a beat after the one before, nearest the focus first, and the ones fading up drift in from a little further out, so the grid gathers rather than arriving as one sheet (the furthest leave first on the way back in). **Float** – every shape drifts gently on its own path while they're pulled back. Both start from nothing, so the pull back still joins the steps exactly. With Feel (Inertia, Spring and the rest) beside them in the Pull back fold. On by default (40% and 30%); 0 for the old rigid move.
- **Grab the artwork:** drag a piece on the canvas to position it – where it's cropped (full bleed, or a shape it fills) the picture pans inside its frame, only the way it has to spare; shown as it is, the slide itself moves. Ctrl or Alt and scroll zooms it; double-click resets. The same values are in its row in Media – Crop (Across, Up and down, Zoom) or Position (Across, Up and down, Size), with Reset – and the row opens when you let go. It pauses the preview while you hold it.
- **Type a value:** click the number on any slider (or Tab to it and press Enter), type, Enter. Units are optional ("2.5 s", "80%"), it's kept to the slider's range but not rounded to its steps, and Escape leaves it as it was. Every slider in Segue, the media rows included. (A first step – the sliders themselves are for the house UI thread.)
- `tests/segue_check.py`: 75 checks (5 new) – typing a value, the pull back's stagger and float, dragging a full-bleed slide (pan, crop edge) and an as-it-is slide (moves it).

## 5 November 2026 – Segue 0.3: Slides, the showcase kind, and GIFs made for it

Built around Steve's showcase GIFs (usually made in Photoshop) and his zoom-through reference, measured frame by frame – "at the more extreme end", so with cleaner options below it. Segue only.

- **One is now Slides** – a slide at a time, with its own controls in Motion:
  - **Each slide:** **Full bleed** (fills the canvas, cropped to it – the Shapes card goes, as nothing in it applies), **As it is** (each keeps its own shape on the background – **Fit each**, or **True to scale** so a smaller piece shows smaller) or **In a shape** (as before).
  - **Transition**, simplest first: Cut, Fade, **Dip** (out to the background and up), **Wipe**, Push, Cover, **Open** (a window opens from the middle onto the next), Zoom, **Through** (the next comes up from a 12% card in the middle as this one carries on past – the reference, on its own fitted curve). Feel only shows for the ones that travel; Direction only when something does.
  - **On screen** and **Transition time** – the pacing.
  - **Movement** in every slide while it's on screen, running through the transitions so it never stops: Zoom in, Zoom out, Drift, **Parallax** (the frame one way, the picture the other), **Vary** (in, across, out, back), with an **Amount**. As it is moves the whole slide, so nothing of the work is cropped; full bleed and In a shape move the picture inside its frame.
  - **Per slide** (open a row in Media): its own time on screen, transition and movement – each says what it falls back to – and **Whole clip** for a video. Caption fields only show when captions are on.
  - A single slide just stays, its movement going in and back out, so it loops.
- **GIFs made for showcasing:** a frame that doesn't change isn't written again – the one before is held longer, as Photoshop's delays do – so a Semplice GIF of eight still slides is 0.85 MB at half size. A frame that changes in part writes only the rectangle that changed, the unchanged pixels inside it see-through. Flat colours come out exact (#F5F5F3 was 247, 247, 247). Optional **Dither**. Loops in the file is gone for GIF (a GIF loops for ever); a note says what movement costs; the file's size shows after each export.
- **Presets in our own names** – musical terms, like the tools – and grouped by kind. Five new showcase presets climb in tempo and set the export to GIF: **Semplice** (straight cuts, nothing moving), **Adagio** (slow dissolves, gentle movement), **Andante** (each piece at its own shape, pushed and drifting), **Allegro** (opening from the middle, zooming in), **Presto** (through, fast – the reference). Renamed: Card stack → Coda, Phone swipe → Canon, Carousel → Ostinato, Grid → Chorale, Columns → Counterpoint, Wall → Polyrhythm, Posters → Fermata, Milky Way → Nocturne, Deck → Staccato, Stack → Pizzicato, Fade → Dolce. A 0.2 name in use carries over.
- Fixes: in One/Slides, Zoom, Cover and Fade no longer leave the outgoing slide showing round the edge for a frame when the next doesn't cover it exactly; shapes that only touch the canvas edge aren't drawn.
- `tests/segue_check.py`: 70 checks (16 new) – the presets and their groups, Slides showing only what each choice needs, framings (bleed, fit each, true to scale), movement through transitions and per slide, own time on screen, a single slide, Through and Open, Slides looping exactly in every framing, GIF frames held (one per still slide, the loop's length exactly), exact flat colour, partial frames.

## 4 November 2026 – Segue 0.2: kinds of motion, lag and depth, over and under

Built from Steve's four screen recordings (phone swipe, columns, posters, Milky Way), measured frame by frame, and his notes on the panel. Segue only – nothing shared changed.

- **The panel follows the work:** Media, Canvas, Motion, Shapes, Captions, Overlay. Motion opens on six **kinds** as tiles – One, Line (a row or a column: Direction decides), Grid, Columns, Frames, Float – and shows only that kind's controls, always in the same order: how many, what moves and which way, timing, the feel, then its character. Columns and frame counts moved into Motion; Fonts moved into Captions.
- **Columns** (new): every column runs through all the media on its own – down, up, down (or all one way), drifting at its own speed (Varied: two, three and four laps in a loop twice as long, about the 1 : 1.4 : 2.3 of the reference) or stepping a shape at a time, each column a beat **out of step** with the last. Offset sets every other column down by part of a shape. "The media's own" shape gives each piece its own height – a wall.
- **Frames** (new): the frames stay put and the media changes inside them – push, cover, fade or cut, each frame a beat after the last. With as many frames as media nothing changes and video plays inside them: static posters with motion in them.
- **Float** (new): shapes scattered at three depths – nearer is bigger and faster, in proportion – drifting or stepping past. Depth, Spread and Shuffle.
- **Lag** (Line and Grid): each shape sets off a beat after the one ahead, so the gaps open as they move and close as they land – the phone reference sets off about 75 ms apart.
- **Keep drifting** (stepping kinds): everything keeps moving gently while it rests, and still meets each stop exactly.
- **Feels:** **Coast** (a short push, then a long glide in – fitted to the phone reference) and **Soft** (a gentle ease in and out). The pull back now eases with Soft, for smoother zooms out and in.
- **Background image** behind everything (fill or fit, strength), and **Overlay**: text (any font, size, tracking, leading, colour, case, *stars* and {#hex:} colours) or an image, placed on a 3 × 3 pad with a margin and a nudge, in Normal, Difference, Multiply or Screen, at any opacity – and in Float, among the shapes so the nearest pass in front of it. Presets set the overlay's look but never remove what you've put there.
- **Border:** a mount inside each shape, in its own colour, with its own inner corners (the posters' white border).
- **Presets:** Phone swipe, Columns, Wall, Posters and Milky Way join Card stack, Carousel, Deck, Stack, Fade and Grid. Each shows its kind in the list.
- Folds say what's set when shut (Border and edge, Position, Pull back, Nudge, Fonts).
- `tests/segue_check.py`: 54 checks (19 new) – each kind's controls, lag, keep drifting, columns' directions, speeds and timing, frames that never move, float depths, every new kind looping exactly, background, overlay in Difference, border, text placement, presets keeping the overlay, both images back after a reload.

## 4 November 2026 – Segue 0.1: framed loops for case studies

A new tool, internal for now (unlisted at /segue/). Images and video in; framed loops and stills out – the kind of thing brand identity packs do in After Effects, for showing decks, guides, screens and social posts in case studies. Built for Tempo's promo reel first.

- **Canvas:** 4:5, 9:16, 1:1, 16:9, 4:3 or any size; background colour; 24, 25, 30 or 60 fps.
- **Shapes** – the frames the media sits in: their ratio (the media's own, 16:10, 16:9, 4:5, 9:16, phone, A4 and more, or custom), size, gap, corners, fill or fit, a colour behind, an optional edge, and a nudge for the lot.
- **Layouts:** One (a shape at a time), Row, Column, Grid.
- **Moves:** One slides, stacks (the next over this one), fades, zooms or cuts – and each shape can arrive by its own move. Row, Column and Grid step a shape (or a row) at a time, or drift without stopping. Still holds everything while the video plays.
- **Feels:** Glide, Inertia (a flick that coasts to a stop), Spring (a touch past, then settles), Linear.
- **Loops:** always exact. After the last shape, carry on round, or **pull back** to show every shape in a grid and come back in to the first – one camera move, with shapes that aren't neighbours fading rather than flying across.
- **Captions,** with or without: under, above, on the shape, or fixed on the canvas; title, line and tags (chips), each with its own font (yours or built in), size, tracking, leading, colour and case. *Stars* colour words with the accent, {#hex:words} with any colour. The font's kerning on or off, plus your own kerning pairs. They arrive as they are, fading, rising or scrambling.
- **Media:** images and video, mixed; drag to reorder; each video's start point (to catch a transition); captions per shape. Kept in the browser, so it's all there next time.
- **Presets** that keep to the canvas size you've set and scale to it: Card stack, Carousel, Deck, Stack, Fade, Grid, and your own.
- **Exports:** MP4 (H.264, 1–3 loops), GIF (each frame its own colours), PNG of the frame on the stage.
- **True colour.** Segue converts every frame to video colours itself and labels the file to match, and it sets the range flag inside the H.264 stream to agree – Apple's encoder writes "full range" there, which is why Tempo's MP4s show #F5F5F3 as #E2E2E0 in ffmpeg-based players (Instagram among them). Video added to Segue that has the same mismatch (Tempo's promo MP4s up to 0.11.1) is put right as it comes in; "Lift washed-out colours" is there for anything else that looks lifted.
- `tests/segue_check.py` (35 checks).

## 29 October 2026 – Decentish 0.5: our own map, and the first live checks

**Decentish 0.5** – getting the raw data right. No changes to Rubato, Tempo or Tutti.
- **Our own copy of the map.** Every place Decentish can use in Greater Manchester (8,586 of them), rebuilt every Monday from OpenStreetMap by the *Decentish data* workflow and served in small area files. Inside Greater Manchester the page no longer asks the public map servers, which failed every request in the first live check (502s and minute-long timeouts). Monton now loads its places in under a tenth of a second. Outside Greater Manchester it still asks the servers. Each place records when it first appeared, which is how "new" will be spotted.
- **Live check.** *Actions › Decentish live check* runs the real page against the real services for eight places at three times, and lists what looks wrong. A map-service probe runs first.
- **The facts pack.** Everything a plan was built from, as plain data (`window.decentish.facts()`) – what the live check reads now, and what a writer will write from later.
- **Less weather and transport.** Weather only when it changes something (sunny, raining, cold, sit outside). Getting there in a few words ("Head into town – about 25 minutes in a taxi"); the way back only when it matters.
- **Fixes from real data:** Metrolink stops only (the Heaton Park heritage tramway's stops were counting); the Trafford Park line as it is on the map (Trafford Palazzo); parks must be over 2 hectares to be "a walk"; no "open all night" when the map simply doesn't say; "the Northern Quarter" rather than "City Centre"; "an 11-minute taxi".
- Map data and weather are credited at the foot of the page.
- **Found, not fixed:** only 16% of Greater Manchester's food and drink places have opening hours on OpenStreetMap (Bolton: 0 of 45 pubs and bars). Outside town and Didsbury the planner has very little it can safely use. Opening hours from Google are the next job – see the roadmap in `decentish/NOTES.md`.
- Tested: `tests/decentish_check.py`, 63 of 63, now through the same area-file path the live page uses; plans read against the real map data for Monton.

## 29 October 2026 – Tempo 0.11.1: Mac savers install for one user or all

- **The Mac screen saver engine is rebuilt** (WebViewScreenSaver 2.5 with one change): the saver finds its page inside itself, so it plays whether it's installed for one user or for all. Before, "this user only" gave a blank screen.
- **Mac read-mes updated:** install either way, where to find it on macOS Tahoe (Wallpaper › Screen Saver), and remove it by right-clicking it in that list.
- **Signing:** the private repo `tempo-savers` signs and notarises the savers with Steve's Developer ID, so they install with one click. The 12 on the site went through it on 29 October.

## 20 October 2026 – Tempo 0.11: Orbit and Tuner

Two new faces, picked by Steve from the six on the concept canvas (Tempo – type face concepts).

- **Orbit:** Rings' words run round each ring like a line of type set on a curve, a word space apart, letter by letter. Each ring turns until the word true now stands upright at twelve o'clock, so the hour, minute and second stack into one column down the middle – centred, or with their first letters in line. Same words, options and date rings as Rings (they're checked to say exactly the same). Position: size, space between rings, space in the middle, a mark at the top and a dot in the middle, both in the new accent colour.
- **Tuner:** the hours (in words), minutes and seconds as three scales sliding under a needle that stays still, like an old radio dial or a slide rule. Glide moves every scale all the time; Step jumps each to its mark with the Change card's feel. The label in the Now colour is the one whose stretch the needle is in (Ten until eleven o'clock). Position: size, space between scales, spread, the names Hour, Minute, Second, and a dot on the needle. Towards the edges: full strength or fade out; labels fade before they reach the end of a scale rather than being cut.
- **Accent colour** for Columns, Rings, Orbit and Tuner's themes (shown for Orbit and Tuner): Drawn and Paper red, Night yellow, Noon orange, Signal white. Themes saved before carry on; copying a theme to the other designs now takes the accent with it.
- Exports, presets and Open a file carry both; the screen saver is named Tempo Orbit or Tempo Tuner.

## 20 October 2026 – Tempo 0.10.2

- **Centre dot on its own:** its own size (it used to grow with the hands' widths) and always its own colour.
- **Ring:** its own colour (it used to share the hour marks'), and **Fill inside the ring** – a disc in its own colour, its own layer (Ring fill, at the back to start).
- **Every dial colour independent:** background, ring fill, minute, hour and quarter marks, ring, each hand, centre dot and fill each have their own row.
- Older designs open as they were: the centre dot keeps its size and colour, the ring its colour (checked frame for frame).
- Opening an older download now also resets the dial's 0.10 settings to how it drew, rather than keeping whatever was on screen.

## 19 October 2026 – Tempo 0.10.1

- **Sturdier start-up:** each card in the panel is built on its own, so if one ever fails the rest – Export and Presets included – still work, and a red note says what went wrong (click it to hide). Steve saw Export and Presets stop responding after 0.10; not reproduced here yet – this keeps them working and shows the cause.
- The dial's hand-length table moved earlier in the file, so the preset code can never reach it before it exists.

## 19 October 2026 – Tempo 0.10: the dial, element by element

- **Each hand on its own:** pick Hour, Minute or Second and set its reach, where it starts (at the centre, out from it as a floating bar, or behind it as a tail), width (now up to 250 – much thicker), corners (square to fully round, anything between), taper, or draw it as a dot – placed and sized freely. Each has its own opacity and blend.
- **Motion and trails, hand by hand:** a hand moves with the time or turns freely at its own speed (0 holds it still), so a dial can become pure form and colour. Trails: echoes of the hand fading behind it, or a sweep of colour – length, number of echoes and strength each set.
- **Custom marks:** minutes, hours and quarters set separately – shown or not, lines (from, to, weight) or dots (where, size), and whether a mark also sits under a bigger one. Custom starts from the marks you had, exactly.
- **Layers card:** every element – fill, marks, ring, each hand, centre dot – switched on or off and moved up or down. The fill's place now lives here.
- **Centre dot:** its own colour if you want it; the ring's position can be set too.
- **Nothing lost:** every earlier setting is still there (Ends became each hand's Corners). Designs made before draw exactly as they did – checked frame for frame across 55 dials.

## 16 October 2026 – Tempo 0.9.8

- **Each side its own margin** (Position card, for The time, In words and Stack): switch on Each side its own and set top, right, bottom and left separately. They start from the single margin; switch it off and the one margin rules again. Downloads and presets carry them.

## 15 October 2026 – Tempo 0.9.7

- **Space around the separator** (The time: Clock card; Stack: Setting card, under Optical spacing): the room either side of the comma, colon or stop, against the space between two figures – 100% by default (as between figures), down to 0% tight. Set once for the font, so the time never moves.
- **A leading 1** (same cards): In its cell (as before – the time never moves, but a 1 sits in from the edge) or On the edge (a leading 1 lines up with the margin; the time glides over when the hour does, at 10:00 and 20:00). Left-aligned only in The time.
- **Stack's date and year** use the font's own figures and kerning – they change once a day, so a 1 sits on its own ink (15 October lines up with 26).
- Stack's day now hangs exactly from the last figure's ink (it sat a hair to the right).

## 15 October 2026 – Tempo 0.9.6

- **Optical spacing** (on by default, in The time and Stack): fixed-width figures meant the font's kerning never reached the separator, so 7, left a hole and the comma hugged the next figure. Tempo now reads each glyph's shape and sets the separator by eye – optically centred between the figures either side, judged where the separator itself sits. The figures never move; only the separator settles as its neighbours change.
- **Figures never touch:** however tight the tracking, two figures keep a hair apart at every height (in Univers at −65, 44 used to join; the figures now stop at the tightest that clears every pair).
- **Stack:** where a figure meets a letter (30September) the join is spaced by eye too. Letters keep the font's own kerning.

## 15 October 2026 – Tempo 0.9.5

- **Colour picker, refined:** the wheel and brightness slider are gone. Now: the colour, RGB or CMYK sliders (each track shows where it'll take the colour, with the value beside it to type into), the hex (#abc works too), a dropper and your saved colours – on a plain panel rather than see-through.
- **Dropper everywhere:** in Chrome and Edge it picks from anywhere on screen; in other browsers it picks from the preview.
- CMYK is the plain screen conversion – handy for thinking in ink, not a print profile.

## 15 October 2026 – Tempo 0.9.4

- **Stack, closer leading:** lines now close up against the letters' actual shapes rather than their boxes – the tail of a y, the stem of a p – so the time sits right down on the day, and nothing touches.
- **Even spacing, rethought:** one regular step for every pair, set by caps and ascenders, and more only where a descender really hangs over the line below (September over the year on five lines). Before, one descender opened up every gap.
- **Tracking per line:** the time, the day, the date and month, and the year can each go a little tighter or looser than the overall tracking.
- Flush-right day: its spacing is now worked out where it actually sits.

## 15 October 2026 – Tempo 0.9.3

- **Stack, a new design** (Show → Stack), from Steve's Univers mock-up: the time on top, the day hanging from the time's last figure (a Swiss offset), the date run into the month, the year below – 08.03.49 / Wednesday / 30September / 26.
- **Nothing moves as the days change.** The block is sized and placed for the worst case – every day, every date of every month, every time – so its size, its corner and the time's position hold all year. Figures are set to one width so the time never shifts as it ticks.
- **As tight as it can go without touching.** Lines sit as close as they can with no ink meeting: each pair is checked glyph by glyph over everything they could ever show, so a descender can hang into the line below only where nothing is there. Line spacing (default 0.18 of a cap height between them) and Even spacing are in Setting.
- **Lines:** four as drawn, five (the month on its own line) or three (the year after the month); 24- or 12-hour, seconds on or off, the separator as a stop, colon, comma or space; Wednesday, Weds or Wed; September, Sept or Sep; the year as 26 or 2026; a leading zero on the date; a space between date and month.
- **Position:** latch to any corner or the centre, with size and margin. Drift moves Stack slowly away from its corner and never past the margin.
- **Colour:** five colours (background, time, day, date, year), Stack's own themes, and changing theme each hour as in the other designs. Change: roll (each changed character in its own window), fade or cut.
- **Univers Next Pro Light** is built into this internal version only, from the private fonts repo (Steve's licence). Any loaded font works too.

## 14 October 2026 – Tempo 0.9.2

- **Colour picker:** clicking any colour opens Tempo's own picker beside it – a colour wheel, brightness, the hex, a dropper (Chrome and Edge) and **saved colours**, kept for every design. + saves the colour in hand; × removes one.
- **Themes across designs:** Copy to the other designs puts a theme into The time, In words, the dial and Columns and Rings at once, its colours matched by role (background, ink, accent, soft). Each Colour card lists the themes made for the other designs under From your other designs – click one to bring it in.
- **Promo – several devices:** add as many device PNGs as you like (a 16:9 screen, a 4:5 crop for social …), switch each on or off; every export makes a set per device on, each at its own size and shape. Kept in this browser.
- **Promo – MP4 colour:** the browser used to convert frames to video colour its own way and label them loosely, so players showed them duller. Tempo now converts each frame itself (BT.709) and labels the file to match, with the sRGB tone curve; flat colours are set to the nearest code 8-bit video allows – #F5F5F3 plays back within one step in 255.
## 14 October 2026 – Tutti 6.1.1

A robustness pass on Export after a report that it wasn't working on the live site. It couldn't be reproduced afterwards (most likely a stale copy or a deploy in progress), but checking every path – Chromium, Firefox and WebKit (Safari's engine), on its own, framed (`?embed`) and full screen (`?app`) – turned up these, all fixed. Still exports (PNG, SVG) are byte for byte the same as 6.1.

- **Every save says so.** Save PNG, Save SVG and Save preset show "Saved Tutti_byENSEMBLE_….png" above the island; MP4 and GIF show it in the island. Before, a still save gave no sign at all, so a download the browser held back looked like Export doing nothing.
- **Recording puts the sheet away.** Starting a countdown or a recording closes the Export sheet; the island shows Get ready, the time and Stop, then Saved …, and Export comes back shut. Before, the sheet hid behind the recording and sprang open again by itself a few seconds after saving – a click on Export in that moment closed it instead.
- **GIF needs nothing from outside.** GIFs are made by the shared encoder (`shared/gif.js`, the one Rubato and Tempo use, put in by `build.py`) instead of gif.js fetched from cdnjs when Record was pressed – so no "GIF needs an internet connection", nothing from a third party. Frames that don't change are merged into one longer frame: a GIF of a still source went from about 4 MB to a few KB. The island counts up while it's made ("Making the GIF – 60%").
- **MP4 only where the browser can record video.** Where it can't (older Safari, without MediaRecorder), MP4 is greyed with a tooltip and GIF is the format, instead of "This browser can't record" after pressing Record.
- **Tracking in older Safari.** Browsers without canvas letter-spacing (Safari before 18.4) now space the letters too, placed one by one with the font's own kerning kept. Elsewhere tracking is drawn exactly as before.
- **The recording timer** has fixed-width figures, so the island no longer shifts every second and Stop stays put.
- **Downloads** go through one path that adds the link to the page for the click and keeps its address for a minute, as the shared core does.
- **Export's state** (counting down, recording, making a file) is a class on the island set by the script, not CSS reading the text of an inline style.

**Tests**
- `tests/tutti_check.py` – every part of Tutti on its own, framed and full screen: 84 of 84 in Chromium; still-export hashes identical to 6.1.
- `tests/xbrowser.py` – Export by what a person sees (the sheet's real height, Export showing), before and after a countdown, a recording and a GIF, in Chromium, Firefox and WebKit.

## 13 October 2026 – Tempo 0.9.1

- **Columns and Rings:** Tracking now works (their own, plus each font's from Fonts), a touch tighter to start, with Space between – the gap between columns and between rings is a word space that follows the tracking. Rings sit one space apart measured from the longest word on each, so the worst case is always one space and shorter words get more room. Rings can add the date: day, date, month and year, a ring each, outwards.
- **The dial's fill** has its own card under Face and sits in front of everything to start (or behind the hands, or behind the marks). It sweeps, moves in sections, or in fading sections – sixty for the minute and second hands, twelve for the hour.
- **Promo GIF rebuilt:** the same size and drawing as the stills (the device at its full 1920 × 1080; the screen at the MP4's size), the main colours kept exact – background, device, theme – so a still and its GIF swap in a gallery without a jump; each frame stores only what changed. **Real time:** stills now follow the moment shown too – the first still is that moment, the rest drawn from it – and every export uses the moment shown until Another moment picks a new one.
- **Promo (internal):** a still for every theme in the day (at least three); everything again inside a device – a transparent PNG you load once, its size and placing kept, on #F5F5F3 – as stills, GIF and MP4; Real time plays from a random moment; files are named Tempo_ScreenSaver_Ensemble_Design_Studio_<name>_<number>.

## 13 October 2026 – Tempo 0.9

**Colour**
- **Themes you can see.** The Colour card shows every theme as a tile in its own colours, built in and yours, with the one in use ringed and its colours always listed below – no more hunting in a fold. The same for The time, In words, the dial, and Columns and Rings.
- **Change any theme.** Change a colour of a built-in theme and it's kept as a copy among yours (My Noon), the built-in one untouched. Your themes save as you go, and can be renamed or deleted.
- **Every hour, your way.** Tick the themes to play through the day, in order, and say how long each lasts (1 to 12 hours). A strip shows the whole day; click an hour, or a theme, to see it in the preview and change it. The colours fade across over a second and a half when the hour turns.
- **Older downloads keep their colours.** A screen saver downloaded before 0.6 whose colours change every hour now opens with its themes, in order, ready to change (they were lost before, and the colour controls hidden).

**The time and In words**
- A figure rolling in is no longer cut flat at the bottom as it settles, Elastic's overshoot isn't clipped, and figures that stay glide to their new places. In words, descenders roll through whole.

**Columns and Rings** – two new ways to show the time, from Steve's mock-ups: the time and date as columns of words with today's on one line, or hours, minutes and seconds as rings of words – one ring each, or tens and units apart. Timeless Sans Medium when it's loaded; their own themes, starting white, black and warm grey. The mock-ups' wording was checked and corrected (Seventeen, not Seventeen Seven; Forty; Twenty Twenty Six; ordinals for dates).

**The dial**
- **Fill:** the face fills behind the hour, minute or second hand like a pie chart – filling then emptying, or starting empty each turn – with its reach, opacity, blend and colour.
- **Hands:** a weight for each, square or round ends, a dot or ring at the tip, a counterweight on the second hand, the centre dot's size, and opacity and blend (multiply, screen, overlay, difference).

**Export**
- **Download everything:** one zip named as the screen saver, with the Mac and Windows screen savers, the HTML file and one read-me – Made with Tempo by ENSEMBLE, how to install each, the web address and email.

**Promo (internal – comes out before Tempo goes public)**
- A Promo card: a sheet of each screen saver's settings and colours, three stills on three dates (one per colour change), and a seamless 5, 10 or 20-second loop through the hours (or round the clock) as GIF and MP4 – or all of them in one zip. Play the loop runs it in the preview; with Preview it fills the window.

## 10 October 2026 – the interface, refined (same versions: Tempo 0.8, Rubato 1.1, Tutti 6.1)

A refining pass on the system that went live on 9 October, with a glitch review of all three tools in light, dark, Preview, phone width and embedded. No tool does anything new; exports are unchanged.

**All three**
- **Light by default.** Dark only once someone chooses it with the button, then remembered (it no longer follows the computer).
- **No drop shadows anywhere.** Surfaces are told apart by hairlines and fills.
- **Preview slides the panel away.** A panel button top left brings it back over the work; a click on the work puts it away.
- **A click on the work only closes** an open sheet or panel – it no longer reaches the work too (it used to start Rubato's kerning).
- **Open sheets go almost solid**, so the work behind doesn't smudge their text.
- **Tooltips:** a control you've just pressed stays quiet until the pointer leaves it (Preview's tip used to pop up again under the pointer), and the button that opened a sheet doesn't put its tip over it.
- **Sliders:** the tick hides at either end of the track.
- **Segmented controls** that wrap share the last row's width, so no option is left on its own; one-column lists size to their labels.
- **Colour swatches** keep their hairline, so white on white still shows.
- **Phones:** the island runs along the bottom – view controls scroll sideways (the far end fades when there's more), Export stays at its right end, and Presets shrinks to an icon beside it. An open sheet takes the full width.
- **Embedded on the Ensemble site:** in an iframe, a tool shows as a framed object on the page's colour; `?app` in the URL keeps it edge to edge. Embed code for both Tutti pages is in `tutti/EMBED.md`.
- Sheets have their sections divided by hairlines; em dashes are en dashes throughout.

**Tutti 6.1**
- Export sheet rebuilt on the system: no bold, labelled Format and Countdown, a round tick for Ping-pong. PNG and SVG read **Save PNG** and **Save SVG**, so they read as actions, not a choice.
- Threshold edges use the system slider; an odd edge out takes the full row.
- Preview fills the window with the canvas; an empty canvas no longer shows as a blank box.
- The empty stage says "from the panel" on phones, where the panel is below.

**Rubato 1.1**
- Font rows: Remove is a small × with a tooltip, so long names have room.
- The image row's empty state wraps instead of running off.

**Tests**
- `tempo_check` 119 of 119, `rubato_features` 43 of 43, `rubato_regress` all 14 looks identical to 0.9, `split_check` 15 of 15, `licence_check` 4 of 4, `parity` all match.
- Tutti's PNG, SVG and canvas are byte for byte the same as 6.0.

## 9 October 2026 – one interface: Tempo 0.8, Rubato 1.1, Tutti 6.1

The UI stream's system on all three tools (`shared/UI.md`; the reasoning and mock-ups are at `/ui/review/`). Every control does what it did; it has only moved or been restyled.

**All three**
- **The work fits, then fills.** The work sits in the clear space beside the panel. **Preview** (the expanding arrows top right, or F) fills the window with it. The panel and controls stay where they are; Esc or F comes back.
- **A frosted panel floats on the left**, top to bottom. Its right edge drags (280–440 px). The header stacks: name and version, then By ENSEMBLE in grey.
- **Top right:** chips with the size and one fact ("1680 × 1050", "Your local time", "Demo face"), then Preview and light/dark. Light or dark follows the computer the first time, then is remembered.
- **The island**, bottom centre, holds what you do to the view, then **Export**, which grows into a sheet. Status ("Saved …") shows in the island.
- **Cards say what's set when shut** ("24-hour · Comma · Leading zero"), and folds inside cards do too. Most cards start shut, except the one for what you're working on. Chevrons replace + and –.
- **One of each control.**
  - The slider has its label and value inside the track. The fill carries the value, and the tick steps aside where it would cross the words.
  - Segmented controls sit in one row or an even grid.
  - Controls are 32 px high on a 15 px base (was 16.75).
  - Corners are 12, 6 and 4 px, or fully round.
  - Grey text is darker in light mode (4.8:1, was 3.3:1).
- **Tooltips on every control:** hover a row and its tip appears; the ? shows only on hover, or for touch and keyboards.

**Tempo 0.8**
- **Show** is in the island. **Export** is a sheet from the island. **Presets** has its own capsule bottom right, which names the preset open.
- Mixing in Fonts starts shut and says how the other fonts come in.
- The preview chip reads "1680 × 1050"; the full sentence is its tooltip.
- Inline styles moved into classes.

**Rubato 1.1**
- The transport is the island: Pause, scrub, Randomise and its options, Undo. **Export** and **Randomise's options** are sheets from the island. **Presets** (starting points and saved looks) has its own capsule.

**Tutti 6.1**
- On the shared tokens and components (`build.py` puts them in at build time, with `tutti/frame.css` and `tutti/frame.js`). Its exports are unchanged: PNG, SVG and the canvas checked byte for byte against 6.0.
- Cards fold and say what's set. Randomise, Random and Reset shapes are quiet buttons in their cards.
- Export (Still or Motion) is a sheet from the island. Recording shows in the island. Pause joins the island for a video.

**Tests**
- Updated for sheets: `tests/ui_helpers.py` opens the sheet a control is in, as a person would.
- Card lists no longer include Presets, Screensaver and Export.
- The chip check reads the tooltip.
- Mixing is opened before it's used.

Results:
- `tempo_check` 119 of 119.
- `rubato_features` 43 of 43.
- `rubato_regress` all 14 looks identical to 0.9.
- `split_check` 15 of 15.
- `parity`: frames and exports as before; panel results differ on purpose.

## 8 October 2026 – Tempo 0.7

**Tempo 0.7** – Timeless built in, and Lazaar Soft drawn properly.
- **Timeless Sans is Tempo's font.** It comes with Tempo – no loading needed – and is the core font the first time 0.7 opens, also for anyone who used Tempo before. Your own fonts and font packs work as always. On: Sans Regular (core), Sans Medium, Grotesk Medium, Semibold and Black; the variable font (every weight, italics, Grotesk to Sans) is listed, off. The Fonts card credits it: free from timeless.co, under the Timeless Free Font License.
- **Kept to its licence.** The licence forbids public repositories and servers, so the fonts are never in this repo or `docs/`. They're embedded inside Tempo's page only in a private build (`site/`) – see `LICENCES.md`, including the hosting decision still to make before the live site has them. `tests/licence_check.py` fails if any trace of them reaches the repo.
- **No more screen savers named after their font.** Unnamed exports are Tempo, Tempo Words or Tempo Dial (or the preset's name).
- **Fixed: parts of glyphs going missing** – Lazaar Soft's N, M, T, n, t, k, r, 4 and more looked clipped. The font is fine; the path data Tempo made from it wasn't. A coordinate a hair below zero ran two numbers together. Fixed in the shared font loader, so Rubato too. Re-export any screen saver made with Lazaar Soft.
- A licence or read-me inside a .zip of fonts no longer counts as a font it couldn't read.
- Tests: `tests/tempo_check.py` 119 of 119 (new: exported outlines draw exactly as the font does, glyph by glyph; fonts embedded in the page load once, as the core, with their credit, and never reach exports; export names); `tests/licence_check.py` 4 of 4.

**Rubato 1.0** – the path fix above (parts of some glyphs no longer go missing); nothing else.

## 8 October 2026 – Tempo 0.6

**Tempo 0.6** – presets: save a screen saver, come back to it, and open the ones you've downloaded.
- **Presets**, the first card. Save what's on screen with a name and it joins **Yours** as a live tile – the screen saver drawn as it plays, redrawn each minute. Click a tile to open it. The card says which one is open and whether it has **changed since saved**; **Save changes** keeps the changes, **Save as new** makes another (a name already used saves over it), **Download** saves that preset as a file, **Delete** asks twice.
- **Nothing lost.** Open a preset over work that isn't saved and **Back to what you had** brings it back – kept, even across a reload, until it's used or replaced. **Download all** saves every preset in one file; opening it brings them all back. Presets live in this browser, so download now and then.
- **A preset is the whole screen saver:** every setting for the time, the words and the dial, the export name, which fonts are on and which shuffle in, each font's tracking and your saved colour themes. Fonts are named, not tied to this browser, so a preset opens the same elsewhere once its fonts are loaded – and says which are missing if not.
- **Open a file** (or drop it on the page) brings back a screen saver you downloaded – the HTML, the Mac or Windows zip, or a `.scr` – ready to edit. Downloads from 0.6 carry their own preset (`edit` in the config); earlier ones are read back from their settings, so files from 0.2 to 0.5 open with everything they show (checked with real 0.4 downloads: the Lazaar look, and a clock with numerals mixed, HTML and Mac). A file that matches a preset you have opens that preset rather than a copy.
- **Built in:** presets listed in `tempo/presets.json` (the same form as a Download all file) show under **Built in** – where the twelve that ship will go. They open like yours; changes are saved as your own.
- Exports are named after the preset open, unless you type a name.
- Shared core: an optional `appDropFiles` hook lets an app take files dropped on the page before they go to Fonts (Rubato doesn't use it).
- Tests: `tests/tempo_check.py` 115 of 115 (new: save, change, save changes, open, the fonts' shuffle and tracking coming back, Back to what you had, reload, a download opened in another browser, pre-0.6 downloads for the words, the dial and the time, Mac, Windows and `.scr`, a non-Tempo file turned away, dropping a file, Delete twice, Download all and back, one preset's file, tiles drawn, built-in presets).

**Rubato 1.0** – unchanged.

## 7 October 2026 – Tempo 0.5

**Tempo 0.5** – a dial, a Noon colour theme, no more Looks.
- **As a dial**, a third option under Show, after Steve's two drawings: no type, only lines. **Marks:** Rays (running out from a space in the middle, hours and quarters standing out nearer the centre), Ticks (running in from the edge – minutes short, hours longer, quarters almost to the middle), Dots, or Hands only. **Detail:** minutes, hours or quarters. **Line weight** for the minute marks, the hours and quarters, and the hands, each on its own. An outer ring, tails, a centre dot.
- **How the hands move:** the second hand sweeps, ticks, or goes round in 58.5 seconds and waits at 12 for the minute, like a station clock; the minute hand glides or steps on the minute, and the hour hand follows it. A hand that jumps lands Snappy, Smooth or Elastic (springs past and settles), over a length you set. **Marks follow the second hand:** they light up in its colour as it passes – filling the minute, or fading behind it.
- **Colour:** Paper (the red-handed drawing), Dawn (cyan, apricot and pink hands, after the other), Noon, Night (white hands, a yellow second hand) and Signal, or your own colours for the background, the minute, hour and quarter marks and each hand. Change theme every hour works as it does for the time and the words. **Size** and **Drift** under Position.
- A dial carries no fonts: the export is small (about 70 KB), named **Tempo Dial** unless you type a name, and Fonts steps aside while the dial is showing.
- **Noon:** the pale grey, acid yellow and near-black of Steve's 16,00 grab – numerals yellow, the comma dark. The first theme for The time and what it opens in; in the words it replaces Acid (the time yellow, the rest dark). **Ultraviolet** has gone from both. Colours already chosen stay as they were.
- **Looks are gone** from In words – the panel is the settings themselves. Exports are named after the core font unless you type a name.
- Wording for anyone to use: Display faces is now **Other fonts**; Rotate themes every hour is **Change theme every hour**, as it is elsewhere; the page title takes an en dash, and the site's front page says Tempo does words and a dial too.
- A change made just before the page closes is saved (it used to wait 300 ms).
- Tests: `tests/tempo_check.py` 94 of 94 (new: the dial's cards, export, where the hands point for each way of moving – sweep, tick, elastic, stop at 12, step – every face and detail, trail, ring, weights, themes on the hour, the exported page drawing the same frame, Mac and Windows exports, settings remembered; Noon and no Ultraviolet; no Looks). `tests/parity.py` sets 0.8.1's colours before comparing Tempo's frames, since Tempo now opens in Noon.

**Rubato 1.0** – unchanged.

## 7 October 2026 – Tempo 0.4

**Tempo 0.4** – a font library, more ways to mix, words or figures part by part.
- **Font library.** Fonts can be switched on and off without removing them (off: kept in the list, out of the preview, the mixing and exports). Drop in a **.zip of fonts** and they all come in at once; a font already in the list (same family and style) is skipped, and so are a zip's Mac leftovers and old Mac fonts with no outlines – the toast says how many. A zip can carry `tempo-fonts.json` saying which fonts start on, which is the core, which shuffle in and each one's tracking. Fonts listed in `tempo/fonts/fonts.json` are **built in**: they show in the list, those marked on load the first time Tempo opens, the rest are one click away. Nothing is built in yet – everything in `docs/` is public, so only fonts cleared to publish go there.
- **Fonts card, tidier.** One row per font: name, Use as core, an on/off switch. Click the name for Shuffle in, its tracking and Remove. The list runs core first, then the fonts on, then those off.
- **Mixing:** fonts can come **In turn** (through the list in order) as well as **Shuffled**; a new way in, **A few at random**, with **How many** from the odd one to all – for the numerals of The time (the odd figure in a display face, or every one) and for the words. Per-numeral and per-part choices are as in 0.3.
- **Words or figures, part by part:** the time, seconds, date and year each in words or figures (“It is 11.47pm and fifty nine seconds on Wednesday the twenty eighth of October 2026”). **Say 0 as** oh or zero (“nine oh five”, “nine zero five”).
- **A Lazaar look**: the time, the day and the month in Lazaar, the rest in the core font. Looks can name fonts; a font that isn't switched on is replaced by Shuffle.
- **Panel:** The time or In words comes first. Folds inside the cards (Mixing, Words or figures, Spacing, Your colours) open and shut and remember it.
- Line spacing follows the core font whichever fonts come in, and capitals match the core font's height (as in 0.3).
- 0.3's settings carry over (numbers in figures become figures for every part).
- A pressed small button no longer loses its label under the pointer (shared stylesheet, so Rubato too).
- Tests: `tests/tempo_check.py` 80 of 80 (new: zip packs with duplicates and leftovers, a pack's settings, on and off, built-in fonts, in turn, a few at random, words or figures, zero, folds).

**Rubato 1.0** – no change to how it works, apart from the hover fix. **Shared core:** a style can be off (`off` saved with it, left out of the engine); `loadFiles()` reads a .zip and skips fonts already loaded; new optional hooks `appFontList`, `appFontsLoaded`, `appFontsRestored`. Rubato never switches a font off and has no hooks, so for Rubato the only differences are a .zip working and a font already loaded being skipped rather than added twice.

## 7 October 2026 – Tempo 0.3

**Tempo 0.3** – stands on its own, one Fonts card, fonts mixed into the time as well as the words.
- **Apart from Rubato.** Tempo keeps its own fonts (in its own browser store) and its own settings, and reads nothing of Rubato's. Gone: Saved looks, the Rubato text second line, Add Rubato motion, the Rubato image, and reading Rubato's settings. The first time 0.3 opens it copies the fonts loaded in Rubato, and anything an earlier version left only under Rubato's settings, so nothing goes missing – after that a font added in one doesn't appear in the other.
- **Show is The time or In words.** Mixed type is part of In words: with one font it's the plain In words, with more the other fonts mix in. The looks are Reference, Stack, Poster, Typewriter, Hours, Social, Latest and Medley – Night and Spotlight are gone.
- **Fonts, at the top, is one card.** Each font has **Use as core** (the font that carries the time and the sentence – what was the default style and Mixed type's base face), **Shuffle in** (what was "Use in style swaps"), and its own **Tracking**, which goes with that font wherever it's used – Lazaar can be opened up once and stays right in every look. The Tracking under Type and Clock tightens the core font on top of that. Under the list, **Mixing** holds what was the Typefaces card: how the other fonts come in, each part's font, when they change, a font for each word, little words staying in the core font, matching cap heights. The Highlight style option has gone – set the time's own font under Mixing instead.
- **The time: a font for each numeral.** Hours, minutes and seconds (tens and units) and the second line can each be the core font, a font of their own, or Shuffle; or the numerals that just changed come in another font; or one numeral at a time stands out. Cap heights match, fixed-width numerals stay fixed within each font, and the size holds whichever font comes in.
- **The preview takes the shape of the screen Tempo is open on.** The Laptop, Display and Portrait buttons have gone.
- Settings from 0.2 carry over: Mixed type opens as In words with its base face as the core and its parts as they were; In words with a highlight style sets the time in that font; plain In words stays plain; Saved looks opens on The time; a Rubato-text second line becomes none.
- Exports carry each numeral's and each part's font, each font's tracking, and name the core font. Files are named after the screen saver (“tempo-stack-screensaver.html”, “poppins-screensaver.html”).
- Tempo's type engine moved from `shared/engine.js` to `tempo/engine.js` (Rubato has had its own since 1.0). It learnt to set a character in another font, scaled to the core font's cap height, with each font's tracking. With one font it draws exactly as before.
- Tests: `tests/tempo_check.py` 67 of 67; `tests/split_check.py` now checks the two apps are kept apart, 15 of 15. `tests/parity.py` names the results that differ on purpose and why (Tempo's exports and panel); the clock frames and the exported engine's frames still match 0.8.1.

**Rubato 1.0** – no change to how it works. **Shared core:** each app now has its own font store and its own storage keys, with no fallback to Rubato's (`store()`, `fontStore()`), and an app can draw its own font-row controls (`appFontRow`). Rubato's store and keys are the same as before, so nothing moves for Rubato.

## 7 October 2026 – Tempo 0.2

**Tempo 0.2**
- New: **In words**, a third option under Show. The time is written out as a sentence and set Swiss-style – flush left, ragged right, tight leading: “It is eleven forty seven and fifty nine seconds on Wednesday the twenty eighth of October twenty twenty six”.
  - Always the time and date of the computer it's on, so a screen saver downloaded in New York shows New York's. Nothing is fetched; it works offline.
  - Looks: six starting points for the screen savers Ensemble ships – Reference, Stack, Poster, Night, Typewriter, Hours – each one click. Exports are named after the look (“Tempo Stack”) unless you type a name, so variants don't replace each other when installed.
  - Sentence: every part switches on and off – It is, time, seconds, day, date, month, year, full stop – and the grammar closes up around what's left (“It is nine forty in November”, “It is Tuesday the third of November”).
  - Typesetting: lines break only between phrases (“eleven forty seven”, “the twenty eighth”, “twenty twenty six” stay whole) and never end on “on”, “the”, “of”, “in” or “and”. A phrase too long for the line gives way after “It is” first, then between hours and minutes. A short last phrase pulls a neighbour down rather than sitting alone. Optical margin lines each line's ink up on the margin. Word spacing.
  - Layout: Paragraph, or Stacked (one phrase to a line). Size: set it, or Fit the screen – sized for the longest sentence the settings can make, so the type never changes size as the time does.
  - Type: sentence case, lower case or capitals; numbers in words or figures; highlight the time, the latest change, the time and date in their own colours, or nothing, optionally in another loaded style (a bold, say); line spacing, tracking and line length. Always one typeface and one size.
  - Tried and set aside for now: place, sunrise and sunset, and weather. A screen saver can't ask where it is, and Ensemble's variants must be right wherever they're installed. The working version is in commit `c0cc72c` for the planned website.
  - Change: Roll, Fade, Type or Cut; whole words or only the letters that changed; small reflows glide, bigger ones leave and arrive like a departure board. Play a change replays one in the preview.
  - Position and colour: align, vertical position, margin and drift; six starter themes (Apricot, from Steve’s reference, then Red, Paper, Night, Signal, Ultraviolet) or your own three colours; optional theme change on the hour.
  - Exports to HTML, Mac and Windows as the clock does. Every letter and figure the sentence can use is baked in.
- New: **Mixed type**, a fourth option under Show (the four now sit two by two). The time in words, carried by a plain base face (a Swiss grotesk), with display faces coming in and out of it. A first pass with options to try, for Steve to refine.
  - Typefaces card: the base face, then how the display faces come in – **Each part** (It is, time, seconds, day, date, month and year each set to the base face, a face of its own, or Shuffle), **Latest change** (whatever just changed arrives in a display face and goes back at the next change) or **One part at a time** (a single part featured, moving on each change, minute or hour).
  - Shuffle takes a new face when the part's words change, or every minute or hour, and never the same face twice running. Display faces are the styles ticked “Use in style swaps” in Fonts, apart from the base face.
  - Options: a face for each word; little words (on, the, of, in, and) stay in the base face; match cap heights, so every face's capitals stand as tall as the base face's. Tracking tightens the base face only – display faces keep their own spacing.
  - Highlight can colour the display faces. Fit leaves room for the widest display face a word could take, so the size still never changes.
  - Four looks to start: Social (after Steve's Summer Social posters: Acid grey and yellow, stacked, the time and the day shuffled), Latest, Spotlight and Medley. New Acid theme (#D5D7D6 and #F7FD70).
  - Exports to HTML, Mac and Windows with every face baked in. In words and clock exports carry nothing of it.
- Fixed: Laptop, Display and Portrait now move their highlight when clicked.
- Exports say Tempo, not Rubato: “Made with Tempo by Ensemble” in the read-mes, Tempo as the name when no font is loaded, `window.__TEMPO__` inside the page, and the Windows host’s about box and folder (`%LOCALAPPDATA%\Tempo Screen Savers`). The Windows host was rebuilt with zig 0.16.0, which rebuilds the 0.1 source byte for byte, so only the wording changed.
- Clock and Saved looks work and look exactly as before. `tests/parity.py` now maps Tempo 0.2’s intended changes back (renames, the new runtime inside exports, the rebuilt Windows host, the extra Show option) and then requires an exact match with 0.8.1. New `tests/tempo_check.py` covers 0.2: sentences at pinned moments, line breaks across a year of times, fit, optical margin, looks and export names, and the same export read in New York.
- A Windows screen saver installed from 0.1 keeps its files in `Rubato Screen Savers`. That folder can be deleted once a 0.2 export is installed.

**Rubato** – unchanged. **Shared core** – unchanged: Tempo adds its own settings from `tempo/app.js`.

## 7 October 2026 – Decentish 0.4

**Decentish 0.4** – plans laid out like a friend would, with the way there and back. No changes to Rubato, Tempo or Tutti.
- **The distance dial means something now.** On the doorstep: what's right here, in yards, nothing more than 12 minutes from your door. Nearby: somewhere past the doorstep, up to about two miles, with the distance in miles and how to get there (walk, or a taxi with the cost), and back towards home when there's nothing more out there. Further afield: town or another destination (Salford Quays, Chorlton, Didsbury…), by tram or taxi, there and back.
- **Getting about:** tram stops from the map and the Metrolink network in the page – which stop, which stop to, minutes, any change, the walk at each end, the last tram, and a taxi when the trams have stopped. Taxi minutes and rough cost. Nearest tram stop in the facts strip. All estimates – no live times yet.
- **The writing:** one sentence per stop, each relating to the last – next door, a few doors down, round the corner; "The Park shuts at half eleven, so then Pizza Monton, next door…"; "When you're hungry…"; "Finish at…". Then the way back, and one near home if the night allows. Plain voice for now, on purpose; openers, weather and sign-offs keep their three voices.
- **What counts as good:** real ale, own brewery, listed buildings, Wikipedia, free entry, beer gardens when the weather's right, chains marked down (hard for Blair), "the only one still serving", "open latest", and a picks list (`PICKS`) for places worth a line. No ratings yet.
- **Not just pubs:** parks while it's light and dry, galleries and museums, coffee, bowling, crazy golf, escape rooms, arcades and karaoke. Stops capped at 3, 4 and 5 by profile.
- It tries several first stops and keeps the best whole plan, so it doesn't strand you at a pub with nothing near it.
- Tested: `tests/decentish_check.py`, 60 of 60, all sources faked and the dice loaded (Monton Road's real hours; made-up places in Eccles, Worsley, town, the Quays and Chorlton; tram stops roughly where the real ones are). `tests/out/decentish.md` has every plan by When and by distance. Not tested: the real services from a phone, the bigger map query on a real signal, and whether the real map's tram stop names match the network list.

## 7 October 2026 – Decentish 0.3

**Decentish 0.3** – a distance dial, and a voice that flows. No changes to Rubato, Tempo or Tutti.
- **How far:** On the doorstep · Walking distance · Worth the trip (the only setting that goes into town). If nothing fits, it widens and says so before rolling to tomorrow.
- **The voice, rewritten:** plan steps are now clauses stitched into one sentence with each stop's own connectors, instead of a run of full stops. Three lines on screen: opener, plan paragraph (reason, plan, weather), sign-off. "A pint at MaltDog Monton first, 9 minutes away and open till eleven, then a curry at The Naz, just round the corner, and one for the road at The Park before it shuts at midnight."
- Small fixes to the words: no "an Italian at Eden Italian Restaurant", "scran" when the map doesn't say what's served, "the Northern Quarter".
- Tested: `tests/decentish_check.py`, 42 of 42, all sources faked. `tests/out/decentish.md` now also shows each scenario across the distance dial.

## 7 October 2026 – Decentish 0.2

**Decentish 0.2** – from a status report to a plan. No changes to Rubato, Tempo or Tutti.
- **When:** Now · Soon · Tomorrow. If nothing fits, it rolls forward to tomorrow and says why.
- **The dial is now three profiles**, not just three voices: Tony Blair on a culture trip (galleries by day, dinner and a glass of something by night, no takeaways), Three pints and a meal deal (pub, food, pub, on foot), Pissed-up uncle on a mad one (pubs, bars, clubs, into town in the evening, food after 23:00). Each picks different places, goes different distances and stops at a different time – so late at night it's no longer "bed" at every setting.
- **Stitched plans:** steps chained by time – open when you'd arrive, open long enough to be worth it – written as one paragraph, with last orders ("The Park's got 20 minutes left…"), the trip into town, and a weather line for the plan's hours.
- **Manchester focus:** Greater Manchester only for the full experience; outside it, the basics and a line saying so. From the suburbs it also looks in town (Piccadilly Gardens), about 30 minutes from Monton.
- Receipts at the foot: each step's time, place, distance and closing time. *Another plan* re-picks without fetching again.
- Tested: `tests/decentish_check.py`, 40 of 40, all sources faked (Monton Road's real hours, made-up town venues, the Northern Quarter, Barra, map down, no permission, bad postcode). Every line for every scenario, dial and When is written to `tests/out/decentish.md`. Not tested: the real services from a phone.

## 6 October 2026 – Decentish 0.1

**Decentish 0.1** – new, unlisted prototype at `/decentish/`. No changes to Rubato, Tempo or Tutti.
- Asks for your location (or a postcode), then pulls the time, the place name, the weather (with earlier today and tomorrow), sunset, and everything open within a 15-minute walk from OpenStreetMap, with its opening hours.
- Sorts the moment into busy, all shut, quiet or remote, and writes a few short lines and a verdict. A dial sets the voice, from Buttoned up to Pissed-up uncle on a mad one. The dial changes the words and the background colour; the facts strip at the foot never changes.
- Talks while it loads, in the dial's voice. A stopwatch shows how long each source took.
- Test switches for any postcode and time. Workings lists every place it found and why it's open or shut.
- One typeface: ABC Diatype Bold if it's installed on the device, Hanken Grotesk Bold otherwise.
- Tested: `tests/decentish_check.py`, 36 of 36, with every source faked (Monton Road as Google listed it on 6 October, a made-up remote pub on Barra, the map service down, location refused, a bad postcode). Not tested: the real services from a phone – that's what this version is for.
- `build.py` copies it into `docs/decentish/` after a syntax check.

## 6 October 2026 – Rubato 1.0

**Rubato 1.0** – lockups, physics, kerning, three new tricks and a calmer panel. Everything 0.9 could do still works and draws the same.

New
- **Blocks.** Up to four blocks of text, each with its own font and size, stacked as a lockup. Fit sizes the lockup to the frame; Fill width makes every line full width; Manual sets block 1's size. *Text › + Add block.* Sequence and Repeat stay single-block for now.
- **Physics.** *Pull apart* sends each block to a point in the frame – picked on a 3×3 pad, or Auto (each to its own corner) – holds, then lets the lockup snap back. Feel: Magnetic, Smooth or Elastic. *Personal space* keeps blocks from overlapping on the way. Hover the Physics card to see each block's point and space on the preview. Works on a single block too (it drifts to its point and back).
- **Kerning.** Hover between two letters on the preview for a caret, click to pick the pair, then ←/→ (10/1000 em), Shift for 50, Backspace to clear, Esc to finish – or the −/+ buttons on the stage. The type settles while you kern so you see true spacing. Kerning belongs to a block, applies wherever the pair appears in it, and is listed (and removable) in Text › Kerning.
- **Jitter** (Motion) – nervous, twitching type, with Glitch for whole-line jumps.
- **Assemble** (Motion) – letters scatter across the frame, fly in and lock into place, hold, then scatter again.
- **Scramble** (Variants › Swap) – letters cycle through random letters, numbers or symbols, decode into your text, hold, then scramble again.
- **Presets as the front door.** Twelve live tiles at the top of the panel, each playing your own word in your fonts and colours. Added Wave, Pulse, Jitter, Assemble and Scramble to the seven starting points (all still placeholders until Steve curates them).

Changed
- **Panel regrouped:** Presets, Fonts, Text, Layout, Motion, Variants, Physics, Colour, Export. Sequence's handover controls moved into Text, Repeat into Layout, Image into Colour, Loop length and seed into Motion.
- **Fewer sliders, nothing removed.** One kind of control per kind of value: steppers for counts, dials for angles (Tilt, Twist, Rotate, Spin, Sway), a two-handled slider for the variable-axis range, one In/Hold/Out bar instead of three sliders (Transitional, Assemble, Scramble, Physics), and a path pad for Rise + Drift (Fluid) and Jump + Shift (Snappy). Fine controls fold under *More* in Motion, Variants and Physics, and stay open or closed as you left them. Every control still resets on a double-click of its label.
- Randomise includes the new tricks and a Physics area (off by default), and keeps shared timings within the loop.
- Exports from Jitter and Assemble are named after the trick. Settings files are version 3 (they load in the same way; 0.9 ignores the new parts).

Under the hood
- Rubato has its own copy of the type engine (`rubato/engine.js`), so none of this reaches Tempo. The only change in `shared/` is Rubato's one-line description on the index page (`shared/home.html`); Tempo's build is byte-identical.
- 0.9 stays live at /rubato/0.9/ (from `archive/rubato-0.9.html`). It keeps its own settings (`rubato-0.9:…`), reading 1.0's the first time, so opening it never overwrites 1.0's blocks or kerning.

Tests
- New `tests/rubato_regress.py`: 14 looks covering every 0.9 feature, each compared with 0.9 at six points in the loop plus SVG and PNG exports – all byte-identical. A control case (kerning) proves the comparison can tell.
- New `tests/rubato_features.py`: 43 checks on everything above, including that every new trick and physics loop joins up seamlessly.
- `tests/split_check.py`: 13 of 13. One check updated, because Presets now sits above Fonts.
- `tests/parity.py` (against 0.8.1): every Tempo result matches. Rubato's intended differences: the panel read-out (regrouped), the tip count (92 → 110), and Randomise results (new modes and control order mean different random draws). One Tempo live-preview frame in t3 differed once and matched on two reruns – the reference varies on that frame too.
- Not tested: video recording (real time, unchanged code), Adobe Fonts (blocked in the test browser), real touch devices.

## 6 October 2026 – live on GitHub Pages

No app changes – Rubato 0.9, Tempo 0.1 and Tutti 6.0 as below.
- GitHub Pages is on, serving `docs/` from `main` at https://steviewaring-arch.github.io/ensemble-tools/.
- Rechecked from a fresh clone: `build.py` reproduces `docs/` exactly; `tests/parity.py` 87 of 87 byte-identical to 0.8.1; `tests/split_check.py` 13 of 13. `reference/rubato-0.8.1.html` matches the live v0.8.1 artifact byte for byte, and `tutti/index.html` (spot-checked) is Tutti 6.0 as uploaded, served unchanged.

## 6 October 2026 – repo set up

**Rubato 0.9** – Rubato 0.8.1's Studio tab as its own app.
- No changes to how anything works or what it exports. Proven against 0.8.1 by `tests/parity.py`.
- The Screensaver tab has moved to Tempo, so the Studio/Screensaver switch is gone.

**Tempo 0.1** – Rubato 0.8.1's Screensaver tab as its own app.
- Same controls, previews and exports (HTML, Mac `.saver`, Windows `.scr`) – the exported files are byte-for-byte what 0.8.1 makes.
- Reads Rubato's fonts, saved looks, texts and glyph picks from the same browser. Keeps its own settings under `tempo:` keys; the first time it opens it picks up any screen saver settings saved by Rubato 0.8.1.
- Wording that pointed to "the Studio tab" now points to Rubato (eight labels and tips).

**Tutti 6.0** – copied in unchanged.

**Shared core** – design tokens, components, type engine, font loading, control builders, tooltips, downloads and the GIF encoder now live in `shared/` and are built into each app by `build.py`.
