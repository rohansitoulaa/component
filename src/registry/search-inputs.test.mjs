import assert from "node:assert/strict";
import test from "node:test";
import { find, namesIn } from "./library.mjs";

const first = {
  textbox: "text-field",
  "email field with an error message": "text-field",
  "floating label": "text-field",
  "multiline text": "text-area",
  "a message box that grows": "text-area",
  "character count": "text-area",
  dropdown: "select",
  "choose a country": "select",
  checkbox: "checkbox",
  "to-do list": "checkbox",
  "accept the terms": "checkbox",
  "radio button": "radio-group",
  "one choice out of a few": "radio-group",
  "search bar": "search-field",
  "magnifying glass": "search-field",
  password: "password-field",
  login: "password-field",
  "password strength": "password-field",
  otp: "code-input",
  "verification code from a text message": "code-input",
  quantity: "number-stepper",
  "how many guests": "number-stepper",
  "plus and minus": "number-stepper",
  "price range": "slider",
  "volume slider": "slider",
  chips: "choice-chips",
  "tag input": "tag-input",
  "drag and drop files": "file-upload",
  "attach a photo": "file-upload",
  "colour picker": "color-picker",
  "color picker": "color-picker",
  hex: "color-picker",
  "date picker": "date-picker",
  "date range": "date-picker",
  "check in": "date-picker",
  birthday: "date-picker",
  "time picker": "time-picker",
  "opening hours": "time-picker",
  combobox: "combobox",
  autocomplete: "combobox",
  "searchable select": "combobox",
  "find a customer": "combobox",
  "star rating": "rating",
};

for (const [query, name] of Object.entries(first)) {
  test(`"${query}" finds ${name} first`, () => {
    assert.equal(find(query)[0], name, find(query).slice(0, 5).join(", "));
  });
}

test("chips still finds Tag Input near the top", () => {
  assert.ok(find("chips").slice(1, 3).includes("tag-input"));
});

test("a yes or no question finds Checkbox and Switch", () => {
  const found = find("yes or no question");
  for (const name of ["checkbox", "switch"]) {
    assert.ok(found.includes(name), found.join(", "));
  }
});

test("Inputs has the seventeen", () => {
  assert.deepEqual(namesIn("Inputs").toSorted(), [
    "checkbox",
    "code-input",
    "color-picker",
    "combobox",
    "date-picker",
    "file-upload",
    "number-stepper",
    "password-field",
    "radio-group",
    "rating",
    "search-field",
    "select",
    "slider",
    "tag-input",
    "text-area",
    "text-field",
    "time-picker",
  ]);
});

test("form finds inputs before anything else", () => {
  const inputs = namesIn("Inputs");
  const found = find("form field");
  assert.ok(inputs.includes(found[0]));
  // Not just the first few: an input never comes after something else.
  const firstOther = found.findIndex((name) => !inputs.includes(name));
  assert.ok(
    firstOther < 0 ||
      found.slice(firstOther).every((name) => !inputs.includes(name)),
    found.join(", "),
  );
});
