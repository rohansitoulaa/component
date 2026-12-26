# The dashboard template

The third Magpie template: the inside of a small web app, installed with one command and filled with one made-up product. How a template works is in [templates.md](templates.md), what is shared in [templates-hotel.md](templates-hotel.md), the look and the voice in [design.md](design.md). This file only says what is new or different.

**The idea:** the first page is the notebook by the back door. What was written last night stands first, in the order it has to be dealt with. What nobody has dealt with is on yellow paper, and when there is no yellow left, you're done. Figures have a page of their own, because nobody acts on a percentage at five to six in the morning.

- [1. Change first](#1-change-first)
- [2. The person, and what real ones do](#2-the-person-and-what-real-ones-do)
- [3. The pages](#3-the-pages)
- [4. Every state of every page](#4-every-state-of-every-page)
- [5. Where the data comes from](#5-where-the-data-comes-from)
- [6. Signing in, without pretending](#6-signing-in-without-pretending)
- [7. The look](#7-the-look)
- [8. One chart](#8-one-chart)
- [9. New parts, and parts that grow](#9-new-parts-and-parts-that-grow)
- [10. What a builder replaces](#10-what-a-builder-replaces)
- [11. What must never happen](#11-what-must-never-happen)
- [12. Build order](#12-build-order)
- [13. For Rohan to decide](#13-for-rohan-to-decide)

## 1. Change first

The machinery was built for websites. Read in the code on 2026-12-26, and all seven done the same day.

| #   | What                                                                                                                                                                                                                     | Why                                                                                                                                                                                                                                  | Where                                                     |
| --- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | --------------------------------------------------------- |
| 1   | **The order of work comes from `meta.ts`**, as `steps: string[]`. The two website templates share one function that makes theirs                                                                                         | The page for agents always talks about photos, a form and the icon. An app has none of the first two, and its real steps are types, API and sign-in                                                                                  | `define-template.ts`, `getTemplateMarkdown`               |
| 2   | **`import "server-only"` is allowed** in template files                                                                                                                                                                  | `getUsed` stops with "is not installed with it". The door to the data has to stay on the server                                                                                                                                      | `template-item.ts`                                        |
| 3   | **Split `launch.ts`.** `Leftover`, `findPlaces`, `isMadeUpNumber` and `getReport` move to `shared/lib/find-leftovers.ts`, with `findMadeUp`. Not `leftovers.ts`: every template has a file of that name for its own list | `getLeftovers` takes a whole `Site` with an address and reviews. An app needs the search for made-up things, not the business. `getReport` also has to take its own headline                                                         | `shared/lib/`                                             |
| 4   | **A state can be picked in the template's page.** `states` in `meta.ts`, a select beside the pages, `?state=` in the address, kept by `keepSettings` like `demo`                                                         | Loading, empty, failed and slow are half of an app. They have to be seen without pulling out the network cable                                                                                                                       | `define-template.ts`, `template-viewer.tsx`, `preview.ts` |
| 5   | **The preview passes a `navigate` function** beside `base` and `search`                                                                                                                                                  | A filter, a sort and "after saving" change the address without a link. `follow` only catches links                                                                                                                                   | `template-preview.tsx`, `TemplatePreviewProps`            |
| 6   | **The command says `my-app`** and not `client-site`, when `meta.ts` has `kind: "app"`                                                                                                                                    | Small, but it is the first line somebody copies                                                                                                                                                                                      | `getInitCommand`                                          |
| 7   | **Try a folder in brackets first.** `app/(app)/today/page.tsx` as a target of `shadcn init`                                                                                                                              | Tried on Windows with `init`, with `add`, and with `add` in a project with `src/`: `(app)/layout.tsx`, `error.tsx`, `loading.tsx` and `notes/[id]/page.tsx` land where they belong, and the project builds. Section 5 stays as it is | A small test item, before anything else                   |

What `meta.ts` of an app can say, beside what a website says:

- `kind: "app"`. The folder is `my-app`, and the page for agents says "app" and "Parts".
- `steps`, its own order of work. `{magpie}` in a step becomes the address of this site, `{themes}` the names of the themes.
- `questions`, what an agent asks before the first change. They come before the steps.
- `states`, each with a `name` for the address and a `title` for the select. The first one is how the app normally is. `preview.tsx` gets its name as `state`, and never one that isn't in the list.
- The first of `demos[0].pages` is where the preview opens, so `/today` goes first.

`navigate(href, { replace, scroll })` takes an address that starts with `base`, or `?kind=broken` for the same page. It keeps `demo`, `mode`, `now` and `state`, and does nothing with an address outside the template. A filter passes `scroll: false`. In the installed app the same prop is the router.

`getReport(leftovers, { headline, nothingLeft })` takes the words over the list and the ones for an empty one.

The starter brings `app/page.tsx`, and a page in `app/(app)/page.tsx` would be a second one for `/`. So the first page is at `/today`, and `app/page.tsx` is five lines that lead there.

## 2. The person, and what real ones do

**Monday, 05:55, coat still on.** Marcus opens the kitchen with one hand and the phone with the other. He wants to know what went wrong, what can't wait, and who to ring. He has ninety seconds. At 09:00 he sits down at a computer and does the rest: orders the boxes, looks up when the freezer last broke.

**Sunday, 23:40, floury thumb.** Odile writes. One field, one button, back to the dough.

**Wednesday afternoon, before her shift.** Odile owns the place and works its nights. She opens the figures once a week and wants to know one thing: repair the freezer again, or buy one.

Those are three uses and three pages: read, write, look back. Most dashboards mix the first and the third on one page and serve neither.

### What makes one good, and what makes it tiring

Looked at on 2026-12-26: the public demo of [Plausible](https://plausible.io/plausible.io) and [a list of issues on GitHub](https://github.com/vercel/next.js/issues), also at the width of a phone. The rest is from knowing Linear, Stripe and Vercel, not from looking today.

- **A sentence as the title of a row.** GitHub's rows can be read. "R-318, open, high" can't, and somebody has to click to find out.
- **One number, one place.** Plausible has a single chart, and the figures above it choose what it draws. No second chart competes.
- **The address is the state.** On GitHub a filter can be sent to a colleague. This is worth more than any setting for saved views.
- **Counts on the filters.** "Open 1,153, closed 24,778" answers a question before it is asked.
- **Tiring: everything has the same weight.** Six cards in a row, each with an arrow, green or red. The eye reads all six every morning and nothing follows from it.
- **Tiring: red for everything.** After a week nobody sees it.
- **Tiring: the list jumps** when something is done, and the next press hits the wrong row.
- **Tiring: motion on what is done a hundred times.** Numbers that count up each time the page opens.
- **Tiring: a phone that gets the leftovers.** GitHub cuts its filters down to two and a "...", and two to three issues fit on the first screen.

## 3. The pages

Nine, and each has a person who comes for it. Held back on purpose: a calendar, messages, a page for notifications, export, a plan and payment page, a switch for light and dark (it follows the device).

The frame on all of them except `/sign-in`: `app-sidebar` with `app-header` on top. On a phone the menu is `bottom-bar`: Last night, All notes, "Leave a note", To fix, and "More" for the rest. Which ones is `inBar` in `lib/app.ts`. The bar goes away while somebody types. At the top stands the name of the place, then the title once it has scrolled away. Inner pages have one arrow back, with the name of the list. Groups: Last night (4), All notes, To fix (2), Who's on, The week. At the end Settings, and Help, which writes to hello@leftnote.example. One kitchen only: "Other kitchens" from the demo would need a switch between places in every question, and most first versions don't have one. **"To fix" isn't a page.** It is `/notes?kind=broken&status=open`, which shows a builder how to add a view without building one.

The clock of the example stands at Monday 14 June 2027, 05:55, in Portland (`2027-06-14T05:55-07:00`). Marcus Bell is signed in.

### Last night, `/today`

**Came for:** what do I have to do now. **First:** the number of notes he hasn't read, and the one that can't wait. "Got it" means read. What is still to do has a part of its own, so nothing open goes with the yellow.

| Part                      | Content                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           |
| ------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `app-header`              | `h1` "Four you haven't read". Detail "Sunday 13 June, five notes. Freezer two can't wait." Button "Leave a note", in outline. It ends where the right column ends. The one filled button on the page is on the note that can't wait                                                                                                                                                                                                                                                                                                                                                                               |
| `inbox-list`, new         | **Lead:** 23:40, "Freezer two is acting up again." "It's at 26°F and climbing. Moved the dough to one. Reyes is coming at seven." "Odile, for Reyes. Two answers." Under it the newest one: 02:15 "Odile: 28°F. I put a chair in front of the door." Buttons "Ring Reyes", filled, then "Got it" and "Open". With nobody to ring "Got it" is the filled one. **Then what is due:** By 07:30 "The school wants 40 rolls, not 30." **Then:** 23:05 "The rye is slow tonight." 22:30 "Out of small boxes." **Read, without paper:** 22:05 "The good knives are locked in the office." "Odile. You read it at 22:20." |
| Beside it, "Yours to do"  | What isn't finished and is for Marcus: the 40 rolls, "By 07:30", and the small boxes. Each with the button to its next status, "It's done". A row that is done stays where it is and says so, with "Undo" in the toast                                                                                                                                                                                                                                                                                                                                                                                            |
| Beside it, "Still broken" | Freezer two, "Reyes comes at seven". The mixer that hums, "Friday". Each leads to its note                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                        |
| Beside it, "On today"     | Marcus, 05:30 to 13:30. Priya, 07:00 to 15:00                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                     |

- **1440:** list on 680, the two short lists on 300 beside it, 56 between. No boxes around either, only lines. The rest of the width stays empty.
- **375:** title, detail, list from edge to edge. "Yours to do" comes straight after it, then "Still broken" and "On today". The lead note with its buttons fits the first screen of 375 by 667.
- **"Got it" takes the paper away and nothing moves.** The row stays where it is, plain, with "You read it at 05:56." The title counts down. The page keeps the order it was opened with, also when fresh data comes from the server. Read notes stand below only when it is opened again.
- **All read:** "That's all of it." "Five notes, and you've read every one. The last at 05:57." No confetti, he has bread to make. With something left it is "All read. Two still to do."
- **Without read marks** "Yours to do" is the first thing on the page and the title counts it. A row of it isn't in the list below again.
- **Keys:** J and K go from row to row, Enter opens, E is "Got it" and goes on to the next one that isn't read. Only while the focus is in the list, so no letter does anything in a field or for somebody who dictates (WCAG 2.1.4). A line under the list says so where there is a mouse.
- **Due:** `due` on a row is a moment or a day, "By 07:30" or "By 18 Jun". Only the page of the row and the first page show it. The form doesn't ask for it.
- More than eight unread: eight on paper, then the link "12 more from last night", to the list.

### All notes, `/notes`

**Came for:** a note he remembers, or every note of one kind. **First:** the search field.

| Part              | Content                                                                                                                                                                                      |
| ----------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `app-header`      | "All notes". Detail: "72 at Alder Street."                                                                                                                                                   |
| `filter-bar`, new | Search "Search notes". Then Kind (Broken 11, To do 21, To know 40), Status (Open, Done, Thrown away), By (a person). Chosen ones say so: "Broken, open". "Clear" when anything is chosen     |
| `table`           | Note (the title is a link, the first line of the text under it), Kind, By, For, Written. Rows can be chosen: "Mark as read", "Throw away". `sortRows={false}`, because the data comes sorted |
| `pagination`      | 25 a page. Before it "26 to 50 of 72"                                                                                                                                                        |

- **The address:** `?q=freezer&kind=broken&status=open&by=p2&sort=-written&page=2`. It is `status` and not `state`, because `?state=` belongs to the gallery's preview. Anything unknown in it is dropped, a page after the last one becomes the last one. A new filter goes back to page 1. Typing replaces the entry in the history after 300 ms, everything else adds one, so Back does what people think.
- **1440:** table over the whole width, up to 1200, `density="compact"`.
- **375:** `inbox-list` without paper, with a dot in `primary` for what isn't read, because pale yellow can't be seen that small. The table is there as soon as the page has 864 for it, which is a window of about 1200 with the menu open. Choosing many at once is for the table. The filters are one button, "Filter, 2 chosen", that opens a `drawer`.
- While new rows come, the old ones stay and are dimmed. That is what `table` does already.

### One note, `/notes/n318`

**Came for:** what happened, and what do I do with it. **First:** the title, then who has it.

| Part                 | Content                                                                                                                                                                                                                                 |
| -------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `app-header`         | Way back "All notes". "Freezer two is acting up again." Detail "Third time since October. It was the door seal both times before." Buttons "Ring Reyes" and "It's fixed". In a `menu`: "Change the words", "Throw away"                 |
| `history`, new       | 23:40 Odile "26°F and climbing. Moved the dough to one." 23:52 Reyes "Keep it shut till I'm there." 02:15 Odile "28°F. I put a chair in front of the door." 05:55 "Marcus read it." At the end a field: "Tell the others", button "Add" |
| Beside it            | Kind, status, for whom, written, read by (a group of `avatar`). As a `<dl>`, changed with a small `select` that saves at once                                                                                                           |
| "It was here before" | The other notes about freezer two: 9 March, 21 October. Only if there are any                                                                                                                                                           |

- **1440:** history on 680, details on 300. **375:** title, the two buttons, for whom and status in one line, history, field. The rest of the details at the end.
- "Give it to somebody" isn't in the menu, because the select "For" is right there.
- A note that is only to know is done from the start, so it shows no status.
- Opening a note counts as reading it. In the example Marcus does it at 05:55.
- "It's fixed" adds a line to the history and offers "Undo" in a `toast`. No question first, because it can be taken back.
- What the app writes by itself ("Marcus read it") is quieter than what a person wrote, and has no paper.

### A new note, `/notes/new`

**Came for:** writing it down before it's forgotten. **First:** the field, already waiting for the thumb.

One `text-area`, "What happened?". The first line becomes the title. Then three `choice-chips`, "Something's broken", "Somebody has to do it", "Just so you know", a `select` "For", a `switch` "It can't wait". Button "Leave it for the morning".

- A page and not a dialog: it has an address, can be sent before the scripts have loaded, and the keyboard of a phone has room. With scripts turned off the app only says that it needs them, because its pages come in piece by piece.
- `?to=p3` fills in the person, from the page of somebody.
- Nothing is lost when it fails: the words stay, the line says "That didn't get through. It's all still here." Leaving with words in it asks first.

### Who's on, `/people` and `/people/p3`

**Came for:** a phone number. **First:** who is there now.

- **Below 704 of its own width** it is a list like the notes, `phone-list.tsx`: the name, "On now", when they work, and at the right the number to ring, 44 high. Nobody gets a button to ring themselves.
- **From there on:** `table` with `avatar` and name, what they do, "On now" or "From 07:00", phone. The columns are name, today, what they do, phone. Search over it works in the page and is never in the address. "Let somebody in" opens a `dialog` with an email field and what they may do.
- **One person:** `profile-member` as it is, with Reyes. "Leave a note" leads to `/notes/new?to=p3`.
- People: Odile Marchetti, nights, owner. Marcus Bell, mornings, lead, signed in. Priya Raman, mornings. Reyes Okafor, repairs. Tomas Varga, evenings. The phones are 555-01 numbers.

### The week, `/week`

**Came for:** repair or replace. **First:** what the week says, as a sentence: "Freezer two, three times since October." "The door seal, both times somebody looked." It is a thing with one cause that came back, or else what broke most often. "Nothing broke twice." if nothing did.

| Part                       | Content                                                                                                                                                                                          |
| -------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| A line of text             | "Monday 7 to Sunday 13 June. Until now. 38 notes left at night, 31 read before 06:00, 2 still broken." A figure that didn't come is left out, and the line says "The count didn't come through." |
| `table`, "What comes back" | Thing, times since October, last time, what it was. Freezer two, 3, last night, "Door seal, both times before". Sorted by times                                                                  |
| `bar-chart`, new           | "How many notes a night." Fourteen nights, 32 and then 38. See section 8                                                                                                                         |

- `?week=2027-06-07` in the address, with "Week before" and "Week after". A week that isn't over says so: "Until now."
- **375:** the same order. The chart keeps all fourteen bars, and "What comes back" is a list like the one of the people.
- **Every figure is counted from the notes** by one function, `countWeek` in `lib/data/week.ts`, which whoever has their own data can use too. None is typed in. So "Still broken" is 2 here and 2 in the menu.
- A night belongs to the day it started on. A note from 02:15 on Monday counts for Sunday, and the settings say when a night starts and ends.

### Settings, `/settings`

**Came for:** not being rung at night. `settings-form` as in its demo: "You", "While you're asleep". For the owner a third group, "Alder Street": name and when the night ends. The time zone and the start of the night stay in `lib/app.ts`: a setting is only offered if it changes something. There is no "No way back", because nobody can delete a kitchen here. Leaving with something unsaved asks first.

### Signing in, `/sign-in`

The only page without the frame. See section 6.

### The first start

Not a page. It is `/today` with nothing in the data at all, and it is the first thing every new customer sees.

- `empty-state`, large: "Leave the first note." "Somebody reads it tonight before the lights are on." Button "Write a note".
- Under it, two lines: "Let somebody in", "Say when your night ends". A line is ticked once it's done. All ticked, it goes for good.
- The menu is complete from the start, without counts. `/notes` says "Nothing yet. The first note goes here.", `/week` says "Come back after the first night." and draws no zeros.

## 4. Every state of every page

A page gets a `result` and draws all of it. `undefined` is loading. So `loading.tsx` is the same page without a result, and it can't look different from it.

| State                 | What the person sees                                                                                                                                                                                     | Carried by                                                                                                                                       |
| --------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------ |
| Loading, first time   | The frame at once, with the menu usable. The title is there where it is known ("All notes"). Grey lines in the size of what comes                                                                        | `skeleton`, `table` `state="loading"`                                                                                                            |
| Loading again         | What was there stays and is dimmed. Nothing for the first 150 ms                                                                                                                                         | `table`, `useTransition`                                                                                                                         |
| Empty from the start  | What to do, and one button                                                                                                                                                                               | `empty-state`                                                                                                                                    |
| Empty because done    | A sentence that says it's done. Not the same words as above                                                                                                                                              | `empty-state`, no button                                                                                                                         |
| Nobody wrote anything | "Nobody wrote anything last night." "It was quiet, or the tablet is flat. Odile was on." Button "Ring Odile"                                                                                             | `empty-state`                                                                                                                                    |
| Nothing found         | "No broken things by Priya." It names the filters, and the button takes the last one away. "Show all 72" beside it                                                                                       | `empty-state`, small, in the `table`                                                                                                             |
| Failed                | "The notes didn't come through. Nothing was changed." Button "Try again". Only the part that failed, the rest of the page works                                                                          | `alert`, `table` `onRetry`                                                                                                                       |
| The code broke        | "This page fell over. The others are fine." "Try again", "Last night"                                                                                                                                    | `error.tsx` with `PageBroke`                                                                                                                     |
| Not allowed           | "The week isn't open to you." "Odile decides who sees it." Button "Ring Odile". Never a button that fails, never an empty table that looks like there is no data                                         | `PageProblem`                                                                                                                                    |
| Not there             | "There's no note here." "It may have been thrown away. Those stay for 30 days." Button "Look there"                                                                                                      | `not-found.tsx`                                                                                                                                  |
| Very much             | 12,400 notes, 240 people, a title of 200 letters, a name of 60. Pages from the server, numbers with a comma, `99+` in the menu, no text that pushes a button out                                         | `pagination`, `table`                                                                                                                            |
| Slow saving           | The change shows at once. After 1 second "Saving", after 8 "Still trying. You can go on."                                                                                                                | `useOptimistic`, `toast.loading`                                                                                                                 |
| Saving failed         | The change goes back, and it says which: "Freezer two is still open. That didn't get through." Button "Again"                                                                                            | `toast.error`                                                                                                                                    |
| No connection         | A line under the header: "No connection. You can read what's here. What you write waits until it's back." Buttons that save stay usable for writing, and wait. Nothing is thrown away or deleted offline | `use-connection.ts` with `navigator.onLine`. A save that was already under way is never sent twice by itself: it says that it didn't get through |
| Signed out meanwhile  | "You've been signed out. What you wrote is still here." "Sign in" opens a new tab, and "I'm back in" closes the window here                                                                              | `dialog` that can't be closed                                                                                                                    |

Next.js has a hook for the connection, `useOffline`. It is marked as experimental in 16.5, and so is `forbidden()`. Neither is used here.

`?state=` in the preview: `ready`, `loading`, `first`, `done`, `quiet`, `failed`, `not-allowed`, `much`, `slow`, `save-fails`, `offline`, `signed-out`. The list is in `meta.ts`, so the gallery, the tests and the example read the same one.

## 5. Where the data comes from

One door. Pages and actions never know what is behind it.

```
install/
  app/
    layout.tsx  page.tsx  icon.tsx  not-found.tsx
    robots.ts             prints the leftovers, once for each build
    (app)/layout.tsx  error.tsx
    (app)/today/  notes/(list)/  notes/new/  notes/[id]/  people/  people/[id]/  week/  settings/
                          each with page.tsx and loading.tsx
    sign-in/page.tsx
  components/app/
    app-frame.tsx  app-context.tsx  example-bar.tsx  phone-list.tsx
    note-row.tsx          all that a row shows, in every list and on its own page
    page-problem.tsx  note-words.ts  choices.ts  icons.tsx  ring-link.tsx  use-leave-guard.tsx
    use-connection.ts  say-slow.ts  styles.ts
    use-status.ts         the next status of a row, with "Undo"
    yours.tsx             what is to do for whoever is signed in
    unshown.tsx
    today-page.tsx  notes-page.tsx  note-page.tsx  note-form.tsx  people-page.tsx
    person-page.tsx  week-page.tsx  settings-page.tsx  sign-in-page.tsx
  lib/
    app.ts                the name, the menu, the time zone, the statuses, the kinds
    app-type.ts
    texts.ts              every sentence of the app
    statuses.ts           reads the two lists: the next one, the one before, finished or not
    setup.ts              data: "example" | "own", signIn: "none" | "own" | "elsewhere"
    sign-in.ts            "use server". Sends the link and signs out. Without a login service it refuses
    actions.ts            "use server". One function per thing that can be done, and thin
    changes.ts            the checks of every change. The gallery's preview uses it too
    query.ts              reads and writes the address of the list
    may.ts                who may do what
    data/types.ts         what a note and a person are
    data/api.ts           every question and every change, as one type
    data/index.ts         the door. "server-only"
    data/door.ts          who is it, may they, what gets out. Without "server-only" so tests can ask
    data/refuse.ts        notBuilt, leftOut and refuse
    data/has.ts           what isn't left out, for the pages and the menu
    data/http.ts          asks an HTTP API, with a time limit and up to the last page
    data/try-out.ts       who you are and what day it is, while there is no login
    data/fields.ts        the fields that may leave the server
    data/two-places.test.ts  tries every function as somebody from another place
    data/check-places.ts  what it asks, and that it stays on this computer
    data/example.ts       the only place with made-up data
    data/week.ts          counts the week from the notes
    data/own.ts           yours, with every function there and saying "not built yet"
    leftovers.ts  read-lines.ts  log.ts  fonts.ts  dates.ts  words.ts
  next.config.ts
```

The types are in `lib/data/types.ts` and `lib/data/api.ts`, and the page for agents shows all of them.

- **The states are data.** `statuses` in `lib/app.ts`, two to eight in a fixed order: a label, a word for a sentence, the button that leads there, and whether it is finished. `kinds` the same, and it may be empty. No page knows one of them by its name. A row with a status that isn't in the list is left out: the page says "One couldn't be shown.", the log gets its id, and the others are there. Only on its own page the answer is `failed`. The build says what can't work in the lists.
- **`null` is nothing.** A database answers `null` for an empty field. The door takes it for a field that isn't there, for every optional one, or `read_at: null` would be read.
- **From one state to the next.** `change` gets what is new and in `from` what the page showed, for the status, the words, the kind and for whom. If it is another one by now, the answer is `moved`. The button also ignores a second tap within 600 ms, because the next button stands in the same place. So neither two people nor a double tap go two states on.
- **`notBuilt` and `leftOut`.** The first says "not yet": the page says that it failed, and the build lists it. The second says "never": the page, the line in the menu, the number and the button go, and no list names it. `getMe`, `getNotes` and `getNote` can't be left out.
- **No answer isn't a no.** A change that was sent and got no answer, or a 5xx or 408, is `unsure`: "No answer came." "It may have been saved. Look before you do it again." There is no button to do it again, and nothing sends it again by itself. A 2xx is saved, whatever the body holds.
- **While there is no login,** `tryAs()` reads the person from `TRY_AS`, and `getNow()` another time from `TRY_NOW`. In a production build the first knows nobody and the second is the clock. The build lists it as "No login yet".
- **The door is safe when `own.ts` forgets.** `createDoor` in `data/door.ts` asks `getMe` before each question and each change. Whoever isn't known gets its refusal, and no other function of `own.ts` is called. A layout can't do that: Next.js runs the page inside it anyway, and its answer is in the HTML.
- **Every function in `own.ts` gets `me` first**, with `me.place.id`. The door can't see whose row it is, so that belongs into every WHERE.
- **Only named fields get out.** The pages are drawn in the browser, so a `SELECT *` would send a password with them. `data/fields.ts` names each field, and a new one in `types.ts` doesn't compile until it is there too.
- **What is thrown stays inside.** Next.js would print the whole error, with the row and the values of the query. The door writes down the name of the function and the kind of error, and answers `failed`. A redirect of Next.js itself goes on. Of a refusal only the problem gets out, and `fields` only with `invalid` and only its texts.
- **Whose row it is, only `own.ts` knows.** So a test comes with the template, `npx tsx --test lib/data/two-places.test.ts`. It goes through the names in `data/fields.ts`, so a new function is tried without anybody adding it. It runs with the example at once. With `own` it writes, so it refuses any address that isn't on this computer, and stops every connection to another one. A tunnel to the real data looks local, and it can't tell. Row-level security in Postgres is the second lock.
- **An id from the address is looked at first.** `a/../../admin` is `not-found` and never reaches `own.ts`.

- **Why values and not errors:** in production Next.js replaces the message of an error from the server with a general one, so a page could never say "that's Odile's address". `error.tsx` is only for broken code. It and `not-found.tsx` only draw something from `components/app/`: a page on the server can't call `getButtonClass`, and the build stops if one does.
- **Pages** in `app/` are short. They read the address, ask the door, and hand the result to a function in `components/app/`: `<NotesPage result={await api.getNotes(query)} query={query} />`. The same functions are drawn by Magpie's preview, in the browser, with the same example behind them.
- **Actions** check three things in this order: who is it, may they, is what they sent all right. Then they ask the door, then call `refresh()`. An action is an address that anybody can post to, so nothing counts that was only checked in the page. Next.js sends them one after another, so four quick presses on "Got it" wait in line. The rows change at once all the same.
- **The frame** asks for `getMe` and the counts inside `<Suspense>`, or the page would wait for them. The menu lists only pages that exist. Its context objects have to stay the same from one drawing to the next: a new one draws a page again that still waits for its scripts, and what was typed in it is gone. It doesn't decide who may see a page: a layout isn't drawn again when somebody moves on, so that check belongs to every question at the door.
- **Nothing is cached** that belongs to a person, and Cache Components are off, because they keep what was typed and opened on a page after somebody has left it. A builder who wants a cache adds it in `own.ts`.
- **Actions reach the pages through `app-context`.** In the app the frame puts the server's actions into it, in the gallery the preview puts the example's functions there. So no page imports `actions.ts`, and `example.ts` doesn't import `server-only`; `index.ts` does.
- **The example** is a list in memory, made once: 72 notes. Five from last night with their answers, 65 from the thirteen nights before, and two older ones about freezer two, from 21 October and 9 March. The plain ones come from twenty short sentences in a fixed order. No chance in it, so pictures and tests are always the same. Notes a night, from Monday 31 May: 5, 4, 4, 3, 5, 6, 5, then 4, 6, 5, 3, 7, 8, 5.
- **"A live address" means a production build**, so `npm start` on your own computer counts too.
- **In development** changes stay until the server starts again. The clock moves on a minute with each one, so the first answer is from 05:56. **On a live address the example can only be read:** every change comes back as `read-only`, and the toast says "This is example data, so nothing was saved." Otherwise strangers would write on the same board.
- **In the preview** the page is there at once, and changes, filters and page numbers take 400 ms. `?state=slow` makes it 9 seconds.

### Who may do what

`may(me, "throw-away", note)` in one file, used by the pages to leave a button out and by the actions to refuse.

|                                     | Owner | Lead | Everybody else |
| ----------------------------------- | ----- | ---- | -------------- |
| Read, write, answer, on to the next | Yes   | Yes  | Yes            |
| Throw away or change                | Yes   | Yes  | Their own      |
| See the week                        | Yes   | Yes  | No             |
| Let somebody in, change the kitchen | Yes   | No   | No             |

## 6. Signing in, without pretending

The template has no login service, and it says so in the places where somebody could think otherwise.

- **`/sign-in`** has one field, an email address, and "Send me a link". Above it an `alert`: "Nobody checks this yet." "Anybody with this address can open the example." The button answers with the same sentence. It never lets anybody in, and there is a plain link, "Open the example". No password field, because people would type a real one into it.
- **The door decides, and it fails shut.** `data/index.ts` looks at `setup.ts`:

| `data`    | `signIn`    | In development                                   | On a live address                                                                    |
| --------- | ----------- | ------------------------------------------------ | ------------------------------------------------------------------------------------ |
| `example` | `none`      | Works, with the bar                              | Can be read, with the bar                                                            |
| `own`     | `none`      | Works, with a warning in the terminal, see below | **Every question answers `signed-out`.** The page says why, in words for the builder |
| `own`     | `own`       | `getMe` asks the login service                   | The same                                                                             |
| `own`     | `elsewhere` | Works                                            | Works. For a company network or a proxy that lets only the right people through      |

- **`npm run dev` listens on the whole network,** so with your own data and `none` everybody on the Wi-Fi could read and write. The app can't tell safely where a visit comes from: Next.js keeps an `x-forwarded-for` that the visitor has sent. So the warning, `setup.ts` and the page for agents say `npm run dev -- -H 127.0.0.1`.
- `elsewhere` has to be written by hand, with a comment on what it means. Nothing sets it by itself. Nobody may reach the app around the proxy. `getMe` still has to say who it is, from the signed token that the proxy sends and never from a plain header.
- **`sendLink` never says whether somebody is known.** Whatever `own.ts` answers comes out as sent, apart from `failed`.
- **The bar** is on every page as long as `data` is `example`: "Example data. The people and the notes are made up." It can't be closed. It is quiet, 32 high, on `muted`.
- "Sign out" in the account menu is there only with `signIn: "own"`.
- All pages of the app say `noindex`, always. That keeps search engines out and nobody else, so it is never mentioned as protection.
- `next.config.ts` sends `Referrer-Policy: same-origin`, so what somebody searched for doesn't travel to other sites, `frame-ancestors 'none'`, so no other site can lay its page over the buttons, and `nosniff`.

## 7. The look

**A plain desk with yellow paper on it.** Everything that is always there is nearly without colour. Yellow means one thing, "nobody has dealt with this", and it is nowhere else. Green is what you press, and what is fine. Red is only for what can't be taken back or didn't work.

It was tried as a sketch of `/today`: 1440 in light and dark, 375 in dark. The first yellow was too loud with four notes, so it became one step paler. In the sketch "Leave a note" was filled too, and two green buttons fought over the page. That is why it is an outline here.

How it differs from the usual grid of grey cards:

- **No cards on `/today`, `/notes` and a note.** Rows, lines and one sheet of paper. A box means "this is one thing", and a row already says that. Only the figures of the week are cards.
- **Size follows urgency.** The note that can't wait is set at 22, the others at 16. Everything else on the page is 14 or 16.
- **The title of a page is an answer:** "Four you haven't read", not "Dashboard".
- **Empty space on the right stays empty.** Text is never wider than 680.
- **Nothing blinks, counts or slides** when a page opens. Moving is for what the hand did: the paper fades to plain in 200 ms, a toast comes in, a drawer opens. Keys open things at once.

| Token                                             | Light   | Dark    |     | Token                  | Light   | Dark    |
| ------------------------------------------------- | ------- | ------- | --- | ---------------------- | ------- | ------- |
| background                                        | #f5f6f4 | #131615 |     | muted                  | #ecefec | #1f2422 |
| foreground (and all other -foreground not listed) | #1c211f | #e9ece9 |     | muted-foreground       | #565f5a | #a6afaa |
| card                                              | #ffffff | #1b1f1d |     | accent                 | #dcebe2 | #24392f |
| popover                                           | #ffffff | #252a28 |     | destructive            | #a92a1f | #ff9488 |
| primary                                           | #1d5c42 | #86cda8 |     | destructive-foreground | #fffafa | #2e0b08 |
| primary-foreground                                | #f8fffb | #0b2015 |     | border                 | #d3d9d4 | #343b38 |
| secondary                                         | #e3e7e3 | #2e3532 |     | input                  | #77817b | #7c8781 |
| **mark, new**                                     | #fbedb6 | #393320 |     | ring                   | #185ec8 | #7ab8ff |
| radius                                            | 0.5rem  |         |     |                        |         |         |

This is the theme **`ledger`**, `src/themes/ledger.css`. Measured on background, card, popover, secondary, muted, accent and mark, the lowest of all seven:

| Pair                                                | Light    | Dark     |
| --------------------------------------------------- | -------- | -------- |
| Text                                                | 13.0     | 10.3     |
| Quiet text                                          | 5.2      | 5.4      |
| Primary as text                                     | 6.3      | 6.6      |
| Error as text                                       | 5.5      | 5.7      |
| Words on the button, on the red button              | 7.8, 6.7 | 9.2, 8.4 |
| Field border, on background, card, secondary, muted | 3.2      | 3.3      |
| Focus ring                                          | 4.8      | 5.9      |

- **`mark` is a new token,** because `accent` is already the hover of every button and the open page in the menu. Yellow there would be everywhere. It goes into all four themes and one line of `globals.css`.
- The paper hardly stands out from the ground when measured (1.08 to 1 in light), so it is never the only sign. An unread title is semibold, and screen readers hear "not read".
- Green as `primary` also makes sense of what the library does already: `badge` and `stat-card` draw "good" in the primary colour.
- **Font: Inter** for everything, with `tabular-nums` in the whole app. It is on very many sites, and here that is right: somebody reads it for eight hours, most of it is 14, and the product of the builder should be what people recognise. One file instead of two.
- **Density:** `/today` and a note are for reading, 16 with 14 above and below a row. Lists are for finding, 14 in the `compact` table. Everything a finger can reach is 44 high at `pointer: coarse`, and 36 or 40 with a mouse. There is no setting for it.
- **At night** dark is the normal case for Odile, so both modes are designed and tested, not one of them derived.

## 8. One chart

**Needed once.** "Is it getting worse" is a question about fourteen numbers next to each other, and a table answers it slowly. Everywhere else a number with its change is enough, and `stat-card` already draws a small line. The library has no chart for a page, and dashboards are what it is used for most, so it becomes a part of the library and not of the template.

#### 37. `bar-chart`, in Data

- **Form:** upright bars from zero, one series, the week before in a quieter colour. No second axis, no stacking, no pie. Those come when a page needs one.
- **1440:** 240 high. Bars at most 24 wide, 4 round at the top, square at the ground. Three lines at 0, 4 and 8 in `border`, solid, 1 thick. The week before in `input`, which is 3.7 to 1 on the ground in light and 4.8 in dark, this week in `primary`. Two weeks are two colours, so their names stand above the chart with a small square each. The highest bar has its number on top, the others show theirs.
- **375:** 180 high, all fourteen bars, every second day named: "Mon 7".
- **Built with:** `<div>`s in a CSS grid with their height in percent, and nothing else. No SVG to stretch, no package. The server draws it completely.
- **Pointing at a bar or reaching it with the arrow keys** shows "Saturday 12 June, 8 notes" in one line that stands above the chart, so nothing covers the bars. A finger does the same with a tap. The whole column is the target, not only the bar.
- **For screen readers** it is a table with a caption, and "Show as a table" does the same for everybody.
- **States:** loading (the last bars dimmed, or a `skeleton` block), one bar, all zero ("Nothing in these two weeks." and no flat line), 60 bars, a value missing (a gap and "no figure", never a zero), numbers of a million.
- **Options:** `bars` slider 7 to 30, `compare` switch, `loading` switch.
- **Props:** `title`, `headingLevel`, `items [{ label, longLabel, value }]` where a missing value is `null`, `compareFrom`, `names` for the two weeks, `format`, `locale`, `summary`, `loading`, `className`.
- **`summary` is required:** "38 notes this week, 32 the week before. Saturday 12 June had the most, eight." It stands under the title. Whoever can't say it in a sentence doesn't need the chart.
- **Motion:** none. Another week is other nights, so a bar that grew into the next one would say something that isn't so.
- **Forced colours:** bars get a border.

## 9. New parts, and parts that grow

Each new one is a normal component with `meta.ts`, `demo.tsx`, `usage.tsx` and pictures. The rules "For all of them" in design.md apply. The demos are Leftnote.

#### 38. `inbox-list`, in Sections, App

What came in, with what isn't read on paper, and the one that can't wait first.

- **Row:** time in a column of 56, title at 16, text, who. The action at the end, on a phone below. **Lead:** title at 22 and up to three actions.
- **Look:** `paper` for a page to work through, `dot` for a long list. Paper is `mark` with 2 between the sheets.
- **Doing it:** `onRead` changes the row at once and leaves it in its place. "Read" stands where the button was, and the row keeps the lines its bold title and its first detail took. If the promise fails, the paper comes back and `errorText` stands where the detail was.
- **Remember it by:** the last yellow sheet going plain.
- **States:** one to fifty rows, all read, no lead, loading, long titles, no text.
- **Props:** `label`, `headingLevel`, `items [{ id, title, text, time, dateTime, detail, href, isRead, isLead, actions }]`, `look`, `hideLabel`, `onRead`, `readLabel`, `doneLabel`, `unreadLabel`, `errorText`, `allReadText`, `emptyText`, `state`, `linkComponent`.
- **Watch:** the title is the link, not the whole row, because there are buttons in it. Focus stays on the row after "Got it", also when the button goes.

#### 39. `history`, in Sections, App

What happened to one thing, oldest first, with a field at the end.

- **Entry:** time in a column, words, who. A new day starts with its name. What the app wrote is one quiet line. More than twelve: the first two, "Show 9 more", the last ten.
- **Field:** `text-area` with a button. The entry stands there at once with "Sending". If it fails, it stays with "That didn't get through." and a button "Send it again". `onAdd` gives back the saved entry, which takes its place.
- **States:** one entry, none, long words, sending, failed, nobody may write (no field, and a line that says why).
- **Props:** `entries [{ id, time, dateTime, day, who, text, isSystem }]`, `onAdd`, `action`, `addLabel`, `fieldLabel`, `placeholder`, `closedText`, `showFirst` (2), `showLast` (10), `label`, `headingLevel`, and the words.
- **Watch:** no rail, no dots. The times are the line.

#### 40. `filter-bar`, in Sections, App

Search and two to five filters over a list, with how many each would show. It is made of `search-field`, `popover` and `drawer`, and only a section may import others, so it isn't in Inputs.

- **From 672 of its own width,** which is a window of 768 without a menu beside it: field, then buttons that open a `popover` with choices and counts. **Below:** the field and one button, "Filter, 2 chosen", with a `drawer`. The drawer's button says what comes: "Show 9 notes".
- **It is a `<form method="get">`.** Without scripts the filters are plain `<select>`s with a button "Show", and work through the address.
- **States:** nothing chosen, all chosen, a count of zero (stays, quiet, and can be chosen), counts still loading, a very long name.
- **Props:** `action`, `search { name, label, value }`, `filters [{ name, label, options [{ value, label, count }], value, anyLabel }]`, `onChange(values, { isTyping })`, `clearHref`, `resultLabel`, `delay` (300). `isTyping` says whether the address replaces its entry in the history or adds one.

#### 41. `sign-in-form`, in Sections, App

One field, one button, and a place for a sentence above. No picture on one half of the screen.

- **States:** empty, not an address, sending, sent ("Look in your inbox. The link works for 15 minutes." only if the caller says how long), failed, a notice.
- **Props:** `title`, `description`, `notice`, `onSubmit`, `action`, `submitLabel`, `sentText`, `errorText`, `children` for other ways in.
- **Watch:** it never says whether an address is known.

#### 54. `bottom-bar`, in Sections, App

The pages of an app at the bottom of a phone.

- **Places:** five at most. Up to four pages, and "More" with the rest in a `drawer` from below. One can be something to do, with a filled icon.
- **Size:** 64 and the safe area, gone from 768 on. It keeps its own room at the end of the page. A label gets two lines of 12.
- **Pressed** a place goes to 0.97 and gets a grey ground, because the browser's own flash is off.
- **While somebody types** it isn't there, by CSS alone. It comes back 200 ms after, so it is never suddenly under a finger.
- **States:** the open page, one of the others open, a count, `99+`, two to five places.
- **Props:** `items [{ label, href, icon, count, countLabel, current, isAction }]`, `moreItems`, `moreLabel`, `moreTitle`, `navLabel`, `linkComponent`.

### Parts that grow

| Part                           | What                                                                                                                  | Why                                                                                           |
| ------------------------------ | --------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------- |
| `table`                        | `chosenActions(ids)`: while rows are chosen, their count and the buttons stand in the header row. The rows don't move | There is a way to choose rows, but no place for what to do with them                          |
| `command-menu`, `app-header`   | `getSearchHref(query)` and `getSearchLabel(query)`: a last line, "Search all notes for rye"                           | It only finds what it was given. Nobody gives it 12,400 notes                                 |
| `command-menu`, `app-header`   | `onSearch(query)`: the same line without an address                                                                   | With `searchInAddress: false` the search over rows was gone from the bar, and nothing said so |
| `inbox-list`                   | Without `isRead` and `onRead` no row is new and none says "Not read"                                                  | Many products don't keep who read what                                                        |
| `app-header`                   | `status` under the bar, over the whole width. It scrolls away with the title                                          | A place for "Example data" and "No connection"                                                |
| `inbox-list`                   | `follow`, a second line with a time of its own. `firstAction` before "Got it". `keys`. `errorText` can be a function  | What came later was hidden, and the first button was the wrong one                            |
| `command-menu`, `app-header`   | `findItems(query, signal)`: asks a server while somebody types. An old answer never takes the place of a newer one    | Ctrl K found pages and nothing else                                                           |
| `app-header`                   | The title in the bar once it has scrolled away, `barText`, one arrow back on a phone, `headClassName`, `searchButton` | The bar was empty, and "Leave a note" ended somewhere else than the column                    |
| All four themes, `globals.css` | The token `mark`                                                                                                      | Section 7                                                                                     |

Not missing: `dialog`, `confirm-dialog`, `toast`, `menu`, `pagination`, `profile-member` and `settings-form` do what is needed as they are.

## 10. What a builder replaces

In this order. After each step the app runs.

1. **`lib/app.ts`:** name, menu, time zone, statuses, kinds. Take pages out here that the product doesn't have.
2. **`lib/texts.ts`:** every sentence. The compiler can't find a sentence, so it is one file to read from top to bottom. A test looks that no page has words of its own.
3. **`lib/data/types.ts`:** what one row is. A new field is also named in `fields.ts` and shown in `note-row.tsx`. The compiler names what a field that is gone was used for.
4. **`lib/data/example.ts`:** twenty rows of the new kind, still made up. Not needed with an API to try.
5. **`lib/may.ts`:** who may do what.
6. **`lib/data/own.ts`:** one function after the other. Then `data: "own"` in `setup.ts`.
7. **The login service:** `getMe`, the sign-in form and signing out. Then `signIn: "own"`.
8. **The look:** a theme, the font, the icon.
9. **Delete `example.ts`.** The build is quiet then.

Three texts in `src/templates/dashboard/guides.ts` go on the page for agents: what is fixed and what isn't, one change worked through (an order with stages and a promised day), and how to prove on a test build that nothing private gets out.

**Measured on 2026-12-26** with the framing workshop of batch 6. The first version took 39 changed files and 31 deleted ones. With this one, 10 changed, 4 renamed for the address and 14 deleted. It was the same API and somebody who knows the template, and the second app has no page for the late ones alone, so the difference is smaller for a stranger.

What it turns into:

| Here            | An order desk         | Customers             | Calls                        |
| --------------- | --------------------- | --------------------- | ---------------------------- |
| Note            | Order                 | Customer              | Call                         |
| Can't wait      | Promised for today    | Waiting for an answer | Missed, not rung back        |
| Got it          | Packed                | Answered              | Rung back                    |
| Thing           | Product               | Company               | Number, never in the address |
| What comes back | What is returned most | Who asks most         | Who rings most               |

### What the build lists

Printed by `npm run build`, with this headline: "Don't put real people into this until all of it is gone:" `app/robots.ts` prints it, because a build makes that file once. Each word comes with its file and line.

- **First group:** `data` is still `example`. `signIn` is `none`. A list in `app.ts` that can't work. `tryAs` as "No login yet". A function in `own.ts` that isn't built, by name. The words "Leftnote", "Alder Street", "Odile", "Reyes" anywhere in the files, with their place. Addresses in `.example`, phones with 555-01.
- **Also look at:** `signIn` is `elsewhere`. The app can never see whether that is so, and it stays on the list. `example.ts` is still there. `bringBack` isn't built, so "Throw away" is hidden. "Marcus", "Priya" and "Tomas", because they can be real. What the example is about, such as "night", "note" and "freezer", between quotes in `app.ts`, `texts.ts` and `note-row.tsx`. Files under `components/` that nothing uses any more.

### What an agent has to ask

It asks what it can't know, all at once, before the first change:

1. What is one row, in one word, and what does its first line say?
2. Who opens it first in the day, and what do they do in the first minute?
3. When can't something wait? Who says so?
4. Which states does it go through, in order? Two to eight. Which are finished, and what does the button to the next one say?
5. Which time zone is the place in, and when does its day begin? That decides what today is.
6. What can the data not answer: who read it, who works today, what happened before?
7. Who may see it, who may change it, who may throw it away?
8. Does the list hold people? Then searches stay out of the address (section 11).
9. Where is the data, and is there a copy to try things with? Never the live one.
10. Who signs people in?
11. How long does something thrown away stay?
12. Which number has changed what somebody did? No answer means no page with figures.

What it doesn't know stays in the example's words, where the build finds it. It never invents a figure, a customer or a rule for who may see something.

## 11. What must never happen

Each has a test, or it isn't done.

| Never                                                                 | How it is kept                                                                                                                                                                                                                                                                                                                                                                                                                                         |
| --------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| **Made-up figures that look real**                                    | Made-up data is in one file. The bar shows as long as it is used, on every page and in every state, and no prop turns it off. A function that isn't built answers `failed`, never 0 and never example data. There is no mix: `own` never falls back to `example`                                                                                                                                                                                       |
| **A figure without its days**                                         | `period` is required in the type of the week. A figure that couldn't be had is an empty place with words, not a zero                                                                                                                                                                                                                                                                                                                                   |
| **A delete without a way back**                                       | "Throw away" only hides, for 30 days, with "Undo" in the toast and a place to find it. The button is there only if `bringBack` is built. What really can't be taken back is in Settings, behind `confirm-dialog` with the number and the name in its button                                                                                                                                                                                            |
| **Personal data in the address**                                      | People are `p3`, notes are `n318`. The app itself puts no name, email or phone in a path or after the "?". What somebody types into the search of notes can still be a name, and that is what question 8 is for. Search over people stays in the page. For a list of people `app.ts` has `searchInAddress: false`: the search is then sent as an action and isn't in history, logs or links. A test looks through every link of every page             |
| **Something that looks protected and isn't**                          | Sections 5 and 6. `src/registry/installed/dashboard.test.mjs` installs, builds and opens the app with an `own.ts` that forgets every check, for `none`, `own`, `elsewhere` and a `getMe` that isn't built. A stranger's whole answer may hold no name, no phone and no word of a note, and no function may have been asked. It takes minutes, so it isn't in `npm test`. There, a test does the same for every function of the door, found by its name |
| **More in the browser than the page shows**                           | Only the fields in `data/fields.ts` get out, and numbers only under names that are known. A test spoils every answer with a password at every depth, and lets every function throw one                                                                                                                                                                                                                                                                 |
| **One place reaching into another**                                   | `data/two-places.test.ts`, which every install has. Ours plants the mistake in each function in turn, except `invite`, which leaves nothing to see, and the test has to name it                                                                                                                                                                                                                                                                        |
| **Something written twice**                                           | What is sent again has the same `key`. A test sends a note and an answer twice. An API that takes no key can write twice, so a change without an answer is `unsure`, the page asks people to look first, and nothing goes out again by itself                                                                                                                                                                                                          |
| **Two states on at once**                                             | `from` at the door and 600 ms at the button. The same `from` keeps a draft from writing over a colleague: the window shows the new words, and "Put mine there" is a second decision. Tests: two taps in the browser, and a change from a state that is gone                                                                                                                                                                                            |
| **A button that isn't allowed but there, or allowed but not checked** | `may` decides both. A test calls every action as somebody without the right and gets `not-allowed`                                                                                                                                                                                                                                                                                                                                                     |
| **Words lost**                                                        | A failed save keeps them in the field, and leaving asks. They are kept in the page only, not in the browser's storage: a kitchen has one tablet for everybody                                                                                                                                                                                                                                                                                          |
| **"Saved" when it wasn't**                                            | Only `ok: true` says so. In the example an invitation says "Nobody was written to. This is the example."                                                                                                                                                                                                                                                                                                                                               |
| **Personal data in the log**                                          | One line of JSON with the name of the function and the kind of error. Never what was sent, and never the message: it can hold it                                                                                                                                                                                                                                                                                                                       |

## 12. Build order

One developer. The parts of batch 1 are useful even if the template waits.

| Batch                    | What                                                                                                     | Done when                                                                                                                                                                                                                                              |
| ------------------------ | -------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| 0. Machinery             | Section 1, first of all the test with the folder in brackets                                             | Both website templates install and look as before, and their tests pass. Their pages for agents say the same as today                                                                                                                                  |
| 1. Parts                 | `mark` and `ledger`, `inbox-list`, `filter-bar`, `history`, what grows in `table` and `command-menu`     | Each installs alone into an empty app, passes the checks at the end of section 4 in design.md and has pictures. `filter-bar` works with scripts off. "Got it" on row three doesn't move row four by a pixel                                            |
| 2. One way through       | Types, door, example, actions, frame, `/today`, `/notes`, `/notes/[id]`, `/notes/new`                    | `init` in a new folder, `npm run build` passes. Read a note, find it, answer, mark it as fixed, undo it, all by keyboard and with a thumb at 375. The address of a filtered list opens the same list in a new window. Back works through three filters |
| 3. Every state           | `?state=` in the gallery, all rows of section 4, `error.tsx`, `not-found.tsx`, first start               | One picture for each state and page at 375 and 1440, looked at one by one. Nothing moves between loading and there: a shift of 0 measured on every page. With `much` the list answers in under 200 ms from the example                                 |
| 4. The rest of the pages | `bar-chart`, `/week`, people, settings, `sign-in-form`, `/sign-in`                                       | Figures agree with the list: a test counts "Still broken" in the menu, on `/today`, in `/notes` and in `/week`. The chart can be read with a keyboard, a screen reader and in black and white                                                          |
| 5. Safety                | `setup.ts`, `may.ts`, the bar, leftovers, everything in section 11                                       | All tests of section 11 pass against a production build. A fresh install prints the list. Axe finds nothing on any page in both modes. No sideways scroll from 320 to 1920                                                                             |
| 6. An agent tries it     | A fresh agent gets the link and an invented workshop that frames pictures, with a small made-up JSON API | It asks the questions of section 10 before it starts. Then orders come from the API, a wrong status shows the failed state, no word of Leftnote is left, and it hasn't invented a figure. What it stumbled over goes into the page for agents          |

There is no second made-up product. Two of them would mean two kinds of data and twice the code in every page, only for the gallery. Batch 6 proves the same thing better.

## 13. For Rohan to decide

- **Which login service your dashboards use.** The template stays without one either way. I'd write one tried guide for the one you use most, as a file beside `own.ts`, after batch 5. Until then every builder does step 7 alone, and it is the step where mistakes cost most.
- **Green and Inter, or something louder.** I'd keep them. An app is looked at for eight hours, and the yellow is what people remember. The price is that a picture of it is less striking than Tidewaiter.
- **Whether the page of the week belongs in every app.** I'd ship it and tell agents to take it out when question 12 has no answer. The price is one more page that is in the way of a small product.
- **Leftnote as the example.** I'd keep it: its people and notes are in the demos of the library already. The price is that a kitchen is far from most of your clients, so the table in section 10 has to do that work.
