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

**The voice** counts minutes and says what is odd about a house. "The stairs to the two top rooms are steep, with a rail on each side." Never cosy, stunning, hidden gem.

| Up  | House           | Sleeps | June, a night | Cleaning | Owner        | Odd about it                          |
| --- | --------------- | ------ | ------------- | -------- | ------------ | ------------------------------------- |
| 4   | Weir House      | 6      | €140          | €70      | The Lechners | Saturday to Saturday in summer        |
| 6   | The Smithy      | 4      | €96           | €55      | Burgi        | The floor slopes to the door          |
| 9   | Trough House    | 8      | €168          | €90      | Burgi        | Four nights at least                  |
| 11  | Green Shutters  | 5      | €118          | €60      | Ilse         | The river is loud at night. No dogs   |
| 14  | Toni's Balcony  | 2      | €72           | €40      | Toni         | One room, and the balcony is larger   |
| 17  | The Schoolhouse | 6      | €132          | €70      | The parish   | The clock stands at a minute past ten |
| 21  | Under the Tooth | 7      | €148          | €75      | Burgi        | The stairs are steep, two rails       |
| 24  | Sunny Side      | 4      | €124          | €60      | Sepp         | The path from the bus is steep        |
| 27  | Two Barns       | 10     | €210          | €110     | Toni         | No phone signal in either             |
| 31  | Behind the Wood | 2      | €78           | €40      | Moni         | The tarmac ends two minutes before    |
| 34  | Last Stop       | 4      | €109          | €60      | Ilse         | The bus turns round under the window  |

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
| 1   | **`stay-card` works out a wrong total.** It is nights times price, so cleaning and tax are missing. It gets `total` with `nights`, says that and nothing else, and never works one out. The same in `ProfileListingItem`             | `stay-card.tsx`, `profile-listing.tsx`            |
| 2   | **`contact-booking` does the same.** It gets `getTotal(stay)`. The hotel doesn't need it                                                                                                                                             | `contact-booking.tsx`                             |
| 3   | **What a night is moves to shared:** all of `dates.ts`, from `stay.ts` `isStay`, `NightProblem` and `BookAnswer`, from `booking.ts` `writeDay` and the filling of gaps in an address. They take the few fields they need, no `Hotel` | `shared/lib/nights.ts`, `shared/lib/hand-over.ts` |
| 4   | **`profile-listing` without a rating** shows a star and a 0. It has to be possible to leave both out                                                                                                                                 | `profile-listing.tsx`                             |
| 5   | The made-up numbers from section 1 are known to the search for leftovers                                                                                                                                                             | `madeUpNumbers`                                   |

`Result`, `chooseApi` and the example that never mixes with real data come from the dashboard. A public site has no `signIn`, so its door only chooses between the `file` and `own`.

## 4. The pages

Six, and the answers to a question. Held back: a blog, offers, an account, a page for owners who want to join. That last one is a phone number in the footer until somebody asks.

### The road, `/`

**Came for:** which of these are for us. **First:** the title and the search, then the first house.

| Part               | Content                                                                                                                                                                                                                                                                                          |
| ------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Top                | `h1` "Eleven houses up one road". "The bus leaves the station, passes every door and turns round at the last one. Resi has all the keys." Beside it the valley, 240 high, and not on a phone, so the first house is on its first screen                                                          |
| `stay-search`, new | Arrive, Leave, People (adults and children), Dogs. "Show houses". On a phone one line until somebody opens it: "Pick nights and people"                                                                                                                                                          |
| `road-list`, new   | Without nights: "All eleven, from the station up", and each price is what the coming season costs. With nights: "Seven take four of you". Between the houses, small: 0 "Station, shop, bakery until noon." 19 "The swimming place. Cold until July." 29 "The tarmac ends."                       |
| Under it           | "Four that don't, and why." Rows without a photo. Weir House: "Saturday to Saturday until September. Try 12 to 19 June." Trough House: "Four nights at least. Try 11 to 15 June." Toni's Balcony and Behind the Wood: "Two people." Each reason is a link with those nights, where there are any |
| End                | "Resi has slept in all of them." "Say who's coming and what you can't stand." Phone. No larger than the other titles                                                                                                                                                                             |

