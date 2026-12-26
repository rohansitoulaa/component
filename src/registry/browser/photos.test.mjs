/* Opens Chrome, so it isn't part of `npm test`:
   node --test src/registry/browser/*.test.mjs */
import assert from "node:assert/strict";
import test from "node:test";
import { bundle } from "../bundle.mjs";
import {
  click,
  clickAt,
  expect,
  getMiddle,
  openPages,
  press,
  run,
  send,
  setSize,
  settle,
  show,
  wait,
} from "./page.mjs";

const code = bundle(`
  import { StrictMode } from "react";
  import { createRoot } from "react-dom/client";
  import { LogoRow } from "@/library/logo-row/logo-row";
  import { NoticeBar } from "@/library/notice-bar/notice-bar";
  import { PhotoCarousel } from "@/library/photo-carousel/photo-carousel";
  import { PhotoGallery } from "@/library/photo-gallery/photo-gallery";
  const draw = (width, height) => "data:image/svg+xml," + encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" width="' + width + '" height="' + height + '"><rect width="100%" height="100%" fill="teal"/></svg>');
  const shapes = [[300, 200], [200, 300], [400, 100], [100, 600], [200, 200]];
  const Gallery = ({ count }) => <PhotoGallery title="Kiln"
    photos={Array.from({ length: count }, (_, index) => {
      const [width, height] = shapes[index % shapes.length];
      return { width, height, caption: "Caption " + (index + 1), href: "#photo",
        image: <img src={draw(width, height)} alt={"Photo " + (index + 1)} /> };
    })} />;
  const Carousel = ({ count }) => <PhotoCarousel title="Walk"
    items={Array.from({ length: count }, (_, index) => ({
      name: "Stop " + (index + 1), image: <img src={draw(300, 200)} alt="" />,
    }))} />;
  const names = ["One", "Two", "Three"].map((name) => ({ name, href: "#" + name }));
  const pages = {
    gallery: () => <Gallery count={9} />,
    single: () => <Gallery count={1} />,
    strict: () => <StrictMode><Gallery count={9} /></StrictMode>,
    carousel: () => <Carousel count={6} />,
    lonely: () => <Carousel count={1} />,
    notice: () => <><NoticeBar>Closed Monday</NoticeBar><a id="next" href="#next">Next</a></>,
    news: () => <><NoticeBar>Closed Tuesday</NoticeBar><a id="next" href="#next">Next</a></>,
    names: () => <LogoRow title="Kitchens" items={names} moving />,
    many: () => <LogoRow title="Kitchens" moving items={Array.from({ length: 12 }, (_, index) =>
      ({ name: "Kitchen number " + (index + 1), href: "#" + index }))} />,
    other: () => <p>Another page</p>,
    sale: () => <NoticeBar storageKey="drawn"><Sale /></NoticeBar>,
    flood: () => <NoticeBar storageKey="drawn"><Flood /></NoticeBar>,
    first: () => <NoticeBar storageKey="named" version="1"><Sale /></NoticeBar>,
    second: () => <NoticeBar storageKey="named" version="2"><Sale /></NoticeBar>,
  };
  const Sale = () => "Half price until noon";
  const Flood = () => "Mill Lane is flooded";
  let root;
  window.show = (name) => {
    root ??= createRoot(document.body.appendChild(document.createElement("div")));
    const Page = pages[name];
    root.render(<Page />);
  };
`);
openPages(code, [
  "photo-gallery",
  "photo-carousel",
  "notice-bar",
  "logo-row",
  "button",
]);

const thumb = (index) =>
  `document.querySelectorAll("section ul:not(dialog ul) > li > a")[${index}]`;
const button = (label) => `document.querySelector('[aria-label="${label}"]')`;
const counter = `document.querySelector("dialog [aria-live]")?.textContent`;
const isOpen = `!!document.querySelector("dialog[open]")`;
const large = (index) =>
  `document.querySelectorAll("dialog [data-photo]")[${index}]`;
const setMotion = (value) =>
  send("Emulation.setEmulatedMedia", {
    features: [{ name: "prefers-reduced-motion", value }],
  });

/** A finger, pulled over the page. */
async function swipe(x, y, distance) {
  const point = (left) => ({ touchPoints: [{ x: left, y }] });
  await send("Input.dispatchTouchEvent", { type: "touchStart", ...point(x) });
  for (let step = 1; step <= 10; step++) {
    await send("Input.dispatchTouchEvent", {
      type: "touchMove",
      ...point(x + (distance * step) / 10),
    });
    await wait(16);
  }
  await send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
}

