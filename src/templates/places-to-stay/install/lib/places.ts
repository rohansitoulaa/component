import type { GoneHouse, Place, Season } from "./places-type";

/* The eleven houses of Varnside, from the station up. All of it is made up.
   For other houses replace everything here, one house first with its fees, and
   look at its page and its total with the owner. */

const photo = (id: string) =>
  `https://images.unsplash.com/photo-${id}?w=2000&q=75&auto=format&fit=crop`;

/** Take a house out of the list below and put it here, and whoever has its
    address in an old email still gets to the two next to it. */
export const gone: GoneHouse[] = [
  { slug: "the-mill", name: "The Mill", area: "The valley", minutesUp: 12 },
];

/** The times of the year in this valley. Resi hasn't set June 2028 yet. */
const year = {
  winter2027: { name: "in winter", from: "2027-01-07", until: "2027-03-31" },
  spring2027: { name: "in spring", from: "2027-04-01", until: "2027-05-31" },
  summer: { name: "this summer", from: "2027-06-01", until: "2027-08-31" },
  autumn: { name: "in autumn", from: "2027-09-01", until: "2027-11-30" },
  christmas: {
    name: "over Christmas",
    from: "2027-12-01",
    until: "2028-01-06",
  },
  winter: { name: "in winter", from: "2028-01-07", until: "2028-03-31" },
  spring: { name: "in spring", from: "2028-04-01", until: "2028-05-31" },
};

/** One price for each time. `inSummer` is what else is different then. */
function getSeasons(
  night: Record<
    "winter" | "spring" | "summer" | "autumn" | "christmas",
    number
  >,
  minNights: number,
  inSummer: Partial<Season> = {},
): Season[] {
  return [
    { ...year.winter2027, night: night.winter, minNights },
    { ...year.spring2027, night: night.spring, minNights },
    { ...year.summer, night: night.summer, minNights, ...inSummer },
    { ...year.autumn, night: night.autumn, minNights },
    { ...year.christmas, night: night.christmas, minNights },
    { ...year.winter, night: night.winter, minNights },
    { ...year.spring, night: night.spring, minNights },
  ];
}

/** Resi has the keys, so these are the same everywhere. */
const houseRules: Place["rules"] = [
  {
    question: "When can we come, and when do we have to go?",
    answer: "Come from 16:00 on. Leave by 10:00.",
    promise: true,
  },
  {
    question: "What if we can’t come?",
    answer:
      "Tell Resi two weeks before and you pay nothing. After that, half of it.",
    promise: true,
  },
];

const quiet = {
  question: "How quiet is it?",
  answer: "Quiet after ten, sound carries across the river.",
};

const linen = {
  name: "Sheets and towels",
  text: "There when you come, and in the price",
};

