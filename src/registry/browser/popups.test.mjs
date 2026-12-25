/* Opens Chrome, so it isn't part of `npm test`:
   node --test src/registry/browser/*.test.mjs */
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import test, { after, afterEach, before, beforeEach } from "node:test";
import { fileURLToPath } from "node:url";
import { openChrome } from "../../../scripts/chrome.mjs";
import { bundle } from "../bundle.mjs";

const code = bundle(`
  import { useRef, useState } from "react";
  import { createRoot } from "react-dom/client";
  import { CommandMenu } from "@/library/command-menu/command-menu";
  import { ConfirmDialog } from "@/library/confirm-dialog/confirm-dialog";
  import { Dialog } from "@/library/dialog/dialog";
  import { Drawer } from "@/library/drawer/drawer";
  import { Menu } from "@/library/menu/menu";
  import { Popover } from "@/library/popover/popover";
  import { Tooltip } from "@/library/tooltip/tooltip";

  const nothing = () => {};
  const wait = (time) => new Promise((done) => setTimeout(done, time));
  const focusField = () => document.getElementById("field").focus();

  function Nested({ keepsInner }) {
    const [outer, setOuter] = useState(false);
    const [inner, setInner] = useState(false);
    const [isThere, setThere] = useState(true);
    Object.assign(window, { setOuter, setInner, setThere });
    return isThere && (
      <Dialog title="Outer" trigger={<button id="trigger">Open</button>}
        open={outer} onOpenChange={setOuter}>
        <Menu trigger={<button id="menu">Menu</button>} items={[{ label: "Copy", onSelect: nothing }]} />
        <Popover trigger={<button id="popover">Popover</button>}>Text</Popover>
        <Tooltip content="A hint">
          <button id="hint" onClick={() => setInner(true)}>Hint</button>
        </Tooltip>
        <Dialog title="Inner" open={inner}
          onOpenChange={(next) => (next || !keepsInner) && setInner(next)}>
          <Drawer title="Third" trigger={<button id="third">Third</button>}>Text</Drawer>
        </Dialog>
      </Dialog>
    );
  }
  function Rows({ time, fails }) {
    const [isThere, setThere] = useState(true);
    const add = useRef(null);
    const remove = async () => {
      await wait(time);
      if (fails) throw new Error();
      setThere(false);
      await wait(50);
    };
    return <>
      <button id="add" ref={add}>Add</button>
      {isThere && <ConfirmDialog trigger={<button id="trigger">Delete</button>}
        title="Delete it?" description="For good." confirmLabel="Delete it" finalFocus={add}
        onConfirm={time ? remove : () => setThere(false)} />}
    </>;
  }
  function Commands() {
    const [isOpen, setOpen] = useState(false);
    return <>
      <input id="field" />
      <CommandMenu trigger={<button id="trigger">Search</button>} items={[
        { id: "write", label: "Write", onSelect: focusField },
        { id: "wait", label: "Wait", onSelect: nothing },
        { id: "open", label: "Open", onSelect: () => setOpen(true) },
      ]} />
      <Dialog title="Window" open={isOpen} onOpenChange={setOpen} />
    </>;
  }
  function Pinned() {
    const [isOpen, setOpen] = useState(false);
    const [isPinned, setPinned] = useState(true);
    window.setPinned = setPinned;
    return <Popover trigger={<button id="trigger">Notes</button>} open={isOpen}
      onOpenChange={(next) => (next || !isPinned) && setOpen(next)}>
      <input id="field" />
    </Popover>;
  }
  const items = Array.from({ length: 40 }, (_, index) => ({ label: "Row " + index, onSelect: nothing }));
  const trigger = <button id="trigger">Open</button>;
  const cases = {
    dialog: () => <Dialog title="Title" trigger={trigger} />,
    drawer: () => <Drawer title="Title" trigger={trigger} />,
    confirm: () => <ConfirmDialog title="Title" description="Text" confirmLabel="Yes" onConfirm={nothing} trigger={trigger} />,
    commands: Commands,
    popover: () => <Popover trigger={trigger}>Text</Popover>,
    menu: () => <Menu trigger={trigger} items={items} />,
    nested: Nested,
    keptOpen: () => <Nested keepsInner />,
    bothOpen: () => <Dialog title="Outer" defaultOpen><Dialog title="Inner" defaultOpen /></Dialog>,
    locked: () => <Dialog title="Title" dismissible={false} trigger={trigger}
      actions={<button id="done" data-close>Done</button>} />,
    lockedFromTheStart: () => <Dialog title="Title" dismissible={false} defaultOpen />,
    stubbornDialog: () => <Dialog title="Title" open />,
    stubbornDrawer: () => <Drawer title="Title" open />,
    stubbornConfirm: () => <ConfirmDialog title="Title" description="Text" confirmLabel="Yes" onConfirm={nothing} open />,
    stubbornCommands: () => <CommandMenu items={[]} open />,
    rowAtOnce: () => <Rows />,
    rowLater: () => <Rows time={150} />,
    rowThatStays: () => <Rows time={150} fails />,
    pinned: Pinned,
  };
  let root;
  window.show = (name) => {
    root?.unmount();
    document.body.innerHTML = "<button id='page'>Page</button><div></div>";
    root = createRoot(document.body.lastChild);
    const Case = cases[name];
    root.render(<Case />);
  };
`);

