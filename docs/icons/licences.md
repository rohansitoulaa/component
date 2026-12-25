# Icon licences and sources (T-006)

Researched 2026-12-25 from shallow clones and the official licence pages that could be opened. This is a careful reading of the texts, not legal advice. **Verified** means read in the file or counted by script. **Inferred** is marked.

## Verdict

| Library | Copy, change, show, pass on? | Allowed | In the collection |
|---|---|---:|---:|
| Lucide Animated | **Clearly allowed** (MIT over Lucide ISC and Feather MIT), except 6 drawings that are not Lucide's and carry no stated origin | 463 of 469 | 463 |
| AnimateIcons | **Clearly allowed** (MIT over Lucide ISC, Feather MIT, Hugeicons MIT), except `twitter` in the Lucide set | 1,499 of 1,500 | 1,494 |
| Titanic | **Unclear, so no** | 0 of 61 | 0 |
| Kubai | **Clearly allowed** (MIT) for all icon definitions, badges and the slash; not for the skill, `packages/style` or the website | 5,453 | 2,285 |

Total: the licences allow 7,415 of 7,483, and 4,242 are in the collection. `excluded.json` lists what is left out: 68 icons because of their licence, 5 from AnimateIcons because of how they look or move, and the whole layered style of Kubai. Its licence allows it, but on a dark background its icons turn into white shapes without their inner lines, and they need about 18 MB of data. The texts to carry are in `THIRD_PARTY_NOTICES.md`. The counts include brand logos. The copyright licence covers the drawing, not the trademark.

## Clones

All under `C:/Users/rohan/AppData/Local/Temp/claude/s/167391033135/scratchpad/sources/`. The scratchpad can be cleared, so pin the SHA.

| Folder | Commit | Commit date |
|---|---|---|
| `lucide-animated` | `c7324af9a2c391b3f9e99694ba6e2b9650603e44` | 2026-12-14 |
| `animateicons` | `06faab6a218c9d730862528989834a9e2cb867b4` | 2026-12-03 |
| `titanic` | `7c233dd1f44734fa241f6e28cc203737cf284c6c` | 2026-06-30 |
| `kubai` | `269a5d1e70007228256cb1f5bad71e8080bc4ef3` | 2026-12-25 |

### Counts against the catalog

| Set | Catalog | Source | Slug differences |
|---|---:|---:|---|
| Lucide Animated | 469 | 469 | none |
| AnimateIcons lucide / huge | 999 / 501 | 999 / 501 | none (registry keys `lu-*`, `hu-*` also match) |
| Titanic | 61 | 61 | none; `dist/icons` is identical to `src/icons` |
| Kubai two-tone | 822 | 822 | none |
| Kubai line | 1,463 | 1,463 | none |
| Kubai layered | 3,168 | 1,002 base files | the other 2,166 are built from each base's `variants` and `off` fields plus `badges/` |

For layered, a text scan finds every catalogued name except the badge versions of nine `file-*` bases (`archive`, `audio`, `chart`, `code`, `diff`, `image`, `spreadsheet`, `text`, `video`). Those take their badges from the shared `FILE_BADGES` list in `icons/_files-text.js:17`: 16 each, and 15 for `file-diff`, which skips `heart`. That is the missing 143, so the total comes to 3,168 exactly. No generated name is missing from the catalog.

## Part A. Licences

### Lucide Animated

- `LICENSE` is MIT, "Copyright (c) 2024-2026 pqoqubbw". The site links to that same file and shows no separate terms. `package.json` has no licence field.
- The repo does **not** carry Lucide's notice, although `CONTRIBUTING.md` tells contributors to copy the SVG paths from lucide.dev. The wrapper's MIT cannot remove Lucide's condition that its notice "appear in all copies", so Magpie has to add Lucide's ISC notice itself.
- Lucide's `LICENSE` lists 115 names derived from Feather, under "Copyright (c) 2013-present Cole Bemis" (MIT). 49 Lucide Animated slugs match that list by name. Lucide renames icons, so a name match undercounts. Put the Feather notice on the whole set instead of deciding per icon.
- No clause limits a competing library, redistribution or commercial use.

