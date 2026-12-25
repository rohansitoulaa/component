---
type: design
project: component-library
task: T-006
updated: 2026-12-25
---
# Magpie: design

The site's look, then the one new screen pattern: the icon collection. Rohan's rules come first, then `Project.md`, then this note.

## The site's look

- From the magpie: blue-green ink with cream text and teal in dark, cream paper with deep teal in light. Bricolage Grotesque throughout.
- The blue-to-teal sheen appears in three places only: a card's border on hover, the current sidebar row, the light under the mouse.
- Colours come from `src/themes/default.css`. Site-only values live in `globals.css`. Tailwind's own colours and shadows are off.
- No italics, no square buttons, no small label above a heading, no em dashes, no ring or glow on text fields. Calm motion.

# Icon collection

**The idea.** A still wall of drawings where only the one you point at moves. Click it and its code is on your clipboard, while a tray at the bottom shows the piece you picked up and the wall stays where it was.

It is not a second gallery of cards, not a dashboard of filters, and not a page per icon.

**What the references taught**

| Site | Lesson taken |
|---|---|
| Lucide | Sections by category with a count list beside them work at 2,212 icons. Its detail box floats over the corner, so the wall never reflows. It hides names, which makes telling variants apart slow. |
| Phosphor | Names under the drawings, and detail that stays open while you move on to the next icon. Its large cells show only two or three rows at a time. |
| lucide-animated.com | Pointing at a tile is enough to see the motion. About 21 tiles per screen and no categories: fine for a showcase, slow for finding. |

This page sits between them: about 50 named icons on a 1440 by 900 screen.

## Rules of behaviour

1. **Click or Enter copies the icon and opens it in the tray.** One target per tile, no second button inside it. Clicking the next icon copies that one and swaps the tray.
2. **A tap on a touch screen plays the icon and opens the tray, but does not copy.** A phone has no hover, so the tap is how you look. Copy sits under the thumb in the tray. Decide by `event.pointerType === "touch"` on that click, not by screen size.
3. **What you see is what you copy**, everywhere: the tile's drawing, the version chosen in the tray, the stroke set in the tray.
4. **Opening, copying and closing never change the search, the filters or the rendered list.** Only rule 5 can scroll the page.
5. **The tray never hides the icon just picked.** If the tray's final box would cover the tile, scroll by exactly the hidden height plus 8px, once. Measure the tray's final position, not its position while it is entering.
6. **Opening the page from a link with an icon in it** opens the tray, copies nothing and doesn't move focus.

## Layout

Page order: heading, one line of facts, filters, icons with the tray, category list. The left edge of the heading, the search field and the grid is one line.

| | 1440 | 768 | 375 |
|---|---|---|---|
| Content width | 1105 (after sidebar, padding, scrollbar) | 433 (the sidebar shows from 768) | 343 |
| Grid | 865 wide, 8 columns | 4 columns | 4 columns (3 at 320) |
| Tile | about 101 by 104 | about 102 by 104 | 80 by 104 |
| Gap | 8 | 8 | 8 |
| Categories | list on the right, 208 wide, 32 from the grid | select | select |
| Sticky | header 64; category heading at 64; category list at 64 | header 64; category select at 64, 56 high | same as 768 |
| Tray | in the grid's column, 16 from the bottom, one row, about 122 high; with versions two rows, about 146 | two rows, about 146 (202 with versions below 448 wide) | same as 768 |

- Columns: `repeat(auto-fill, minmax(76px, 1fr))`, and `minmax(96px, 1fr)` from 768. The tile is always 104 high, so a section's height is `rows * 104 + (rows - 1) * 8`.
- The category list appears from 1280. It needs its own scroll: `max-height: calc(100dvh - 64px)`, thin scrollbar.
- Space: 8 from heading to facts, 24 to the columns, 32 between sections, 8 above and below a section heading.
- Text: `h1` as on the other category pages. Section `h2` 24/32 semibold with its count beside it at 14 in `muted-foreground`. Tile name 12/16. Category row 14/20, count 12.
- Sections, headings and sticky parts sit on `background`. No panel behind the grid.
- Layers inside the page: section heading 5, category select 6, tray 8. All stay under the header (10).

