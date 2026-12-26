/*
 * The made-up chimney sweeps behind the eight parts for an app that talks to
 * customers: docs/design.md, section 6. It is always Tuesday 5 October 2027,
 * 10:20, in Clinkerby. Prices are whole pounds. Only demos import this. It is
 * never installed.
 */

export const now = "2027-10-05T10:20";

export const business = {
  name: "Smeech",
  phone: "01632 960284",
  email: "hattie@smeech.example",
};

/** Hattie runs it and writes the texts. Wilf is her father. */
export const people = ["Hattie", "Wilf", "Tariq"] as const;
export type Person = (typeof people)[number];

/** Who wrote something. The assistant is a machine and has no human name. */
export type Writer =
  | { kind: "person"; name: string }
  | { kind: "assistant" }
  | { kind: "automatic" };

const hattie: Writer = { kind: "person", name: "Hattie" };
const assistant: Writer = { kind: "assistant" };

export const customer = {
  name: "Imogen Rudd",
  firstName: "Imogen",
  phone: "07700 900318",
  address: "The green door, Tarn Lane",
};

/* The conversation, for message-thread */

export type Talk = {
  id: string;
  day: string;
  time: string;
  dateTime: string;
  text: string;
} & (
  | {
      kind: "message";
      from: "customer";
      files?: { name: string; href: string; size: string }[];
    }
  | { kind: "message"; from: "business"; writer: Writer }
  | { kind: "note"; writer: Writer }
  | { kind: "event" }
);

const monday = "Monday 4 October";
const today = "Today";

export const conversation: Talk[] = [
  {
    id: "call",
    kind: "event",
    day: monday,
    time: "19:42",
    dateTime: "2027-10-04T19:42",
    text: "She rang. The assistant answered, 2 min 46.",
  },
  {
    id: "booked",
    kind: "message",
    from: "business",
    writer: assistant,
    day: monday,
    time: "19:46",
    dateTime: "2027-10-04T19:46",
    text: "Hello Imogen, this is the assistant at Smeech. Thursday 7 October at 9 is yours. Wilf brings the sheets, you move the rug.",
  },
  {
    id: "sticks",
    kind: "message",
    from: "customer",
    day: monday,
    time: "20:03",
    dateTime: "2027-10-04T20:03",
    text: "Thank you. There are sticks in the grate now. Is that a nest?",
    files: [{ name: "grate.jpg", href: "#grate", size: "2.1 MB" }],
  },
  {
    id: "asked",
    kind: "message",
    from: "business",
    writer: assistant,
    day: monday,
    time: "20:04",
    dateTime: "2027-10-04T20:04",
    text: "It could be. I can’t tell from a photo, so I’ve asked Hattie. She’ll write tomorrow.",
  },
  {
    id: "rods",
    kind: "note",
    writer: hattie,
    day: today,
    time: "08:12",
    dateTime: "2027-10-05T08:12",
    text: "That’s a jackdaw’s. Wilf, take the long rods and two hours.",
  },
  {
    id: "nest",
    kind: "message",
    from: "business",
    writer: hattie,
    day: today,
    time: "08:15",
    dateTime: "2027-10-05T08:15",
    text: "It’s an old nest, nobody’s home. It takes two hours, not one, and costs £120 instead of £65. Still all right for Thursday?",
  },
  {
    id: "dog",
    kind: "message",
    from: "customer",
    day: today,
    time: "09:58",
    dateTime: "2027-10-05T09:58",
    text: "Yes please. The dog will want to help.",
  },
  {
    id: "black",
    kind: "message",
    from: "business",
    writer: hattie,
    day: today,
    time: "10:19",
    dateTime: "2027-10-05T10:19",
    text: "Let him. He’ll be black by ten.",
  },
];

/** What the assistant suggests next, for message-box. */
export const draft = {
  id: "draft",
  text: "Thursday at 9 it is, two hours, £120. Please leave the fire out from Wednesday night.",
};

/* The call, for call-player. Times are seconds from its start. */

