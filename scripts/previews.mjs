/**
 * Takes the pictures of the page sections and templates for their tiles, and
 * measures how tall sections are, so a preview has its final height before it
 * has loaded.
 *
 *   npm run previews                  what is new or changed
 *   npm run previews -- hero-photo    these ones, changed or not
 *
 * The site has to be running. It uses the Chrome on this computer. Two runs
 * take turns, and with names it leaves the pictures of all others alone.
 */
import { createHash } from "node:crypto";
import { existsSync } from "node:fs";
import { mkdir, readdir, readFile, unlink, writeFile } from "node:fs/promises";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { format } from "prettier";
import { openChrome } from "./chrome.mjs";
import { takeTurn } from "./turn.mjs";
import "../src/registry/library.mjs";

const site = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3100";
const root = path.join(import.meta.dirname, "..");
const library = path.join(root, "src", "library");
const templates = path.join(root, "src", "templates");
const folder = path.join(root, "public", "previews");
const listFile = path.join(root, "src", "registry", "pictures.json");

/** Raise it when a change here makes the pictures different. */
const version = 2;
/**
 * 1200 wide is sharp in a tile on any screen. A section that nearly fills the
 * height has the page below it, and a shorter one is alone in its picture.
 */
const picture = { width: 1440, height: 900, scale: 1200 / 1440, quality: 82 };
const nearlyFull = 750;
/** For a section that isn't there on a computer, at the end of its page. */
const small = { ...picture, width: 640, height: 400, scale: 1200 / 640 };
const modes = ["light", "dark"];
/** The frames of the gallery. The same sizes are in section-preview.tsx. */
const frames = {
  phone: [375, 812],
  tablet: [768, 1024],
  desktop: [1440, 900],
};

/** How far the page is scrolled first, where the top doesn't show what it is. */
const scrolls = { "header-floating": 560 };

/** What is opened then, where the closed state doesn't show what it is. */
const clicks = {
  "header-mega": "button[aria-expanded]",
  "header-floating": "button[aria-haspopup]",
};

/**
 * What is caught while it moves, where the end doesn't show what it is: the
 * part that moves by itself, and when, as a share of its time.
 */
const moments = { "hero-motion": { part: ".hero-motion-sun", at: 0.4 } };

const wait = (time) => new Promise((resolve) => setTimeout(resolve, time));

async function read(file) {
  return (await readFile(file, "utf8")).replaceAll("\r\n", "\n");
}

const toHash = (parts) =>
  createHash("sha256").update(parts.join("\0")).digest("hex").slice(0, 12);

/** The sections, by the field in their meta.ts that puts them on a page. */
async function getSections() {
  const names = await readdir(library);
  const found = await Promise.all(
    names.map(async (name) => {
      const files = ["meta.ts", "demo.tsx", `${name}.tsx`];
      if (files.some((file) => !existsSync(path.join(library, name, file)))) {
        return [];
      }
      const meta = await read(path.join(library, name, "meta.ts"));
      if (!/^\s*preview: "page"/m.test(meta)) return [];
      return [
        {
          name,
          address: `/preview/${name}`,
          fillsScreen: /^\s*height: "screen"/m.test(meta),
          isSmall: /^\s*frame: "phone"/m.test(meta),
        },
      ];
    }),
  );
  return found.flat();
}

/**
 * The first page of each template, once for each business in it. It always shows
 * a full screen. The names are those of `getPictureName` in pictures.ts.
 */
async function getTemplates() {
  const names = await readdir(templates);
  const found = await Promise.all(
    names.map(async (template) => {
      const file = path.join(templates, template, "meta.ts");
      if (!existsSync(file)) return [];
      const { default: meta } = await import(pathToFileURL(file).href);
      return meta.demos.map(({ name, theme, now, pages }, index) => ({
        name: index === 0 ? template : `${template}-${name}`,
        address: `/site/${template}${pages[0].path === "/" ? "" : pages[0].path}?${new URLSearchParams({ demo: name, now })}`,
        template,
        theme,
      }));
    }),
  );
  return found.flat();
}

