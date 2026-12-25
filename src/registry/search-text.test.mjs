import assert from "node:assert/strict";
import test from "node:test";
import { find, namesIn } from "./library.mjs";

const first = {
  "count up": "count-up",
  "a number that counts up": "count-up",
  typewriter: "typewriter",
  "one letter at a time": "typewriter",
  "kinetic typography": "kinetic-text",
  "letters flipping": "kinetic-text",
  "letters flipping and spinning into a word": "kinetic-text",
  glitch: "glitch",
  "a picture that breaks up like it is malfunctioning": "glitch",
};

for (const [query, name] of Object.entries(first)) {
  test(`"${query}" finds ${name} first`, () => {
    assert.equal(find(query)[0], name, find(query).slice(0, 5).join(", "));
  });
}

test("Text has the four", () => {
  assert.deepEqual(namesIn("Text").toSorted(), [
    "count-up",
    "glitch",
    "kinetic-text",
    "typewriter",
  ]);
});

test("naming text still finds the inputs that hold it", () => {
  assert.equal(find("text field")[0], "text-field");
  assert.equal(find("text area")[0], "text-area");
});