- **1440:** the line with the minutes on the left, then photo 340 wide, 420 from 1280 on, words, and the price at the far end. After a search the valley photo goes and "Seven take four of you" is the `h1`, so there is room for a second and part of a third house on the first screen.
- **375:** the line stays, 34 from the edge. Photo, name, what is odd, facts, price. After a search the fields fold into one button: "11 to 14 June, 4 of you". No photo at the top.
- **Order:** the road. Two links beside the title change it to "Lowest price" or "Most beds", so it also works without scripts. Then the line goes, because the order isn't the road any more.
- **"Keep"** on every row, up to three. Then a bar at the bottom: "Two kept", "Ask Resi", "Side by side". The fourth time it says "Three is all that fits. Take one out." Beside the order stands what it is for: "Keep up to three and see them side by side." By keyboard a link right after a kept box leads to the bar. Without scripts a fourth can be ticked, and `/ask` and `/side-by-side` say which one had no room.

### One house, `/places/under-the-tooth`

**Came for:** what is it really like, and what does it cost. **First:** the house from outside, then what is odd.

| Part              | Content                                                                                                                                                                                                                                   |
| ----------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Photos            | One large and two small. From four on, "All 4 photos" opens `photo-gallery`; with two there is one small one, with one it is alone. On a phone `photo-carousel` from edge to edge                                                         |
| Title             | "Under the Tooth". "The Tooth is the mountain behind it, and the sun is gone from the garden by five. The stairs to the two top rooms are steep, with a rail on each side."                                                               |
| `RoadStrip`, new  | The road lying down: station, swimming place, "Here, 21 min up", last stop                                                                                                                                                                |
| Facts, a `<dl>`   | Beds by room, bathrooms, sheets and towels, heat, dogs, signal, steps from the bus to the door, washing, what isn't there ("No dishwasher")                                                                                               |
| Rules             | `questions`, all open: arrive from 16:00, leave by 10:00, "Quiet after ten, sound carries across the river.", cancelling                                                                                                                  |
| Who it belongs to | "Burgi was born in the room at the top. She lives over the station shop now." Never in a house that is let whole With two or more houses a link to them                                                                                   |
| `stay-cost`, new  | Beside it at 1440 and it stays in view: the nights in one line with "Change", under it every line, "All of it €543", "Ask for these nights". "Resi looks in the book and writes back. Nothing is booked and nothing is paid before that." |

- **375:** photo, title, road, facts, cost, rules, owner. A bar at the thumb has the total as text and "Ask Resi" as its button, because asking costs nothing. It goes when the cost is in view.
- **1440 by 900:** the total is on the first screen, so the photos are 420 high.
- Without nights there are no lines. What the coming season costs stands there, and "Pick nights" opens the search.
- Nights that don't fit: the reason, the nearest nights that do, and no button that fails.

### Side by side, `/side-by-side?places=the-smithy,last-stop`

**Came for:** one screen for the group chat. Three columns, and rows only where the houses differ: all of it, minutes up, bedrooms, beds, stairs, dogs, signal, what is odd. "The same in all three" folds away below. **375:** each row is a short list with all three names in it, one under the other, because a swipe would hide one of the three. The address holds everything, so it can be sent. "Ask for these, in this order."

### Ask, `/ask?places=...`

**Came for:** getting it off the list. Reused from the hotel: the check in the action, the hidden field, the answers `/ask/sent` and `/ask/not-sent-...`, and that it never says booked.

