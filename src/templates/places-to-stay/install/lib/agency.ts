import type { Agency } from "./agency-type";

const photo = (id: string) =>
  `https://images.unsplash.com/photo-${id}?w=2000&q=75&auto=format&fit=crop`;

/**
 * The agency and every sentence that isn't about one house. Varnside, its
 * people, houses and prices are made up, and the photos are samples from
 * Unsplash.
 */
export const agency: Agency = {
  name: "Varnside",
  shortName: "Varnside",
  what: "Houses to stay in, up one valley road",
  url: "https://varnside.example",
  schemaType: "LodgingBusiness",
  phone: { label: "+49 89 99998 114", href: "tel:+498999998114" },
  email: "hi@varnside.example",
  // Of the one who has the keys. No page says where a house stands.
  address: {
    place: "The yellow door by the station",
    street: "Station Road 1",
    town: "Varnside",
    region: "",
    postalCode: "00000",
    country: "",
  },
  timeZone: "Europe/Berlin",
  locale: "en-GB",
  currency: "EUR",
  hours: [
    {
      days: [
        "Monday",
        "Tuesday",
        "Wednesday",
        "Thursday",
        "Friday",
        "Saturday",
        "Sunday",
      ],
      opens: "07:00",
      closes: "21:00",
    },
  ],
  hoursLabel: "Resi picks up from 7:00 to 21:00",
  answers: {
    always: "Resi picks up from 7:00 to 21:00.",
    open: "Resi is up until {time}.",
    closed: "Resi is asleep. Write, and she reads it at seven.",
    openShort: "Resi is up until {time}",
    closedShort: "Resi is up at 7:00",
  },
  owner: "Resi",
  reviews: [],

  data: "file",
  booking: { kind: "request" },
  usualNights: 3,
  fees: [
    { name: "Visitor tax", amount: 2_00, per: "adult-night" },
    { name: "Dogs, for the stay", amount: 20_00, per: "dog-stay" },
  ],

  onTheWay: [
    {
      area: "The valley",
      minutesUp: 0,
      name: "Station",
      text: "Station, shop, bakery until noon.",
      more: "The bus waits for the train. The shop is opposite, and the bakery is open until noon.",
    },
    {
      area: "The valley",
      minutesUp: 19,
      name: "Swimming place",
      text: "The swimming place. Cold until July.",
      more: "Say so when you get on, it isn’t a stop with a sign.",
    },
    {
      area: "The valley",
      minutesUp: 29,
      name: "End of the tarmac",
      text: "The tarmac ends.",
      more: "From here it’s gravel. The driver slows down, and so does everybody’s phone.",
    },
    {
      area: "The valley",
      minutesUp: 34,
      name: "The bus turns round",
      more: "The driver has ten minutes and a flask. Then it all goes down again.",
    },
  ],

  privacyHref: "/privacy",
  legal: {
    company: "Varnside Houses, a made up company",
    imprint: {
      title: "Imprint",
      parts: [
        {
          title: "Who runs this site",
          paragraphs: [
            "Varnside Houses, a made up company",
            "Station Road 1, 00000 Varnside",
            "Represented by Resi, whose last name is made up too",
          ],
        },
        {
          title: "Where to reach us",
          paragraphs: ["+49 89 99998 114", "hi@varnside.example"],
        },
        {
          title: "Register and tax number",
          paragraphs: ["Both would be made up, so neither is here."],
        },
      ],
    },
    privacy: {
      title: "Privacy",
      parts: [
        {
          title: "When you ask for a house",
          paragraphs: [
            "Your name, your email address, the nights, the people and your note go to Resi by email. She uses them to answer you.",
            "She deletes them when the season is over. That is made up, so agree on a real time.",
          ],
        },
        {
          title: "When you keep a house",
          paragraphs: [
            "Your browser remembers up to three houses until you close the tab. Nobody else gets to know which ones.",
          ],
        },
        {
          title: "When you only look",
          paragraphs: [
            "There are no cookies, and nobody counts you. The company that runs the server is made up too, and a real one keeps your address on the internet for some days.",
          ],
        },
        {
          title: "What you can ask for",
          paragraphs: [
            "Write to hi@varnside.example to see what is kept about you, to have it put right or deleted. You can also complain to the authority for data protection.",
          ],
        },
      ],
    },
  },

  homePhoto: {
    src: photo("1772403914001-38a4f07e3f66"),
    alt: "A narrow road with a wooden fence going up a green valley, two houses far up",
    focus: "45% 60%",
  },

  // One entry is one page: its address, its name in the menu and all that is on
  // it. Take one out, and no page links to it.
  pages: {
    around: {
      path: "/valley",
      menu: "The valley",
      metaTitle: "The valley, the bus and the river",
      metaDescription:
        "How the bus runs, where the tarmac ends, when the shop is open and how cold the river is in June.",
      title: "One road in, and the same one out",
      paragraphs: [
        "It starts behind the station and stops after thirty-four minutes, where the bus needs the whole yard to turn round. In between are {houses} doors, one school without children and a river that you hear before you see it.",
        "Nobody drives through on the way to somewhere else.",
      ],
      photo: {
        src: photo("1758998075954-3353552b9b87"),
        alt: "One farm on a very steep green hill, half of it in shade",
        focus: "50% 40%",
      },
      stopsTitle: "What the bus passes",
      second: {
        title: "The river is colder than it looks",
        paragraphs: [
          "In June it’s nine degrees. Children go in and grown-ups hold the towels. In August it’s the other way round.",
          "After a storm it’s brown and fast, and then nobody goes in at all.",
        ],
        photo: {
          src: photo("1779649775382-59879b9eff37"),
          alt: "A fast river between spruces, logs and stones on the bank",
          focus: "50% 65%",
        },
      },
      questionsTitle: "Before you pack",
      questions: [
        {
          question: "Do we need a car?",
          answer:
            "No. The bus passes every door, from six in the morning until eight at night. With a car you can stop where you like, and there’s room beside every house except Last Stop.",
          promise: true,
        },
        {
          question: "Is the road ever closed?",
          answer:
            "On a few mornings in winter, until the plough has been. Resi writes to you the evening before if it looks like one.",
          promise: true,
        },
        {
          question: "Where do we buy food?",
          answer:
            "In the shop at the station, until seven, and not on Sundays. Above that there’s nothing, so buy the milk before you get on the bus.",
        },
        {
          question: "And if somebody is ill?",
          answer:
            "The doctor is above the bakery on weekday mornings. For anything that can’t wait, ring 112. The number of your house is on the inside of the door, and they know them.",
        },
      ],
    },
    people: {
      path: "/keys",
      menu: "Who has the keys",
      metaTitle: "Resi has the keys",
      metaDescription:
        "Who answers, who lets you in, and what happens when the heating stops at eleven at night.",
      title: "Resi has {houses} keys on one ring",
      paragraphs: [
        "She isn’t the owner of anything up here. The {owners} others gave her the keys, because she was the one who was always home.",
        "She answers the phone, writes back, makes the beds with her nephew and stands at the bus stop when you come. The owners pay her for it, and it’s in the price you see.",
      ],
      photo: {
        src: photo("1685537710889-84750d9fec12"),
        alt: "A bunch of keys in the worn metal lock of a dark wooden door",
        focus: "60% 78%",
      },
      questionsTitle: "When something goes wrong",
      questions: [
        {
          question: "The heating stops at eleven at night. And now?",
          answer:
            "Ring her. If you’re sleeping in one of the houses, she picks up at night too. She comes with a torch, and she knows which stove needs a kick.",
          promise: true,
        },
        {
          question: "We’ve missed the bus up.",
          answer:
            "After eight there isn’t another one. Ring before you get to the station, and somebody comes down with a car.",
          promise: true,
        },
        {
          question: "We’ve broken something.",
          answer:
            "Say so, and that’s mostly it. A glass is a glass. For a window you pay what the new one costs.",
          promise: true,
        },
      ],
      ownersTitle: "{owners} owners, {houses} houses",
    },
  },

  look: {
    mode: "system",
    share: { background: "#4a2b1a", foreground: "#d7e29f" },
  },

  copy: {
    ring: "Ring Resi",
    home: {
      menu: "The houses",
      title: "{count} houses up one road",
      text: "The bus starts at the station, passes every door and turns round at the top. Resi has all the keys.",
      metaDescription:
        "{count} houses in one valley, in the order the bus passes them. Every price is for the whole stay, with cleaning and visitor tax in it.",
      all: "All {count}, from the station up",
      fits: {
        many: "{count} take {who}",
        one: "One takes {who}",
        none: "Not one takes {who} for these nights",
      },
      range: "{from} to {to} of {all}",
      keepHint: "Keep up to three and see them side by side.",
      pick: "Pick nights and people",
      show: "Show houses",
      largest: "The most is {count}, in {house}.",
      others: {
        many: "{count} that don’t, and why",
        one: "One that doesn’t, and why",
      },
      order: "As the bus goes",
      byPrice: "Lowest price",
      byBeds: "Most beds",
      over: "Those nights are over. Pick new ones.",
      endTitle: "Resi has slept in all of them.",
      endText: "Say who’s coming and what you can’t stand.",
      loading: "Looking along the road",
    },
    filters: {
      area: "Road",
      bedrooms: "Bedrooms",
      atLeast: "{count} or more",
      any: "Any",
      open: "Filter",
      chosen: "Filter, {count} chosen",
      show: "Show",
      clear: "Clear",
      result: { many: "{count} houses", one: "One house" },
    },
    areas: {
      title: "Which road?",
      count: { many: "{count} houses", one: "One house" },
      all: "All {count} houses",
      metaDescription:
        "All {count} houses, road by road. Every price is for the whole stay, with cleaning and visitor tax in it.",
    },
    place: {
      here: "Here",
      allPhotos: "All {count} photos",
      factsTitle: "What’s in it, and what isn’t",
      bedsLabel: "Beds",
      bathroomsLabel: "Bathrooms",
      dogsLabel: "Dogs",
      rulesTitle: "Before you come",
      ownerTitle: "Whose it is",
      ownerBoth: "Both houses",
      ownerAll: "All {count} houses",
      deposit: "{amount} deposit.",
      ask: "Ask for these nights",
      pickNights: "Pick nights",
      change: "Change",
      seeCost: "See what it costs",
      note: "Resi looks in the book and writes back. Nothing is booked and nothing is paid before that.",
    },
    price: {
      total: "All of it",
      extras: "Not in it, and only if you want it:",
    },
    why: {
      tooMany: "{count} people at most.",
      noDogs: "No dogs.",
      fewerDogs: "{count} dog at most.",
      wrongDay: "{day} to {day} until {month}.",
      tooShort: "{count} nights at least.",
      closed: "Shut from {from} to {until}.",
      noPrice: "Resi hasn’t set {month} yet.",
      over: "Those nights are over.",
      try: "Try {nights}",
    },
    keep: {
      keep: "Keep",
      kept: "Kept",
      bar: { one: "One kept", many: "{count} kept" },
      full: "Three is all that fits. Take one out.",
      toBar: "Go to what you kept",
      compare: "Side by side",
      askNow: "Ask Resi",
    },
    engine: {
      open: "See if it’s free",
      askNow: "Look in the book",
      title: "Look up {nights}",
      note: "This opens the book, which knows the nights that are gone.",
      noteNoNights:
        "This opens the book, which knows the nights that are gone. Pick yours there once more.",
    },
    side: {
      title: "Side by side",
      text: "Send this page to the others. The nights and the houses are in its address.",
      ask: "Ask for these, in this order",
      empty:
        "Keep two or three houses on the road, and they stand here beside each other.",
      more: "Keep another one",
      rows: {
        total: "All of it",
        minutes: "Up the road",
        sleeps: "Sleeps",
        bedrooms: "Bedrooms",
        bathrooms: "Bathrooms",
        dogs: "Dogs",
        odd: "What’s odd",
      },
    },
    ask: {
      metaTitle: "Ask Resi",
      title: "Ask for {nights}",
      titleNoNights: "Which nights?",
      text: "Resi gets one message with all of them, in your order.",
      order: [
        "Resi looks here first",
        "If {house} is gone",
        "If that’s gone too",
      ],
      up: "Up",
      down: "Down",
      remove: "Take out",
      moved: "{house} is number {place} now",
      gone: {
        one: "One house in this link isn’t let any more.",
        many: "{count} houses in this link aren’t let any more.",
      },
      leftOut: {
        one: "Three is all that fits, so {houses} isn’t with them.",
        many: "Three is all that fits, so {houses} aren’t with them.",
      },
      notThese: "Not for these nights",
      change: "Change nights or people",
      name: "Your name",
      email: "Email",
      note: "Anything Resi should know",
      noteHint: "A baby, a bad knee, a bus that comes late.",
      nameMissing: "Resi needs a name to write to.",
      emailMissing: "Resi writes back by email, so she needs yours.",
      emailWrong: "Something is missing in this address.",
      send: "Ask Resi",
      after: "Nothing is booked and nothing is paid. Resi writes back first.",
      privacy: "Resi uses your address to answer you, and for nothing else.",
      emptyTitle: "Which house?",
      emptyText:
        "Keep up to three on the road, and ask for them in one message.",
      needNights: "Resi can’t look in the book without the nights.",
      noneFits: "That doesn’t work for these nights.",
      toRoad: "Look along the road",
      sentTitle: "Resi has your question.",
      sent: "You haven’t booked anything yet. She looks in the book and writes to {email} {when}.",
      sentPage:
        "Resi has your question. You haven’t booked anything yet. She looks in the book and writes to you.",
      failed: "That didn’t send. Everything is still here, or ring {phone}.",
      failedPage:
        "That didn’t send. Go back, where everything is still filled in, or ring this number.",
      overPage:
        "That didn’t send. The day you were to arrive is over, so go back and pick a later one.",
      changedPage:
        "That didn’t send. One of the houses can’t be had for those nights any more, so go back to the road and look again.",
    },
    owner: {
      metaDescription:
        "{name} has {count} houses on this road. Every price is for the whole stay, with cleaning and visitor tax in it.",
      housesTitle: "{count} houses on this road",
    },
    notFound: {
      title: "The bus doesn’t stop here",
      text: "The address has a mistake in it, or the house isn’t let any more.",
      placesTitle: "Where it does",
      phoneText: "Or ask Resi, who knows them all:",
    },
    gone: {
      title: "{house} isn’t let any more.",
      near: { one: "The one next to it is", many: "The two next to it are" },
    },
    failed: {
      title: "The houses didn’t come through.",
      text: "Resi has them all in her head. Ring {phone}.",
    },
    noPhone: {
      failed: "Try again in a while.",
      askFailed:
        "That didn’t send. Everything is still here, so try again in a while.",
      askFailedPage:
        "That didn’t send. Go back, where everything is still filled in, and try again in a while.",
    },
    footer: {
      join: "A house up here that stands empty? Ring Resi.",
      imprint: "Imprint",
      privacy: "Privacy",
    },
  },
};
