/* A page in Chrome for the tests in this folder. */
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { after, afterEach, before, beforeEach } from "node:test";
import { fileURLToPath } from "node:url";
import { openChrome } from "../../../scripts/chrome.mjs";

const src = fileURLToPath(new URL("../..", import.meta.url));

/** Their classes as CSS. Without them nothing has a place or moves. */
async function getStyles(names) {
  const { resolve } = createRequire(import.meta.url);
  const fromPlugin = createRequire(resolve("@tailwindcss/turbopack"));
  const { compile } = fromPlugin("@tailwindcss/node");
  const { build } = await compile(
    readFileSync(`${src}/app/globals.css`, "utf8"),
    { base: `${src}/app`, onDependency() {} },
  );
  const sources = names.map((name) =>
    readFileSync(`${src}/library/${name}/${name}.tsx`, "utf8"),
  );
  return build([...new Set(sources.join(" ").split(/[\s"'`]+/))]);
}

let chrome, targetId;
export let send, run;

/** Runs the code in a page of its own for each test, with the classes of these
    components. */
export function openPages(code, names) {
  let styles;
  before(async () => {
    chrome = await openChrome();
    styles = await getStyles(names);
  });
  after(() => chrome?.close());
  beforeEach(() => openPage(code, styles));
  afterEach(() => chrome.send("Target.closeTarget", { targetId }));
}

// A page of its own for each, because one that is stuck stays stuck.
async function openPage(code, styles) {
  ({ targetId } = await chrome.send("Target.createTarget", {
    url: "about:blank",
  }));
  const { sessionId } = await chrome.send("Target.attachToTarget", {
    targetId,
    flatten: true,
  });
  // A page that hangs fails its test, and doesn't hold up the rest. A new tab
  // on a busy computer can take more than 3 seconds.
  send = async (method, params) => {
    let timer;
    const late = new Promise((_, reject) => {
      timer = setTimeout(() => reject(new Error(`${method} hangs`)), 10000);
    });
    try {
      return await Promise.race([chrome.send(method, params, sessionId), late]);
    } finally {
      clearTimeout(timer);
    }
  };
  run = async (expression) => {
    const { result, exceptionDetails } = await send("Runtime.evaluate", {
      expression,
      awaitPromise: true,
      returnByValue: true,
    });
    if (exceptionDetails) {
      throw new Error(exceptionDetails.exception?.description);
    }
    return result.value;
  };
  await send("Emulation.setFocusEmulationEnabled", { enabled: true });
  await send("Animation.enable");
  await setSize(1000, 700);
  await run(
    `window.process = { env: { NODE_ENV: "development" } };
     document.head.append(Object.assign(document.createElement("style"), {
       textContent: ${JSON.stringify(styles)},
     }));
     ${code}; 0`,
  );
}

export const wait = (time) =>
  new Promise((resolve) => setTimeout(resolve, time));

export const setSize = (width, height) =>
  send("Emulation.setDeviceMetricsOverride", {
    width,
    height,
    deviceScaleFactor: 1,
    mobile: false,
  });

/** Waits until it is so. What it is instead is in the error. */
export async function expect(expression, wanted, message) {
  let found;
  for (let tries = 0; tries < 40; tries++) {
    found = await run(expression);
    if (found === wanted) return;
    await wait(50);
  }
  assert.equal(found, wanted, message);
}

export async function show(name) {
  await run(`show("${name}")`);
  await wait(100);
}

export const mouse = (type, x, y, buttons = 1) =>
  send("Input.dispatchMouseEvent", {
    type,
    x,
    y,
    buttons,
    button: "left",
    clickCount: 1,
  });

export async function clickAt(x, y) {
  await mouse("mouseMoved", x, y, 0);
  await mouse("mousePressed", x, y);
  await mouse("mouseReleased", x, y, 0);
}

export const getMiddle = (element) =>
  run(`(() => {
    const box = ${element}.getBoundingClientRect();
    return [box.x + box.width / 2, box.y + box.height / 2];
  })()`);

/** Waits until nothing moves and it is in front. A time isn't enough on a slow computer. */
export const settle = (element) =>
  expect(
    `(() => {
      const element = ${element};
      if (!element || document.getAnimations().length > 0) return false;
      const { x, y, width, height } = element.getBoundingClientRect();
      const hit = document.elementFromPoint(x + width / 2, y + height / 2);
      return element.contains(hit);
    })()`,
    true,
    `${element} is ready`,
  );

/** From outside, because a pressed button shows no hint until the mouse has left. */
export async function moveOnto(element) {
  await mouse("mouseMoved", 5, 5, 0);
  await settle(element);
  const [x, y] = await getMiddle(element);
  await mouse("mouseMoved", x - 2, y, 0);
  await mouse("mouseMoved", x, y, 0);
}

export async function click(element) {
  await settle(element);
  await clickAt(...(await getMiddle(element)));
}
export const byId = (id) => `document.getElementById("${id}")`;

const codes = { Escape: 27, Enter: 13, Tab: 9 };
export async function press(key) {
  const event = { key, code: key, windowsVirtualKeyCode: codes[key] };
  const text = key === "Enter" ? "\r" : undefined;
  const type = text ? "keyDown" : "rawKeyDown";
  await send("Input.dispatchKeyEvent", { type, text, ...event });
  await send("Input.dispatchKeyEvent", { type: "keyUp", ...event });
}
