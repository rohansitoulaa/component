import assert from "node:assert/strict";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { createRequire } from "node:module";
import test, { afterEach, mock } from "node:test";
import { bundle } from "./bundle.mjs";
import "./library.mjs";

/* The template for places to stay: the sums, the rules and the pages. All money
   is in whole cents. */

const lib = "../templates/places-to-stay/install/lib";
const shared = "../templates/shared/lib";
const { addDays, countNights, getToday } = await import(`${shared}/nights.ts`);
const { fillAddress } = await import(`${shared}/hand-over.ts`);
const { findMadeUp } = await import(`${shared}/find-leftovers.ts`);
const { getCost, getOffer } = await import(`${lib}/cost.ts`);
const { getSeasonPrice } = await import(`${lib}/season-price.ts`);
const { getSeasons, getWhyNot } = await import(`${lib}/rules.ts`);
const { getShape } = await import(`${lib}/shape.ts`);
const { readPlaces, readSearch, toHref, toQuery, usualParty } = await import(
  `${lib}/search.ts`
);
const { gone, places } = await import(`${lib}/places.ts`);
const { owners } = await import(`${lib}/owners.ts`);
const { agency } = await import(`${lib}/agency.ts`);
const { createFile } = await import(`${lib}/data/file.ts`);
const { chooseApi } = await import(`${lib}/data/door.ts`);
const { own } = await import(`${lib}/data/own.ts`);

/** Thursday 20 May 2027, 20:10. */
const site = { ...agency, now: "2027-05-20T20:10+02:00" };
const today = getToday(site);
const terms = { today, fees: agency.fees, usualNights: 3 };
const find = (slug) => places.find((place) => place.slug === slug);

const four = { adults: 4, children: 0, dogs: 0 };
/** Friday to Monday. */
const june = { arrive: "2027-06-11", leave: "2027-06-14" };
const search = (more) => ({ ...four, ...june, page: 1, ...more });

/** A house with one price and no rules, to change one thing at a time. */
const house = (more = {}, season = {}) => ({
  ...find("the-smithy"),
  slug: "test",
  sleeps: 6,
  dogs: 2,
  closed: undefined,
  fees: [],
  seasons: [
    {
      from: "2027-05-01",
      until: "2028-12-31",
      night: 10_000,
      minNights: 1,
      ...season,
    },
  ],
  ...more,
});
const noFees = { ...terms, fees: [] };
const cost = (place, stay, fees = []) =>
  getCost(place, { ...four, ...stay }, { ...terms, fees });

/* What it costs. */

test("the seven totals of the plan, two of them worked out by hand", () => {
  assert.equal(countNights(june.arrive, june.leave), 3);
  const expected = {
    "the-smithy": 367_00,
    "green-shutters": 438_00,
    "the-schoolhouse": 490_00,
    // Three nights at 148: 148 + 148 + 148 = 444. Cleaning once: 75.
    // Tax: four adults pay 2 each a night, so 8 a night, 24 for three.
    // 444 + 75 = 519, and 519 + 24 = 543.
    "under-the-tooth": 543_00,
    "sunny-side": 456_00,
    // Three nights at 210: 210 + 210 + 210 = 630. Cleaning once: 110.
    // The same tax of 24. 630 + 110 = 740, and 740 + 24 = 764.
    "two-barns": 764_00,
    "last-stop": 411_00,
  };
  for (const [slug, total] of Object.entries(expected)) {
    const found = getCost(find(slug), search(), terms);
    assert.equal(found.total, total, slug);
  }
  assert.deepEqual(getCost(find("under-the-tooth"), search(), terms).lines, [
    { what: "night", count: 3, each: 148_00, amount: 444_00 },
    {
      what: "fee",
      name: "Cleaning, once",
      per: "stay",
      count: 1,
      each: 75_00,
      amount: 75_00,
    },
    {
      what: "fee",
      name: "Visitor tax",
      per: "adult-night",
      count: 12,
      each: 2_00,
      amount: 24_00,
    },
  ]);
});

test("nights in two seasons cost what each of them costs", () => {
  const seasons = [
    { from: "2027-06-01", until: "2027-06-12", night: 100_00, minNights: 1 },
    { from: "2027-06-13", until: "2027-06-30", night: 150_00, minNights: 1 },
  ];
  // The nights of the 11th and 12th, and then of the 13th.
  const found = cost(house({ seasons }), june);
  assert.deepEqual(
    found.lines.map(({ count, each }) => [count, each]),
    [
      [2, 100_00],
      [1, 150_00],
    ],
  );
  assert.equal(found.total, 350_00);
});

test("a week and two nights are a week and two nights", () => {
  const place = house({}, { week: 600_00 });
  const nights = (count) =>
    cost(place, { arrive: june.arrive, leave: addDays(june.arrive, count) });
  assert.equal(nights(6).total, 600_00);
  assert.equal(nights(7).total, 600_00);
  assert.deepEqual(nights(9).lines, [
    { what: "week", count: 1, each: 600_00, amount: 600_00 },
    { what: "night", count: 2, each: 100_00, amount: 200_00 },
  ]);
  assert.equal(nights(14).total, 1200_00);
});

test("a week over two seasons isn't a week in either", () => {
  const seasons = [
    {
      from: "2027-06-01",
      until: "2027-06-14",
      night: 100_00,
      week: 1,
      minNights: 1,
    },
    {
      from: "2027-06-15",
      until: "2027-06-30",
      night: 100_00,
      week: 1,
      minNights: 1,
    },
  ];
  const stay = { arrive: "2027-06-11", leave: "2027-06-18" };
  assert.equal(cost(house({ seasons }), stay).total, 700_00);
});

test("a leap day is a night, and a change of the clocks takes none away", () => {
  const price = (arrive, leave) => cost(house(), { arrive, leave }).total;
  assert.equal(price("2028-02-28", "2028-03-01"), 200_00);
  assert.equal(price("2027-10-30", "2027-11-01"), 200_00);
  assert.equal(price("2028-03-25", "2028-03-27"), 200_00);
  assert.equal(price("2027-12-31", "2028-01-01"), 100_00);
});

test("each kind of fee counts what it says", () => {
  const party = { adults: 2, children: 3, dogs: 2 };
  const count = (per) => {
    const fees = [{ name: "Fee", amount: 1_00, per }];
    const found = getCost(house({ fees }), { ...june, ...party }, noFees);
    return found.lines.find(({ what }) => what === "fee").count;
  };
  assert.equal(count("stay"), 1);
  assert.equal(count("night"), 3);
  assert.equal(count("person-night"), 15);
  assert.equal(count("adult-night"), 6);
  assert.equal(count("dog-stay"), 2);
  assert.equal(count("person-stay"), 5);
});

test("children pay no visitor tax, and need a bed all the same", () => {
  const total = (party) =>
    getCost(find("the-smithy"), search(party), terms).total;
  // Two adults pay 12 in three nights, four pay 24.
  assert.equal(total({ adults: 4 }) - total({ adults: 2, children: 2 }), 12_00);
  const why = (party) =>
    getWhyNot(find("the-smithy"), search(party), terms)?.why;
  assert.equal(why({ adults: 2, children: 2 }), undefined);
  assert.equal(why({ adults: 2, children: 3 }), "too-many-people");
});

test("a dog is in the total, and no line says nothing", () => {
  const place = find("under-the-tooth");
  const total = (dogs) => getCost(place, search({ dogs }), terms).total;
  assert.equal(total(1) - total(0), 20_00);
  assert.equal(total(2) - total(0), 40_00);
  for (const { amount } of getCost(place, search(), terms).lines) {
    assert.ok(amount > 0);
  }
});

test("there is never a total for nights that can't be had", () => {
  const weir = getCost(find("weir-house"), search(), terms);
  assert.deepEqual(weir, { ok: false, why: "wrong-day" });
  const june2028 = { arrive: "2028-06-09", leave: "2028-06-12" };
  assert.deepEqual(getCost(find("the-smithy"), search(june2028), terms), {
    ok: false,
    why: "no-price-yet",
  });
  // One night without a price is enough.
  const over = { arrive: "2028-05-30", leave: "2028-06-02" };
  assert.equal(
    getCost(find("the-smithy"), search(over), terms).why,
    "no-price-yet",
  );
});