**Leave out: `alarm-clock`, `attach-file`, `cart`, `discord`, `flask`, `syringe`.** None matches a Lucide or Feather drawing, and the repo names no other source. See "Where the drawings come from" below. Lucide's own `alarm-clock`, `paperclip`, `shopping-cart`, `flask-conical` and `syringe` could stand in.

### AnimateIcons

- `LICENSE` is MIT, "Copyright (c) 2025 Avijit Dey". Every package folder says MIT.
- `THIRD_PARTY_NOTICES.md` already holds the Lucide ISC, Feather MIT and Hugeicons MIT texts. Copy those texts across.
- Hugeicons: the official repo (`hugeicons/hugeicons`, `LICENSE.md`) and the npm package `@hugeicons/core-free-icons` 4.5.1 are both MIT, "Copyright (c) 2025 Hugeicons". The pro set has a different licence. `docs/adding-huge-icons.md` tells contributors to use only the free package. All 501 drawings are in the free package or are small edits of it.
- No clause limits a competing library, redistribution or commercial use.

- **Leave out: `twitter` in the Lucide set.** Its path is Font Awesome Free's `x-twitter`, moved 32 units sideways. Font Awesome's icons are CC BY 4.0, which asks for credit, and AnimateIcons gives none. It could go in with that credit, but the Hugeicons set already has two X logos.

### Titanic: unclear, so not allowed

- The repo has **no LICENSE file**, and GitHub reports no licence.
- `package.json` (and npm 1.2.0) says `"license": "ISC"`, with no licence text and no copyright line.
- The readme says the icons are by Margarita Ivanchikova from Icons8. It gives no terms for them, and links to Icons8's commercial animated icon library.
- Icons8's licence page (`https://icons8.com/license`) refused our request with a 403 and its help pages returned 404. Search summaries of those pages say free use needs a link and that original files may not be redistributed. That is second-hand.
- For: one ISC field covering the package that contains the JSON. Against: no text, no holder, and general Icons8 terms that seem to say the opposite. Written confirmation from Icons8 would settle it.

### Kubai, part by part

`LICENSING.md` splits the repo. Quotes are from that file.

| Part | Licence | May we copy it? | Where |
|---|---|---|---|
| Icon definitions, `icons/` | MIT | Yes | line 9, "every icon and badge definition" |
| Badges, `badges/*.js` | MIT | Yes | line 9 |
| Slash, `badges/_slash.js` | MIT | Yes | line 9 (it is in `badges/`) |
| Two-tone definitions, `icons-duotone/` | MIT | Yes | line 10, "plain layer data" |
| Line definitions, `icons-line/` | MIT | Yes | line 11, "plain layer data" |
| Layered motion code, `packages/core/src/{motion,runtime,render,compose,kit,color}.js` | MIT | Yes | line 12, "`packages/`, except `packages/style/`" |
| Two-tone motion code, `packages/core/src/duotone.js` | MIT | Yes | line 12 |
| Line motion code, `packages/core/src/line.js`, `line-motion.js` | MIT | Yes, from this path only | line 12 |
| Style engine, `packages/style/` | Kubai Style Engine License | **No** | line 18, not "in another icon library or icon tool" |
| Restyled icons made with that engine | same | **No** | line 18 |
| Skill, `SKILL.md`, `PROMPT.md`, `src/`, `styles/` | Kubai Icons License | **No** | line 26, not "as a general-purpose icon set" |
| Website, `site/`, `tools/`, `tests/`, `docs/` | All rights reserved | **No** | line 22, "needs written permission" |
| Kubai and Lumno names and logos | none granted | Only to say where the icons came from | line 30 |

So the vault note is too cautious in one place: the motion engines in `packages/core` are MIT. The restricted "style engine" is a different thing, the tool that redraws line icons from round to sharp.

