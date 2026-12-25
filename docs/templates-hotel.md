# The small hotel template

The second Magpie template: a six-page website for a hotel, an inn or a guesthouse with 4 to 20 rooms. How a template works is in [templates.md](templates.md), the look and the voice in [design.md](design.md), the photos in [photos.md](photos.md). This file only says what is new or different.

**The idea:** the site is sure of what the house knows, which is what each room is like, what it costs and when things happen. What it can't know is whether a room is free on Saturday, so it never says so. It hands the nights to the booking system, or to a person who answers.

- [1. Change now, in the first template](#1-change-now-in-the-first-template)
- [2. Shared, and its own](#2-shared-and-its-own)
- [3. The guest](#3-the-guest)
- [4. Rooms and dates](#4-rooms-and-dates)
- [5. The hotel file](#5-the-hotel-file)
- [6. The six pages](#6-the-six-pages)
- [7. Two new sections, and one that grows](#7-two-new-sections-and-one-that-grows)
- [8. The look](#8-the-look)
- [9. A second hotel](#9-a-second-hotel)
- [10. Search engines and safety](#10-search-engines-and-safety)
- [11. Build order](#11-build-order)

## 1. Change now, in the first template

Read against the code on 2026-12-26, with batch 2 under way. What to do first is under the table.

| #   | What                                                                                                     | Why the hotel needs it                                                                                                                                                                                             | Where                                                     |
| --- | -------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | --------------------------------------------------------- |
| 1   | **A folder for shared files**, `src/templates/shared/`, imported as `@/templates/shared/lib/site`        | Without it the reviews rule, the form and the clock exist twice, and a fix reaches one of them. See section 2                                                                                                      | `template-item.ts`: `toInstalled`, `getUsed`, `readFiles` |
| 2   | **Split the type.** `Site` holds what every business has, and `Business = Site & { ... }` adds the trade | `getMetadata` takes a whole `Business` and reads three fields of it. The functions in `site.ts` should only ask for what they read                                                                                 | `business-type.ts`, `site.ts`                             |
| 3   | **Split `send-request.ts`.** `postForm(fields)` posts to `REQUEST_URL`, `readRequest(form)` checks it    | A hotel sends nights, guests and a room, not a town and a photo. Posting, the timeout and failing in production are the same                                                                                       | `send-request.ts`                                         |
| 4   | **The address of a link may already have a `?`.** The preview adds its own search to every link          | `/book?room=5` becomes `/book?room=5?mode=dark`. Join them with `URLSearchParams`, and let the link win                                                                                                            | `follow` in `template-preview.tsx`                        |
| 5   | **Give the preview the search**, `<Preview path base search />`                                          | The booking page fills in the nights from `?arrive=...&leave=...`. `?demo=` needs it too                                                                                                                           | `template-preview.tsx`, the preview route                 |
| 6   | **The preview can stop the clock.** `now?: string` on `Site`, beside `base`, and `useNow(site.now)`      | Tidewaiter's tides are for 11 June 2027. With the real clock its best tile would be empty. It also gives Thackle the same picture at any hour                                                                      | `use-now.ts`, the type                                    |
| 7   | **A theme by name.** `theme` in `meta.ts`, and `readTheme(name)`                                         | `getTemplateItem` always sends `default.css`. The hotel has its own colours from the first install. Wrenlow needs the same function                                                                                | `define-template.ts`, `tokens.ts`                         |
| 8   | **The demo brings its theme and font into the preview**                                                  | The preview shows Magpie's colours. Put the theme file in a `<style>` in the route, and the font class round the page. Do it once for Wrenlow and Tidewaiter                                                       | The preview route                                         |
| 9   | **"Order of work" comes from `meta.ts`**                                                                 | The markdown page tells every agent to ask about "a license" and to look in `lib/business.ts`. Keep steps 2, 3 and 5 shared, and let the template write 1 and 4                                                    | `getTemplateMarkdown`                                     |
| 10  | **Leftovers, sitemap, robots, llms.txt, share picture and business data as shared functions**            | They aren't written yet, so this costs nothing today. `getLeftovers(site, { words, checks })`, `getSitemap(site, paths)`, `getBusinessData(site, extra)`. The words "Thackle" and "Josie" belong to the first demo | Batch 4 of templates.md                                   |
| 11  | **Made-up phone numbers of other countries**                                                             | Only 555-01 is on the list. Add the British ones: 01632 960, 07700 900, 020 7946 0 and 0808 157 0                                                                                                                  | The same                                                  |

**If tonight only has room for some of it:** 4, 5 and 6 are a few lines each. 2 and 3 are cheap now and annoying later. 1 can wait until the hotel starts, but then before its first file. The rest falls into batches that haven't begun.

## 2. Shared, and its own

`src/templates/shared/` has the same folders as `install/`. In a template, `@/templates/shared/lib/site` is installed as `@/lib/site`, the way `@/library/...` becomes `@/components/...`. Only files that something imports go along, so a hotel gets no town map. A shared file never imports from a template.

| Part                                                           | Shared                                                                               | Its own                                                                |
| -------------------------------------------------------------- | ------------------------------------------------------------------------------------ | ---------------------------------------------------------------------- |
| Type                                                           | `Site`, `Photo`, `Review`, `Question`, `Step`, `Day`                                 | `Hotel`, `Room`, `Tides`, the copy and the look                        |
| `site.ts`                                                      | `to`, `getReviews`, `getMetadata`, the hours, `getRingBack`                          | `getPrice` for a night, `getBookingAddress`, `getTides`                |
| Components                                                     | `site-link`, `site-photo`, `use-now`, `answer-strip`, the skip link, the mode script | Header, footer and all pages. `town-map` stays with the first template |
| Form                                                           | `postForm`, `REQUEST_URL`, the answers `/sent` and `/not-sent` for no scripts        | What is in it, and how that is checked                                 |
| Reviews                                                        | All of it. Tidewaiter comes with none, and the section appears when there are some   |                                                                        |
| `noindex`, leftovers, sitemap, robots, llms.txt, share picture | The functions                                                                        | The demo words, the paths, three extra checks                          |
| Preview route, registry item, template page, tiles             | All of it                                                                            | `meta.ts`, `preview.tsx`, one theme                                    |

`getRingBack` already says "before 21:00" and "tomorrow before 10:00", which is what the booking form needs. The hours of a hotel are the hours of the desk.

## 3. The guest

**Tuesday, 21:40, on the sofa.** Two people, one phone, three hotels open in three tabs. It is about a weekend a few weeks away. They want to know, in this order: what does it look like, what does it cost, which room, and can we have those nights. The other person hears about it in one sentence, so there has to be one worth saying.

**Friday, 17:20, in the car.** The same people, no time, weak signal. They need the way, a number, and what happens when they are late. This is a page of its own and not the end of a contact page.

### What real ones do

Looked at on 2026-12-26, at the width of a phone: [Edinbane Inn](https://edinbaneinn.co.uk/), [Number One Bruton](https://numberonebruton.com/), [The Gurnard's Head](https://www.gurnardshead.co.uk/) and [The Gallivant](https://thegallivant.co.uk/). Two more showed a check for robots and were left alone.

- **Booking is always in reach.** A bar at the bottom with "Reserve room" and "Book table", a round button that stays, or both in the header.
- **Booking happens somewhere else.** At least three of the four send you to a booking system with another address.
- **Food stands beside the rooms** in every menu. The Gurnard's Head puts it before them.
- **The price is hard to find.** None of the four first screens has one. The Gurnard's Head has a plain list of all its rooms on the page after, and it is the clearest of them all: "Room 1 has more than a glimpse but less than a view of the sea."
- **The first words rarely say what it is like there.** They are a welcome, an award or a motto.

So this template says the price on the first screen, gives every room one true sentence, lists all rooms with prices in one place, and keeps "Book" in view.

## 4. Rooms and dates

The site has two ways to book. The hotel file says which, and everything else follows from that.

|                        | `request`: a person answers                | `engine`: a booking system                                      |
| ---------------------- | ------------------------------------------ | --------------------------------------------------------------- |
| For                    | A small house with a book or a spreadsheet | A hotel that already pays for one                               |
| First screen           | One button, "Pick your nights"             | `HeroBookingBar` with dates and guests, button "See free rooms" |
| `/book`                | A page with `contact-booking`              | Leads on to the system, with the nights if there are any        |
| Who knows what is free | Maud                                       | The system                                                      |
| The site says          | "Nothing is booked yet."                   | Nothing about it at all                                         |
| Needs                  | `REQUEST_URL`                              | The address of the system                                       |

Every "Book" on the site leads to `/book`, whichever way it is. `/book` takes `arrive`, `leave`, `guests` and `room` in its address. Those are the names `HeroBookingBar` already sends, so it works without scripts. Dates that can't be right are dropped: not a day, in the past, leaving before arriving, more than 28 nights.

### Handing over to a system

Systems don't agree on names, so the hotel file has the address with gaps:

```ts
booking: {
  kind: "engine",
  // Without nights.
  address: "https://app.mews.com/distributor/<id>",
  // With nights. Leave it out if the system can't do it.
  withNights:
    "https://app.mews.com/distributor/<id>?mewsStart={arrive}&mewsEnd={leave}&mewsAdultCount={guests}",
}
```

- **Gaps:** `{arrive}`, `{leave}`, `{nights}`, `{guests}`. `dateFormat` is `YYYY-MM-DD` unless the system wants another. A room can have its own two addresses, for systems that can open one room.
- **Checked:** [Mews](https://docs.mews.com/booking-engine-guide/booking-engine-standalone/deeplinks) takes the names above. [RoomStay](https://integration.roomstay.io/parameters) wants `arrive`, `depart` and `adults` after a `#`, so gaps have to work there too. Others weren't checked. Whoever sets it up tries one link and looks whether the nights arrive.
- `/book` calls `redirect()` to that address. It is built from the file and from checked dates only, so nobody can make it lead anywhere else.
- **Without `withNights`** there is no bar, because it would ask for dates and lose them. The button says "See free rooms" and opens the system.

### Asking a person

`/book` shows `contact-booking` with the nights, room and guests already filled in. It passes no `taken`, because nobody told the site. The section's own words assume that somebody did, so the template replaces every one that claims to know:

| Word              | In the section                                        | In the hotel                                                                                                |
| ----------------- | ----------------------------------------------------- | ----------------------------------------------------------------------------------------------------------- |
| `sent`            | "Room 5 is yours from Friday if we don't ring by six" | "Maud has your question about Room 5 from Fri 11 Jun. Nothing is booked yet. She writes back before 21:00." |
| `ask`             | "Ask for Room 5"                                      | "Ask Maud for Room 5"                                                                                       |
| `note`, new       |                                                       | By the button: "This is a question, not a booking."                                                         |
| `full`            | "full"                                                | "closed", for nights in `closed`                                                                            |
| `leaveOnly`       | "full, you can leave on this day"                     | "closed, you can leave on this day"                                                                         |
| `across`          | "Somebody has a night in between."                    | "We're closed for a night in between. Pick an earlier day to leave."                                        |
| `noRoom`          | "Nothing is free for all of those nights."            | "We're closed for some of those nights."                                                                    |
| `tooShort`        | "Fridays are 2 nights at least."                      | "We make up a room for 2 nights or more. Pick a later day to leave."                                        |
| `noRoomForGuests` | "No free room is big enough."                         | "That's too many for two rooms. Ring 01632 960117."                                                         |
| `failed`          | "That didn't reach us."                               | "That didn't send. Everything is still here, or ring 01632 960117."                                         |

- `closed` is the one thing the house knows for sure, such as the weeks in January when it is shut.
- `/book` is the only page made on request. That gives it the right "today" in the hotel's time zone, and the nights from the address in the first HTML.
- **The rule for all copy, tests included:** no page of the site says "free", "available", "only one left" or "taken" about a room. The one exception is a button that leads to a booking system.

Three demos in the gallery break this on purpose, because there the made-up hotel does know: the taken nights in `contact-booking`, the answer in `hero-photo`, and "Room 5 is free on the 18th" in the newsletter. The template uses none of them.

## 5. The hotel file

`lib/hotel.ts`, checked by `lib/hotel-type.ts`. On top of `Site`:

```ts
export type Room = {
  /** The end of its address: /rooms/5. */
  slug: string;
  /** "Room 5" */
  name: string;
  /** "Over the garden" */
  detail: string;
  /** What it is like, in one true sentence. What is odd about it, too. */
  line: string;
  /** For one night. `from` when it depends on the season. */
  price: { amount: number; from?: boolean };
  sleeps: number;
  /** Shown big on the home page. Three. */
  onHome?: boolean;
  /** With at least one photo it gets a page. Without, a line in the list. */
  photos?: Photo[];
  page?: {
    /** For search results, 70 to 160 characters. */
    description: string;
    title: string;
    paragraphs: string[];
    /** Bed, bath, window, stairs. */
    facts: { name: string; text: string }[];
  };
  /** Where a booking system opens this room. The same gaps as in `booking`. */
  bookingAddress?: { address: string; withNights?: string };
};

export type Tides = {
  /** "made-up", or whose table it is and how far it goes. */
  source: "made-up" | { from: string; until: string };
  /** As local time, YYYY-MM-DDTHH:MM, earliest first. */
  times: { time: string; type: "low" | "high" }[];
  /** What it means for a guest, by day. */
  notes?: Record<string, string>;
};

export type Hotel = Site & {
  rooms: Room[];
  roomCount: number;
  /** "£145 to £210 a night, breakfast in" */
  priceLine: string;
  booking:
    | { kind: "request"; answeredBy: string }
    | {
        kind: "engine";
        address: string;
        withNights?: string;
        dateFormat?: "YYYY-MM-DD" | "DD/MM/YYYY" | "MM/DD/YYYY";
      };
  /** 24-hour HH:MM. */
  arriveFrom: string;
  leaveBy: string;
  minNights?: number;
  maxGuests: number;
  /** Nights when the house is shut. First and last, as YYYY-MM-DD. */
  closed?: { from: string; until: string }[];
  pets: boolean;
  tides?: Tides;
  people: {
    time?: string;
    line: string;
    name: string;
    role: string;
    photo?: Photo;
  }[];
  dinner?: {
    description: string;
    example: { day: string; courses: Step[] };
    prices: DinnerPrice[];
  };
  mapHref: string;
  copy: Copy;
  look: Look;
};
```

A hotel without a restaurant leaves out `dinner`. The page then only has breakfast and is called "Breakfast". One without the sea leaves out `tides`.

### Tidewaiter's rooms

New, and as made up as the rest. The three with photos have pages.

| Room | Detail           | Line                                                                    | Sleeps | Price |
| ---- | ---------------- | ----------------------------------------------------------------------- | ------ | ----- |
| 1    | By the door      | No step from the lane to the shower. Dogs sleep here.                   | 2      | £155  |
| 2    | With the desk    | The lamp reaches all of it, and the curtains are thick enough for noon. | 2      | £165  |
| 3    | At the front     | The bed fills it. You climb in from the end.                            | 2      | £145  |
| 4    | Two beds         | Two single beds, one bath, no argument.                                 | 2      | £165  |
| 5    | Over the garden  | Tom cuts the herbs under your window at quarter past seven.             | 2      | £145  |
| 6    | The bath         | It stands at the window. At low water you can count the boats from it.  | 2      | £195  |
| 7    | Under the eaves  | 31 stairs, then a beam you'll meet once.                                | 3      | £210  |
| 8    | Next to 9        | There's a door between them, for the ones with children.                | 2      | £170  |
| 9    | Over the kitchen | You'll smell the bread before you hear anyone.                          | 2      | £150  |

The desk is there from 08:00 to 21:00 every day. Rooms from 15:00, out by 12:00, so breakfast until eleven is true.

## 6. The six pages

Header on every page: `header-fullscreen`, with "Book" always in the bar. Links: Rooms, Kitchen, Getting here, Book. Over a photo the bar is light, on other pages it is dark on the ground of the page. From 1024 up the header stays in view, and gets the ground of the page once it moves off its place. On a phone, `call-bar` comes in when the header is gone: "Pick your nights", filled, and "Ring the desk". On Getting here it is the other way round. It isn't on `/book`.

Footer: `footer-newsletter` on the home page and the kitchen's, where somebody writes a letter and `NEWSLETTER_URL` is set. Everywhere else `footer-simple`. An installed site starts with the simple one, because a form that leads nowhere is worse than none. Tidewaiter shows the letter in Magpie, with one change: "The boat goes early on Friday. Tom has too many courgettes. The green boat needs paint again."

No "About", no gallery, no journal, no offers. The house is in the pictures of every page, and a page nobody keeps up shows its age.

### Home, `/`

**A phone shows first** (375 by 667): the boat on the mud, "The tide leaves at four. You don't have to.", the price, "Pick your nights", and "Book" in the header. Measured in `hero-photo` today: the bar ends at 789, so its button is below the fold. That is one more reason to leave it out when a person answers. With a booking system the two date fields are still in view, but only while the text above stays at two lines.

| Section          | Copy and content                                                                                                                                                                                                                                                                                      |
| ---------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `hero-photo`     | `boat-dusk`. "The tide leaves at four. You don't have to." "Nine rooms in the old customs house at Saltreath. £145 to £210 a night, breakfast in." Button "Pick your nights"                                                                                                                          |
| `room-list`, new | "Three of the nine." Rooms 7, 2 and 5 with photo, line and price. Link: "All nine, with prices"                                                                                                                                                                                                       |
| `bento-grid`     | `harbour-dusk`. Tide tile, or nothing. `breakfast-window`: "Breakfast is until eleven. Nobody has been turned away at five past." `dog-dusk`: "Two dogs at most. Yours and ours." `green-boat`: "She's called Patience. She goes out on Fridays if Wyn does." No room tile, the rooms are right above |
| `team-grid`      | "Who's up when", as in design.md. No links, there are no pages for people                                                                                                                                                                                                                             |
| `testimonials`   | Only with real reviews. Tidewaiter has none                                                                                                                                                                                                                                                           |
| `answer-strip`   | "Maud is at the desk until 21:00." Closed: "The desk opens at 08:00. Write, and Maud reads it first." First HTML: "Maud is at the desk from 08:00 to 21:00."                                                                                                                                          |

Title: "Tidewaiter | A small hotel at Saltreath". Description: "Nine rooms over the harbour in the old customs house at Saltreath, from £145 a night with breakfast. Dinner is whatever the boat brought in."

### Rooms, `/rooms`

**A phone shows first:** the heading, the price of everything, and the first room's photo.

| Section      | Copy and content                                                                                                                                                                                                                                                             |
| ------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `room-list`  | `h1`: "Nine rooms, no two the same shape." "Every price is for the room and the night, with breakfast for everybody in it." The rooms with photos                                                                                                                            |
| `price-list` | "All nine, by the number on the door." Name, line, price, "sleeps 2". Rooms with a page are links. The others too, to `/book?room=4`                                                                                                                                         |
| `questions`  | "Before you pick one." "Which one has no stairs?" "Room 1. The dining room is on the same floor." "Can a child sleep in ours?" "In Room 7, in the third bed. Or take 8 and 9 and open the door." "Can the dog come?" "To Room 1. Two dogs at most, and one of them is ours." |

The list has no photos, so the line does the work. A room without one is better than a borrowed photo.

### One room, `/rooms/5`

**A phone shows first:** the room, its name, and £145 a night. "Ask for Room 5" is the first button.

| Section            | Copy and content                                    |
| ------------------ | --------------------------------------------------- |
| `room-detail`, new | See below                                           |
| `room-list`        | "Or one of these." The other two with photos, small |

- **Room 5:** "Room 5 looks into the garden." "Tom is down there at quarter past seven, cutting herbs. Leave the window open and you'll know which ones." Facts: Bed, 140 cm wide. Water, a bath with a shower over it. Window, east, onto the garden. Stairs, 14, with a rail.
- **Room 2:** "Room 2 has the desk." "People book it to finish something. The lamp reaches all of the desk and none of the bed, so the other one can sleep." Facts: Bed, 150 cm wide. Water, a shower. Window, onto the lane. Stairs, 14, with a rail.
- **Room 7:** "Room 7 is under the eaves." "There are 31 stairs and then a beam you'll meet once. After that you know where it is." Facts: Bed, 160 cm wide, and a single under the slope. Water, a bath. Window, over the roofs to the water. Stairs, 31, the last ten steep.

### Kitchen, `/kitchen`

**A phone shows first:** two fish coming out of the oven, and when dinner is.

| Section        | Copy and content                                                                                                                                                                                                                                                                                                                                                                                                                    |
| -------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `story`        | `h1`: "Dinner is what Wyn brought in." `fish-oven`. "The boat is back at half past one, and by two Ines knows what we're having. There's one dinner, at 19:30, for everybody." "Tell us by noon if you don't eat fish. The same oven does a whole cauliflower." List "Thursday 10 June", because at 15:20 on Friday tonight's hasn't happened: First, crab on toast. Then, bream, new potatoes, Tom's chard. After, gooseberry fool |
| `price-list`   | "What it costs." Dinner: three courses £38, two £31, under twelve £16. Breakfast: "In the price of the room", and £14 if you aren't staying                                                                                                                                                                                                                                                                                         |
| `story`        | "Breakfast is until eleven." `bread-copper`, wide and low, at the start side. "Nobody has ever been turned away at five past. The bread is from six, the eggs are from up the lane, and the newspaper is yesterday's until the van comes."                                                                                                                                                                                          |
| `answer-strip` | As on the home page. A table is booked by ringing                                                                                                                                                                                                                                                                                                                                                                                   |

The menu carries its day. It says what one evening was like, so it stays true when nobody changes it for a month.

### Getting here, `/getting-here`

**A phone shows first:** the address and two buttons, "Open the map" and "Ring the desk". Everything else is for reading before you leave.

| Section      | Copy and content                                                                                                                                                                                                                                                                                                                                                                                                                    |
| ------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `hero-photo` | `cove`. "The road ends at our door." "The Old Customs House, Saltreath. Rooms are ready from 15:00."                                                                                                                                                                                                                                                                                                                                |
| `steps`      | "By train, the last four miles." `customs-house`, `marker="none"`. "Get off at Saltreath Road." "It's one platform. If you see a second one, stay on." "Ring from the platform." "The signal is best by the bench." "Tom comes with the van." "Twelve minutes. He'll take the bags and tell you about the slugs."                                                                                                                   |
| `questions`  | "Before you set off." "Where does the car go?" "Behind the house, nine spaces. The lane is one car wide, so whoever is nearer the gate goes back." "What if we're late?" "The desk goes to bed at 21:00. Ring before, and Maud tells you where the key is." "When do we have to be out?" "By noon. Breakfast is until eleven." "What if we can't come?" "Tell us two days before and you pay nothing. After that, the first night." |

### Book, `/book`

**A phone shows first:** the month, with the nights from the address already marked.

| Section           | Copy and content                                                                                                                                                                                                                   |
| ----------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `contact-booking` | `h1`: "Which nights?" All nine rooms. Those without a photo show their number. The words from section 4. Low water under each day only where the tides are known. Without scripts it posts to `/book/send`                         |
| `questions`       | "Then what happens?" "Maud looks in the book and writes back. If your nights are gone she tells you which ones aren't." "Do we pay now?" "No. You pay when you leave." "What if we can't come?" The same answer as on Getting here |

Under the form: "Maud uses your address to answer you, and for nothing else." With a link to `privacyHref` when there is one.

## 7. Two new sections, and one that grows

What was held back: a menu section (`story` has a list, `price-list` has prices), a tide table (`TideTile`), a map with directions (`steps` and a link to the real map), a bar with dates of its own (`HeroBookingBar`), a gallery page. `stay-card` isn't used: it carries a heart, which is for picking between a hundred places, and three equal cards in a row would look like a listing site.

#### 35. `room-list`, in Cards

Rooms like windows in one wall: different widths, the same sill.

- **375:** heading, text, then one room under the other. Photo 4:5 at full width. Under it the name at 20 with the price at the far end, then the line. 40 between them.
- **1440:** a row of three, on 6, 3 and 3 columns. All photos are 560 high and stand on one line, with the words under it. The next row turns round: 3, 3, 6. Two rooms take 6 and 6, four take 6, 6 and 6, 6.
- **Uses:** nothing. The whole room is a link, as in `team-grid`.
- **Remember it by:** the widths. The big window is the room you should look at first.
- **Motion:** on hover the photo grows 3% in its frame in 400ms. Nothing on touch, nothing with reduced motion.
- **States:** one to nine rooms, no photo (a `muted` ground with the room's name at 48), no price (left out), "from", long names.
- **Options:** `size` large/small (4:3 photos, all the same width, for "Or one of these"), `items` slider 1 to 6.
- **Props:** `title`, `headingLevel`, `description`, `rooms [{ name, detail, line, price, from, href, image }]`, `priceUnit`, `action { label, href }`, `size`, `currency`, `locale`, `linkComponent`.
- **Watch:** the tab order is the order on the page. The name is the link text, not "View room".

#### 36. `room-detail`, in Heroes

One room, with everything somebody asks before they book it.

- **375:** the first photo at the top, 4:5, edge to edge. More photos are swiped, with "2 of 4" in the corner. Then the name at 36, "£145 a night, breakfast in", the button, the text, the facts as rows with a line between.
- **1440:** photos on columns 1 to 7, one under the other, the first 4:5. On 9 to 12, staying in view: name at 48, price, text, facts, button. With one photo both sides are as high as the photo.
- **Uses:** `getButtonClass`. The swipe is the browser's own scroll with snap points.
- **Remember it by:** the facts, "Stairs: 31, the last ten steep". Hotels leave that out, and it is what people ring about.
- **States:** one to eight photos, no facts, a long text, no button.
- **Options:** `photos` slider 1 to 4, `imageSide` start/end.
- **Props:** `title`, `headingLevel`, `price`, `priceUnit`, `from`, `paragraphs`, `facts [{ name, text }]`, `photos`, `action { label, href }`, `note`, `imageSide`, `currency`, `locale`, `linkComponent`.
- **Watch:** no dots under the photos. The counter is text. The strip can be reached by keyboard and has a name.

#### `contact-booking` gets four props

Small, and all of them are useful outside the template: `defaultRoom` and `defaultGuests` for `/book?room=5&guests=2`, `note` for a line by the button, and `from` on a room. With `from` the total says "from £290", because the site doesn't know the price of August.

## 8. The look

**Dusk outside, a lamp inside.** By day the ground is the pale blue of a wet sky and the button is the purple of a mussel shell. At night the ground is the blue hour, and the one warm colour on the page is the button, like a window with somebody home. It comes from the photos, which are all dusk, stone and lamps.

It was tried on `header-fullscreen`, `hero-photo` and `contact-booking` in the browser, in dark mode. Light mode was only measured.

|              | Thackle                            | Wrenlow                     | Tidewaiter                                              |
| ------------ | ---------------------------------- | --------------------------- | ------------------------------------------------------- |
| Ground       | Warm cream, green-black            | Pale grey-green, dark green | Pale cold blue, blue hour                               |
| Button       | Teal                               | Brick, light brick          | Mussel purple, lamp yellow                              |
| Letters      | Bricolage Grotesque                | Archivo and Figtree         | **Literata** for headings, **Public Sans** for the rest |
| Corners      | 6                                  | 12                          | 16, like a pebble                                       |
| First screen | Headline, then a photo strip       | Text beside a photo         | A photo from edge to edge, words on it                  |
| Header       | A row of links and the number      | The same, turned            | Name, "Book", and a menu that fills the screen          |
| After it     | What to do before the roofer comes | What you see at home        | Rooms as windows of different widths                    |
| Photos       | Daylight, wide                     | Close, copper               | Dusk, lamps, tall                                       |
| Goes for     | A phone call                       | A phone call                | Nights                                                  |

**Literata and not Instrument Serif**, which looks more like a hotel at first. Instrument Serif has one weight and disappears under 24 pixels, and the sections set headings at 600 and 700 and some at 20. The browser would fake the bold. Literata has all weights, draws finer letters at 48 than at 20 by itself, and stays sturdy on dark. All times and prices are Public Sans with `tabular-nums`.

**Theme `dusk`**, `src/themes/dusk.css`, as `light-dark()` pairs:

| Token                                             | Light   | Dark    |     | Token                  | Light   | Dark    |
| ------------------------------------------------- | ------- | ------- | --- | ---------------------- | ------- | ------- |
| background                                        | #eef1f5 | #11131f |     | muted                  | #e2e7ef | #1f2336 |
| foreground (and all other -foreground not listed) | #191c2e | #eceaf2 |     | muted-foreground       | #535a70 | #a9aec4 |
| card                                              | #fbfcfe | #1a1d2e |     | accent                 | #f6e2c4 | #443722 |
| popover                                           | #ffffff | #24283c |     | destructive            | #a8202f | #ff958f |
| primary                                           | #3a3570 | #f2c26b |     | destructive-foreground | #fffafa | #2e0b08 |
| primary-foreground                                | #faf9ff | #241804 |     | border                 | #c6cddb | #343a54 |
| secondary                                         | #d9deea | #2d324a |     | input                  | #70788f | #7f87ae |
| radius                                            | 1rem    |         |     | ring                   | #185ec8 | #7ab8ff |

Measured contrast, where 4.5 is needed for text and 3 for the border of a field:

| Pair                                             | Light              | Dark               |
| ------------------------------------------------ | ------------------ | ------------------ |
| Text on background                               | 14.9               | 15.5               |
| Text on accent, on secondary                     | 13.3, 12.5         | 9.7, 10.6          |
| Quiet text on background, card, muted, secondary | 6.1, 6.7, 5.5, 5.1 | 8.4, 7.6, 7.1, 5.7 |
| Words on the button                              | 10.4               | 10.5               |
| Primary as text on background, on muted          | 9.6, 8.8           | 11.2, 9.4          |
| Error on background, on card                     | 6.4, 7.0           | 8.8, 7.9           |
| Field border on background, card, secondary      | 3.9, 4.3, 3.3      | 5.3, 4.8, 3.6      |
| Focus ring on background, secondary              | 5.3, 4.5           | 8.9, 6.1           |

The ring next to the button itself is only 1.8 and 1.3, so the 2 pixel gap that buttons have round them must stay.

**`look`** in the hotel file: `heroText` top/bottom, `homeOrder` (rooms, around, people, reviews, answer), `roomRow` start/end for the side of the wide window, `menuTone` dark/light, `bentoGap`, `footer` letter/simple, `mode`, `share`.

### For Rohan to decide: the four demo businesses

I'd give each of the four its own theme and font wherever a whole section is shown, and leave buttons, inputs and small cards in Magpie's own look. Then a visitor sees four businesses and not one style with four names, which is the proof that the sections can be made their own. The price is that the gallery looks less like one piece, all stills are made again, and what you copy arrives in the default colours unless you also take the theme, so each of those pages needs a line that says so.

## 9. A second hotel

An inn on a mountain pass with six rooms for walkers. It has no name yet. Search the web for the name before using it. It uses a booking system, so the two demos also show both ways to book.

|              | Tidewaiter                     | The inn on the pass                                          |
| ------------ | ------------------------------ | ------------------------------------------------------------ |
| `booking`    | A person answers               | A system. In Magpie, `/book` shows the address it would open |
| First screen | One button                     | The bar with dates, words at the bottom of the photo         |
| `homeOrder`  | rooms, around, people, answer  | around, rooms, answer, people                                |
| Tide tile    | Yes                            | No `tides`, the grid closes up                               |
| Kitchen      | One dinner at 19:30            | Breakfast from 05:30 and a packed lunch, no `dinner`         |
| Rooms        | One photo each, tall           | Several each, wide. The wide window at the far side          |
| Footer       | The letter                     | Simple                                                       |
| Letters      | Literata and Public Sans       | One plain font for everything, such as Funnel Display        |
| Colours      | Cold blue, purple, lamp yellow | Snow and larch: near white, rust orange, small corners       |
| Voice        | Times                          | Metres. "You gain 640 before the first coffee."              |

Its theme gets measured when it is built. The grey test from templates.md applies to all four demos: at 1440 and at 375, no two first screens have the same shape.

## 10. Search engines and safety

Everything in section 5 of templates.md, and this:

- **Business data:** `@type` is `Hotel`, or `BedAndBreakfast` for a guesthouse. On top of the shared fields come `checkinTime`, `checkoutTime`, `numberOfRooms`, `petsAllowed` and `priceRange` ([schema.org](https://schema.org/Hotel)). A room page has no data of its own. No offers and no availability, for the same reason as everywhere else. `starRating` only when somebody gave the hotel stars.
- **Tides are treated like reviews.** People walk out onto the mud by them, so a made-up table is dangerous and not only wrong. `getTides` drops `"made-up"` in production, and there is no setting for that. It never works out a time itself. For a day that isn't in the table the tile says "Ask at the desk about today's water.", and the line in the menu says when the desk is there.
- **More for the list of leftovers:** "Tidewaiter", "Saltreath", "Maud", "Customs House". Tide times that end within 30 days. An `engine` address with `<id>` in it. These cause `noindex` like the others, except the tides, which are only printed.
- **Said once at the first build:** "Read the answers about cancelling, dogs and stairs aloud to the owner." They are promises, and no test can check them.
- `/book` is in the sitemap when a person answers, and not when it leads on. The pages `/book/sent`, `/book/not-sent` and the ones that say what is wrong with the nights are `noindex`.
- `REQUEST_URL` gets nights, room, guests, name and email. No card number is ever asked for.

## 11. Built on 2026-12-26

Batches 2 and 3, and the handing over from batch 4, are in `src/templates/small-hotel`. The second hotel isn't. What differs from the plan above:

- `homeRooms` is one list in the order of the home page, instead of `onHome` in each room. `roomCount` is `rooms.length`, and `answeredBy` is the `owner` that both templates have.
- Magpie's preview passes the made-up tides and letter in from outside, as `demo`. No file under `install/app` knows that prop. The preview's clock stands at `now` in `meta.ts`, so menu, tides and letter are of one week.
- Pages with tides are built again once a day. The table is cut to the days around today before it goes to the browser.
- The letter goes to `/letter/send`, and from there to `NEWSLETTER_URL`. Without that setting the footer is the simple one.
- Too few nights, a closed night and a day that is over aren't sent, by the calendar or by `sendRequest`. Without scripts they lead to `/book/not-sent-too-short`, `-closed` and `-over`, which say what to change. An address carries no more than that. Too many guests for a room is still a question, and the person at the desk answers it.
- `/book` has "Any room" as its first choice, picked from the start, with the lowest and the highest price and no total. It doesn't say "Any room that's free", because no page may use that word about a room. From four guests "Two rooms" comes up. Both reach the desk under those names.
- Coming from the page of a room, only that room shows, with "Change room" for the others. Without scripts all of them show.
- Six rooms had a number instead of a photo. Now only Room 3 has. In a real hotel every room gets its own.

## 12. Build order

After batch 4 of the first template. Batch 0 comes before its remaining batches if there is time.

| Batch                | What                                                                                      | Done when                                                                                                                                                                                                            |
| -------------------- | ----------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 0. Change now        | The list in section 1                                                                     | The first template looks and installs as before, its tests pass, and no shared file imports from a template                                                                                                          |
| 1. Sections          | `room-list`, `room-detail`, four props for `contact-booking`                              | Each passes the checks at the end of section 4 in design.md, installs alone and has stills. The gallery's `contact-booking` is unchanged                                                                             |
| 2. The way to a room | Type, theme `dusk`, fonts, frame, home, rooms, one room, `/book` with a person            | The `init` command makes a site that builds. From home to "Maud has your question" the guest types only a name and an email. It works without scripts. A search of all HTML for the words in section 4 finds nothing |
| 3. The rest          | Kitchen, getting here, footer with letter, tides, 404                                     | All pages work at 320 to 1920, in both modes, by keyboard and with reduced motion. In a production build there is no tide time in the HTML or in the scripts                                                         |
| 4. Handing over      | `engine`, the bar, the second hotel with photos and theme                                 | Tests cover both address forms, `?` and `#`, three date formats, and nights that make no sense. No word of Tidewaiter in the second hotel. The grey test passes for all four demos                                   |
| 5. Search and safety | Section 10                                                                                | Google's Rich Results Test reads the hotel without errors. A fresh install says `noindex` and prints the list                                                                                                        |
| 6. An agent tries it | A fresh agent gets the link and the facts of an invented guesthouse with a booking system | It has a site that builds, without asking, and the nights arrive in the address it opens                                                                                                                             |
