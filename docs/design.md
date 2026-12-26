# Section design

How the 29 page sections in Magpie look, what they say and how to build them. Photos are in [photos.md](photos.md). Library rules (folder, `meta.ts`, `demo.tsx`, tokens) are in the [README](../README.md) and still apply.

**The idea:** every section belongs to a business with a real day going on in it. A roofer finds the leak, a hotel runs on the tide, a potter ships bowls, a night shift leaves a note. If a section would still make sense with the business name swapped, it isn't finished.

- [1. What makes it look designed](#1-what-makes-it-look-designed)
- [2. The four businesses](#2-the-four-businesses)
- [3. The 29 sections](#3-the-29-sections)
- [4. What the gallery needs](#4-what-the-gallery-needs)
- [5. Build order](#5-build-order)
- [6. Eight parts for an app](#6-eight-parts-for-an-app)

## 1. What makes it look designed

### Grid and width

|                                 | 375                 | 768        | 1440                 |
| ------------------------------- | ------------------- | ---------- | -------------------- |
| Side space                      | 16                  | 32         | 80                   |
| Content width                   | 343                 | 704        | 1280, and never more |
| Columns                         | 1 (cards may use 2) | 12, gap 24 | 12, gap 32           |
| Space above and below a section | 48                  | 64         | 80                   |
| Heading to its text             | 12                  | 16         | 16                   |
| Heading group to content        | 32                  | 40         | 48                   |
| Between items                   | 24                  | 24         | 32                   |
| Inside a panel                  | 16                  | 24         | 32                   |

```tsx
<section className="px-4 py-12 md:px-8 md:py-16 xl:px-20 xl:py-20">
  <div className="mx-auto w-full max-w-7xl"> ... </div>
</section>
```

- Tablet layouts start at `md` (768), desktop layouts at `lg` (1024). At 1024 the side space is still 32.
- Spacing only from 0, 2, 4, 8, 12, 16, 24, 32, 40, 48, 64, 80, 96.
- **One or two left edges per section.** At 1440 pick from column 1 and one more (5, 6 or 8). A third edge needs a reason.
- Splits are uneven: 5 and 7, 4 and 8. Six and six only when both sides hold the same kind of thing.
- The page fills at least 10 of the 12 columns. Text stays under 65 characters a line inside that.
- Left-aligned by default. None of the 29 centres its heading over its content.
- Nothing scrolls sideways from 320 up. Photo tracks use `minmax(0,1fr)`. Find what overflows, don't hide it.
- Full-height sections use `svh` with a pixel minimum, never `vh`.

### Type

All sizes are Tailwind steps, in the theme's own font.

| Role                                  | 375 | 768 | 1440 | Weight and spacing                 |
| ------------------------------------- | --- | --- | ---- | ---------------------------------- |
| Display (big-headline hero, clock)    | 48  | 72  | 96   | 700, -0.03em, line height 1        |
| Hero                                  | 48  | 60  | 72   | 700, -0.03em, line height 1        |
| Hero in half a width                  | 36  | 48  | 60   | 700, -0.03em, line height 1 to 1.1 |
| Section heading                       | 30  | 36  | 48   | 600, -0.02em                       |
| Item heading                          | 20  | 20  | 24   | 600                                |
| Lead text                             | 18  | 18  | 20   | 400                                |
| Body                                  | 16  | 16  | 16   | 400                                |
| Small: labels, prices per unit, legal | 14  | 14  | 14   | 400 or 500, never lighter          |

- At most four sizes in one section. The largest is at least twice the next one in a hero.
- Headings `text-wrap: balance`, text `text-wrap: pretty`. Prices, times and counts use tabular figures.
- Hero headline: nine words at most, three lines at most at 375. Then one sentence and one or two actions.
- Sentence case. Curly quotes and apostrophes. A quote mark hangs outside the text edge.
- Each section takes `headingLevel` (hero defaults to 1, the rest to 2).

### Colour

- Theme tokens only. `primary` is for the one main action, a selected state and one accent at most.
- A section may be dark on a light page. Put this on it, and every token inside follows: `[color-scheme:dark] bg-background text-foreground`. Checked in a sketch with this theme.
- Neighbouring sections change by ground: `background`, then `muted`, then a dark one. Not by a line between them.
- **Text on a photo** needs a scrim in the photo's quiet area, made from `--background` in a dark scope. It stays strong as far as the words go and then eases out. `hero-photo` has three: down a phone, up from the bottom, and an ellipse from the left from 1024 up, so the rest of the photo keeps its light. At its default of 80 they gave the hotel hero at least 7:1 at 1440 and 6:1 at 320 and 375, measured on the brightest pixel behind the text. This is the one for phones:

  ```css
  linear-gradient(to bottom,
    color-mix(in oklab, var(--background) 80%, transparent),
    color-mix(in oklab, var(--background) 73.6%, transparent) 35%,
    color-mix(in oklab, var(--background) 54.4%, transparent) 55%,
    color-mix(in oklab, var(--background) 16%, transparent) 75%,
    color-mix(in oklab, var(--background) 4%, transparent) 85%,
    transparent 95%)
  ```

- A photo scrim is the only gradient. No gradient grounds, text or borders.
- Errors and urgency are said in words. Colour only supports them.

### Pictures

- Four shapes: 4:3 (pots, workshop), 4:5 (people, rooms), 21:9 (one wide view), and full bleed. One section uses one shape, two at most.
- Corners follow `rounded-xl`; a picture inside a padded panel uses the panel's radius minus the padding. A picture that touches the edge of the screen has no corners on that side.
- No border, tint or shadow on a photo. The photo sits beside the words it shows.
- Text goes on a photo only in the hero that is a photo. Elsewhere it sits under or beside it.

### Shape and controls

- A panel (`card` ground, `border`, `rounded-xl`) is for something you can act on: a form, a bill, a plan. Text and pictures stand on the page without a box. Never a panel in a panel.
- Lists are separated by space, or by a full-width `border-border` line when they're long.
- Buttons: the library's `Button`, `lg` in heroes and forms, `md` elsewhere. Text never wraps. Two buttons that don't fit stack at full width.
- Text fields: focus changes the border only, no ring. Buttons and links keep their focus ring.
- Touch targets are at least 44 high at 375.

### Motion

One moving moment per section, and most have none on load.

| Where                                                       | What moves                        | With                                                   |
| ----------------------------------------------------------- | --------------------------------- | ------------------------------------------------------ |
| Hero with strong animation                                  | Night opens into morning          | `mask-transition`                                      |
| Roofline, road on the map, string on the parcel, tide curve | A line draws once when seen       | `line-draw`, 900ms                                     |
| Price or total changes                                      | The number rolls                  | `count-up`, 200 to 300ms                               |
| Full-screen menu                                            | Opens as a circle from its button | `clip-path`, 400ms, links 40ms apart                   |
| Cart drawer, phone menu                                     | Slides in and follows the finger  | Base UI `drawer`, 300ms, `cubic-bezier(0.32,0.72,0,1)` |
| Photo swaps with the list beside it                         | Crossfade                         | opacity, 200ms                                         |
| Everything you hover or press                               | Colour, or 0.97 on press          | `duration-(--duration) ease-(--ease)`                  |

- Only transform, opacity and `clip-path` move. Nothing loops. Entrances are never needed to read the content, which is there with scripts off.
- Closing is faster than opening. Everything can be stopped halfway and turned round. Nothing moves for a keyboard shortcut.
- Reduced motion: lines are already drawn, circles and slides become a 150ms fade, numbers just change.
- Hover effects sit behind `@media (hover: hover) and (pointer: fine)` and always have a touch equivalent.

### Worn out, don't build these

- Small label above a heading. Tracked capitals. 01, 02, 03 on things that have no order.
- Three equal cards with an icon, a title and two lines. Coloured tile behind an icon.
- Centred headline, centred line, two centred buttons, screenshot below in a drawn browser window.
- Purple to blue anything, glowing blobs, grid paper or dots as a ground, glass cards.
- Rows that swap picture left, picture right, picture left.
- Three pricing cards with the middle one raised and a "Most popular" ribbon.
- Round face, five stars, "Game changer!". Strips of customer logos. "10,000+ happy customers".
- Every section fading up on scroll. Words that change in the headline. Cards that tilt for no reason.
- "Elevate", "seamless", "effortless", "Welcome to", "Get started", "Learn more", "Submit".
- Status dots, dots between facts, arrows stuck to link text, one-sided coloured card borders.
- A dark footer with four grey columns nobody can read.

## 2. The four businesses

All invented, towns included. A web search on 2026-12-25 found no roofer called Thackle, hotel called Tidewaiter, stoneware shop called Dunnock or software called Leftnote. Email addresses end in `.example`, phone numbers come from ranges kept for fiction. Each component page says in its notes: "The business, people and prices are made up."

**Copy rules for all:** plain words, a scene instead of a claim, no em dashes, no exclamation marks. Don't name the feeling ("trusted", "peaceful"). Quotes only from invented people, told as a small story, never beside a face.

### Thackle Roofing

- **Sells:** roof repairs and new roofs in asphalt, cedar and metal, from a yard in Marrow Creek. Josie Thackle runs it.
- **Voice:** someone at the bottom of your ladder. Short, dry, says what's wrong and what it costs.
- **Facts:** (541) 555-0142, josie@thackle.example, Monday to Friday 7 to 5. The yard is at 14 Mill Road, Marrow Creek. Towns: Marrow Creek, Tilden, Upper Sawyer, Halfway, Pine Fork. US dollars.
- **Photos:** daylight, blue sky, people small against the roof.
- **Sounds like:** "The rain found a way in. We'll find it." "Painting over it won't help. We've all tried."

### Tidewaiter

- **Sells:** nine rooms, breakfast and dinner in an old stone customs house at Saltreath. A tidewaiter was the officer who waited for ships to come in on the tide.
- **Voice:** quiet and exact. Gives you times, not adjectives.
- **Facts:** 01632 960117, desk@tidewaiter.example, The Old Customs House, Saltreath. Rooms £145 to £210 a night with breakfast. Pounds, 24-hour times.
- **Tides used in every demo:** Fri 11 June 2027 low 03:52, high 10:05, low 16:17, high 22:30. Sat 12: 04:41, 10:54, 17:06, 23:19. Sun 13: 05:30, 11:43, 17:55.
- **Photos:** dusk, stone, lamps, hands at work.
- **Sounds like:** "The tide leaves at four. You don't have to." "Breakfast is until eleven. Nobody has ever been turned away at five past."

### Dunnock

- **Sells:** plain speckled stoneware, thrown in small batches and posted. A dunnock is a small brown bird nobody notices.
- **Voice:** dry and practical. Talks about soup more than craft.
- **Facts:** hello@dunnock.example, Unit 4, Lower Kiln Lane, Hathersby. Pounds, VAT included. Delivery £5.50, free from £75.
- **Photos:** white pots, pale counter, dark wall.
- **Sounds like:** "Bowls for soup eaten standing up." "It goes in the dishwasher. We aren't precious."

| Product        | Price                             | Size          | Good for                | Photo            |
| -------------- | --------------------------------- | ------------- | ----------------------- | ---------------- |
| Breakfast bowl | £26                               | 14 cm, 550 ml | soup, porridge          | `breakfast-bowl` |
| Small bowl     | £18                               | 11 cm, 300 ml | soup, olives, ice cream | `small-bowl`     |
| Cup            | £22                               | 220 ml        | coffee, tea             | `cup`            |
| Mug            | £28                               | 350 ml        | coffee, tea, soup       | `mug`            |
| Pasta bowl     | £32                               | 21 cm         | pasta, stew             | `pasta-bowl`     |
| Serving bowl   | £68                               | 28 cm         | pasta, salad            | `serving-bowl`   |
| Lidded jar     | £46                               | 500 ml        | salt, sugar             | `jar`            |
| Pourer         | £54                               | 24 cm         | oil, flowers            | `pourer`         |
| Dark jug       | £58                               | 20 cm         | water, flowers          | `dark-jug`       |
| Tall bottle    | £62, sold out, next firing 14 May | 27 cm         | flowers                 | `bottle`         |

Every demo cart holds 4 breakfast bowls (£104) and 2 mugs (£56). Total £160, delivery free, of which VAT £26.67.

### Leftnote

- **Sells:** software where the night shift writes down what happened and the morning reads it before the lights are on. For kitchens, bakeries and care homes.
- **Voice:** a tired, kind colleague. Notes sound typed with one thumb.
- **Facts:** (503) 555-0188, hello@leftnote.example. US dollars. $19 a month for one place, $49 for two to five, $9 a place from six. A year costs ten months.
- **People in the notes:** Odile (nights), Marcus (mornings), Reyes (repairs).
- **Look:** the real product built in HTML. Night on one side, morning on the other.
- **Sounds like:** "Written at 23:40. Read at 05:55." "Freezer two is acting up again."

## 3. The 29 sections

**For all of them**

- Folder and function names as given: `hero-split` exports `HeroSplit` and `HeroSplitProps`.
- Content comes in through props. Text props are `ReactNode`, pictures are a `ReactNode` such as `<img>` that the section crops, links are `{ label, href }`, and `linkComponent` takes Next's `Link`. Every visible word has a prop with an English default.
- `headingLevel` (not on headers and footers, which have no heading), `className` and the root element's own attributes work everywhere and aren't repeated below.
- `Button` only renders a `<button>`. Anything that goes somewhere, phone numbers included, is a link with `getButtonClass({ variant, size })` from the same file. A section that calls it starts with "use client".
- A part that is always dark needs the class `dark` and `[color-scheme:dark]`: shadcn projects switch their colours by the class, this site by `color-scheme`.
- "Today" and "now" are always props, so the server and the browser agree.
- Anything sent can return a promise: the button waits, the choices stay if it fails, and one line says what to do.
- Colour and corner controls come on their own. The options below are the extra ones.
- Copy in quotes below is the demo copy.

### Header

Four different jobs: one phone call, a large catalogue, a long page, a mood.

#### 1. `header-simple`, Thackle Roofing

A bar for a trade where people want to ring. The phone number is the button, and the hours say in words whether anyone will answer.

- **375:** 64 high. Wordmark left, "Call" button and menu button right. The menu opens under the bar as a full-width list, 48 a row, with the hours at the end.
- **768:** the number replaces "Call" and the hours move out of the menu.
- **1440:** 80 high. Wordmark on column 1, links from column 5, then "Open until 5" and the number at the right edge. Links that don't fit go into the menu at any width, all of them together.
- **Uses:** `icon-button`, `copy-button`.
- **Remember it by:** from 1024 with a mouse, where a tap can't call, the number has a copy button that turns into a tick.
- **States:** closed ("Back at 7 tomorrow"), current page (weight and `aria-current`), menu open, stuck to the top with a border. The browser's Back closes the menu. Without scripts the links stand open under the bar, which then doesn't stick.
- **Options:** `sticky` switch, `linksAlign` start/end, `showHours` switch.
- **Props:** `logo`, `links`, `phone { label, href }`, `hoursLabel`, `sticky`, `linksAlign`, `menuLabel`.

#### 2. `header-mega`, Dunnock

A shop menu sorted by what's for dinner, not by product type. The panel has one large picture that changes with the link you point at.

- **375:** wordmark, search, bag. The menu is a full-height drawer: "Soup and porridge", "Pasta and stew", "Coffee and tea", "Flowers", each opening its items below it. No pictures. The open search lies over the wordmark.
- **1440:** 80 high. Links that don't fit in the bar move into the drawer, at any width. "Shop" opens a full-width panel under the bar: links in two columns on 1 to 5, a 4:3 picture on 7 to 12 with the name and price under it.
- **Uses:** Base UI `navigation-menu` and `drawer`, `icon-button`, `search-field` (collapsible).
- **Remember it by:** point at "Pasta and stew" and the pasta bowl is there before you click.
- **States:** panel open (hover after 100ms, or click), arrow keys and Escape, bag with a count ("Bag, 6 items"), empty bag, drawer swiped away. A key press opens and closes at once.
- **Options:** `pictures` switch, `columns` 2/3, `bagCount` slider 0 to 12.
- **Props:** `logo`, `menus [{ label, groups: [{ label, href, links: [{ label, href, detail, image }] }], all }]`, `links`, `bagCount`, `bagHref`, `onSearch`, `columns`, `pictures`, `action`.

#### 3. `header-floating`, Leftnote

A bar for a long page. When you scroll it shrinks to a small floating bar that tells you which part you're reading.

- **375:** starts as wordmark and menu. Shrunk: wordmark, "Pricing", menu, centred, 16 from the top.
- **1440:** starts 1280 wide with all links. Shrunk: as wide as its words need, about 415 here, with wordmark, current part and "Start a free month". The part's name opens the list of parts.
- **Uses:** `button`, Base UI `menu`.
- **How it shrinks:** the ground is a full layer, and a second one a pixel larger for its edge, both cut by `clip-path: inset(0 X round R)`, and the two ends move with transform. Width is never animated. 300ms.
- **Remember it by:** the bar knows where you are.
- **States:** top of page, shrunk, back to full when scrolling up 80 or more, list open, no parts found (stays whole). The browser's Back closes the list. Without scripts the links stand under the bar below 1024. It waits while someone presses it, has the keyboard in it or has the list open. The page gets `scroll-padding`, so a focused element stops clear of it.
- **Options:** `shrinkAfter` slider 0 to 200, `expandOnScrollUp` switch, `position` top/bottom.
- **Props:** `logo`, `sections [{ id, label }]`, `action`, `shrinkAfter`, `expandOnScrollUp`, `position`.

#### 4. `header-fullscreen`, Tidewaiter

Only a name, "Book" and "Menu" over the page. The menu fills the screen with five large words and one picture.

- **375:** links at 48, one under the other, from the bottom up so the thumb reaches them. Today's tide under them. No picture.
- **1440:** links at 72 on columns 1 to 6, picture from just past the middle at full height to the right edge. The picture follows the link: Rooms, Kitchen, The house, Boats, Getting here.
- **Uses:** Base UI `dialog`, `button`.
- **Remember it by:** the last line: "Low water today, 16:17. The mud walk is open from three until six."
- **Motion:** opens as a circle from the Menu button, 400ms, closes in 250. The links come in 40ms apart and leave together. Turns round halfway. Reduced motion fades in 150ms.
- **States:** open, closed, current page, focus kept inside, Escape, page behind doesn't scroll, short screens scroll the list. Focus starts on the first link, or on the current page, and goes back to Menu. The browser's Back closes it, and a press while it closes opens it again. Without scripts the links stand under the bar.
- **Options:** `pictures` switch, `origin` button/top, `tone` dark/light.
- **Props:** `logo`, `links [{ label, href, current, image }]`, `action`, `footnote`, `origin`, `tone`, `barTone` (the words over the picture), `openLabel`, `closeLabel`.

### Hero

One is type, one is an object, one is a place, one is a tool, one is a moment.

#### 5. `hero-headline`, Thackle Roofing

The largest type in the library says the visitor's problem. The phone number comes straight after. The photo is a wide strip of roof that the fold cuts, so you scroll.

- **Copy:** "The rain found a way in. We'll find it." "Josie Thackle and her crew fix and replace roofs around Marrow Creek. Send a photo of the ceiling and she'll call you back the same day." Buttons "Call (541) 555-0142", "Send a photo".
- **375:** headline 48 on three lines, text, two buttons side by side (one under the other when they don't fit), photo 4:3 at `40% 60%`.
- **1440:** headline 96 over all 12 columns, so it breaks between its two sentences. Under it the text on 1 to 6 and the buttons at the right edge, on one bottom line. Photo 21:9 over all 12.
- **Line breaks:** no-break spaces in the title keep "a way in." and "We'll find it." whole at every width.
- **Uses:** nothing.
- **Remember it by:** the headline is about the leak, not the company.
- **States:** no photo (the ground becomes `muted` and the headline stays), long headline (drops one size over 45 characters).
- **Options:** `size` large/larger, `photoShape` 21:9/16:9, `photo` switch.
- **Props:** `title`, `description`, `actions`, `image`, `size`, `photoShape`.

#### 6. `hero-split`, Dunnock

A headline beside one pot. The photo runs off the right edge of the screen, and the pot carries its own name and price.

- **Copy:** "Bowls for soup eaten standing up." "Speckled stoneware, thrown in Hathersby. It goes in the dishwasher." Button "See the bowls".
- **375:** photo first, 4:5, edge to edge. Then headline 36, text, full-width button.
- **1440:** text on columns 1 to 5, centred on the photo's height. Photo from column 6 to the edge of the screen, straight under the header, 720 high or the first screen less 80, `50% 70%`.
- **Uses:** `button`.
- **Remember it by:** the tag: "Small bowl, £18", on a `background` plate at the foot of the photo, is a link to that bowl.
- **States:** no photo, no tag, tag focused, photo on the other side.
- **Options:** `imageSide` end/start, `phoneShape` 4:5/4:3, `bleed` switch, `tag` switch.
- **Props:** `title`, `description`, `actions`, `image`, `tag { label, price, href }`, `phoneShape`, `imageSide`, `bleed`.

#### 7. `hero-photo`, Tidewaiter

One dusk photo fills the screen. The words sit in the empty sky and the booking bar on the mud, so nothing covers the boat.

- **Copy:** "The tide leaves at four. You don't have to." "Nine rooms in the old customs house at Saltreath." Button "See free rooms".
- **375:** `min-height: max(44rem, 90svh)`. Headline 48 from 80 down. Photo at `30% 100%`, up to 1024, so the mast stands clear of the headline. The text breaks after "customs", so it stays clear too. The bar becomes a panel with its button at full width. The photo ends behind it, so the boat stays above it.
- **1440:** headline 72 in columns 1 to 5, from 96 down. The bar sits 32 above the bottom over all 12 columns: Arrive, Leave, Guests, button. An answer appears above the fields, so the button stays put.
- **Uses:** `text-field` (`type="date"`), `number-stepper`, `button`. Video: pass a `<video>` as `media`. It plays muted, has a pause button, and shows its poster with reduced motion.
- **Remember it by:** the headline is a time, and the photo is what it looks like then.
- **Dates** read "Fri 11 Jun" until someone is in the field, since a browser may turn day and month round.
- **States:** no bar, leaving before arriving ("Leave after Fri 11 Jun"), before `minDate` ("Arrive on Fri 11 Jun or later."), rooms free (the button becomes "Choose a room" and leads to the booking, until something changes), nothing free, video paused.
- **Options:** `scrim` slider 70 to 95 (default 80, below 70 the words get hard to read), `textPosition` top/bottom, `bookingBar` switch.
- **Props:** `title`, `description`, `actions`, `media`, `focus`, `narrowFocus`, `scrim`, `textPosition`, `children` (the bar). Exports `HeroBookingBar` with `action` (a GET, works without scripts), `onSearch` (returns text, or `{ text, action { label, href } }`), `defaultValue`, `minDate`, `maxGuests`, `locale`.
- **Watch:** measure contrast again for each new photo. The scrim is always dark, in both modes.

#### 8. `hero-product`, Leftnote

The product is the hero, and the headline is a note inside it. You're reading the thing before you know it's an advert.

- **Copy (as the open note):** "Freezer two is acting up again." By "Odile, 23:40". "It's at 26°F and climbing. Moved the dough to one. Reyes is coming at seven." Under the note, outside it: "Leftnote is where the night shift writes it down and the morning reads it first." Button "Start a free month".
- **375:** the open note only, headline 36, then "Seen" with "05:55 Marcus" beside it, then the sentence and the button.
- **1440:** one surface over 12 columns, 570 high. The night is dark in both modes: tonight's five notes on the left four columns, the open note with the headline at 60 and its replies on the right eight. The morning is a strip under it with "Seen", light in both modes. All times share one column, so 05:55 lands under 23:52. Sentence and button on one line under the surface.
- **Uses:** `button`, `checkbox` for "Seen".
- **Remember it by:** "05:55 Marcus" stands under the night from the start. Take the tick off and he hasn't read it.
- **States:** another note picked (the h1 stays in the page, the reader's view changes), seen and unseen, long note.
- **Options:** `showList` switch, `openNote` slider, `seen` switch.
- **Props:** `title`, `note { author, time, body }`, `notes` (each with an `id`, which "Seen" belongs to), `seenLabel`, `seenBy`, `seenText`, `onSeenChange`, `defaultOpen`, `onOpenChange`, `description`, `actions`, `showList`.
- **Watch:** no window bar, no coloured buttons, no fake cursor. It's a surface, not a drawing of a screen.

#### 9. `hero-motion`, Leftnote

A night kitchen opens into morning. A circle rises over the night scene like the sun, and the clock and the note change with it.

- **Copy:** "Written at 23:40. Read at 05:55." is the h1 in both scenes, so nothing jumps. Night shows Odile's note. Morning shows the same note with "Read it on the bus. Reyes comes at seven. Marcus".
- **375:** clock 96, headline 48, note, button. Text stays in the same place in both scenes.
- **1440:** headline, text and the button under it on columns 1 to 5, always on the night side. The clock and the note on the right half, where the sun comes up from the bottom corner. Morning leaves half night and half day, so it works as a still picture.
- **Uses:** `button`, `segmented-control` ("Night", "Morning"). The sun's edge cuts the switch like everything else: each scene has a picture of it, and the one that works lies unseen on top. Not `mask-transition`: it scales the scene that comes in, so the text would move.
- **Night** is `[color-scheme:dark]`, **morning** is `[color-scheme:light]`, whatever the page's mode.
- **Remember it by:** the reader can turn it back to night.
- **States:** plays once, 1.2 seconds after it's seen, then waits for the switch. Pressing during a change turns it round. Touching the switch before that stops it from playing. Reduced motion fades and starts on morning. Without scripts and on paper it is morning, without the switch. Links in the scene that is hidden can't take focus.
- **Options:** `duration` 500 to 1500, `autoPlay` switch.
- **Props:** `title`, `description`, `scenes [{ label, time, content }]` (night, then morning), `actions`, `autoPlay`, `duration`.

### Cards

Six ways to show several things, only one of them an even grid.

#### 10. `feature-grid`, Thackle Roofing

Not what the roofer offers, but what you've seen at home and what it usually turns out to be. One tall rain photo holds the grid together.

- **Copy:** heading "What have you spotted?" Then:
  - "A brown ring on the bedroom ceiling": "Usually the metal round a chimney or vent, not the shingles. One morning's work." From $380.
  - "Grit in the gutter after rain": "That's the coating washing off old shingles. We'll tell you how many winters are left." $95 for the look.
  - "Shingles on the lawn": "Photograph the lawn and the roof. Most wind damage is patched the same week." From $450.
  - "Daylight through the attic boards": "Put a bucket under it and call. There are tarps on the truck." Same day.
- **375:** heading, photo 4:3, then four items in one column with lines between them.
- **768:** photo on the left, the items in one column beside it.
- **1440:** on `muted`. Photo on columns 1 to 4, at least 4:5 and as tall as the items when they need more. Heading and a two by two grid of items on 5 to 12. No boxes, no icons.
- **Uses:** nothing. Text and one picture.
- **Remember it by:** you find your own ceiling in the list.
- **States:** three to six items, no photo (grid over 12 columns, three across), items as links (the title is the link with a thin line under it, the whole item is the target).
- **Options:** `columns` 2/3, `imageSide` start/end, `prices` switch.
- **Props:** `title`, `items [{ title, description, detail, href }]`, `image`, `columns`, `imageSide`.

#### 11. `pricing-row`, Leftnote

Pricing as a sentence you finish. Say how many places you run and the right plan and the price come forward.

- **Copy:** "We run [3] places." Then "$49 a month, everyone included." Plans: "One place" $19, "Two to five" $49, "Six or more" $9 each. Toggle "Monthly", "Yearly, two months free".
- **375:** sentence at 30 with the stepper in it, price at 48, button, then the three plans as rows of one table.
- **1440:** sentence and stepper on columns 1 to 7 at 48, price at 72 on 8 to 12 with "a month, everyone included." and the sum in one line under it, then the button. The button stays where it is for every number. Below, one bordered table with three columns. The matching column has the brightest ground and a tick beside its name: in light `card` with `muted` beside it, in dark `secondary` with `card` beside it.
- **Uses:** `number-stepper`, `segmented-control`, `count-up`, `button`.
- **Remember it by:** the price answers your number, not the other way round.
- **States:** 1 to 50 places, over 50 ("Ring us, we'll work it out"), yearly ($490 for three places), price announced to screen readers after 500ms.
- **Options:** `places` slider 1 to 50, `billing` monthly/yearly, `showTable` switch.
- **Props:** `sentence`, `plans [{ name, from, to, price, per, detail }]`, `value`, `onValueChange`, `billing`, `yearlyMonths`, `currency`, `locale`, `action`, `overLimit`.
- **Why not `pricing-card`:** three of those is the worn-out version. It stays for a page with one plan.

#### 12. `testimonials`, Thackle Roofing

Three neighbours, all readable at once. The house beside them changes as you read down.

- **Copy:** heading "Ask next door".
  - "The stain over Ellie's bed was gone by Thursday. I'd painted over it twice." Dana Whitlow, chimney flashing, Alder Street. Photo `house-porch`.
  - "Josie went up, came down and said it had ten good years left. She charged me for the look and that was it." Marcus Bell, inspection, Quarry Road. Photo `house-lights`.
  - "They went over the driveway with a magnet. My son found one nail. He'd been looking all afternoon." Priya Raman, new roof, Sawmill Lane. Photo `house-valley`.
- **375:** each quote under its own house, 4:3.
- **1440:** quotes at 28 on columns 1 to 5, 80 apart, quote marks hanging. One 4:5 house on 7 to 12 stays in view and fades to the house of the quote at the middle of the screen. That quote is in full color, the others are muted.
- **Uses:** nothing. `testimonial-card` is built round a person's photo, so it doesn't fit.
- **Remember it by:** the job and the street under each name, not a job title.
- **States:** two to five quotes, no photos (quotes in two columns), one quote (photo beside it, nothing sticky), reduced motion (swaps with a 150ms fade).
- **Options:** `imageSide` end/start, `quoteSize` slider 20 to 30, `photos` switch.
- **Props:** `title`, `items [{ quote, name, detail, image }]`, `imageSide`, `quoteSize`.

#### 13. `team-grid`, Tidewaiter

The people of the house in the order they get up. You see their hands and the hour, not a row of smiling faces.

- **Copy:** heading "Who's up when". "05:40 Ines lights the oven." "07:15 Tom cuts the herbs, if the slugs left any." "09:30 Maud strips the beds." "13:30 Wyn brings the boat in before the water goes." Under each: full name and job, "Ines Corrigan, kitchen".
- **375:** one column, photo 4:3 left at 40%, time and line to its right.
- **1440:** four columns of three. Photos share a top line and get shorter through the day: about 480, 425, 375, 320, set as shapes so they fall at every width. The time under each at 30.
- **Uses:** nothing.
- **Remember it by:** the falling edge of the photos, like a tide going out.
- **States:** three to eight people (wraps to rows of four, all 4:5 from the second row), someone away ("Back on Tuesday"), link to a person's page.
- **Options:** `falling` switch, `columns` 3/4, `order` time/name.
- **Props:** `title`, `people [{ time, line, name, role, image, note, href }]`, `falling`, `columns`.

#### 14. `article-list`, Dunnock

A journal with one lead story and a plain list beside it. How long it takes is told in tea.

- **Copy:** heading "From the workshop". Lead "Why the freckles never match" (`cup-stack`). List: "A pot that fell over" (`collapsed`), "What the thumb is doing" (`throwing`), "Nine days of drying, one of worrying" (`drying`), "Where the dark jug gets its colour" (`dark-jug`). "4 minutes, about half a mug." Under three minutes: "a few sips".
- **375:** lead photo 4:3 and title, then rows with a 96 square photo and the title.
- **1440:** lead on columns 1 to 7, photo 4:3, title 36, one line. List on 9 to 12: title 20, reading time, small photo at the end of the row.
- **Uses:** nothing. `article-card` has a border, a shadow and a 16:9 photo, and here text and pictures stand without a box.
- **Remember it by:** the reading time in mugs of tea, with a small mug as full as the story is long.
- **States:** no photo, one article, long titles (three lines, then cut), hover (title underlines, photo grows to 1.02).
- **Options:** `items` slider 1 to 5, `thumbnails` switch, `showMug` switch, `leadSide` start/end.
- **Props:** `title`, `articles [{ title, summary, href, image, date, minutes }]`, `formatMinutes`, `showMug`, `leadSide`, `thumbnails`, `linkComponent`.

#### 15. `bento-grid`, Tidewaiter

Mixed sizes, because the things differ: a view is wide, a time is small and exact, a dog rule is one line. The tide tile is live.

- **Copy:** tide tile "Low water 16:17", "The mud walk is open from three until six". Breakfast "Breakfast is until eleven. Nobody has been turned away at five past." Room "Nine rooms, no two the same shape." Dogs "Two dogs at most. Yours and ours." Large photo without words.
- **375:** one column: harbour photo, tide, breakfast, dogs, room.
- **1440:** 12 columns, rows of 280, gap 24. `harbour-dusk` on 1 to 8 over two rows. Tide on 9 to 12, row 1, dark on the card color, so it still shows in dark mode. `breakfast-window` with its line under it on 9 to 12, row 2. Rows 3 and 4 turn that round: `dog-dusk` on 1 to 4 and `room-lamp` on 5 to 12, each with its line under it.
- **Uses:** `line-draw` for the day's tide curve.
- **Remember it by:** the curve with a mark at the time you're looking.
- **States:** four to seven tiles, no tide data (the tile leaves and the row closes), after the last tide ("Low water tomorrow 04:41").
- **Options:** `gap` 16/24/32, `rowHeight` slider 200 to 320, `drawCurve` switch.
- **Props:** `items [{ id, size, tone, image, content }]`, with `size` wide/tall/small, `gap`, `rowHeight`. Exports `TideTile` with `tides`, `now`, `locale`.

### Contact

A complaint, a place, a date and a phone call. Four different conversations.

#### 16. `contact-simple`, Dunnock

A form that starts with what happened. Your answer changes the next field and the button.

- **Copy:** heading "Did it arrive in one piece?" Choices "It's broken", "It's the wrong one", "Something else". Broken: "Order number", "What broke?", "A photo, if you have one". Button "Send me a new one". Sent: "Got it. A new one goes out with Thursday's post. Keep the pieces, they're good in plant pots." Then "Write another". The other two choices have their own button ("Send the right one", "Send it") and sent text.
- **375:** photo 4:3 on top, form under it, full-width button.
- **1440:** form on columns 1 to 6, photo `collapsed` 4:5 on 8 to 12. No panel round the form.
- **Uses:** `choice-chips`, `text-field`, `text-area`, `file-upload`, `button`.
- **Remember it by:** the picture is a pot that didn't make it.
- **States:** each choice (the first is picked at the start, and typed text survives a change), empty field on send ("We need the order number. It's on the packing slip."), sending, sent (takes the form's place, same height), failed ("It didn't send. Your text is still here. Try again.").
- **Options:** `image` switch, `topic` select, `photoUpload` switch, `sending` works/fails.
- **Props:** `title`, `topics [{ value, label, fields, submitLabel, sentText }]`, `image`, `onSend`, `sentTitle`, `sentText`, `failedText`, `action`, `noScript`.

#### 17. `contact-map`, Thackle Roofing

A form, a map of five towns and the plain facts. Pick your town and the road from the yard draws itself.

- **Copy:** heading "Where's the roof?" Choose "Tilden" and it says "We're in Tilden on Tuesdays. 25 minutes from the yard." Not listed: "Ring us anyway. We've driven further for less." Fields "Your name", "Your number". Button "Ask Josie to call".
- **375:** town select, the line about it, map 4:3, form, then address, phone and hours.
- **1440:** form on columns 1 to 4. Map on 6 to 12, always 4:3 so the towns stay on their roads, details in one row under it.
- **Uses:** `select`, `text-field`, `file-upload` ("A photo of the ceiling, if you have one"), `copy-button`, `button`. The road draws itself with a line of its own, because it has to go back when another town is picked, and `line-draw` only plays forward from the start.
- **Map:** an own SVG in tokens: creek, roads, hills, woods, five towns. The yard is in Marrow Creek, so that one has no road. Positions are in percent, roads are paths on 400 by 300. Solid mixed colours, rivers under roads, solid ground behind the names, so nothing shows through where two meet. No map service, no key. `map` takes any node, so a real map can go in.
- **Remember it by:** the road.
- **States:** no name ("Who should Josie ask for?"), no town, each town (towns on the map are buttons too), unlisted, sending, sent ("Josie will ring (541) 555-0177 before 5."), failed, closed today.
- **Options:** `town` select, `mapSide` end/start, `drawRoad` switch, `closed` switch, `sending` works/fails.
- **Props:** `title`, `places [{ name, x, y, road, line }]`, `yard`, `map`, `details { address, phone, email, hours }`, `defaultTown`, `action`, `onSend` (`town`, `name`, `phone`, `photo`), `note` (a line under the button), `mapSide`, `drawRoad`, `text` (every other word).

#### 18. `contact-booking`, Tidewaiter

Dates first, then the rooms that are free, then a name. Each day in the calendar carries its low tide.

- **Copy:** heading "When are you coming?" Shortcuts "This weekend", "Next weekend", "Three nights midweek". Rooms: "Room 2, with the desk, £165", "Room 5, over the garden, £145", "Room 7, under the eaves, £210". Button "Ask for Room 5". Sent: "Room 5 is yours from Friday if we don't ring by six."
- **375:** shortcuts, one month, guests, rooms as rows with a 96 square photo. The total and button stay at the bottom of the screen.
- **1440:** calendar on columns 1 to 7. On 8 to 12 the rooms, guests, name, email and total: "2 nights, £290, breakfast in".
- **Uses:** `choice-chips` for shortcuts, `number-stepper`, `text-field`, `button`. The rooms are radio buttons of its own, a whole row each. The month grid is part of this section: a grid of buttons, arrow keys move by day and week. `booking-card` is for one visit at a time and doesn't fit nights.
- **Remember it by:** 16:17 under the date, so you can plan the walk. One line below says "The small times are low water. You can walk out an hour before."
- **States:** nothing picked, only arrival (asking then says "Pick the day you leave." and focuses the day), full nights (struck through and named "full"), one night on a Saturday ("Saturdays are two nights at least"), no room free ("Nothing is free for all of those nights." with a button for the next stay on the same weekday that is), a room somebody just took (the others stay, or that button), sending, sent (stays as it was sent, also when that room leaves `rooms`), failed. Without scripts and with an `action`, two date fields take the calendar's place.
- **Options:** `showTides` switch, `minNights` slider 1 to 3, `weekStart` monday/sunday, `answer` works/just taken/fails.
- **Props:** `title`, `today`, `month`, `unavailable`, `dayNote`, `shortcuts`, `rooms [{ id, name, detail, price, from, image, sleeps }]`, `defaultRoom`, `defaultGuests`, `minNights`, `maxGuests`, `note` (a line under the button), `action`, `noScript`, `onRequest` (return `"taken"` when somebody was faster), `text` (every word), `locale`, `currency`, `weekStart`.

#### 19. `contact-strip`, Leftnote

One dark band between two sections that says who will pick up right now.

- **Copy:** at 23:00 "Odile's on until six. Ring her." At 10:00 "Marcus is on until two. Ring him." Button "(503) 555-0188", then "or write to hello@leftnote.example".
- **375:** sentence 30, full-width button with the number at 24, email under it. `night-counter` 21:9 on top.
- **1440:** 320 high, always dark. Sentence at 48 on columns 1 to 7, on 9 to 12 a button as wide as its number, at 36, and the email. The row is centred in the band. A number over 16 characters is set smaller, because buttons never wrap. No photo by default.
- **Uses:** `button`, `copy-button`.
- **Remember it by:** a person's name and when they go home.
- **States:** each shift, nobody on, 14:00 to 21:00 ("Nobody's on until nine tonight. Write, Odile reads it first."), copied.
- **Options:** `time` slider 0 to 23, `photo` switch, `tone` dark/muted.
- **Props:** `shifts [{ from, to, line }]`, which may run past midnight, `now`, `phone`, `email`, `fallback`, `image`, `tone`.

### Footer

One line, a filing cabinet, a letter, a sign.

#### 20. `footer-simple`, Leftnote

The smallest footer. Its last word is the light switch for the whole page.

- **Copy:** "Leftnote", links "Pricing", "Help", "Privacy", "Terms", "Last one out, turn off the light." In dark: "First one in, get the light."
- **375:** wordmark, links in two columns, the line with its switch, then the year.
- **1440:** one row, 96 high: wordmark on 1, links right behind it, line, switch and year at the end.
- **Uses:** `theme-toggle`.
- **Remember it by:** turning off the light.
- **States:** light, dark, no switch.
- **Options:** `switch` on/off, `align` spread/start, `border` switch.
- **Props:** `logo`, `links`, `line`, `themeToggle` (a node), `legal`, `align`.

#### 21. `footer-columns`, Dunnock

Many links, sorted by where you are with your pot, not by department.

- **Copy:** columns "Before you buy" (Sizes, Gift cards, Visit the workshop), "While you wait" (Track a parcel, Delivery, Change an order), "Once it's home" (Dishwasher and oven, Freckles explained, Spare lids), "If it breaks" (Get a new one, Mending with gold, Plant pot ideas). Under the wordmark: "A small brown bird nobody notices, until you find its bright blue eggs." A small drawn egg after it.
- **375:** two columns of two, everything open. Nothing hides behind a plus.
- **1440:** wordmark and address on columns 1 to 3, four columns on 5 to 12. Under a line: year, privacy, terms, "Prices in pounds, VAT in."
- **Uses:** nothing.
- **Remember it by:** the column "If it breaks".
- **States:** two to five columns, current page, long labels wrap, outside links say so to screen readers.
- **Options:** `columns` 2/3/4, `tone` muted/dark/plain, `showAddress` switch.
- **Props:** `logo`, `address`, `groups [{ title, links }]`, `columns`, `legal`, `tone`.

#### 22. `footer-newsletter`, Tidewaiter

The footer shows last Sunday's letter, so you know what you'd be getting. The field comes after it.

- **Copy:** heading "Next week's tides, every Sunday". Letter: "Sunday 6 June 2027" and "Tidewaiter" over a line, "Low water Fri 16:17, Sat 17:06, Sun 17:55", "The boat goes early on Friday. Tom has too many courgettes. Room 5 is free on the 18th.", signed "Maud, at the desk". Button "Send me Sunday's". Sent: "The next one leaves on Sunday at nine."
- **375:** photo `green-boat` 4:3, heading, letter, field and button stacked, links.
- **1440:** letter on columns 1 to 6 at 24. Field and button side by side on 8 to 12, links and address under them. Always dark. No photo.
- **Uses:** `text-field`, `button`.
- **Remember it by:** a real letter instead of "Stay up to date".
- **States:** empty, not an email ("That email is missing its ending, such as .com"), sending, sent (takes the field's place), already on the list ("You're on the list already."), failed.
- **Options:** `letter` switch, `photo` switch (phones and tablets only), `tone` dark/muted.
- **Props:** `title`, `letter`, `letterDate`, `letterFrom`, `letterFacts { label, items }`, `letterSign`, `action`, `noScript`, `onSubscribe`, `sentText`, `links`, `address`, `legal`, `image`, `tone`.

#### 23. `footer-wordmark`, Thackle Roofing

The name as wide as the page with a roof over it. The ridge line draws once when you reach the bottom.

- **Copy:** "Thackle" at full width. Above it, the full name with "Roofs around Marrow Creek. Tarps on the truck, day or night.", then phone, email, yard address and links. The name comes last, so the page ends on it.
- **375:** facts stacked, then the name at full 343.
- **1440:** full name and line on columns 1 to 4, facts and links on 5 to 12, then the name at 1280 wide, its lower edge cut by the page end by at most 8%.
- **Uses:** `line-draw`.
- **How it fits:** measure the word once and on resize, set the size as a CSS variable. Start from a `cqi` estimate so nothing jumps. The letters stop growing at 28rem, so a name of three letters doesn't fill a wide page. The demo's roof has its valley over the low letters "ac"; another name needs its own path. The big name is `aria-hidden`; the real one is text in the row above.
- **Remember it by:** the roofline: a ridge, a valley and a chimney over the letters.
- **States:** short and long names (3 to 16 letters), no line, reduced motion (line already there).
- **Options:** `line` roof/none, `crop` slider 0 to 20, `tone` dark/plain.
- **Props:** `name`, `line` (an SVG path), `details`, `links`, `legal`, `crop`, `tone`.

### Ecommerce

All Dunnock, so the six make one shop: pick, look, bag, pay, check, wait.

#### 24. `shop-grid`

A shop you filter by dinner. The chips are food, not categories.

- **Copy:** heading "What are you having?" Chips "Soup", "Pasta", "Coffee", "Tea", "Salad", "Flowers". Count "3 things for soup", and with more chosen "1 thing for pasta, up to £32". Empty: "Nothing for pasta under £20. The nearest is £32." with "Show it".
- **375:** chips wrap to two rows. "Price and sorting" opens a bottom drawer, where the same count stands over "Done". Products in two columns, 12 apart, Add at full width under the price.
- **1440:** heading and chips on columns 1 to 8, sorting at the right edge. Price range and "In stock only" in one row under them. Four products across, photos 4:3, 32 apart, 48 between rows. No side column.
- **Uses:** `choice-chips` (multiple), `slider` (range), `switch`, `select`, Base UI `drawer`, `button`. Not `product-card`: its box and padding leave 125 for the words at 375, and pots stand on the page without a box.
- **Remember it by:** soup finds bowls and mugs.
- **States:** loading (boxes exactly as tall as the cards), empty, one result, sold out ("Sold out. Next firing 14 May.", no Add), adding, added ("1 in the bag" on the button, which adds another), didn't go in, more to load (a button, never endless scroll), failed.
- **Filters** act at once and go to the page through `onFiltersChange`, which writes them to the address. A product fits with one of the chosen chips. Cards that stay glide to their new place and don't blink.
- **Options:** `columns` 3/4, `showFilters` switch, `state` ready/loading/nothing fits/failed.
- **Props:** `title`, `products`, `uses`, `filters`, `defaultFilters`, `onFiltersChange`, `sort`, `onSortChange`, `onAdd`, `inBag`, `pageSize`, `loading`, `failed`, `onRetry`, `columns`, `showFilters`, `currency`, `locale`. Prices are whole pence.

#### 25. `product-detail`

One pot, its size shown against what goes in it. No tabs: the four things people ask are in sentences.

- **Copy:** "Breakfast bowl", "Deep enough that the milk stays in." Price "£26 to £32" until a size is picked. Sizes "14 cm, £26" and "17 cm, £32". Under the drawing: "Holds 550 ml. That's a can of soup and a bit." and "Holds 950 ml. That's two cans and the bread." Facts: "Dishwasher, yes. Oven, to 220°C. Leaves on Thursday. Broken on arrival, we send another."
- **375:** photos swipe, 4:3, with "1 of 2", which is also a button to the next. Name, price, sizes, drawing, amount, Add. While Add is off the screen, a bar with price and Add stays at the bottom.
- **1440:** photos under each other on columns 1 to 7, up to four and only of this pot. The demo has one. On 9 to 12 the name and choices, staying in view when the screen is at least 960 high.
- **Uses:** `choice-chips` for size, `number-stepper`, `button`, `text-field`, `count-up` for the price. The drawing isn't a `line-draw`: it already moves when a size is picked, and one thing moves per section.
- **Remember it by:** a side view drawn to scale beside a soup can. It grows with the size you pick, and the other sizes stay as an outline.
- **States:** size not picked (none is picked for you if prices differ, and Add leads to the sizes), one size sold out (still listed, with when it's back), all sold out (a field and "Email me on 14 May"), adding, added ("In the bag, 4", for four seconds), didn't go in, at most 12.
- **Options:** `size` select, `soldOut` select none/17 cm/both, `drawing` switch.
- **Props:** `title`, `headline`, `images`, `sizes [{ value, label, price, note, across, soldOut }]`, `size`, `defaultSize`, `onSizeChange`, `facts`, `drawing { path, width, height }`, `beside`, `onAdd`, `onNotify`, `max`, `currency`, `locale`, `inBag`, `action`, `noScript`.

#### 26. `cart-drawer`

The bag slides in over the page. What's missing for free delivery is said in pots, not pounds.

- **Copy:** "Your bag". With £56 in it: "One more cup and delivery is free." (£56 and £22 passes £75) With £160: "Delivery is free." When no single pot gets there: "Delivery is free from £75." Button "Pay £160.00". Empty: "Nothing here yet. The soup's getting cold." with "See the bowls".
- **375:** from the bottom, 92svh high, drag down to close. Total and button fixed at its foot.
- **768 and up:** from the side, 480 wide, full height. Rows: 96 photo, name and size, stepper, price.
- **Uses:** Base UI `drawer`, `number-stepper`, `count-up`, `button`, `icon-button`. Taking out follows the `undo-button` pattern with a button of its own, because the row changes with it.
- **Base UI writes `transform` on the drawer while a finger holds it.** Move it with `transform`, not Tailwind's `translate-*`, or it goes twice as far as the finger.
- **Remember it by:** taking something out leaves its row for six seconds with "Put it back".
- **States:** empty, one row, many rows (the list scrolls, foot stays), taken out, didn't come out, only 3 left ("We have 3"), price changed ("Now £32, it was £30"), going to pay, failed.
- **Options:** `side` right/left, `items` slider 0 to 5, `freeFrom` slider 0 to 200.
- **Props:** `open`, `onOpenChange`, `items [{ id, name, detail, price, was, quantity, max, image, href }]`, `onQuantityChange`, `onRemove`, `suggest [{ name, price }]`, `freeFrom`, `delivery`, `onCheckout`, `emptyAction`, `finalFocus`, `undoTime`, `currency`, `locale`, `side`.
- **The products and the bag** of every shop demo are in `src/lib/shop.ts`, in whole pence.

#### 27. `checkout`

One page, three parts: where, how, pay. As you type the address, it's written on the parcel.

- **Copy:** "Where's it going?", "How soon?", "And the card". Delivery "Thursday's post, free", "Tomorrow before one, £9.50". Button "Pay £160.00". Gift: "Leave the prices out".
- **375:** a line "6 pots, £160.00" on top opens the list. Then the parts. The label sits between address and delivery. Pay at full width.
- **1440:** form on columns 1 to 7. On 9 to 12 the parcel label, then items and total. They stay in view when the window is 800 high or more.
- **Uses:** `text-field`, `select`, `radio-group`, `checkbox`, `button`, `count-up`. `payment` is a slot for the payment service's own card field. The section never has a field for a card number.
- **Remember it by:** the parcel label, in the theme's font on a `card` ground with a stamp showing the postage.
- **States:** empty bag, errors on Pay (goes to the first one), address the post can't find ("Is it 14 or 41 Lower Lane?", a button for each), card refused ("Your bank said no. Nothing was taken."), a price or number that changed on the way, no answer, paying (the form locks, the button spins, "Paying. Keep this page open." under it), paid (it stays locked), different billing address. Leaving a field only complains about what was typed, not about an empty one.
- **Paying once:** a second press does nothing. Each try carries a key that stays the same until the shop answers that nothing was taken.
- **Right input types** and `autocomplete` on every field. Email first, no account needed.
- **Options:** `showLabel` switch, `defaultValues` switch (filled in or empty), `onPay` select with what the till answers.
- **Props:** `items`, `deliveries [{ value, label, detail, price }]`, `lines`, `taxRate`, `countries`, `onCountryChange`, `payment`, `onPay`, `defaultValues`, `showLabel`, `stamp`, `texts`, `currency`, `locale`, `action`, `noScript`.

#### 28. `order-summary`

The bill before or after paying, set like a packing slip. One switch shows what the person who gets the gift will see.

- **Copy:** "What's in the box". "4 × Breakfast bowl", "14 cm, £26.00 each", "£104.00". "2 × Mug", "£28.00 each", "£56.00". "Delivery, free". "Total £160.00". "£26.67 of that is VAT." Switch "It's a present". The number stands before the name, so it still reads well once the prices are gone.
- **375:** the switch above one panel over the full width, so both are in view. Amounts right-aligned, name wraps, price doesn't. Code and note under it.
- **1440:** panel on columns 1 to 7. On 9 to 12 the code, then the note for the present, 200 characters.
- **Uses:** `switch`, `text-area`, `text-field` and `button` for a code, `count-up`. Taking a code off needs no second press, as it can be typed again.
- **Remember it by:** turn on "It's a present" and the prices fade away while your note is written at the foot of the slip, where the total was. The slip keeps its size.
- **States:** present on and off, code right ("SECONDS, £16.00 off"), code wrong ("SECOND isn't one of ours. Did you mean SECONDS?", with a button), code ran out, no answer, read only, long list.
- **Options:** `present` switch, `editable` switch, `items` slider 1 to 6.
- **Props:** `title`, `items`, `lines [{ label, amount }]`, `total`, `taxNote`, `present`, `onPresentChange`, `note`, `onNoteChange`, `onCode`, `code`, `onCodeRemove`, `editable`, `currency`, `locale`, `action`.

#### 29. `order-confirmation`

The parcel from checkout, now tied with string. Then what happens next, in sentences with days in them.

- **Copy:** "Thank you, Nell. We're finding a box." "Order 2417". "The receipt went to nell@post.example." "Wednesday, we wrap six pots in too much paper." "Thursday, the van comes at three." "Friday or Saturday, it's with you." Buttons "Track the parcel", "Change the address" ("Until Wednesday noon"), "Print or save".
- **375:** parcel, heading, text, three sentences, buttons, items.
- **1440:** heading and the days on columns 1 to 7, parcel on 9 to 12, the slip under the days.
- **On paper:** one light page with the address, the days and the slip. No parcel, no buttons.
- **Uses:** `line-draw` for the string, `copy-button` for the order number, `button`, `order-summary` (read only) as `children`.
- **Remember it by:** the string going round the parcel once and tying itself. No confetti.
- **States:** on its way, delivered ("It's on your step"), late ("The van broke down. New day: Monday"), payment still open and cancelled (no string on the parcel), opened again later (string already tied).
- **Options:** `status` select, `drawString` switch, `showParcel` switch.
- **Props:** `title`, `text`, `orderNumber`, `status`, `steps [{ day, text, done }]`, `address`, `postage`, `stamp`, `showParcel`, `drawString`, `actions [{ label, href, hint }]`, `printLabel`, `children`.

### Six that nearly every site needs

Added after the first 29, on 2026-12-26. No new photos.

| Section          | Business        | What it is                                                                                                                                                                                                                |
| ---------------- | --------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `photo-carousel` | Tidewaiter      | A walk before breakfast. The browser's own scrolling and snapping, 4:3 or 4:5, the next photo looks in from the screen's edge. Two buttons from 768. Never moves by itself                                                |
| `photo-gallery`  | Dunnock         | One kiln, opened on Thursday. Rows of one height, always full, laid out from the photos' sizes. The large photo grows from its place in 300 ms and goes back in 220, both at once for a key. Back closes it               |
| `logo-row`       | Dunnock         | The kitchens that eat off the bowls. The one reason that lifts it off the worn out list: the heading says what the names have to do with the business. Still by default; moving, it stops for a mouse, a key and a button |
| `call-to-action` | Leftnote        | It's 23:40. Three layouts: a line as large as the page, a photo to the screen's edge, a dark panel. One button and one underlined link                                                                                    |
| `notice-bar`     | Dunnock         | One line above the header. Closed, it is hidden before the first paint until its words change                                                                                                                             |
| `not-found`      | Thackle Roofing | A wrong address. Three likely places, a search or both, and Josie's number. It goes between the site's own header and footer                                                                                              |

## 4. What the gallery needs

Build this before the first section. Read the current code first, because the file names below are from 2026-12-25.

**A page per section**

1. Route `src/app/preview/[name]/page.tsx`, outside `(gallery)`, so there's no sidebar or gallery header. It shows only the demo, `bg-background`, no padding, `robots: noindex`.
2. Section pages show it in an `<iframe>`. Tailwind's breakpoints follow the frame's width, so phone, tablet and desktop are real. A narrow `div` would keep the desktop layout.
3. Width control above the frame: `segmented-control` with "Phone" 375, "Tablet" 768, "Desktop" 1440. If the space is smaller, the frame keeps its width and is scaled down with `transform: scale()`; the outer box takes the scaled height. Default is Desktop on wide screens and Phone below 640.
4. Height: the frame reports its content height through a `ResizeObserver`. Heroes, headers and `cart-drawer` get a fixed height (812, 1024, 900), because `svh` and sticky need a real window. Otherwise a `svh` section and the reported height keep pushing each other up.
5. "Full screen" opens `/preview/<name>` in a new tab with the current options in the address, from `getPreviewHref` in `src/registry/preview.ts`. The gallery needs no overlay of its own.
6. Options, colour, corners and light or dark go in with `postMessage`, and the page checks `event.origin`. The frame says when it's ready first. Changes must not reload it. The messages are typed in `src/registry/preview.ts`: `magpie:set` goes in, `magpie:ready` and `magpie:height` come out.
7. Headers get filler to scroll past: the demo adds three plain blocks with matching `id`s below it. Not part of the installed code.
8. Set `sizes` as for a real page, and turn off links in the preview (`preventDefault` on `a[href]`), so a click doesn't leave the frame.

**New field in `meta.ts`:** `preview: "page"` with an optional `height: "content" | "screen"`. Without it a component keeps today's preview.

**Category:** `Sections`, after Cards in `categoryOrder` (the order in Rohan's approved plan), with `subCategory` Header, Hero, Cards, Contact, Footer, Ecommerce, added to `order` in that sequence. Featured, once they exist: `hero-photo`, `shop-grid`, `hero-motion`, `contact-map`. Until then the category shows its first four.

**Tiles**

- Two per row on wide screens, one on phones: a section can't be read at 18rem.
- A tile shows a still picture, 16:10, light and dark, taken from `/preview/<name>` at 1440. A script in `scripts/` makes them into `public/previews/`. No live frames in lists; 29 of them would each load a page and its photos.
- Tall sections show their top. `hero-motion` shows the moment halfway, `cart-drawer` shows it open.
- Without a picture yet: the title on `muted`.

**Installing a section**

- `getPackages` in `src/registry/source.ts` throws on any `@/` import except `@/lib/utils`. Allow `@/library/<name>/<name>`, and return those as a list of their own.
- In the installed file rewrite them to `@/components/ui/<name>`, as `readUsage` already does.
- The registry item gets `registryDependencies` with the full address of each `/r/<name>.json`, `type: "registry:block"`, and the file goes to `components/sections/<name>.tsx`.
- `getThemeUse` reads the colour from the section's own source, which often has only a `Button`. Give it the source of the components it uses as well.
- The Code tab lists what comes along: "Also installs Button, Number Stepper."
- Photos never ship with a section. Usage shows an `<img>` with one address.

**Check each section at** 320, 375, 768, 1024, 1440 and 1920, in light and dark, with the keyboard, with reduced motion, and with text twice as long.

## 5. Build order

The gallery part of section 4 comes first, with `header-simple` as its test. After that each batch is a whole page or a whole step, so it can be judged as one.

| Batch | Sections                                                                             | Why now                                                                   |
| ----- | ------------------------------------------------------------------------------------ | ------------------------------------------------------------------------- |
| 1     | `header-simple`, `hero-headline`, `feature-grid`, `footer-wordmark`                  | One Thackle page. Proves the frame, sticky, type sizes and one drawn line |
| 2     | `hero-photo`, `team-grid`, `bento-grid`, `footer-newsletter`                         | Tidewaiter. Proves text on photos, forced dark parts and the tide data    |
| 3     | `hero-split`, `header-mega`, `article-list`, `contact-simple`, `footer-columns`      | Dunnock. Proves menus, forms and sent, failed and empty states            |
| 4     | `shop-grid`, `product-detail`, `cart-drawer`                                         | Choosing. One shared list of products and one cart shape                  |
| 5     | `checkout`, `order-summary`, `order-confirmation`                                    | Paying. Uses the same cart, and the parcel twice                          |
| 6     | `header-floating`, `hero-product`, `pricing-row`, `contact-strip`, `footer-simple`   | Leftnote. No photos, all product and numbers                              |
| 7     | `hero-motion`, `testimonials`, `contact-map`, `contact-booking`, `header-fullscreen` | The hardest ones, once the parts are proven                               |

After each batch, put its sections on one test page in order. If two neighbours have the same heading and the same block under it, change one.

## 6. Eight parts for an app

Written on 2026-12-26 for dashboards where a business talks to its customers: calls, texts, bookings, jobs. The rules "For all of them" in section 3 apply. Numbers go on from [templates-stays.md](templates-stays.md).

**The idea:** the sweep is up a ladder with black hands, so the assistant takes the call. Every part has to answer the same two questions without a click: who said this, a person or a machine, and did it really go out?

### The list, and what changed

| No. | Part             | Where it goes | Why it isn't there yet                                                                     |
| --- | ---------------- | ------------- | ------------------------------------------------------------------------------------------ |
| 46  | `message-thread` | Sections, App | `history` is one column of what a team did. This has two sides and a customer who reads it |
| 47  | `message-box`    | Sections, App | `text-area` is a field in a form. It knows nothing of files, drafts or being offline       |
| 48  | `call-player`    | Sections, App | `player-card` is a record that turns, for music. It has no words to read                   |
| 49  | `week-calendar`  | Sections, App | `date-picker` asks for a day. This shows what is on it                                     |
| 50  | `sortable-list`  | Data          | `table` sorts by a column. Here the order is the content                                   |
| 51  | `board`          | Sections, App | Nothing moves a thing from one state to the next                                           |
| 52  | `line-chart`     | Data          | `bar-chart` compares one stretch with the one before it, not two at the same time of year  |
| 53  | `step-form`      | Sections, App | `steps` is for reading, `checkout` is one page about paying                                |

- **`call-player`, not `call-row`.** A row with a name, a length and a time is `inbox-list` or `table`. The player and its words are what's missing. In a thread a call is one line that opens it.
- **`step-form`, not `stepper`.** `steps` and `number-stepper` exist, and "stepper" finds the wrong one. It stays as a tag.
- **Next after these: `opening-hours`**, a week of hours with breaks and holidays to fill in. An assistant that books needs it, and `settings-form` can carry it with `time-picker` until then.

### Smeech, the business in all eight

Chimney sweeps in Clinkerby, an invented town. A web search on 2026-12-26 found no sweep called Smeech and no place or company called Clinkerby. One search each, so look again before it is used outside a demo.

- **People:** Hattie Smeech runs it and writes the texts. Wilf, her father, and Tariq go out with the brushes.
- **The assistant** answers when nobody can. It is called "the assistant", has no human name and no face, and says what it is in its first sentence.
- **Voice:** dry and quick, typed with a clean thumb. Prices and times come first, the joke after.
- **Facts:** 01632 960284, hattie@smeech.example. Monday to Friday 8 to 17, Saturday 8 to 12, Sunday closed. A sweep is £65 a flue and takes an hour. With a nest it is £120 and two hours. Pounds, 24-hour times.
- **It is always Tuesday 5 October 2027, 10:20.** `now` is a prop everywhere.
- **The story:** Imogen Rudd, 07700 900318, rang on Monday at 19:42. Something scratches in her chimney. The assistant booked Thursday at 9. Then sticks fell into the grate, and Hattie saw a jackdaw's nest in the photo. All eight parts show a piece of this.
- **Sounds like:** "Wilf brings the sheets, you move the rug." "It's an old nest, nobody's home." "He'll be black by ten."

The data goes in `src/lib/smeech.ts`, like `shop.ts`: only demos import it, and it is never installed.

### Two rules for all eight

**What a machine wrote**

- Three writers: `person`, `assistant` and `automatic` (a fixed text such as a reminder). The type is required and has no default, so nobody forgets it and passes a machine off as a colleague.
- **The word says it, on every single message**: "Assistant, 19:46". It isn't dropped when several follow each other. The look supports it: people have a filled bubble, the assistant an outlined one on the page's ground. No sparkle, no gradient, no colour of its own.
- A draft that a person sent says both: "Written by the assistant, sent by Hattie". With a changed word: "Written by the assistant, changed and sent by Hattie".
- Screen readers hear who wrote it before the text. Copying a conversation takes the names along.
- A transcript is a machine's work too, whoever spoke. It says so under it.
- A summary, a booking or a moved card from the assistant has the same word in its details.

**What went out**

| State       | It means                                                      | Words                                                                |
| ----------- | ------------------------------------------------------------- | -------------------------------------------------------------------- |
| `waiting`   | Still in this browser, because it is offline                  | "Not sent yet. It goes when you're back online." and "Don't send it" |
| `sending`   | Handed to the server, no answer                               | "Sending"                                                            |
| `sent`      | The service that carries texts has taken it                   | "Sent"                                                               |
| `delivered` | That service has said it arrived                              | "Delivered"                                                          |
| `returned`  | It went out, and word came back that it didn't arrive         | "Sent, but it didn't arrive."                                        |
| `failed`    | It certainly didn't go out                                    | "Not sent." with the reason, and "Send it again"                     |
| `unknown`   | No answer came, so it may be with the customer, or it may not | "We don't know if this went out." and "Check"                        |

- Without a `state` nothing is said. The part never guesses, and "Sent" never comes from a click, only from the app's answer.
- A timeout is `unknown`, not `failed`. Sending again then could text the customer twice, so the button asks the server instead. A new try carries the same id, as in `history`.
- "Read" isn't there: a text message can't know it.
- The same goes for the rest: a card is in its new column with "Saving" until the server agrees, and an answer in a form is "Kept" once it is.

### What good apps do

Read on 2026-12-26, none used with an account. Google Messages, Visa and Datawrapper only as extracts in a search, the others on their own pages.

- [Google Messages](https://support.google.com/messages/answer/9487020?hl=en) keeps sending, sent and delivered apart, but as ticks, and leaves them out for SMS. We take the difference and use words.
- [Twilio](https://www.twilio.com/docs/messaging/guides/outbound-message-status-in-status-callbacks) has `sent` or `failed`, then `delivered` or `undelivered`. That is where our states come from.
- [Intercom](https://www.intercom.com/help/en/articles/6955446-ai-features-available-in-the-inbox) puts AI text in front of a person to take, undo or change before it is sent. We keep who wrote it after sending as well.
- [Quo](https://www.quo.com/features/call-transcriptions) has a transcript by speaker with times, and a search that jumps to the place.
- [Square Appointments](https://squareup.com/help/us/en/article/8442-set-up-calendar-view-filters-for-appointments) sets staff side by side or together, and shows called-off visits only when asked.
- [Atlassian](https://atlassian.design/components/pragmatic-drag-and-drop/accessibility-guidelines/) gives everything that can be dragged a menu with the same results, says what moved from where to where, and puts the focus back on the button.
- [Visa](https://design.visa.com/data-visualization/charts/line-chart/) doesn't join a line over a missing value. [Datawrapper](https://www.datawrapper.de/docs/how-to-create-a-line-chart) can name lines at their ends instead of in a legend.
- [GOV.UK](https://design-system.service.gov.uk/patterns/question-pages/) wants a way back at the top, "Continue" on the button, and the browser's Back to work. On its [last page](https://design-system.service.gov.uk/patterns/check-answers/) every answer has a "Change" that returns there.

### The eight

#### 46. `message-thread`, in Sections, App

One conversation with one customer, oldest first. You see at a glance who talked, and what never arrived.

- **Copy:** "Imogen Rudd". Monday: "She rang. The assistant answered, 2 min 46." with "Listen or read". Assistant, 19:46: "Hello Imogen, this is the assistant at Smeech. Thursday 7 October at 9 is yours. Wilf brings the sheets, you move the rug." Imogen, 20:03: "Thank you. There are sticks in the grate now. Is that a nest?" with `grate.jpg`. Assistant, 20:04: "It could be. I can't tell from a photo, so I've asked Hattie. She'll write tomorrow." Today, note, 08:12: "That's a jackdaw's. Wilf, take the long rods and two hours." Hattie, 08:15: "It's an old nest, nobody's home. It takes two hours, not one, and costs £120 instead of £65. Still all right for Thursday?" Imogen, 09:58: "Yes please. The dog will want to help." Hattie, not sent: "Let him. He'll be black by ten."
- **Structure:** heading, then an `<ol>` for each day under the day's name. Customer on the left on `secondary`, the business on the right: people on `primary`, the assistant outlined with `input`. Name, time and state stand under the bubble in 14. A call or a booking is one quiet line without a bubble.
- **A note for the team** is as wide as the thread, on `muted` with a dashed border, and ends with "Only your team sees this." It is on neither side, because it goes to nobody. Not on `mark`: that is only for what nobody has dealt with.
- **375:** bubbles up to 85% wide. **Wide:** up to 70%, and the thread at most 680, also when the page has more room.
- **States:** the seven above, loading (grey bubbles on both sides), empty ("Nobody has written yet."), older ones loading, older ones failed, closed ("Imogen has asked for no more texts.") in place of the box.
- **Which states show:** "Sent" and "Delivered" only under the last message of ours. Anything that went wrong stays under its own message until it is solved.
- **New messages:** if you're at the end, it stays at the end. If you're reading further up, nothing jumps and a button says "2 new below". Older ones load above without moving what you read. Safari has no scroll anchoring, so measure it.
- **Props:** `title`, `headingLevel`, `customerName`, `entries [{ id, kind: message/note/event, from: customer/business, writer { kind, name }, sentBy, wasChanged, text, files [{ name, href, kind, size, alt }], time, dateTime, day, state, reason, action }]`, `onRetry(id)`, `onCheck(id)`, `onCancel(id)`, `onOlder`, `hasOlder`, `loading`, `closedText`, `emptyText`, `children` (the box), `labels`.
- **Keyboard and screen reader:** the scrolling area can be focused and has a name. Files, links and "Send it again" are the only stops. New messages from the customer are read out once, from a quiet live region of their own. Older ones and our own aren't. The focus never moves by itself.
- **Motion:** only a message that arrives while you watch: 8 up and into view, 160ms, so the eye finds it. What you send stands there at once, because you do it all day. Reduced motion: opacity only. No typing dots, unless the app really knows that somebody is typing.
- **Extreme data:** one word; 4,000 characters (folded at 12 lines with "Show all of it"); an address without a space; Arabic beside English (`dir="auto"`); 2,000 messages (`content-visibility` for each day, 50 at a time); no name, only a number; a file that is gone; two messages in the same minute; the clocks going back.
- **Options:** `story` select (as told, only the assistant, one word), `state` select with the seven, `loading`.
- **Not for:** a team's log on a record (`history`), a list of conversations (`inbox-list`), a chat with an AI model that writes while you wait.
- **Tags:** chat, conversation, sms, text messages, support inbox, chat bubbles, internal note, ai messages, delivery status.

#### 47. `message-box`, in Sections, App

The box under it. It says who will read this before you type a word.

- **Copy:** "Text to Imogen" and "Note for the team" above the field. Button "Send" or "Add the note". A draft: "The assistant wrote this. Read it before it goes." with "Clear", and in the field "Thursday at 9 it is, two hours, £120. Please leave the fire out from Wednesday night."
- **Structure:** one border around everything: the two readers, the draft's line, the field, the files, then "Add a file" and the button. With a note chosen, the border is dashed and the ground `muted`, the same as the note in the thread.
- **375:** the two readers have a row of their own, and the button only says "Send". In the sketch "Send to Imogen" beside three others ran over the edge. Sticks to the bottom with `env(safe-area-inset-bottom)`, text at 16 so iOS doesn't zoom. **Wide:** the same, at most 680.
- **The field** grows from 1 to 8 lines, then scrolls. Its focus is the border from grey to the text's colour. No ring.
- **Each reader has a text of its own.** Changing over never carries words along. After a note it stays on notes, so the next remark doesn't go to the customer by habit.
- **Sending:** it hands over `{ id, to, text, files, draftId, wasChanged }` and is empty at once, so you can go on. The app puts the message into the thread. If `onSend` fails before the app has taken it, the words come back into the field, before anything typed since.
- **A draft** never sends itself and has no countdown. It never replaces what somebody typed: then a line offers it, "The assistant has a suggestion", with "Put it in". It stops being the assistant's only when the field was empty in between.
- **Offline:** the button says "Send when online", and the message waits in the thread, not in the box. With `keepsWaiting` false it adds "Keep this page open." After ten minutes the app should ask before it sends: the visit may be over.
- **Files:** button, paste, or dropped on the box. Each has a name, a size, progress and a way out. A file that is too big is refused before sending, with the limit in the sentence. The button waits for uploads and says "Waiting for grate.jpg".
- **States:** empty (button there, a press puts the cursor in the field), typing, draft, offline, uploading, a file failed, not allowed to write ("Only Hattie can text customers."), over the limit.
- **Props:** `recipientName`, `value`, `onValueChange`, `reader: customer/team`, `onReaderChange`, `allowNotes`, `draft { id, text }`, `onDraftClear`, `onSend`, `onUpload`, `accept`, `maxFileSize`, `offline`, `keepsWaiting`, `sendWith: ctrl-enter/enter`, `getLengthText`, `maxLength`, `closedText`, `action`, `labels`.
- **`getLengthText`** gets the text and gives back a line such as "This goes as 3 texts." How texts are counted depends on the service, so the app does it.
- **Keyboard and screen reader:** Ctrl and Enter sends, as in `history`, because a text can't be taken back. `sendWith="enter"` turns it round, and Shift and Enter is a new line. On touch, Enter is always a new line. Never during IME input. The readers are a radio group, and the field's name changes with them: "Text to Imogen".
- **Motion:** none on send, none on growing. The button takes 0.97 on press.
- **Extreme data:** 5,000 pasted characters, line breaks and links kept, 20 files, a file name of 200 characters, an empty file, a name of 60 characters in the button's row, a draft arriving while you type, a double press.
- **Options:** `draft`, `offline`, `fails`, `sendWith`.
- **Not for:** bold, lists and pictures in the text, comments on a page (`history` has its own field), one long form field (`text-area`).
- **Tags:** composer, chat input, reply box, message input, attachments, ai draft, suggested reply, internal note.

#### 48. `call-player`, in Sections, App

A recorded call you can read faster than you can hear it. Press a line and you're there.

- **Copy:** "Call from Imogen Rudd". "Monday 4 October, 19:42. Answered by the assistant." 0:00 Assistant: "Smeech, chimney sweeps. I'm the assistant, not a person, and this call is recorded. How can I help?" 0:09 Imogen: "Oh. Hello. Something is scratching in my chimney." 0:15 "Is a fire lit at the moment?" 0:18 "No, not since April." 0:22 "Good. Please leave it out until someone has looked. Is it one chimney or more?" 0:31 "One. The front room. It's the house with the green door on Tarn Lane." 0:42 "Wilf can come on Thursday at 9. A sweep is £65 and takes an hour." 0:53 "Thursday's fine." Length 2:46. Under it: "A machine wrote this down. Listen when it matters."
- **Remember it by:** the bar is the conversation. Two thin rows, one for each voice, with a block wherever somebody spoke. You see that the assistant asked and Imogen told, and where the long silence was. It comes from the transcript's times, so it is true. A waveform would need the sound's real data, so there is none unless somebody has it.
- **Structure:** play button 44, the two rows, time and length, speed. Then the lines: time, name, words. What the assistant said is outlined on the bar, what people said is filled, as in the thread.
- **375:** the player sticks to the top while the lines scroll. The bar is 44 high to the finger. **Wide:** the same in a column of 5 beside the thread, or at most 680 alone.
- **States:** not loaded (the sound comes on the first press, never before), loading, playing, paused, over, no recording ("There's no recording of this call." and the words stay), no transcript (one plain bar), transcript on its way, the sound is gone, may not be heard ("Hattie can listen to recordings."), still ringing.
- **Lines follow the sound** while you let them. Scroll by hand and they stop following, and "Back to where it is" appears. Words the machine wasn't sure of have a dotted line under them and "unclear" for screen readers.
- **Search** in the lines from 20 of them on, with `search-field`: the count, and Enter for the next one.
- **Props:** `title`, `headingLevel`, `description`, `src`, `duration`, `speakers [{ id, name, kind: person/assistant }]`, `lines [{ id, start, end, speaker, text, unclear }]`, `summary` (with its writer), `defaultTime`, `onTimeChange`, `speeds`, `downloadHref`, `noSoundText`, `loading`, `labels`.
- **Keyboard and screen reader:** the bar is one slider, 5 seconds with the arrows, 30 with Page Up and Down, and says "0:31 of 2:46, Imogen speaking". Every line's time is a button: "Play from 0:31". Space plays only on the play button, so it doesn't take the page's scrolling. The line being spoken has `aria-current`, and nothing reads the words out over the sound.
- **Motion:** the mark on the bar moves with the sound, straight. The ground of the current line changes in 150ms. Scrolling to it is smooth, and a jump with reduced motion.
- **Extreme data:** 3 seconds, 3 hours, one speaker, six speakers (two rows stay: ours and theirs), two at once, lines without an end, a length that differs from the sound's own, 1,500 lines, a transcript in another language than the page (`lang`).
- **The demo has no voices.** It makes a quiet hum in the browser, one tone for each speaker at the right times, and the notes say so. A real recording of an invented person would have to be acted.
- **Not for:** music (`player-card`), video, a list of calls (`inbox-list`, `table`).
- **Tags:** call recording, transcript, audio player, voicemail, phone call, playback speed, ai receptionist, conversation.

#### 49. `week-calendar`, in Sections, App

Who is where this week, and what is still free. It is for looking and opening, not for pushing visits around.

- **Copy:** "4 to 10 October", "Before", "Today", "After". Tuesday: Ogilvy 8:30 Wilf, Bakery Quay St 9:00 to 11:00 Tariq, Devane and Marsh 11:00, "Tarn Lane 2, a price" 11:30 Hattie, Fenn 14:00 "Called off". Thursday: Imogen Rudd 9:00 to 11:00 Wilf, Strand 9:00 Tariq. Sunday "Closed".
- **Structure:** hours down the side, 56 an hour, a column for each day, bookings as `card` with a border: name, time, person. Closed hours are `muted` with the word in them. Now is one line with the time on it, only in today's column.
- **Hours shown** are the opening hours, and at most one more on each side when something lies there. A visit further out, a chimney fire at two in the morning, stands in a slim row over its day, a late one under it, with its time and name, as a button like the others. So one night doesn't make seven days 24 hours high. One that begins inside the hours and ends far outside goes to the edge and has both its times written. Closed days are 48 wide with the word upright beside the date.
- **375:** one day. Seven days as buttons above, each with its number of bookings for screen readers. Swiping isn't used: it fights the page and the browser's Back. **From 1008 of its own width** (63rem): the week. **Between:** three days from 672.
- **At the same time:** two side by side, with their names on several lines. Three only on a phone's one day, or where the part is at least 1792 wide (112rem). The rest is one button, "1 more", with a popover that lists them there and then. Opening the day would leave the week for one name.
- **People aren't colours.** The name stands in the booking. `people` with a choice above shows one of them.
- **States:** a normal one, over (quieter text), now, called off (struck through, dashed, and the words), not confirmed ("Waiting for a yes"), from the assistant ("The assistant booked it" in the details, and on the block when there's room), loading (grey blocks), a day without anything ("Nothing on Friday."), failed to load (the old week stays, with the time it is from).
- **Props:** `title`, `headingLevel`, `week` (its first day), `onWeekChange`, `day`, `onDayChange`, `bookings [{ id, title, start, end, person, detail, state, bookedBy, href }]`, `renderDetails`, `hours [{ day, from, to }]`, `closedDays [{ date, reason }]`, `now`, `people`, `onAdd(day, time)`, `firstDay`, `locale`, `loading`, `error`, `labels`.
- **Times are plain text**, "2027-10-07T09:00", without a zone, in the business's own time, as in `date-picker`. `now` is the shop's clock in the same form. A browser in another country shows the same 9:00. When the clocks go back, the doubled hour is drawn once and the time in the booking is right.
- **Keyboard and screen reader:** each day is a heading with a list in the order of time, so it reads as a diary and not as a grid. Bookings are links or open a `popover`. Free time is no stop: one "Add a booking" for each day does that, with a time field. "Imogen Rudd, 9:00 to 11:00, Wilf, a nest."
- **Motion:** none between weeks and days. The popover grows from its booking in 160ms.
- **Extreme data:** 0 and 200 bookings, 5 minutes (24 high, one line), over midnight (shown on both days), all day (a row on top), an end before its start (said in development, drawn as 30 minutes), a business open all night, eight people at 9:00, names of 80 characters.
- **Left out for now:** dragging a visit to another time. The customer has to hear of it, so it belongs in a form that says who gets a text.
- **Not for:** choosing a date (`date-picker`), booking as a customer (`contact-booking`), a month.
- **Tags:** calendar, week view, schedule, appointments, bookings, agenda, day view, staff calendar, timetable.

#### 50. `sortable-list`, in Data

A short list where the order decides something, and says what.

- **Copy:** "Who the phone tries first". "1 Hattie, mobile", "2 Wilf, mobile", "3 Tariq, van", "4 The office, Clinkerby". Under it, fixed: "If nobody picks up, the assistant answers after 20 seconds."
- **Structure:** an `<ol>` with numbers, because here they mean something. Row: handle, number, name, detail, and room for a switch or a button. Lines between the rows, no box.
- **375:** rows at least 56, the handle 44 on the left. Only the handle drags, so a finger anywhere else scrolls. **Wide:** the same.
- **The handle is also a button.** Press it: "To the top", "Up", "Down", "To the end". Drag it: the row lifts with a shadow and the others make room.
- **Saving:** the new order shows at once with "Saving", then "Saved", in the place of the row's detail. If it fails, the order goes back and says "That didn't save. Tariq is third again." with "Try again". **No answer** is something else, as in `message-thread`: the row stays, says "We don't know if this was saved." and offers "Check". Until then it can't be moved again.
- **States:** at rest, held, moved, saving, failed, nobody knows, a row that can't move (a lock and why, and nothing passes it), one row (no handles), empty, loading.
- **Props:** `label`, `items [{ id, name, detail, end, locked }]`, `onOrderChange(ids, moved)` that may return a promise, `onCheck(id)`, `numbered`, `after` (the fixed line), `disabled`, `loading`, `emptyText`, `labels`. The promise ends with nothing (saved) or `{ refused: "why" }`. It fails only if no answer came, and after 20 seconds without one it counts as that.
- **Also exports `useMoving`**, the hook behind it, and `MovingMenu`, one menu for all rows. What is drawn is always the server's order with the open moves put on top, each taken out before it is put in, so nothing can be there twice or not at all. A move remembers whom it follows and not only its number, so it holds when others come and go. Saves go out one after the other. The held one is a copy in the top layer, or a column that scrolls would cut it off. React only draws when it comes to another list.
- **Keyboard and screen reader:** Enter or Space opens the menu. Alt with the arrows moves the row at once and keeps the focus on it. Every move is read out: "Tariq, now second of four." Escape while dragging puts it back.
- **Motion:** the held row follows the finger one to one. The others step aside in 200ms with `cubic-bezier(0.77,0,0.175,1)`. Let go, and it settles in its place with a spring without bounce and the finger's speed. By key or menu: at once, no motion. Reduced motion: the others jump.
- **Holding on:** pointer capture, a second finger is ignored, and near the edge the column or the page scrolls, faster the closer you are. Escape, the window losing the focus and turning the phone put it back.
- **Extreme data:** 1, 2 and 100 rows, rows of different heights, a name on four lines, zoomed to 200%. New rows on the server while one is held find their place under it, and it stays in the hand. If its own row is gone or was moved to another list by somebody else, it is let go of and says so.
- **Without scripts** it is a list in its order, without handles.
- **Not for:** rows ordered by a value (`table`), moving between groups (`board`), more than about 100.
- **Tags:** reorder, drag and drop, drag handle, priority, rank, order, call order, sort list.

#### 51. `board`, in Sections, App

Jobs in the columns they are really in. Moving a card says what is true now, it doesn't do it.

- **Copy:** "Asked": Corbin, "Smoke comes back into the room"; Tarn Lane 2, "Hattie looks at 11:30". "Price sent": Fell, "New cowl", £140; Reading Room, "Two flues", £130. "Booked": Imogen Rudd, "Jackdaw's nest, Thursday 9:00", £120; Strand, "Thursday 9:00", £65; The Plough, "Three flues, Wednesday 8:00", £195. "Swept": Pask, £65; St Bride's hall, "Two flues", £130. "Paid": Lowther, £65. Sums £270, £380, £195 and £65.
- **Structure:** column: name, count, sum, then cards. Card: name as a link, one line, amount, and "Move". No chips, no bars of colour, no faces. Columns have no box, only cards do.
- **375:** one column at a time, with the names above as a row to scroll and their counts. Moving goes through "Move", which opens a `drawer` with the columns. The view goes with the card, and back with it if it is refused. If you are somewhere else by then, a line under the names says so with "Show". Holding a card for 300ms also lifts it, within its column. **From 768 of its own width:** columns of at least 240 side by side. More than fit scroll inside the board, and the next one looks in from the edge. With a height each column scrolls by itself.
- **"Move"** lists the columns by name, the current one ticked, then "To the top", "Up", "Down" and "To the end", so that every place a drag can reach can be reached without one. A new card in a column goes to its top. Choosing is the action, there's no button after it.
- **The server has the last word.** The card is there at once with "Saving". `onMove` may refuse with a reason, and the card goes back: "Fell stays in Price sent. There's no date yet." Without a reason: "That didn't save. Fell is in Price sent again." with "Try again". No answer: as in `sortable-list`. If somebody else has moved it meanwhile, it goes to where the server has it.
- **If a move sends something**, the column says so before: `effect` "Imogen gets a text" stands on the column while a card is over it, and in the menu. It is never a surprise.
- **States:** held, over a column that takes it, over one that doesn't (words, not only grey), saving, refused, empty column ("Nothing here."), full column, loading, somebody else moved it ("Wilf moved this just now."), moved by the assistant (its word on the card until it is opened).
- **Props:** `title`, `headingLevel`, `columns [{ id, name, total, count, effect, accepts, emptyText, hasMore }]` (`effect` a text or worked out for the card, `accepts(card)` true or why not), `cards [{ id, column, name, href, detail, amount, movedBy, locked }]`, `onMove(id, to, index)`, `onCheck(id)`, `order: free/fixed` (fixed when the app sorts), `column` and `onColumnChange` for the phone, `renderCard`, `onMore(column)`, `loading`, `labels`.
- **Keyboard and screen reader:** each column is a heading and a list. "Move" is named after its card: "Move Imogen Rudd". Afterwards the focus is on the same button in its new column, and one sentence says "Imogen Rudd, from Booked to Swept, first of three."
- **Motion:** as in `sortable-list`, through `useMoving`. A refused card goes back in 200ms, so you see where to. By key or menu: at once. No tilt while held.
- **Extreme data:** 1 and 9 columns, 0 and 400 cards in one (50 at a time), a name without a space, a missing amount (nothing, not £0), a sum the app doesn't know because not all are loaded ("£380 so far"), two people at one card.
- **Not for:** order inside one list (`sortable-list`), comparing figures (`table`), steps nobody moves by hand (`history`).
- **Tags:** kanban, board, pipeline, crm, deals, jobs, drag and drop, columns, stages, trello.

#### 52. `line-chart`, in Data

This autumn on last autumn. One sentence says it, the lines show it.

- **Copy:** "Calls a week". "The phone rang 47 times last week. In the same week last autumn it was 38." Lines "This autumn" and "Last autumn". One remark on the week of 12 October 2026: "First frost". Names, week numbers and a table as in `bar-chart`.
- **Figures**, by week from 2 August. Last autumn: 9, 11, 10, 14, 18, 22, 27, 31, 38, 44, 61, 58, 52, 47, 41, 36, 30, 27, 22, 15. This autumn: 8, 12, 13, none, 21, 26, 33, 39, 47, then 14 so far.
- **Structure:** the same as `bar-chart`: heading, sentence, value line, chart, "Show as a table". Same props where they mean the same, so one can take the other's place. Three quiet lines across, no box, no area under the line, no smoothing.
- **Two lines and no more.** Now is 2 thick in `primary`. The other is 1.5 in `input`: `muted-foreground` came too close to `primary` in the themes default, brick and ledger. Their names stand at their ends in the text colour, so there's no legend and colour isn't the only sign. Names that would touch move apart. Below 640 the names stand above the chart with a piece of their line.
- **375:** 180 high, a name under every fourth or fifth point. **Wide:** 240, as many as fit.
- **A gap is a gap.** `null` breaks the line, and the value line says "Week of 23 August, no figure". One point alone between gaps is a dot.
- **Not over yet:** from `partialFrom` on each figure is a ring with "so far" beside it, and no line goes to it. The line ends at the last full week. Even a dashed one from 47 down to 14 says that the calls broke off, when the week is two days old.
- **From zero** unless `baseline="auto"`, for things like a room's temperature. Then the lowest figure stands at the foot, and the sentence should say so.
- **One scale.** Calls and pounds are two charts.
- **States:** loading (as in `bar-chart`), loading again (dimmed), empty, all zero, one point, one line, failed.
- **Props:** `title`, `headingLevel`, `summary`, `labels [{ label, longLabel }]`, `lines [{ name, values }]` (one or two), `partialFrom`, `remarks [{ at, text }]` (two at most), `baseline`, `format`, `locale`, `loading`, `emptyText`, `words`.
- **Keyboard and screen reader:** one stop, arrows go from point to point, Home and End to the ends, as in `bar-chart`. Each says both values: "Week of 27 September, 47 calls, last autumn 38." All of it is in the table.
- **Mouse and finger:** the nearest week across the whole height, one thin line and two dots. The words stay in the value line above, where no finger covers them.
- **Motion:** none. People come to read a figure, and a line that draws itself makes them wait.
- **Extreme data:** 1, 2 and 730 points (one for each pixel is enough, the highest and lowest stay), all the same value, below zero, 0.0003 and 40 million, one line shorter than the other, nothing but gaps, a remark at the very edge.
- **Not for:** things without an order in time, three or more lines, parts of a whole, one figure (`stat-card`).
- **Tags:** line graph, trend, time series, analytics, over time, compare periods, year over year.

#### 53. `step-form`, in Sections, App

A long form in short pieces. You can go back, and what you wrote is still there.

- **Copy:** "A new booking". "Who is it?", "Which chimney?", "When?", "Read it back". Third step: "Thursday 7 October, 9:00, Wilf, two hours". Last button "Book Thursday at 9". Done: "Thursday at 9 is booked. Imogen hasn't had a text yet." with "Write to Imogen".
- **Structure:** "Back" at the top, "Step 2 of 4" with the names of the steps, the question as the heading, its fields, "Continue". The steps' names are a plain list, the ones behind you are buttons, the ones ahead are only words. No circles joined by lines.
- **375:** "Step 2 of 4" and the question, the names folded behind it. The button at full width at the end of the fields, not stuck over the keyboard. **Wide:** the names on columns 1 to 3, the step on 5 to 10, at most 560.
- **It forgets nothing.** All steps stay in the page and the others are `hidden`, so fields keep what they hold, whoever's they are. The browser's Back goes one step back. Leaving with something unsaved asks once.
- **Beyond the page** only if the app does it: `onKeep` gets the answers at each "Continue", and only its answer brings "Kept. You can finish this later." Nothing is written into the browser's storage by itself: it is a customer's address on a shared computer.
- **The last step** lists every answer with "Change". Changing one leads back here, not through all the steps again. An empty voluntary answer says "Not given".
- **Checking:** at "Continue" and only this step. The error stands at its field, and the focus goes to the first one. The server's answer at the end can name a field, and the form opens the step it is in.
- **Steps that depend on answers:** "How many flues?" with one fire skips the next step. Then it says "Step 2" without "of 4", until the number is sure.
- **States:** a step, checking ("Looking at Thursday"), errors, keeping, couldn't keep ("Not kept. It's still on this page."), sending, failed (everything stays), no answer ("We don't know if this was booked." and "Check"), done, taken up again later.
- **Props:** `title`, `headingLevel`, `steps [{ id, name, heading, content, check, summary, skip }]`, `step`, `onStepChange`, `values`, `onKeep`, `onSend`, `submitLabel`, `reviewHeading`, `done`, `action`, `labels`.
- **Keyboard and screen reader:** Enter in a field is "Continue", in a text area a new line. On a new step the focus goes to its heading, which reads "Step 3 of 4, When?". The step you're on has `aria-current="step"`.
- **Motion:** none between steps: whoever books twenty a day waits twenty times. Buttons take 0.97 on press.
- **Extreme data:** 2 and 12 steps, a step higher than the screen, names on two lines, a double press on the last button (one booking, one id), Back in the middle of sending, a session that ran out (the answers stay, sign in, go on), a value that no longer exists when it is taken up again.
- **Without scripts** all steps stand under each other as one form with one button.
- **Uses:** `button`, `alert`. The demo also `text-field`, `radio-group`, `number-stepper`, `date-picker`, `time-picker`.
- **Not for:** fewer than six fields (one form), paying (`checkout`), settings (`settings-form`), explaining an order (`steps`).
- **Tags:** stepper, wizard, multi step form, onboarding, intake, form steps, progress, review answers.

### Who builds what

**First `message-thread`.** It decides how the assistant looks and what the seven states say, and five of the others repeat it. Look at it at 375 and 1440 before anything else starts.

| Developer | In this order                                               | Why together                                                            |
| --------- | ----------------------------------------------------------- | ----------------------------------------------------------------------- |
| A         | `message-thread`, `message-box`, `call-player`, `step-form` | One conversation, one set of states, one way of handling an id          |
| B         | `line-chart`, `week-calendar`, `sortable-list`, `board`     | The chart needs nothing from A. `board` needs `useMoving` from the list |

B can begin with `line-chart` while A builds the thread. Each part is a folder of its own, so the two never write in the same one.

**Files both would touch, and who does**

- `src/lib/smeech.ts`: A writes all of it first, from this section. After that B only reads it.
- `src/registry/pictures.json` and `public/previews/`: the previews are made once, by one of them, when both are done.
- `scripts/previews.mjs`: only if a picture needs a click first, in that same go.
- Tests: A in `app-talk.test.mjs`, B in `app-work.test.mjs`. `sections-app.test.mjs` stays as it is.
- `bar-chart`, `history` and `date-picker` are read, not changed. If `line-chart` needs the same helper as `bar-chart`, it has its own copy: each part is one file that gets installed.
- No category, theme colour or package is new.

**Check on a real phone:** the drag in 50 and 51, the box over the keyboard in 47, the sound in 48. A browser window made narrow shows none of these.

### Sentences no part may ever say

- "Sent", "Booked", "Saved" or "Kept" before the server has said so.
- "Hattie" under something the assistant wrote and nobody read.
- "Read by Imogen", "Imogen is typing", or a mood somebody guessed from her words.
- A zero, a total or an empty list when the figures only failed to load.
