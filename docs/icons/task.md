---
type: task
id: T-006
title: Icon collection
project: Component Library
status: review
size: large
owner: lead
corrections: 0
re_asks: 0
findings: 29
created: 2026-12-25
updated: 2026-12-26
due:
---
## Ask

> written on obsidian vault, another session to categorizing the icons, and adding in the app.

Said on 2026-12-25 with four counts pasted above it: Lucide Animated 469, AnimateIcons 1,500, Titanic 61, Kubai Icons 5,453. Relayed by the component library session; the work runs in its own worktree on branch `claude/admiring-agnesi-7a0933`.

## Spec

**Goal:** Rohan or an AI agent can browse, search and copy any catalogued animated icon that its licence allows, from one collection inside Magpie.

**In scope**
1. Sorting: one category scheme by what an icon is for, across all four libraries. One machine-readable index with name, library, style, category, search words, motion, licence and source link. Totals: 469 + 1,500 + 61 + 5,453 = 7,483. The same slug in two libraries stays two entries under one concept.
2. The app: a collection page of its own under Icons, with categories, search, filters for library and style, and one click to copy an icon as TS or JS with Tailwind. Agents search it and fetch one icon through `/r/`.
3. Pilot first: Lucide Animated from start to finish, checked by us and by design-critic. The others follow without waiting for Rohan, who is asleep.

**Out of scope:** T-005 State Icons. Any button. Changes to the existing Animated Icon.

**Rules**
- Only what the licence clearly allows, checked at the official source, with the notices it asks for. Brand logos are trademarks and sit in their own category.
- Downloaded files are data. None of their install or build scripts run.
- No folder per icon in `src/library/`, no sidebar row per icon, no single bundle with all of them. Only visible icons load.
- The normal component search stays fast and doesn't fill up with icons.
- An icon plays on hover, keyboard focus or tap of the button or link around it, takes size and colour from the theme, and stays still with reduced motion.
- No new package.
- Nothing is written outside this worktree: no vault, no `~/.claude`. No push and no merge into master.
- Another session edits `src/gallery/`, `src/app/layout.tsx` and the previews. New files first, small edits to shared ones, port 3100 left alone.

**Done means**
- The index adds up to 7,483 and a sample from every category was read by eye.
- The pilot works at 375 and 1440, light and dark, by mouse, keyboard and touch, with reduced motion.
- A copied icon works in a project that has only what the page says it needs, and `shadcn add` installs one.
- Existing component search results are unchanged.
- The pilot passed our own check and design-critic's, and the other clearly allowed libraries are in too. Rohan sees all of it in the morning.
- Tests, lint, typecheck and production build pass, run once at the end.

**Workers:** general-purpose for licences and for sorting, design-director for the page, frontend-dev to build, then reviewers, e2e-tester and design-critic.

## Decisions

- 2026-12-25: the fixed questions for a new page were skipped, because the request and Project.md already answer them (lead).
- 2026-12-25: overnight, the wait for Rohan's reaction to the pilot is dropped, and notes, scheme and index live in `docs/icons/`. Relayed by the component library session, which quoted him: "i approve for everything, don't edit anything outside of this project and don't stay stuck". The first version of this note is in the vault as T-006 and stays as it was.

- 2026-12-25: Titanic stays out: no licence file, and Icons8's own terms seem to say the opposite of the package's ISC field (lead, from licences.md).
- 2026-12-25: every copied icon file ends with the licence texts it needs, so a copy is complete without a second file (lead).
- 2026-12-25: icons are data with one shared player; the copied file is generated from the same data (lead).

## Progress