export const places: Place[] = [
  {
    slug: "weir-house",
    name: "Weir House",
    line: "The weir runs under the kitchen window and never stops. In summer the house changes hands on Saturdays.",
    owner: "the-lechners",
    area: "The valley",
    road: { minutesUp: 4, stop: "Weir" },
    sleeps: 6,
    bedrooms: [
      { name: "Upstairs, front", beds: "One double" },
      { name: "Upstairs, back", beds: "One double" },
      { name: "Under the roof", beds: "Two singles" },
    ],
    bathrooms: ["Upstairs, with a shower"],
    dogs: 1,
    facts: [
      linen,
      { name: "Heat", text: "A wood stove and radiators" },
      { name: "Signal", text: "Good in the whole house" },
      { name: "From the bus", text: "20 steps, all flat" },
      { name: "Not there", text: "No bath, only a shower" },
    ],
    photos: [
      {
        src: photo("1758998075945-84aee2cf6a48"),
        alt: "A white and dark wooden house with three rows of red flowers, a smaller dark house beside it",
        focus: "40% 60%",
      },
      {
        src: photo("1758998076685-d9006a7e7b8b"),
        alt: "A balcony with red flowers, one tall spruce and the valley below",
        focus: "75% 60%",
      },
    ],
    seasons: getSeasons(
      {
        winter: 92_00,
        spring: 112_00,
        summer: 140_00,
        autumn: 118_00,
        christmas: 150_00,
      },
      3,
      // From Saturday to Saturday, so its summer starts on one and ends the
      // day before one. It counts over the spring and autumn beside it.
      {
        from: "2027-05-29",
        until: "2027-09-03",
        minNights: 7,
        changeOn: 6,
        week: 910_00,
      },
    ),
    fees: [{ name: "Cleaning, once", amount: 70_00, per: "stay" }],
    rules: houseRules,
  },
  {
    slug: "the-smithy",
    name: "The Smithy",
    line: "The old forge is the kitchen now. The floor slopes a hand’s width to the door.",
    owner: "burgi",
    area: "The valley",
    road: { minutesUp: 6, stop: "Forge" },
    sleeps: 4,
    bedrooms: [
      { name: "Beside the kitchen", beds: "One double" },
      { name: "Upstairs", beds: "Two singles" },
    ],
    bathrooms: ["Behind the kitchen, with a shower"],
    dogs: 1,
    facts: [
      linen,
      { name: "Heat", text: "A stove in the forge, radiators upstairs" },
      { name: "Signal", text: "Good by the window" },
      { name: "From the bus", text: "9 steps" },
      { name: "Not there", text: "No dishwasher" },
    ],
    photos: [
      {
        src: photo("1650303899900-fcb6abcf878c"),
        alt: "A low house of grey stone with firewood along its wall, under cloud",
        focus: "60% 65%",
      },
      {
        src: photo("1697807713065-7147df19212b"),
        alt: "A green iron stove with its door open and a brass kettle on top",
        focus: "50% 55%",
      },
    ],
    seasons: getSeasons(
      {
        winter: 62_00,
        spring: 80_00,
        summer: 96_00,
        autumn: 84_00,
        christmas: 108_00,
      },
      3,
    ),
    fees: [{ name: "Cleaning, once", amount: 55_00, per: "stay" }],
    rules: houseRules,
  },
  {
    slug: "trough-house",
    name: "Trough House",
    line: "A hollowed trunk with running water lies in the grass beside the house, and it runs all night. Four nights at least, all year.",
    owner: "burgi",
    area: "The valley",
    road: { minutesUp: 9, stop: "Trough" },
    sleeps: 8,
    bedrooms: [
      { name: "Downstairs", beds: "One double" },
      { name: "Upstairs, front", beds: "One double" },
      { name: "Upstairs, back", beds: "Two singles" },
      { name: "Under the roof", beds: "Two singles" },
    ],
    bathrooms: ["Downstairs, with a shower", "Upstairs, with a bath"],
    dogs: 2,
    facts: [
      linen,
      { name: "Heat", text: "A tiled stove. Wood is in the price" },
      { name: "Signal", text: "Good outside, poor inside" },
      { name: "From the bus", text: "31 steps" },
      { name: "Not there", text: "No television" },
    ],
    photos: [
      {
        src: photo("1761415480388-6b7a5f452ef9"),
        alt: "A wide dark wooden house across a meadow in flower, mountains in cloud behind it",
        focus: "60% 58%",
      },
      {
        src: photo("1626117746109-9c54b6d931ed"),
        alt: "Water running from a wooden pipe into a hollowed trunk in long grass",
        focus: "50% 50%",
      },
    ],
    seasons: getSeasons(
      {
        winter: 108_00,
        spring: 136_00,
        summer: 168_00,
        autumn: 142_00,
        christmas: 185_00,
      },
      4,
      { week: 1050_00 },
    ),
    fees: [{ name: "Cleaning, once", amount: 90_00, per: "stay" }],
    deposit: { amount: 200_00, text: "Held back and returned within a week." },
    rules: houseRules,
  },
  {
    slug: "green-shutters",
    name: "Green Shutters",
    line: "Morning sun at seven, shade by four. The river is loud when you sleep with the window open.",
    owner: "ilse",
    area: "The valley",
    road: { minutesUp: 11, stop: "Lower bridge" },
    sleeps: 5,
    bedrooms: [
      { name: "Downstairs", beds: "One double" },
      { name: "Upstairs, river side", beds: "Two singles" },
      { name: "Upstairs, road side", beds: "One single" },
    ],
    bathrooms: ["Downstairs, with a bath"],
    dogs: 0,
    facts: [
      linen,
      { name: "Heat", text: "Radiators" },
      { name: "Signal", text: "Good in the whole house" },
      { name: "From the bus", text: "14 steps" },
      { name: "Dogs", text: "None. Ilse’s cat lives in the shed" },
    ],
    photos: [
      {
        src: photo("1779561357909-0a2d0d0ca8a7"),
        alt: "A dark house with green shutters and a white wall at the door, sun on the meadow",
        focus: "25% 60%",
      },
      {
        src: photo("1779561357945-3160c8bd9904"),
        alt: "The same house from the other side, with a tall tree in blossom and an open shed",
        focus: "70% 60%",
      },
      {
        src: photo("1781781490874-5c8c46637ceb"),
        alt: "Two pillows and two blankets in brown and white checks",
        focus: "50% 75%",
      },
      {
        src: photo("1770976015903-1fcb68c11df7"),
        alt: "A glass on a wooden board, sun through it, on a red checked tablecloth",
        focus: "45% 35%",
      },
    ],
    seasons: getSeasons(
      {
        winter: 76_00,
        spring: 95_00,
        summer: 118_00,
        autumn: 99_00,
        christmas: 130_00,
      },
      3,
    ),
    fees: [{ name: "Cleaning, once", amount: 60_00, per: "stay" }],
    rules: houseRules,
  },
  {
    slug: "tonis-balcony",
    name: "Toni’s Balcony",
    line: "One room, and the balcony is larger. You cook standing sideways.",
    owner: "toni",
    area: "The valley",
    road: { minutesUp: 14, stop: "Sawmill" },
    sleeps: 2,
    bedrooms: [{ name: "The room", beds: "One double" }],
    bathrooms: ["Beside the door, with a shower"],
    dogs: 1,
    facts: [
      linen,
      { name: "Heat", text: "One stove, warm in ten minutes" },
      { name: "Signal", text: "On the balcony" },
      { name: "From the bus", text: "62 steps, steep at the end" },
      { name: "Not there", text: "No oven, two rings" },
    ],
    photos: [
      {
        src: photo("1692802039484-b237faff30fb"),
        alt: "A wooden house from the side, its balcony full of red flowers above a wooded gorge",
        focus: "60% 62%",
      },
      {
        src: photo("1797241137330-eb0fe56c9528"),
        alt: "A small table and two chairs at the window, evening sun on the floor",
        focus: "65% 50%",
      },
    ],
    seasons: getSeasons(
      {
        winter: 48_00,
        spring: 60_00,
        summer: 72_00,
        autumn: 62_00,
        christmas: 82_00,
      },
      2,
    ),
    fees: [{ name: "Cleaning, once", amount: 40_00, per: "stay" }],
    rules: houseRules,
  },
  {
    slug: "the-schoolhouse",
    name: "The Schoolhouse",
    line: "Two classrooms, one stove. The clock on the wall has said a minute past ten since 1974.",
    owner: "the-parish",
    area: "The valley",
    road: { minutesUp: 17, stop: "School" },
    sleeps: 6,
    bedrooms: [
      { name: "Teacher’s room", beds: "One double" },
      { name: "Small classroom", beds: "Two singles" },
      { name: "Under the roof", beds: "Two singles" },
    ],
    bathrooms: [
      "Beside the small classroom, with a shower",
      "Under the roof, with a shower",
    ],
    dogs: 1,
    facts: [
      linen,
      { name: "Heat", text: "One large stove. The bedrooms stay cool" },
      { name: "Signal", text: "In the yard" },
      { name: "From the bus", text: "The bus stops at the door" },
      { name: "Not there", text: "No desks any more" },
    ],
    photos: [
      {
        src: photo("1751938570845-0c15fec74837"),
        alt: "Two rows of windows with white curtains in an old wooden wall, red flowers below",
        focus: "50% 55%",
      },
      {
        src: photo("1763357515661-1fc729dcc0f0"),
        alt: "A black wall clock with painted flowers. It says a minute past ten",
        focus: "50% 42%",
      },
    ],
    seasons: getSeasons(
      {
        winter: 84_00,
        spring: 105_00,
        summer: 132_00,
        autumn: 110_00,
        christmas: 146_00,
      },
      3,
    ),
    fees: [{ name: "Cleaning, once", amount: 70_00, per: "stay" }],
    rules: houseRules,
  },
  {
    slug: "under-the-tooth",
    name: "Under the Tooth",
    line: "The Tooth is the mountain behind it, and the sun is gone from the garden by five. The stairs to the two top rooms are steep, with a rail on each side.",
    owner: "burgi",
    area: "The valley",
    road: { minutesUp: 21, stop: "Upper bridge" },
    sleeps: 7,
    bedrooms: [
      { name: "Downstairs", beds: "One double" },
      { name: "Upstairs", beds: "One double" },
      { name: "Top, left", beds: "Two singles" },
      { name: "Top, right", beds: "One single" },
    ],
    bathrooms: ["Downstairs, with a shower", "Upstairs, with a bath"],
    dogs: 2,
    facts: [
      linen,
      { name: "Heat", text: "A tiled stove. Wood is in the price" },
      { name: "Signal", text: "At the gate, not inside. The house has wifi" },
      { name: "From the bus", text: "48 steps" },
      { name: "Not there", text: "No dishwasher" },
    ],
    photos: [
      {
        src: photo("1600786288830-9f5d4bf1d516"),
        alt: "A large house, stone below and dark wood above, a pointed wooded mountain behind it",
        focus: "45% 60%",
      },
      {
        src: photo("1634212926670-026e0b5df7bc"),
        alt: "Steep wooden stairs seen from the top, a rail on each side",
        focus: "40% 60%",
      },
      {
        src: photo("1631805991633-eb01749753af"),
        alt: "A bed with white linen against warm boards, one bare bulb",
        focus: "60% 50%",
      },
    ],
    seasons: getSeasons(
      {
        winter: 94_00,
        spring: 118_00,
        summer: 148_00,
        autumn: 124_00,
        christmas: 165_00,
      },
      3,
    ),
    fees: [{ name: "Cleaning, once", amount: 75_00, per: "stay" }],
    extras: [{ name: "A second load of wood", amount: 25_00, per: "stay" }],
    rules: [...houseRules, quiet],
  },
  {
    slug: "sunny-side",
    name: "Sunny Side",
    line: "The sun is here until nine in June. The path from the bus climbs all the way.",
    owner: "sepp",
    area: "The valley",
    road: { minutesUp: 24, stop: "Path to Sunny Side" },
    sleeps: 4,
    bedrooms: [
      { name: "Downstairs", beds: "One double" },
      { name: "Upstairs", beds: "Two singles" },
    ],
    bathrooms: ["Downstairs, with a shower"],
    dogs: 1,
    facts: [
      linen,
      { name: "Heat", text: "Radiators and a stove" },
      { name: "Signal", text: "Good in the whole house" },
      { name: "From the bus", text: "Eleven minutes on foot, all uphill" },
      { name: "Not there", text: "No way up by car after snow" },
    ],
    photos: [
      {
        src: photo("1786911847221-83a20183a4f1"),
        alt: "A red-brown wooden house with a shingle roof on a steep meadow",
        focus: "45% 65%",
      },
      {
        src: photo("1669407474788-b3e2e8b29f28"),
        alt: "Firewood stacked along the wall, red geraniums and a basket above it",
        focus: "50% 35%",
      },
    ],
    seasons: getSeasons(
      {
        winter: 79_00,
        spring: 99_00,
        summer: 124_00,
        autumn: 103_00,
        christmas: 138_00,
      },
      3,
    ),
    fees: [{ name: "Cleaning, once", amount: 60_00, per: "stay" }],
    closed: [{ from: "2027-11-08", until: "2027-11-28" }],
    rules: houseRules,
  },
  {
    slug: "two-barns",
    name: "Two Barns",
    line: "One to sleep in, one for the long table. No phone signal in either.",
    owner: "toni",
    area: "The valley",
    road: { minutesUp: 27, stop: "Barns" },
    sleeps: 10,
    bedrooms: [
      { name: "Ground floor, left", beds: "One double" },
      { name: "Ground floor, right", beds: "One double" },
      { name: "Upstairs, front", beds: "Two singles" },
      { name: "Upstairs, middle", beds: "Two singles" },
      { name: "Upstairs, back", beds: "Two singles" },
    ],
    bathrooms: ["Ground floor, with a shower", "Upstairs, with a bath"],
    dogs: 2,
    facts: [
      linen,
      { name: "Heat", text: "A stove in each barn" },
      { name: "Signal", text: "None. The nearest is at the bus stop" },
      { name: "From the bus", text: "25 steps, across the meadow" },
      { name: "Not there", text: "No way between the barns under a roof" },
    ],
    photos: [
      {
        src: photo("1758800783113-0394be4ae98b"),
        alt: "Two low buildings with grey roofs side by side on a steep meadow, rock behind them",
        focus: "50% 52%",
      },
    ],
    seasons: getSeasons(
      {
        winter: 136_00,
        spring: 170_00,
        summer: 210_00,
        autumn: 176_00,
        christmas: 235_00,
      },
      3,
      { week: 1290_00 },
    ),
    fees: [{ name: "Cleaning, once", amount: 110_00, per: "stay" }],
    deposit: { amount: 300_00, text: "Held back and returned within a week." },
    rules: houseRules,
  },
  {
    slug: "behind-the-wood",
    name: "Behind the Wood",
    line: "The tarmac ends two minutes before it. Nobody passes by accident.",
    owner: "moni",
    area: "The valley",
    road: { minutesUp: 31, stop: "End of the tarmac" },
    sleeps: 2,
    bedrooms: [{ name: "The bedroom", beds: "One double" }],
    bathrooms: ["Behind the stove, with a shower"],
    dogs: 1,
    facts: [
      linen,
      { name: "Heat", text: "A wood stove, and nothing else" },
      { name: "Signal", text: "None" },
      { name: "From the bus", text: "Four minutes on foot" },
      { name: "Not there", text: "No streetlight, so bring a torch" },
    ],
    photos: [
      {
        src: photo("1659279839707-44339462f937"),
        alt: "A small dark house and its shed at the edge of a spruce wood",
        focus: "55% 70%",
      },
      {
        src: photo("1777819766993-c0e5a678eb72"),
        alt: "A gravel track through a meadow with dandelions",
        focus: "45% 80%",
      },
      {
        src: photo("1627992491080-793188b1cf1c"),
        alt: "The corner of a thick wooden table and one chair in morning sun",
        focus: "60% 75%",
      },
    ],
    seasons: getSeasons(
      {
        winter: 52_00,
        spring: 64_00,
        summer: 78_00,
        autumn: 66_00,
        christmas: 88_00,
      },
      2,
    ),
    fees: [{ name: "Cleaning, once", amount: 40_00, per: "stay" }],
    rules: houseRules,
  },
  {
    slug: "last-stop",
    name: "Last Stop",
    line: "The bus turns round under the window, the first time at ten to six. After that it is quiet for two hours.",
    owner: "ilse",
    area: "The valley",
    road: { minutesUp: 34, stop: "Last stop" },
    sleeps: 4,
    bedrooms: [
      { name: "Front, over the road", beds: "One double" },
      { name: "Back", beds: "Two singles" },
    ],
    bathrooms: ["Upstairs, with a bath"],
    dogs: 1,
    facts: [
      linen,
      { name: "Heat", text: "Radiators" },
      { name: "Signal", text: "By the front window" },
      { name: "From the bus", text: "3 steps" },
      { name: "Not there", text: "No parking. The bus needs the space" },
    ],
    photos: [
      {
        src: photo("1630411931069-395c46adbee9"),
        alt: "A road with one white line going up to a white and dark house, a green mountain behind it",
        focus: "70% 60%",
      },
      {
        src: photo("1628270081653-792456162b40"),
        alt: "Three windows with lace curtains and a long box of flowers in a dark wooden wall",
        focus: "50% 60%",
      },
    ],
    seasons: getSeasons(
      {
        winter: 70_00,
        spring: 87_00,
        summer: 109_00,
        autumn: 91_00,
        christmas: 120_00,
      },
      3,
    ),
    fees: [{ name: "Cleaning, once", amount: 60_00, per: "stay" }],
    closed: [{ from: "2027-11-02", until: "2027-12-17" }],
    rules: houseRules,
  },
];