One wrinkle: `line-motion.js` says it is the same engine as the skill's `styles/line/motion.mjs`, and the skill licence (`LICENSE:88-91`) bars code from `styles/line/` in another icon library. The MIT grant on `packages/core` is explicit, and `licenses/LICENSE-ENGINE:50-54` says nothing there limits the MIT packages. Copying from `packages/core` is therefore covered. Never copy the same code from `styles/`. Writing our own small player avoids the question.

MIT line to carry: "Copyright (c) 2026 Kubai087 and the Kubai Icons contributors" (`licenses/LICENSE-ICONS`). The yldm-tech notice is only for the Go packages.

### Where the drawings come from

`scripts/icons/origins.mjs` turns every drawing into points along its lines and compares positions, so rewritten path data still matches. "Same" means at least 97% of each drawing lies within 0.3 units of the other on a 24-unit canvas. References: `lucide-static` in 58 releases from 0.16.23 to 1.96.0, `feather-icons` 4.29.2, and `@hugeicons/core-free-icons` in 10 releases from 1.0.5 to 4.5.1. All are official npm packages, checked against their published hash and read as data. Everything that wasn't the same was drawn beside its nearest match and looked at.

| Set | Same | Clear edit | Left out |
|---|---:|---:|---|
| Lucide Animated, 469 | 445 | 18 | 6 |
| AnimateIcons lucide, 999 | 982 | 16 | 1 (`twitter`) |
| AnimateIcons huge, 501 | 499 | 2 | 0 |

The edits add or remove strokes, such as speed lines on `truck` or a letter inside `mail-open`. They are listed in the script. About 40 of the Hugeicons drawings match an older free release, not the newest one. The releases they match are MIT too.

The six unknown drawings were also compared with Hugeicons, Tabler, Phosphor, Iconoir, Heroicons, Bootstrap, Octicons, Remix, Font Awesome, Simple Icons, Material Design Icons, Ionicons, css.gg and Majesticons. None matched.

**Kubai.** The line and two-tone sets were compared with Lucide, Feather, Hugeicons, Tabler, Phosphor (regular, fill, duotone), Iconoir, Heroicons, Bootstrap, Octicons and Remix.

- Line: 51 of 1,463 are the same as a Lucide drawing, 28 the same as a Hugeicons one and 14 the same as a Tabler one, with overlap. Most are shapes any set would draw alike (circle, hexagon, chevrons). A few are distinctive and equal to Lucide's: `aperture`, `loader-pinwheel`, `workflow`, `webcam`, `voicemail`, `waypoints`, `search-code`.
- Two-tone: 7 of 822 match, 36 when size and position are ignored, all of them basic shapes.
- So neither set is a copy of another set. Kubai's MIT licence applies. Its own notes (`styles/line/CATALOG.md:3`) say the choice of icons came from Lucide, Hugeicons and SF Symbols, and that SF Symbols' shapes were not copied. Because of the few distinctive matches, keep the Lucide and Hugeicons notices beside Kubai's. They are in the collection anyway.
- Paid sets such as Nucleo, and Apple's SF Symbols, could not be compared. The layered style was not compared.

### Notices that must travel

| Icon from | Copyright lines | Licence texts |
|---|---|---|
| Lucide Animated | pqoqubbw 2024-2026; Lucide Icons and Contributors 2026; Cole Bemis 2013-present | MIT, ISC, MIT |
| AnimateIcons, lucide | Avijit Dey 2025; Lucide Icons and Contributors 2026; Cole Bemis 2013-present | MIT, ISC, MIT |
| AnimateIcons, huge | Avijit Dey 2025; Hugeicons 2025 | MIT, MIT |
| Kubai | Kubai087 and the Kubai Icons contributors 2026 | MIT |

- **With each copied icon:** both licences ask for the copyright line and the permission text in copies. Strictly, that is the full text. Recommended: a short header in the icon file with the copyright lines, licence names and source link, and `shadcn add` also installs one shared notices file with the full texts. A user who copies only the code from the page gets the header, so the page should link the full texts beside the copy button. Including the full texts in the copied code is the strictest option.
- **With the collection:** one `THIRD_PARTY_NOTICES` file in the repo with all the texts above, linked from the icon page.

### Brand logos

