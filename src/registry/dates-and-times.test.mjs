import assert from "node:assert/strict";
import { createRequire } from "node:module";
import test from "node:test";
import { bundle } from "./bundle.mjs";

const code = bundle(`
  import { renderToString } from "react-dom/server";
  import * as dates from "@/library/date-picker/date-picker";
  import * as times from "@/library/time-picker/time-picker";
  import { Rating } from "@/library/rating/rating";
  import { Combobox, takeLatest } from "@/library/combobox/combobox";
  const { DatePicker } = dates;
  const { TimePicker } = times;
  globalThis.inputs = {
    ...dates, ...times, takeLatest,
    date: (props) => renderToString(<DatePicker label="Day" name="day" {...props} />),
    time: (props) => renderToString(<TimePicker label="Time" name="time" {...props} />),
    rating: (props) => renderToString(<Rating label="Stay" name="stars" {...props} />),
    combobox: (props) => renderToString(<Combobox label="Town" name="town"
      options={[{ value: "a", label: "Aber" }, { value: "b", label: "Bree" }]} {...props} />),
  };
`);
new Function("require", code)(createRequire(import.meta.url));
const { inputs } = globalThis;
const { addDays, addMonths, parseDay, parseTime, getTimes } = inputs;

const today = "2026-12-26";
const read = (text, locale = "en-GB", limits = {}) =>
  parseDay(text, locale, { today, ...limits });

test("a day is read in the order of the language", () => {
  assert.equal(read("5/6/2027"), "2027-06-05");
  assert.equal(read("5/6/2027", "en-US"), "2027-05-06");
  assert.equal(read("5.6.2027", "de-DE"), "2027-06-05");
  assert.equal(read("2027/6/5", "ja-JP"), "2027-06-05");
  assert.equal(read("2027. 06. 05.", "ko-KR"), "2027-06-05");
});

test("a day can be typed the way people write it", () => {
  for (const text of [
    "18/06/2027",
    "18.6.27",
    "18-6-2027",
    "18 6 2027",
    "18062027",
    "180627",
    "2027-06-18",
    " 18 June 2027 ",
    "Fri, 18 june 2027",
    "18th of June 2027",
    "June 18, 2027",
    "18 Jun",
    "18/6",
    "1806",
  ]) {
    assert.equal(read(text), "2027-06-18", text);
  }
  assert.equal(read("18 de junio de 2027", "es-ES"), "2027-06-18");
  assert.equal(read("vie, 18 jun 2027", "es-ES"), "2027-06-18");
  assert.equal(read("18. Juni 2027", "de-DE"), "2027-06-18");
  assert.equal(read("3 Marz 2027", "de-DE"), "2027-03-03");
  assert.equal(read("2027年6月18日", "ja-JP"), "2027-06-18");
  assert.equal(read("18 czerwca 2027", "pl-PL"), "2027-06-18");
});

test("what is written out in any language can be typed back", () => {
  const locales =
    "en-GB en-US de-DE fr-FR es-ES pt-BR it-IT nl-NL pl-PL sv-SE fi-FI cs-CZ hu-HU tr-TR el-GR ru-RU uk-UA ja-JP ko-KR zh-CN vi-VN hi-IN ar-EG he-IL";
  for (const locale of locales.split(" ")) {
    for (const day of [
      "2027-06-18",
      "2028-02-29",
      "2027-12-01",
      "2027-03-05",
    ]) {
      for (const style of ["short", "long"]) {
        const text = inputs.formatDay(day, locale, style);
        assert.equal(read(text, locale), day, `${locale} ${text}`);
      }
    }
  }
});

test("a day that only fits the other order is still read", () => {
  assert.equal(read("6/18/2027"), "2027-06-18");
  assert.equal(read("18/6/2027", "en-US"), "2027-06-18");
});

test("days that don't exist are not turned into others", () => {
  for (const text of [
    "31/06/2027",
    "29/02/2027",
    "29/02/2100",
    "32/1/2027",
    "0/1/2027",
    "00/00/2027",
    "13/13/2027",
    "2027-13-01",
    "18/6/202",
    "18/6/12027",
    "18",
    "June",
    "18 Juny Smith 2027",
    "next week",
    "1/2/3/4",
    "",
  ]) {
    assert.equal(read(text), undefined, text);
  }
  assert.equal(read("29/02/2028"), "2028-02-29");
  assert.equal(read("29/02/2000"), "2000-02-29");
});