const popups = [
  "command-menu",
  "confirm-dialog",
  "dialog",
  "drawer",
  "menu",
  "popover",
  "tooltip",
];
const src = fileURLToPath(new URL("../..", import.meta.url));

/** The classes of the popups as CSS. Without them nothing has a place or moves. */
async function getStyles() {
  const { resolve } = createRequire(import.meta.url);
  const fromPlugin = createRequire(resolve("@tailwindcss/turbopack"));
  const { compile } = fromPlugin("@tailwindcss/node");
  const { build } = await compile(
    readFileSync(`${src}/app/globals.css`, "utf8"),
    { base: `${src}/app`, onDependency() {} },
  );
  const sources = popups.map((name) =>
    readFileSync(`${src}/library/${name}/${name}.tsx`, "utf8"),
  );
  return build([...new Set(sources.join(" ").split(/[\s"'`]+/))]);
}

let chrome, styles, targetId, send, run;
before(async () => {
  chrome = await openChrome();
  styles = await getStyles();
});
after(() => chrome?.close());

// A page of its own for each, because one that is stuck stays stuck.
beforeEach(async () => {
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
});
afterEach(() => chrome.send("Target.closeTarget", { targetId }));

const wait = (time) => new Promise((resolve) => setTimeout(resolve, time));

const setSize = (width, height) =>
  send("Emulation.setDeviceMetricsOverride", {
    width,
    height,
    deviceScaleFactor: 1,
    mobile: false,
  });

/** Waits until it is so. What it is instead is in the error. */
async function expect(expression, wanted, message) {
  let found;
  for (let tries = 0; tries < 40; tries++) {
    found = await run(expression);
    if (found === wanted) return;
    await wait(50);
  }
  assert.equal(found, wanted, message);
}

async function show(name) {
  await run(`show("${name}")`);
  await wait(100);
}

const mouse = (type, x, y, buttons = 1) =>
  send("Input.dispatchMouseEvent", {
    type,
    x,
    y,
    buttons,
    button: "left",
    clickCount: 1,
  });

async function clickAt(x, y) {
  await mouse("mouseMoved", x, y, 0);
  await mouse("mousePressed", x, y);
  await mouse("mouseReleased", x, y, 0);
}

const getMiddle = (element) =>
  run(`(() => {
    const box = ${element}.getBoundingClientRect();
    return [box.x + box.width / 2, box.y + box.height / 2];
  })()`);

/** Waits until nothing moves and it is in front. A time isn't enough on a slow computer. */
const settle = (element) =>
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
async function moveOnto(element) {
  await mouse("mouseMoved", 5, 5, 0);
  await settle(element);
  const [x, y] = await getMiddle(element);
  await mouse("mouseMoved", x - 2, y, 0);
  await mouse("mouseMoved", x, y, 0);
}

async function click(element) {
  await settle(element);
  await clickAt(...(await getMiddle(element)));
}
const byId = (id) => `document.getElementById("${id}")`;

const codes = { Escape: 27, Enter: 13 };
async function press(key) {
  const event = { key, code: key, windowsVirtualKeyCode: codes[key] };
  const text = key === "Enter" ? "\r" : undefined;
  const type = text ? "keyDown" : "rawKeyDown";
  await send("Input.dispatchKeyEvent", { type, text, ...event });
  await send("Input.dispatchKeyEvent", { type: "keyUp", ...event });
}

const focus = `document.activeElement.id || document.activeElement.tagName`;
const modals = `document.querySelectorAll("dialog:modal").length`;
const shown = `document.querySelectorAll(":popover-open").length`;
/** Nothing covers the page, and it scrolls. */
const isFree = `(() => {
  const page = document.getElementById("page");
  const { x, y } = page.getBoundingClientRect();
  return ${modals} === 0 && document.documentElement.style.overflow === "" &&
    document.elementFromPoint(x + 2, y + 2) === page;
})()`;

for (const name of ["dialog", "drawer", "confirm", "commands"]) {
  test(`${name}: Escape and Back close it, the focus goes back, no history`, async () => {
    await show(name);
    await click(byId("trigger"));
    await expect(modals, 1, "it opens");
    await press("Escape");
    await expect(isFree, true, "Escape closes it");
    await expect(focus, "trigger", "the focus after Escape");

    await run(`history.pushState(null, "")`);
    const length = await run("history.length");
    await click(byId("trigger"));
    await expect(modals, 1, "it opens again");
    assert.equal(await run("history.length"), length, "no history");
    await run("history.back()");
    await expect(isFree, true, "Back closes it");
    await expect(focus, "trigger", "the focus after Back");
  });
}

for (const name of ["menu", "popover"]) {
  test(`${name}: Escape closes it and the focus goes back`, async () => {
    await show(name);
    await click(byId("trigger"));
    await expect(shown, 1, "it opens");
    await press("Escape");
    await expect(shown, 0, "Escape closes it");
    await expect(focus, "trigger", "the focus goes back");
  });
}

test("Escape closes only the popup in front", async () => {
  await show("nested");
  await click(byId("trigger"));
  await expect(modals, 1, "the outer one opens");
  for (const id of ["menu", "popover", "hint"]) {
    if (id === "hint") await moveOnto(byId(id));
    else await click(byId(id));
    await expect(shown, 1, `${id} opens`);
    await press("Escape");
    await expect(shown, 0, `Escape closes ${id}`);
    assert.equal(await run(modals), 1, `the outer one stays under ${id}`);
  }
  await run("setInner(true)");
  await expect(modals, 2, "the inner one opens");
  await press("Escape");
  await expect(modals, 1, "the first Escape closes the inner one");
  await press("Escape");
  await expect(isFree, true, "the second Escape closes the outer one");
});

test("a hint doesn't come back when a dialog closes over a mouse at rest", async () => {
  await show("nested");
  await click(byId("trigger"));
  // Right after a hint the next one opens at once, and later after a delay.
  for (const time of [0, 600]) {
    await moveOnto(byId("hint"));
    await expect(shown, 1, `the hint opens, ${time} ms`);
    await clickAt(...(await getMiddle(byId("hint"))));
    await expect(modals, 2, `the inner one opens, ${time} ms`);
    await wait(time);
    await press("Escape");
    await expect(modals, 1, `Escape closes the inner one, ${time} ms`);
    await wait(800);
    assert.equal(await run(shown), 0, `no hint, ${time} ms`);
  }
  await moveOnto(byId("hint"));
  await expect(shown, 1, "the hint opens when the mouse comes back");
});

test("a drawer can be caught on its way out", async () => {
  await show("drawer");
  await click(byId("trigger"));
  await settle(`document.querySelector("dialog").children[1]`);
  const left = `document.querySelector("dialog").children[1].getBoundingClientRect().left`;
  const atRest = await run(left);
  await send("Animation.setPlaybackRate", { playbackRate: 0.1 });
  try {
    await clickAt(50, 400);
    await wait(250);
    await mouse("mousePressed", 990, 400);
    await wait(50);
    const caught = await run(left);
    await wait(200);
    assert.ok(caught > atRest + 20, `${caught}, at rest ${atRest}`);
    assert.ok(Math.abs((await run(left)) - caught) < 1, "it stays");
    await mouse("mouseMoved", 970, 400);
    assert.ok(Math.abs((await run(left)) - caught + 20) < 2, "it follows");
    for (let x = 950; x >= 750; x -= 20) {
      await mouse("mouseMoved", x, 400);
      await wait(15);
    }
    await wait(120);
  } finally {
    await mouse("mouseReleased", 750, 400, 0);
  }
  await send("Animation.setPlaybackRate", { playbackRate: 1 });
  await expect(left, atRest, "it goes back to its place");
  assert.equal(await run(modals), 1, "it is still open");
});

test("a long menu stays on a screen of 320, at every edge", async () => {
  await setSize(320, 560);
  for (const corner of [
    "top left",
    "top right",
    "bottom left",
    "bottom right",
  ]) {
    await show("menu");
    const [y, x] = corner.split(" ");
    await run(
      `${byId("trigger")}.style.cssText = "position: fixed; ${x}: 0; ${y}: 0"`,
    );
    await click(byId("trigger"));
    await expect(shown, 1, corner);
    await wait(200);
    const { menu, trigger } = await run(`(() => {
        const get = (element) => element.getBoundingClientRect().toJSON();
        return { menu: get(document.querySelector(":popover-open")), trigger: get(${byId("trigger")}) };
      })()`);
    const found = `${corner} ${JSON.stringify(menu)}`;
    assert.ok(menu.left >= 0 && menu.right <= 320, found);
    assert.ok(menu.top >= 0 && menu.bottom <= 560, found);
    assert.ok(menu.top >= trigger.bottom || menu.bottom <= trigger.top, found);
  }
});

for (const name of ["nested", "keptOpen"]) {
  for (const gone of ["setOuter(false)", "setThere(false)"]) {
    test(`${name}: the page is free after ${gone}`, async () => {
      await show(name);
      await click(byId("trigger"));
      await run("setInner(true)");
      await click(byId("third"));
      await expect(modals, 3, "all three open");
      await run(gone);
      await wait(300);
      await expect(isFree, true, "the page is free");
      if (gone === "setThere(false)") return;
      await expect(focus, "trigger", "the focus goes back");
      await click(byId("trigger"));
      await expect(modals, name === "keptOpen" ? 2 : 1, "opened again");
    });
  }
}

test("of two that start open, the inner one is in front", async () => {
  await show("bothOpen");
  await expect(modals, 2, "both open");
  await expect(
    `document.elementFromPoint(500, 350).closest("dialog")?.textContent`,
    "Inner",
    "the one in front",
  );
});

for (const name of ["locked", "lockedFromTheStart"]) {
  test(`${name}: Escape never closes it`, async () => {
    await show(name);
    if (name === "locked") await click(byId("trigger"));
    await expect(modals, 1, "it opens");
    // The second time without closedby, as in Chrome before 134.
    for (const change of ["0", `dialog.removeAttribute("closedby")`]) {
      await run(
        `{ const dialog = document.querySelector("dialog"); ${change} }`,
      );
      for (let times = 0; times < 3; times++) {
        await press("Escape");
        await wait(80);
        assert.equal(await run(modals), 1, `${change}, Escape ${times + 1}`);
      }
    }
    if (name !== "locked") return;
    await click(byId("done"));
    await expect(isFree, true, "its own button closes it");
  });
}

for (const name of ["Dialog", "Drawer", "Confirm", "Commands"]) {
  test(`stubborn${name}: stays when the parent keeps it open`, async () => {
    await show(`stubborn${name}`);
    for (let times = 0; times < 3; times++) {
      await press("Escape");
      await wait(80);
      await expect(modals, 1, `Escape ${times + 1}`);
    }
  });
}

async function pressConfirm() {
  const button = `[...document.querySelectorAll("dialog button")].at(-1)`;
  await settle(button);
  // It takes no click right after it opened, so a double click can't confirm.
  await wait(350);
  await click(button);
}

for (const name of ["rowAtOnce", "rowLater"]) {
  test(`${name}: finalFocus has the focus when the row is gone`, async () => {
    await show(name);
    await click(byId("trigger"));
    await pressConfirm();
    await expect(focus, "add", "the focus goes to Add");
    await expect(isFree, true, "the page is free");
  });
}

test("a confirm that failed gives the focus back to its button", async () => {
  await show("rowThatStays");
  await click(byId("trigger"));
  await pressConfirm();
  await expect(
    `!!document.querySelector("[role=alert] p")`,
    true,
    "it says that it failed",
  );
  await press("Escape");
  await expect(focus, "trigger", "the focus goes back");
});

const pick = {
  "a click": (index) =>
    click(`document.querySelectorAll("[role=option]")[${index}]`),
  Enter: async (index) => {
    await wait(100);
    for (let at = 0; at < index; at++) {
      const event = { key: "ArrowDown", windowsVirtualKeyCode: 40 };
      await send("Input.dispatchKeyEvent", { type: "rawKeyDown", ...event });
    }
    await press("Enter");
  },
};
for (const [how, choose] of Object.entries(pick)) {
  test(`a command picked with ${how} decides about the focus`, async () => {
    for (const [index, wanted] of ["field", "trigger"].entries()) {
      await show("commands");
      await click(byId("trigger"));
      await choose(index);
      await expect(isFree, true, `the page is free, ${wanted}`);
      await expect(focus, wanted, `the focus goes to ${wanted}`);
    }
    await click(byId("trigger"));
    await choose(2);
    await expect(
      `document.querySelector("dialog:modal")?.textContent`,
      "Window",
      "the window opens",
    );
    await press("Escape");
    await expect(focus, "trigger", "after the window it opened");
  });
}

test("a popover shows again when the parent doesn't let it close", async () => {
  const state = `${shown} + " " + ${byId("trigger")}.ariaExpanded`;
  await show("pinned");
  await click(byId("trigger"));
  await expect(state, "1 true", "it opens");
  for (let times = 0; times < 2; times++) {
    await clickAt(900, 600);
    await wait(150);
    await expect(state, "1 true", `it stays, click ${times + 1}`);
  }
  await run("setPinned(false)");
  await clickAt(900, 600);
  await expect(state, "0 false", "it closes once it may");
});
