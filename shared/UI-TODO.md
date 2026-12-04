# UI stream – to do

## From the Segue stream – for the house (3 Dec)

- **One section open at a time, with a pin** (Segue 1.4.1, 1 Dec): opening a section shuts the others except pinned ones (a pin in each head, shown on hover); ⌘/Ctrl/Shift for one click keeps the rest open; a section with a switch folds by its name and the box switches it. In Segue's `frame.js` `card()` and `app.css` (`.pin`). To take to Tutti, Rubato and Tempo when the house is ready for it.
- **Room round the canvas** (found 3 Dec, Segue 1.5.1): at the fitted size in a 1440 × 900 window the canvas's corners sit under the zoom tools (top right) and the presets button (bottom right), so "just outside a corner turns" can't be reached there. Segue 1.5.1 adds a round turn handle just inside the top edge of what's selected (always reachable) and lets the stage pass on handle presses off the canvas – but a little pasteboard clear of the bars at the fitted size (the view's padding) would let the corners work as Figma's do. The view's padding is the house's, so it's left to this stream.
- **The drop line in a reordered list** (found 3 Dec, Segue 1.6): the house's `.media-list .slot.over::after` sits just *outside* the row (`top:-4px`), so anything that clips a row's paint hides it – Segue's `content-visibility:auto` on rows (1.4, for long lists) did, and Steve never saw where a row would land. Segue now draws the row it hangs on whole (`.slot.over{content-visibility:visible}`) and adds `.below` (`top:auto;bottom:-4px`) for a row landing after the one it's over, both in `segue/app.css` and declared in `shared/one-tool.md`. If another tool's list is ever dragged to reorder, both belong beside the house rule.
- **Segue 1.8 (4 Dec), for the house to know about**: (1) **A seg inside a Media row was all white** – Segue's `.media-list .slot.open>.slot-det .pill.small:not(.icon){background:var(--det-ctl)}` out-specified the house's `.seg>.pill.small{background:transparent}`, so every option read as picked (Steve: "all feel too similar"). Fixed in Segue (seg pills in rows bare again); worth a house rule that nothing outside `.seg` paints a seg's buttons. (2) **The sticky section name** (1.7) now sticks at `top:-20px` with no shadow – the shadow painted the 20px above every name, over the foot of the card before it. If sticky names come to the house, this is the shape. (3) **Segs take `off`** like ranges and toggles (greyed, the buttons disabled, the row's tip saying why) – Segue's `addSeg`; `shared/core.js`'s has no `off` yet. (4) **Bottom line at set widths** (Segue's `layoutUI`, `.app.eq-bar`): Presets' tab is its menu's width (≤ 340) and the menu opens at it, overriding the house's `.pcap.open{min-width:340px}` there. If Steve likes it, Rubato and Tempo's Presets could do the same. (5) **Steve asked for a "(?)"** for the Media list's how-to; with `html.row-tips` the house shows none, so it's a row tip on the Add row – a visible "?" would be a house change. (6) `tests/corner_check.py` turns Segue's Overlay text on before reading (Captions are in the locker, and their Fonts and kerning moved into an Overlay that's off by default): 2,634 elements read, 0 strays.
- **Segue 1.7 (4 Dec), for the house to know about**: (1) Segue has a timeline strip of its own across the stage over the bottom line (`#timeline`), so its `.view` stops `--h-isl` + a gap higher, and the play bar no longer holds the scrub (the house's `#scrub` width rules no longer reach it). (2) An open section's name is sticky at the top of Segue's panel (`.panel .card:not(.collapsed)>h2`, with a `box-shadow` in `--k-panel` over the panel's 20px top padding, and `scroll-padding-top:72px` on `.scroll`) – Steve kept losing which section he was in; if it suits every tool it belongs in the house, and the spacing between sections is still the house's call. (3) `.layer-sw{margin-bottom:12px}` is gone from `house.css`: it only ever served Segue's Layer on above switch, which 1.7 replaced with a choice. (4) A see-through canvas over Segue's stage (`.keyline`, z-index 1) draws a picture's outline past the artboard.

## The 25 November rollout (Steve's five steps, one at a time, each tested before it goes live)

1. **The house check, widened** – done, and widened again to everything behind a click. 2. Tutti: break up Fine tuning – done. 3. Tempo onto the house style – the picker is on the house looks (0.18.4); change dots, Reset and undo still to come. 4. Rubato: menus, one "Stretch", change dots, kerning by drag, an audit. 5. Tutti: row notes instead of "?", and the house colour picker.

### Done 25 Nov – the component page, at /ui/kit/

Every house part on one screen, built from `shared/tokens.css`, `components.css` and `kit.css` – the same files the tools load, in the same order – so it cannot drift into a parallel truth. `ui/kit/body.html` is the only hand-written part; `ui/kit/make.py` runs from `build.py` after the tools. **`tests/corner_check.py` reads it as a fifth tool**, which is the point: a component only gets checked when a panel happens to show it, and the wrapped choice group that sat at 17px for weeks appears in two panels out of four.

**The inventory it generates is the refactor queue.** 424 classes in all: **191 are the house's**, and **238 belong to one tool** – Segue 75, Tutti 58, Tempo 55, Rubato 41. Those are the components that cannot be refined from the kit. Of the 238, 209 are visibly in the markup and 29 are not, which is a dead-code list worth a look rather than proof.

Two cautions, learned the hard way building it:
- A specimen that does not match the real markup gives false confidence. The first draft wrote the stepper's – and + as text where the tools use SVG icons, and duly "found" a type stray that was mine.
- The "seen in the markup" column reads class attributes and the `el(tag, class)` helpers. Rubato and Tempo build most of their DOM through those helpers, so before it knew about them it called 142 live classes dead.

### Done 26 Nov – one colour picker (Segue 1.3.6, Tutti 6.7.4, Rubato 1.4.4, Tempo 0.21)

Last of the four, and the only one that ends a duplication rather than tidying one.

On Tuesday step 3 asked for the house picker in Tempo and I refused: Tempo's had RGB **and** CMYK
and 48 deliberately saved colours against the house one's RGB and 16 automatic recents, so the
swap would have deleted both from the one tool whose whole subject is colour. The answer was never
to swap but to merge.

`shared/colour.js` gains a **CMYK mode** on a house seg, remembered across sessions - the
conversion is Tempo's own, brought over unchanged, a way of thinking in ink rather than a print
profile - and a **saved-colour library**, `+` to keep one and `×` to forget it. Deliberate, as
against "In use", which is only what the page happens to be using at the time.

So the house picker is a **superset**, not a compromise: everything Tempo's had, plus the shade
field and the In use row Tempo's never did. Nothing was lost, which is what made merging the right
answer and swapping the wrong one.

**The library is the house's, not a tool's.** `ens:swatches` on the origin, so a palette built in
Tempo is there in Tutti. Anyone's existing Tempo colours carry over the first time they open it -
planted a Tempo-era library and watched the migration rather than trusting it.

Tempo drops its own: **70 lines of JS and 3.4KB of CSS**, and `picker=False` out of `build.py`
with it. Both pickers attached the same way - a capture-phase click on `input[type=color]` - so
removing Tempo's lets the house one take over with no wiring at all.

**What the failing check turned out to be.** Tempo's suite went red on "a saved colour is kept",
and it took four runs to find, every one of them worth it. Not quota (6KB used, writes fine). Not
the handler. The **dropper swallows the next real click for 400ms**, on purpose, so that picking a
colour does not also press whatever sits under the pointer - and the check clicked Save at about
that boundary. It passed every way I tried it by hand because a synthetic `.click()` goes around
the real click path entirely. The guard is right and the test now waits it out, with the reason
written beside it. Loosening the assertion instead would have left a real 400ms deaf spot after
the dropper unrecorded.

That closes the four. What is left on the list is the big one: **238 components still belong to a
single tool** against 191 in the kit, so more than half still cannot be refined from one place.

### Done 26 Nov – one stepper (Tutti 6.7.3, Rubato 1.4.3)

Third of the four. A count you step through was built **three** ways across four tools: Segue's
`.stp-g` with SVG icons, Tutti's `.steps` with a text `–`, Rubato's `.st-box`/`.st-btn` with a text
`−`. Tempo has none. Steve took the recommendation: Segue's.

What made it worth doing is not the markup but what sat behind it - **the kit held two further
blocks of CSS whose only job was to drag the other two back toward the house**: three rules
patching Tutti's `.steps` and four patching Rubato's `.st-box`. Rules written to make a thing that
is not the house part look like the house part. Both tools are on `.stp-g` now and all of that is
gone: 7 rules out of the kit, the `.steps` block out of Tutti's frame, 640 bytes out of Rubato's
app.css.

**The kit never said how big a stepper's number is**, so each tool inherited whatever its own
`.val` rule happened to be - Segue 15px, Rubato 15px once its own rule went, Tutti 13px from a
blanket `.val{font-size:13px}` in its frame. Measured Segue first, since it is the model: 15px
across its 17 steppers. The kit says it once now, and all 28 steppers in the three tools come out
identical - 30px box, 8px corner, 15px number, 26px buttons at 6px, icons.

A glyph takes its weight and size from the typeface, which is how `.st-btn` was sitting at 14px
and off the scale while looking roughly right. An icon does not, which is the reason the house
stepper uses one - written into `UI.md` so the next one does not start with a `+`.

### Done 26 Nov – one declaration per token, one material for anything that opens

Steve, 26 Nov: "Goal is to streamline moving forward." Four places where the kit disagreed with
itself were put to him; these are the first two.

**Nine tokens were declared twice, with different values.** `tokens.css` and `kit.css` both set
them, and the kit loads last in every tool, so the kit's value has always won and the ones in
`tokens.css` were dead - but anyone reading that file would believe body text is 14px when it is
13px, or that the panel is 300px when it is 360px:

| | tokens.css said | the kit says |
|---|---|---|
| `--fs-body` | 14px | **13px** |
| `--fs-title` | 16px | **15px** |
| `--fs-mark`, `--fs-by` | 22px | **20px** |
| `--h-ctl` | 32px | **30px** |
| `--h-sm` | 26px | **24px** |
| `--r-card` | 6px | **8px** |
| `--r-inner` | 4px | **6px** |
| `--pw` | 300px | **360px** |

The dead ones are gone and each token is declared once. No visual change, by construction - the
kit's values were already the live ones. Checked first that every tool page loads the kit and that
Decentish uses none of these, so nothing was left without a value.

**One material for anything that opens** (Steve: flat). There were two: `.pop`, flat with the card
colour and a hairline, in all four tools; and the colour picker, frosted with a 24px blur and a
lift. Same job, two looks. The picker - the house one and Tempo's - now takes `.pop`'s material,
and the rule is written into `UI.md` so it cannot drift back.

The one place blur survives is **the note** (`.notice`), the line that says something finished
while you were working elsewhere. It is not anchored to anything and it goes by itself, so it
stays frosted to be legible wherever it lands over the work. Named in `UI.md` as the single
exception, so anything else reaching for blur is drifting rather than following.

Still to come from the same list: one stepper (three of them across four tools - Segue's SVG
icons win), and one colour picker (CMYK and saved colours into the house one, then Tempo adopts
it and its own goes).

### Done 26 Nov – undo across the house, and a correction (Rubato 1.4.1, Tempo 0.20)

**First, a correction.** I said last night that Tutti had none of the change column and would need
its own pass. Wrong: Tutti has had the whole thing for some time, in its own `frame.js` - `CTL`,
`c.moved(p)`, dots on rows, cards and group heads, a `shown()` guard for rows that are off screen,
and `restore()` for putting back. 55 dots and 5 section Resets, all working. I read "Tutti does not
load shared/core.js", which is true, and concluded it had nothing, which did not follow. Measured
before building this time, which is how it was caught.

So an audit of all four, run rather than remembered:

| | dots | section Resets | Undo button | ⌘Z |
|---|---|---|---|---|
| Segue | 161 | 8 | yes | yes |
| Tutti | 55 | 5 | yes | yes |
| Rubato | 102 | 9 | yes | **no** |
| Tempo | 291 | 25 | **no** | **no** |

**Rubato's undo was wired but deaf.** The buttons went in with 1.3 and `undoStack`, `putState()`
and `paintHistory()` were all there and correct - but `pushUndo()` was only ever called for the
chunky things: loading a preset, adding or removing a block, resetting kerning, randomising the
seed. Moving a setting recorded nothing, so the Undo button sat disabled however much you changed,
and there was no ⌘Z handler anywhere in the tool.

**So undo went in the shared layer too**, beside the change column in `shared/core-end.js`, because
`set()` is the one funnel both tools pass through. A settled change is one step: a drag is one step
and not forty, because the state is held as it was before the drag and only filed once it stops.
Rubato keeps its own stack and buttons and this feeds those rather than standing a second stack
beside them; Tempo had neither, so it gets the stack here, the house Undo and Redo buttons copied
from Rubato's top bar, and `appRestore()` to say how a state is put back - writing the keys is not
enough there, the screensaver has to be told or the canvas keeps what it had.

Both now: ⌘Z, ⇧⌘Z, the buttons, and three settled changes undo as three steps with every control
back where it was - 115 of them in Tempo, 40 in Rubato, checked one by one.

**Found on the way: Tempo's state and its panel do not agree.** The undo sweep failed inside
Tempo's suite and nowhere else - three Words rows were put back correctly, but eight Dial rows
ended up a step from where they began. Not the undo. Tempo keeps raw arithmetic in `S` while a
range input clamps to its own `step`, so the two drift apart on their own:

    ssDialKMFrom:  S=0.8200000000000001   panel=0.82
    ssDialKHFrom:  S=0.45999999999999996  panel=0.46
    ssDialKQFrom:  S=0.10000000000000009  panel=0.1
    ssDialCentreR: S=13.2                 panel=13

Undo restores the state it saved, the panel re-syncs to it, and the dial rows whose At and Size
derive from those From values land on a different step. So the fault is the rounding, not the
undo, and it wants fixing where the value is set in Tempo rather than papered over in the shared
layer - a slider that reads 0.82 should hold 0.82. Until then it is visible rather than hidden:
the check asserts what a step promises - the rows that step changed come back - and reports any
other row that moved in its detail instead of failing on it.

**A test that lied, worth remembering.** I first checked undo by comparing the canvas before and
after. It said the canvas never came back - in both tools, including Rubato, whose restore path was
already proven. Both canvases animate, so two snapshots never match and the test could only ever
fail. Reading every control instead is deterministic, and that is what went into the suites.

### Done 25 Nov – the change column in Rubato and Tempo (Rubato 1.4, Tempo 0.19)

The one house part three tools out of four still lacked. Segue has had it since 1.0: a blue dot on
any row that has moved from where it started, click it to put that row back, and a Reset in a
section's head while anything inside it has moved.

**One layer, not two.** Rubato and Tempo both load `shared/core.js`, so it went in
`shared/core-end.js`, which runs after each tool's own files and so can see the rows they built.
Two copies of a house part is how they drifted in the first place. The kit already drew all of it -
`.chg` on a row shows its dot, and `.card.chg:not(.collapsed)>h2>.reset` shows a section's Reset by
itself - so nothing here styles anything; it is wiring.

**Where a setting started** is the tool's to say, through `appBaseline()`. Rubato's is its
defaults, so it says nothing and `D` stands. Tempo's is the preset that is open, kept in
`localStorage` beside `ACTIVE` so it survives a reload - without that, opening a preset and coming
back tomorrow would light up every row in the panel.

Four things this turned up, all now in the code with the reason beside them:
- **A dragged slider never lit.** `addRange` sets silently while you drag and only refreshes what
  is visible, so hanging the repaint off `refreshAll()` missed every drag. It hangs off `set()`.
- **A group could never go dark again.** Asking the DOM whether a group holds anything changed
  (`f.querySelector('.chg')`) finds the group's own head, which carries `.chg` too. It asks the
  rows now, like Segue does.
- **A row you cannot see was lighting a whole section.** Tempo boots with a ring fill colour that
  differs from the default, on a row you only see once the ring fill is switched on - so the Colour
  section sat lit for something nobody could see or put back. Segue's `shownIn` test is ported: a
  hidden row does not roll up, and a section's Reset only puts back what is on screen.
- **`paintChanges` is hoisted and its data is not.** `set()` runs while a tool is still building
  its rows, so the paint has to be a no-op until the layer exists. The guard is a `var`, because
  `let` and `const` throw from the dead zone rather than reading as undefined - the one place in
  this codebase where `var` is the right word.

**Still open after this.** Tutti has its own frame and does not load `shared/core.js`, so it has
none of this yet - that is the next step, and it is the live public one, so it wants its own pass.
Tempo has no undo at all (Rubato's ⌘Z and top-bar buttons have been there since 1.3), so the
"click the dot to put it back" is not yet undoable there. And for anyone who already has a preset
open in Tempo, the baseline is written the next time they open one; until then their dots read
against the defaults.

### Done 25 Nov – mobile tidied, the pre-kit leftovers cleared, and a bench to judge the kit on

Steve, 25 Nov: "mobile has not been a priority, this is a bit of a mess – padding off (too thin on
right hand side), then '?' scattered and misaligned … it still needs to look and feel right
regardless."

Three causes, all in the kit, none of them Tutti's:
- **The right edge had no padding.** `.scroll` carries `scrollbar-gutter:stable` and
  `padding-right:0`, which is right on a desktop – the scrollbar fills that lane. A touch screen
  draws its scrollbar over the content, so the lane was simply missing padding. Given back under
  `@media (hover:none)`, so a narrow *desktop* window, which does have a real scrollbar, keeps the
  reserved lane.
- **The panel sat off to the left.** `.card-body` reserves `16px + --gutter` on the right for the
  change column – 36px of a 390px screen, holding nothing in Tutti. The gutter is 10px on a phone
  now; the dot is 6px, and 9px when pressed, so it still fits. Rows went from 288px wide to 304px.
- **The `?` was in two places at once.** Every row puts it after its label – except a slider row on
  a touch screen, which `@media (hover:none)` pulled out to `left:-24px`. On a desktop the slider's
  `?` is hidden altogether, so this only ever showed on a phone, which is why it survived. It now
  follows its label like every other row. The reason it was parked outside was presumably the
  slider's label doubling as a drag handle – but the handler has always treated `.q` and `label` as
  "soft" (`const soft = !!e.target.closest('.q,label')`), so a tap there never moved the value.

**The pre-kit leftovers, cleared.** Four one-liners in the kit, each a house value the kit had not
finished taking over: `.tab`/`.lane` kept 13.5px type because the kit took over their corner and
height but not their size; `.st-btn` was 14px; `.sheet` was padded 18px, which is not on the step;
and `button{padding:0}` now says once that a button has no padding of its own, so Chrome's `1px 6px`
cannot show through again.

**A bench at `/ui/kit/`.** The page was an inventory; it is now something to test on. Every
component sits in a real iframe at a real viewport width, so the panel's own breakpoints fire as
they do on a phone – a width set on a div does not fire them, which is exactly how the mobile
layout drifted unseen. Light and dark side by side, Desktop / Tablet / Phone, and a Touch switch
that serves the kit's own `hover:none` rules, lifted out of `kit.css` at build time so the bench
cannot drift from the rule it is showing. `tests/corner_check.py` reads `specimen.html` rather than
the bench, because the bench's own chrome is not a component.

Two things the bench taught us while it was being built, both worth keeping:
- **Its chrome must not borrow a house class name.** `.stage` is one the kit pins to `inset:0`, so
  the frames covered the controls. Everything the bench draws for itself is `bx-*` now, and
  `make.py` fails the build if that slips.
- **Squeezing two frames side by side was a lie.** A desktop pair at 700px each sits under the
  860px breakpoint and quietly shows the tablet layout. Each frame keeps the width you asked for
  and they wrap instead.
- **A specimen that is off the house on purpose costs you the check.** A classless button was put
  in to show what the browser gives one of its own; it then reported itself as three strays every
  run - a height, a type size and a background - and three permanent strays teach you to stop
  reading the list. Taken out: the kit resets a button's padding, and every button in a tool has a
  class, so there was nothing left for it to prove.

Still open on mobile, both design calls rather than faults: the lone `?` in a card's tools row
(Mapping, Thresholds) sits correctly against the labels below it but alone on its row, which reads
as orphaned – step 5's "row notes in place of the ?" settles it; and a stepper right-aligns while
every other control starts at the label column, which is the same on a desktop.

### Done 25 Nov – the house check reads what you have to open

It only ever read what was on screen. Everything behind a click went unchecked in every tool:
closed popovers and menus, **both colour pickers** (they hang off `<body>`, outside the panel, so
the selector never reached them), and **shut groups** – Tutti's new Jitter and Thresholds had never
been read once. The green line said "corners 0, spacing 0" across 1,584 visible elements and
nothing you had to open.

It now opens the overlay layer (`.pop, .cpk, .cpick, .menu, [role=dialog]` – remembering how each
one was and putting it back) and clicks every shut `.fold-head` twice over, in case opening one
puts another on screen. **2,202 elements, up from 1,584**: a third of the UI had never been looked
at. A stray found in there is marked *(behind a click)*, because it is the kind nobody spots by eye.

What it found at once, all in Tempo's own colour picker: three `3px` corners, a choice-group track
painted in Tempo's `--seg` instead of the house fill, and `1px` of padding on two buttons – which is
**Chrome's default button padding showing through**, because neither reset it. A `padding:0` in the
kit's button reset would stop that happening again anywhere.

Two limits, so the green line is not over-read:
- A revealed picker is not an *opened* one: anything built as it opens is not in the DOM. Tempo's
  saved-colour swatches were absent, so their `3px` corners were caught by reading the CSS, not by
  the check. Opening each picker for real is the next step.
- It cannot tell a round button from a round dot – any radius of 25 or more passes as round. The
  pipette being a circle broke "round is for dots, knobs and switches" and the check said nothing.

### Rule gaps found 25 Nov – for Steve

Four places where the tool is not so much wrong as the written rule has nothing to say. Flagged
rather than bodged, per Steve: "house rules stuck to or flagged as something we need to adjust or
add to."

1. **Bars and ticks have no corner.** The ladder is 4·6·8·10·12, round only for dots, knobs and
   switches. The kit itself rounds a bar to half its thickness in **seven** places – the slider tick
   (3px wide, 2px radius), the drop indicator, the progress bar, the scrub track, a focus ring. That
   is a consistent practice the ladder does not allow, and `corner_check` only agrees with it by
   accident, because it drops anything under 4px. Proposed: **a bar or tick is rounded to half its
   thickness**, a third category beside boxes and dots.
2. **Type inside a preview has no size.** The scale is 11.5·12·12.5·13·15·20. Tempo's theme tiles
   hold a ~9px mock-up of the clock, and its histogram axis sits at ~10px. Those are pictures of
   content at small scale, not panel chrome, and nothing on the scale fits. Proposed: name them as
   outside the scale rather than drag them onto it. (Tempo's three *real* labels that were on rem –
   12.16, 13.12 and 12.8px – are now on the scale; the six that remain are all previews or an axis.)
3. **`--r-card` is not the card radius, and is declared twice.** `tokens.css` says 6px, `kit.css`
   says 8px, and kit loads later so 8px wins. The real card radius is a third token,
   `--r-cardk:10px`, with `.card-body` hardcoding 10px beside it. Eight things use `var(--r-card)`
   and not one is a card: a picker panel, Tempo's thumbs and theme tiles, Tutti's state rows, gif
   module and markbox. Worth untangling before anything more is built on it.
4. **Two house popovers, two materials.** `.pop` is flat `--k-card` with a keyline; `.cpk` is
   translucent with a 24px blur and a 12/36 lift. Same role, different material. Tempo's picker is
   matched to `.cpk` for now, because that is the picker three tools out of four show – but one of
   the two should win.

And one that is a decision rather than a gap: **the house colour picker cannot simply replace
Tempo's.** Tempo's has RGB *and* CMYK, and 48 deliberately saved colours (`+`/`×`, kept across
designs); the house one is RGB-only with 16 automatic recents. Step 3 asked for the house picker in
Tempo, and giving it would delete CMYK and the saved-colour library from the one tool whose whole
subject is colour. So Tempo keeps its workings and has been given the house looks, and the house
picker wants a CMYK mode and saved colours before any colour-heavy tool adopts it wholesale.

### Done 25 Nov – Tutti 6.7: Fine tuning broken up

Steve: "Fine tuning: break it up... No exceptions to the naming rule from here on."

- **Opacity** and **Rotation** are properties of a mark, like its size, so they sit in Shape with the rest – above the Mixed switch, which heads only what it turns on. Below it they read as its own; that only shows on screen, not in a diff.
- **Jitter** is a group in Shape holding **Angle** and **Position**. "Rotation & jitter" was two ideas in one heading.
- **Thresholds** is a group in Mapping, where the bands are. "Master" is **Shift**, which is what it does; **Even** sits in the group's own tools row.
- **Presets** is a section of its own, because it is not a setting of anything.
- **Three "size" in one card** became **Smallest**, **Size** and **Mixed**. Scale was the obvious middle word but Canvas already uses it for the source scale, and the rule is no word twice in a panel.

Every suite green, the 12 export hashes byte-identical, corners, colour and spacing clean.

**Two things the testing itself turned up**, both older than this round:
- Tutti's test helpers used the page's locator, so in embed and app modes – where the app is in an iframe – they waited 30 seconds for an element that was never there.
- The settings audit read each setting's path *after* changing it, so anything in a list that gets rebuilt (bands, thresholds) had no card to name: eleven came back as "? › Edge 1". And it judged a reset against the pristine baseline, which is the one thing a reset returns to, so Even and Reset shapes reported "no effect" on every run. Both fixed; a check that cries wolf every run teaches people to skim past the real ones.

### Done 25 Nov – spacing on one scale (Segue 1.3.2, Rubato 1.3.2, Tempo 0.18.3)

48 strays, about twenty declarations, most of them shared through the kit: the chip's optical padding (9/8/5 → 8 and 6), the switch row's 9px gap, the slider head's 3, the typable value's 7, the text area's 7, the brand's 1, the hints' and card body's 18, the slot rows' 7, the tiles' and labels' 5 and 3; Segue's Kind tiles, placement grid, scrub ticks, card head and empty media; Tempo's switch set, theme tiles, clock and name (the last two were rem against a 15px root, which is where 18.8px and 10.8px type came from); Tutti's empty mark, GIF sub-title, Edges head, SVG chips and the two buttons still taking the browser's own 1px padding.

Snapping the placement grid and the theme tiles to a 4px inset broke the nesting rule – a 6px corner wants a 2px inset – so those two inner corners are 4px now. **Corners 0, colour 0, spacing 0.** Every suite green, Tutti's 12 export hashes byte-identical.

**Carried forward, worded as what they are:** three wrapped choice groups want menus and Rubato's pre-kit `.st-*` stepper sets 14px type (step 4); one Tempo switch runs to two lines because its name is too long (step 3).

### Done 25 Nov – `tests/corner_check.py` reads the whole house, not just corners

It now reads **heights, type, colour and spacing** as well, resolving the kit's tokens in the page so a near-miss grey has nowhere to hide. Corners still fail the run; the other four report and fail only with `--strict`, so a tool still queued doesn't hold the suite red. Proved by planting a wrong colour, height and size in a page and watching it catch all three.

**1,495 elements across the four tools. Corners 0. Colour 0** – every opaque background and text colour resolves to a kit token.

**Heights – 8**
- A choice group that wraps to two rows is 58 px, in Rubato (×2) and Tempo. Not a height fault as such: it wants a menu (step 4).
- `segue: button.spot` 22 – the placement grid.
- `tempo: button.toggle` 31.2 – a switch row half a pixel off 30.
- `tutti: button.svgbtn.markbtn` 19.8, `tutti: input` 21, `tutti: input.stColor` 32 – the last still on `tokens.css`'s old `--h-ctl:32px` rather than the kit's 30.

**Type – 3**
- `rubato: button.st-btn` 14 px; `tempo: span` 18.8 px; `tempo: span.tt-name` 10.8 px. The house has five sizes and none of them is any of these.

**Spacing – 48, and they fall into eight numbers**
- **9 px** (15, all four tools) – `.pill.small`'s optical padding, Tutti's links, Segue's Kind tiles.
- **3 px** (9, all four) – `.ctl-head`, Tempo's theme tiles, Tutti's rows.
- **18 px** (8, all four) – `.card-body` and the hints.
- **1 px** (5, all four) – `.brand`.
- **7 px** (5) – the typable values and the text areas.
- **5 px** (3) – `.pill.small` again.
- **−5 px** `segue: span.ticks`, **37.2 px** `segue: span.sum`, **42 px** `segue: button.card-toggle`.

Most of these are one declaration each, shared by every tool through the kit, so they are a handful of edits rather than 48.

## Done 13 Nov – Tutti 6.3: change dots, Reset, Undo and Redo; its settings audit

Steve, 13 Nov: "Yes get started" (the Tutti plan, `claude/tutti-next-plan.md` in the Project – 6.3 first). The blue dot per row moved from where it started (each input's value when the page opened), click to put back; Reset chip on an open card, a dot on a shut card or group; Undo and Redo in the top bar and on ⌘Z / ⇧⌘Z. In `tutti/frame.js` over `snapState()`/`putState()` in `index.html`. 12 export hashes identical to 6.2; 90 of 90. `tests/audit/tutti.py`: none dead, every "no effect" explained (`tests/audit/README.md`). **Still open from C6:** row notes in place of Tutti's "?" (see History, 13 Nov).

## Done 12 Nov – the Segue 1.0 round, taken across (Steve: "run any and all aspects that may impact Tutti and Rubato through their UI, test and update the house style … supersede [Tutti's pending round] and implement")

Done in the Segue chat, in one pass, because the parts are shared. Nothing here changes what a tool makes: Tutti's 12 export hashes are identical to 6.2's, Rubato's 14 looks identical to 0.9, Tempo's exports unchanged.

- **Section titles 15 px** (`--fs-title` in `kit.css`) – every tool.
- **The bottom line stays put** – Rubato and Tempo: the island is anchored bottom left beside the panel, Presets bottom right (`layoutUI` in `shared/core.js`, `#island` rules in `kit.css`). It used to sit centred and slide 127 px sideways when Presets opened. Tutti's export bar is alone on its line and was already still – unchanged.
- **The page never scrolls on a desktop** – Rubato and Tempo had the same stray pixel as Segue (a window scrollbar that did nothing); fixed in each tool's `app.css`. Tutti didn't have it.
- **The house colour picker** (`shared/colour.js`) – Rubato and Tutti (item C4 and E's "colour picker in house terms"): every swatch opens it; pipette, Hex, R G B, the colours in use. **Tempo keeps its own** (RGB/CMYK sliders, saved colours) – see below.
- **Moving a row** – the slim focus-colour line in `kit.css` (was a black inset edge).
- **Tests added**: Rubato 45 (was 43), Tempo 125 (was 124), Tutti 87 (was 84).
- **Versions**: Rubato 1.2.1, Tempo 0.18.1; Tutti stays 6.2 (its version is written into what it saves, so it only moves with a behaviour change).

**Still open from this round:**
- **One picker, not two.** Tempo's has CMYK and saved colours; the house one has the shade field, RGB typing and colours in use. Merge into `shared/colour.js` (add a CMYK tab and saved colours), then switch Tempo over (`picker=False` in `build.py` comes out).
- **Rule change to carry:** one **More** per section is now allowed (UI.md, The panel). Rubato's three "More" groups (B4) are fine *if* each is the only one in its section and says what it holds; A4 below is amended.
- **13 Nov – Tutti's C1, C2, C3 and C5 are done** (Steve: "yes, implement"): Colour, Format, Scale, Solid fill, Invert, Size by tone, Shape size, Own colours; "Advanced" is **Fine tuning** and says what it holds; band rows have more room. Words and padding only – ids, behaviour and the 12 export hashes unchanged, 87 of 87. **C6** – change dots and undo done in 6.3 (13 Nov); zoom and guides were already in; row notes for the "?" still open. Was: untouched – label wraps, "Advanced", "Ratio"/"Zoom" names, band rows, change dots. They rename labels on a live public tool, so they still want Steve's yes; C4 is done.
- Rubato: turning and sizing a lockup on the canvas could take Segue's handles (corner sizes, outside a corner turns) – its Tilt dial is the candidate.

## Done 13 Nov – one corner logic, and zoom and guides everywhere (this chat)

- **One corner logic.** A wrapped row of choices kept a 17 px lozenge radius from before the kit (Steve spotted it in Tempo, 12 Nov); Rubato's XY pad was 14, Segue's placement spots 5, and every plain slider was still a lozenge. All on the ladder now. **`tests/corner_check.py`** reads every radius in all four tools and fails on one off the ladder, or one that doesn't follow its parent – this is not a thing to check by eye.
- **Zoom in all four** – `shared/view.js` (`mountZoom`); Tempo took it on the 13th, Rubato and Tutti on the 11th.
- **Guides in Tutti, Rubato and Tempo** – `mountGuides` lays a margin and cells over the canvas rather than drawing them in, so no export has them. Segue keeps its own, because it also snaps to them.
- **The pop is in the kit** – the small panel under a top-bar button was Segue-only CSS, so the first guides pop in Tutti had no surface under it at all.
- **Rubato 1.3** – the panel in the order of work (Canvas, Text, Fonts, Layout, Motion, Variants, Physics), groups instead of plain headings, the More sections named, switches heading what they turn on, Undo and Redo in the top bar, the dial out of the label column.
- **Tutti** – Warp is a group rather than a plain label used as a heading; the band rows keep their room.

**Open question for Steve:** C2 has two readings. The Segue chat renamed "Advanced" to **Fine tuning** and you said yes on the 13th; the house rule as written says a section named for how much you care is a structure fault, and would put Opacity in Shape, Rotation and Thresholds in groups, and Presets in a section of its own. The rename is what shipped. Say the word and the dissolve is half an hour.

## GO: the house sync (Steve, 10 Nov 23:30 – "after this run, I think now is the time")

Steve, 11 Nov: "following the latest release of Segue, we need to update the house UI style, consolidating rules, hierarchy logic and anything else to ensure a robust guide on any new developments or updates. equally, these should be rolled through Tutti and Rubato, with testing (especially on Tutti as that is live)."

`shared/UI.md` (the Project's `claude/house-ui-rules.md`) is the guide – read it first. It now carries the ladder of levels, **Where a new thing goes**, **Naming, before building** and **Taking a tool onto the house style**. Segue is still the reference build; the parts it proved are in the kit now, so take them, don't rebuild them.

### Done, 13 November

- **One corner logic.** A wrapped row of choices kept a 17 px lozenge radius from before the kit (Steve spotted it in Tempo, 12 Nov); Rubato's XY pad was 14, Segue's placement spots 5, and every plain slider was still a lozenge. All on the ladder now. **`tests/corner_check.py`** reads every radius in all four tools and fails on one off the ladder, or one that doesn't follow its parent – this is not a thing to check by eye.
- **Zoom in Tempo**, so all four have `shared/view.js`.
- **Guides in Tutti, Rubato and Tempo** – `mountGuides` lays a margin and cells over the canvas rather than drawing them in, so no export has them. Segue keeps its own, because it also snaps to them.
- **The pop is in the kit** – the small panel under a top-bar button was Segue-only CSS, so the first guides pop in Tutti had no surface under it at all.

### Done, 11 November

- **The kit holds the house parts** – the pasteboard's dots, switch groups (`.toggle-row.sw-grp`), the long-job button and its note, the group (`fold()` in `shared/core.js`, `grp:true` on a switch), the base grey `#F6F5F4` and its darker tones, the slider handle that fades where it crosses a bar's words, and the view's zoom (`shared/view.js`).
- **Tutti 6.3** – Advanced dissolved (Opacity into Shape, Rotation a group, Thresholds a group in Mapping, Presets its own section); Warp a group instead of a plain heading; the renames (Format, Colour, Source zoom, Filled, Invert, Size by tone, Smallest, Mark size, Opacity, SVG colours); the house colour row (hex field and swatch); room in the band rows; the top bar's zoom.
- **Rubato 1.3** – the panel in the order of work (Canvas, Text, Fonts, Layout, Motion, Variants, Physics); groups instead of plain headings; the "More" sections named; switches heading what they turn on; Undo and Redo in the top bar with ⇧⌘Z; the dial out of the label column; the top bar's zoom.

1. **Top bar** – keyline groups top right: info chips, Undo and Redo, zoom (−, value, +; fit and 100%), Guides (on/off, an arrow to Margin, Grid, Snap). View settings live here, never in exports.
2. **Change dots and undo** – blue `--k-dot`, click to put back, section Reset, ⌘Z / ⇧⌘Z and the top-bar buttons. Each tool needs "where a setting started": Tempo – the preset open, else defaults; Rubato – defaults; Tutti – each input's starting value. **Tutti done (6.3, 13 Nov).**
3. **Switches** (new, Segue 0.16) – anything optional with settings of its own is a switch that heads them: a switch section (box in the card's head, no arrow) or a switch group (`grp:true` on a toggle in Segue's `frame.js`; `.toggle-row.sw-grp` in its `app.css` – move both to the shared kit). No feature turned on by raising a slider from 0.
4. **Shut groups say what they hold**; no group called "Advanced", and at most one "More" in a section, at its foot (amended 12 Nov, Segue 1.0); no fifth level (plain labels used as mini-headings).
5. **The pasteboard's dots**, the panel edge with no mark, the kept scrollbar lane (already in the kit), **one outline** on the canvas, no modifier keys for main actions.
6. **Choices that become menus** when they won't fit (update Tempo's and Rubato's tests to use the menu where needed).
7. **The order of work** – lay each panel out again from the top (see B–D).
8. **A settings audit** for each tool, on the model of `tests/audit/` – every setting changed and the output compared. Fix or hide what it finds before polishing anything.

**Change dots and undo** – Tutti has them (6.3, 13 Nov); Rubato and Tempo not yet. Each still needs "where a setting started": Rubato – defaults (undo and redo are in its top bar now, the dots are not); Tempo – the preset open, else defaults. With it come the blue dot per changed setting, click to put back, and a section Reset.

**Rubato**
1. **Long choice grids become menus** – Movement (six), Order (five), Swap (five); with a drawing where the choice has a shape (Movement, Order).
2. **Kerning by drag** on the canvas – it is keyboard only; keep the keys as the extra.
3. **The guide, top left** (`#selHint`) – Rubato's canvas (kerning, dragging a lockup) is the obvious home for it.
4. **Three settings called "Stretch"** – the Layout switch and the two Variants ranges. One word, one idea.

**Tutti**
5. **The colour picker in house terms** (Steve, 6 Nov) – the hex field and swatch are in; what opens from the swatch is still the browser's own.

**Tempo**
6. ~~Section names repeat (four "Change", five "Colour")~~ – **wrong, corrected 25 Nov.** That note was written from a static read of `tempo/app.js` without checking which cards are ever on screen together. Each is built per screensaver kind with a `show` predicate (`clk`, `wd`, `dl`, `stk`, `ty` on `s.ssShow`), and those are mutually exclusive, so **one Change and one Colour are ever visible**. Seven sections are on screen at once: Fonts, Clock, Numerals, Change, Position, Colour, Promo – no repeat among them. Audited against what the panel actually shows, the only name used twice is **Length** (Change, and the internal Promo card). The twenty-three sections in the source are not twenty-three sections in the panel.
7. The colour picker, as above.

**Every tool**
8. **The machine's eye, wider than corners.** `tests/corner_check.py` is the model: read what is on the page and compare it with the house, rather than looking. Heights, type sizes and the greys would all take the same treatment.
9. **A settings audit** on the model of `tests/audit/` – every setting changed and the output compared – for Rubato and Tempo. Segue and Tutti (6.3, `tests/audit/tutti.py`) have one.

1. **Labels that wrap:** "Canvas colour" (inside Canvas → "Colour"), "Fill shapes solid", "Invert mapping", "Scale with midtones", "Shape size / overlap", "Keep SVG colours".
2. **"Advanced"** – a section named for nothing; name it by what's in it or move its settings to what they're settings of.
3. **Names across the tools:** "Ratio" → Format; "Zoom" in Canvas is the source's zoom, which will clash with the top bar's view zoom once that arrives – "Source zoom" or "Scale".
4. ~~**Colour rows** have a swatch only~~ – done 12 Nov: the swatch opens the house picker, which has the hex field.
5. **Mapping's band rows** – more room left and right (Steve's 6 Nov note).
6. **Missing house parts:** change dots and undo, top-bar zoom and guides, pasteboard dots.

Every suite green against the baselines on main, `tests/corner_check.py` included (11 Nov: Tutti 84/84 with its 12 export hashes identical, Tempo 124/124, Rubato features 43/43 and 14 looks identical to 0.9, split 15/15, parity all results match, Segue 186/186 and 83/83, licence 4/4); the WebKit probe on GitHub Actions; screenshots light, dark and phone; Tutti on weareensemble.co.uk/tutti and /tutti/app. Then push, confirm live, and report as hitlist / to-do / status / versions.

## Who does what

- The **UI stream chat** owns `shared/` and the panels' layout. Behaviour stays with each tool's chat.
- The **Segue chat** keeps `shared/UI.md` current as Segue moves.
- Renaming a section or label needs its test changed in the same commit, and the tool's own chat told – labels are the tests' contract.

## Asked for by Steve, 2 Dec – to do at the right moment, not now

Both of these land on all four tools, because both live in the house.

### 1. A keyline under the fixed header

The panel's header (the tool's name and "By ENSEMBLE") sits above the scrolling
content with nothing between them, so it floats rather than reading as a fixed lid.
Steve wants **one hairline across the full width of the panel, under the header, in
the keyline grey** – nothing else. Screenshot sent 2 Dec (top: live; bottom: wanted).

This is deliberately the **last** step of the house work, as the test of whether the
house actually works: it should be one line in `shared/house.css` landing in all four
tools. If it takes more than that, the house is not finished, and that is worth
knowing.

### 3. Tutti has the house's clothes but not its behaviour

Found 2 Dec answering Steve's question about whether motion survived the house work.
It did – transitions alive in all four, sliders drag, the chosen-option highlight
slides at 420ms, reduced motion honoured (0 moving, 298 still). But the counts give
Tutti away: **18 moving elements against Rubato's 190, Tempo's 513 and Segue's 282**,
and no sliding highlight at all.

Two reasons, both worth fixing:

- `placeHL()` – which builds the highlight and slides it – lives in `shared/core.js`,
  and Tutti runs its own `tutti/frame.js` instead. Tutti writes `.seg` markup that
  looks like the house's, so its choices look right and then jump.
- **Tutti marks the chosen option with `class="on"`; the house uses
  `aria-pressed="true"`.** So `placeHL` would not find Tutti's selection even if it
  ran. `aria-pressed` is also what a screen reader needs from a toggle – `.on` says
  nothing. This is the same class of fault as the 41 unnamed controls: the look was
  right and the meaning was missing.

Not a styling job: it is behaviour and semantics on the tool that is live and being
looked at, so it wants its own pass and its own tests.

### 2. Guides: the margin is unequal and the cells are not a grid

Both in `shared/view.js`, both wrong for the same reason – they were written as
shares rather than as a grid.

**The margin is a share of each way across** (`mx=w*m/100, my=h*m/100`), so on a
1000 × 500 canvas a 5% margin is 50px at the sides and 25px top and bottom. The gap
is only equal when the canvas is square. Steve: "margins need to work on equal
spacing on all sizes (with options to increase / decrease – so % doesn't work)."
→ one measure, the same on all four edges at any canvas size, stepped up and down
rather than picked from fixed percentages.

**The cells are not rows and columns.** The number is taken as the column count and
the rows are then derived to keep each cell near square
(`cw=iw/n; rows=Math.round(ih/cw)`), so asking for 4 does not give 4 × 4. Steve:
"it should just split up the dartboard into rows and columns equally (2, 4, 6, 8
etc), from the margin."
→ split the area inside the margin into equal rows and columns, the number chosen.

The help text under the control says "the margin is a share of each way across; the
cells sit inside it, kept near square" – it describes the behaviour accurately, which
is how it survived: it was written down, just not questioned.

## History

- **2 Dec – step 1 of the house plan.** One file: `shared/tokens.css` +
  `components.css` + `kit.css` became **`shared/house.css`**, under a header saying in
  plain words what it is and how it reaches a tool. One load order: every tool now
  loads the house first and its own CSS last. Before, Segue and Tutti let the tool
  win and Rubato and Tempo let the house win – the same rule behaved differently
  depending on which tool you were in, which is why "change it once" did not work.
  **Five corner names for five rungs** (`--r-panel` 12, `--r-card` 10, `--r-ctl` 8,
  `--r-chip` 6, `--r-sw` 4). There had been nine names: 12 was `--r-frame` and
  `--r-surface`, 6 was `--r-chip`, `--r-in` and `--r-inner`, `--r-card` held the
  control's 8, and the card's own 10 hid under `--r-cardk`. No pixel moved.
  Rubato's `.more-toggle` was a copy of a house part, including an `all:unset` that
  wiped the house once the tool loaded last. Deleted; Rubato's More heading now
  computes what the other three get.
  **A brake:** `shared/one-tool.md` lists all 219 one-tool components with a reason
  each, and `tests/one_tool_only.py` fails on any that is not listed. Segue 1.4 added
  15 unnoticed; 1.5 landed the same day. The list is the backlog and only shrinks.
  **The check had gone blind:** Segue 1.4's one-section-at-a-time meant the house
  check only ever read one section of it – 2,803 elements down to 2,058, every axis
  still green. It now reads each section in turn (2,698), dedupes by place rather
  than by looks, and **fails if coverage drops below 2,500**.
  The kit page carries **"The house, in short"**: corners, greys, type and the
  hairlines-not-shadows rule, every number read out of `house.css` as the page builds.
  `tests/board.sh` runs the whole board serially, and now includes `segue_beat_check`,
  which nothing had been running in a full pass.
  Proved by diffing every computed style of every element against a clean build of
  Segue 1.5: **Segue, Tutti and Tempo identical**, Rubato differing only in the More
  heading above.

  **Next (step 2):** move the common things into the house, family by family, menus
  and headers first. Then the short house sheet in Steve's words, then a starting
  point for tool five. `shared/one-tool.md` is the running list of what is left.

- **1 Dec (evening):** Segue 1.4.1 – one section open at a time, with a pin to keep any open (and ⌘/Ctrl/Shift for one click); a section with a switch folds by its name, the box switches it. Tried in Segue first – to take to Tutti, Rubato and Tempo once Steve has used it (`card()` in their `core.js`, the pin's CSS).
- **1 Dec:** one tile for the house. Rubato and Tempo both wrote `.thumb` – same
  name, same component, drifted. Rubato was on a literal 12px corner (rounder than
  the 10px card holding it, which the nesting rule has backwards) and a real 1px
  border; Tempo was on the house hairline and `--r-card`, with `min-width:0`, an
  ellipsis for long names and a ring on the chosen tile. Tempo's form won on every
  line, so eight rules in each tool became one line saying how wide that tool wants
  its tiles (`--tile`). The preview's corner is `calc(var(--r-card) - 4px)` – the
  nesting rule written out, not a number. Neither padding was on the spacing ladder;
  the house tile is `4px 4px 6px`. The kit gained a Tiles card.
  **The house check had never opened a sheet** – only popovers and menus – and the
  tiles live in one. Adding `section.sheet` brought 511 unchecked elements in
  (2,272 → 2,783) and found Rubato's off-ladder tile padding and a 3px corner on a
  Segue preview, both now fixed. It also showed the ladder being applied inside
  artwork, so shapes inside an SVG are skipped while the root `<svg>` is still read.
  189 house classes → 191; 208 single-tool → 204. Verified live: Rubato's 12 tiles at
  8px with the hairline and ellipsis, the kit's Tiles card in light and dark, and
  Tutti at 6.7.5 in `?embed` and `?app`.

  **Still to do, in order:** the same grid is built five more times under five names
  (`.theme-grid`, `.hour-strip`, `.kinds`, `.trim-frames`, `.marks`) – these fold into
  the house tile now it exists. Then `--r-card`, which is **not** the card radius:
  the token is 8px, a real `.card` is 10px, `.pcap` is 12px. Three values for one
  idea and the name points at the wrong one – **waiting on Steve**, because renaming
  the token and changing what cards look like are different decisions. Then `.lbl`,
  Tutti's own name for a plain `<label>` the house already styles. Then the four
  height strays: choice grids that wrap onto two rows and want menus.

- **26 Nov (later):** the single-tool count, first pass. 218 → 208 by clearing nine
  rules whose markup had gone: Segue's `.tp-a/.tp-b/.tp-o`, Tempo's `.sw-set/.sw-dot`
  and the two rules the picker merge stranded, Tutti's `.subttl/.subttl-row/.gifmod`.
  Proved inert by diffing every computed style of every element against the build
  before – 0 differences in Tutti and Segue.
  Tempo's `.colour-row{cursor:pointer}` was worse than dead: it still promised the
  whole row was clickable when only the swatch was. **A colour row now opens its
  picker from anywhere that is not another control**, so Tempo keeps its target and
  the others gain one; Segue's hex stays a field you type in. The only computed style
  that moved in Tempo was `cursor`, on 135 rows.
  The kit's colour row carried Tutti's `.lbl` and wrote its `?` as an `<i>`; both now
  match what `qMark` builds. `tests/dead_css.py` added to catch both directions.
  Verified live in all four, and Tutti in `?embed` and `?app` on desktop and phone.

  **Next, and the actual prize:** `.thumb` is defined in *both* Rubato and Tempo –
  same name, same component, diverged. Tempo is on the house way (hairline inset
  shadow, `--r-card`); Rubato is still on `border:1px solid` and a literal `12px`.
  `corner_check` cannot see it, because 12 is on the ladder. The grid around it is
  built seven times under seven names (`.thumbs` ×2, `.theme-grid`, `.hour-strip`,
  `.kinds`, `.trim-frames`, `.marks`) with min widths 76/80/96/40 and five gaps –
  76 against 80 for the same kind of tile is drift, not design. The tiles sit inside
  a sheet, so the radius wants setting from the nesting rule, not from either tool's
  current number. Related: `.lbl` is Tutti's own name for a plain `<label>` the house
  already styles.

- **26 Nov:** Tutti 6.7.5 – every control a person can reach now says what it is.
  Tutti had 41 with no name (28 sliders, 7 colours, 3 menus, 2 fields, the words box);
  the other three had none, because the shared core sets `lb.htmlFor` and Tutti writes
  its own rows. 27 labels took `for`, the other seven took an `aria-label` worded the
  way the row reads. A label that owns its control forwards a press, so Tutti's
  "Colour" now opens the house picker like the other three, and the `?` inside those
  labels had to be stopped from pressing the control behind it.
  The house check gained a **Names** axis that *fails* rather than reports. It needed a
  pass of its own: the element walk skips opacity 0, and the kit draws a slider as a
  track with an invisible input over it, which hid 28 of the 41 from it.
  **Correction:** I had been reading the house check through `tail`, which cut the Type
  and Colour lines off above "Spacing: 0 strays", and reporting it clean. Two strays
  were real – the kit's States card still showed Rubato's old `.st-box`/`.st-btn`
  stepper after its CSS was deleted, so the specimen drew a native button. Fixed; the
  card shows the stepper the tools build. Four Heights strays remain and are the known
  work: three choice grids on two rows wanting menus (Rubato ×2, Tempo) and one Tempo
  switch whose label runs to two lines.

- **13 Nov:** Tutti 6.4 – Mixed sizes (a switch group in Shape), the house set of marks and big marks in a drawer under each band row, all drawn from one placement list.
- **13 Nov:** Tutti 6.3 – change dots, Reset, Undo and Redo; its settings audit; marks redrawn for a new cell size.
- **13 Nov:** Segue 1.2 – Blur behind fixed; no "?" marks where rows explain themselves (Rubato 1.3.1, Tempo 0.18.2); Tutti's "?" centred. Tutti could take row notes too (then lose its "?") – part of C6.
- **13 Nov:** one corner logic across all four; `tests/corner_check.py`; zoom in Tempo; guides in Tutti, Rubato and Tempo; the pop lifted into the kit. Segue 1.1 – stand-ins for big pictures, Glass, Focus, packed Lines, still two-colour drawings, calmer presets; Tutti's labels (C1–C3, C5).
- **12 Nov:** Segue 1.0 – the hitlist (turning, endings, a video behind, frosted type, own shapes everywhere, the deck, the house picker, a still bottom line, sixteen presets). The shared parts taken to Rubato 1.2.1, Tempo 0.18.1 and Tutti in the same pass; `UI.md` revised.
- **11 Nov:** Segue 0.11–0.17 (in the Segue chat) – blends that make layers, the project chip, Layout apart from Motion, Pile up, cropping by double-click, the settings audit, switch groups, no Additionals, the export as one control and the bottom line. `shared/UI.md` rewritten. Safari 17 sheet fallback shared with Rubato and Tempo.
- **10 Nov 12:03:** Steve: "wait for now until Segue is in a place, then we can run through the hitlist above on all in one clean go."
- **6–9 Nov:** Segue 0.6–0.10 – layers, guides, the Snap, the Wall, Rows, projects, the top bar; thin scrollbars on every tool.
- **6 Nov 09:30 – released:** the house kit on every tool. Segue 0.5.3, Tempo 0.12, Rubato 1.2, Tutti 6.2. All suites green, Tutti's 12 export hashes identical to 6.1.1, Tutti checked on weareensemble.co.uk/tutti and /tutti/app.
- **5 Nov:** Segue 0.5 → 0.5.2 – round 4 kit trialled on Segue; the ladder of levels and the row grammar.
- **Round 4 (5 Nov):** review page at /ui/review/round4/ – Steve chose A's look in our frame with B's slider and change column.
- **13 Oct notes:** sliders, Aktiv Medium for hierarchy, fluid motion, Tutti's hierarchy – all covered by round 4 and the kit. Site: delete the stray "<" in Squarespace's site-wide Footer code injection (causes the grey strip on /tutti/app).