**Lucide Animated, in full (12 company logos):** `chrome`, `discord`, `dribbble`, `facebook`, `figma`, `github`, `gitlab`, `instagram`, `linkedin`, `twitch`, `twitter`, `youtube`. Also technology marks: `bluetooth`, `bluetooth-connected`, `bluetooth-off`, `bluetooth-searching`, and `airplay`.

| Library | Count | How to find them |
|---|---:|---|
| AnimateIcons lucide | 8, plus `gitlab`, `bitcoin`, `bluetooth` | `category` contains "Brands" in `data/lucide-icons.json`. `gitlab` is a company logo that the category misses. |
| AnimateIcons huge | 69 | `category` contains "Brands" in `data/huge-icons.json` |
| Titanic | 4 | `facebook`, `facebook-like`, `twitter`, `youtube`, by name |
| Kubai | no company logos found by name search | technology marks only: `bluetooth*`, `airplay*`, `currency-bitcoin`. `apple` is the fruit. |

The name search used a fixed list of about 45 brands, so an unusual brand name could slip through.

### Text aimed at AI agents

None of it was followed. `animateicons/AGENTS.md` and `CLAUDE.md` hold contributor rules, `kubai/site/AGENTS.md` is Next.js boilerplate, and `kubai/SKILL.md` with the two in `styles/` are drawing skills. Lucide Animated and AnimateIcons also serve a `skill.md`. Nothing looked malicious.

## Part B. The shape of the source

Method: `research/survey.mjs` in the scratchpad parses each TSX file with the TypeScript parser and evaluates the syntax tree with a small interpreter. No downloaded code was run. "Fits" means the script produced a complete JSON record of the SVG, variants, transitions and the start and leave steps. **No record has been played or compared by eye yet.**

### Lucide Animated: 466 of 469 fit

With the 6 unknown drawings left out, 460 icons are both allowed and convertible.

**The three that don't fit**

| Slug | Why |
|---|---|
| `keyboard` | React state, an effect, and random delays per key |
| `volume` | Swaps two different drawings with `AnimatePresence` |
| `wifi-low` | A timer hides its question mark after 1.5 s |

All three can be written by hand.

**Template**

- 450 files use one `useAnimation`, 18 use several, and `volume` uses none. No file uses `useAnimate`, CSS keyframes or `layout`.
- 420 play one label, `animate`, on hover. The rest need a short list of steps: start several parts together, or wait for one step before the next. The record therefore needs `enter` and `leave` step lists, not one label.
- Imports are only `react`, `motion/react` and `@/lib/utils`. 467 files import `cn` from `@/lib/utils`; `ambulance` and `truck` don't.
- Every file wraps the SVG in a `div` with `onMouseEnter` and `onMouseLeave`, and offers `startAnimation` and `stopAnimation` through a ref. As soon as a ref is attached, hover stops working by itself (`concierge-bell` never plays on hover by itself, only through the ref; the script must take its steps from there).
- `size` defaults to 28 in 466 files and 24 in two. `className` goes on the `div`.
- **None respects reduced motion**, and none reacts to keyboard focus or tap.
- File size: median 2,974 bytes, smallest 2,321, largest 5,766 (`git-graph`). The record alone has a median of 933 bytes, a largest of 3,663, and all 466 come to about 502 KB.

**Motion features**

| Feature | Files |
|---|---:|
| Keyframe arrays | 362 |
| `pathLength` / `pathOffset` (text count) | 164 / 64 |
| Springs | 103 |
| `custom` per-part values | 78 |
| Endless repeat | 46 |
| Path shape morphs (`d`) | 22 |
| Animated SVG numbers (`x1`, `r`, `width`...) | 8 |
| `staggerChildren` (text count) | 8 |

Plain CSS would lose the springs and the path drawing, so the shared runtime should use `motion`. Magpie already depends on `motion` ^15.0.3, so no new package is needed. Lucide Animated was written against ^13.1.1, so version differences need a playback check.

**Things the script must handle**