- The houses kept, in an order that can be changed with "Up" and "Down": "Resi looks here first", "If Under the Tooth is gone", "If that's gone too". Each with its total.
- Nights and people. "Change nights or people" leads to the road with the houses still kept, because other nights can mean other houses. Name, email, "Anything Resi should know". No phone number, no account.
- Sent: "Resi has your question." "You haven't booked anything yet. She looks in the book and writes to you tomorrow before 9:00." The time comes from her hours. The kept houses are let go.
- The action works out every total again. A house that went in the meantime, or nights that don't fit any more, send nothing, and the answer says to look again.

### The valley, `/valley`

What the bus passes is the road again: `road-list`, small, the four places as dots with a sentence and the houses between them as names that are links. Then the river, `story`, and by car, when the road is closed, the shop and the doctor, `questions`.

Both of these pages are one entry each in `pages` in `lib/agency.ts`, `around` and `people`, with the address, the name in the menu, the sentences, the photo and the questions. Take one out and there is no page, no link and no line in the sitemap.

### Round every page

The header is the road: one line across the page, the three pages are stops on it, and the one you are at is filled in. All three are always there, also on a phone, so there is no menu to open. The footer starts with the same line and says who runs the site, with an imprint and a privacy page. Both are made up and marked so, and the build lists them.

### Who has the keys, `/keys`, and an owner, `/owners/burgi`

Resi and what she does when the heating stops at eleven at night. Then the seven owners with their houses. An owner with two houses or more gets a page with the same rows as the road, because the same price has to look the same. When one owner has all the houses there is no list of owners and no such page. No faces: a house, or a door with keys in it.

## 5. What it really costs

**A season with a change day goes by whole weeks: a week that begins before it or ends after it belongs to it entirely, with its price and its rules. Between two such seasons it belongs to the one it begins in.** So "June to August" typed in as 1 June to 31 August counts from Saturday 29 May to Saturday 4 September in 2027. `toWholeWeeks` in `rules.ts` is the only place that does it.

**"Everything in" stands only where nothing else can be charged.** A house with extras says "every fee in", and under its total stands "Not in it, and only if you want it:" with what each comes to for these people. An extra has the same units as a fee: a stay, a night, a person, a dog.

**One number, everywhere, from the first list on: what these people pay for these nights.** The lines are on the page of the house.