export const call = {
  title: "Call from Imogen Rudd",
  description: "Monday 4 October, 19:42. Answered by the assistant.",
  duration: 166,
  speakers: [
    { id: "assistant", name: "Assistant", kind: "assistant" },
    { id: "imogen", name: "Imogen", kind: "person" },
  ] as { id: string; name: string; kind: "person" | "assistant" }[],
  lines: [
    {
      start: 0,
      end: 8,
      speaker: "assistant",
      text: "Smeech, chimney sweeps. I’m the assistant, not a person, and this call is recorded. How can I help?",
    },
    {
      start: 9,
      end: 14,
      speaker: "imogen",
      text: "Oh. Hello. Something is scratching in my chimney.",
    },
    {
      start: 15,
      end: 17,
      speaker: "assistant",
      text: "Is a fire lit at the moment?",
    },
    { start: 18, end: 21, speaker: "imogen", text: "No, not since April." },
    {
      start: 22,
      end: 30,
      speaker: "assistant",
      text: "Good. Please leave it out until someone has looked. Is it one chimney or more?",
    },
    {
      start: 31,
      end: 40,
      speaker: "imogen",
      text: "One. The front room. It’s the house with the green door on Tarn Lane.",
    },
    {
      start: 42,
      end: 51,
      speaker: "assistant",
      text: "Wilf can come on Thursday at 9. A sweep is £65 and takes an hour.",
    },
    { start: 53, end: 55, speaker: "imogen", text: "Thursday’s fine." },
    {
      start: 57,
      end: 64,
      speaker: "assistant",
      text: "Is it scratching now? If you can, hold the phone near the fireplace.",
    },
    {
      start: 66,
      end: 69,
      speaker: "imogen",
      text: "Hang on. I’ll go and see.",
    },
    // She is at the fireplace. Nobody speaks.
    {
      start: 97,
      end: 106,
      speaker: "imogen",
      text: "It stopped when I got there. There’s a bit of soot on the tiles, that’s all.",
    },
    {
      start: 108,
      end: 118,
      speaker: "assistant",
      text: "Leave the soot, Wilf will take it with him. What name shall I put down?",
    },
    {
      start: 120,
      end: 125,
      speaker: "imogen",
      text: "Imogen Rudd. Rudd with two Ds.",
    },
    {
      start: 127,
      end: 138,
      speaker: "assistant",
      text: "Thank you, Imogen. I’ll text you the day and the time on this number. Is that all right?",
    },
    {
      start: 140,
      end: 145,
      speaker: "imogen",
      text: "Yes. Does he mind dogs?",
      unclear: ["dogs"],
    },
    {
      start: 147,
      end: 157,
      speaker: "assistant",
      text: "I don’t know. I’ll put it in the booking, so he knows there is one.",
    },
    { start: 159, end: 163, speaker: "imogen", text: "Lovely. Bye, then." },
  ] as {
    start: number;
    end: number;
    speaker: "assistant" | "imogen";
    text: string;
    /** Words the machine wasn't sure of. */
    unclear?: string[];
  }[],
};

/* The week, for week-calendar. Times are Clinkerby's. */

export type Booking = {
  id: string;
  title: string;
  start: string;
  end: string;
  person: Person;
  detail?: string;
  state?: "called-off" | "unconfirmed";
  bookedBy?: "assistant";
};

function book(
  day: number,
  from: string,
  to: string,
  title: string,
  person: Person,
  more: Partial<Booking> = {},
): Booking {
  const date = `2027-10-${String(day).padStart(2, "0")}`;
  return {
    id: `${date}-${title.toLowerCase().replaceAll(/[^a-z0-9]+/g, "-")}`,
    title,
    start: `${date}T${from}`,
    end: `${date}T${to}`,
    person,
    ...more,
  };
}

export const bookings: Booking[] = [
  book(4, "09:00", "10:00", "Pask", "Wilf"),
  book(4, "09:30", "10:30", "Lowther", "Tariq"),
  book(4, "13:00", "15:00", "St Bride’s hall", "Wilf", { detail: "Two flues" }),
  book(5, "08:30", "09:30", "Ogilvy", "Wilf"),
  book(5, "09:00", "11:00", "Bakery, Quay St", "Tariq", {
    detail: "Two flues",
  }),
  book(5, "11:00", "12:00", "Devane", "Wilf"),
  book(5, "11:00", "12:00", "Marsh", "Tariq"),
  book(5, "11:30", "12:30", "Tarn Lane 2, a price", "Hattie", {
    detail: "Smoke comes back into the room",
  }),
  book(5, "14:00", "15:00", "Fenn", "Wilf", { state: "called-off" }),
  book(6, "08:00", "11:00", "The Plough", "Wilf", { detail: "Three flues" }),
  book(6, "10:00", "11:00", "Achebe", "Tariq", { bookedBy: "assistant" }),
  book(7, "09:00", "11:00", "Imogen Rudd", "Wilf", {
    detail: "A jackdaw’s nest. There is a dog.",
    bookedBy: "assistant",
  }),
  book(7, "09:00", "10:00", "Strand", "Tariq"),
  book(7, "15:00", "16:00", "Nair", "Tariq", { state: "unconfirmed" }),
  book(8, "10:00", "11:00", "Pask, stove", "Wilf"),
  book(8, "13:00", "13:30", "Cowl, Mill Road", "Tariq"),
  book(9, "08:00", "09:00", "Whitlock", "Hattie"),
];