The tray is `position: sticky; bottom: 16px` at the end of the grid column, not `fixed`. That aligns it to the grid without measuring and lets the last row scroll clear of it. A 16px strip of `background` under it stops half-tiles showing below. On phones add `env(safe-area-inset-bottom)` to the 16.

## Search: one field

The header field is the icon search on this page. There is no second field.

- On `/icons/collection` its placeholder and label read "Search icons", and it writes `q` to this address, keeping the other parameters. Everywhere else it works as today.
- **Shared change, `src/gallery/search-field.tsx` only:** the "am I home" test becomes "does this page have its own results", true for `/` and `/icons/collection`. `toHref` builds from the current path and parameters, and placeholder and label follow the path. Moving to or from the collection must not carry the old text over.
- Component search stays one step away: "Search components for “…”" in the no-result state, and All components in the sidebar.
- Results update on every letter from the loaded index. Render them as a deferred update so typing never waits.
- Order: exact name, name starts with the word, a word of the name, search words, category. Ties go alphabetically.
- While searching, sections give way to one list under "9 icons for “bell”". The category list stays, with counts for this search. Categories at 0 stay in place, dimmed and not clickable, so nothing jumps.

Why not a second field: two fields 100px apart, both starting "Search", make people read before they type.

## Categories

- **On arrival:** every category as a section, alphabetically, "All" current. No featured row and no intro. The first icons are in the first screen at every width.
- **A category is a filter, not a jump.** Picking one shows that section alone and goes to its top. There is one way to use the list, it can be linked, and it works the same at 7,400.
- From 1280: a list of links with counts, "All" first. Rows are 28 high, so about 28 fit at 900. Hover `muted`, current `secondary`. The sheen stays out of it.
- Below 1280: one native select, "All categories" first, with categories at 0 disabled. Native because 27 choices are quickest in the phone's own picker.
- The section heading is sticky from 1280, so you know where you are deep in a long list.
- Keep the list's own scroll position when a category is picked. When arriving by link, bring the current row into view.
- Names and order come from the index. A name must fit one line in about 145px. "Commerce & Finance" is the longest that was tried.

## The tile

Drawing 28px, 20 from the top, always in `foreground`. Name 12 below it, two lines at most, breaking at a hyphen, centred, in `muted-foreground`. Show the slug (`bell-ring`), because that is what an agent or a file is called. Only Hugeicons' numbering is shown shorter: `behance-2` for `behance-0-2`, which would read like the "0 to 1" of `arrow-down-0-1`. Ids, links and file names keep the slug. A name that is too long is cut in the middle, and its last word always stays whole: `chart-no-axes…` / `decreasing`. No two tiles in one list may show the same text. Where two icons have the same slug, both tiles show the icon's own name instead: `trash` and `backspace`, not `delete` twice. No border and no fill: hundreds of outlined boxes read as a cage.

| State | What it looks like |
|---|---|
| Rest | drawing and name on the page |
| Hover (mouse) | `muted` fill, name in `foreground`, plays once after 80 ms |
| Keyboard focus | the site's 2px `ring` outline, plays once after 80 ms |
| Press | drawing scales to 0.92 |
| In the tray | `secondary` fill, name in `foreground`, `aria-pressed="true"` |
| Copied | name reads "Copied" in `primary`, semibold, for 1.2 s, then the name returns |
| Not copied | name reads "Not copied" in `destructive`, 1.2 s. The tray explains |
| Waiting for its drawing | the name, and a still 28px `muted` square with a 6px radius. Nothing shimmers |
| Drawing arrived | swaps in at the same size, fading over 150 ms. If the pointer is already there, it plays once |
| Drawing failed | the square shows a still retry arrow. The accessible name is "bell, didn't load, try again". Clicking tries again |

- Only the newest copy shows "Copied". Each new one clears the last at once.
- The 80 ms wait means crossing the grid doesn't leave a trail of moving icons.
- Load the code to copy on hover or focus, so the click has it. If it isn't there yet, start the clipboard write inside the click with a pending value, or Safari refuses it.
- The sheen doesn't come here. It is for cards, and it would flash on every tile the pointer crosses.

## The tray

One tray for the whole page. It holds one icon, stays until closed, and swaps its contents in place.

**Closed (default).** Preview, name, source and licence, versions when there are more than one, TS/JS, Copy, Code, close.