test("a photo grows out of its place and goes back there", async () => {
  await show("gallery");
  await settle(thumb(1));
  const place = await run(
    `(() => { const { x, width } = ${thumb(1)}.getBoundingClientRect(); return [x, width]; })()`,
  );
  await run(
    `new MutationObserver(() => {
       const box = ${large(1)};
       if (!box || window.first || !box.getAnimations().length) return;
       box.getAnimations()[0].pause();
       box.getAnimations()[0].currentTime = 0;
       const { x, width } = box.getBoundingClientRect();
       window.first = [x, width];
       box.getAnimations()[0].play();
     }).observe(document.body, { subtree: true, childList: true, attributes: true })`,
  );
  await clickAt(...(await getMiddle(thumb(1))));
  await expect(isOpen, true);
  await expect("!!window.first", true);
  const first = await run("window.first");
  assert.ok(Math.abs(first[0] - place[0]) < 2, `${first} from ${place}`);
  assert.ok(Math.abs(first[1] - place[1]) < 2, `${first} from ${place}`);
  await settle(button("Close"));
  assert.equal(await run(counter), "2 of 9");
  await click(button("Close"));
  await expect(isOpen, false);
  await expect(`document.activeElement === ${thumb(1)}`, true);
  assert.equal(await run(`${thumb(1)}.style.visibility`), "");
  assert.equal(await run("document.documentElement.style.overflow"), "");
});

test("arrow keys go on, and Escape goes back to where it was opened", async () => {
  await show("gallery");
  await expect(`!!${thumb(2)}`, true);
  await run(`${thumb(2)}.focus()`);
  await press("Enter");
  await expect(isOpen, true);
  assert.equal(
    await run("document.getAnimations().length"),
    0,
    "nothing moves for a key",
  );
  for (let time = 0; time < 3; time++) await press("ArrowRight");
  await expect(counter, "6 of 9");
  await press("ArrowLeft");
  await expect(counter, "5 of 9");
  await press("End");
  await press("ArrowRight");
  await expect(counter, "9 of 9");
  await press("Home");
  await expect(counter, "1 of 9");
  await expect(
    `Math.round(${large(0)}.getBoundingClientRect().x) >= 0`,
    true,
    "the strip follows",
  );
  await press("Escape");
  await expect(isOpen, false);
  await expect(`document.activeElement === ${thumb(2)}`, true);
});

test("Back closes it, and closing it takes its step out of the history", async () => {
  await show("gallery");
  const start = await run("history.length");
  await click(thumb(0));
  await expect(isOpen, true);
  await expect("!!history.state?.photoGallery", true);
  await run("history.back()");
  await expect(isOpen, false);
  for (let time = 0; time < 3; time++) {
    await click(thumb(0));
    await expect(isOpen, true);
    await press("Escape");
    await expect(isOpen, false);
    await expect("history.state?.photoGallery", undefined);
  }
  assert.ok((await run("history.length")) <= start + 1);
});

test("fast clicks land on the right photo, and closing halfway goes back", async () => {
  await show("gallery");
  await click(thumb(0));
  await settle(button("Next photo"));
  const next = await getMiddle(button("Next photo"));
  for (let time = 0; time < 4; time++) await clickAt(...next);
  await expect(counter, "5 of 9");
  await expect(
    `Math.abs(${large(4)}.getBoundingClientRect().x + ${large(4)}.offsetWidth / 2 - document.querySelector("dialog").clientWidth / 2) < 2`,
    true,
    "it is in the middle",
  );
  assert.equal(await run(counter), "5 of 9");
  await press("Escape");
  await expect(isOpen, false);
  // Opened and closed again before it has arrived.
  for (let time = 0; time < 3; time++) {
    await click(thumb(1));
    await wait(60);
    await run(
      `${button("Close")}.dispatchEvent(new MouseEvent("click", { bubbles: true, detail: 1 }))`,
    );
    await expect(isOpen, false);
  }
  await expect(`${thumb(1)}.style.visibility`, "");
  await expect("history.state?.photoGallery", undefined);
  assert.equal(await run("document.documentElement.style.overflow"), "");
});

test("a finger swipes to the next photo, and beside it closes", async () => {
  await setSize(375, 700);
  await send("Emulation.setTouchEmulationEnabled", { enabled: true });
  await show("gallery");
  await click(thumb(2));
  await settle(button("Close"));
  await swipe(300, 350, -230);
  await expect(counter, "4 of 9");
  await wait(600);
  assert.equal(await run(isOpen), true, "a swipe isn't a tap");
  await clickAt(20, 350);
  await expect(isOpen, false);
});

