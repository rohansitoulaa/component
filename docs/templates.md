# The local business template

The first Magpie template: a five-page website for a roofer, a plumber or a cleaner. The look, the voice and the sections are in [design.md](design.md), the photos in [photos.md](photos.md). This file only says what is new.

- [1. What a template is](#1-what-a-template-is)
- [2. The business file](#2-the-business-file)
- [3. The five pages](#3-the-five-pages)
- [4. Five new sections](#4-five-new-sections)
- [5. Search engines and phones](#5-search-engines-and-phones)
- [6. A second business](#6-a-second-business)
- [7. Build order](#7-build-order)

## 1. What a template is

A section is one part of a page, and it doesn't know what stands above or below it. A template is a whole site: it decides which sections go on which page, links the pages together, and fills all of them from one file about the business. It draws nothing itself. When a page needs something that doesn't exist, that becomes a section first.

### Files

`install/` mirrors the project it is installed in. The path of a file is its target, so there is no list to keep up to date.

```
src/templates/local-business/
  meta.ts                 title, description, tags, notes, version, pages
  preview.tsx             finds the page for a path, only for Magpie
  demos/                  the second business and its fonts, only for Magpie
  install/
    app/
      layout.tsx  page.tsx  not-found.tsx  opengraph-image.tsx  icon.tsx
      services/page.tsx   services/[slug]/page.tsx
      about/page.tsx      contact/page.tsx
      sitemap.ts  robots.ts  llms.txt/route.ts
    components/site/
      site-frame.tsx      header, footer and call bar round every page
      home-page.tsx  services-page.tsx  service-page.tsx  about-page.tsx  contact-page.tsx
      request-form.tsx  request-answer-page.tsx  site-header.tsx  hero-text.tsx  town-map.tsx
    lib/
      business.ts         the one file to change
      business-type.ts    its type
      leftovers.ts        what this trade has to replace
      send-request.ts     checks the form
      request-href.ts     the address of the form, with what it is about
      pages.ts  fonts.ts
    next.config.ts
src/templates/shared/     the same two folders, for every template
  components/site/        site-link, site-photo, use-now, hours-line, answer-strip, thumb-bar, phone-text, skip-link, request-answer
  lib/                    site-type, site, launch, find-in-files, post-form, read-form, trap, share-picture, share-font, mode-script
```

- **Shared files** are imported as `@/templates/shared/lib/site` and installed as `@/lib/site`. Only those that something imports go along. A shared file imports other shared files by a relative path, and never a file of a template.

- **Pages are plain functions of the business.** `HomePage({ business, onSend })` holds the page. `app/page.tsx` is five lines that pass `lib/business.ts` in and export the metadata. Magpie's preview passes another business to the same function.
- **Imports between template files are relative.** The folders keep their places when installed, also under `src/`, so nothing has to be rewritten. Only `@/library/...` is.
- **`site-link.tsx` is needed.** It is a "use client" file that wraps Next's `Link`. Passing `Link` itself from a page to a section fails the build with "Functions cannot be passed directly to Client Components". The same goes for any other function, such as `text.sent` in `contact-map`. Those live in the "use client" files above.

### Installing it

A new site, from an empty folder:

```bash
npx shadcn@latest init <magpie>/r/local-business.json -t next -n client-site -d
```

Tried on 2026-12-26 with shadcn 4.24.1, Next.js 16.5.3 and a small test item: it creates the app, replaces the starter's `layout.tsx`, `page.tsx` and `next.config.ts`, brings the sections and their components along, and `next build` passes.

In a project that already exists, `npx shadcn@latest add <magpie>/r/local-business.json` asks before it replaces each file. Say no to anything the client has changed.

The registry item is one `registry:block`:

| Part                                | Value                                                                                                                                                   |
| ----------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `registryDependencies`              | The address of every section the files import. Those bring their own components                                                                         |
| `files` under `app/`                | `registry:page` for `page.tsx` and `layout.tsx`, `registry:file` for the rest. Target is the path                                                       |
| `files` under `components/`, `lib/` | `registry:component` and `registry:lib`, targets `@components/site/...` and `@lib/...`                                                                  |
| `next.config.ts`                    | `registry:file`, target `~/next.config.ts`. Allows photos from `images.unsplash.com` until they are replaced                                            |
| `cssVars`                           | **All** theme tokens, not only the used ones. The starter's own colours stay wherever a token is missing, and a cream page got pure white cards         |
| `css`                               | In `@layer base`: `body` gets `var(--font-text)`, `h1, h2, h3` get `var(--font-heading-site)`. The sections set no font, so this is all it takes        |
| `docs`                              | "Change lib/business.ts, then run npm run build. It lists what is still made up. Delete app/favicon.ico." The starter's icon can't be removed from here |

In `src/registry`: a second glob for `src/templates/*/meta.ts`, `getTemplateItem` and its markdown page beside `getRegistryItem`, and templates in `/r/registry.json` and `llms.txt`. `toInstalled` sends everything to `components/ui/` today. For templates it has to look up the category and send sections to `components/sections/`. A test makes sure no template has the name of a component.

The markdown page is for an agent with one line to go on: the command, the whole type from section 2, the order of work (business file, photos, look, build), and the list of leftovers. The order comes from `steps` in `meta.ts`. `getWebsiteSteps` in `define-template.ts` makes the ones of a website.

### Clicking through it in Magpie

- **Address:** `src/app/site/[template]/[[...path]]/page.tsx`, outside `(gallery)`, `noindex`. `/site/local-business/services` shows the services page, an unknown path the template's own 404. `?demo=wrenlow` shows the second business.
- **Links stay inside** because the preview passes `{ ...business, base: "/site/local-business" }`, and every internal link goes through `to(business, "/services")`. An installed site has no `base`. `demo` and `mode` are added to links the same way as in the section preview: the frame catches the click before the router. `tel:` and `mailto:` do nothing there.
- **Template page:** `(gallery)/templates/[name]/page.tsx`. It reuses the frame of `section-preview.tsx` with fixed screen heights, so sticky parts behave. Above it: Phone, Tablet, Desktop. Beside that a `select` with the pages, which follows when a link in the frame is used (`{ type: "magpie:path", path, demo, search, state }`), and a `segmented-control` with the two businesses. "Full screen" opens the current page in a new tab.
- **The form** sends nothing. It waits a second and says it was sent.
- **Below the frame:** the command, "What's in it" (pages and sections, linked), and the type of the business file. There is no Customize panel, because the two businesses show what can change.
- **The switch** between the businesses goes to the same page of the other one: the page at the same place in `demos[].pages` in `meta.ts`. Each demo has its own theme, fonts and clock there.
- **The theme of a demo** is put in the page without its `--font`, which is the system's and would hide the site's own.
- **Tiles** are stills of both home pages in one card, 16:10, light and dark, from the same script as the sections. "Templates" comes first in the sidebar.

## 2. The business file

`lib/business.ts` holds every fact and every sentence. Page files hold no words of their own, so nothing about Thackle is left behind when it is replaced. The copy is in there too, because a heading left over in a page file is what nobody notices until the client does.

```ts
// lib/business-type.ts
export type Photo = {
  /** An address, or a file in /public such as "/photos/truck.jpg". */
  src: string;
  /** What is in the picture. */
  alt: string;
  /** Picked for this client on purpose, so the build stops listing it. */
  chosen?: true;
  /** The part to keep, as object-position: "50% 42%". */
  focus?: string;
  /** The same on a phone, when it differs. */
  focusPhone?: string;
};

export type Day =
  | "Monday"
  | "Tuesday"
  | "Wednesday"
  | "Thursday"
  | "Friday"
  | "Saturday"
  | "Sunday";
export type Question = { question: string; answer: string };
export type Step = { when?: string; title: string; text: string };

export type Service = {
  /** The end of its address: /services/ceiling-stain. */
  slug: string;
  /** What the trade calls it. Used in the price list and in titles. */
  name: string;
  /** What the customer sees at home. The heading on its page and on the home page. */
  seen?: string;
  /** What it usually is. One or two sentences. */
  summary: string;
  group: string;
  price: { amount: number; from?: boolean; note?: string };
  /** "One morning", "Three to five days". */
  time?: string;
  /** Shown under "What have you spotted?" on the home page. Three to six in all. */
  onHome?: boolean;
  /** Without this it has no page of its own, only a line in the price list. */
  page?: {
    /** For search results, 70 to 160 characters. */
    description: string;
    intro: string;
    photo: Photo;
    stepsTitle: string;
    steps: Step[];
    questions: Question[];
  };
};

export type Review = {
  /** Without quote marks. */
  quote: string;
  name: string;
  /** What was done and where. */
  detail: string;
  /** The house or the work, never a face. */
  photo?: Photo;
  /** The slug of the service it is about. */
  service?: string;
  /** "made-up", or where the real one can be read and when they said yes. */
  source: "made-up" | { where: string; url?: string; allowedOn: string };
};

export type Business = {
  /** Only Magpie's preview sets this. */
  base?: string;
  name: string;
  /** The word in the footer, 3 to 16 letters. */
  shortName: string;
  /** What it is, in a few words, for titles: "Roof repairs in Marrow Creek". */
  what: string;
  /** Its own address, https://... without a slash at the end. */
  url: string;
  /** The closest type at schema.org: RoofingContractor, Plumber, Electrician. */
  schemaType: string;
  phone: { label: string; href: `tel:+${string}` };
  email: string;
  address: {
    place: string;
    street: string;
    town: string;
    region: string;
    postalCode: string;
    country: string;
  };
  /** Only when the client gave it. Never guessed. */
  geo?: { lat: number; lng: number };
  /** Of the business, such as "America/Los_Angeles". */
  timeZone: string;
  locale: string;
  currency: string;
  hours: { days: Day[]; opens: string; closes: string }[];
  /** Days it is shut all the same: "12-25" every year, "2026-12-24" once. */
  closedOn?: string[];
  hoursLabel: string;
  /** What to say about who picks up. */
  answers: {
    /** In the first HTML, true at any hour. */
    always: string;
    open: string;
    closed: string;
    /** In the header, next to the number. */
    openShort: string;
    closedShort: string;
  };
  area: {
    yard?: { label: string; x: number; y: number };
    places: {
      name: string;
      x?: number;
      y?: number;
      road?: string;
      line?: string;
    }[];
    /** The drawn country with the roads above, or a picture of a real map, 4 by 3. */
    map?: "drawing" | Photo;
  };
  /** The person who rings back, and the others. */
  owner: string;
  people: { name: string; role: string }[];
  services: Service[];
  reviews: Review[];
  photos: { hero: Photo; spotted: Photo; process: Photo; about: Photo };
  /** `false` when the trade needs none here. */
  license?: string | false;
  /** The hour the form names. "agreed" once the owner said yes, "none" to leave it out. */
  ringBack?: "agreed" | "none";
  /** Pages elsewhere that belong to the business. */
  profiles?: string[];
  privacyHref?: string;
  copy: Copy;
  look: Look;
};

export type Copy = {
  home: {
    title: string;
    description: string;
    metaDescription: string;
    firstAid: { title: string; text?: string; steps: Step[] };
    spottedTitle: string;
    reviewsTitle: string;
  };
  services: {
    title: string;
    intro: string;
    metaDescription: string;
    processTitle: string;
    process: Step[];
  };
  service: { questionsTitle: string; othersTitle: string };
  about: {
    title: string;
    paragraphs: string[];
    metaDescription: string;
    refusalsTitle: string;
    refusals: { title: string; text: string }[];
  };
  contact: {
    title: string;
    metaDescription: string;
    elsewhere: string;
    photoLabel: string;
    send: string;
  };
  notFound: { title: string; text: string };
  /** The button beside the number. */
  second: { label: string; to: "photo" | "form" | `/${string}` };
  callShort: string;
  footerLine: string;
};

export type Look = {
  hero: "headline" | "split";
  photoShape: "21:9" | "16:9";
  homeOrder: ("firstAid" | "spotted" | "reviews" | "answer")[];
  linksAlign: "start" | "end";
  reviewSide: "start" | "end";
  /** Over the big name in the footer, on 1280 by 160. */
  footerLine: string | null;
  footerTone: "dark" | "plain";
  mode: "system" | "light" | "dark";
  /** For the picture shown when the link is shared, as hex. */
  share: { background: string; foreground: string };
};
```

The object is `export const business: Business = { ... }` and is only read on the server, or passed on as plain data. It has no functions in it: `answers.open` and `answers.openShort` are texts with `{time}` where the closing hour of that day goes, because a function can't be passed to a client file.

**Changing it changes everything** because these are worked out from it: header, footer, call bar, price list, service pages and their addresses, the choices on the map, titles, search data, `sitemap.xml`, `llms.txt`, the share picture and the icon. Two rules keep it that way: no text from section 3 in a page file, and a test that builds the pages with Wrenlow and finds none of "Thackle", "Josie", "Marrow Creek" or "0142" in the HTML.

**Photos** are drawn by one function in `site.ts`, `getPhoto(photo, { sizes, first })`, which returns a filled `next/image` with the focus set.

**Thackle's facts** are in design.md. New: `America/Los_Angeles`, `en-US`, USD, region `OR`, postal code `00000`, url `https://thackle.example`, `RoofingContractor`, owner "Josie", no license number. People: Josie Thackle, calls and chimneys. Wes Amaro, shingles. Dean Pruitt, metal. Biscuit, guards the yard, badly.

**Added while building:** `copy.nav`, `copy.call`, `contact.privacy` and `metaTitle` per page, because those words also belong to the business, and `listText` on a service whose line in the price list differs from its summary. `getPhoto` became the component `site-photo.tsx`, because a phone's focus needs a class. Then `site-type.ts` with what every business has, `now` to stop the clock, `page.title` and `page.tag` for a service page, `services.groupNotes` and `notFound.home`. `send-request.ts` checks the form and `post-form.ts` posts it.

## 3. The five pages

**Nine in the evening.** Somebody is standing in a bedroom with a phone in one hand and a towel in the other. The home page has to give three things without a scroll or a search: what we do about it, a number, and a sign that it will be answered. Everything else on the site is for the next morning.

Shared by all five, in `site-frame.tsx`:

- A link to skip to the content, `header-simple`, the page in `<main>`, `footer-wordmark`, `call-bar`.
- **Links:** "Repairs and prices" to `/services`, "About", "Contact". The name leads home. The current page is marked.
- **Header label** by the hour: "Open until 5" or "After hours, Josie answers". The first HTML has "Monday to Friday, 7 to 5", in a box wide enough for the other two. The hours only take room where scripts are off, because long ones pushed the links into the menu.
- **On phones** the header scrolls away (`className="max-lg:relative"`, because the open menu is placed against it) and `call-bar` takes over. From 1024 the header stays. `thumb-bar.tsx` shows the bar whenever no other call button is on the screen, by watching them, so there is always one in reach and never two.
- **By the hero buttons on phones** stands the same line about the hour as in the header, because the header has no room for it there.
- **The second button** is `copy.second`: the photo, the form or a page. **"Send a photo"** leads to `/contact#photo`: the form, with the photo asked first. Without scripts it is a jump to the form. From a service page, or a row of the price list without a page (`/contact?about=metal#request`), the form says "About: Metal roof" and sends that along.
- **Footer:** Thackle's demo from the library, with these links and the license number when there is one.

| Page        | Opens with                  | Sections in order                                                                               | Job at 21:00                     |
| ----------- | --------------------------- | ----------------------------------------------------------------------------------------------- | -------------------------------- |
| Home        | The problem, very large     | `hero-headline`, `steps`, `feature-grid`, `testimonials`, `contact-strip`                       | Keep the floor dry and ring      |
| Services    | A price list, no picture    | `price-list`, `steps`, `contact-strip`                                                          | "What will this cost me?"        |
| One service | The stain, beside a photo   | `hero-split`, `steps`, `testimonials` with one quote, `questions`, `feature-grid` without photo | "Is it this? What happens then?" |
| About       | A story beside a tall photo | `story`, `feature-grid` without photo                                                           | "Who's coming to my house?"      |
| Contact     | Who picks up right now      | `contact-strip`, `contact-map`                                                                  | Leave a number and go to bed     |

### Home, `/`

**Title** "Thackle Roofing | Roof repairs in Marrow Creek". **Description** "Water coming through the ceiling? Ring Josie at (541) 555-0142. Roof repairs and new roofs around Marrow Creek, with the price before the ladder goes up."

1. **`hero-headline`** Copy from design.md: "The rain found a way in. We'll find it." Buttons "Call (541) 555-0142" and "Send a photo". The text promises a call back but no time, because only the form knows the hour. Photo `roofer-drill`, 21:9.
2. **`steps`** on `muted`, no photo. "Before we get there"
   - "Slide a bucket under it." "Put an old towel in the bottom. You'll want to sleep, and dripping is loud."
   - "Kill the lights in that room." "At the breaker, if water is near a fixture. If the ceiling sags, shut the door and stay out."
   - "Stay off the roof." "It's wet, it's dark, and it'll still be there in the morning."
   - "Take one photo of the ceiling." "The whole stain, with the flash on. Josie can tell a lot from the shape."
3. **`feature-grid`** "What have you spotted?" with the four `onHome` services, each leading to its page. Of an odd number the first has a row to itself. Photo `roof-rain`.
4. **`testimonials`** "Ask next door" with the three from design.md. Left out when there are no reviews to show.
5. **`contact-strip`**, tone `muted` so it doesn't run into the dark footer. By the hour:
   - Open: "Josie's in the yard until 5. Ring her." The hour is worked out
   - Closed: "The yard's shut. This rings in Josie's kitchen."
   - First HTML: "Somebody picks up. After five it's Josie, in her kitchen."

**At 375:** headline, text and both buttons have to fit in 667 high, so the number is there before any scroll. If they don't, shorten the text, not the type. The photo comes after them at 4:3. The bucket steps come second on purpose, before anything that sells.

`contact-strip` knows shifts but not weekdays. `answer-strip.tsx` works out the line and passes `shifts={[]}` and the line as `fallback`. That is cheaper than teaching the section about weekends. Keep the three lines about equally long, so the strip doesn't change height when the hour arrives.

### Services, `/services`

**Title** "Repairs and prices | Thackle Roofing". **Description** "What a roof repair costs around Marrow Creek: leaks from $380, wind damage from $450, a look for $95. New roofs in asphalt, cedar and metal."

1. **`price-list`**, the h1. "What it costs, before the ladder goes up". Intro: "You get a number first, and it stays the number. If we find more, we stop and ask."

| Group             | Service                     | Text                                                                              | Price and time           |
| ----------------- | --------------------------- | --------------------------------------------------------------------------------- | ------------------------ |
| Something's wrong | Chimney and vent flashing*  | "The metal that keeps water out where something sticks through the roof."         | From $380, one morning   |
|                   | Wind damage*                | "Missing or lifted shingles, matched as closely as the sun allows."               | From $450, same week     |
|                   | A leaking skylight          | "New flashing round it. The glass is hardly ever to blame."                       | From $540, one day       |
|                   | A valley that lets water in | "Where two roofs meet and everything ends up."                                    | From $620, one day       |
|                   | A tarp tonight*             | "It holds until we can fix it properly."                                          | $240, same day           |
| Just looking      | An inspection*              | "Up, round and down again, with photos. It comes off the price if we do the job." | $95, one hour            |
| A new roof        | Asphalt                     | "What most houses here have. Quiet and easy to patch."                            | From $9,800, two days    |
|                   | Metal                       | "Snow slides off it. So do cats."                                                 | From $15,200, three days |
|                   | Cedar                       | "Smells good for a year and turns grey for thirty."                               | From $17,400, five days  |

\* has a page. The others lead to the form, which says which one it was. Under "A new roof": "For a house of about 1,600 square feet." 2. **`steps`** with `roof-metal-hands`. "From your call to the last nail"

- "You ring or send a photo." "Josie asks three questions. One of them is about your attic."
- "She comes to look." "It takes an hour. You get photos of the bits you can't see."
- "You get one number." "On paper, with what's in it. Take a week. The roof can wait longer than people say."
- "We fix it and sweep up." "A magnet goes over the driveway before we do."

3. **`contact-strip`** as on the home page.

**At 375:** the price stands under the name, at the left edge, and the whole row is the link. No table that scrolls sideways.

### One service, `/services/ceiling-stain`

**Title** "Brown ring on the ceiling, from $380 | Thackle Roofing". **Description** "A brown ring on the ceiling is usually the metal round a chimney or vent. We find it, fix it in a morning and hose it down before we leave. From $380."

1. **`hero-split`**, the h1. "A brown ring on the bedroom ceiling". Intro: "It's usually the metal round a chimney or a vent, not the shingles. That's one morning's work." Buttons "Call (541) 555-0142", "Send a photo". Photo `chimney-flashing`, with the tag "Flashing repair, from $380" to `/services`.
2. **`steps`** "How the morning goes", with times:
   - 7:30 "Josie knocks." "She wants to see the ceiling first, so don't tidy up for the roof."
   - 7:50 "The ladder goes up." "She follows the water back. It rarely comes in right above the stain."
   - 9:00 "The old metal comes off." "It's loud for about an hour. Cats prefer the basement."
   - 11:00 "We make it rain." "One of us stands on the roof with a hose, one in the attic with a flashlight."
   - Noon "You get the bill." "It has the number on it that you said yes to."
3. **`testimonials`** with Dana's quote, large and without her house, which is on the home page. The review whose `service` is this slug, or none.
4. **`questions`** "Before you ring"
   - "Could it be a pipe instead?" "It could. If the ring grows when it's dry outside, ring a plumber. If it grows after rain, ring us."
   - "Can I just paint over it?" "Painting over it won't help. We've all tried. Fix the leak, let it dry for two weeks, then use a primer that blocks stains."
   - "What if it turns out to be more?" "We stop, show you a photo and give you a new number. Nothing goes on without your yes."
   - "Will the insurance pay?" "Sometimes for a storm, hardly ever for age. You get photos and a page about what we found, and they decide."
5. **`feature-grid`** without a photo, three across: "Or was it something else?" with the next three `onHome` services.

The other three pages have the same shape with less on them:

| Slug, photo                  | h1 and intro                                                                                                                          | Steps                                                                                                                                                                                    | Questions                                                                                             |
| ---------------------------- | ------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------- |
| `wind-damage`, `roof-worn`   | "Shingles on the lawn". "Photograph the lawn and the roof from the ground. Most of it is patched the same week."                      | "How we patch it": "We count what's missing.", "We find the nearest match." ("A new shingle looks new for a summer."), "We press down the neighbors." ("Wind lifts more than it takes.") | "Do I keep the pieces?" "Yes, one whole one. It tells us the make."                                   |
| `inspection`, `house-dormer` | "Grit in the gutter after rain". "That's the coating washing off old shingles. An hour up there tells you how many winters are left." | "What we look at": "The shingles.", "The metal.", "The attic." ("Bring us a flashlight and an apology for the boxes.")                                                                   | "What if it's fine?" "Then you've paid $95 to hear it, and we'll see you in five years."              |
| `tarp`, `attic-daylight`     | "Daylight through the attic boards". "Put a bucket under it and call. There are tarps on the truck."                                  | "Tonight": "We tie it down." ("If the wind is over 30 miles an hour, we come when it drops."), "We come back in daylight.", "The tarp comes off."                                        | "Does it cost extra at night?" "No. It's $240 at three in the afternoon and at three in the morning." |

Each has three questions; the table shows the first. "How soon can somebody be here tonight?" on the tarp page is marked `promise: true`, like the price at night. The build lists every promise until the owner agrees and the mark is gone.

No photo is on two pages.

Titles and descriptions follow the first one: what was seen and the price in the title, what the trade calls it in the description. An unknown slug gives the 404 (`dynamicParams = false`).

**At 375:** photo first, then the h1. The header has a call button until it is scrolled away, and by then the ones in the hero are there.

### About, `/about`

**Title** "Josie, Wes, Dean and a dog | Thackle Roofing". **Description** "Two trucks and a yard at 14 Mill Road, Marrow Creek. Josie Thackle takes the calls and climbs the ladder."

1. **`story`**, the h1. "Josie's dad kept hay in this yard. She keeps shingles in it." Photo `roofer-orange-wall`, 4:5.
   - "She learned on their own barn, which leaked for a whole winter because she'd nailed the flashing upside down. She still tells people about it, usually from the top of their ladder."
   - "There are two trucks now. If you ring, you get Josie. If she's on a roof, you get the wind and then Josie."
   - The people as a list: name, then job.
2. **`feature-grid`** without a photo, three across: "Things we don't do"
   - "Knock on doors after a storm." "If a stranger says your roof is ruined, ask him to wait. Then ring anybody else."
   - "Start without a number." "You'd be surprised how many roofs begin with 'we'll see'."
   - "Leave nails in the grass." "The magnet goes round twice. Three times if you have a dog."

No row of portraits: there are no honest photos of these people, and a stranger's face with a made-up name is the thing to avoid. A client with real photos uses `team-grid` here.

**At 375:** the h1 first, then the photo at 4:3, then the text. It is the only page that ends without a call to ring, because `call-bar` and the footer are there anyway.

### Contact, `/contact`

**Title** "Ring Josie or send a photo | Thackle Roofing". **Description** "(541) 555-0142, Monday to Friday 7 to 5, and Josie's kitchen after that. Marrow Creek, Tilden, Upper Sawyer, Halfway and Pine Fork."

1. **`contact-strip`**, tone `dark`, h2: the line of the hour, the number, the email. First, because ringing is faster than a form.
2. **`contact-map`**, the h1. "Where's the roof?" The five towns, the map and the details from its demo. The drawing from that demo becomes `components/site/town-map.tsx`, which takes `places` and draws their roads. Hills and creek are the same for every business. Without a map or a position for every town, the names of the towns stand in its place, because a guessed position is a made-up fact.

`request-form.tsx` passes every word with a name in it, so none of the section's defaults show. After sending, by the hour:

- Before 4 on a workday: "Josie will ring (541) 555-0177 before 5." The number is written the way the business writes its own.
- Any other time: "Josie will ring (541) 555-0177 tomorrow before 9.", or "on Monday before 9."
- Failed: "That didn't send. Ring (541) 555-0142 instead, your number is still here."

Under the button, in the `note` of `contact-map`: "We use your number to ring you about the roof. That's all." with the privacy link when there is one.

**Where it goes.** `send-request.ts` is a server action. It checks the number and the town again, then posts the form to `REQUEST_URL`, an address that any email or form service can give. Without it, development prints the request and says it was sent. **In production it fails**, and the visitor sees the number to ring. A form that thanks people and loses their message is worse than none.

**Without scripts** the form posts to `app/contact/send/route.ts`, which calls the same `sendRequest` and leads to `/contact/sent` or `/contact/not-sent`. A server action can't do that, because `contact-map` takes an address.

**The photo.** A phone takes pictures of 3 to 12 MB, and a server action takes 1 MB. `request-form.tsx` redraws the photo at 1600 wide as JPEG before sending. When the browser can't open the file, the request goes without it and the answer says so: "The photo didn't make it, but your number did."

**At 375:** the strip, then town, line, map, number, photo, button. `call-bar` has only the call button here, and it hides while a field has focus.

**404:** "This page blew off." "The number still works: (541) 555-0142." with links home and to the prices.

## 4. Five new sections

Each is a normal section with `meta.ts`, `demo.tsx`, `usage.tsx`, a preview at three widths and a place in the list. The rules "For all of them" in design.md apply. The demos are Thackle.

#### 30. `call-bar`, in Contact

The number at the thumb. On a phone it takes over when the header is gone, and it never covers the end of the page.

- **375:** fixed to the bottom, full width, `background` with a line above it, 64 high plus the phone's safe area. "Call Josie" fills the row, "Send a photo" beside it as an outline button. Both 48 high.
- **1440:** not there. Below `lg` only.
- **Uses:** `getButtonClass`.
- **Remember it by:** it says who you'll ring, not "Call now".
- **Motion:** slides up 64 in 200ms, leaves in 150. Reduced motion fades. No bounce, no pulse, nothing that asks to be noticed.
- **States:** hidden at the top, shown after `after` pixels, one or two actions, a field has focus (hidden, the keyboard needs the room), no script (hidden, the header has the number).
- **Options:** `after` slider 0 to 800, `secondAction` switch.
- **Props:** `call { label, href }`, `action { label, href }`, `after` (480), `label` for screen readers, `linkComponent`.
- **Watch:** it adds its own height under the page, so the last line of the footer can be read. While hidden it is `inert`.

#### 31. `steps`, in Cards

Things in a real order. With times it is the plan for a day, without them it is what to do while you wait. One section, because both are an ordered list with a heading.

- **375:** heading, photo if there is one, then one column. A step is its time or number at 14 in `muted-foreground`, title at 20, text. 32 between them, no lines, no dots, no rail.
- **1440:** heading on columns 1 to 4, staying in view, with the photo under it at 4:3. Steps on 6 to 12: the time or number at 24 in a column of its own, title and text beside it. Rows are parted by a full-width line.
- **Uses:** nothing. An `<ol>`.
- **Remember it by:** the times. "11:00, we make it rain."
- **States:** two to seven steps, with times, with numbers, neither, without a photo, long titles.
- **Options:** `marker` time/number/none, `tone` plain/muted, `image` switch.
- **Props:** `title`, `description`, `items [{ when, title, text }]`, `image`, `marker`, `tone`.
- **Watch:** numbers only for something you do in order. On this site only "Before we get there" has them. The service pages show times or nothing, and "From your call to the last nail" nothing.

#### 32. `price-list`, in Cards

What it costs, as a list you can read down. For anyone who sells work, not packages: roofers, cleaners, vets, barbers.

- **375:** group headings at 24. A row is name at 18 and 600, text, then "From $380" and "One morning" on one line. The row is one link, at least 64 high.
- **1440:** group heading on columns 1 to 3, its rows on 5 to 12: name and text on the left, price at 24 in tabular figures and the time under it at the right edge. Lines between rows, 64 between groups.
- **Uses:** nothing.
- **Remember it by:** the prices line up. Nobody has to ask.
- **States:** one to five groups, no price ("Ask us", from `emptyPrice`), a fixed price, a row without a link (no hover, no pointer), `note` under a group, hover (the row's ground goes `muted` and sticks out 16 on both sides).
- **Options:** `showText` switch, `showTime` switch, `rowLines` switch.
- **Props:** `title`, `description`, `groups [{ title, note, items [{ name, text, price, from, detail, href }] }]`, `currency`, `locale`, `fromLabel`, `emptyPrice`, `linkComponent`.

#### 33. `story`, in Cards

A few paragraphs beside one tall photo, set to be read. Every site has one page where somebody says who they are.

- **375:** heading at 36, photo 4:3, text at 18, then the names.
- **1440:** heading at 60 on columns 1 to 7 over two or three lines. Text under it on 1 to 6 at 20, line height 32. Photo 4:5 on 8 to 12, its top level with the heading. The names under the text in two columns, name at 600, job after it.
- **Uses:** nothing.
- **Remember it by:** the heading is the first sentence of the story, not "About us".
- **States:** no photo (text on 1 to 8), no list, one to five paragraphs, photo on the other side.
- **Options:** `imageSide` end/start, `list` switch, `lead` switch (the first paragraph one size larger).
- **Props:** `title`, `paragraphs`, `image`, `list [{ name, text }]`, `listLabel`, `imageSide`, `lead`.

#### 34. `questions`, in Contact

What people ask before they ring, with the answers one tap away.

- **375:** heading, then rows of at least 56. A plus at the end turns 45 degrees when open.
- **1440:** heading on columns 1 to 4, questions on 6 to 12 at 20. Answers at 16, 60 characters wide at most.
- **Uses:** `<details>` and `<summary>`, so it works without a script and "find on page" opens the right one.
- **Remember it by:** the first one is open, so you see that the answers are short.
- **Motion:** the plus turns in 200ms, the answer fades in 150. Height isn't animated.
- **States:** first open, all closed, several open at once, one question (always open, no plus), an answer with a link in it.
- **Options:** `firstOpen` switch, `tone` plain/muted.
- **Props:** `title`, `description`, `items [{ question, answer }]`, `firstOpen`, `tone`.

**Looked at and left out:** a before and after section (`before-after-card` does it, but no honest pair of photos exists), a quote calculator (nobody can price a roof from a slider), a map service (the drawing works without a key).

## 5. Search engines and phones

### On every page

- `<title>`, a description, a canonical address and Open Graph tags in the first HTML, from `getMetadata(business, page)` in `site.ts`. `metadataBase` is `business.url`.
- One `<h1>`. Titles are about 60 characters, descriptions 70 to 160. A test counts them.
- `opengraph-image.tsx`: the home headline and the name on `look.share`, 1200 by 630. `icon.tsx`: the first letter in the same colours.
- `sitemap.xml` lists the four fixed pages and every service with a page. `robots.txt` allows everything and names the sitemap. `llms.txt` has the business in a paragraph, then the pages with one line each, then phone, hours and towns.

### Business data

One JSON-LD block in the layout, with `<` replaced by `\u003c`:

| Field                           | From                                          |
| ------------------------------- | --------------------------------------------- |
| `@type`, `@id`                  | `schemaType`, and `url` + `/#business`        |
| `name`, `url`, `email`, `image` | The same fields. `image` is the hero photo    |
| `telephone`                     | From `phone.href`, with country code          |
| `address`                       | A `PostalAddress` with all parts              |
| `openingHoursSpecification`     | `hours`, as `07:00`. Closed days are left out |
| `areaServed`                    | The towns, as `City`                          |
| `geo`, `sameAs`                 | Only when given                               |

A service page adds a `Service` with its name, summary, the towns and the `@id` of the business as `provider`. No price in it, because "from" isn't an offer.

**Not in it:** `FAQPage`, and `review` or `aggregateRating`, whether the reviews are made up or real. Google doesn't show stars for reviews that a business publishes about itself on its own site ([Google's rules](https://developers.google.com/search/docs/appearance/structured-data/review-snippet)), and invented ones break its rules. `site.ts` has no code that turns a review into search data, and a test fails if the HTML of any page has either word.

### Keeping made-up things off a live site

1. **Every review says where it comes from.** `source` is required, so the file doesn't compile without it.
2. **Made-up reviews aren't in a production build.** Pages only read `getReviews(business)`, which drops `"made-up"` when `NODE_ENV` is `production`. The section closes up, and a service page goes from the steps to the questions. There is no setting to turn them back on. Magpie's preview is a production build too, so it passes them in as `demoReviews`, a prop that no installed page file has.
3. **The build says what is left.** `getLeftovers(business)` returns sentences with the place of each, and a build prints them once:
   - a phone number with 555-01 or a British one for films (01632 960, 07700 900, 020 7946 0, 0808 157 0), an address that ends in `.example`, the postal code `00000`
   - a photo from `images.unsplash.com`
   - a review with `"made-up"`
   - a full name or address of an example, such as "Josie Thackle" or "14 Mill Road". Single names, towns and streets are only listed, because a client can really be called Nora
   - a position, road or footer line that is drawn for an example
   - the hour the form promises, until `ringBack` is set
   - a word of the example's trade, and an example's name in the site's other files
   - no `license` (`false` when none is needed), no `privacyHref`, no `REQUEST_URL`
4. **With leftovers, the site is `noindex`** on every page. It still builds, so the client can look at it. Not `robots.txt`: a page that can't be read can't say `noindex` either. The missing license, privacy page and `REQUEST_URL` are printed but don't cause it, because not every trade needs the first, and the form already fails safely.

**The form**

- Only 200 to 299 and 303 count as sent. Any other redirect loses the form or takes it to another host, so it isn't followed. The log says where it pointed, without the visitor's data.
- `read-form.ts` stops at 26 MB, before reading when the size is known.
- `trap.ts` names a hidden field for bots. When it is filled, nothing is sent and the answer is "That didn't send", because a password manager can fill it in for a real customer. There is no rate limit: the service behind `REQUEST_URL` has to have one.

**Built like this:** `lib/launch.ts` has the shared functions. They take the `Site` part of a business, so the hotel can use them. `lib/find-leftovers.ts` looks for made-up things and prints the list, and knows nothing about a business, so an app can use it. `lib/leftovers.ts` has the names of both examples and what only this trade needs, `lib/pages.ts` the pages. `app/robots.ts` prints the list, because a build makes that file once and the layout many times.

### Phones and speed

- Checked at 320, 375 and 390 wide. No sideways scroll. Fields are 16px or larger, so iPhones don't zoom.
- `call-bar` keeps clear of the home bar (`viewport-fit: cover` and the safe area).
- All pages are built ahead. Only the hour depends on now, and `use-now.ts` fills it in with `useSyncExternalStore`: null in the first HTML, then the time in `timeZone`, again every minute. Reading the clock on the server would freeze the hour of the build into the page.
- The hero photo loads at once, all others when needed. One font family, two at most.
- Light or dark follows the phone. Installed components read the class `dark`, so the layout has a short script before the first paint that sets the class and `color-scheme`.
- Aim for, on a phone in Lighthouse against a production build: performance 90, accessibility 100, SEO 100. SEO can only be 100 with no leftovers, so the test runs with a clean test business.

### For Rohan, per client

After launch: Search Console and Bing Webmaster Tools need his accounts, the sitemap is ready for both. The bucket advice on the home page should be read by the client before it goes live. It is their name under it.

## 6. A second business

Five things change, in this order. The first two do most of the work.

| What                | Where                                   | Why it changes the look                                         |
| ------------------- | --------------------------------------- | --------------------------------------------------------------- |
| Photos              | `business.ts`                           | Half of the first screen is photo. Another trade, another light |
| Words               | `business.ts`                           | "The rain found a way in" can't be said by a plumber            |
| Colours and corners | One command that adds a theme           | Ground, button, corners and shadow                              |
| Font                | `lib/fonts.ts`, one import and one line | Headline and prices                                             |
| Structure           | `look` in `business.ts`                 | Another hero, another order, another line in the footer         |

**A theme** is `src/themes/<name>.css` in the same form as `default.css`, served as `/r/theme-<name>.json` (`registry:theme`). `npx shadcn@latest add` of such an item replaces the colours in a finished project. That was tried too. `readTheme` takes a file name for it.

### Wrenlow Plumbing, to prove it

Made up, in Coldwater Flat. A web search on 2026-12-26 found no plumber called that. Owner: Nora Wrenlow. (406) 555-0163, `nora@wrenlow.example`, `Plumber`, `America/Denver`, Monday to Saturday 8 to 6.

- **Voice:** the calm person on the phone. Tells you what to turn and which way.
- **Hero:** "There's water where there shouldn't be." "Turn the valve by the meter clockwise until it stops. Then ring Nora."
- **Before we get there:** "Find the meter.", "Turn the valve clockwise.", "Open the lowest tap." ("What's in the pipes comes out there, not through the ceiling."), "Turn off the water heater." ("At the breaker, or the gas knob to pilot.")
- **Spotted:** "The toilet runs at night", "The pressure drops when somebody showers", "The water heater knocks", "A wet patch that never dries".
- **Things we don't do:** "Charge for the drive.", "Say 'while we're here'.", "Leave the water off overnight."

|                            | Thackle                            | Wrenlow                                |
| -------------------------- | ---------------------------------- | -------------------------------------- |
| `look.hero`                | `headline`, photo as a wide strip  | `split`, photo off the right edge      |
| `look.homeOrder`           | firstAid, spotted, reviews, answer | spotted, answer, firstAid, reviews     |
| `linksAlign`, `reviewSide` | start, end                         | end, start                             |
| `footerLine`               | A roof                             | A pipe with a tap, see below           |
| `footerTone`               | dark                               | tinted, see below                      |
| Ground, button             | Cream, teal                        | Pale grey-green, brick                 |
| Corners                    | 6                                  | 12                                     |
| Font                       | Bricolage Grotesque                | Figtree for text, Archivo for headings |
| Photos                     | Sky and daylight, wide             | Indoors, close, copper and brass       |

**Theme `brick`** as `light-dark()` pairs. Measured on background, card, muted and secondary in both modes: text 4.9:1 or more, field border 3.1:1, focus ring 4.7:1. `input` was #7d8a82 and #6f8277, which missed 3:1 on `secondary`:

| Token                                             | Light   | Dark    |     | Token                  | Light   | Dark    |
| ------------------------------------------------- | ------- | ------- | --- | ---------------------- | ------- | ------- |
| background                                        | #f7f8f6 | #121a16 |     | muted                  | #ecf0eb | #202c26 |
| foreground (and all other -foreground not listed) | #17211c | #eef3ee |     | muted-foreground       | #526058 | #a5b5ab |
| card                                              | #ffffff | #1a2520 |     | accent                 | #f6e3da | #43291f |
| popover                                           | #ffffff | #24322b |     | destructive            | #a5231c | #ff9086 |
| primary                                           | #9c3417 | #f0916d |     | destructive-foreground | #fffafa | #2e0b08 |
| primary-foreground                                | #fffaf7 | #26100a |     | border                 | #cdd6ce | #34453c |
| secondary                                         | #dfe6df | #2c3c34 |     | input                  | #758279 | #768a7e |
| radius                                            | 0.75rem |         |     | ring                   | #185ec8 | #7ab8ff |

Primary and destructive are both reds here. That is allowed because errors are always said in words.

**Photos for Wrenlow**, all in [photos.md](photos.md): `copper-wall` (4:5, hero), `tap-drip` (4:5), `thread-cutters`, `copper-heater`, `kitchen-tap`, `bathroom-brass`, `cellar-pipes` and `van-brick` (4:3 each). No faces. On a phone the hero takes `phoneShape="4:3"`, or the Call button is below the first screen of a small one.

**The footer** was planned as `plain`. In dark mode both footers were then pale letters on nearly black. `tinted` puts it on `accent`: pale clay by day, deep brown at night.

**The order of the grounds:** the answer strip is `dark` on Wrenlow's home page, because `muted` would run into the steps after it.

**The pipe** rests on the letters, steps over the "l" and has a tap on it: `M6 126H296a26 26 0 0 1 26 26 26 26 0 0 0 26 26H704a26 26 0 0 0 26-26V146a26 26 0 0 1 26-26H842a26 26 0 0 1 26 26v6a26 26 0 0 0 26 26H1274M526 178V128M484 128H568`. It only fits "Wrenlow" in Archivo 800, so another name needs its own drawing or none.

A cleaner works the same way with `HomeAndConstructionBusiness`. There `firstAid` becomes "Before we come" and the map stays.

**Test for "not a copy":** put both home pages side by side at 1440 and at 375, in grey. If the first two screens have the same shape, change `look` before the colours.

## 7. Build order

One developer, in this order. The sections of the first batch are useful even if the template waits.

| Batch                    | What                                                                                          | Done when                                                                                                                                                                                            |
| ------------------------ | --------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1. Sections              | `steps`, `price-list`, `story`, `questions`, `call-bar`                                       | Each passes the checks at the end of section 4 in design.md, installs alone into an empty app, and has stills                                                                                        |
| 2. Two pages, whole path | The type, `site.ts`, `site-frame.tsx`, home and contact, the preview route, the registry item | The `init` command makes a site in a new folder and `npm run build` passes. Home and contact can be clicked through in Magpie. The form says sent, failed and "tomorrow before 9" at the right hours |
| 3. The other pages       | Services, four service pages, about, 404. The template page in the gallery with its tiles     | Every link leads somewhere. An unknown service gives the 404. All pages work at 320 to 1920, in both modes, by keyboard and with reduced motion                                                      |
| 4. Search and safety     | Metadata, business data, sitemap, robots, llms.txt, share picture, icon, reviews, leftovers   | The tests from section 5 pass. Google's Rich Results Test reads the business without errors. A production build of the fresh install has no review in its HTML, says `noindex` and prints the list   |
| 5. Wrenlow               | `demos/wrenlow.ts`, eight photos, theme `brick`, fonts, the switch in the gallery             | No word of Thackle in Wrenlow's HTML, and the grey test above passes                                                                                                                                 |
| 6. An agent tries it     | A fresh agent gets the link and the facts of an invented cleaner, nothing else                | It has a site that builds, without asking. What it stumbled over goes into the markdown page                                                                                                         |

**One automatic test** stays after that: install into a temporary folder from a local Magpie, build, and look for the five pages. Slow, so it runs with its own command and not with `npm test`.