- Preview: 96px box with a 56px drawing; 64 and 40 in the two-row form. Fill `muted`. It plays once when an icon is opened with a pointer, and again on hover or tap.
- Name in 20/28 semibold (18/24 in two rows). Below it "Lucide Animated, MIT and ISC", with every licence the icon needs. The library name links to that icon's source page, the licences to their notices on the licences page. On touch both links have a 44px target.
- If the copied code needs a package, the line ends with it: "Lucide Animated, MIT and ISC. Needs motion." Show it only when true.
- TS/JS is the site's Segmented Control. The choice is remembered on this device and starts at TS. Changing it changes the code shown and copies nothing. This is its only place on the page, and the first pick shows it.
- Copy is the one `primary` button. Code is outlined.
- One row when the tray itself is at least 640 wide and there is one version, otherwise two rows. Use a container query. In two rows, buttons and choices are 44 high; in one row, 40.

**Short screens.** The picked tile stays whole between the sticky parts and the tray, and the tray never goes under the header.

- The code box is 40% of the screen high, 128 to 320px, and gives up height down to 128 to leave room for the tile.
- When even that doesn't fit, such as 844x390 or 320x568, Code covers the tile while it is open, and picking another tile closes it.
- Up to 512px high, the category select scrolls away with the page.
- From 448px of tray width, versions share the second row with the buttons.
- Near the top of the page the tray can hang below the screen, because it can't leave its column. Opening Code then scrolls the page until the whole tray is on it.

**Open (Code pressed).** Above the code, one control: Stroke, 1 to 3 in steps of 0.25. It changes the preview and the copied code, and returns to the icon's own value on the next pick, so no hidden setting follows you. Leave it out for drawings without strokes. The code uses the site's `CodeBlock` look, without its own copy button, at most 40svh or 320px high, scrolling inside its box. Code stays open from icon to icon until pressed again.

No size control: a copied icon takes its size from where it is placed, and a larger preview would teach nothing. No install command: Rohan's rule for component pages holds here. Agents get it from `/r/`.

The tray isn't a dialog. It is a `region` named "Picked icon", with no backdrop, no focus trap and no scroll lock. Escape closes it from anywhere in the grid or tray, and focus goes back to the tile.

## Several libraries

**Concepts.** The same icon in several libraries is one tile on the wall and several versions in the tray. The index decides what belongs together. A tile draws the first version that passes the filters, in this library order: Lucide Animated, AnimateIcons, Kubai, and within a library in the index's order. Two-tone drawings come after every line drawing, so a two-tone one leads only when there is no line version or the style filter asks for it.

- A tile carries no number or badge. Its accessible name says "bell, 4 versions".
- In the tray, versions are a row of 44px buttons with 24px drawings that play on hover, focus or tap. Choosing one follows the tile's rules: click copies, tap only shows. The source line changes with it, including the style when that library has several: "AnimateIcons, Hugeicons style, MIT and ISC".
- Each version button is named by library and style. If they don't fit, the row scrolls inside itself.
- With versions, the tray always has two rows. The versions start the second one and the buttons end it, so at 1440 even ten versions show side by side.

**Library and style filters.** Two native selects, "All libraries" and "All styles", above the category list from 1280, and side by side above the category select below that. They scroll away; only the category select sticks.

- A filter shows only if it has two or more real choices. With one library there is no library select, and the facts line names the library instead. The style select offers only styles in the chosen library and disappears when there is one.
- A choice that empties another resets that one to "All": choosing a library without the current style returns style to "All styles".
- With a filter on, tiles still merge versions, but only those that pass it.

**Counts.** Everything counts tiles: sections, the category list, "All", and search results. The facts line gives that number too and never mentions versions.

**A library that isn't allowed** doesn't appear anywhere: no locked tiles, no greyed choice. The page has to look finished with one, two, three or four.

**At full size.** Draw only rows within about 600px of the screen. A section keeps its computed height, so the scrollbar and sticky headings are right from the start. The focused tile stays in the page even when scrolled away. Fetch drawings per visible group, never all at once.

## Address

`/icons/collection?q=&category=&library=&style=&icon=`

