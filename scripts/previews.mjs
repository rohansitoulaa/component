/**
 * Takes the pictures of the page sections for their tiles, and measures how
 * tall they are, so a preview has its final height before it has loaded.
 *
 *   npm run previews                  what is new or changed
 *   npm run previews -- hero-photo    these ones, changed or not
 *
 * The site has to be running. It uses the Chrome on this computer.
 */
import { spawn } from "node:child_process";
import { createHash } from "node:crypto";
import { existsSync } from "node:fs";
import {
  mkdir,
  mkdtemp,
  readdir,
  readFile,
  rm,
  unlink,
  writeFile,
} from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { format } from "prettier";

const site = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3100";
const root = path.join(import.meta.dirname, "..");
const library = path.join(root, "src", "library");
const folder = path.join(root, "public", "previews");
const listFile = path.join(root, "src", "registry", "pictures.json");

/** Raise it when a change here makes the pictures different. */
const version = 1;
/**
 * 1200 wide is sharp in a tile on any screen. A section that nearly fills the
 * height has the page below it, and a shorter one is alone in its picture.
 */
const picture = { width: 1440, height: 900, scale: 1200 / 1440, quality: 82 };
const nearlyFull = 750;
const modes = ["light", "dark"];
/** The frames of the gallery. The same sizes are in section-preview.tsx. */
const frames = {
  phone: [375, 812],
  tablet: [768, 1024],
  desktop: [1440, 900],
};

/** What is opened first, where the closed state doesn't show what it is. */
const clicks = { "header-mega": "button[aria-expanded]" };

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
      return [{ name, fillsScreen: /^\s*height: "screen"/m.test(meta) }];
    }),
  );
  return found.flat();
}

/** The code of a section and of every component in it. */
async function getCode(name) {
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
  await add(path.join(library, name, `${name}.tsx`));
  await add(path.join(library, name, "demo.tsx"));
  return code;
}

/**
 * Changes when the section looks different. Its HTML shows a change in the
 * photos and sample products too, which the sections share.
 */
async function getState(name) {
  const response = await fetch(`${site}/preview/${name}`);
  if (!response.ok) {
    throw new Error(`/preview/${name} answers ${response.status}`);
  }
  const html = await response.text();
  const start = html.indexOf("data-section");
  if (start === -1) throw new Error(`/preview/${name} shows no section`);
  const theme = await read(path.join(root, "src", "themes", "default.css"));
  return toHash([
    String(version),
    html.slice(start, html.indexOf("<script", start)),
    theme,
    ...(await getCode(name)),
    ...(moments[name] ? [JSON.stringify(moments[name])] : []),
  ]);
}

function findChrome() {
  const { CHROME_PATH, PROGRAMFILES, LOCALAPPDATA } = process.env;
  const windows = ["Google", "Chrome", "Application", "chrome.exe"];
  const file = [
    CHROME_PATH,
    PROGRAMFILES && path.join(PROGRAMFILES, ...windows),
    LOCALAPPDATA && path.join(LOCALAPPDATA, ...windows),
    "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
    "/usr/bin/google-chrome",
    "/usr/bin/chromium",
  ].find((place) => place && existsSync(place));
  if (!file) throw new Error("Chrome not found. Set CHROME_PATH to its file.");
  return file;
}

/** Chrome without a window, and a function that sends it commands. */
async function openChrome() {
  const profile = await mkdtemp(path.join(tmpdir(), "previews-"));
  const chrome = spawn(
    findChrome(),
    [
      "--headless=new",
      "--remote-debugging-port=0",
      `--user-data-dir=${profile}`,
      "--hide-scrollbars",
      "--no-first-run",
      "about:blank",
    ],
    { stdio: "ignore" },
  );
  const gone = new Promise((resolve) => chrome.once("exit", resolve));

  // Chrome writes where it listens to this file.
  const portFile = path.join(profile, "DevToolsActivePort");
  let address = [];
  for (let tries = 0; address.length < 2; tries++) {
    if (tries === 150) throw new Error("Chrome doesn't start");
    await wait(100);
    const text = await readFile(portFile, "utf8").catch(() => "");
    address = text.trim().split("\n");
  }
  const socket = new WebSocket(
    `ws://127.0.0.1:${address[0].trim()}${address[1].trim()}`,
  );
  await new Promise((resolve, reject) => {
    socket.onopen = resolve;
    socket.onerror = () => reject(new Error("Can't connect to Chrome"));
  });

  let count = 0;
  const waiting = new Map();
  socket.onmessage = ({ data }) => {
    const { id, result, error } = JSON.parse(data);
    const call = waiting.get(id);
    if (!call) return;
    waiting.delete(id);
    if (error) call.reject(new Error(error.message));
    else call.resolve(result);
  };
  const send = (method, params = {}, sessionId) =>
    new Promise((resolve, reject) => {
      const id = ++count;
      waiting.set(id, { resolve, reject });
      socket.send(JSON.stringify({ id, method, params, sessionId }));
    });

  async function close() {
    await Promise.race([send("Browser.close").catch(() => {}), wait(2000)]);
    await Promise.race([gone, wait(3000)]);
    chrome.kill();
    await rm(profile, { recursive: true, force: true, maxRetries: 5 }).catch(
      () => console.warn(`Couldn't delete ${profile}`),
    );
  }
  return { send, close };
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
async function measure(page, name) {
  const heights = { fine: {}, coarse: {} };
  await page.open(`${site}/preview/${name}`);
  for (const pointer of ["fine", "coarse"]) {
    for (const [size, frame] of Object.entries(frames)) {
      await page.show(frame, pointer === "coarse");
      heights[pointer][size] = await page.run(settle);
    }
  }
  return heights;
}

async function make(page, { name, fillsScreen }) {
  // Lines are drawn and nothing is halfway.
  await page.allowMotion(false);
  const heights = fillsScreen ? undefined : await measure(page, name);
  const moment = moments[name];
  await page.allowMotion(Boolean(moment));

  const { width, height, scale, quality } = picture;
  await page.show([width, height], false);
  const files = {};
  for (const mode of modes) {
    await page.open(`${site}/preview/${name}?mode=${mode}`);
    if (moment) await page.run(hold, moment);
    const tall = await page.run(settle);
    const shown = tall < nearlyFull ? tall : height;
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
      clip: { x: 0, y: 0, width, height: shown, scale },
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
const sections = await getSections();
const unknown = asked.filter(
  (asking) => !sections.some(({ name }) => name === asking),
);
if (unknown.length > 0) {
  throw new Error(`Not a page section: ${unknown.join(", ")}`);
}
await fetch(site).catch(() => {
  throw new Error(`${site} doesn't answer. Run npm run dev -- -p 3100 first.`);
});
await mkdir(folder, { recursive: true });

const old = JSON.parse(await readFile(listFile, "utf8").catch(() => "{}"));
const list = {};
const todo = [];
const failed = [];

for (const section of sections) {
  const { name } = section;
  const before = old[name];
  if (before) list[name] = before;
  if (asked.length > 0 && !asked.includes(name)) continue;
  try {
    const state = await getState(name);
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
  if (!used.has(file)) await unlink(path.join(folder, file));
}

process.stdout.write(
  `${todo.length} of ${sections.length} sections needed new pictures.\n`,
);
if (failed.length > 0) {
  console.error(`Not done:\n${failed.join("\n")}`);
  process.exitCode = 1;
}