test("without nights a house says what the coming season costs, from real stays", () => {
  const price = (place, more = {}, on = today) =>
    getSeasonPrice(place, { ...four, ...more }, { ...terms, today: on });
  // Three nights in June: 288 + 55 + 24, as for the dates of the example.
  assert.deepEqual(price(find("the-smithy")), {
    ok: true,
    season: "this summer",
    nights: 3,
    least: 367_00,
    most: 367_00,
  });
  // Seven, from Saturday to Saturday, is the least that Weir House takes.
  assert.equal(price(find("weir-house")).nights, 7);
  // In the last days of a summer nobody comes for that one any more.
  assert.equal(price(find("the-smithy"), {}, "2027-08-20").season, "in autumn");
  // Two prices with one name are one summer, with a least and a most.
  const seasons = [
    { from: "2027-06-01", until: "2027-06-30", night: 100_00 },
    { from: "2027-07-01", until: "2027-08-31", night: 130_00 },
  ].map((season) => ({ ...season, name: "this summer", minNights: 3 }));
  const summer = getSeasonPrice(house({ seasons }), four, noFees);
  assert.deepEqual([summer.least, summer.most], [300_00, 390_00]);
});

test("every price of a season is one that somebody can ask for", () => {
  for (const place of places)
    for (const on of ["2027-05-20", "2027-08-20", "2027-11-10", "2028-01-20"]) {
      const party = { adults: 2, children: 0, dogs: 0 };
      const { season, nights, least, most } = getSeasonPrice(place, party, {
        ...terms,
        today: on,
      });
      const totals = [];
      for (const { name, from, until } of place.seasons) {
        if (name !== season || until < on) continue;
        for (
          let arrive = from > on ? from : on;
          addDays(arrive, nights - 1) <= until;
          arrive = addDays(arrive, 1)
        ) {
          const stay = { ...party, arrive, leave: addDays(arrive, nights) };
          const found = getCost(place, stay, { ...terms, today: on });
          if (found.ok) totals.push(found.total);
        }
      }
      assert.ok(totals.includes(least), `${place.slug} ${on}`);
      assert.ok(totals.includes(most), `${place.slug} ${on}`);
    }
});

test("a house without a price for a year has no price, and isn't left out", () => {
  const place = house({ seasons: [] });
  assert.equal(getSeasonPrice(place, four, terms), undefined);
  assert.deepEqual(getOffer(place, { ...four }, terms).cost, {
    ok: false,
    why: "no-price-yet",
  });
});

test("300 houses without nights take a moment and not seconds", async () => {
  const many = Array.from({ length: 300 }, (_, index) => ({
    ...places[index % places.length],
    slug: `house-${index}`,
  }));
  const agency = createFile({ places: many, owners, site });
  const wish = { adults: 2, children: 0, dogs: 0, page: 1 };
  await agency.getPlaces(wish);
  const start = performance.now();
  await agency.getPlaces(wish);
  // The plan asks for 200 ms. The rest is for a busy computer.
  assert.ok(performance.now() - start < 1000);
});

/* A season with a change day, typed in as a client says it: "June to August
   only whole weeks, Saturday to Saturday, a week costs six nights". In 2027 the
   1st of June and the 31st of August are Tuesdays. */

const saidByClient = (more = {}) => [
  { from: "2027-05-01", until: "2027-05-31", night: 120_00, minNights: 1 },
  {
    from: "2027-06-01",
    until: "2027-08-31",
    night: 120_00,
    week: 720_00,
    changeOn: 6,
    ...more,
  },
  { from: "2027-09-01", until: "2027-10-31", night: 120_00, minNights: 1 },
];
const early = { ...noFees, today: "2027-05-01" };

test("a week that reaches over the border of a summer of whole weeks belongs to the summer", () => {
  const said = house({ seasons: saidByClient() });
  // The same summer with the dates that the build names.
  const whole = house({
    seasons: saidByClient({ from: "2027-05-29", until: "2027-09-03" }),
  });
  const get = (place, arrive, leave) =>
    getOffer(place, { ...four, arrive, leave }, early).cost;
  // Six nights and not seven, at both ends.
  assert.equal(get(said, "2027-05-29", "2027-06-05").total, 720_00);
  assert.equal(get(said, "2027-08-28", "2027-09-04").total, 720_00);
  // Sunday to Saturday takes the week from everybody else.
  assert.deepEqual(get(said, "2027-05-30", "2027-06-05"), {
    ok: false,
    why: "wrong-day",
    instead: { arrive: "2027-05-29", leave: "2027-06-05" },
  });

  // Every day round both borders and every length, worked out again here:
  // Saturday 29 May to the night of Friday 3 September is the summer.
  const isSummer = (night) => night >= "2027-05-29" && night <= "2027-09-03";
  const isSaturday = (day) => new Date(`${day}T12:00Z`).getUTCDay() === 6;
  let [had, refused] = [0, 0];
  for (const [first, last] of [
    ["2027-05-15", "2027-06-13"],
    ["2027-08-14", "2027-09-13"],
  ])
    for (let arrive = first; arrive <= last; arrive = addDays(arrive, 1))
      for (let count = 1; count <= 16; count++) {
        const leave = addDays(arrive, count);
        const where = `${arrive} to ${leave}`;
        const found = get(said, arrive, leave);
        assert.deepEqual(get(whole, arrive, leave), found, where);
        const nights = Array.from({ length: count }, (_, at) =>
          addDays(arrive, at),
        );
        const summer = nights.filter(isSummer).length;
        const mayCome = !isSummer(arrive) || isSaturday(arrive);
        const mayGo = !isSummer(nights.at(-1)) || isSaturday(leave);
        assert.equal(found.ok, mayCome && mayGo, where);
        if (!found.ok) {
          refused++;
          continue;
        }
        had++;
        // Whatever can be had has only whole weeks of the summer in it.
        assert.equal(summer % 7, 0, where);
        const total = (summer / 7) * 720_00 + (count - summer) * 120_00;
        assert.equal(found.total, total, where);
      }
  assert.ok(had > 200 && refused > 200, `${had} ${refused}`);
});

test("between two summers of whole weeks a week belongs to the one it begins in", () => {
  const week = (from, until, price) => ({
    ...{ from, until, night: 200_00, week: price, changeOn: 6 },
  });
  // The 1st of July 2027 is a Thursday.
  const place = house({
    seasons: [
      week("2027-06-05", "2027-06-30", 900_00),
      week("2027-07-01", "2027-07-30", 1200_00),
    ],
  });
  const total = (arrive, leave) => cost(place, { arrive, leave }).total;
  assert.equal(total("2027-06-26", "2027-07-03"), 900_00);
  assert.equal(total("2027-07-03", "2027-07-10"), 1200_00);
  assert.equal(total("2027-06-26", "2027-07-10"), 2100_00);
});

test("nobody said how many nights: one will do, and the build lists it", () => {
  const place = house({}, { minNights: undefined });
  assert.equal(
    cost(place, { arrive: today, leave: addDays(today, 1) }).ok,
    true,
  );
});

/* What fits, and why the others don't. */