test("without a year it is the next one, unless only a past one is allowed", () => {
  assert.equal(read("26/12"), "2026-12-26");
  assert.equal(read("25/12"), "2027-12-25");
  assert.equal(read("29/2"), "2028-02-29");
  assert.equal(read("25/12", "en-GB", { max: today }), "2026-12-25");
  assert.equal(read("27/12", "en-GB", { max: today }), "2025-12-27");
});

test("two figures for the year mean one near today", () => {
  assert.equal(read("1/1/30"), "2030-01-01");
  assert.equal(read("1/1/85"), "1985-01-01");
});

test("days are counted over month ends, leap days and clock changes", () => {
  assert.equal(addDays("2027-01-31", 1), "2027-02-01");
  assert.equal(addDays("2028-02-28", 1), "2028-02-29");
  assert.equal(addDays("2027-02-28", 1), "2027-03-01");
  assert.equal(addDays("2027-01-01", -1), "2026-12-31");
  for (const day of [
    "2027-03-27",
    "2027-03-28",
    "2027-10-30",
    "2027-10-31",
    "2027-03-13",
    "2027-11-06",
  ]) {
    assert.equal(addDays(addDays(day, 1), -1), day);
    assert.notEqual(addDays(day, 1), day);
  }
  assert.equal(addMonths("2027-01-31", 1), "2027-02-28");
  assert.equal(addMonths("2028-01-31", 1), "2028-02-29");
  assert.equal(addMonths("2027-03-31", -1), "2027-02-28");
  assert.equal(addMonths("2027-12-15", 1), "2028-01-15");
  assert.equal(addMonths("2028-02-29", 12), "2029-02-28");
});

test("the week starts where it does in that country", () => {
  assert.equal(inputs.getWeekStart("en-GB"), 1);
  assert.equal(inputs.getWeekStart("en-US"), 0);
  assert.equal(inputs.getWeekStart("en"), 0);
  assert.equal(inputs.getWeekStart("ar-EG"), 6);
});

test("a time can be typed the way people say it", () => {
  const time = (text, hour12 = false, limits = {}) =>
    parseTime(text, { hour12, ...limits });
  for (const text of [
    "9:30",
    "09:30",
    "9.30",
    "930",
    "0930",
    "9h30",
    "9 30",
    "9:30 am",
    "9.30AM",
  ]) {
    assert.equal(time(text), "09:30", text);
  }
  for (const text of [
    "21:30",
    "2130",
    "9:30 pm",
    "9.30p",
    "9:30 p.m.",
    "930pm",
  ]) {
    assert.equal(time(text), "21:30", text);
    assert.equal(time(text, true), "21:30", text);
  }
  assert.equal(time("9"), "09:00");
  assert.equal(time("0"), "00:00");
  assert.equal(time("12 am"), "00:00");
  assert.equal(time("12 pm"), "12:00");
  assert.equal(time("12:15 am"), "00:15");
  for (const text of [
    "24:00",
    "9:60",
    "25",
    "13 am",
    "0 pm",
    "noonish",
    "9:3",
    "12345",
    "",
    "am",
  ]) {
    assert.equal(time(text), undefined, text);
  }
});

test("a time without am or pm is the one that is open", () => {
  const time = (text, limits) => parseTime(text, { hour12: true, ...limits });
  assert.equal(time("7", { min: "17:00", max: "23:00" }), "19:00");
  assert.equal(time("7", { min: "06:00", max: "12:00" }), "07:00");
  assert.equal(time("2", {}), "14:00");
  assert.equal(time("9", {}), "09:00");
  assert.equal(time("12", {}), "12:00");
  assert.equal(time("1", { min: "18:00", max: "02:00" }), "01:00");
});

test("times run from opening to closing, over midnight too", () => {
  assert.deepEqual(getTimes("09:00", "10:30", 30), [
    "09:00",
    "09:30",
    "10:00",
    "10:30",
  ]);
  assert.deepEqual(getTimes("09:15", "10:00", 20), ["09:15", "09:35", "09:55"]);
  assert.deepEqual(getTimes("23:00", "01:00", 60), ["23:00", "00:00", "01:00"]);
  assert.equal(getTimes(undefined, undefined, 30).length, 48);
  assert.equal(getTimes("00:00", "23:59", 60).at(-1), "23:00");
});