/** The code of a section and of every component in it. */
async function getCode({ name, template }) {
  const seen = new Set();
  const code = [];
  async function add(file) {
    if (seen.has(file)) return;
    seen.add(file);
    const text = await read(file);
    code.push(text);
    for (const [, used] of text.matchAll(/"@\/library\/([\w-]+)\/\1"/g)) {
      await add(path.join(library, used, `${used}.tsx`));
    }
  }
  if (template) {
    for (const place of [`${template}/install`, "shared"]) {
      const folder = path.join(templates, place, "components");
      for (const file of await readdir(folder, { recursive: true })) {
        if (file.endsWith(".tsx")) await add(path.join(folder, file));
      }
    }
    return code;
  }
  await add(path.join(library, name, `${name}.tsx`));
  await add(path.join(library, name, "demo.tsx"));
  return code;
}

/**
 * Changes when the section looks different. Its HTML shows a change in the
 * photos and sample products too, which the sections share.
 */
async function getState(section) {
  const { name, address, theme: themeName = "default" } = section;
  const response = await fetch(site + address);
  if (!response.ok) throw new Error(`${address} answers ${response.status}`);
  const html = await response.text();
  const start = html.indexOf("data-section");
  if (start === -1) throw new Error(`${address} shows no section`);
  const theme = await read(
    path.join(root, "src", "themes", `${themeName}.css`),
  );
  return toHash([
    String(version),
    html.slice(start, html.indexOf("<script", start)),
    theme,
    ...(await getCode(section)),
    ...(moments[name] ? [JSON.stringify(moments[name])] : []),
  ]);
}

/** Runs in the page: everything in view has loaded and stands still. */
async function settle() {
  while (!document.querySelector("[data-section]")?.firstElementChild) {
    await new Promise((resolve) => setTimeout(resolve, 50));
  }
  await document.fonts.ready;
  const inView = [...document.images].filter((image) => {
    const { top, width } = image.getBoundingClientRect();
    return width > 0 && top < innerHeight;
  });
  await Promise.all(
    inView.map((image) => {
      image.loading = "eager";
      return image.decode().catch(() => {});
    }),
  );
  await new Promise((resolve) => setTimeout(resolve, 400));
  const box = document.querySelector("[data-section]");
  return Math.ceil(box.getBoundingClientRect().height);
}

/** Runs in the page: waits until a part moves, and holds it at that moment. */
async function hold({ part, at }) {
  const end = performance.now() + 10_000;
  for (;;) {
    const [move] =
      document.querySelector(`[data-section] ${part}`)?.getAnimations() ?? [];
    if (move) {
      move.pause();
      move.currentTime = move.effect.getComputedTiming().endTime * at;
      return;
    }
    if (performance.now() > end) throw new Error(`${part} doesn't move`);
    await new Promise((resolve) => setTimeout(resolve, 20));
  }
}

async function openPage({ send }) {
  const { targetId } = await send("Target.createTarget", {
    url: "about:blank",
  });
  const { sessionId } = await send("Target.attachToTarget", {
    targetId,
    flatten: true,
  });
  const call = (method, params) => send(method, params, sessionId);
  await call("Page.enable");

  async function allowMotion(allowed) {
    const value = allowed ? "no-preference" : "reduce";
    await call("Emulation.setEmulatedMedia", {
      features: [{ name: "prefers-reduced-motion", value }],
    });
  }

  async function show([width, height], touch) {
    await call("Emulation.setTouchEmulationEnabled", { enabled: touch });
    await call("Emulation.setDeviceMetricsOverride", {
      width,
      height,
      deviceScaleFactor: 1,
      mobile: false,
    });
  }

  async function run(work, given) {
    const { result, exceptionDetails } = await call("Runtime.evaluate", {
      expression: `(${work})(${JSON.stringify(given) ?? ""})`,
      awaitPromise: true,
      returnByValue: true,
    });
    if (exceptionDetails) {
      throw new Error(exceptionDetails.exception?.description ?? "Page error");
    }
    return result.value;
  }

  async function open(url) {
    const { errorText, loaderId } = await call("Page.navigate", { url });
    if (errorText) throw new Error(`${url}: ${errorText}`);
    // The new page may not have taken over yet.
    for (;;) {
      const { frameTree } = await call("Page.getFrameTree");
      if (frameTree.frame.loaderId === loaderId) break;
      await wait(20);
    }
  }

  return { call, allowMotion, show, run, open };
}

/** At each size, with a mouse and with a finger, whose targets are larger. */
async function measure(page, { name, fillsScreen }) {
  const heights = { fine: {}, coarse: {} };
  await page.open(`${site}/preview/${name}`);
  for (const pointer of ["fine", "coarse"]) {
    for (const [size, frame] of Object.entries(frames)) {
      await page.show(frame, pointer === "coarse");
      const tall = await page.run(settle);
      heights[pointer][size] = fillsScreen ? Math.min(tall, frame[1]) : tall;
    }
  }
  return heights;
}