test("every reason, and nights near by that work", () => {
  const why = (place, more = {}) => getWhyNot(place, search(more), terms);
  assert.equal(why(find("the-smithy")), undefined);
  assert.deepEqual(why(find("weir-house")), {
    why: "wrong-day",
    instead: { arrive: "2027-06-12", leave: "2027-06-19" },
  });
  assert.deepEqual(why(find("trough-house")), {
    why: "too-short",
    instead: { arrive: "2027-06-11", leave: "2027-06-15" },
  });
  for (const slug of ["tonis-balcony", "behind-the-wood"]) {
    assert.deepEqual(why(find(slug)), { why: "too-many-people" });
  }
  assert.deepEqual(why(find("green-shutters"), { dogs: 1 }), {
    why: "no-dogs",
  });
  const closed = [{ from: "2027-06-13", until: "2027-06-13" }];
  assert.deepEqual(why(house({ closed })), {
    why: "closed",
    instead: { arrive: "2027-06-10", leave: "2027-06-13" },
  });
  assert.deepEqual(
    why(house(), { arrive: "2027-05-19", leave: "2027-05-21" }),
    {
      why: "over",
      instead: { arrive: "2027-05-20", leave: "2027-05-22" },
    },
  );
  assert.deepEqual(
    why(house(), { arrive: "2026-05-19", leave: "2026-05-21" }),
    {
      why: "over",
    },
  );
  assert.equal(
    why(house(), { arrive: "2029-06-01", leave: "2029-06-04" }).why,
    "no-price-yet",
  );
});

test("a day before the house shuts and the day it opens can be had", () => {
  const closed = [{ from: "2027-06-14", until: "2027-06-20" }];
  const why = (arrive, leave) =>
    getWhyNot(house({ closed }), search({ arrive, leave }), terms)?.why;
  assert.equal(why("2027-06-11", "2027-06-14"), undefined);
  assert.equal(why("2027-06-21", "2027-06-22"), undefined);
  assert.equal(why("2027-06-11", "2027-06-15"), "closed");
  assert.equal(why("2027-06-20", "2027-06-22"), "closed");
  assert.equal(why("2027-06-11", "2027-06-30"), "closed");
});

test("where people change on Saturday, they also leave on one", () => {
  const place = house({}, { changeOn: 6, minNights: 7 });
  const why = (arrive, leave) =>
    getWhyNot(place, search({ arrive, leave }), terms);
  assert.equal(why("2027-06-12", "2027-06-19"), undefined);
  assert.equal(why("2027-06-12", "2027-06-26"), undefined);
  assert.equal(why("2027-06-12", "2027-06-16").why, "too-short");
  assert.deepEqual(why("2027-06-12", "2027-06-20"), {
    why: "wrong-day",
    instead: { arrive: "2027-06-12", leave: "2027-06-26" },
  });
});

/** Always the same numbers, so a failure can be looked at again. */
function* makeSearches(count) {
  let seed = 7;
  const pick = (from, to) => {
    seed = (seed * 48_271) % 2_147_483_647;
    return from + (seed % (to - from + 1));
  };
  for (let index = 0; index < count; index++) {
    const arrive = addDays(today, pick(-3, 400));
    yield {
      adults: pick(1, 9),
      children: pick(0, 3),
      dogs: pick(0, 2),
      page: 1,
      ...(index % 10 && { arrive, leave: addDays(arrive, pick(1, 16)) }),
    };
  }
}

test("nights that are offered always work, for the same people", () => {
  let count = 0;
  for (const one of makeSearches(400)) {
    if (!one.arrive) continue;
    for (const place of places) {
      const found = getWhyNot(place, one, terms);
      if (!found?.instead) continue;
      count++;
      const stay = { ...one, ...found.instead };
      assert.equal(getWhyNot(place, stay, terms), undefined);
      assert.ok(getCost(place, stay, terms).ok);
      const nights = (some) => countNights(some.arrive, some.leave);
      assert.ok(nights(stay) >= nights(one));
      assert.ok(Math.abs(countNights(one.arrive, stay.arrive)) <= 7);
    }
  }
  assert.ok(count > 200, `${count}`);
});

/* The data. */

const api = createFile({ places, gone, owners, site });
const names = (some) => some.map(({ place }) => place.slug);

test("the search of the example: seven in the order of the road, four not", async () => {
  const { data } = await api.getPlaces(search());
  assert.deepEqual(names(data.fits), [
    "the-smithy",
    "green-shutters",
    "the-schoolhouse",
    "under-the-tooth",
    "sunny-side",
    "two-barns",
    "last-stop",
  ]);
  assert.deepEqual(
    data.others.map(({ place, cost }) => [place.slug, cost.why]),
    [
      ["weir-house", "wrong-day"],
      ["trough-house", "too-short"],
      ["tonis-balcony", "too-many-people"],
      ["behind-the-wood", "too-many-people"],
    ],
  );
  assert.equal(data.found, 7);
  assert.equal(data.total, 11);
});

test("no house is left out, and each has one total everywhere", async () => {
  for (const one of makeSearches(200)) {
    const { data } = await api.getPlaces(one);
    const listed = [...data.fits, ...data.others];
    assert.deepEqual(
      names(listed).sort(),
      places.map(({ slug }) => slug).sort(),
    );
    const slugs = names(listed);
    const some = await api.getSome(slugs, one);
    assert.deepEqual(some.data.places, listed);
    for (const { place, stay, cost } of data.fits) {
      if (!("total" in cost)) continue;
      const sum = cost.lines.reduce((all, { amount }) => all + amount, 0);
      assert.equal(sum, cost.total);
      for (const { count, each, amount } of cost.lines)
        assert.equal(count * each, amount);
      assert.ok(Number.isSafeInteger(cost.total));
      assert.deepEqual(getCost(place, stay, terms), cost);
    }
  }
});

test("order, filters and pages", async () => {
  const get = async (more) => (await api.getPlaces(search(more))).data;
  const prices = (await get({ sort: "price" })).fits.map(
    ({ cost }) => cost.total,
  );
  assert.deepEqual(
    prices,
    [...prices].sort((a, b) => a - b),
  );
  assert.equal((await get({ sort: "beds" })).fits[0].place.slug, "two-barns");
  const large = await get({ bedrooms: 4 });
  assert.deepEqual(names(large.fits), ["under-the-tooth", "two-barns"]);

  // 300 houses in three valleys, only one of them with a road.
  const many = Array.from({ length: 300 }, (_, index) => ({
    ...house(),
    slug: `house-${index}`,
    area: ["Upper", "Lower", "Lake"][index % 3],
    road:
      index % 3 === 0 ? { minutesUp: 300 - index, stop: "Stop" } : undefined,
  }));
  const agency = createFile({ places: many, owners, site });
  const page = async (more) => (await agency.getPlaces(search(more))).data;
  const first = await page();
  assert.equal(first.fits.length, 24);
  assert.equal(first.pages, 13);
  assert.equal(first.found, 300);
  assert.ok(first.fits.every(({ place }) => place.area === "Upper"));
  assert.equal(first.fits[0].place.slug, "house-297");
  // A page after the last one is the last one.
  const last = await page({ page: 99 });
  assert.equal(last.search.page, 13);
  assert.equal(last.fits.length, 12);
  const lake = await page({ area: "Lake" });
  assert.equal(lake.found, 100);
  assert.equal(lake.total, 100);
  assert.equal(names((await page({ page: 6 })).fits)[0], "house-61");
});

test("the pages go on through those that don't fit, so none is left out", async () => {
  const many = getManyHouses(300, 6);
  const agency = createFile({ places: many, owners, site });
  const seen = [];
  const first = (await agency.getPlaces(search({ adults: 5 }))).data;
  for (let page = 1; page <= first.pages; page++) {
    const { data } = await agency.getPlaces(search({ adults: 5, page }));
    seen.push(...names(data.fits), ...names(data.others));
  }
  assert.equal(seen.length, 300);
  assert.equal(new Set(seen).size, 300);
});

test("a house that's gone names the two beside it", async () => {
  const { data } = await api.getGone("the-mill");
  assert.equal(data.name, "The Mill");
  // It stood at twelve minutes, between eleven and fourteen.
  assert.deepEqual(
    data.near.map(({ slug }) => slug),
    ["green-shutters", "tonis-balcony"],
  );
  assert.equal((await api.getGone("never-there")).ok, false);
  assert.equal((await api.getGone("the-smithy")).ok, false);
});