test("without scripts there is a plain field with the name", () => {
  /** The first field with this name, as its attributes. */
  const field = (page, name) =>
    page
      .match(/<(?:input|select)[^>]*>/g)
      .find((tag) => tag.includes(`name="${name}"`));
  const has = (tag, ...parts) => {
    for (const part of parts)
      assert.ok(tag.includes(part), `${part} in ${tag}`);
  };
  const date = inputs.date({
    defaultValue: "2027-06-18",
    min: "2027-01-01",
    required: true,
  });
  has(
    field(date, "day"),
    'type="date"',
    'value="2027-06-18"',
    'min="2027-01-01"',
    "required",
  );
  // The other field is hidden then, and would hold the form back.
  assert.equal(date.match(/ required=""/g).length, 1);
  const range = inputs.date({
    range: true,
    endName: "until",
    defaultValue: "2027-06-18",
    defaultEndValue: "2027-06-20",
  });
  has(field(range, "until"), 'type="date"', 'value="2027-06-20"');
  has(
    field(inputs.time({ defaultValue: "09:30", step: 15 }), "time"),
    'type="time"',
    'step="900"',
    'value="09:30"',
  );
  const town = inputs.combobox({ defaultValue: ["b"] });
  has(field(town, "town"), "<select");
  assert.match(town, /<option value="b" selected="">Bree/);
  assert.equal(inputs.rating({}).match(/name="stars"/g).length, 5);
});

test("a rating that is shown says its number", () => {
  const page = inputs.rating({ readOnly: true, value: 4.3, name: undefined });
  assert.match(page, /role="img"/);
  assert.match(page, /4\.3 out of 5/);
  assert.doesNotMatch(page, /<input/);
});

test("a late answer never takes the place of a newer one", async () => {
  const ask = inputs.takeLatest();
  const got = [];
  const answers = {};
  const signals = {};
  const search = (query) =>
    ask(
      (signal) => {
        signals[query] = signal;
        return new Promise((resolve, reject) => {
          answers[query] = { resolve, reject };
        });
      },
      (answer) => got.push(answer),
      () => got.push("failed"),
    );
  search("s");
  search("sa");
  search("sal");
  assert.ok(signals.s.aborted && signals.sa.aborted && !signals.sal.aborted);
  answers.sal.resolve("for sal");
  answers.s.resolve("for s");
  answers.sa.reject(new Error("too slow"));
  await new Promise(setImmediate);
  assert.deepEqual(got, ["for sal"]);

  const stop = search("salt");
  stop();
  answers.salt.resolve("for salt");
  await new Promise(setImmediate);
  assert.deepEqual(got, ["for sal"]);

  search("x");
  answers.x.reject(new Error("offline"));
  await new Promise(setImmediate);
  assert.deepEqual(got, ["for sal", "failed"]);

  // One that throws at once fails like the others.
  ask(
    () => {
      throw new Error("no");
    },
    () => {},
    () => got.push("threw"),
  );
  await new Promise(setImmediate);
  assert.equal(got.at(-1), "threw");
});

/** Every language and country that Intl has data of its own for. */
function getLocales() {
  const letters = [..."abcdefghijklmnopqrstuvwxyz"];
  const pairs = letters.flatMap((a) => letters.map((b) => a + b));
  const codes = [
    ...pairs,
    ...pairs.flatMap((pair) => letters.map((c) => pair + c)),
  ];
  const languages = codes.filter((code) => {
    try {
      return Intl.DateTimeFormat.supportedLocalesOf(code)[0] === code;
    } catch {
      return false;
    }
  });
  const names = new Intl.DisplayNames("en", {
    type: "region",
    fallback: "none",
  });
  const regions = pairs
    .map((pair) => pair.toUpperCase())
    .filter((pair) => names.of(pair));
  const scripts =
    "Latn Cyrl Arab Deva Beng Guru Hans Hant Tfng Vaii Adlm".split(" ");
  const resolve = (locale) =>
    new Intl.NumberFormat(locale).resolvedOptions().locale;
  return languages.flatMap((language) => [
    language,
    ...[...regions, ...scripts]
      .map((region) => `${language}-${region}`)
      .filter((locale) => resolve(locale) === locale),
  ]);
}
const locales = getLocales();

test("a day and a time can be typed back in every language there is", () => {
  assert.ok(locales.length > 300, String(locales.length));
  const wrong = [];
  for (const locale of locales) {
    for (const day of ["2027-06-05", "2027-11-12", "2028-02-29"]) {
      for (const style of ["short", "medium", "long"]) {
        const text = inputs.formatDay(day, locale, style);
        const found = read(text, locale);
        if (found !== day) wrong.push(`${locale} ${text}: ${found}`);
      }
    }
    for (const time of ["00:30", "09:05", "12:00", "21:30"]) {
      for (const hour12 of [true, false]) {
        const text = inputs.formatTime(time, locale, hour12);
        const found = parseTime(text, { hour12, locale });
        if (found !== time) wrong.push(`${locale} ${text}: ${found}`);
      }
    }
  }
  assert.equal(wrong.length, 0, `${wrong.length} wrong\n${wrong.join("\n")}`);
});