This is also what the rules ask for. The British [guidance on prices](https://www.gov.uk/government/publications/price-transparency-cma209) has nearly this case as an example: a cottage in search results, where the tax for each adult and night is added in the list because people and nights are known. It names cleaning that nobody can refuse as part of the price. A deposit held on a card and given back by itself isn't, so a deposit that somebody has to pay first needs a look. The American [rule on fees](https://www.ftc.gov/business-guidance/resources/rule-unfair-or-deceptive-fees-frequently-asked-questions) covers holiday homes and cleaning too, by what a search showed; the page itself wasn't opened. This is why the template does it, not legal advice.

```ts
export type Fee = {
  name: string; // "Cleaning, once"
  amount: Cents;
  per:
    | "stay"
    | "night"
    | "person-stay"
    | "person-night"
    | "adult-night"
    | "dog-stay";
};

/** `amount` is `count` times `each`, so a page can say "3 nights at €148". */
export type CostLine = { count: number; each: Cents; amount: Cents } & (
  { what: "night" | "week" } | { what: "fee"; name: string }
);

/** Every line, and their sum. Or why there is none, and nights near by. */
export type Cost =
  | { ok: true; lines: CostLine[]; total: Cents }
  | { ok: false; why: Reason; instead?: Nights };

export function getCost(place: Place, stay: Stay, terms: Terms): Cost;
```

- **`terms` are today and the fees of the site.** The tax and the dog cost the same in all eleven houses, so they are in `agency.ts` and no house can lack them. `getCost` asks the rules first: nights that can't be had have a reason and never a sum.
- **`getOffer(place, wish, terms)` is what pages call.** It answers with the total, with what the coming season costs when there are no nights, or with the reason.
- **Under the Tooth:** 3 × €148 = €444, cleaning €75, tax 4 × 3 × €2 = €24. All of it €543.
- The seven in the list: Smithy 367, Green Shutters 438, Schoolhouse 490, Under the Tooth 543, Sunny Side 456, Two Barns 764, Last Stop 411.
- **Prices go by night,** so a stay over two seasons adds up both. A `week` price counts for every full seven nights inside its season.
- **Without nights** it is "€355, 3 nights this summer, 2 of you, everything in", or "€300 to €390" when not every stay costs the same. A lowest price of the year would be one for January beside a photo of June. `getSeasonPrice` takes the season that comes, for somebody who comes in four weeks or later, and tries every arrival in it, for three nights or the fewest the house takes. Both ends are stays that the rules let through. The word is the `name` of the season, so two prices called "this summer" are one summer. Weir House shows seven nights, so these prices can't be put in order.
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

- **Reasons are the hotel's**, `too-short`, `closed` and `over`, with four more: `wrong-day`, `too-many-people`, `no-dogs`, `no-price-yet`. `getWhyNot(place, stay, terms)` answers with the first reason and the nearest nights that fit: at most a week earlier or later, never fewer nights than somebody asked for. A day of moving counts as much as a night more. For too many people or a dog there are none, because no other night has more beds.
- **The day of changing** holds for coming and for leaving. Weir House is Saturday to Saturday, and with only a day of arrival somebody could leave on a Tuesday. The other rules are those of the season somebody arrives in.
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
                  [page]/  owners/[slug]/  not-found.tsx  sitemap  robots  llms.txt  icon
  components/site/  home-page  place-page  side-page  ask-page  ask-form  answer-page
                  around-page  people-page  owner-page  house-row  keep  search-bar  site-frame
  lib/
    agency.ts          the site: Resi, the words, the look, fees that count for every house
    places.ts          the eleven houses
    owners.ts
    places-type.ts
    data/api.ts        every question, as one type
    data/file.ts       the answers from places.ts
    data/door.ts       file or own, never a mix
    data/index.ts      the door, "server-only"
    data/own.ts        for an agency with its own system
    cost.ts  rules.ts  shape.ts  search.ts  words.ts  send-question.ts  leftovers.ts  fonts.ts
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
  /** Without it no page says how many, and nobody can filter by it. */
  bedrooms?: { name: string; beds: string }[];
  bathrooms?: string[];
  /** "yes" when nobody has said how many. */
  dogs: number | "yes";
  facts: { name: string; text: string }[];
  /** The first is the house from outside. None is allowed, see "No photo yet" in section 9. */
  photos: Photo[];
  seasons: {
    from: string;
    until: string;
    night: Cents;
    week?: Cents;
    /** Without it one night will do, or a week with a change day. */
    minNights?: number;
    /** People arrive and leave on it. 6 is Saturday. Without it, any day. */
    changeOn?: 0 | 1 | 2 | 3 | 4 | 5 | 6;
  }[];
  /** Of this house. Those of every house are in the site's file. */
  fees: Fee[];
  /** To choose, and in no total: a second load of wood. */
  extras?: Fee[];
  deposit?: { amount: Cents; text: string };
  closed?: { from: string; until: string }[];
  rules: Question[];
  bookingAddress?: BookingAddress;
};

