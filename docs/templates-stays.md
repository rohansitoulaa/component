# The template for places to stay

The fourth Magpie template: a website for houses that belong to many people and are let through one. How a template works is in [templates.md](templates.md), what a stay is in [templates-hotel.md](templates-hotel.md), the door to the data in [templates-dashboard.md](templates-dashboard.md). This file only says what is new or different.

**The idea:** eleven houses stand on one road, and the list is that road. You read it upwards, from the shop to where the bus turns round. How far up you want to sleep is the first thing you decide, and no grid of cards can show it.

- [1. The business](#1-the-business)
- [2. The visitor, and what real ones do](#2-the-visitor-and-what-real-ones-do)
- [3. Change first](#3-change-first)
- [4. The pages](#4-the-pages)
- [5. What it really costs](#5-what-it-really-costs)
- [6. What the site knows, and what it doesn't](#6-what-the-site-knows-and-what-it-doesnt)
- [7. The road instead of a map](#7-the-road-instead-of-a-map)
- [8. The data](#8-the-data)
- [9. Every state](#9-every-state)
- [10. The look](#10-the-look)
- [11. Photos](#11-photos)
- [12. New parts, and parts that grow](#12-new-parts-and-parts-that-grow)
- [13. What a builder replaces](#13-what-a-builder-replaces)
- [14. What must never happen](#14-what-must-never-happen)
- [15. Build order](#15-build-order)
- [16. For Rohan to decide](#16-for-rohan-to-decide)

## 1. The business

**Varnside.** Eleven houses in the valley of the Varn, somewhere in the Alps. They belong to seven owners. Resi Thaler has all the keys, answers every question and is paid by the owners. The bus leaves the station, passes every door and turns round at the last one, 34 minutes up.

Why this one:

- **One person answers for many owners.** That is the small agency and the neighbour with eleven cottages in one. So a visitor can ask for three houses at once, and only one person has to look in the book.
- **One road gives the list an order that means something.** "Recommended" doesn't.
- **Euros and a visitor tax for each adult and night.** If the price is right here, it is right where there is no tax.
- The photos exist: dark wood, green meadows, grey rock (section 11).

"Varnside" and "Varntal" were searched on 2026-12-26 and nothing by that name came up. A place called Vahrn exists in South Tyrol, so the copy never says which country the valley is in. Search once more before building. Phone numbers come from [the range the German regulator keeps for films](https://bundesnetzagentur.de/DE/Fachthemen/Telekommunikation/Nummerierung/DramaNumbers/artikel.html), +49 89 99998 000 to 999. Resi has +49 89 99998 114.

**The voice** counts minutes and says what is odd about a house. "The stairs to the two top rooms are nearly a ladder." Never cosy, stunning, hidden gem.

| Up  | House           | Sleeps | June, a night | Cleaning | Owner        | Odd about it                         |
| --- | --------------- | ------ | ------------- | -------- | ------------ | ------------------------------------ |
| 4   | Weir House      | 6      | €140          | €70      | The Lechners | Saturday to Saturday in summer       |
| 6   | The Smithy      | 4      | €96           | €55      | Burgi        | The floor slopes to the door         |
| 9   | Trough House    | 8      | €168          | €90      | Burgi        | Four nights at least                 |
| 11  | Green Shutters  | 5      | €118          | €60      | Ilse         | The river is loud at night. No dogs  |
| 14  | Toni's Balcony  | 2      | €72           | €40      | Toni         | One room, and the balcony is larger  |
| 17  | The Schoolhouse | 6      | €132          | €70      | The parish   | The clock stands at ten past nine    |
| 21  | Under the Tooth | 7      | €148          | €75      | Burgi        | The stairs are nearly a ladder       |
| 24  | Sunny Side      | 4      | €124          | €60      | Sepp         | The path from the bus is steep       |
| 27  | Two Barns       | 10     | €210          | €110     | Toni         | No phone signal in either            |
| 31  | Behind the Wood | 2      | €78           | €40      | Moni         | The tarmac ends two minutes before   |
| 34  | Last Stop       | 4      | €109          | €60      | Ilse         | The bus turns round under the window |

The visitor tax is €2 an adult and night. A dog costs €20 for the stay. The clock stands at Thursday 20 May 2027, 20:10. The search in the example is Friday 11 to Monday 14 June, four adults.

### From 5 to 300

`getShape(places)` picks by what is there, so a builder sets nothing.

|                | Up to 15 on one road  | 16 to 60, a few roads              | 60 to 300, an agency                                        |
| -------------- | --------------------- | ---------------------------------- | ----------------------------------------------------------- |
| First page     | The list              | The list, one road under the other | The search and the areas. The list is at `/places`          |
| Filters        | None, only the search | `filter-bar`: area, bedrooms, dogs | The same, and whatever people ask for most                  |
| Order          | The road              | Area, then the road                | Area. With nights chosen also price and size                |
| Data           | One file              | One file                           | The same questions, answered by their own system, 24 a page |
| Without a road | Plain rows, by area   | Plain rows, by area                | Plain rows                                                  |

Fewer than five houses don't need a search. That is Small Hotel, or one page each.

## 2. The visitor, and what real ones do

**Thursday, 20:10, on the sofa.** Ines looks for three nights in June, for four. Two others are waiting in the group chat. She needs three houses to send them, what each costs in the end, and what is wrong with it. Tomorrow at lunch they pick one.

So the site has three jobs: say what fits, put three side by side, and send one question.

**Opened on 2026-12-26**, only to look, with no accounts and no forms:

- **[Airbnb](https://www.airbnb.com/s/Hawkshead--United-Kingdom/homes)**, a village for four people and three nights, at 1440 and 375. Good: one price for the whole stay, with a line that says fees are in it. People and dates stay in one bar at the top. Bad: on a phone the prices on the map lie on top of each other, and the map takes the space where the first house should be. Every card has the same shape, and most of them say "Guest favorite".
- **[Coastal Cottages](https://www.coastalcottages.co.uk/cottages/)**, an agency, the list and one house. Good: nights, people and dogs are one row. The page of a house has an access statement, down to a threshold of two inches. Bad: the first house starts below 600 pixels of menu, text and red banner, and its price says "from" and "was", though a day and seven nights are filled in.
- **[Carmichael Estate](https://carmichael.co.uk/accommodation/carmichael-country-cottages/)**, twelve cottages of one family. This is the client. The page lists twelve names. How many sleep there and what it costs isn't in the list. The nights are in a booking system.
- **[Wildland](https://wildland.scot/all-properties/cottages/)**, the first screen only. Beautiful photos and no price.

[Country Hideaways](https://www.countryhideaways.co.uk/) didn't open, it stopped at a check for bots. What is said about others here is general knowledge.

**What follows:** the first house is on the first screen. A row says what a house is, what is odd about it and what these nights cost. No badges. Filters only when there are too many houses to read.

## 3. Change first

| #   | What                                                                                                                                                                                                                                 | Where                                             |
| --- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------- |
| 1   | **`stay-card` works out a wrong total.** It is nights times price, so cleaning and tax are missing. It gets `total`, and with it says that and nothing else. The same in `ProfileListingItem`                                        | `stay-card.tsx`, `profile-listing.tsx`            |
| 2   | **`contact-booking` does the same.** It gets `getTotal(stay)`. The hotel doesn't need it                                                                                                                                             | `contact-booking.tsx`                             |
| 3   | **What a night is moves to shared:** all of `dates.ts`, from `stay.ts` `isStay`, `NightProblem` and `BookAnswer`, from `booking.ts` `writeDay` and the filling of gaps in an address. They take the few fields they need, no `Hotel` | `shared/lib/nights.ts`, `shared/lib/hand-over.ts` |
| 4   | **`profile-listing` without a rating** shows a star and a 0. It has to be possible to leave both out                                                                                                                                 | `profile-listing.tsx`                             |
| 5   | The made-up numbers from section 1 are known to the search for leftovers                                                                                                                                                             | `madeUpNumbers`                                   |

`Result`, `chooseApi` and the example that never mixes with real data come from the dashboard. A public site has no `signIn`, so its door only chooses between `example` and `own`.

## 4. The pages

Six, and the answers to a question. Held back: a blog, offers, an account, a page for owners who want to join. That last one is a phone number in the footer until somebody asks.

### The road, `/`

**Came for:** which of these are for us. **First:** the title and the search, then the first house.

| Part               | Content                                                                                                                                                                                                                                                                                          |
| ------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Top                | `h1` "Eleven houses up one road". "The bus leaves the station, passes every door and turns round at the last one. Resi has all the keys." Beside it the valley, 240 high                                                                                                                         |
| `stay-search`, new | Arrive, Leave, People (adults and children), Dogs. "Show houses"                                                                                                                                                                                                                                 |
| `road-list`, new   | Without nights: "All eleven, from the station up", and each price is "from". With nights: "Seven take four of you". Between the houses, small: 0 "Station, shop, bakery until noon." 19 "The swimming place. Cold until July." 29 "The tarmac ends."                                             |
| Under it           | "Four that don't, and why." Rows without a photo. Weir House: "Saturday to Saturday until September. Try 12 to 19 June." Trough House: "Four nights at least. Try 11 to 15 June." Toni's Balcony and Behind the Wood: "Two people." Each reason is a link with those nights, where there are any |
| End                | "Not sure? Resi is up until nine." Phone                                                                                                                                                                                                                                                         |

- **1440:** the line with the minutes on the left, then photo 340 by 210, words, and the price at the far end. After a search the valley photo goes and "Seven take four of you" is the `h1`, so there is room for a second and part of a third house on the first screen.
- **375:** the line stays, 34 from the edge. Photo, name, what is odd, facts, price. After a search the fields fold into one button: "11 to 14 June, 4 of you". No photo at the top.
- **Order:** the road. A `select` offers "Lowest price" and "Most beds". Then the line goes and the minutes stand in the facts, because the order isn't the road any more.
- **"Keep"** on every row, up to three. Then a bar at the bottom: "2 kept. Put them side by side." The fourth time it says "Three is all that fits. Take one out."

### One house, `/places/under-the-tooth`

**Came for:** what is it really like, and what does it cost. **First:** the house from outside, then what is odd.

| Part              | Content                                                                                                                                                                                                |
| ----------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Photos            | One large and two small, "All 9 photos" opens `photo-gallery`. On a phone `photo-carousel` from edge to edge                                                                                           |
| Title             | "Under the Tooth". "The Tooth is the rock behind it, and the sun is gone from the garden by five. The stairs to the two top rooms are nearly a ladder."                                                |
| `RoadStrip`, new  | The road lying down: station, swimming place, "Here, 21 min up", last stop                                                                                                                             |
| Facts, a `<dl>`   | Beds by room, heat, dogs, signal, steps from the bus to the door, washing, what isn't there ("No dishwasher")                                                                                          |
| Rules             | `questions`, all open: arrive from 16:00, leave by 10:00, "Quiet after ten, sound carries across the river.", cancelling                                                                               |
| Who it belongs to | "Burgi was born in the room at the top. She lives at the Smithy now." With two or more houses a link to them                                                                                           |
| `stay-cost`, new  | Beside it at 1440 and it stays in view: the nights, every line, "All of it €543", "Ask for these nights". "Resi looks in the book and writes back. Nothing is booked and nothing is paid before that." |

- **375:** photo, title, road, facts, cost, rules, owner. A bar at the thumb has the total and "Ask". It goes when the cost is in view.
- Without nights the button is "Pick nights" and the lines show the cheapest stay as an example, with its days.
- Nights that don't fit: the reason, the nearest nights that do, and no button that fails.

### Side by side, `/side-by-side?places=the-smithy,last-stop`

**Came for:** one screen for the group chat. Three columns, and rows only where the houses differ: all of it, minutes up, bedrooms, beds, stairs, dogs, signal, what is odd. "The same in all three" folds away below. **375:** names stay at the top, two columns are in view, the third is a swipe away. The address holds everything, so it can be sent. "Ask for these, in this order."

### Ask, `/ask?places=...`

**Came for:** getting it off the list. Reused from the hotel: the check in the action, the hidden field, the answers `/ask/sent` and `/ask/not-sent-...`, and that it never says booked.

- The houses kept, in an order that can be changed with "Up" and "Down": "First Under the Tooth. If it's gone, the Smithy. If that's gone too, Last Stop." Each with its total.
- Nights and people, with "Change". Name, email, "Anything Resi should know". No phone number, no account.
- Sent: "Resi has your question." "She looks in the book tonight and writes to you. You haven't booked anything yet."

### The valley, `/valley`

The bus with a link to its real timetable, by car and when the road is closed, the shop, the river, the doctor. `steps`, `story`, `questions`.

### Who has the keys, `/keys`, and an owner, `/owners/burgi`

Resi and what she does when the heating stops at eleven at night. Then the seven owners with their houses. An owner with two houses or more gets a page with `profile-listing`. No faces: a door, a workbench, hands.

## 5. What it really costs

**One number, everywhere, from the first list on: what these people pay for these nights.** The lines are on the page of the house.

This is also what the rules ask for. The British [guidance on prices](https://www.gov.uk/government/publications/price-transparency-cma209) has nearly this case as an example: a cottage in search results, where the tax for each adult and night is added in the list because people and nights are known. It names cleaning that nobody can refuse as part of the price. A deposit held on a card and given back by itself isn't, so a deposit that somebody has to pay first needs a look. The American [rule on fees](https://www.ftc.gov/business-guidance/resources/rule-unfair-or-deceptive-fees-frequently-asked-questions) covers holiday homes and cleaning too, by what a search showed; the page itself wasn't opened. This is why the template does it, not legal advice.

```ts
export type Fee = {
  name: string; // "Cleaning, once"
  amount: Cents;
  per: "stay" | "night" | "person-night" | "adult-night" | "dog-stay";
};

/** Every line, and their sum. Or why there is none. */
export type Cost =
  | { ok: true; lines: { name: string; amount: Cents }[]; total: Cents }
  | { ok: false; why: NightProblem | "no-price-yet" };

export function getCost(place: Place, stay: Stay): Cost;
```

- **Under the Tooth:** 3 × €148 = €444, cleaning €75, tax 4 × 3 × €2 = €24. All of it €543.
- The seven in the list: Smithy 367, Green Shutters 438, Schoolhouse 490, Under the Tooth 543, Sunny Side 456, Two Barns 764, Last Stop 411.
- **Prices go by night,** so a stay over two seasons adds up both. A `week` price counts for every full seven nights inside its season.
- **Without nights** it is "from €253 for 3 nights, 2 of you", which is the Smithy in January at €62 a night, the cheapest stay that somebody could really ask for in the next twelve months, with everything in. `getCheapest` tries the days and passes them through the same rules. Never "from €96 a night".
- **A dog** is in the total as soon as it is in the search.
- **A deposit** stands under the total: "And €200 held back, returned within a week." It isn't in the sum.
- **Something to choose**, such as a second load of wood, is on the page of the house with its price, never picked already.
- A season without prices: "Resi hasn't set June 2028 yet." No guess from last year.
- Whole cents inside, `Intl.NumberFormat` outside. The server works the sum out again and the email carries its number, not the one the browser sent.

## 6. What the site knows, and what it doesn't

| It knows, from the file                                                       | So it may say                               | It doesn't know                   | So it never says                                       |
| ----------------------------------------------------------------------------- | ------------------------------------------- | --------------------------------- | ------------------------------------------------------ |
| How many sleep, dogs, fewest nights, the day of arrival, when a house is shut | "Takes four of you", "Four nights at least" | Whether somebody has those nights | Free, available, "only 2 left", "3 people are looking" |
| Every price and fee                                                           | "All of it €543"                            | What others paid                  | "Was", "20% off", crossed out numbers                  |
| Who owns it                                                                   | "Burgi was born here"                       | What guests thought               | Stars, "guest favourite", an average                   |

- **Reasons are the hotel's**, `too-short`, `closed` and `over`, with four more: `wrong-day`, `too-many-people`, `no-dogs`, `no-price-yet`. `getWhyNot(place, stay)` answers with the reason and the nearest nights within a week that fit.
- **Handing over:** `booking` is a request or an engine, as in the hotel, and each house can have an address of its own with the same gaps. With an engine "Ask" becomes "See if it's free", because that page knows. The price there has to be the same as here, so the build prints one stay to check by hand.
- **Reviews** use the `Review` type that exists, with `source`. Made-up ones aren't in the example at all. Real ones are words with a name and a month, on the page of the house. There is no field for stars.
- **Later, not now:** the calendars that owners have elsewhere could say "Somebody has those nights". That is safe to say even when the calendar is an hour old. "Free" from the same calendar isn't.

## 7. The road instead of a map

- **`road-list` is the map.** It shows what matters here, how far up and what lies between, without a service, a key, a request to anybody or a script.
- **On the page of a house** a link, "The bus stop on a map", opens OpenStreetMap in a new tab. It leads to the stop and not to the house. Nothing is loaded before the press.
- **Several roads:** one line for each, under its own heading.
- **No road,** such as houses all over a coast: rows by area, and on top a drawing the builder makes, any node, 4 by 3. `contact-map` works that way already. The names of the areas are links in a list beside it, so nobody needs the drawing. If it is traced from OpenStreetMap, "© OpenStreetMap" [stands next to it](https://osmfoundation.org/wiki/Licence/Attribution_Guidelines).
- **Not built:** a map that moves. The public tiles of OpenStreetMap [may be cut off without notice](https://operations.osmfoundation.org/policies/tiles/) and need the visitor's browser to say which site it is on. A paid service brings a key, a bill and usually a banner about cookies. Whoever has 300 houses and needs one adds it behind a press on "Show the map".
- **Where a house stands isn't on the site.** Many of them are empty in November. The type has `minutesUp` and `stop`, and no field for an address or coordinates. Resi writes them in the email when somebody comes.

## 8. The data

```
install/
  app/            page.tsx  places/[slug]/  side-by-side/  ask/  ask/[answer]/  ask/send/
                  valley/  keys/  owners/[slug]/  not-found.tsx  sitemap  robots  llms.txt  icon
  components/site/  road-page  place-page  side-by-side-page  ask-page  valley-page
                  keys-page  owner-page  kept-bar  why-not  site-frame
  lib/
    varnside.ts        the site: Resi, the words, the look, fees that count for every house
    places.ts          the eleven houses
    owners.ts
    places-type.ts
    data/api.ts        every question, as one type
    data/index.ts      the door, "server-only"
    data/own.ts        for an agency with its own system
    cost.ts  rules.ts  shape.ts  search.ts  send-request.ts  leftovers.ts  fonts.ts
```

```ts
export type Place = {
  slug: string;
  name: string;
  /** What is odd about it, in one or two true sentences. Nobody else can write it. */
  line: string;
  owner: string;
  area: string;
  /** Without it, the house stands in a plain row. */
  road?: { minutesUp: number; stop: string };
  sleeps: number;
  bedrooms: { name: string; beds: string }[];
  dogs: number;
  facts: { name: string; text: string }[];
  /** The first is the house from outside. */
  photos: [Photo, ...Photo[]];
  seasons: {
    from: string;
    until: string;
    night: Cents;
    week?: Cents;
    minNights: number;
    /** 6 is Saturday. Without it, any day. */
    arriveOn?: number;
  }[];
  fees: Fee[];
  deposit?: { amount: Cents; text: string };
  closed?: { from: string; until: string }[];
  rules: Question[];
  bookingAddress?: BookingAddress;
};

export type Api = {
  /** Both groups, each with cost or reason. The page is only of those that fit. */
  getPlaces(search: Search): Promise<Result<PlacePage>>;
  getPlace(slug: string): Promise<Result<Place>>;
  /** In the order asked for. One that is gone is left out, and named. */
  getSome(slugs: string[], stay?: Stay): Promise<Result<PlaceWithCost[]>>;
  getOwners(): Promise<Result<Owner[]>>;
};
```

- **The default is the file.** Up to sixty houses need no server, and the pages are built once. Only `/` with a search, `/side-by-side` and `/ask` are made when asked for.
- **`own.ts`** is there for an agency. It throws nothing, answers with `failed`, and never falls back to the file.
- **The address** is `?arrive=2027-06-11&leave=2027-06-14&adults=4&children=0&dogs=0&area=&bedrooms=&sort=price&page=2`. `readSearch` drops what can't be right, as `readStay` does. No name and no email is ever in it.
- **Children count for beds and not for the tax.** Babies are a sentence in the message.
- **Kept houses** are slugs in `sessionStorage`, gone with the tab. `/side-by-side` has them in the address.

## 9. Every state

`states` in `meta.ts`: `ready`, `no-nights`, `none-fit`, `one`, `many`, `no-price`, `loading`, `failed`, `slow`.

| State                     | What the visitor sees                                                                                                                                                  | Carried by                 |
| ------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------- |
| None fits                 | "Nobody on this road has twelve beds." "Two Barns takes ten. With the Smithy it's fourteen, but they're 21 minutes apart." Only what the numbers say. Then all reasons | `road-list`, `why-not`     |
| Only the nights are wrong | "Not from a Friday." The reasons, each with nights that work                                                                                                           | `why-not`                  |
| One fits                  | "One takes nine of you." The row, larger                                                                                                                               | `road-list`                |
| Very many                 | 300: 24 a page, "25 to 48 of 212", names of 60 letters, prices with five digits                                                                                        | `pagination`, `filter-bar` |
| Days that are over        | An old link: "Those nights are over. Pick new ones." People and dogs stay                                                                                              | `stay-search`              |
| No photo yet              | The minutes, large, on `muted`. Never somebody else's house                                                                                                            | `road-list`                |
| Loading                   | Rows stay and are dimmed. The first time grey rows of the same height. The search can be used at once                                                                  | `skeleton`                 |
| The system is down        | "The houses didn't come through. Resi has them all in her head." The number to ring                                                                                    | `alert`                    |
| A house that's gone       | "The Mill isn't let any more." The two next to it on the road, if it is known where it was                                                                             | `not-found`                |
| Sending failed            | Everything stays in the fields, and the number                                                                                                                         | `ask-page`                 |
| No scripts                | Search, order and asking work as plain forms. "Keep" isn't there, checkboxes and one button "Side by side" are                                                         | `<form>`                   |

## 10. The look

**A hay meadow and tarred wood.** The ground is pale green like cut grass, the buttons are the brown of old boards. In the dark it turns round: the ground is the wood and the button is the hay. One dark line runs down the page.

It was drawn at 1440 and 375, in light, and one house also in the dark. What the drawing changed: the first photos were 250 high and only one house was on the first screen, so they are 210. "Swimming place" ran into "Here" on the strip, so places stand above the line and stops below it. "Nine Windows" got another name, because people would count.

|              | Small Hotel                    | Places to stay                                       |
| ------------ | ------------------------------ | ---------------------------------------------------- |
| First screen | A photo from edge to edge      | A title, a search and the first house                |
| What repeats | Windows of different widths    | Rows on one line, all alike, so they can be compared |
| Price        | A night                        | The whole stay, all in                               |
| Main thing   | One house you want to be in    | A choice between three                               |
| Letters      | Literata, Public Sans          | Funnel Display, Geist                                |
| Colour       | Cold blue, purple, lamp yellow | Hay, tarred wood                                     |

The theme is **`hay`**, `src/themes/hay.css`. It isn't red or pink on purpose, that is the big one's colour. All other `-foreground` tokens are `foreground`.

| Token      | Light   | Dark    |     | Token                  | Light   | Dark    |
| ---------- | ------- | ------- | --- | ---------------------- | ------- | ------- |
| background | #f3f5e6 | #17130e |     | muted                  | #e8ecd3 | #251f17 |
| foreground | #241b14 | #f0eee0 |     | muted-foreground       | #5d5a45 | #b5ad97 |
| card       | #fcfdf4 | #201b14 |     | accent                 | #d7e29f | #3d4222 |
| popover    | #ffffff | #2a241b |     | mark                   | #f7e08a | #423a16 |
| primary    | #4a2b1a | #d6df93 |     | primary-foreground     | #fdfbf0 | #22210a |
| secondary  | #dfe5c4 | #383122 |     | destructive            | #a81d29 | #ff958f |
| border     | #cfd5b3 | #40382a |     | destructive-foreground | #fffafa | #2e0b08 |
| input      | #75775a | #8c8369 |     | ring                   | #185ec8 | #7ab8ff |
| radius     | 0.5rem  |         |     |                        |         |         |

Lowest contrast on background, card, popover, secondary, muted, accent and mark, worked out and rounded down:

| Pair                                                | Light     | Dark      |
| --------------------------------------------------- | --------- | --------- |
| Text                                                | 12.2      | 9.0       |
| Quiet text                                          | 5.0       | 4.6       |
| Error as text                                       | 5.3       | 4.9       |
| Field border, on background, card, secondary, muted | 3.5       | 3.4       |
| Focus ring                                          | 4.4       | 5.0       |
| Words on the button, on the red button              | 12.2, 7.0 | 11.5, 8.5 |

- Headings are Funnel Display at 600, at 38 on a phone and 64 at 1440. Everything else is Geist. The hotel plan names Funnel Display for its second hotel, which isn't built. That one takes another.
- **Remember it by:** the line. It is the same line in the list, on a house and on the 404, where it ends: "The road stops here."
- **Motion:** a stop fills when the mouse or the focus is on its row, 150 ms. A house that is kept drops into the bar once, 200 ms. The line doesn't draw itself.

## 11. Photos

About 30 new ones: eleven houses from outside, four more for three of them, two inside for the rest where there are any, the valley, the bus or a road, a key in a hand. The others show their number of photos honestly.

**Do they belong to one valley?** Put all of them on one sheet, small, and take out what fails:

1. **Roof and wall:** dark boards or shingles, flat roofs of wood, stone or sheet, a stone or white base. No thatch, no red tiles, no log cabin with round logs, which is America.
2. **Height:** meadow, spruce, grey rock above. No palm, no lake as wide as a sea, no vineyard.
3. **Season:** grass is green and leaves are on. No snow on the ground. It is June in the example.
4. **No place people know.** No famous peak, church or waterfall. An image search for each valley and mountain photo. If the first page names a village, it goes.
5. **Looks lived in:** glass in the windows, a path, no fallen roof. Nobody sleeps in a hay barn.
6. **Inside fits outside:** wood from the same region, one lamp colour. No room twice, not even from another side in another house.
7. **The words are written after the photo.** Shutters in a name are the colour of the shutters.

**Candidates**, seen small on one sheet on 2026-12-26, all found under Unsplash's filter "Free". Still to do for each: open its page, note the photographer and the licence, look at it large, and point 4. The address is `https://images.unsplash.com/photo-` and the id.

| For             | Id                                                                                                                                                   | Shows                                                                              |
| --------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------- |
| The valley      | `1780270206874-2d9fc1e19057`                                                                                                                         | Village at the end of a narrow valley. **Check first**, it may be a known one      |
| Weir House      | `1758998075945-84aee2cf6a48`                                                                                                                         | Two houses, balconies full of flowers                                              |
| The Smithy      | `1789414297773-fff501706cfc`                                                                                                                         | Plastered walls, old beams, mountains behind                                       |
| Trough House    | `1784235405941-4df3720a0959`                                                                                                                         | Shingled house, a long wooden trough                                               |
| Green Shutters  | `1779561357909-0a2d0d0ca8a7`                                                                                                                         | Dark house with green shutters, morning haze                                       |
| Toni's Balcony  | `1692802039484-b237faff30fb`                                                                                                                         | One window and a balcony over the woods                                            |
| The Schoolhouse | `1751938570845-0c15fec74837`                                                                                                                         | A row of windows with curtains, red flowers                                        |
| Under the Tooth | `1764612701889-1459d8a74073`                                                                                                                         | Shingled house below a rock. **Check the rock**                                    |
| Sunny Side      | `1787948259325-29132ed78465`                                                                                                                         | House above a gorge, snow far away. **Check**                                      |
| Two Barns       | `1758800783113-0394be4ae98b`                                                                                                                         | Two long roofs on a steep meadow                                                   |
| Behind the Wood | `1787941464222-f9b7bec5af33`                                                                                                                         | Low house before dark spruces. **Its page names Grindelwald**, so probably another |
| Last Stop       | `1773529472042-ed4bc495eb05`                                                                                                                         | Black houses under a high face. **Check**                                          |
| Inside          | `1790793206908-e44cc8d0dd5d`, `1742728572950-585516ec2425`, `1763588122480-a0825618c781`, `1667064123490-ea4a2914d475`, `1699629208190-672f7ef56d7b` | Bed and lantern, window and lamp, sheepskin, bunk beds, iron bed                   |

## 12. New parts, and parts that grow

The rules "For all of them" in design.md apply. The demos are Varnside.

#### 42. `road-list`, in Cards, with `RoadStrip`

Things in the order you pass them, on one line.

- **Row:** minutes, stop, photo 16:10, name, line, facts, price, one action. **Between:** a dot and a sentence. **`RoadStrip`:** the same line lying down, one stop marked.
- **375:** the line stays at the edge, everything else is one under the other. The strip shows both ends and the marked stop.
- **States:** 1 to 60 rows, no photo, no price, no numbers (then no line), two stops at one number, long names. Labels that would touch on the strip: only the marked one stays, the rest are in the list for screen readers.
- **Props:** `title`, `headingLevel`, `items [{ id, at, name, href, text, detail, image, price, priceDetail, action }]`, `between [{ at, text }]`, `unit`, `currency`, `locale`, `linkComponent`.
- **Watch:** an `<ol>`. Screen readers hear "21 minutes up". The name is the link. Rows are as far apart as their content, not as the minutes, and nothing says otherwise.
- Also good for a walk with stops, a day by the hour, stations of a tour.

#### 43. `stay-search`, in Inputs

- **Fields:** `date-picker` with `range`, people in a `popover` with two `number-stepper`s, dogs. A `<form method="get">`. **Folded** after a search on a phone: one button that opens a `drawer`.
- **States:** empty, no leaving day, too many people, past days, waiting.
- **Props:** `action`, `value`, `maxPeople`, `maxDogs`, `minDate`, `maxDate`, `onSearch`, `submitLabel`, `locale`, `text`.
- `HeroBookingBar` stays for the hotel. It has one count of guests and lies on a photo.

#### 44. `stay-cost`, in Sections, Booking

- Lines, a rule, the sum, a button, a sentence on what happens next. Also the deposit, a reason in place of the sum, and "for example" without nights.
- **Props:** `title`, `lines`, `total`, `totalLabel`, `after`, `problem`, `suggestion { label, href }`, `action`, `note`, `currency`, `locale`.
- It never adds up by itself. In development it warns when lines and total differ.

#### 45. `side-by-side`, in Data

- Two or three things, rows where they differ, the rest folded. A real `<table>` with `scope`. **Props:** `items`, `rows [{ label, values }]`, `sameLabel`, `actions`, `onRemove`.
- **States:** one thing ("Keep another one"), a missing value says "Not said", long words. Also good for plans and products.

### Parts that grow

Besides section 3: `photo-gallery` gets `layout="lead"`, one large and two small with a button for all of them. `call-bar` or the shared `thumb-bar` has room for a price. The shared `not-found` page takes a picture as a node, for the end of the road.

## 13. What a builder replaces

1. **`places.ts`**, one house first, complete, with its fees. Look at its page and its total with the owner.
2. **The other houses.** One without its own photo or without prices isn't left out, it says so.
3. **`owners.ts` and the site file:** who answers, until when, what they promise.
4. **The road:** minutes and what lies between. No road, take `road` out.
5. **Photos**, `public/photos`, without the place where they were taken inside the file.
6. **`REQUEST_URL`** or the booking system. Send one question to yourself.
7. **The look:** theme, fonts.
8. More than sixty houses: `own.ts`.

**What an agent asks,** all at once, before the first change: Who answers, and how fast really? What does each house cost, by season? Which fees can nobody avoid? What is given back? Which day do people arrive, and how many nights at least? What is odd about each house, what do guests complain about? What order would you show somebody the houses in, driving? Who owns each one, and may their name be on the site? Do the photos show this house, and whose are they? Is there a booking system? What it doesn't know stays in the example's words, where the build finds it.

**The build lists,** besides the usual: words of the example. A house with no price for the next twelve months. A fee called "cleaning", "tax" or "booking" that is only in a sentence and not in `fees`. A photo used for two houses. A photo with coordinates inside. With an engine, one stay to compare by hand. "Read each house's facts and rules aloud to its owner."

## 14. What must never happen

| Never                                     | The test                                                                                                                                                                                                                            |
| ----------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **A price that grows**                    | For 200 searches the total in the list, on the page, side by side, on `/ask` and in the posted form is the same, to the cent                                                                                                        |
| **A price without its fees**              | No text on any page matches a price "a night" outside `stay-cost`. Every "from" belongs to a stay that `getWhyNot` lets through                                                                                                     |
| **"Free" from somebody who doesn't know** | A search through all HTML, scripts and answers for free, available, left, last, popular, booked, in every state. Allowed are the list in `leftovers.ts`, such as "smoke-free" and the name "Last Stop", and the button to an engine |
| **Stars**                                 | No component gets `rating`. No `aggregateRating` in the page's data                                                                                                                                                                 |
| **Pressure**                              | No countdown, no "was", no number of people looking. The same search as above                                                                                                                                                       |
| **Where an empty house stands**           | No coordinates, street or key box in HTML, scripts or JSON. No photo in `public` with a position inside                                                                                                                             |
| **An owner's own number or email**        | Only Resi's are on the site. A test puts an email into an owner and looks for it in every page                                                                                                                                      |
| **A request to somebody else**            | A browser test opens every page and lists the hosts: its own, and in the example Unsplash through Next. No map, no font service                                                                                                     |
| **Somebody thinks they've booked**        | The words of the hotel's test, on `/ask` and all its answers                                                                                                                                                                        |
| **A question that disappears**            | Without `REQUEST_URL` in production, or with a system that is down, the page shows the number                                                                                                                                       |
| **A house hidden without a reason**       | For 200 searches the houses that fit and the ones that don't are together all of them                                                                                                                                               |
| **A name or email in the address**        | The form posts. Links and redirects carry nights, counts and slugs                                                                                                                                                                  |

Search engines get `/`, the houses, the owners, the valley and the keys. Addresses with nights are `noindex` and point to `/`. The business is a `LodgingBusiness` in the page's data. There are no offers in it, for the same reason as everywhere.

## 15. Build order

| Batch                | What                                                                               | Done when                                                                                                                                                                                     |
| -------------------- | ---------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 0. Change first      | Section 3                                                                          | Hotel and gallery look as before and their tests pass. `stay-card` with `total` shows no sum of its own                                                                                       |
| 1. Sums and rules    | Types, `cost.ts`, `rules.ts`, `shape.ts`, `search.ts`, the eleven houses           | Tests only, no page: the seven totals of section 5, two seasons, a week and two nights, a leap day, the clocks changing, children, dogs, every reason. The nearest nights offered always pass |
| 2. Photos            | Section 11                                                                         | One sheet of all, looked at. Each with photographer, page and licence in photos.md                                                                                                            |
| 3. Parts             | `hay`, `road-list`, `stay-search`, `stay-cost`, `side-by-side`                     | Each installs alone and passes the checks in design.md. The strip has no labels that touch, from 320 to 1920                                                                                  |
| 4. One way through   | `/`, a house, side by side, `/ask` and its answers                                 | From the first page to "Resi has your question" by thumb at 375, by keyboard, and without scripts. The first house is on the first screen at 1440 by 900 and, after a search, at 375 by 667   |
| 5. The rest          | Valley, keys, owners, 404, all states, `own.ts`, the engine                        | A picture of each state at 375 and 1440, looked at. 300 made-up houses answer in under 200 ms                                                                                                 |
| 6. Safety            | Section 14                                                                         | All its tests pass on a production build. A fresh install prints the list and says `noindex`. The grey test from templates.md: no two templates have the same first screen                    |
| 7. An agent tries it | A fresh agent gets the link and an invented owner of six cabins on a lake, no road | It asks for fees and for what is odd. The site has no line, no word of Varnside, and a total that somebody else works out the same from the facts                                             |

Batch 1 can start while the dashboard is being finished. It touches nothing that others are building.

## 16. For Rohan to decide

- **Whether a guest may ask for three houses at once.** I'd keep it, it is the best thing here for a person who can't see what is free. It only works when one person answers. If each owner answers alone, it has to be one house a question.
- **Calendars from other sites in a second version.** I'd do it when the first client asks, and only to say "Somebody has those nights". The price of leaving it out is questions for nights that are long gone.
- **No stars, ever, or no stars in the example.** I'd leave them out for good. A client with 400 real reviews will ask for them, and then it is a new field with a source and not a switch.
- **Whether you want a map that moves for large agencies.** I'd wait for a real one. It needs an account and somebody who pays for it.