test("the order of the standard means the same in every language", () => {
  for (const locale of locales) {
    assert.equal(read("2027-06-05", locale), "2027-06-05", locale);
    // What looks like the standard is the standard.
    const shown = inputs.formatDay("2027-06-05", locale, "short");
    if (/^\d{4}-\d\d-\d\d$/.test(shown)) assert.equal(shown, "2027-06-05");
  }
  assert.equal(inputs.formatDay("2027-06-05", "ky", "short"), "2027-06-05");
  assert.equal(read("2027-18-06", "ky"), "2027-06-18");
  assert.equal(read("20270605"), "2027-06-05");
  assert.equal(read("20101105"), "2010-11-05");
});

test("what could mean two days is not chosen", () => {
  for (const [text, locale] of [
    ["18-20 June"],
    ["18 – 20 June"],
    ["June 18-20"],
    ["20-25 Dec"],
    ["18/20 June"],
    ["18 20 June"],
    ["June 18, 20"],
    ["18 June - 20"],
    ["5-10/06"],
    ["5/6-10"],
    ["mar 06-07", "es"],
    ["27-06-05", "ky"],
    ["05/06/27", "en-CA"],
    ["05/06/2027", "en-CA"],
    ["5/6", "en-CA"],
    ["05/06/2027", "ja"],
  ]) {
    assert.equal(read(text, locale), "", `${locale} ${text}`);
  }
  for (const text of ["18 to 20 June", "18 June - 20 June", "18-20 June 2027"])
    assert.ok(!read(text), text);
});

test("what can only mean one day is still read", () => {
  for (const [text, locale] of [
    ["18-Jun-27"],
    ["18 June 27"],
    ["June 18, 2027"],
    ["18 juni 27", "sv"],
    ["18 June 27", "en-CA"],
    ["18/6", "en-CA"],
    ["18/06/2027", "en-CA"],
    ["18/6", "sv"],
    ["6/18", "ja"],
    ["27/06/18", "ja"],
    ["27年6月18日", "ja"],
  ]) {
    assert.equal(read(text, locale), "2027-06-18", `${locale} ${text}`);
  }
  assert.equal(read("5/6", "sv"), "2027-06-05");
  assert.equal(read("June 18, 85"), "1985-06-18");
});

test("a short name is the day of the week when the month is a number", () => {
  assert.equal(read("mar 06/07", "es"), "2027-07-06");
  assert.equal(read("mar 06.07", "it"), "2027-07-06");
  assert.equal(read("mar 6/7", "es"), "2027-07-06");
  assert.equal(read("6 mar 27", "es"), "2027-03-06");
});

test("the digits of other scripts are digits", () => {
  for (const text of [
    "١٨/٦/٢٠٢٧",
    "۱۸/۶/۲۰۲۷",
    "१८/६/२०२७",
    "১৮/৬/২০২৭",
    "１８/６/２０２７",
  ]) {
    assert.equal(read(text), "2027-06-18", text);
  }
  for (const text of ["٩:٣٠", "۹:۳۰", "९:३०", "৯:৩০", "９：３０", "٠٩٣٠"]) {
    assert.equal(parseTime(text, { hour12: false }), "09:30", text);
  }
});

test("a name of a day that is a month too is read as what is missing", () => {
  assert.equal(read("2 mar 2027", "es-ES"), "2027-03-02");
  assert.equal(read("mar 2 mar 2027", "es-ES"), "2027-03-02");
  assert.equal(read("mar 2/3/2027", "es-ES"), "2027-03-02");
  assert.equal(read("5 juny 2027", "ca"), "2027-06-05");
});

test("without scripts each of the two plain fields has its own label", () => {
  const page = inputs.date({
    range: true,
    label: "Arrive",
    endLabel: "Leave",
    endName: "until",
  });
  const names = ["day", "until"].map((name) => {
    const field = page.match(new RegExp(`<input[^>]*name="${name}"[^>]*>`))[0];
    assert.doesNotMatch(field, /aria-label=/);
    const id = field.match(/aria-labelledby="([^"]*)"/)[1];
    return page.match(new RegExp(`<label id="${id}"[^>]*>([^<]*)`))[1];
  });
  assert.deepEqual(names, ["Arrive", "Leave"]);
});