test("some houses come in the order asked for, and one that's gone is named", async () => {
  const { data } = await api.getSome(
    ["last-stop", "the-mill", "the-smithy", "last-stop"],
    search(),
  );
  assert.deepEqual(names(data.places), ["last-stop", "the-smithy"]);
  assert.deepEqual(data.gone, ["the-mill"]);
  assert.equal((await api.getPlace("the-smithy")).data.name, "The Smithy");
  assert.deepEqual(await api.getPlace("the-mill"), {
    ok: false,
    problem: "not-found",
  });
});

test("your own data never falls back to the file", async () => {
  assert.equal(chooseApi("file", { file: api, own }), api);
  const mine = chooseApi("own", { file: api, own });
  for (const ask of Object.values(mine)) {
    assert.deepEqual(await ask([], search()), {
      ok: false,
      problem: "failed",
    });
  }
});

/* The search in an address. */

test("what can't be right in an address is dropped, and the rest stays", () => {
  const read = (params) => readSearch(params, { today });
  const none = { adults: 2, children: 0, dogs: 0, page: 1 };
  assert.deepEqual(read({}), none);
  assert.deepEqual(
    read({
      ...june,
      adults: "4",
      children: "1",
      dogs: "2",
      area: "The valley",
      bedrooms: "3",
      sort: "price",
      page: "2",
    }),
    {
      ...june,
      adults: 4,
      children: 1,
      dogs: 2,
      area: "The valley",
      bedrooms: 3,
      sort: "price",
      page: 2,
    },
  );
  for (const wrong of [
    { arrive: june.arrive },
    { arrive: june.leave, leave: june.arrive },
    { arrive: "2027-06-31", leave: "2027-07-02" },
    { arrive: "2027-06-11", leave: "2027-12-11" },
    { arrive: ["2027-06-11", "x"], leave: june.leave },
    { adults: "0" },
    { adults: "2.5" },
    { adults: "99" },
    { children: "-1" },
    { dogs: "many" },
    { bedrooms: "0" },
    { sort: "stars" },
    // Three nights in one house and seven in another can't be compared.
    { sort: "price" },
    { page: "0" },
  ]) {
    assert.deepEqual(read(wrong), none, JSON.stringify(wrong));
  }
  // More than any house takes is a question with an answer.
  assert.equal(read({ adults: "12" }).adults, 12);
});

test("an old link keeps the people and says that its nights are over", () => {
  const old = { arrive: "2027-05-01", leave: "2027-05-04", adults: "3" };
  assert.deepEqual(readSearch(old, { today }), {
    adults: 3,
    children: 0,
    dogs: 0,
    page: 1,
    isOver: true,
  });
});

test("a search becomes an address and the same search again", () => {
  for (const one of [
    { adults: 2, children: 0, dogs: 0, page: 1 },
    search(),
    search({ children: 1, dogs: 2, area: "The valley", bedrooms: 2 }),
    search({ sort: "price", page: 3 }),
  ]) {
    const query = Object.fromEntries(new URLSearchParams(toQuery(one)));
    assert.deepEqual(readSearch(query, { today }), one);
  }
  assert.equal(
    toQuery(search()),
    "arrive=2027-06-11&leave=2027-06-14&adults=4",
  );
});

test("up to three houses are in an address, each once, in their order", () => {
  const href = toHref(site, "/ask", search(), ["last-stop", "the-smithy"]);
  const query = new URL(href, "https://stays.example").searchParams;
  assert.deepEqual(readPlaces(query.getAll("places")), [
    "last-stop",
    "the-smithy",
  ]);
  // The boxes of a form without scripts are one entry each.
  assert.deepEqual(readPlaces(["a", "b", "a", "c", "d"]), ["a", "b", "c"]);
  assert.deepEqual(readPlaces("a,,<b>,c"), ["a", "c"]);
  assert.deepEqual(readPlaces(undefined), []);
});

/* How the site looks for how many houses. */

test("the number of houses decides what the site has", () => {
  const make = (count, more) =>
    getShape(Array.from({ length: count }, () => ({ ...house(), ...more })));
  assert.deepEqual(getShape(places), {
    first: "list",
    hasFilters: false,
    hasBedrooms: true,
    groups: [{ area: "The valley", count: 11, hasRoad: true }],
  });
  assert.equal(make(15).hasFilters, false);
  assert.equal(make(16).hasFilters, true);
  assert.equal(make(60).first, "list");
  assert.equal(make(60).perPage, undefined);
  assert.equal(make(61).first, "areas");
  assert.equal(make(61).perPage, 24);
  assert.equal(make(8, { road: undefined }).groups[0].hasRoad, false);
});

/* The eleven houses. */

test("the houses are complete and can't contradict themselves", () => {
  assert.equal(places.length, 11);
  assert.equal(owners.length, 7);
  assert.equal(new Set(places.map(({ slug }) => slug)).size, 11);
  const amounts = (value) =>
    Object.values(value).flatMap((one) =>
      typeof one === "object" && one ? amounts(one) : [one],
    );
  for (const place of places) {
    const { slug, seasons, closed = [], fees, extras = [] } = place;
    assert.ok(
      owners.some((owner) => owner.slug === place.owner),
      slug,
    );
    const isInOrder = (some) =>
      some.every(
        ({ from, until }, index) =>
          from <= until && (index === 0 || some[index - 1].until < from),
      );
    // One with a change day counts over those beside it.
    const others = seasons.filter(({ changeOn }) => changeOn === undefined);
    assert.ok(isInOrder(others) && isInOrder(closed), slug);
    assert.ok(isInOrder(getSeasons(place)), slug);
    for (const { night, week = 0 } of seasons) assert.ok(week < night * 7);
    const money = [
      ...seasons.flatMap(({ night, week = 1 }) => [night, week]),
      ...[...fees, ...extras].map(({ amount }) => amount),
    ];
    for (const amount of money) {
      assert.ok(Number.isInteger(amount) && amount > 0, slug);
    }
    // In one place only, or it is paid twice.
    for (const { name } of agency.fees)
      assert.ok(!fees.some((fee) => fee.name === name), slug);
    // Every night from the clock of the example to the end of May has a price
    // or is closed.
    for (let day = today; day < "2028-06-01"; day = addDays(day, 1)) {
      assert.ok(
        [...seasons, ...closed].some(
          ({ from, until }) => from <= day && day <= until,
        ),
        `${slug} ${day}`,
      );
    }
  }
  assert.ok(amounts(places).every((one) => one !== undefined));
});

test("no house says where it stands, that it is free, or anything with a dash", () => {
  const text = JSON.stringify([places, owners]);
  assert.doesNotMatch(
    text,
    /\b(free|available|\d left|popular|booked|stunning|cosy|hidden gem)\b/i,
  );
  assert.doesNotMatch(text, /—|\blat\b|\blng\b|\bstreet\b|key box|@/i);
});

/* What moved to the shared folder. */

test("an address with gaps gets the nights, in the order the system wants", () => {
  const address = {
    address: "https://rooms.example/h",
    withNights:
      "https://rooms.example/h?a={arrive}&l={leave}&n={nights}&g={guests}",
  };
  assert.equal(
    fillAddress(address, { ...june, guests: 4 }, "DD/MM/YYYY"),
    "https://rooms.example/h?a=11%2F06%2F2027&l=14%2F06%2F2027&n=3&g=4",
  );
  assert.equal(fillAddress(address, { guests: 4 }), address.address);
});

test("the numbers that Germany keeps for films are found", () => {
  const count = (label) => findMadeUp({ label }).length;
  for (const label of [
    "+49 89 99998 114",
    "tel:+498999998114",
    "089 99998-000",
    "+49 (0)89 99998 999",
  ]) {
    assert.equal(count(label), 1, label);
  }
  for (const label of ["+49 89 99997 114", "+49 30 99998 114", "€89 99 998"]) {
    assert.equal(count(label), 0, label);
  }
  assert.equal(findMadeUp(agency.phone).length, 1);
});

/* The pages. */

const install = "../templates/places-to-stay/install";
const { getOwnersWithPage } = await import(`${lib}/owned.ts`);
const { getManyHouses } =
  await import("../templates/places-to-stay/demos/many-houses.ts");
