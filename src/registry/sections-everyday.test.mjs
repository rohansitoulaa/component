import assert from "node:assert/strict";
import { createRequire } from "node:module";
import test from "node:test";
import { bundle } from "./bundle.mjs";
import { find } from "./library.mjs";

const page = {};
new Function(
  "require",
  "window",
  bundle(`
    import { createElement } from "react";
    import { renderToString } from "react-dom/server";
    import { CallToAction } from "@/library/call-to-action/call-to-action";
    import { LogoRow } from "@/library/logo-row/logo-row";
    import { NotFound } from "@/library/not-found/not-found";
    import { NoticeBar } from "@/library/notice-bar/notice-bar";
    import { PhotoCarousel } from "@/library/photo-carousel/photo-carousel";
    import { PhotoGallery } from "@/library/photo-gallery/photo-gallery";
    const all = { CallToAction, LogoRow, NotFound, NoticeBar, PhotoCarousel, PhotoGallery };
    window.render = (name, props) => renderToString(createElement(all[name], props));
  `),
)(createRequire(import.meta.url), page);
const { render } = page;

const count = (html, text) => html.split(text).length - 1;

test("every row of the wall is full, for any number and shape of photos", () => {
  const shapes = [
    [1, 9],
    [9, 1],
    [3, 2],
    [2, 3],
    [1, 1],
    [0, 0],
  ];
  for (const length of [1, 2, 3, 7, 40]) {
    const photos = Array.from({ length }, (_, index) => {
      const [width, height] = shapes[index % shapes.length];
      return { image: null, width, height };
    });
    const html = render("PhotoGallery", { title: "Kiln", photos });
    for (const size of ["phone", "tablet", "desktop"]) {
      const shares = [
        ...html.matchAll(
          new RegExp(`--${size}:calc\\(\\(100% - \\d+px\\) \\* ([\\d.]+)`, "g"),
        ),
      ].map(([, share]) => Number(share));
      assert.equal(shares.length, length);
      let row = 0;
      for (const share of shares) {
        row += share;
        assert.ok(row < 1.001, `${length} photos on a ${size}: ${row}`);
        if (row > 0.999) row = 0;
      }
      assert.equal(row, 0, `the last of ${length} on a ${size}`);
    }
  }
});

test("without scripts a photo is a link to itself", () => {
  const html = render("PhotoGallery", {
    title: "Kiln",
    photos: [{ image: null, width: 3, height: 2, href: "/kiln.jpg" }],
  });
  assert.match(html, /<a href="\/kiln\.jpg"/);
});

test("words in a notice can't end its script", () => {
  const html = render("NoticeBar", {
    children: "Closed </script><b>today</b> & “tomorrow”",
  });
  const script = html.match(/<script>(.*?)<\/script>/s)[1];
  assert.match(script, /\\u003c\/script>/);
  // It runs, and hides the bar that was closed with these words.
  const bar = { hidden: false };
  const document = { currentScript: { parentElement: bar } };
  const storage = {
    getItem: () => "Closed </script><b>today</b> & “tomorrow”",
  };
  new Function("document", "localStorage", script)(document, storage);
  assert.equal(bar.hidden, true);
});

test("a notice that has to stay has no script and no button", () => {
  const html = render("NoticeBar", { children: "Flooded", closable: false });
  assert.doesNotMatch(html, /<script|<button/);
});

test("names that move are read once", () => {
  const items = [{ name: "Ostlerie" }, { name: "Kelp", logo: "K" }];
  const still = render("LogoRow", { title: "Kitchens", items });
  assert.equal(count(still, "Ostlerie"), 1);
  assert.doesNotMatch(still, /<button/);
  const moving = render("LogoRow", { title: "Kitchens", items, moving: true });
  assert.equal(count(moving, "Ostlerie"), 2);
  assert.equal(count(moving, '<ul aria-hidden="true" inert=""'), 1);
});

test("the last word has one button in every layout", () => {
  for (const layout of ["line", "photo", "panel"]) {
    const html = render("CallToAction", {
      title: "It’s 23:40.",
      layout,
      image: "photo",
      action: { label: "Write", href: "/a" },
      quietAction: { label: "Read", href: "/b" },
    });
    assert.equal(count(html, "bg-primary "), 1, layout);
    assert.equal(count(html, "<a "), 2, layout);
  }
});

test("a wrong address gets a heading, a search and a number", () => {
  const html = render("NotFound", {
    title: "Blown off",
    places: [{ label: "Leaks", href: "/leaks" }],
    search: { action: "/search" },
    phone: { label: "555-0142", href: "tel:5550142" },
  });
  assert.match(html, /<h1/);
  assert.match(html, /<form role="search"[^>]* action="\/search"/);
  assert.match(html, /name="q"/);
  assert.match(html, /href="tel:5550142"/);
});

const first = {
  "photo carousel": "photo-carousel",
  "image slider": "photo-carousel",
  slideshow: "photo-carousel",
  lightbox: "photo-gallery",
  "photo gallery": "photo-gallery",
  "client logos": "logo-row",
  "logo marquee": "logo-row",
  "call to action section": "call-to-action",
  "announcement bar": "notice-bar",
  "404 page": "not-found",
  "page not found": "not-found",
};
for (const [query, name] of Object.entries(first)) {
  test(`"${query}" finds ${name} first`, () => {
    assert.equal(find(query)[0], name);
  });
}
