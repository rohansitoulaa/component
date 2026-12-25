# Magpie

A React component library with a gallery site. Next.js, TypeScript and Tailwind CSS v4.

## Run it

Needs Node 20.9 or newer.

```bash
npm install
npm run dev -- -p 3100
npm run lint
npm run typecheck
npm test
npm run previews
npm run fonts
npm run build
```

`npm run previews` makes the pictures of the page sections and templates. It needs Node 22 or newer, Chrome, and the site running on port 3100, or at `NEXT_PUBLIC_SITE_URL`. Add names to make those again: `npm run previews -- hero-photo`.

`npm run fonts` prepares the fonts in `src/fonts/` for the site. It needs Node 22.18 or newer and Chrome.

`npm test` checks the search and the badges, and needs Node 22.18 or newer.

## Add a component

Make a folder in `src/library/`. Its name is the component's name everywhere: the page address, the install address and the file people get.

| File         | What it holds                                                                          |
| ------------ | -------------------------------------------------------------------------------------- |
| `<name>.tsx` | The component, in one file. This is what gets copied and installed                     |
| `meta.ts`    | Title, description, category, tags, when to use it, version, dates and options         |
| `demo.tsx`   | The live preview. Its default export receives the option values as props               |
| `usage.tsx`  | A short, real example. It imports from `./<name>` and is shown with the installed path |

The sidebar, home grid, search, component page and installer all read these folders, so there is no list to update. The categories are Buttons, Inputs, Cards, Popups, Navigation, Data, Status, Sections, Icons, Text, Transitions and Effects. Effects wrap anything: a button, a card, a picture or a page section. Buttons has the sub-categories Animated, Toggle and Switch, and Sections has Header, Hero, Cards, Contact, Footer, Ecommerce, App and Profile. A button that isn't a toggle or a switch goes in Animated, and tags such as glow or liquid make it findable. `src/registry/groups.ts` holds the order: Button and Icon Button first, the rest by title.

The home page shows one row of each category except Fonts, because every visitor would download those fonts. `featured` in `groups.ts` picks what is in it, and a category without picks shows its first four. The rest is on the category's own page, such as `/buttons`. A new category gets both by itself.

Search tests go in `src/registry/`, one file per category, named `*.test.mjs`. `library.mjs` there gives them the entries and a `find` function.

A section is a whole part of a page, such as a header or a footer. What is different about it:

- `preview: "page"` in `meta.ts` shows it on a page of its own, `/preview/<name>`, where its breakpoints follow the window. Add `height: "screen"` when it needs a real window height, as sticky headers and heroes do, and `frame: "phone"` when it only shows on a phone.
- It can import other components, as `@/library/<name>/<name>`. They are installed with it, and it goes to `components/sections/`.
- Its tile shows a still picture. Run `npm run previews` after adding or changing a section, and commit what it writes: the pictures in `public/previews/` and `src/registry/pictures.json`, which also holds how tall each section is, so its page doesn't move while the preview loads. It makes only what is missing or changed. When a section is best shown opened, or halfway through its movement, say so in `scrolls`, `clicks` or `moments` in `scripts/previews.mjs`. Until then the tile shows the title.
- Photos come from `src/lib/photos.ts` and are credited in `docs/photos.md`. They stay in the demo and are never installed.

While `npm run dev` is running, the first request for a new component's `/r/` address can answer 404. The next one works.

Rules the pages rely on:

- Export a function named after the folder (`hold-button` is `HoldButton`) and an interface named `HoldButtonProps`. The props table comes from that interface, its comments and the defaults in the function.
- Keep all four files. Without `meta.ts` the folder is left out, and without one of the others the build stops.
- Import only `react`, npm packages listed in `package.json`, and `@/lib/utils`. Only a section can import other components.
- Put keyframes in a `<style href="<name>" precedence="component">` inside the component, so they travel with it.
- Write `duration-(--duration) ease-(--ease)` on transitions, because other projects don't have this site's defaults.
- Give every component `options`, two to five that change how it looks or moves. Each key is a prop name, and the defaults give the component's normal look. Colour and corner radius are added by themselves when the component uses them.
- Animate only `translate`, `rotate`, `scale` or `opacity` in an endless loop. One loop that repaints slows down every other one on the page.

When you change a component, raise `version` and `updated`. New shows for the first 2 days, whatever the version. After that, Updated shows for 2 days after each new version. Both are counted from the viewer's own date.

The JavaScript version is made from the TypeScript source when the page is built.

## Add a font

Add one file to `src/fonts/`, such as `lora.ts`, with the type in `src/registry/define-font.ts`. Its name is the font's name in lower case with hyphens, which is also its name at Fontsource. Check that the licence allows client work, and link to it. Then run `npm run fonts` and commit what it writes:

- `src/gallery/font-files.ts` downloads the font when the site is built, so visitors never ask Google for it. Only the font pages use this file. A page that imports it gets the styles of every font.
- `src/gallery/font-fallbacks.css` holds a stand-in of the same size for every weight, so nothing moves when the font arrives.
- `src/registry/font-sizes.json` holds the size of each file.