const { sayExtras, sayMoney } = await import(`${lib}/words.ts`);
const { getPages } = await import(`${lib}/pages.ts`);
const { beforeAnswers, firstHouses, firstOwners } = await import(
  `${lib}/../../demos/first-week.ts`
);
const { hasPosition } = await import(`${lib}/photo-positions.ts`);
const { getHouseChecks } = await import(`${lib}/leftovers.ts`);
const { exampleNames, exampleWords } = await import(`${lib}/example-names.ts`);
const { getBusinessData, getLeftovers, getLlmsText } = await import(
  `${shared}/launch.ts`
);
const { trapField } = await import(`${shared}/trap.ts`);

const { NODE_ENV } = process.env;
afterEach(() => {
  mock.restoreAll();
  delete process.env.REQUEST_URL;
  delete agency.now;
  if (NODE_ENV === undefined) delete process.env.NODE_ENV;
  else process.env.NODE_ENV = NODE_ENV;
});

const pageNames = {
  home: "HomePage",
  place: "PlacePage",
  side: "SidePage",
  ask: "AskPage",
  answer: "AnswerPage",
  around: "AroundPage",
  people: "PeoplePage",
  owner: "OwnerPage",
  "not-found": "NotFoundPage",
  failed: "FailedPage",
  areas: "AreasPage",
  gone: "GonePage",
  loading: "LoadingPage",
  legal: "LegalPage",
};
const code = bundle(
  `
  import { renderToString } from "react-dom/server";
  ${Object.entries(pageNames)
    .map(
      ([file, name]) =>
        `import { ${name} } from "@/templates/places-to-stay/install/components/site/${file}-page";`,
    )
    .join("\n")}
  globalThis.stayPages = {
    ${Object.values(pageNames)
      .map(
        (name) => `${name}: (props) => renderToString(<${name} {...props} />)`,
      )
      .join(",\n")}
  };
`,
  {
    "next/image": `export default function Image({ src, alt }) {
      return <img src={src} alt={alt} />;
    }`,
    "next/link": `export default function Link({ scroll, prefetch, replace, ...props }) {
      return <a {...props} />;
    }`,
    "next/navigation": `export const useRouter = () => ({ push() {} });`,
  },
);
new Function("require", code)(createRequire(import.meta.url));
const pages = Object.fromEntries(
  Object.entries(globalThis.stayPages).map(([name, render]) => [
    name,
    (props) => render(props).replaceAll("<!-- -->", ""),
  ]),
);
/** What people read or hear, without the code round it. */
const toText = (html) =>
  [
    html
      .replaceAll(/<(script|style)[^>]*>.*?<\/\1>/gs, "")
      .replaceAll(/<[^>]*>/g, "\n"),
    ...[...html.matchAll(/(?:alt|aria-label|title)="([^"]*)"/g)].map(
      ([, text]) => text,
    ),
  ].join("\n");

const onSend = async () => ({ sent: true });
const allOwners = (await api.getOwners()).data;
const getData = async (one) => (await api.getPlaces(one)).data;
const getSome = async (slugs, one) => (await api.getSome(slugs, one)).data;
const shown = { agency: site, today };

const renderHome = async (one) =>
  pages.HomePage({ ...shown, page: await getData(one), kept: [] });
const renderPlace = async (slug, one, more = {}) => {
  const [offer] = (await getSome([slug], one)).places;
  return pages.PlacePage({
    ...shown,
    search: one,
    offer,
    owners: allOwners,
    ...more,
  });
};
const renderSide = async (slugs, one) =>
  pages.SidePage({ ...shown, search: one, ...(await getSome(slugs, one)) });
const renderAsk = async (slugs, one, more = {}) =>
  pages.AskPage({
    ...shown,
    search: one,
    ...(await getSome(slugs, one)),
    onSend,
    action: "/ask/send",
    ...more,
  });
const engine = {
  ...site,
  booking: {
    kind: "engine",
    address: "https://book.example/varnside",
    withNights:
      "https://book.example/varnside?from={arrive}&to={leave}&guests={guests}",
  },
};

/** Every page in every state that an address can bring about. */
async function renderAll() {
  const no = { ...usualParty, page: 1 };
  const large = createFile({ places: getManyHouses(300, 6), owners, site });
  const many = (await large.getPlaces(no)).data;
  const three = ["the-smithy", "under-the-tooth", "last-stop"];
  const all = {
    "/": await renderHome(no),
    "/ found": await renderHome(search()),
    "/ by price": await renderHome(search({ sort: "price" })),
    "/ none": await renderHome(search({ adults: 12 })),
    "/ over": await renderHome({ ...no, isOver: true }),
    "/side-by-side": await renderSide(three, search()),
    "/side-by-side empty": await renderSide([], no),
    "/side-by-side gone": await renderSide(
      ["the-mill", "weir-house"],
      search(),
    ),
    "/ask": await renderAsk(three, search()),
    "/ask empty": await renderAsk([], no),
    "/ask without nights": await renderAsk(["the-smithy"], no),
    "/ask gone": await renderAsk(["the-mill", "the-smithy"], search()),
    "/ask none": await renderAsk(["weir-house"], search()),
    "/ask/sent": pages.AnswerPage({ ...shown, answer: { sent: true } }),
    "/ask/not-sent": pages.AnswerPage({ ...shown, answer: { sent: false } }),
    "/ask/not-sent-over": pages.AnswerPage({
      ...shown,
      answer: { sent: false, why: "over" },
    }),
    "/ask/not-sent-changed": pages.AnswerPage({
      ...shown,
      answer: { sent: false, why: "changed" },
    }),
    "/ask four": await renderAsk([...three, "two-barns"], search()),
    "/side-by-side four": await renderSide([...three, "two-barns"], search()),
    "/ engine": pages.HomePage({
      ...shown,
      agency: engine,
      page: await getData(search()),
      kept: [],
    }),
    "/ask engine": await renderAsk(three, search(), { agency: engine }),
    "/places/last-stop engine": await renderPlace("last-stop", search(), {
      agency: engine,
    }),
    "/ many": pages.AreasPage({
      ...shown,
      search: no,
      shape: many.shape,
      kept: [],
    }),
    "/places": pages.HomePage({ ...shown, page: many, kept: [] }),
    "/ loading": pages.LoadingPage({ ...shown, search: no }),
    "/places/the-mill": pages.GonePage({
      ...shown,
      search: search(),
      gone: (await api.getGone("the-mill")).data,
    }),
    "/imprint": pages.LegalPage({ agency: site, page: site.legal.imprint }),
    "/privacy": pages.LegalPage({ agency: site, page: site.legal.privacy }),
    "/valley": pages.AroundPage({ ...shown, owners: allOwners }),
    "/keys": pages.PeoplePage({ ...shown, owners: allOwners }),
    "/404": pages.NotFoundPage(shown),
    failed: pages.FailedPage(shown),
  };
  for (const { slug } of places) {
    all[`/places/${slug}`] = await renderPlace(slug, no);
    all[`/places/${slug} with nights`] = await renderPlace(slug, search());
  }
  for (const owner of getOwnersWithPage(allOwners)) {
    const { places: houses } = await getSome(
      owner.houses.map(({ slug }) => slug),
      no,
    );
    all[`/owners/${owner.slug}`] = pages.OwnerPage({ ...shown, owner, houses });
  }
  return all;
}

const claims =
  /\b(free|available|availability|vacan\w*|left|last (one|house|chance)|popular|taken|fully booked|sold out|hurry|is yours|was €|people are|stars?|rating|reviews?)\b/i;

test("no page says that a house is free or taken, has stars or hurries anybody", async () => {
  for (const [path, html] of Object.entries(await renderAll())) {
    // Rooms on the left side of a house, and the button to a booking system,
    // which does know the nights.
    const text = toText(html)
      .replaceAll(/(ground floor|upstairs|top), left/gi, "")
      .replaceAll(path.includes("engine") ? "See if it’s free" : /$^/g, "");
    assert.doesNotMatch(text, claims, path);
    assert.doesNotMatch(html, /aggregateRating|reviewRating|"offers"/, path);
  }
});