async function make(page, section) {
  const { name, address } = section;
  // Lines are drawn and nothing is halfway.
  await page.allowMotion(false);
  const heights = section.template ? undefined : await measure(page, section);
  const moment = moments[name];
  await page.allowMotion(Boolean(moment));

  const { width, height, scale, quality } = section.isSmall ? small : picture;
  await page.show([width, height], false);
  const files = {};
  for (const mode of modes) {
    await page.open(
      `${site}${address}${address.includes("?") ? "&" : "?"}mode=${mode}`,
    );
    if (moment) await page.run(hold, moment);
    const tall = await page.run(settle);
    const shown = !section.isSmall && tall < nearlyFull ? tall : height;
    const top = await page.run(
      (to) => {
        scrollTo(0, to);
        return scrollY;
      },
      scrolls[name] ?? (section.isSmall ? tall : 0),
    );
    if (top > 0) await page.run(settle);
    if (clicks[name]) {
      await page.run(
        (target) => document.querySelector(target).click(),
        `[data-section] ${clicks[name]}`,
      );
      await page.run(settle);
    }
    // The button of the dev server.
    await page.run(() => document.querySelector("nextjs-portal")?.remove());
    const { data } = await page.call("Page.captureScreenshot", {
      format: "webp",
      quality,
      clip: { x: 0, y: top, width, height: shown, scale },
    });
    // Its content is in the name, so a changed one is never an old copy.
    const file = `${name}-${mode}-${toHash([data])}.webp`;
    await writeFile(path.join(folder, file), Buffer.from(data, "base64"));
    files[mode] = file;
    files.height = Math.round(shown * scale);
  }
  return { ...files, heights };
}

const asked = process.argv.slice(2);
const release = await takeTurn(
  `${asked.join(", ") || "all that changed"} (process ${process.pid})`,
  {
    onBusy: (who) => process.stdout.write(`Waiting for another run: ${who}\n`),
  },
);
const sections = [...(await getTemplates()), ...(await getSections())];
const unknown = asked.filter(
  (asking) => !sections.some(({ name }) => name === asking),
);
if (unknown.length > 0) {
  throw new Error(`Not a page section or template: ${unknown.join(", ")}`);
}
await fetch(site).catch(() => {
  throw new Error(`${site} doesn't answer. Run npm run dev -- -p 3100 first.`);
});
await mkdir(folder, { recursive: true });

const old = JSON.parse(await readFile(listFile, "utf8").catch(() => "{}"));
// What isn't asked for stays listed, even if it isn't complete right now.
const list = asked.length > 0 ? { ...old } : {};
const todo = [];
const failed = [];

for (const section of sections) {
  const { name } = section;
  const before = old[name];
  if (before) list[name] = before;
  if (asked.length > 0 && !asked.includes(name)) continue;
  try {
    const state = await getState(section);
    const isThere = modes.every(
      (mode) => before && existsSync(path.join(folder, before[mode])),
    );
    if (asked.includes(name) || !isThere || before.state !== state) {
      todo.push({ section, state });
    }
  } catch (error) {
    failed.push(`${name}: ${error.message}`);
  }
}

if (todo.length > 0) {
  const chrome = await openChrome();
  try {
    const page = await openPage(chrome);
    for (const { section, state } of todo) {
      const { name } = section;
      try {
        list[name] = { state, ...(await make(page, section)) };
        process.stdout.write(`Made ${name}\n`);
      } catch (error) {
        failed.push(`${name}: ${error.message}`);
      }
    }
  } finally {
    await chrome.close();
  }
}

const text = await format(JSON.stringify(list), { parser: "json" });
if (text !== (await read(listFile).catch(() => ""))) {
  await writeFile(listFile, text);
}
const used = new Set(
  Object.values(list).flatMap(({ light, dark }) => [light, dark]),
);
for (const file of await readdir(folder)) {
  // The end is what the pictures are named with above.
  const name = file.replace(/-(light|dark)-[0-9a-f]{12}\.webp$/, "");
  if (used.has(file) || (asked.length > 0 && !asked.includes(name))) continue;
  await unlink(path.join(folder, file));
}
release();

process.stdout.write(
  `${todo.length} of ${sections.length} sections needed new pictures.\n`,
);
if (failed.length > 0) {
  console.error(`Not done:\n${failed.join("\n")}`);
  process.exitCode = 1;
}