test("with less motion the large photo fades and doesn't travel", async () => {
  await setMotion("reduce");
  await show("gallery");
  await settle(thumb(0));
  await run(
    `window.seen = [];
     const animate = Element.prototype.animate;
     Element.prototype.animate = function (frames, options) {
       seen.push([Object.keys(frames).join(), options.duration ?? options]);
       return animate.call(this, frames, options);
     }; 0`,
  );
  await clickAt(...(await getMiddle(thumb(0))));
  await expect(isOpen, true);
  await settle(button("Next photo"));
  await click(button("Next photo"));
  const seen = await run("window.seen");
  assert.ok(seen.length > 2);
  for (const [keys, time] of seen) {
    assert.deepEqual([keys, time], ["opacity", 150]);
  }
});

test("one photo has nothing to go on to", async () => {
  await show("single");
  await click(thumb(0));
  await expect(isOpen, true);
  assert.equal(await run(button("Next photo")), null);
  assert.equal(await run(counter), "");
});

const strip = `document.querySelector("section ul")`;
const getStart = `Math.round(${strip}.scrollLeft)`;

test("the carousel's buttons go one on, also when pressed fast", async () => {
  await show("carousel");
  await settle(button("Next photo"));
  const step = await run(
    `(() => { const [a, b] = ${strip}.children; return Math.round(b.getBoundingClientRect().x - a.getBoundingClientRect().x); })()`,
  );
  const next = await getMiddle(button("Next photo"));
  await clickAt(...next);
  await clickAt(...next);
  await expect(getStart, step * 2);
  await wait(400);
  assert.equal(await run(getStart), step * 2);
  // To the end. The button stays there and keeps the focus.
  for (let time = 0; time < 6; time++) await clickAt(...next);
  await expect(`${button("Next photo")}.ariaDisabled`, "true");
  await expect(
    `${strip}.scrollWidth - ${strip}.clientWidth - ${strip}.scrollLeft < 2`,
    true,
  );
  assert.equal(
    await run(`document.activeElement === ${button("Next photo")}`),
    true,
  );
  const back = await getMiddle(button("Previous photo"));
  for (let time = 0; time < 7; time++) await clickAt(...back);
  await expect(getStart, 0);
  await expect(`${button("Previous photo")}.ariaDisabled`, "true");
});

test("the next photo looks in from the edge, and a finger brings it", async () => {
  await setSize(375, 700);
  await send("Emulation.setTouchEmulationEnabled", { enabled: true });
  await show("carousel");
  await settle(`${strip}.children[0]`);
  const [left, y] = await run(
    `(() => { const box = ${strip}.children[1].getBoundingClientRect(); return [box.x, box.y + 60]; })()`,
  );
  assert.ok(left < 375 - 16, `the next one starts at ${left}`);
  await swipe(300, y, -200);
  await expect(
    `Math.round(${strip}.children[1].getBoundingClientRect().x)`,
    16,
  );
  assert.equal(await run("document.documentElement.scrollLeft"), 0);
});

test("one photo has no buttons and nothing to focus", async () => {
  await show("lonely");
  await wait(100);
  assert.equal(await run(button("Next photo")), null);
  assert.equal(await run(`${strip}.tabIndex`), -1);
});

test("a closed notice stays closed until the words change", async () => {
  const bar = `document.querySelector("section[aria-label=Notice]")`;
  await show("notice");
  await click(button("Close"));
  await expect(`${bar} === null`, true);
  assert.equal(await run("document.activeElement.id"), "next");
  await show("notice");
  assert.equal(await run(bar), null);
  await show("news");
  await expect(`${bar}?.textContent`, "Closed Tuesday");
});

test("the names pass by, and stop for a mouse, a key and the button", async () => {
  await show("names");
  const state = `getComputedStyle(document.querySelector(".logo-row-track")).animationPlayState`;
  await expect(state, "running");
  const [x, y] = await getMiddle(`document.querySelector(".logo-row-strip")`);
  await send("Input.dispatchMouseEvent", { type: "mouseMoved", x, y });
  await expect(state, "paused");
  await send("Input.dispatchMouseEvent", { type: "mouseMoved", x: 1, y: 1 });
  await expect(state, "running");
  await run(`document.querySelector(".logo-row-strip a").focus()`);
  await expect(
    `getComputedStyle(document.querySelector(".logo-row-track")).animationName`,
    "none",
  );
  await run("document.activeElement.blur()");
  await expect(state, "running");
  await clickAt(...(await getMiddle(button("Stop the names"))));
  await expect(state, "paused");
  await clickAt(...(await getMiddle(button("Let the names move"))));
  await expect(state, "running");
  // The end of the first set is where the second begins, so there is no jump.
  const jump = await run(
    `(() => { const [a, b] = document.querySelectorAll(".logo-row-names"); const track = a.parentElement;
       return Math.abs(b.offsetLeft - a.offsetLeft - track.offsetWidth / 2); })()`,
  );
  assert.ok(jump < 1, `${jump}`);
  await setMotion("reduce");
  await expect(
    `getComputedStyle(document.querySelector(".logo-row-track")).animationName`,
    "none",
  );
  assert.equal(
    await run(`${button("Stop the names")}.checkVisibility()`),
    false,
  );
});

