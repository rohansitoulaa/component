import assert from "node:assert/strict";
import test from "node:test";
import { find, namesIn } from "./library.mjs";

const first = {
  "pop in": "pop-in",
  "pop-in": "pop-in",
  overshoot: "pop-in",
  "it bounces into view instead of just appearing": "pop-in",
  "goes a little past where it is going, then settles back": "pop-in",
  burst: "burst",
  "lines and dots shoot out": "burst",
  particles: "particles",
  confetti: "particles",
  "tiny pieces fly out and scatter": "particles",
  "light sweep": "light-sweep",
  "a band of light glides across a surface": "light-sweep",
  "impact shake": "impact-shake",
  "screen shake": "impact-shake",
  "the whole frame shakes when something lands": "impact-shake",
};

for (const [query, name] of Object.entries(first)) {
  test(`"${query}" finds ${name} first`, () => {
    assert.equal(find(query)[0], name, find(query).slice(0, 5).join(", "));
  });
}

test("beside other words, effect describes and doesn't list the category", () => {
  const effects = namesIn("Effects");
  for (const [query, name] of [
    ["typing effect", "typewriter"],
    ["glitch effect", "glitch"],
  ]) {
    assert.equal(find(query)[0], name, query);
  }
  for (const query of ["type effect", "typing effect", "hover effect"]) {
    const found = find(query);
    assert.ok(!found.some((name) => effects.includes(name)), query);
  }
});