The sidebar, `/fonts`, the font's page, search, `llms.txt` and the installer read the folder. Fonts are Google Fonts, upright only. In the registry their names start with `font-`: `/r/font-lora.json` and `/r/font-lora.md`. A search shows fonts when it asks for one, such as "handwritten font" or "serif", and leaves the order of the components as it is.

## Add a template

A template is a whole website. The plan is in [docs/templates.md](docs/templates.md).

- `src/templates/<name>/install/` has the files as they are installed. The path is the target. Import sections from `@/library/...`, and other template files by a relative path.
- `src/templates/shared/` has what every template needs, imported as `@/templates/shared/lib/site` and installed as `@/lib/site`.
- `meta.ts` uses `defineTemplate`. `demos` are the businesses it is shown with, each with a theme from `src/themes/`, a clock and the paths that `preview.tsx` can show, at `/site/<name>`. The theme of the first one is installed. `work` is what the page for agents says to do.
- `kind: "app"`, `steps`, `questions` and `states` in `meta.ts` are for a template that isn't a website. See section 1 of docs/templates-dashboard.md.
- `preview.tsx` takes the props of `TemplatePreviewProps`, and shows the site's own 404 for a path it doesn't have.
- It is in the sidebar, on the home page and at `/templates/<name>`. Run `npm run previews` for its tiles, one for each business. The clock is stopped there, so it is the same at any hour.
- `/r/<name>.json` and `/r/<name>.md` follow from the folder.

## Install from another project

The project needs React 19.2, Tailwind CSS 4 and `npx shadcn@latest init`. The gallery must be running.

```bash
npx shadcn@latest add http://localhost:3100/r/hold-button.json
```

Theme values the project already has are kept. Missing ones are added.

To search by name, add the registry to the project's `components.json`:

```json
{ "registries": { "@magpie": "http://localhost:3100/r/{name}.json" } }
```

```bash
npx shadcn@latest search @magpie --query "hold to delete"
npx shadcn@latest add @magpie/hold-button
```

| Address                              | For                                                                 |
| ------------------------------------ | ------------------------------------------------------------------- |
| `/r/registry.json?q=&limit=&offset=` | Search. Returns 100 at most unless you set a limit, and 0 means all |
| `/r/<name>.json`                     | The installer                                                       |
| `/r/<name>.md`                       | An agent reading about one component                                |
| `/llms.txt`                          | An agent finding its way around                                     |

The site's name and the registry's name both come from `siteName` in `src/site.ts`. Set `NEXT_PUBLIC_SITE_URL` when the gallery runs anywhere other than port 3100. A build on a hosting service stops without it.

## Theme

The theme is one CSS file, `src/themes/default.css`, that sets the token values. `src/app/globals.css` turns the tokens into Tailwind classes, and components use only those classes.

The names are the standard shadcn ones. Each colour token has a class of the same name: `--card` gives `bg-card`, `--card-foreground` gives `text-card-foreground`.

| Token                      | Job                                                                                  |
| -------------------------- | ------------------------------------------------------------------------------------ |
| `background`, `foreground` | The page and its text                                                                |
| `card`, `popover`          | Raised surfaces and floating surfaces                                                |
| `primary`                  | The brand colour, for main actions                                                   |
| `secondary`                | Less important actions                                                               |
| `muted`                    | A quiet background. Quiet text is `muted-foreground`                                 |
| `accent`                   | The pale fill on hover. Not the brand colour                                         |
| `mark`                     | What nobody has dealt with yet, like a sheet of yellow paper. Nothing else           |
| `destructive`              | Delete and errors                                                                    |
| `border`, `input`          | Lines, and the border of a form field                                                |
| `ring`                     | Keyboard focus on buttons only. Never on inputs, whose border changes colour instead |
| `radius`                   | `rounded-sm` to `rounded-4xl`, all scaled from this one value                        |
| `shadow`, `font`           | `shadow-base`, `font-base`                                                           |
| `duration`, `ease`         | Applied by every `transition-*` class                                                |

`card`, `popover`, `primary`, `secondary`, `muted`, `accent` and `destructive` each have a `-foreground` token for the text on top of them.

Tailwind's own colours and shadows are turned off, so `bg-blue-500` or `shadow-lg` does nothing.

Colours are written `light-dark(<light>, <dark>)`. The installer reads the same file, so projects get the values it holds.

Every file in `src/themes/` is also at `/r/theme-<name>.json`. `npx shadcn@latest add` of it replaces the colours, corners and shadow of a project.

To add a second theme to this site, copy the file, change its selector from `:root` to `[data-theme="<id>"]`, import it after the default in `globals.css`, and set `data-theme` on `<html>`.

### Light and dark

The mode follows the CSS `color-scheme` property, and the app decides how to set it. This site uses `data-mode="light"` and `data-mode="dark"` (see `globals.css`). An app with a `.dark` class would use `.dark { color-scheme: dark; }`.

`light-dark()` needs Chrome 123, Firefox 120 or Safari 17.5. The `browserslist` in `package.json` stops the build from rewriting it for older browsers, because the rewritten version breaks a mode set on part of a page.

### Override a value at runtime

Components read the variables live, so an app can change one while running:

```js
document.documentElement.style.setProperty("--primary", workspace.color);
```

Set the matching `-foreground` too, so the text stays readable.
