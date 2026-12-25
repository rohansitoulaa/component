import assert from "node:assert/strict";
import { createRequire } from "node:module";
import test from "node:test";
import { bundle } from "./bundle.mjs";
import { find } from "./library.mjs";

const code = bundle(`
  import { renderToString } from "react-dom/server";
  import { RoomDetail } from "@/library/room-detail/room-detail";
  import { RoomList } from "@/library/room-list/room-list";
  globalThis.hotel = {
    list: (props) => renderToString(<RoomList title="Rooms" {...props} />),
    detail: (props) => renderToString(<RoomDetail title="Room 5" {...props} />),
  };
`);
new Function("require", code)(createRequire(import.meta.url));
const { list, detail } = globalThis.hotel;
const words = (page) => page.replaceAll("<!-- -->", "");

const room = (number, more) => ({
  name: `Room ${number}`,
  href: `/rooms/${number}`,
  price: 145,
  ...more,
});
const rooms = (count) =>
  Array.from({ length: count }, (_, index) => room(index + 1));
const widths = (page) =>
  [...page.matchAll(/<li class="[^"]*?lg:col-span-(\d+)/g)].map((found) =>
    Number(found[1]),
  );

test("rooms: every row is full, whatever their number", () => {
  for (let count = 1; count <= 9; count++) {
    const found = widths(list({ rooms: rooms(count) }));
    assert.equal(found.length, count);
    let used = 0;
    for (const width of found) {
      used += width;
      assert.ok(used <= 12, `${count} rooms: ${found}`);
      if (used === 12) used = 0;
    }
    assert.equal(used, 0, `${count} rooms: ${found}`);
  }
});

test("rooms: the wide window changes sides from row to row", () => {
  assert.deepEqual(widths(list({ rooms: rooms(6) })), [6, 3, 3, 3, 3, 6]);
  assert.deepEqual(
    widths(list({ rooms: rooms(6), wideSide: "end" })),
    [3, 3, 6, 6, 3, 3],
  );
});

test("rooms: each is one link, called by its name", () => {
  const page = list({ rooms: [room(5, { detail: "Over the garden" })] });
  const links = [...page.matchAll(/<a [^>]*href="([^"]+)"[^>]*>(.*?)<\/a>/g)];
  assert.deepEqual(
    links.map((link) => [link[1], link[2]]),
    [["/rooms/5", "Room 5"]],
  );
});

test("rooms: a price can be missing, free or where it starts", () => {
  assert.doesNotMatch(list({ rooms: [room(1, { price: undefined })] }), /£/);
  assert.match(list({ rooms: [room(1, { price: 0 })] }), /£0/);
  assert.match(
    words(list({ rooms: [room(1, { from: true })] })),
    />from <span[^>]*>£145<\/span> a night</,
  );
});

test("rooms: without a photo the name is shown, and read once", () => {
  const page = list({ rooms: [room(6)] });
  assert.match(page, /<p aria-hidden="true"[^>]*>Room 6<\/p>/);
  const pictured = list({ rooms: [room(6, { image: "photo" })] });
  assert.doesNotMatch(pictured, /aria-hidden/);
});

test("room: several photos can be reached by keyboard and are counted", () => {
  const page = detail({ photos: ["a", "b", "c"], photosLabel: "Room 5" });
  assert.match(page, /<ul tabindex="0" aria-label="Room 5"/);
  assert.match(page, />1 of 3</);
});

test("room: a single photo is neither a stop nor counted", () => {
  const page = detail({ photos: ["a"] });
  assert.doesNotMatch(page, /tabindex/);
  assert.doesNotMatch(page, /1 of 1/);
});

test("room: what is missing leaves no empty part", () => {
  const page = detail({});
  assert.doesNotMatch(page, /<(ul|dl|a|p)[ >]/);
  assert.match(page, /<h1/);
});

for (const [query, name] of [
  ["rooms list", "room-list"],
  ["hotel rooms", "room-list"],
  ["guesthouse", "room-list"],
  ["hotel room page", "room-detail"],
  ["room detail", "room-detail"],
]) {
  test(`"${query}" finds ${name} at the top`, () => {
    assert.ok(find(query).slice(0, 2).includes(name), find(query).join(", "));
  });
}
