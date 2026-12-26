import assert from "node:assert/strict";
import test from "node:test";
import "./library.mjs";

/* The sums and the rules of the template for places to stay. There is no page
   yet. All money is in whole cents. */

const lib = "../templates/places-to-stay/install/lib";
const shared = "../templates/shared/lib";
const { addDays, countNights, getToday } = await import(`${shared}/nights.ts`);
const { fillAddress } = await import(`${shared}/hand-over.ts`);
const { findMadeUp } = await import(`${shared}/find-leftovers.ts`);
const { getCheapest, getCost, getOffer } = await import(`${lib}/cost.ts`);
const { getWhyNot } = await import(`${lib}/rules.ts`);
const { getShape } = await import(`${lib}/shape.ts`);
const { readSearch, toQuery } = await import(`${lib}/search.ts`);
const { places } = await import(`${lib}/places.ts`);
const { owners } = await import(`${lib}/owners.ts`);
const { varnside } = await import(`${lib}/varnside.ts`);
const { createFile } = await import(`${lib}/data/file.ts`);
const { chooseApi } = await import(`${lib}/data/door.ts`);
const { own } = await import(`${lib}/data/own.ts`);

/** Thursday 20 May 2027, 20:10. */
const site = { ...varnside, now: "2027-05-20T20:10+02:00" };
const today = getToday(site);
const terms = { today, fees: varnside.fees };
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
const noFees = { today, fees: [] };
const cost = (place, stay, fees = []) =>
  getCost(place, { ...four, ...stay }, { today, fees });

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
      count: 1,
      each: 75_00,
      amount: 75_00,
    },
    { what: "fee", name: "Visitor tax", count: 12, each: 2_00, amount: 24_00 },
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

test('"from" is a whole stay with everything in, that somebody can ask for', () => {
  const two = { adults: 2, children: 0, dogs: 0 };
  const from = getCheapest(find("the-smithy"), two, terms);
  // January: three nights at 62 are 186. Cleaning 55, and 2 x 3 x 2 tax is 12.
  // 186 + 55 + 12 = 253.
  assert.equal(from.total, 253_00);
  assert.equal(from.stay.arrive.slice(0, 7), "2028-01");
  assert.equal(countNights(from.stay.arrive, from.stay.leave), 3);

  for (const place of places) {
    const found = getCheapest(place, two, terms);
    assert.ok(found, place.slug);
    assert.equal(getWhyNot(place, found.stay, terms), undefined, place.slug);
    assert.equal(getCost(place, found.stay, terms).total, found.total);
    assert.ok(found.stay.arrive < addDays(today, 366));
  }
});

test('"from" is as low as trying every day and length', () => {
  const two = { adults: 2, children: 0, dogs: 0 };
  const lowest = (place) => {
    let low = Infinity;
    for (let day = 0; day < 366; day++) {
      for (let count = 1; count <= 21; count++) {
        const arrive = addDays(today, day);
        const stay = { ...two, arrive, leave: addDays(arrive, count) };
        const found = getCost(place, stay, terms);
        if (found.ok) low = Math.min(low, found.total);
      }
    }
    return low;
  };
  // A week for less than its five nights, and a season that is hard to get into.
  const odd = [
    house({}, { minNights: 5, week: 400_00 }),
    house({
      seasons: [
        { from: today, until: "2027-07-04", night: 90_00, minNights: 2 },
        { from: "2027-07-05", until: "2027-07-08", night: 10_00, minNights: 6 },
        { from: "2027-07-09", until: "2028-07-01", night: 80_00, minNights: 2 },
      ],
      closed: [{ from: "2027-08-01", until: "2027-12-24" }],
    }),
  ];
  // Shut for all but a few days here and there, in a season with one weekday.
  odd.push(
    house(
      {
        closed: [
          { from: "2027-06-01", until: "2027-09-10" },
          { from: "2027-09-19", until: "2028-02-04" },
        ],
      },
      { changeOn: 6, minNights: 7, week: 500_00 },
    ),
  );
  for (const place of [...places, ...odd]) {
    const { total } = getCheapest(place, two, terms);
    assert.equal(total, lowest(place), place.slug);
  }
});

test("a house without a price for a year has no price, and isn't left out", () => {
  const place = house({ seasons: [] });
  assert.equal(getCheapest(place, four, terms), undefined);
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

const api = createFile({ places, owners, site });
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
      if (!cost.ok) continue;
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
  const areas = ["The valley"];
  const read = (params) => readSearch(params, { today, areas });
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
    { area: "Elsewhere" },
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
  assert.deepEqual(readSearch(old, { today, areas: [] }), {
    adults: 3,
    children: 0,
    dogs: 0,
    page: 1,
    isOver: true,
  });
});

test("a search becomes an address and the same search again", () => {
  const areas = ["The valley"];
  for (const one of [
    { adults: 2, children: 0, dogs: 0, page: 1 },
    search(),
    search({ children: 1, dogs: 2, area: "The valley", bedrooms: 2 }),
    search({ sort: "price", page: 3 }),
  ]) {
    const query = Object.fromEntries(new URLSearchParams(toQuery(one)));
    assert.deepEqual(readSearch(query, { today, areas }), one);
  }
  assert.equal(
    toQuery(search()),
    "arrive=2027-06-11&leave=2027-06-14&adults=4",
  );
});

/* How the site looks for how many houses. */

test("the number of houses decides what the site has", () => {
  const make = (count, more) =>
    getShape(Array.from({ length: count }, () => ({ ...house(), ...more })));
  assert.deepEqual(getShape(places), {
    first: "list",
    hasFilters: false,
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
    assert.ok(isInOrder(seasons) && isInOrder(closed), slug);
    for (const { night, week = 0 } of seasons) assert.ok(week < night * 7);
    const money = [
      ...seasons.flatMap(({ night, week = 1 }) => [night, week]),
      ...[...fees, ...extras].map(({ amount }) => amount),
    ];
    for (const amount of money) {
      assert.ok(Number.isInteger(amount) && amount > 0, slug);
    }
    // In one place only, or it is paid twice.
    for (const { name } of varnside.fees)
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
  assert.equal(findMadeUp(varnside.phone).length, 1);
});
