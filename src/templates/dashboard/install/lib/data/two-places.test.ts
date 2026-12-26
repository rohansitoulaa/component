/* Nobody may reach into another place. The door knows who is asking, but only
   lib/data/own.ts knows whose row it is, so this tries every function as
   somebody from a second place, with the ids of the first. A new function is
   tried too.

     npx tsx --test lib/data/two-places.test.ts

   With `data: "own"` in lib/setup.ts it asks lib/data/own.ts, and it writes. So
   it only runs on a copy on this computer, never through a tunnel to the real
   one. Fill in `copy`, and put what sends emails into its test mode. If the
   address is in a file, and a file says "server-only":

     npx tsx --env-file=.env.local --conditions=react-server --test lib/data/two-places.test.ts
*/
import assert from "node:assert/strict";
import test from "node:test";
import { setup } from "../setup";
import type { Data } from "./api";
import { checkPlaces, refuseUnlessLocal, stayLocal } from "./check-places";
import { createExample, toApi } from "./example";
import type { Me } from "./types";

const copy = {
  /** What lib/data/own.ts connects to. */
  address: process.env.DATABASE_URL,
  /** An owner in each of two places, by their ids in the copy. */
  first: { person: "", place: "" },
  second: { person: "", place: "" },
};

const makeOwner = ({ person, place }: typeof copy.first): Me => ({
  id: person,
  name: "Somebody",
  role: "owner",
  does: "",
  place: {
    id: place,
    name: "Somewhere",
    nightEndsAt: "06:00",
    owner: { id: person, name: "Somebody" },
  },
});

/** Two kitchens that know nothing of each other. */
function getExamples() {
  const first = { person: "p1", place: "k1" };
  const second = { person: "p1", place: "k2" };
  const kitchens = {
    k1: toApi(createExample({ meId: "p1" })),
    k2: toApi(createExample({ fullness: "first", placeId: "k2" })),
  };
  const data = Object.fromEntries(
    Object.keys(kitchens.k1).map((name) => [
      name,
      (me: Me, ...given: unknown[]) => {
        const kitchen = kitchens[me.place.id as keyof typeof kitchens];
        const answer = kitchen[name as keyof typeof kitchen];
        return (answer as (...given: unknown[]) => unknown)(...given);
      },
    ]),
  ) as unknown as Data;
  return { data, first, second };
}

async function getCopy() {
  refuseUnlessLocal(copy.address);
  const { first, second } = copy;
  for (const id of [first.person, first.place, second.person, second.place])
    assert.ok(id, "Fill in the two people in `copy` first.");
  // Only now, so that it can't have connected to anything before.
  const { own } = await import("./own");
  return { data: own, first, second };
}

test("nobody reaches into another place", async () => {
  const leaveLocal = stayLocal();
  try {
    const { data, first, second } =
      setup.data === "example" ? getExamples() : await getCopy();
    const wrong = await checkPlaces(data, makeOwner(first), makeOwner(second));
    assert.deepEqual(wrong, []);
  } finally {
    leaveLocal();
  }
});