test("only nothing is booked, wherever booking is named", async () => {
  for (const [path, html] of Object.entries(await renderAll())) {
    const rest = toText(html)
      .replaceAll("You haven’t booked anything yet", "")
      .replaceAll(
        /Nothing is booked|looks? in the book\b|opens the book\b/g,
        "",
      );
    assert.doesNotMatch(
      rest,
      /\b(book(ed|ing)?|reserv\w*|confirm\w*)\b/i,
      path,
    );
  }
  const all = await renderAll();
  assert.match(toText(all["/ask/sent"]), /You haven’t booked anything yet/);
  assert.match(toText(all["/ask"]), /Nothing is booked and nothing is paid/);
});

test("one price: in the list, on the house, side by side, in the question and in what Resi gets", async () => {
  agency.now = site.now;
  process.env.REQUEST_URL = "https://forms.example/stays";
  const fetched = mock.method(globalThis, "fetch", async () => ({ ok: true }));
  mock.method(console, "info", () => {});
  let compared = 0;
  for (const one of makeSearches(200)) {
    const { fits } = await getData(one);
    // Without nights nothing can be asked for.
    const three = one.arrive ? fits.slice(0, 3) : [];
    if (three.length === 0) continue;
    const slugs = three.map(({ place }) => place.slug);
    const totals = three.map(({ cost }) => sayMoney(site, cost.total));
    const has = (html, where) => {
      for (const [index, total] of totals.entries())
        assert.ok(html.includes(total), `${total} of ${slugs[index]} ${where}`);
    };
    has(await renderHome({ ...one, sort: undefined, page: 1 }), "in the list");
    has(await renderSide(slugs, one), "side by side");
    has(await renderAsk(slugs, one), "in the question");
    const house = await renderPlace(slugs[0], one);
    assert.ok(house.includes(totals[0]), `${totals[0]} on ${slugs[0]}`);

    const form = new FormData();
    const { adults, children, dogs, arrive, leave } = one;
    for (const [key, value] of Object.entries({
      ...{ adults, children, dogs, arrive, leave },
      places: slugs.join(","),
      name: "Hanna Beck",
      email: "hanna@beck.example",
      total: "1",
    }))
      form.set(key, String(value));
    assert.deepEqual(await sendQuestion(form), { sent: true });
    const { body } = fetched.mock.calls.at(-1).arguments[1];
    assert.equal(
      body.get("houses"),
      three
        .map(
          ({ place }, index) => `${index + 1}. ${place.name}, ${totals[index]}`,
        )
        .join("\n"),
    );
    compared++;
  }
  assert.ok(compared > 50, `${compared} searches`);
});