for (const dir of ["ltr", "rtl"]) {
  test(`whoever tabs through moving names sees each one, ${dir}`, async () => {
    await run(`document.documentElement.dir = "${dir}"`);
    await show("many");
    const track = `document.querySelector(".logo-row-track")`;
    await expect(`${track}.getAnimations().length`, 1);
    const isFull = `(() => {
      const strip = document.querySelector(".logo-row-strip").getBoundingClientRect();
      const names = ${track}.getBoundingClientRect();
      return names.left <= strip.left + 1 && names.right >= strip.right - 1;
    })()`;
    // Late in the round, when the first names have long gone past.
    for (const part of [0.1, 0.5, 0.95]) {
      await run(
        `(() => { const [run] = ${track}.getAnimations(); run.currentTime = run.effect.getTiming().duration * ${part}; })()`,
      );
      assert.equal(await run(isFull), true, `no empty side at ${part}`);
    }
    await run(`${button("Stop the names")}.focus()`);
    for (let index = 0; index < 12; index++) {
      await press("Tab");
      await wait(30);
      const [text, left, right] = await run(
        `(() => {
          const strip = document.querySelector(".logo-row-strip").getBoundingClientRect();
          const name = document.activeElement.getBoundingClientRect();
          return [document.activeElement.textContent, name.left - strip.left, strip.right - name.right];
        })()`,
      );
      assert.equal(text, `Kitchen number ${index + 1}`);
      assert.ok(left >= -1 && right >= -1, `${text}: ${left}, ${right}`);
    }
    await run("document.activeElement.blur()");
    await expect(`${track}.getAnimations().length`, 1);
    assert.equal(
      await run(`document.querySelector(".logo-row-strip").scrollLeft`),
      0,
    );
  });
}

test("a gallery that goes while it is open leaves no step behind", async () => {
  await run(`history.pushState({ mine: 1 }, "")`);
  await show("gallery");
  await click(thumb(0));
  await expect(isOpen, true);
  await show("other");
  await expect("history.state?.mine", 1);
  await expect("history.state?.photoGallery", undefined);
  assert.equal(await run("document.documentElement.style.overflow"), "");
});

test("Forward opens the photo again, and Back closes it", async () => {
  await show("gallery");
  await click(thumb(1));
  await press("ArrowRight");
  await expect(counter, "3 of 9");
  await run("history.back()");
  await expect(isOpen, false);
  await run("history.forward()");
  await expect(isOpen, true);
  assert.equal(await run(counter), "3 of 9");
  await run("history.back()");
  await expect(isOpen, false);
});

test("a photo in the history opens when its page comes back", async () => {
  await show("gallery");
  await click(thumb(1));
  await expect(isOpen, true);
  // What a router does for a link in a caption.
  await run(`history.pushState({ page: "other" }, "")`);
  await show("other");
  await wait(100);
  assert.equal(await run("history.state.page"), "other", "nothing went back");
  await run("history.back()");
  await expect("!!history.state?.photoGallery", true);
  // Twice over in development, which must not look like going away.
  await show("strict");
  await wait(200);
  await expect(isOpen, true);
  assert.equal(await run(counter), "2 of 9");
  await run("history.back()");
  await expect(isOpen, false);
});

test("a notice whose words can't be read doesn't hide the next one", async () => {
  const bar = `document.querySelector("section[aria-label=Notice]")?.textContent`;
  await run(
    `window.warned = []; console.warn = (text) => warned.push(text); 0`,
  );
  await show("sale");
  await expect("warned.some((text) => text.includes('version'))", true);
  await click(button("Close"));
  await expect(bar, undefined);
  await show("other");
  await show("flood");
  await expect(bar, "Mill Lane is flooded");
  // With a version it is remembered, until the next one.
  await run("warned.length = 0");
  await show("first");
  await click(button("Close"));
  await expect(bar, undefined);
  await show("other");
  await show("first");
  await wait(100);
  assert.equal(await run(bar), undefined);
  await show("second");
  await expect(bar, "Half price until noon");
  assert.equal(await run("warned.length"), 0);
});