/** 1 is Monday. Sunday isn't in it, because it is closed. */
export const hours = [
  ...[1, 2, 3, 4, 5].map((day) => ({ day, from: "08:00", to: "17:00" })),
  { day: 6, from: "08:00", to: "12:00" },
];

/* Who the phone tries first, for sortable-list */

export const callOrder = [
  { id: "hattie", name: "Hattie", detail: "Mobile" },
  { id: "wilf", name: "Wilf", detail: "Mobile" },
  { id: "tariq", name: "Tariq", detail: "Van" },
  { id: "office", name: "The office", detail: "Clinkerby" },
];
export const afterCallOrder =
  "If nobody picks up, the assistant answers after 20 seconds.";

/* The jobs, for board. Amounts are pounds. */

export const stages = [
  { id: "asked", name: "Asked" },
  { id: "priced", name: "Price sent" },
  { id: "booked", name: "Booked" },
  { id: "swept", name: "Swept" },
  { id: "paid", name: "Paid" },
] as const;

export type Job = {
  id: string;
  stage: (typeof stages)[number]["id"];
  name: string;
  detail?: string;
  /** Missing until Hattie has named a price. */
  amount?: number;
};

/** By stage they come to £270, £380, £195 and £65. Nothing in Asked has a price. */
export const jobs: Job[] = [
  {
    id: "corbin",
    stage: "asked",
    name: "Corbin",
    detail: "Smoke comes back into the room",
  },
  {
    id: "tarn-lane-2",
    stage: "asked",
    name: "Tarn Lane 2",
    detail: "Hattie looks at 11:30",
  },
  {
    id: "fell",
    stage: "priced",
    name: "Fell",
    detail: "New cowl",
    amount: 140,
  },
  {
    id: "reading-room",
    stage: "priced",
    name: "Reading Room",
    detail: "Two flues",
    amount: 130,
  },
  {
    id: "rudd",
    stage: "booked",
    name: "Imogen Rudd",
    detail: "Jackdaw’s nest, Thursday 9:00",
    amount: 120,
  },
  {
    id: "strand",
    stage: "booked",
    name: "Strand",
    detail: "Thursday 9:00",
    amount: 65,
  },
  {
    id: "plough",
    stage: "booked",
    name: "The Plough",
    detail: "Three flues, Wednesday 8:00",
    amount: 195,
  },
  { id: "pask", stage: "swept", name: "Pask", amount: 65 },
  {
    id: "st-brides",
    stage: "swept",
    name: "St Bride’s hall",
    detail: "Two flues",
    amount: 130,
  },
  { id: "lowther", stage: "paid", name: "Lowther", amount: 65 },
];

/* Calls a week, for line-chart. The first week starts on 2 August 2027, and
   last autumn's on 3 August 2026. */

export const callsAWeek = {
  firstWeek: "2027-08-02",
  /** Nobody counted in the week of 23 August. The last one isn't over. */
  thisAutumn: [8, 12, 13, null, 21, 26, 33, 39, 47, 14],
  lastAutumn: [
    9, 11, 10, 14, 18, 22, 27, 31, 38, 44, 61, 58, 52, 47, 41, 36, 30, 27, 22,
    15,
  ],
  /** Where `thisAutumn` isn't finished yet. */
  partialFrom: 9,
  /** The week of 12 October 2026. */
  remarks: [{ at: 10, text: "First frost" }],
};

/* What a sweep is, for step-form */

export const services = [
  { id: "sweep", name: "A sweep", price: 65, hours: 1 },
  { id: "nest", name: "A sweep with a nest in it", price: 120, hours: 2 },
];