- Leave out empty values. `icon` is the version's own id, so a link opens the exact version.
- Category, library and style add a step to Back. Letters typed and icons picked replace the current step, so Back leaves the page after one press, not after twenty icons.
- Back and Forward restore filters, search, tray and scroll place.
- An unknown category, library or style counts as "All". An unknown icon leaves the tray closed.

## Keyboard and screen readers

Tab order: header search, category select (below 1280), selects for library and style where they come first, **the grid as one stop**, tray, category list (from 1280, to the right of the grid on screen and after it in the page).

| Key | In the grid |
|---|---|
| Arrow left, right | previous, next icon, continuing across rows and sections |
| Arrow up, down | the tile above or below, nearest by position, also across sections |
| Home, End | start, end of the row |
| Ctrl Home, Ctrl End | first, last icon |
| Page Up, Page Down | one screen of rows |
| Enter, Space | copy and open in the tray. Focus stays on the tile |
| Tab | to the tray if open, else onward |
| Escape | close the tray |
| / | to the search field, only while focus is in the grid |

- Arrow down in the search field goes to the first result.
- The grid remembers its last tile. After a new search or filter it starts at the first.
- Moved focus must be visible: `scroll-margin` of 128 above, and the tray's height plus 24 below.
- Each section is a `role="grid"` labelled by its heading, with row and cell roles and true row and column counts, because most rows aren't in the page. All of them share one tab stop.
- The drawing is hidden from screen readers. The tile's name is the icon's name.
- One polite `status` announces results after a 500 ms pause in typing, and each copy.
- Every hit area is at least 44 high on touch.

## Empty, loading, error

| Case | What shows |
|---|---|
| First load | the first category's names come with the page, so there is no blank screen. Drawings fill in |
| No result | "Nothing matches “buton”.", up to six search words as buttons, then the link to component search |
| No result in this category, but some elsewhere | "Nothing in Weather matches “cart”." and one button, "Search all categories" |
| No result because of library or style | "Nothing matches “cart” in AnimateIcons." and "Clear filters" |
| Index failed | "The icons didn't load." and "Try again". Heading and header stay |
| One drawing failed | the tile state above; the rest is unaffected |
| Code failed | tile shows "Not copied". Tray: "The code for bell didn't load." and "Try again" |
| Clipboard refused | the tray opens its code, selects all of it, and says what to press |

The words are the nearest ones that find something (`suggest` in the engine), six at most. When nothing is near: arrow, user, heart, check, settings and bell, as far as they find something.

## Copy

British spelling, as on the site. Use these strings as they are.

| Where | Text |
|---|---|
| Sidebar row, page title, `h1` | Icon collection |
| Facts, one library | 452 animated icons from Lucide Animated, under the MIT and ISC licences. |
| Facts, several | 4,027 animated icons from 3 libraries. Licences |
| Search field | Search icons |
| Selects | All categories / All libraries / All styles |
| Category list, first row | All |
| Results heading | 9 icons for “bell” / 1 icon for “bell” |
| Results heading in a category | 3 icons in Weather for “sun” |
| Tile after a copy | Copied / Not copied |
| Tray | TS / JS / Copy / Copied / Code / Stroke. Close is an icon named "Close" |
| Needs a package | Needs motion. |
| Clipboard refused, keyboard | Your browser blocked the copy. The code is selected, press Ctrl C. (⌘ C on a Mac) |
| Clipboard refused, touch | Your browser blocked the copy. The code is selected, hold it to copy. |
| Announced | bell copied as TypeScript / bell copied as JavaScript / bell was not copied / 9 icons found |
| Card on `/icons` | Icon collection. 452 animated icons, sorted by what they are for. |
| Licences page | Icon licences, with the link "Icon collection" beside it |

Counts come from the index. Names of libraries are written as their makers write them.

## Motion

| What | How |
|---|---|
| Icon on hover, focus, tap | its own motion, one pass, after 80 ms (tap: at once). A source that repeats for ever is cut to one pass. If the pointer leaves, it finishes and rests |
| Tile fill and name colour | 150 ms `ease`, only where hover exists |
| Press on a tile | drawing to 0.92, 120 ms, `--ease` |
| Press on a button | 0.97, 120 ms, `--ease` |
| Tray enters | up 16px with a fade, 240 ms, `--ease` (`cubic-bezier(0.22, 1, 0.36, 1)`) |
| Tray leaves | down 8px with a fade, 160 ms, `--ease` |
| Next icon in an open tray | no transition. The preview plays |
| Code opens and closes | height, 180 ms `ease-out`, as in `panels.tsx` |
| Drawing arrives | fade, 150 ms |
| Scroll to uncover the tile | with the tray, 240 ms |
| Search, filters, category | none. Results change at once |