- Leave plays `normal` in most files. `accessibility`, `link`, `login` and `logout` ask for a `normal` state they never define, so they don't return properly. Point them at their real rest state.
- `grip`, `grip-horizontal`, `grip-vertical` and `concierge-bell` do nothing on leave. They return to rest as part of the hover step.
- `cloud-download` and `cloud-upload` use reversed names: hover plays `initial`, leave plays `active`.
- `cigarette-off`, `roller-coaster` and `shredder` compute a delay from a missing value. Use 0.
- Seven icons pass a function to `start` (six chart bars and columns, and `scan-text`). The script turns each into two named steps.
- `chart-scatter` and `receipt-text` behave differently on hover than through the ref. The record keeps the hover version.
- 208 of the 466 set no starting state, so draw them from their plain attributes.
- 46 loop forever while hovered. On touch these need a stop rule.
- `construction` uses a fixed pattern id, `stripes`. Two copies on one page would clash, so make the id unique.
- Colours are `currentColor` throughout; no hard-coded colours were found. `flask` and `syringe` are filled instead of stroked, but both are already left out.

### AnimateIcons: 1,500 of 1,500 fit

- The most regular of the four. Each file has one component and the same props, and every one plays `animate` on enter and `normal` on leave. Only `link-icon` and `trash-2-icon` use more than one control.
- Imports are `react`, `motion/react` and `@/lib/utils`. `size` defaults to 24, with `duration`, `color` and `isAnimated` props.
- Reduced motion is already handled in the files. Focus and tap are not.
- Median file 3,446 bytes (lucide) and 3,740 (huge). Median record 1,000 and 1,284.
- `activity-icon` is the only endless loop.
- `mail-open-icon` and `mail-open-0-1-icon` build a clip id with `useId`, so the record needs a placeholder for it.
- Needed: the pilot's script with a second reader for variants defined inside the component. The survey script already reads them.

### Kubai

| Style | Definition | Fully described as data? |
|---|---|---|
| Two-tone, 822 | JSON: layers plus `moves` per layer | **Yes, all 822.** |
| Line, 1,463 | JSON: layers at three stroke widths plus named effects (`fx`) | **Yes, all 1,463**, once our player implements the effects. |
| Layered, 1,002 bases | JavaScript: an `svg()` string, a `target()` pose and a `draw()` function | **No.** The motion is code. |

- **Two-tone.** Moves are x, y, turn, scale, opacity and stroke drawing around a point. Timing is fixed: 480 ms in, plus 110 ms per extra keyframe, and 360 ms back. It holds its hover pose. Masks and cut-outs also need rendering. Median file 1,071 bytes.
- **Line.** 13 effects are in use: keys (795 icons), draw (296), rotate (154), wiggle (111), variable (85), bounce (52), from (31), orbit (26), beat (24), shake (23), scan (10), turn (4), leaf (1). The JSON names the effect and its settings, but the spring curves live in code, so we write or copy (MIT) those formulas. Keeping only the regular stroke and the outline look cuts the median from 3,524 to 583 bytes.
- **Layered.** 394 bases rewrite path shapes as they move, and 230 use sine or cosine. Most import shared helpers. The realistic route is to bundle the MIT core with each icon, or sample `draw()` into keyframes. It also uses gradients, filters and its own colour derivation, so "colour from the theme" needs extra work. Tried on 2026-12-26 by sampling `draw()` into keyframes, and left out: see the verdict.

## What this changes in the plan

1. Titanic's 61 stay in the index but get no copy button unless Icons8 confirms in writing.
2. The pilot is 460 icons by script, plus 3 by hand, with 6 left out: 463.
3. Magpie has to add the Lucide and Feather notices itself. Lucide Animated doesn't ship them.
4. One record format covers Lucide Animated and AnimateIcons: 1,966 icons fit, 1,959 of them allowed. Kubai two-tone and line need a second, small player. Kubai layered is left out.

## Not checked

- Playback, or how any converted icon looks.
- Icons8's own licence text.
- Kubai against paid sets and SF Symbols, and the layered Kubai style against any set.
- Lucide Animated on phones or with a screen reader.