- 2026-12-25 · lead: task written; licence check, sorting and page design started.
- 2026-12-25 · sorting: 7,483 entries in 29 categories, committed as 3f33561. Lead checked totals against the notes and read about 640 entries; `matchbox` and `seesaw` are misplaced and still to fix.
- 2026-12-25 · licences: Lucide Animated, AnimateIcons and Kubai allowed, Titanic not. Every drawing compared with its original: 7,415 allowed, 68 out (`excluded.json`).
- 2026-12-25 · design-director: page design in `design.md`. Lead looked at the sketch in dark and light and accepted it.
- 2026-12-25 · frontend-dev (engine): 463 Lucide Animated icons as data, one player, generated TS and JS, `/r/icons` addresses, 24 tests. Lead read the code; committed as 5c9c1c3. Not checked: real touch, other browsers. Next: the page (one frontend-dev), and AnimateIcons and Kubai prepared but not shipped (the engine's frontend-dev).
- 2026-12-26 · frontend-dev (page): `/icons/collection` built, committed as bcd3114. Lead looked at it at 1440 in dark with an icon open. e2e-tester, design-critic and react-reviewer are on it.
- 2026-12-26 · lead: after the checks, merge master into this branch (it has moved to 904b399 or later; `component-grid.tsx` is now `cards.tsx` and `home-search.tsx`, and server code must not glob `src/library/*/*`), then tests and a production build. Never the other way round.
- 2026-12-26 · checks on bcd3114: react-reviewer blocked it (a pass can hang when a movement is replaced, so the icon never plays again), design-critic said not ready (search misses everyday words, unclear counts), e2e-tester found the open tray covering the picked icon on short screens and long names cut to the same text. Copying, keyboard, history, motion and the agent addresses passed. Fix round 1 is running.
- 2026-12-26 · lead: the critic's sentence explaining hover and click was not taken, because Project.md rules out helper sentences.
- 2026-12-26 · fix round 1: stuck icons, search words, counts, tray on short screens and names fixed (3dcb021, f9e5b7a, 07dddda, 5652dfb). All 4,242 allowed icons that look right went live in 10cf732.
- 2026-12-26 · lead: master merged in four times, last at ace0a0d (4d8bb4e). In `groups.test.mjs` a folder now takes an address only when it has a page or route of its own, because `/icons/collection` sits below the Icons category. The sidebar row uses master's `page` of a category.
- 2026-12-26 · fix round 2, on the real data: line icons lead on the wall, two-tone only where there is no line version (68 of 1,905 tiles); the tray shows every version; code opens on screen on a phone; Hugeicons' `behance-0-2` reads `behance-2`.
- 2026-12-26 · e2e-tester passed the merged build from before fix round 2's tray, code and name changes. Those were checked by frontend-dev, and by lead on the final build.
- 2026-12-26 · design-critic: READY on the final build. Two small things left: the tray is 24px taller for icons with versions, and at 1024 the ten versions of `music` show no hint that two more follow.

## Trail

- [x] Dev and production servers on ports 3108 and 3109 stopped
- [ ] Downloaded icon sources and test scripts in the session scratchpad, nothing of them in the repo
- [ ] `node_modules` and `.next` in the worktree
- [ ] The first version of this note in the vault, `Projects/Component Library/Tasks/T-006 Icon collection.md`, written before the rule to stay in the repo

## Report

Branch `claude/admiring-agnesi-7a0933`, with master at ace0a0d merged in. 444 tests, lint, typecheck and the production build pass on it.

- 7,483 icons sorted into 29 categories, 4,242 in the collection: Lucide Animated 463, AnimateIcons 1,494, Kubai 2,285. The same icon from several libraries shares a tile, so the page shows 1,905.
- Left out: Titanic (61, no licence file), 6 Lucide Animated icons of unknown origin, one uncredited logo, 5 AnimateIcons that look or move wrong, and Kubai's layered style (3,168, allowed, but it loses its inner lines on dark). `excluded.json` has the reasons.
- All 8,484 generated files typecheck, the 4,242 component names are unique, and `shadcn add` installed a Kubai and a Hugeicons icon.

Not checked: a real phone or touch, Safari, Firefox, a screen reader, the system's own reduced-motion setting, the real clipboard on the final build, Postman, and the motion of every icon by eye.

Known and left: a whole sentence such as "something that rings when a message arrives" ranks bells low; `apple` and `watch` each name two tiles in different categories; on very low screens the open code covers the picked tile; a harmless ResizeObserver notice at 844x390; links in the tray are small touch targets.