- Anything started from the keyboard has no transition: the tray, the code and the scroll appear at once. The icon itself still plays on focus.
- Use transitions, not keyframes, for the tray, so a quick close reverses from where it is.
- Reduced motion: icons stay still in the tile and the tray, the tray and code appear at once, scrolling jumps. Fills and "Copied" still change.
- Nothing on the page moves unless someone points, taps or focuses.

## Way in

- **Line under the heading of `/icons`:** "1 component and 452 animated icons".
- **Sidebar:** one row, "Icon collection", first under Icons. No count, because the count beside "Icons" counts components.
- **`/icons`:** one card in the same grid as Animated Icon and in the same form: twelve still drawings above, title and one sentence below, sheen border on hover. It takes the place next to Animated Icon, so the page stops looking half empty.
- Neither touches component search, and the home page doesn't change.

## Licences

- `/icons/collection/licences`: one `h2` per library with its link, its copyright line and the full licence text. Also any second notice a library passes on, such as Lucide's own. The licence check decides what goes here.
- Linked from the facts line and from each icon's source line, straight to that library.
- Every copied file starts with one comment: icon, library, licence, copyright holder, link. If a licence asks for its full text in copies, the comment carries it.
- Under the Brands heading, one line: "Logos belong to their owners. Check their brand rules before you use one."

## Colours

Existing tokens only. Contrast, worked out from the theme values:

| Text on background | Light | Dark |
|---|---|---|
| tile name on `background` | 6.1 | 8.5 |
| "Copied" on `secondary` | 5.5 | 4.9 |
| "Not copied" on `secondary` | 5.0 | 5.1 |
| source line on `popover` | 6.6 | 6.2 |
| Copy button | 6.9 | 7.9 |

`secondary` against the page is faint in light mode (1.2), so the fill alone must not say which tile is picked. The name also turns to `foreground`, the tray names the icon, and `aria-pressed` carries it.

## Sketch

`C:/Users/rohan/AppData/Local/Temp/claude/s/167391033135/scratchpad/design/icon-collection.html`, with all 469 Lucide Animated drawings. Add to the address: `?mode=light`, `?libs=2` (adds AnimateIcons' 1,500), `?open=bell`, `?code`, `?q=heart`, `?hold=yes` with `open` (Copied stays), `?hold=no` with `open` (blocked copy), `?loading`.

The sketch stands in for some things. Every icon does the same small swing, the categories are a rough guess, the style select does nothing, the logo is missing, the code is simplified, and all tiles are in the page at once. This note wins where they differ.

## Ruled out

- **A second search field on the page:** competes with the header.
- **A detail panel at the side:** takes three columns from the grid or pushes out the categories.
- **A dialog per icon:** open, copy, close, for every icon in a row.
- **A copy button inside each tile:** a small second target, and two things to focus in every tile.
- **Tapping copies on touch:** every look would overwrite the clipboard, and Android shows its own notice each time.
- **Icons without names:** twice as many fit, but `bell-ring` and `bell-electric` can't be told apart, and touch has no tooltip.
- **One tile per version:** four near-identical bells in a row at full size.
- **Version counts on tiles:** tried in the sketch. With two libraries nearly every tile said "2".
- **Size and colour controls, favourites, picking several, sorting, grid density:** options nobody asked for.

## Open doubts

- Click copies at once, so clicking only to look replaces what was on the clipboard. Watch Rohan use it. If it annoys him, click opens and Copy copies; nothing else changes.
- Rohan asked for a Customize panel on every component. Here it is only Stroke, inside Code. Size or colour would go in the same row.
- The header field changes meaning on one page. The placeholder is the only sign of it.
- Settled by the lead: Kubai's icon definitions are MIT and may be passed on (`LICENSING.md`, first section). Only its skill, website and restyling engine are restricted. Titanic stays out.
