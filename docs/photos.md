# Photos for the sections

46 photos for the four made-up businesses in [design.md](design.md). Every one is under the free [Unsplash License](https://unsplash.com/license): commercial use is allowed and credit isn't required. None is from Unsplash+.

Checked on 2026-12-25: every photo was looked at, every direct address answered 200, and every page named the photographer below and said "Free to use under the Unsplash License".

## How to ask for a size

The address in the table is the full original, 2,400 to 7,100 pixels wide. Always add parameters.

| Parameter         | Use                                                            | Example                             |
| ----------------- | -------------------------------------------------------------- | ----------------------------------- |
| `w`, `h`          | Size in real pixels, so twice the CSS size for sharp screens   | `w=1280`                            |
| `q`               | Quality. 75 for photos, 60 behind text or for small thumbnails | `q=75`                              |
| `fit=crop`        | Cuts to exactly `w` by `h` instead of squeezing                | `w=800&h=1000&fit=crop`             |
| `crop=focalpoint` | With `fit=crop`, cuts around a point from 0 to 1               | `crop=focalpoint&fp-x=0.5&fp-y=0.7` |
| `auto=format`     | Sends AVIF or WebP when the browser takes it                   | always on                           |

```
https://images.unsplash.com/photo-1572003414077-38770ebec0a4?w=1200&q=75&auto=format&fit=crop
```

With `next/image`, as the card demos do it, ask once for the largest width needed and set `sizes`. Next makes the smaller ones.

| Where                       | Ask for       | `sizes`                           |
| --------------------------- | ------------- | --------------------------------- |
| Full-width hero             | `w=2400&q=70` | `100vw`                           |
| Seven of twelve columns     | `w=1600&q=75` | `(min-width: 1024px) 58vw, 100vw` |
| Product or room card        | `w=900&q=75`  | `(min-width: 1024px) 25vw, 50vw`  |
| Thumbnail in a cart or list | `w=240&q=70`  | `6rem`                            |

- Only the hero picture loads at once (`preload`, or `loading="eager"` with `fetchPriority="high"`). All others are lazy.
- Set the shape with `aspect-ratio` on the box, so nothing jumps while a photo loads.
- **Focus** below is ready to use as `object-position`: across, then down.

Keep the ids in one file, `src/lib/photos.ts`, keyed by the short names below. A demo then writes `photo("mug", 900)`.

## Rules

- One business, one set. Never mix photos from two businesses in one section.
- Alt text says what is in the picture, not what the section wants to say. Use "" when the words beside it already say it.
- No photo stands next to a quote as if it were the speaker.
- The bowls and mugs are the real work of the potter Tom Crew. The credit goes in the notes of each Dunnock section, and a real shop replaces them with its own.
- "customs-house" and "cove" are real places. The hotel isn't there, so the copy never names a real town.

## Thackle Roofing

Strong daylight, blue sky, people small against the roof. The rain picture is the only dark one.

| Name                 | Photo                                                                                                                   | By             | Shape     | Focus                        | What it shows                                                                                        | Section                                            |
| -------------------- | ----------------------------------------------------------------------------------------------------------------------- | -------------- | --------- | ---------------------------- | ---------------------------------------------------------------------------------------------------- | -------------------------------------------------- |
| `roofer-drill`       | [direct](https://images.unsplash.com/photo-1635424824849-1b09bdcc55b1), [page](https://unsplash.com/photos/Scaj0T40nFI) | Raze Solar     | wide 1.50 | 50% 42% wide, 40% 60% at 4:3 | Man in a yellow shirt working on a shingle roof, yellow rope, large blue sky. Small face in profile. | hero-headline                                      |
| `roofer-orange-wall` | [direct](https://images.unsplash.com/photo-1722619734320-9daad59bac19), [page](https://unsplash.com/photos/ct64bWnHrNQ) | Victor Meza    | tall 0.75 | 50% 62%                      | A tiny worker at the edge of an orange building under deep blue sky. Lots of empty sky for text.     | hero-headline (spare, for a tall version)          |
| `roof-rain`          | [direct](https://images.unsplash.com/photo-1634853982486-c06f0e17940f), [page](https://unsplash.com/photos/ZzZouwiQWV0) | Luke Southern  | wide 1.50 | 70% 45%                      | Rain pouring off a gutter onto dark shingles. Blue and nearly black.                                 | feature-grid                                       |
| `roof-worn`          | [direct](https://images.unsplash.com/photo-1658798105979-b6f06529fbd0), [page](https://unsplash.com/photos/3YE-oKPQm2s) | Joshua Hoehne  | wide 1.50 | 60% 75%                      | Old wooden shingles, some broken or missing at the lower edge.                                       | feature-grid (spare), article-list (spare)         |
| `roof-metal-hands`   | [direct](https://images.unsplash.com/photo-1780445392484-5fb7d5610708), [page](https://unsplash.com/photos/E07VvBCSSNE) | Sergio Martins | wide 1.50 | 45% 55%                      | Two hands and a work boot, fastening a metal roof.                                                   | header-simple (the page under the bar in the demo) |
| `house-lights`       | [direct](https://images.unsplash.com/photo-1544805200-b1f763a0d7c4), [page](https://unsplash.com/photos/i9aPNxsRPTo)    | Knopka Ivy     | wide 1.50 | 60% 55%                      | A roof corner dusted with snow, a lantern and string lights under the eave.                          | testimonials                                       |
| `house-porch`        | [direct](https://images.unsplash.com/photo-1625602812206-5ec545ca1231), [page](https://unsplash.com/photos/-dcznEJPmsk) | Ian MacDonald  | wide 1.50 | 55% 40%                      | White house with a porch, two dormers and flower pots.                                               | testimonials                                       |
| `house-valley`       | [direct](https://images.unsplash.com/photo-1566071634551-224a639a1c7d), [page](https://unsplash.com/photos/Wzub0VR4OHU) | Zachary Keimig | tall 0.67 | 50% 35%                      | White siding and the valley where two dark roofs meet, roses below.                                  | testimonials                                       |
| `house-dormer`       | [direct](https://images.unsplash.com/photo-1590365876016-da05ac533e83), [page](https://unsplash.com/photos/TnhkSNZPXd8) | Yucel M        | wide 1.50 | 50% 55%                      | A dark green dormer in the middle of a plain shingle roof.                                           | testimonials (fourth house)                        |

## Tidewaiter

Low sun, stone, water and lamps. Staff are shown by their hands at work, never by a face.

| Name              | Photo                                                                                                                   | By                          | Shape     | Focus                        | What it shows                                                                                             | Section                                     |
| ----------------- | ----------------------------------------------------------------------------------------------------------------------- | --------------------------- | --------- | ---------------------------- | --------------------------------------------------------------------------------------------------------- | ------------------------------------------- |
| `boat-dusk`       | [direct](https://images.unsplash.com/photo-1710330471652-5af5eb03996f), [page](https://unsplash.com/photos/eGb-YD7lPSM) | Lucas Gallone               | wide 1.50 | 50% 100%, on phones 30% 100% | Boats lying on wet mud at dusk, pink horizon, calm sky above.                                             | hero-photo                                  |
| `customs-house`   | [direct](https://images.unsplash.com/photo-1579297206620-c410c4af42e4), [page](https://unsplash.com/photos/3-ZzbdbSI1I) | Megan Andrews               | tall 0.67 | 50% 65%                      | Stone house with two chimneys, buoys and pots at the door, clear sky.                                     | header-fullscreen                           |
| `cove`            | [direct](https://images.unsplash.com/photo-1787318776940-cfe72c0b40c9), [page](https://unsplash.com/photos/YQIifdqQz1I) | Andie Parker Jones          | wide 1.46 | 60% 60%                      | Fishing boats pulled up on a shingle beach below a small village.                                         | header-fullscreen                           |
| `harbour-dusk`    | [direct](https://images.unsplash.com/photo-1780215246435-a510190e161d), [page](https://unsplash.com/photos/Ezp9u0Q4FeA) | Phil Hearing                | wide 1.50 | 70% 60%                      | Stone houses above a beach at low tide, small boats on the sand, blue dusk.                               | bento-grid                                  |
| `dog-dusk`        | [direct](https://images.unsplash.com/photo-1702832888800-e6ae48292d22), [page](https://unsplash.com/photos/R7MrrOyF4vE) | Sam Di Risio                | tall 0.67 | 60% 48%                      | A black dog wading along a flat shore at dusk.                                                            | bento-grid                                  |
| `green-boat`      | [direct](https://images.unsplash.com/photo-1780435787223-c51a495bad40), [page](https://unsplash.com/photos/9seaEe4DYyg) | Jack Walker                 | wide 1.50 | 50% 50%                      | One green boat resting on the mud at low tide, others behind.                                             | footer-newsletter, header-fullscreen        |
| `room-desk`       | [direct](https://images.unsplash.com/photo-1779547011126-c646b7de93b5), [page](https://unsplash.com/photos/s7B6jin6pIM) | Raphael Schaller            | tall 0.67 | 60% 55%                      | Room with a window, green curtains, a lamp on a writing desk. Snow outside, so crop from the middle down. | contact-booking (Room 2)                    |
| `room-window`     | [direct](https://images.unsplash.com/photo-1630888728969-5e43f55a7a18), [page](https://unsplash.com/photos/8rJ_x_vp9k4) | Ardi Evans                  | tall 0.67 | 50% 65%                      | Unmade bed beside a tall window full of green.                                                            | contact-booking (Room 5), header-fullscreen |
| `room-lamp`       | [direct](https://images.unsplash.com/photo-1639678349557-ffe5bed73ce7), [page](https://unsplash.com/photos/5P7uJOTy_b8) | Erick Chévez                | tall 0.67 | 40% 60%                      | Bed with blue cushions, warm lamp, a sea picture on the wall.                                             | contact-booking (Room 7), bento-grid        |
| `breakfast-tray`  | [direct](https://images.unsplash.com/photo-1645623149141-9b95b9f258f0), [page](https://unsplash.com/photos/wZ8XrVLnPBE) | Alena Torgonskaya           | tall 0.67 | 50% 85%                      | Breakfast tray on a white bed. City balcony above, so crop to the lower half.                             | bento-grid (spare)                          |
| `breakfast-table` | [direct](https://images.unsplash.com/photo-1540304453527-62f979142a17), [page](https://unsplash.com/photos/uhCgfivFP6o) | Dan Gold                    | wide 1.50 | 45% 65%                      | Eggs, tomatoes, salmon and tea on a marble table.                                                         | bento-grid (spare)                          |
| `breakfast-window` | [direct](https://images.unsplash.com/photo-1676250748539-f49fbd3f8407), [page](https://unsplash.com/photos/IjIpiQOrShI) | Max Ho                      | tall 0.72 | 50% 75%                      | Blue and white plates and tea on a worn wooden table by a window, a newspaper beside them.                | bento-grid                                  |
| `fish-oven`       | [direct](https://images.unsplash.com/photo-1717465962264-517140fe69b1), [page](https://unsplash.com/photos/SBhgimBe1Ww) | Anju Ravindranath           | wide 1.50 | 50% 45%                      | Two whole fish coming out of a dark oven, gloved hands.                                                   | header-fullscreen                           |
| `team-kitchen`    | [direct](https://images.unsplash.com/photo-1577106263724-2c8e03bfe9cf), [page](https://unsplash.com/photos/cQbOSRpElxw) | Sebastian Coman Photography | wide 1.50 | 55% 60%                      | Tattooed forearms plating greens. No face.                                                                | team-grid (spare)                           |
| `team-oven`       | [direct](https://images.unsplash.com/photo-1646940930132-55abcc4ec001), [page](https://unsplash.com/photos/W1CVXBSfnDA) | gaspar zaldo                | wide 1.74 | 35% 50%                      | A hand on the open door of a stove, fire behind it. No face.                                              | team-grid                                   |
| `team-garden`     | [direct](https://images.unsplash.com/photo-1612376220559-b94c77c7bbc7), [page](https://unsplash.com/photos/9zVMF1HJiic) | Charlotte Thomas            | wide 1.31 | 45% 70%                      | Hands holding sage and rosemary, checked shirt. No face.                                                  | team-grid                                   |
| `team-boat`       | [direct](https://images.unsplash.com/photo-1577096480292-65f319561a0f), [page](https://unsplash.com/photos/DK60tc0wdZo) | Flore Perrault              | wide 1.50 | 40% 50%                      | Two hands pulling a rope over dark green water. No face.                                                  | team-grid                                   |
| `team-linen`      | [direct](https://images.unsplash.com/photo-1594394490968-27be98131d4c), [page](https://unsplash.com/photos/04ZMu2-vusI) | Dan Burton                  | wide 1.50 | 80% 55%                      | Two stacks of folded white linen on dark grey.                                                            | team-grid (spare)                           |
| `team-bed`        | [direct](https://images.unsplash.com/photo-1537007098131-6a6754dbe602), [page](https://unsplash.com/photos/9g2s85BqwNg) | karolina gac                | even 0.98 | 50% 70%                      | Two hands gathering up a white sheet, dark sleeves. No face.                                              | team-grid                                   |

## Dunnock

White and grey stoneware on a pale counter against a dark wall, almost all by one photographer, so a grid of them looks like one shoot. Workshop pictures are for the journal only.

| Name             | Photo                                                                                                                   | By            | Shape     | Focus   | What it shows                                                       | Section                                                                       |
| ---------------- | ----------------------------------------------------------------------------------------------------------------------- | ------------- | --------- | ------- | ------------------------------------------------------------------- | ----------------------------------------------------------------------------- |
| `breakfast-bowl` | [direct](https://images.unsplash.com/photo-1523367438061-01c055ce790c), [page](https://unsplash.com/photos/SITGdvztUdg) | Tom Crew      | wide 1.33 | 50% 55% | White breakfast bowls, stacked and tipped.                          | shop-grid, product-detail, cart-drawer, header-mega, checkout |
| `small-bowl`     | [direct](https://images.unsplash.com/photo-1530006498959-b7884e829a04), [page](https://unsplash.com/photos/bgIO-u4GEfI) | Tom Crew      | wide 1.33 | 50% 70% | Two small speckled bowls, one tipped inside the other.              | shop-grid, hero-split                                                         |
| `cup`            | [direct](https://images.unsplash.com/photo-1556205801-a0bf81cdc90d), [page](https://unsplash.com/photos/t9sRlYIzfIQ)    | Tom Crew      | wide 1.50 | 66% 65% | Three speckled cups without handles, right half of the frame.       | shop-grid, cart-drawer, header-mega                                           |
| `mug`            | [direct](https://images.unsplash.com/photo-1572003414077-38770ebec0a4), [page](https://unsplash.com/photos/vu0lyZYeseY) | Tom Crew      | wide 1.50 | 52% 50% | Two white mugs with a rust rim, one lying on the other.             | shop-grid, cart-drawer, header-mega, checkout                                 |
| `cup-stack`      | [direct](https://images.unsplash.com/photo-1580485978320-cc2bc7dcf569), [page](https://unsplash.com/photos/uDF1mW7EUwM) | Tom Crew      | wide 1.50 | 70% 60% | Two cups stacked at an angle, empty wall to the left.               | article-list (lead), hero-split (spare)                                       |
| `pasta-bowl`     | [direct](https://images.unsplash.com/photo-1525973779373-015bdf68e579), [page](https://unsplash.com/photos/YA2E3d7a9Wo) | Tom Crew      | wide 1.33 | 50% 60% | Shallow speckled bowls, three stacked and one in front.             | shop-grid, cart-drawer, header-mega                                           |
| `serving-bowl`   | [direct](https://images.unsplash.com/photo-1519916478825-b1d7aef08f54), [page](https://unsplash.com/photos/Mz__0nr1AM8) | Tom Crew      | wide 1.33 | 50% 60% | One large ribbed white bowl filling the frame. Bluer than the rest. | shop-grid, header-mega                                                        |
| `bowl-family`    | [direct](https://images.unsplash.com/photo-1523367310297-83064fc42a16), [page](https://unsplash.com/photos/7HuTGlUfQSo) | Tom Crew      | wide 1.33 | 55% 65% | A large bowl with two small green-grey ones in front.               | cart-drawer (the page behind it in the demo)                                  |
| `jar`            | [direct](https://images.unsplash.com/photo-1523976714396-3ee195e3b3a1), [page](https://unsplash.com/photos/oiZAQvxTcYQ) | Tom Crew      | wide 1.33 | 50% 65% | Two lidded jars, one lid leaning.                                   | shop-grid, cart-drawer                                                        |
| `pourer`         | [direct](https://images.unsplash.com/photo-1523264067855-7b9941f18ca9), [page](https://unsplash.com/photos/iUFS1GCpEbk) | Tom Crew      | wide 1.33 | 52% 60% | Three tall white pourers with torn lips.                            | shop-grid, header-mega                                                        |
| `dark-jug`       | [direct](https://images.unsplash.com/photo-1523027737707-96c0e1fd54e4), [page](https://unsplash.com/photos/NUUjVj4YQLA) | Tom Crew      | wide 1.33 | 47% 65% | Four dark brown jugs, the only dark glaze.                          | shop-grid, header-mega, article-list                                          |
| `bottle`         | [direct](https://images.unsplash.com/photo-1525974160448-038dacadcc71), [page](https://unsplash.com/photos/NLcLjLNUJbY) | Tom Crew      | wide 1.33 | 62% 60% | A knobbly bottle with two speckled cups.                            | shop-grid, header-mega                                                        |
| `throwing`       | [direct](https://images.unsplash.com/photo-1590605105526-5c08f63f89aa), [page](https://unsplash.com/photos/QRVSQH7OeX4) | Courtney Cook | wide 1.50 | 48% 60% | Clay-covered hands shaping a small white pot on a wheel.            | article-list                                                                  |
| `throwing-tall`  | [direct](https://images.unsplash.com/photo-1590605099496-bf9d79a5d20a), [page](https://unsplash.com/photos/mJQzoKrHuJg) | Courtney Cook | wide 1.50 | 50% 55% | The same wheel, one hand inside a taller pot.                       | article-list (spare)                                                          |
| `drying`         | [direct](https://images.unsplash.com/photo-1604095616439-216735abec0c), [page](https://unsplash.com/photos/Sr4IZ6ZIZUA) | Meg Wagener   | tall 0.75 | 45% 45% | Unfired pots from above on a wooden bench, tools beside them.       | article-list                                                                  |
| `collapsed`      | [direct](https://images.unsplash.com/photo-1604926247748-b0726e502253), [page](https://unsplash.com/photos/YKGbRMUSM6I) | Tom Crew      | wide 1.33 | 30% 55% | A torn, collapsed pot against near black.                           | contact-simple, article-list                                                  |

## Leftnote

The product is drawn in HTML, so it needs very little. Both pictures are empty rooms with the lights on.

| Name            | Photo                                                                                                                   | By                 | Shape     | Focus   | What it shows                                                                                                         | Section                              |
| --------------- | ----------------------------------------------------------------------------------------------------------------------- | ------------------ | --------- | ------- | --------------------------------------------------------------------------------------------------------------------- | ------------------------------------ |
| `night-counter` | [direct](https://images.unsplash.com/photo-1657498023828-1e0181449d9f), [page](https://unsplash.com/photos/8SLncsvjmBQ) | Chandler Aitchison | wide 1.50 | 25% 50% | A lit bakery counter at night, dark floor, nobody there. A small "Donut" sign on the far wall, so keep the crop left. | contact-strip, footer-simple (spare) |
| `early-bakery`  | [direct](https://images.unsplash.com/photo-1739715643567-58ec5920d523), [page](https://unsplash.com/photos/DhTk8gZnzr4) | CHEN HENG          | tall 0.75 | 60% 80% | Loaves and pastries under warm lamps. Brand names on shelves at the top left, so crop to the lower half.              | hero-product (spare)                 |
