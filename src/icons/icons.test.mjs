import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import test from "node:test";
import "./testing.mjs";

const { getDrawing, getIcons, getWallText } = await import("./data.ts");
const { libraries } = await import("./licences.ts");
const { unpackWall } = await import("./wall.ts");
const { withStroke } = await import("./drawing.ts");
const { playSteps } = await import("./one-pass.ts");

const root = new URL("../../", import.meta.url);
const readJson = (path) => JSON.parse(readFileSync(new URL(path, root)));
const icons = getIcons();
const drawings = icons.map(({ id }) => getDrawing(id));
const getParts = (parts) =>
  parts.flatMap((part) =>
    typeof part === "string" ? [] : [part, ...getParts(part.children ?? [])],
  );

test("every icon has a drawing, a name, a category and a licence", () => {
  assert.ok(icons.length > 0);
  assert.equal(new Set(icons.map(({ id }) => id)).size, icons.length);
  for (const [index, icon] of icons.entries()) {
    assert.equal(drawings[index]?.id, icon.id);
    assert.match(icon.id, /^[a-z0-9-]+$/);
    assert.ok(icon.id.endsWith(icon.slug), icon.id);
    for (const key of ["name", "category", "concept", "motion", "source"]) {
      assert.ok(icon[key], `${icon.id} has no ${key}`);
    }
    assert.ok(libraries[icon.library].styles[icon.style], icon.id);
  }
});

test("no data file holds an icon that isn't listed", () => {
  const listed = new Set(icons.map(({ id }) => id));
  const folder = new URL("src/icons/data/", root);
  for (const name of readdirSync(folder)) {
    if (!name.endsWith(".jsonl")) continue;
    const lines = readFileSync(new URL(name, folder), "utf8").trimEnd();
    for (const line of lines.split("\n")) {
      assert.ok(
        listed.has(JSON.parse(line).id),
        `${name}: ${line.slice(0, 60)}`,
      );
    }
  }
});

test("no excluded icon is served", () => {
  const excluded = readJson("docs/icons/excluded.json");
  assert.ok(excluded.length > 0);
  for (const { id, style } of excluded) {
    // An entry names one icon or a whole style.
    assert.ok(Boolean(id) !== Boolean(style));
    const served = icons.filter((icon) =>
      id ? icon.id === id : icon.style === style,
    );
    assert.deepEqual(served, [], id ?? style);
    if (id) assert.equal(getDrawing(id), undefined);
  }
});

test("every icon moves, ends at rest and never repeats for ever", () => {
  for (const { id, steps = ["animate"], children } of drawings) {
    const moving = getParts(children).filter(({ variants }) => variants);
    const poses = steps.map((step) => [step].flat()[0]);
    assert.ok(moving.length > 0, id);
    for (const { variants } of moving) {
      const { normal } = variants;
      for (const [name, pose] of Object.entries(variants)) {
        if (name === "normal") continue;
        assert.ok(poses.includes(name), `${id} never uses ${name}`);
        for (const [key, value] of Object.entries(pose)) {
          if (key === "transition" || key === "transitionEnd") continue;
          assert.ok(key in normal, `${id}: ${key} has no resting value`);
          assert.ok(![value].flat().includes(null), `${id}: ${key}`);
        }
      }
    }
    for (const pose of poses) {
      assert.ok(
        moving.some(({ variants }) => pose in variants),
        `${id}: nothing has ${pose}`,
      );
    }
    // JSON turns Infinity into null.
    assert.ok(!JSON.stringify(children).includes(":null"), id);
  }
});

test("the list for the page holds every version once", () => {
  const versions = unpackWall(JSON.parse(getWallText())).flatMap(
    (icon) => icon.versions,
  );
  assert.deepEqual(
    versions.map(({ id }) => id).sort(),
    icons.map(({ id }) => id).sort(),
  );
});

test("a line version leads wherever an icon has one", () => {
  const isFilled = ({ style }) => style === "kubai-two-tone";
  const all = unpackWall(JSON.parse(getWallText()));
  for (const { name, versions } of all) {
    const filled = versions.findIndex(isFilled);
    if (filled !== -1) assert.ok(versions.slice(filled).every(isFilled), name);
  }
  // Some icons exist only in two tones, and they stay.
  assert.ok(all.some(({ versions }) => isFilled(versions[0])));
});

test("another line width keeps thinner parts thinner", () => {
  const drawing = getDrawing("lucide-animated-airplane");
  const { svg, children } = withStroke(drawing, 3);
  assert.equal(svg.strokeWidth, "3");
  assert.equal(children[1].attrs.strokeWidth, 1.5);
  assert.equal(drawing.children[1].attrs.strokeWidth, "1");
});

/** Like Motion's controls: a pose that another one takes over never ends. */
function createControls(seconds) {
  const started = [];
  let isTaken = false;
  let current;
  return {
    started,
    start(pose) {
      if (current) current.isReplaced = true;
      const move = (current = { isReplaced: false });
      started.push(pose);
      return new Promise((resolve) => {
        setTimeout(() => {
          if (move.isReplaced) isTaken = true;
          else {
            current = undefined;
            resolve();
          }
        }, seconds * 1000);
      });
    },
    wasTakenOver: () => isTaken,
  };
}

test("a step that takes over the one before it still comes to rest", async () => {
  const controls = createControls(0.03);
  const steps = ["first", ["second", 0.01], "third", ["last", 0.01]];
  for (let round = 1; round <= 2; round++) {
    const pass = playSteps(controls, steps, () => true).then(() => "rested");
    const tooLate = new Promise((resolve) => setTimeout(resolve, 2000));
    assert.equal(await Promise.race([pass, tooLate]), "rested");
    assert.equal(controls.started.length, round * 5);
    assert.equal(controls.started.at(-1), "normal");
  }
  assert.ok(controls.wasTakenOver());
});

test("a pass that is called off starts nothing more", async () => {
  const controls = createControls(0.01);
  await playSteps(controls, ["first", "second"], () => false);
  assert.deepEqual(controls.started, ["first"]);
});

test("the volume icon rests with its sound on", () => {
  const { children } = getDrawing("lucide-animated-volume");
  assert.equal(children.length, 3);
  for (const { variants } of children.slice(1)) {
    assert.deepEqual(variants.normal, { opacity: 1, pathLength: 1 });
  }
});
