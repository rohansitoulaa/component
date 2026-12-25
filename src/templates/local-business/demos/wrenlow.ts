import { photo, type PhotoName } from "@/lib/photos";
import type { Photo } from "@/templates/shared/lib/site-type";
import type { Business } from "../install/lib/business-type";

/** The parts to keep are measured in docs/photos.md. */
function getPhoto(
  name: PhotoName,
  alt: string,
  focus = "50% 50%",
  width = 1600,
): Photo {
  return { src: photo(name, width), alt, focus };
}

const wrench = getPhoto(
  "thread-cutters",
  "Steel tools for cutting pipe threads in an open wooden box",
);
const bathroom = getPhoto(
  "bathroom-brass",
  "A white bathroom in daylight, with brass taps on the sink and the tub",
  "50% 50%",
  2400,
);
const kitchen = getPhoto(
  "kitchen-tap",
  "A wooden kitchen with a red counter and a steel tap at the window",
  "50% 50%",
  2400,
);

/**
 * The same template for another trade, to show how far it goes. It is only in
 * Magpie. Wrenlow Plumbing, its people, prices and reviews are made up.
 */
export const wrenlow: Business = {
  name: "Wrenlow Plumbing",
  shortName: "Wrenlow",
  what: "Plumber in Coldwater Flat",
  url: "https://wrenlow.example",
  schemaType: "Plumber",
  phone: { label: "(406) 555-0163", href: "tel:+14065550163" },
  email: "nora@wrenlow.example",
  address: {
    place: "The shop",
    street: "9 Depot Street",
    town: "Coldwater Flat",
    region: "MT",
    postalCode: "00000",
    country: "US",
  },
  timeZone: "America/Denver",
  locale: "en-US",
  currency: "USD",
  hours: [
    {
      days: [
        "Monday",
        "Tuesday",
        "Wednesday",
        "Thursday",
        "Friday",
        "Saturday",
      ],
      opens: "08:00",
      closes: "18:00",
    },
  ],
  hoursLabel: "Monday to Saturday, 8 to 6",
  answers: {
    always: "Nora picks up. Tell her where the water is.",
    open: "Nora’s by the phone until\u00a0{time}. Take your time.",
    closed: "The shop’s shut. Nora has the phone with her.",
    openShort: "Open until {time}",
    closedShort: "Shut, but Nora answers",
  },
  area: {
    yard: { label: "The shop", x: 55, y: 44 },
    map: "drawing",
    places: [
      {
        name: "Coldwater Flat",
        x: 55,
        y: 44,
        line: "That’s us. Nora is at your door in ten minutes.",
      },
      {
        name: "Teller Gap",
        x: 83,
        y: 24,
        road: "M220 132 C246 126 262 112 282 104 S314 86 332 72",
        line: "Teller Gap is half an hour. The water can be off in one minute.",
      },
      {
        name: "Nettle Lake",
        x: 22,
        y: 29,
        road: "M220 132 C190 128 172 112 146 112 S108 98 88 87",
        line: "20 minutes to Nettle Lake. Look for a white van.",
      },
      {
        name: "Old Ferry",
        x: 24,
        y: 66,
        road: "M220 132 C196 148 180 172 152 178 S116 190 96 198",
        line: "Old Ferry is 25 minutes, along the river.",
      },
      {
        name: "Lower Birch",
        x: 76,
        y: 82,
        road: "M220 132 C236 152 230 178 250 198 S284 226 304 246",
        line: "We’re in Lower Birch on Fridays, and any day it’s wet.",
      },
    ],
  },
  owner: "Nora",
  people: [
    { name: "Nora Wrenlow", role: "The phone, and leaks nobody can find" },
    { name: "Sam Okafor", role: "Water heaters" },
    { name: "Ruth Lindqvist", role: "Drains, cheerfully" },
  ],

  services: [
    {
      slug: "hidden-leak",
      name: "Finding a hidden leak",
      seen: "A wet patch that never dries",
      summary:
        "If it’s wet in dry weather too, it’s probably a pipe. We find it first and open the wall second.",
      listText: "We listen and measure first. Then we open one small hole.",
      group: "Leaks and noises",
      price: { amount: 320, from: true },
      time: "One morning",
      onHome: true,
      page: {
        title: "A wet patch that never dries",
        description:
          "A patch that stays wet in dry weather is probably a pipe. We find the leak before we open the wall, and close the pipe the same morning. From $320.",
        intro:
          "If it’s wet in dry weather too, it’s probably a pipe. Touch it once a day. If it grows, turn the water off and ring.",
        photo: getPhoto(
          "cellar-pipes",
          "Two old pipes coming down a cellar wall, lit by one yellow lamp",
          "50% 50%",
          2400,
        ),
        tag: "Leak found and fixed",
        stepsTitle: "One small hole",
        steps: [
          {
            when: "8:00",
            title: "Nora reads the meter.",
            text: "Every tap is shut. If the meter still turns, it’s a pipe.",
          },
          {
            when: "8:20",
            title: "She listens to the wall.",
            text: "A leak hisses. She’ll ask you to unplug the fridge for a minute.",
          },
          {
            when: "9:30",
            title: "She opens it in one place.",
            text: "There’s a sheet on the floor before there’s dust in the air.",
          },
          {
            when: "11:00",
            title: "The water goes back on.",
            text: "You both look at the meter. It stands still.",
          },
        ],
        questions: [
          {
            question: "Could it be the roof?",
            answer:
              "It could. If the patch only grows after rain, ring a roofer. If it doesn’t care about the weather, ring us.",
          },
          {
            question: "Should I turn the water off until you come?",
            answer:
              "If it grows while you watch, yes. The valve by the meter, clockwise, until it stops. If it doesn’t, leave it on and have your coffee.",
          },
          {
            question: "Who closes the wall?",
            answer:
              "Leave it open until the wood is dry. Then any handyman can close it, or Sam does it for the price of the board.",
          },
        ],
      },
    },
    {
      slug: "running-toilet",
      name: "A toilet that won’t stop",
      seen: "The toilet runs at night",
      summary:
        "A rubber flap in the tank has gone stiff and lets water past. It’s a small part.",
      listText: "A new flap or a new valve in the tank. Then it’s quiet.",
      group: "Leaks and noises",
      price: { amount: 140 },
      time: "Under an hour",
      onHome: true,
      page: {
        title: "The toilet runs at night",
        description:
          "A toilet that fills by itself at night has a stiff rubber flap in the tank. Turn the small valve behind it for tonight. We change the part for $140.",
        intro:
          "For tonight, turn the small valve on the wall behind it clockwise. The part that’s worn is a rubber flap, and we carry it in the van.",
        photo: bathroom,
        stepsTitle: "What we do in there",
        steps: [
          {
            title: "We color the water in the tank.",
            text: "If the color turns up in the bowl, the flap leaks.",
          },
          {
            title: "We change what’s worn.",
            text: "You can keep the old one. Nobody ever does.",
          },
          {
            title: "We wait outside the door.",
            text: "Ten minutes. If nothing runs, we go.",
          },
        ],
        questions: [
          {
            question: "Can I still use it tonight?",
            answer:
              "Yes. Open the small valve, let the tank fill, flush, and close it again.",
          },
          {
            question: "Does it matter if I leave it?",
            answer:
              "Not to the house. Read your water meter at bedtime and again at breakfast, and you’ll know what it costs you.",
          },
        ],
      },
    },
    {
      slug: "low-pressure",
      name: "Low pressure",
      seen: "The pressure drops when somebody showers",
      summary:
        "Often it’s the valve where the water comes in. We measure before we change anything.",
      listText: "A gauge first, then the part that the gauge points at.",
      group: "Leaks and noises",
      price: { amount: 260, from: true },
      time: "Two hours",
      onHome: true,
      page: {
        title: "Pressure drops in the shower",
        description:
          "When the shower goes weak because somebody opens a tap, it’s often the pressure valve where the water comes in. We measure first. From $260.",
        intro:
          "Often it’s the valve where the water comes into the house. Before you ring, open one tap after the other and count the weak ones.",
        photo: kitchen,
        stepsTitle: "How we find it",
        steps: [
          {
            title: "We put a gauge on the outside tap.",
            text: "That’s what the street gives you.",
          },
          {
            title: "Somebody runs the shower.",
            text: "If the needle falls a long way, the trouble is in the house.",
          },
          {
            title: "We change the valve.",
            text: "The water is off for half an hour. Fill the kettle first.",
          },
        ],
        questions: [
          {
            question: "It’s only one tap. Is that the same thing?",
            answer:
              "No, and you can fix that one. Unscrew the little strainer at the end of the tap, rinse the sand out and screw it back on.",
          },
          {
            question: "Could it be the town’s pipes?",
            answer:
              "Ask a neighbor. If theirs is weak too, ring the water company. They don’t charge you for it.",
          },
        ],
      },
    },
    {
      slug: "knocking-heater",
      name: "Flushing a water heater",
      seen: "The water heater knocks",
      summary:
        "Lime has settled at the bottom, and the water bubbles up through it. We rinse it out.",
      listText: "We drain it, rinse the lime out and fill it again.",
      group: "Leaks and noises",
      price: { amount: 190 },
      time: "Two hours",
      onHome: true,
      page: {
        title: "The water heater knocks",
        description:
          "A water heater that knocks has lime at the bottom, and the water bubbles up through it. We drain it, rinse it out and fill it again. $190.",
        intro:
          "Lime has settled at the bottom, and the water bubbles up through it. The noise is worse than the trouble.",
        photo: getPhoto(
          "copper-heater",
          "An old copper water heater on a green wall, seen close",
          "50% 40%",
          2400,
        ),
        stepsTitle: "Sam empties it",
        steps: [
          {
            title: "He turns it off and lets it cool.",
            text: "Shower before he comes.",
          },
          {
            title: "He drains it through a hose.",
            text: "The first bucket looks like tea. The last one looks like water.",
          },
          {
            title: "He fills it and listens.",
            text: "It takes an hour to get hot, and you get to listen too.",
          },
        ],
        questions: [
          {
            question: "Is the knocking dangerous?",
            answer:
              "The knocking on its own isn’t. If you smell gas, don’t look for it. Leave the house and ring the gas company from the street.",
          },
          {
            question: "Do I need a new one?",
            answer:
              "If the tank itself drips, yes. If it only knocks, not yet.",
          },
        ],
      },
    },
    {
      slug: "burst-pipe",
      name: "A burst pipe",
      summary: "Turn the water off and ring. The price is the same at night.",
      group: "Leaks and noises",
      price: { amount: 280, from: true },
      time: "Same day",
    },
    {
      slug: "dripping-tap",
      name: "A tap that drips",
      summary: "Put a cloth under it so you can sleep. It can wait for us.",
      group: "Leaks and noises",
      price: { amount: 110 },
      time: "Under an hour",
    },
    {
      slug: "sink-drain",
      name: "A slow sink",
      summary: "Usually it’s right under the sink, and usually it’s hair.",
      group: "Drains",
      price: { amount: 130 },
      time: "One hour",
    },
    {
      slug: "main-drain",
      about: "Every drain is slow",
      name: "Everything is slow",
      summary: "Then it’s the pipe to the street. Ruth brings the long cable.",
      group: "Drains",
      price: { amount: 290, from: true },
      time: "One morning",
    },
    {
      slug: "new-tap",
      about: "A new tap",
      name: "A tap",
      summary: "Buy the one you like. Ask us first if it fits.",
      group: "Something new",
      price: { amount: 180 },
      time: "One hour",
    },
    {
      slug: "new-toilet",
      about: "A new toilet",
      name: "A toilet",
      summary: "Flat to the floor, and it doesn’t rock.",
      group: "Something new",
      price: { amount: 340, from: true },
      time: "Two hours",
    },
    {
      slug: "new-heater",
      about: "A new water heater",
      name: "A water heater",
      summary: "Cold in the morning, hot by dinner.",
      group: "Something new",
      price: { amount: 1650, from: true },
      time: "One day",
    },
  ],

  reviews: [
    {
      quote:
        "She stayed on the phone until I had found the valve. Then she got in the van.",
      name: "Tom Abelard",
      detail: "Burst pipe, Canal Street",
      service: "burst-pipe",
      source: "made-up",
      photo: kitchen,
    },
    {
      quote:
        "One hole, about the size of a saucer. We’ve hung a picture over it.",
      name: "Ines Calloway",
      detail: "Hidden leak, Ridge Road",
      service: "hidden-leak",
      source: "made-up",
      photo: wrench,
    },
    {
      quote:
        "I’d been getting up to jiggle that handle for two years. It took her forty minutes.",
      name: "Leo Marchetti",
      detail: "Toilet, Teller Gap",
      service: "new-toilet",
      source: "made-up",
      photo: bathroom,
    },
  ],

  photos: {
    hero: getPhoto(
      "copper-wall",
      "Two copper pipes in a wall that has been opened, with wooden laths behind them",
      "50% 50%",
      2400,
    ),
    spotted: getPhoto(
      "tap-drip",
      "A steel tap dripping in front of dark brick tiles",
      "65% 50%",
    ),
    process: wrench,
    about: getPhoto(
      "van-brick",
      "A plain white van in front of a red brick building",
      "60% 50%",
      2400,
    ),
  },

  copy: {
    nav: {
      services: "What it costs",
      about: "Who comes",
      contact: "Where to find us",
    },
    home: {
      title: "There’s water where there shouldn’t be.",
      description:
        "Turn the valve by the meter clockwise until it stops. Then ring Nora.",
      metaDescription:
        "Water on the floor? Turn the valve by the meter clockwise until it stops, then ring Nora at (406) 555-0163. Plumbing in and around Coldwater Flat.",
      firstAid: {
        title: "Before we get there",
        steps: [
          {
            title: "Find the meter.",
            text: "In the cellar, in a cupboard near the street, or under a lid in the yard.",
          },
          {
            title: "Turn the valve clockwise.",
            text: "If it’s a wheel, until it stops. If it’s a lever, a quarter turn.",
          },
          {
            title: "Open the lowest tap.",
            text: "What’s in the pipes comes out there, not through the ceiling.",
          },
          {
            title: "Turn off the water heater.",
            text: "At the breaker, or the gas knob to pilot.",
          },
        ],
      },
      spottedTitle: "If it’s not that wet yet",
      reviewsTitle: "Dry since then",
    },
    services: {
      title: "You hear the price before you see a wrench",
      intro:
        "These are the usual ones. If yours isn’t here, describe the noise and Nora will tell you what it is.",
      metaTitle: "What a plumber costs here",
      metaDescription:
        "What plumbing costs around Coldwater Flat: a toilet that won’t stop $140, a hidden leak from $320, a burst pipe from $280, at night too.",
      groupNotes: {
        "Something new": "Put in and tried out. The old one leaves with us.",
      },
      processTitle: "From the first drip to a dry floor",
      process: [
        {
          title: "You ring.",
          text: "Nora asks where the water is, and tells you what to turn.",
        },
        {
          title: "Somebody comes and looks.",
          text: "With towels. Everybody runs out of towels.",
        },
        {
          title: "You say yes to a price.",
          text: "Or no. Then you’ve had a visit and we’ve had a drive.",
        },
        {
          title: "You turn the water back on.",
          text: "You do it, so you know where the valve is next time.",
        },
      ],
    },
    service: {
      questionsTitle: "While you wait",
      othersTitle: "Does it sound more like this?",
    },
    about: {
      title: "Nora was nine when she turned off her first valve.",
      paragraphs: [
        "It was her grandmother’s cellar, and the water was up to the second step. The plumber told her over the phone which way to turn. She has thought about how calm he was ever since.",
        "Now she’s the one on the phone. Sam and Ruth have a van each, and Nora has the one that’s always parked crooked.",
      ],
      metaTitle: "Nora, Sam and Ruth",
      metaDescription:
        "Three plumbers and three vans at 9 Depot Street, Coldwater Flat. Nora Wrenlow picks up the phone and tells you what to turn.",
      refusalsTitle: "Things we don’t do",
      refusals: [
        {
          title: "Charge for the drive.",
          text: "Half an hour to Teller Gap costs the same as the house next door.",
        },
        {
          title: "Say “while we’re here”.",
          text: "You rang about the toilet. We’ll look at the toilet.",
        },
        {
          title: "Leave the water off overnight.",
          text: "If the job needs a second day, one tap works until then.",
        },
      ],
    },
    contact: {
      title: "Where’s the water?",
      metaTitle: "Ring Nora, or have her ring you",
      metaDescription:
        "(406) 555-0163, Monday to Saturday 8 to 6, and Nora after that. Coldwater Flat, Teller Gap, Nettle Lake, Old Ferry and Lower Birch.",
      elsewhere: "Ring anyway. Nora can tell you what to turn from here.",
      photoLabel: "A photo of where it’s wet, if you can",
      send: "Ask Nora to ring me",
      privacy: "Nora rings you on it, and that’s all it’s used for.",
    },
    notFound: {
      title: "Nothing here. Not even a drip.",
      text: "If it’s wet where you are, ring (406) 555-0163.",
      home: "Back to the first page",
    },
    call: "Call {phone}",
    callShort: "Call Nora",
    second: { label: "Send a photo", to: "photo" },
    footerLine: "Pipes, taps and drains around Coldwater Flat.",
  },

  look: {
    hero: "split",
    photoShape: "16:9",
    homeOrder: ["spotted", "answer", "firstAid", "reviews"],
    linksAlign: "end",
    reviewSide: "start",
    // A pipe that rests on the letters, steps over the "l" and has a tap on it.
    // It only fits this word in Archivo 800.
    footerLine:
      "M6 126H296a26 26 0 0 1 26 26 26 26 0 0 0 26 26H704a26 26 0 0 0 26-26V146a26 26 0 0 1 26-26H842a26 26 0 0 1 26 26v6a26 26 0 0 0 26 26H1274M526 178V128M484 128H568",
    footerTone: "tinted",
    mode: "system",
    share: { background: "#9c3417", foreground: "#fffaf7" },
  },
};