export type Api = {
  /** Both groups, each with cost or reason. The page is only of those that fit. */
  getPlaces(search: Search): Promise<Result<PlacePage>>;
  getPlace(slug: string): Promise<Result<Place>>;
  /** In the order asked for. One that isn't let any more is in `gone`. */
  getSome(
    slugs: string[],
    wish: Wish,
  ): Promise<Result<{ places: PlaceWithCost[]; gone: string[] }>>;
  /** Each with the names of their houses. */
  getOwners(): Promise<Result<OwnerWithHouses[]>>;
};
```

- **The default is the file.** The valley, the keys and the owners are built once. `/`, a house, `/side-by-side` and `/ask` are made when asked for: they take a search from the address, and which season comes is counted from today.
- **`own.ts`** is there for an agency. It throws nothing, answers with `failed`, and never falls back to the file.
- **The address** is `?arrive=2027-06-11&leave=2027-06-14&adults=4&children=0&dogs=0&area=&bedrooms=&sort=price&page=2`. `readSearch` drops what can't be right, as `readStay` does. `sort=price` needs nights: one price is for three and another for seven, so they can't be compared. No name and no email is ever in it.
- **Children count for beds and not for the tax.** Babies are a sentence in the message.
- **Kept houses** are slugs in `sessionStorage`, gone with the tab. `/side-by-side` has them in the address.

## 9. Every state

`states` in `meta.ts`: `ready`, which has no nights, `nights`, `none-fit`, `one`, `no-price`, `no-photo`, `first-week`, `several`, 40 houses on three roads, `many`, `engine`, `loading`, `slow`, `failed`.

| State                     | What the visitor sees                                                                                                                                                     | Carried by                 |
| ------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------- |
| None fits                 | "Not one takes twelve of you for these nights." When beds are all that is missing: "The most is ten, in Two Barns." Then all reasons                                      | `road-list`, `why-not`     |
| Only the nights are wrong | "Not from a Friday." The reasons, each with nights that work                                                                                                              | `why-not`                  |
| One fits                  | "One takes nine of you." The row, larger                                                                                                                                  | `road-list`                |
| Very many                 | 300: 24 a page, "25 to 48 of 212", names of 60 letters, prices with five digits                                                                                           | `pagination`, `filter-bar` |
| Days that are over        | An old link: "Those nights are over. Pick new ones." People and dogs stay                                                                                                 | `stay-search`              |
| No photo yet              | The minutes, large, on `muted`. Never somebody else's house                                                                                                               | `road-list`                |
| Loading                   | Rows stay and are dimmed. The first time grey rows of the same height. The search can be used at once. Only with another system: the houses of the file are there at once | `skeleton`                 |
| The system is down        | "The houses didn't come through. Resi has them all in her head." The number to ring                                                                                       | `alert`                    |
| A house that's gone       | "The Mill isn't let any more." The two next to it on the road, if it is known where it was. It answers 200 with `noindex`, a house nobody knows is a 404                  | `not-found`                |
| Sending failed            | Everything stays in the fields, and the number                                                                                                                            | `ask-page`                 |
| No scripts                | Search, order and asking work as plain forms. "Keep" isn't there, checkboxes and one button "Side by side" are                                                            | `<form>`                   |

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
- **Motion:** a stop fills when the mouse or the focus is on its row, 150 ms. A house that is kept drops into the bar once, 200 ms. The line doesn't draw itself. In the header the ring of a page fills the same way.

## 11. Photos

29, all in [photos.md](photos.md) under "Varnside" with photographer, page and the part to keep, and in `src/lib/photos.ts` under the same names. Each was looked at large, and its page says "Free to use under the Unsplash License".

**Do they belong to one valley?** What fails one of these is out, and so is a new one:

1. **Roof and wall:** dark boards or shingles, flat roofs of wood, stone or sheet, a stone or white base. No thatch, no red tiles, no log cabin with round logs, which is America.
2. **Height:** meadow, spruce, grey rock above. No palm, no lake as wide as a sea, no vineyard.
3. **Season:** grass is green and leaves are on. No snow on the ground, also not through a window. It is June in the example.
4. **No place people know.** No famous peak, church or waterfall, no museum, no inn with its name on the wall. Judged by the photo's page, its description and what can be seen when it is large. If you can't tell, take another.
5. **Looks lived in:** glass in the windows, a path, no fallen roof. Nobody sleeps in a hay barn.
6. **Inside fits outside:** wood from the same region, one lamp colour. No room twice, not even from another side in another house.
7. **The words are written after the photo.** Shutters in a name are the colour of the shutters.

| For             | Photos                                                                                      | How many |
| --------------- | ------------------------------------------------------------------------------------------- | -------- |
| The site        | `valley-road` on the first page, `valley-farm`, `valley-river`, `door-keys` for Resi's page | 4        |
| Weir House      | `weir-house`, `weir-balcony`                                                                | 2        |
| The Smithy      | `smithy`, `smithy-stove`                                                                    | 2        |
| Trough House    | `trough-house`, `trough`                                                                    | 2        |
| Green Shutters  | `green-shutters`, `green-shutters-yard`, `green-shutters-bed`, `green-shutters-table`       | 4        |
| Toni's Balcony  | `tonis-balcony`, `tonis-table`                                                              | 2        |
| The Schoolhouse | `schoolhouse`, `schoolhouse-clock`                                                          | 2        |
| Under the Tooth | `tooth`, `tooth-stairs`, `tooth-bed`                                                        | 3        |
| Sunny Side      | `sunny-side`, `sunny-side-wood`                                                             | 2        |
| Two Barns       | `two-barns`                                                                                 | 1        |
| Behind the Wood | `behind-the-wood`, `behind-the-wood-track`, `behind-the-wood-table`                         | 3        |
| Last Stop       | `last-stop`, `last-stop-window`                                                             | 2        |

The first one named is the house from outside. Two Barns has one photo and shows one.

**What the photos change in the words,** also in `places.ts`:

- **Trough House:** no trunk along the front. "A hollowed trunk with running water lies in the grass beside the house, and it runs all night. Four nights at least, all year."
- **The Schoolhouse:** "Two classrooms, one stove. The clock on the wall has said a minute past ten since 1974." There are curtains at every window, so what isn't there is "No desks any more".
- **Under the Tooth:** the Tooth is a mountain, not a rock, and the stairs are steep, not a ladder. The sentence is in section 4.

**Not there:** a bus. The two that fit the road have the company, the number and the plate on them. Nor hands or a workbench for the owners, so an owner's page starts with a house.

## 12. New parts, and parts that grow

The rules "For all of them" in design.md apply. The demos are Varnside.

#### 42. `road-list`, in Cards, with `RoadStrip`

Things in the order you pass them, on one line.

- **Row:** minutes, stop, photo 16:10, name, line, facts, price, one action. **Between:** a dot and a sentence. **`RoadStrip`:** the same line lying down, one stop marked.
- **375:** the line stays at the edge, everything else is one under the other. The strip shows both ends and the marked stop.
- **States:** 1 to 60 rows, no photo, no price, no numbers (then no line), two stops at one number, long names. Labels that would touch on the strip: only the marked one stays, the rest are in the list for screen readers.
- **Props:** `title`, `headingLevel`, `description`, `aside`, `items [{ id, at, atLabel, name, href, text, detail, image, price, from, priceDetail, action }]`, `between [{ at, atLabel, text }]`, `size` (`small` has no pictures, for the ones that don't fit), `imageSize` (340 or 420 wide from 1280 on), `loading`, `unit`, `currency`, `locale`, `linkComponent`. `RoadStrip`: `at`, `label`, `stops [{ at, label }]`, `unit`, `atUnit`.
- **The line** goes from the first stop to the last. Without `at` on every item there is none, and the order is the one given.
- **Watch:** an `<ol>`. Screen readers hear "21 minutes up". The name is the link. Rows are as far apart as their content, not as the minutes, and nothing says otherwise.
- Also good for a walk with stops, a day by the hour, stations of a tour.

#### 43. `stay-search`, in Sections, Booking

Not in Inputs, because only a section can bring other parts along.

- **Fields:** `date-picker` with `range`, people in a `popover` with two `number-stepper`s, dogs. A `<form method="get">`. **Folded** after a search on a phone: one button that opens a `drawer`.
- **States:** empty, no leaving day, too many people, past days, waiting.
- **Props:** `action`, `value`, `maxPeople`, `maxDogs`, `minDate`, `maxDate`, `onSearch`, `error` (about the nights, such as that they are over), `loading`, `folded`, `submitLabel`, `locale`, `texts`. Hidden inputs between the tags go into the address too.
- `HeroBookingBar` stays for the hotel. It has one count of guests and lies on a photo.

#### 44. `stay-cost`, in Sections, Booking

- Lines, a rule, the sum, a button, a sentence on what happens next. Also the deposit, a reason in place of the sum, and "for example" without nights.
- **Props:** `title`, `description`, `lines`, `total`, `totalLabel`, `after`, `problem`, `suggestion { label, href }`, `action`, `note`, `currency`, `locale`.
- It never adds up by itself. In development it warns when lines and total differ.

#### 45. `side-by-side`, in Data

- Two or three things, rows where they differ, the rest folded. A real `<table>` with `scope`.
- **375:** no columns and no swipe. Each row is its label and under it one line for each thing, with its name. All three are in view, and names of any length fit.
- **Props:** `title`, `items [{ id, name, href, image, removeHref }]`, `rows [{ label, values, strong, same }]`, `sameLabel`, `missingLabel`, `more { label, href }`, `actions`, `onRemove`.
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

**What an agent asks,** all at once, before the first change: Who answers, and how fast really? What does each house cost, by season? Which fees can nobody avoid? What is given back? Which day do people arrive, and how many nights at least? What is odd about each house, what do guests complain about? What order would you show somebody the houses in, driving? Who owns each one, and may their name be on the site? Do the photos show this house, and whose are they? Is there a booking system? What it doesn't know is taken out, and the build lists it.

**What can stay out** until somebody knows it: the phone, the email, the address, the company, every photo, the road, bedrooms, bathrooms, how many dogs, the shortest stay. No page shows a gap. Without a phone every "Ring Resi" is "Ask Resi" and leads to the question. Without hours `hoursLabel` stands alone, "We answer in the evening". Without photos and a road there is no frame on the list, the house, the question or side by side. The state `first-week` shows all of it at once.

**The whole install is opened** by `node --test src/registry/installed/places-to-stay.test.mjs`: every address, also with parameters that are missing or broken, 300 houses from a slow system, and a system that is down. It takes some minutes, so it isn't part of `npm test`.

**The build lists,** besides the usual: words of the example, from `lib/example-names.ts`, which a test compares with the example. A season with a change day that doesn't start and end on it, with the two dates that would. What nobody has said yet. A house with no price for the next twelve months. The company, the imprint and the privacy page while they are made up. A fee called "cleaning", "tax" or "booking" that is only in a sentence and not in `fees`. A photo used for two houses. A photo with coordinates inside. With an engine, one stay to compare by hand. "Read each house's facts and rules aloud to its owner."

## 14. What must never happen

| Never                                     | The test                                                                                                                                                                                                                            |
| ----------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **A price that grows**                    | For 200 searches the total in the list, on the page, side by side, on `/ask` and in the posted form is the same, to the cent                                                                                                        |
| **A price without its fees**              | No text on any page matches a price "a night" outside `stay-cost`. Both ends of a season's price belong to stays that `getWhyNot` lets through                                                                                      |
| **"Free" from somebody who doesn't know** | A search through all HTML, scripts and answers for free, available, left, last, popular, booked, in every state. Allowed are the list in `leftovers.ts`, such as "smoke-free" and the name "Last Stop", and the button to an engine |
| **Stars**                                 | No component gets `rating`. No `aggregateRating` in the page's data                                                                                                                                                                 |
| **Pressure**                              | No countdown, no "was", no number of people looking. The same search as above                                                                                                                                                       |
| **Where an empty house stands**           | No coordinates, street or key box in HTML, scripts or JSON. No photo in `public` with a position inside                                                                                                                             |
| **An owner's own number or email**        | Only Resi's are on the site. The type of an owner has no field for either, and a test looks through the file                                                                                                                        |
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