test("without nights the season stands at the price, and nobody can ask yet", async () => {
  const no = { ...usualParty, page: 1 };
  const all = {
    list: await renderHome(no),
    house: await renderPlace("the-smithy", no),
  };
  for (const html of Object.values(all)) {
    assert.match(html, /€355/);
    assert.match(html, /3 nights this summer, 2 of you, everything in/);
    assert.doesNotMatch(toText(html), /\bfrom €/);
  }
  assert.match(all.house, /href="#nights"[^>]*>Pick nights/);
  assert.doesNotMatch(all.house, /href="\/ask/);
});

test("a fourth house is named on the page that has no room for it", async () => {
  const four = ["the-smithy", "under-the-tooth", "last-stop", "two-barns"];
  for (const render of [renderAsk, renderSide]) {
    const text = toText(await render(four, search()));
    assert.match(
      text,
      /Three is all that fits, so Two Barns isn’t with them\./,
    );
  }
  const html = await renderAsk(four, search());
  assert.match(
    html,
    /name="places"[^>]*value="the-smithy,under-the-tooth,last-stop"/,
  );
  assert.doesNotMatch(
    toText(await renderAsk(four.slice(0, 3), search())),
    /all that fits/,
  );
});

test("the box to keep a house is called what it says", async () => {
  const html = await renderHome({ ...usualParty, page: 1 });
  assert.match(html, /<input[^>]*aria-label="Keep Weir House"/);
});

test("with a booking system every button goes there with the nights, and nothing is sent", async () => {
  const html = await renderAsk(["the-smithy", "last-stop"], search(), {
    agency: engine,
  });
  const links = [...html.matchAll(/href="(https:\/\/book[^"]*)"/g)];
  assert.equal(links.length, 2);
  for (const [, href] of links)
    assert.match(href, /from=2027-06-11&amp;to=2027-06-14&amp;guests=4/);
  assert.doesNotMatch(html, /<form/);
  // The prices are the ones of the list.
  assert.match(html, /€367/);
});

test("no price is for a night, except in the sum", async () => {
  for (const [path, html] of Object.entries(await renderAll()))
    assert.doesNotMatch(toText(html), /€[\d.,]+ (a|per) night/i, path);
});

test("every house that doesn't fit is there with its reason", async () => {
  for (const one of makeSearches(60)) {
    const { others } = await getData(one);
    const text = toText(await renderHome({ ...one, page: 1 }));
    for (const { place, cost } of others) {
      assert.equal(cost.ok, false);
      assert.ok(text.includes(place.name), place.slug);
    }
    const reasons = text.match(
      /people at most|No dogs\.|dogs? at most|[a-z]+ to [a-z]+ until|nights at least|Shut from|hasn’t set/gi,
    );
    assert.ok((reasons?.length ?? 0) >= others.length);
  }
  const none = toText(await renderHome(search({ adults: 12 })));
  assert.match(none, /The most is ten, in Two Barns\./);
});

test("every page has one h1, and no dash, straight quote or broken letter", async () => {
  for (const [path, html] of Object.entries(await renderAll()))
    assert.equal(html.match(/<h1/g)?.length, 1, path);
  const look = (value) => {
    if (typeof value === "string") {
      assert.doesNotMatch(value, /\uFFFD/);
      if (!/^(https?|tel):/.test(value)) assert.doesNotMatch(value, /—|['"]/);
    } else if (value && typeof value === "object")
      Object.values(value).forEach(look);
  };
  [agency, places, owners].forEach(look);
  const folder = new URL("../templates/places-to-stay/", import.meta.url);
  for (const file of readdirSync(folder, { recursive: true })) {
    if (/\.tsx?$/.test(file))
      assert.ok(
        !readFileSync(
          new URL(file.replaceAll("\\", "/"), folder),
          "utf8",
        ).includes("\uFFFD"),
        file,
      );
  }
});

test("the form posts, and no link or answer carries a name or address", async () => {
  const html = await renderAsk(["the-smithy", "last-stop"], search());
  const [form] = html.match(/<form [^>]*method="post"[^>]*>/i);
  assert.match(form, /action="\/ask\/send"/);
  assert.match(html, new RegExp(`<input[^>]*name="${trapField}"`));
  assert.match(html, /name="places"[^>]*value="the-smithy,last-stop"/);

  agency.now = site.now;
  mock.method(console, "error", () => {});
  mock.method(console, "info", () => {});
  const { POST } = await import(`${install}/app/ask/send/route.ts`);
  const post = async (changes) =>
    (
      await POST(
        new Request("https://stays.example/ask/send", {
          method: "POST",
          body: ask(changes),
        }),
      )
    ).headers.get("location");
  process.env.REQUEST_URL = "https://forms.example/stays";
  mock.method(globalThis, "fetch", async () => ({ ok: true }));
  assert.equal(await post({}), "/ask/sent");
  assert.equal(
    await post({ arrive: "2027-05-01", leave: "2027-05-04" }),
    "/ask/not-sent-over",
  );
  assert.equal(await post({ places: "the-mill" }), "/ask/not-sent-changed");
  assert.equal(await post({ email: "hanna" }), "/ask/not-sent");
});

/* What nobody can avoid, and what somebody can choose. */

const bare = beforeAnswers(site);
const cabins = firstHouses;
const lake = createFile({ places: cabins, owners: firstOwners, site: bare });

async function renderBare(agency = bare) {
  const no = { ...usualParty, page: 1 };
  const props = { agency, today };
  const ids = ["cabin-1", "cabin-2"];
  const owners = (await lake.getOwners()).data;
  const some = (await lake.getSome(ids, search())).data;
  const early = (await lake.getSome(ids, no)).data;
  const place = (offer, one) =>
    pages.PlacePage({ ...props, search: one, offer, owners });
  return {
    home: pages.HomePage({
      ...props,
      page: (await lake.getPlaces(no)).data,
      kept: [],
    }),
    found: pages.HomePage({
      ...props,
      page: (await lake.getPlaces(search())).data,
      kept: [],
    }),
    place: place(early.places[0], no),
    "place with nights": place(some.places[0], search()),
    side: pages.SidePage({ ...props, search: search(), ...some }),
    ask: pages.AskPage({ ...props, search: search(), ...some, onSend }),
    around: agency.pages.around && pages.AroundPage({ ...props, owners }),
    people: agency.pages.people && pages.PeoplePage({ ...props, owners }),
    sent: pages.AnswerPage({ ...props, answer: { sent: true } }),
    "not sent": pages.AnswerPage({ ...props, answer: { sent: false } }),
    failed: pages.FailedPage(props),
    404: pages.NotFoundPage(props),
  };
}
/** Friday to Monday in May, when any day will do. */
const may = { arrive: "2027-05-21", leave: "2027-05-24" };

test("everything is only in where nothing can come on top", async () => {
  const text = async (slug, one) => toText(await renderPlace(slug, one));
  assert.match(await text("the-smithy", search()), /3 nights, everything in/);
  const wood = await text("under-the-tooth", search());
  assert.match(wood, /3 nights, every fee in/);
  assert.match(
    wood,
    /Not in it, and only if you want it:\s+A second load of wood: €25/,
  );
  for (const [path, html] of Object.entries(await renderBare()))
    assert.doesNotMatch(html, /everything in/i, path);
});

test("an extra says what it comes to for these people, and is in no total", async () => {
  const say = (per, more = {}) => {
    const place = house({ extras: [{ name: "Extra", amount: 12_00, per }] });
    const wish = { adults: 4, children: 2, dogs: 1, ...june, ...more };
    const offer = getOffer(place, wish, noFees);
    assert.equal(offer.cost.total, 300_00);
    return sayExtras(site, [offer])[0];
  };
  assert.equal(say("stay"), "Extra: €12");
  assert.equal(say("person-stay"), "Extra: €72 for six");
  assert.equal(say("night"), "Extra: €36 for 3 nights");
  assert.equal(say("person-night"), "Extra: €216 for six, 3 nights");
  assert.equal(say("dog-stay"), "Extra: €12 for one dog");
  assert.equal(say("dog-stay", { dogs: 0 }), undefined);

  // On the page of the house, in the question and in the message.
  const offers = (
    await lake.getSome(["cabin-1", "cabin-2"], { ...search(), ...may })
  ).data;
  const line = "Bed linen, if you don’t bring your own: €48 for four";
  assert.deepEqual(sayExtras(site, offers.places), [line]);
  const props = { agency: bare, today, search: search(may) };
  const house1 = pages.PlacePage({
    ...props,
    offer: offers.places[0],
    owners: firstOwners.map((one) => ({ ...one, houses: [] })),
  });
  assert.ok(house1.includes(line));
  assert.ok(pages.AskPage({ ...props, ...offers, onSend }).includes(line));
  // Only one of two has it, so it says which.
  const two = (await api.getSome(["the-smithy", "under-the-tooth"], search()))
    .data;
  assert.deepEqual(sayExtras(site, two.places), [
    "Under the Tooth. A second load of wood: €25",
  ]);
});

test("what nobody knows yet is on no page, without a gap where it was", async () => {
  for (const [path, html] of Object.entries(await renderBare())) {
    const text = toText(html);
    assert.doesNotMatch(html, /tel:|mailto:|href=""|<img/, path);
    assert.doesNotMatch(
      text,
      /undefined|null|NaN|\{\w+\}|\bRing\b|\b0 (bed|bath)/,
      path,
    );
    assert.doesNotMatch(text, /€\d+ min|, ,|^\s*,/m, path);
    assert.equal(html.match(/<h1/g)?.length, 1, path);
  }
  const all = await renderBare();
  assert.match(toText(all.home), /Sleeps \d, dogs welcome/);
  assert.match(toText(all.home), /We answer in the evening/);
  assert.doesNotMatch(toText(all.side), /Bedrooms|Bathrooms|Up the road/);
  assert.match(all.home, /href="\/ask"/);

  const llms = getLlmsText(bare, { intro: "x", pages: [], facts: [] });
  assert.doesNotMatch(llms, /Phone|Email|Address|undefined/);
  const data = JSON.parse(
    JSON.stringify(getBusinessData(bare, { image: "/a" })),
  );
  for (const key of [
    "telephone",
    "email",
    "address",
    "openingHoursSpecification",
  ])
    assert.ok(!(key in data), key);
  const open = getLeftovers(bare, {
    words: [],
    checks: getHouseChecks(bare, cabins),
  })
    .map(({ text }) => text)
    .join("\n");
  for (const what of ["phone", "email", "address", "bedrooms", "bathrooms"])
    assert.match(
      open,
      new RegExp(`Not known yet, so no page says it: ${what}`),
    );
  assert.match(open, /legal\.company/);
  assert.match(open, /how many nights at least/);
  assert.match(open, /nobody has said how many: Cabin 1/);
});

test("the build names the two dates that would fit a summer of whole weeks", () => {
  const asked = getHouseChecks(bare, cabins)
    .map(({ text }) => text)
    .filter((text) => text.startsWith("Ask the client"));
  assert.equal(asked.length, 1);
  assert.match(asked[0], /2027-06-01 \(Tuesday\) until 2027-08-31 \(Tuesday\)/);
  assert.match(asked[0], /write from "2027-05-29" until "2027-09-03"/);
  assert.match(asked[0], /: Cabin 1, Cabin 2, Cabin 3/);
});

test("one owner of everything has no page and no list of one", async () => {
  const owners = (await lake.getOwners()).data;
  assert.deepEqual(getOwnersWithPage(owners), []);
  assert.doesNotMatch((await renderBare()).people, /owners, /);
  assert.ok(
    !getPages(bare, owners).some(({ path }) => path.includes("owners")),
  );
});

test("a page that is taken out is linked from nowhere", async () => {
  const { people, around } = bare.pages;
  const cases = [
    [{ around: { ...around, path: "/boat" } }, "/boat", "/keys"],
    [{ people }, "/keys", "/valley"],
    [{}, "/", "/keys"],
  ];
  const owners = (await lake.getOwners()).data;
  for (const [pages, has, hasNot] of cases) {
    const agency = { ...bare, pages };
    const { home, 404: lost } = await renderBare(agency);
    assert.ok(home.includes(`href="${has}"`), has);
    for (const html of [home, lost])
      assert.ok(!html.includes(`href="${hasNot}"`), hasNot);
    const paths = getPages(agency, owners).map(({ path }) => path);
    assert.ok(paths.includes(has) && !paths.includes(hasNot));
  }
});

test("without a house's bedrooms nobody can leave houses out by them", async () => {
  const { data } = await lake.getPlaces(search({ ...may, bedrooms: 4 }));
  assert.equal(data.total, 6);
  assert.equal(data.shape.hasBedrooms, false);
});

test("the names that the build looks for are those of the example", () => {
  const names = [...places, ...gone].map(({ name }) => name);
  assert.deepEqual(
    [...exampleNames].sort(),
    [agency.name, agency.owner, ...names].sort(),
  );
  const text = JSON.stringify([agency, places, owners]);
  for (const { name } of owners) assert.ok(exampleWords.includes(name), name);
  for (const word of exampleWords)
    assert.match(text, new RegExp(`\\b${word}\\b`, "i"), word);
});

test("a photo that says where it was taken is found", () => {
  /** What a camera writes in front of a photo, with these fields. */
  const write = (isLittle, fields) => {
    const bytes = Buffer.alloc(16 + fields.length * 12);
    const put = (value, at, size) =>
      isLittle
        ? bytes.writeUIntLE(value, at, size)
        : bytes.writeUIntBE(value, at, size);
    bytes.write(isLittle ? "II*\0" : "MM\0*", 0, "latin1");
    put(8, 4, 4);
    put(fields.length, 8, 2);
    fields.forEach((field, index) => put(field, 10 + index * 12, 2));
    return Buffer.concat([Buffer.from("....Exif\0\0", "latin1"), bytes]);
  };
  for (const isLittle of [true, false]) {
    assert.equal(hasPosition(write(isLittle, [0x010f, 0x8825])), true);
    assert.equal(hasPosition(write(isLittle, [0x010f, 0x8769])), false);
  }
  assert.equal(hasPosition(Buffer.from('exif:GPSLatitude="47,3N"')), true);
  assert.equal(hasPosition(Buffer.from("II*\0")), false);
  assert.equal(hasPosition(Buffer.alloc(0)), false);
});

/* The question. */

const { sendQuestion } = await import(`${lib}/send-question.ts`);

function ask(changes = {}) {
  const form = new FormData();
  const all = {
    ...{ ...june, adults: "4", children: "0", dogs: "0" },
    places: "under-the-tooth,the-smithy",
    name: "Hanna Beck",
    email: "hanna@beck.example",
    note: "A bad knee.",
    ...changes,
  };
  for (const [key, value] of Object.entries(all)) form.set(key, value);
  return form;
}

test("it posts the houses in order, the nights and who asks, and nothing else", async () => {
  agency.now = site.now;
  process.env.REQUEST_URL = "https://forms.example/stays";
  const fetched = mock.method(globalThis, "fetch", async () => ({ ok: true }));
  assert.deepEqual(await sendQuestion(ask({ card: "4242" })), { sent: true });
  const [url, { body, method }] = fetched.mock.calls[0].arguments;
  assert.equal(url, process.env.REQUEST_URL);
  assert.equal(method, "POST");
  assert.deepEqual(Object.fromEntries(body), {
    houses: "1. Under the Tooth, €543\n2. The Smithy, €367",
    nights: "11 to 14 June, 3 nights",
    ...june,
    people: "4 adults",
    extras: "Under the Tooth. A second load of wood: €25",
    name: "Hanna Beck",
    email: "hanna@beck.example",
    note: "A bad knee.",
  });
});

test("what can't be right isn't sent, and the answer says why", async () => {
  agency.now = site.now;
  process.env.REQUEST_URL = "https://forms.example/stays";
  mock.method(console, "info", () => {});
  const fetched = mock.method(globalThis, "fetch", async () => ({ ok: true }));
  for (const wrong of [
    { arrive: "" },
    { leave: june.arrive },
    { places: "" },
    { name: " " },
    { name: "x".repeat(201) },
    { email: "hanna@beck" },
    { email: "hanna@beck.example\nBcc: all@example.com" },
    { note: "x".repeat(2001) },
    { [trapField]: "https://cheap.example" },
  ])
    assert.deepEqual(await sendQuestion(ask(wrong)), { sent: false });
  for (const places of [
    "weir-house",
    "the-smithy,the-mill",
    "the-smithy,weir-house",
  ])
    assert.deepEqual(await sendQuestion(ask({ places })), {
      sent: false,
      why: "changed",
    });
  assert.deepEqual(
    await sendQuestion(ask({ arrive: "2027-05-01", leave: "2027-05-04" })),
    { sent: false, why: "over" },
  );
  assert.equal(fetched.mock.callCount(), 0);
});

test("it says so when nobody will read it", async () => {
  agency.now = site.now;
  mock.method(console, "error", () => {});
  process.env.NODE_ENV = "production";
  assert.deepEqual(await sendQuestion(ask()), { sent: false });
  process.env.REQUEST_URL = "https://forms.example/stays";
  mock.method(globalThis, "fetch", async () => ({ ok: false, status: 500 }));
  assert.deepEqual(await sendQuestion(ask()), { sent: false });
});

/* What a client replaces, and what a search engine reads. */

test("an owner has no number or address of their own, and no house says where it stands", () => {
  assert.doesNotMatch(JSON.stringify(owners), /@|\d{4}/);
  const text = JSON.stringify(places).replaceAll(/https:[^"]+/g, "");
  assert.doesNotMatch(text, /@|\+\d|coordinates|latitude|key ?box/i);
});

test("the pages in meta.ts are pages of the site", async () => {
  const { default: meta } = await import("../templates/places-to-stay/meta.ts");
  const paths = getPages(site, allOwners).map(({ path }) => path);
  for (const { path } of meta.demos[0].pages) {
    if (path === "/404") continue;
    const [bare] = path.split("?");
    const old = gone.map(({ slug }) => `/places/${slug}`);
    const hidden = ["/side-by-side", "/ask", "/imprint", "/privacy", ...old];
    assert.ok([...paths, ...hidden].includes(bare), path);
  }
});

test("the build lists what a house still lacks", () => {
  const empty = { title: "Privacy", parts: [] };
  const real = { company: "A real one", imprint: empty, privacy: empty };
  const list = (houses, more) =>
    getHouseChecks({ ...site, legal: real, ...more }, houses)
      .map(({ text }) => text)
      .join("\n");
  assert.equal(list(places), "");
  assert.match(list(places, { legal: site.legal }), /Made up, in `legal`/);
  const [first, second] = places;
  assert.match(
    list([first, { ...second, photos: first.photos }]),
    /One photo for more than one house: Weir House, The Smithy/,
  );
  assert.match(list([{ ...first, photos: [] }]), /No photo yet/);
  assert.match(list([{ ...first, seasons: [] }]), /No price for the next/);
  const said = { ...first, fees: [], line: "Cleaning is €60." };
  assert.match(list([said], { fees: [] }), /A fee in a sentence/);
});

test("what runs in the browser doesn't bring the houses with it", () => {
  const folder = new URL(`${install}/components/site/`, import.meta.url);
  for (const file of readdirSync(folder)) {
    const text = readFileSync(new URL(file, folder), "utf8");
    if (!text.startsWith('"use client"')) continue;
    assert.doesNotMatch(
      text,
      /^import (?!type).*lib\/(agency|places|owners|data)"/m,
      file,
    );
  }
});

// The preview runs in the browser, so only an installed site would notice.
test("a page on the server never calls a function from a client file", () => {
  const src = new URL("../", import.meta.url);
  const root = new URL(`${install}/`, import.meta.url);
  const isClient = (url) =>
    [".tsx", ".ts"].some((ending) => {
      const file = new URL(`${url.href}${ending}`);
      return (
        existsSync(file) &&
        readFileSync(file, "utf8").startsWith('"use client"')
      );
    });
  for (const file of readdirSync(root, { recursive: true })) {
    if (!/\.tsx?$/.test(file)) continue;
    const from = new URL(file.replaceAll("\\", "/"), root);
    const text = readFileSync(from, "utf8");
    if (text.startsWith('"use client"')) continue;
    for (const [, names, path] of text.matchAll(
      /import \{([^}]*)\} from "([@.][^"]*)"/g,
    )) {
      const url = path.startsWith("@/")
        ? new URL(path.slice(2), src)
        : new URL(path, from);
      const called = names
        .split(",")
        .map((name) => name.trim())
        .filter((name) => /^[a-z]/.test(name) && !name.startsWith("type "));
      if (called.length > 0 && isClient(url))
        assert.fail(`${file} calls ${called} from ${path}`);
    }
  }
});

test("inside Magpie every link stays in the preview", async () => {
  const base = "/site/places-to-stay";
  const html = pages.HomePage({
    agency: { ...site, base },
    today,
    page: await getData(search()),
    kept: [],
  });
  for (const [, href] of html.matchAll(/<a [^>]*href="([^"]+)"/g))
    assert.match(href, /^(\/site\/places-to-stay([/?]|$)|tel:|mailto:|#)/);
});
