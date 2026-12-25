import type { Hotel } from "./hotel-type";
import { madeUpTable, readTideTable } from "./tide-table";

/**
 * Every fact and sentence of the site. Tidewaiter, its people, rooms, prices
 * and tides are made up, and the photos are samples from Unsplash.
 */
export const hotel: Hotel = {
  name: "Tidewaiter",
  shortName: "Tidewaiter",
  what: "A small hotel at Saltreath",
  url: "https://tidewaiter.example",
  schemaType: "Hotel",
  phone: { label: "01632 960117", href: "tel:+441632960117" },
  email: "desk@tidewaiter.example",
  address: {
    place: "The Old Customs House",
    street: "The Old Customs House",
    town: "Saltreath",
    region: "",
    postalCode: "",
    country: "GB",
  },
  timeZone: "Europe/London",
  locale: "en-GB",
  currency: "GBP",
  // Of the desk, not of the house.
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
      opens: "08:00",
      closes: "21:00",
    },
  ],
  hoursLabel: "The desk is open from 08:00 to 21:00",
  answers: {
    always: "Maud is at the desk from 08:00 to 21:00.",
    open: "Maud is at the desk until {time}.",
    closed: "The desk opens at 08:00. Write, and Maud reads it first.",
    openShort: "At the desk until {time}",
    closedShort: "The desk opens at 08:00",
  },
  owner: "Maud",
  reviews: [],

  rooms: [
    {
      slug: "1",
      name: "Room 1",
      detail: "By the door",
      line: "No step from the lane to the shower. Dogs sleep here.",
      price: { amount: 155 },
      sleeps: 2,
      photos: [
        {
          src: "https://images.unsplash.com/photo-1747227798754-c7bd3ad01319?w=2000&q=75&auto=format&fit=crop",
          alt: "A low bed between two old windows, a green hedge right outside",
          focus: "60% 55%",
        },
      ],
    },
    {
      slug: "2",
      name: "Room 2",
      detail: "With the desk",
      line: "The lamp reaches all of it, and the curtains are thick enough for noon.",
      price: { amount: 165 },
      sleeps: 2,
      photos: [
        {
          src: "https://images.unsplash.com/photo-1587540006503-581d37ea394d?w=2000&q=75&auto=format&fit=crop",
          alt: "A lamp on an old roll-top desk beside a window with a dark red curtain",
          focus: "60% 42%",
        },
        {
          src: "https://images.unsplash.com/photo-1619470107732-778affad97c8?w=2000&q=75&auto=format&fit=crop",
          alt: "A towel on a ring, sunlight across the wall",
          focus: "50% 35%",
        },
      ],
      page: {
        description:
          "A writing desk at the window, a lamp that reaches all of it, a bed 150 cm wide and a shower. Fourteen stairs, with a rail. £165 a night with breakfast.",
        title: "Room 2 has the desk.",
        paragraphs: [
          "People book it to finish something. The lamp reaches all of the desk and none of the bed, so the other one can sleep.",
        ],
        facts: [
          { name: "Bed", text: "150 cm wide" },
          { name: "Water", text: "A shower" },
          { name: "Window", text: "Onto the lane" },
          { name: "Stairs", text: "14, with a rail" },
        ],
      },
    },
    {
      slug: "3",
      name: "Room 3",
      detail: "At the front",
      line: "The bed fills it. You climb in from the end.",
      price: { amount: 145 },
      sleeps: 2,
    },
    {
      slug: "4",
      name: "Room 4",
      detail: "Two beds",
      line: "Two single beds, one bath, no argument.",
      price: { amount: 165 },
      sleeps: 2,
      photos: [
        {
          src: "https://images.unsplash.com/photo-1603152481281-9fc1b9810e10?w=2000&q=75&auto=format&fit=crop",
          alt: "Two beds, two chairs and a full bookcase with a model ship on it",
          focus: "50% 70%",
        },
      ],
    },
    {
      slug: "5",
      name: "Room 5",
      detail: "Over the garden",
      line: "Tom cuts the herbs under your window at quarter past seven.",
      price: { amount: 145 },
      sleeps: 2,
      photos: [
        {
          src: "https://images.unsplash.com/photo-1630888728969-5e43f55a7a18?w=2000&q=75&auto=format&fit=crop",
          alt: "An unmade bed beside a tall window full of green",
          focus: "50% 65%",
        },
        {
          src: "https://images.unsplash.com/photo-1651925880707-4a97e780acd1?w=2000&q=75&auto=format&fit=crop",
          alt: "A white bath at a window with thin curtains, a wooden chair beside it",
          focus: "50% 60%",
        },
      ],
      page: {
        description:
          "East over the garden, a bed 140 cm wide and a bath with a shower over it. Fourteen stairs, with a rail. £145 a night, and breakfast is in it.",
        title: "Room 5 looks into the garden.",
        paragraphs: [
          "Tom is down there at quarter past seven, cutting herbs. Leave the window open and you’ll know which ones.",
        ],
        facts: [
          { name: "Bed", text: "140 cm wide" },
          { name: "Water", text: "A bath with a shower over it" },
          { name: "Window", text: "East, onto the garden" },
          { name: "Stairs", text: "14, with a rail" },
        ],
      },
    },
    {
      slug: "6",
      name: "Room 6",
      detail: "The bath",
      line: "It stands at the window. At low water you can count the boats from it.",
      price: { amount: 195 },
      sleeps: 2,
      photos: [
        {
          src: "https://images.unsplash.com/photo-1745766406675-0033133c5db8?w=2000&q=75&auto=format&fit=crop",
          alt: "A white bath on iron feet beside a tall window with a tied curtain",
          focus: "50% 60%",
        },
      ],
    },
    {
      slug: "7",
      name: "Room 7",
      detail: "Under the eaves",
      line: "31 stairs, then a beam you’ll meet once.",
      price: { amount: 210 },
      sleeps: 3,
      photos: [
        {
          src: "https://images.unsplash.com/photo-1639678349557-ffe5bed73ce7?w=2000&q=75&auto=format&fit=crop",
          alt: "A bed with blue cushions, a warm lamp and a picture of the sea",
          focus: "40% 60%",
        },
        {
          src: "https://images.unsplash.com/photo-1763909129409-1a279f92fc6e?w=2000&q=75&auto=format&fit=crop",
          alt: "Sun on steep wooden stairs with a rail",
          focus: "50% 60%",
        },
      ],
      page: {
        description:
          "Up 31 stairs, the last ten steep. A bed 160 cm wide, a single under the slope, a bath, and the water over the roofs. £210 a night with breakfast.",
        title: "Room 7 is under the eaves.",
        paragraphs: [
          "There are 31 stairs and then a beam you’ll meet once. After that you know where it is.",
        ],
        facts: [
          { name: "Bed", text: "160 cm wide, and a single under the slope" },
          { name: "Water", text: "A bath" },
          { name: "Window", text: "Over the roofs to the water" },
          { name: "Stairs", text: "31, the last ten steep" },
        ],
      },
    },
    {
      slug: "8",
      name: "Room 8",
      detail: "Next to 9",
      line: "There’s a door between them, for the ones with children.",
      price: { amount: 170 },
      sleeps: 2,
      photos: [
        {
          src: "https://images.unsplash.com/photo-1652190455129-6d97f8d7a75b?w=2000&q=75&auto=format&fit=crop",
          alt: "A white room with a dark chest of drawers, straw hats on its mirror",
          focus: "50% 60%",
        },
      ],
    },
    {
      slug: "9",
      name: "Room 9",
      detail: "Over the kitchen",
      line: "You’ll smell the bread before you hear anyone.",
      price: { amount: 150 },
      sleeps: 2,
      photos: [
        {
          src: "https://images.unsplash.com/photo-1775744244614-beb197cfac53?w=2000&q=75&auto=format&fit=crop",
          alt: "A brass bed with a patchwork quilt under a sloping ceiling",
          focus: "60% 60%",
        },
      ],
    },
  ],
  homeRooms: ["7", "2", "5"],
  priceLine: "£145 to £210 a night, breakfast in",
  booking: { kind: "request" },
  arriveFrom: "15:00",
  leaveBy: "12:00",
  maxGuests: 4,
  pets: true,

  tides: {
    source: "made-up",
    times: readTideTable(madeUpTable),
    notes: {
      "2027-06-11": "The mud walk is open from three until six.",
      "2027-06-12": "The mud walk is open from four until seven.",
    },
  },

  people: [
    {
      time: "05:40",
      line: "Ines lights the oven.",
      name: "Ines Corrigan",
      role: "Kitchen",
      photo: {
        src: "https://images.unsplash.com/photo-1646940930132-55abcc4ec001?w=1600&q=75&auto=format&fit=crop",
        alt: "A hand on the open door of a stove, fire behind it",
        focus: "35% 50%",
      },
    },
    {
      time: "07:15",
      line: "Tom cuts the herbs, if the slugs left any.",
      name: "Tom Rudge",
      role: "Garden",
      photo: {
        src: "https://images.unsplash.com/photo-1612376220559-b94c77c7bbc7?w=1600&q=75&auto=format&fit=crop",
        alt: "Hands holding sage and rosemary in front of a checked shirt",
        focus: "46% 70%",
        focusPhone: "45% 90%",
      },
    },
    {
      time: "09:30",
      line: "Maud strips the beds.",
      name: "Maud Pellow",
      role: "Rooms",
      photo: {
        src: "https://images.unsplash.com/photo-1537007098131-6a6754dbe602?w=1600&q=75&auto=format&fit=crop",
        alt: "Two hands gathering up a white sheet",
        focus: "50% 70%",
      },
    },
    {
      time: "13:30",
      line: "Wyn brings the boat in before the water goes.",
      name: "Wyn Tregear",
      role: "Boat",
      photo: {
        src: "https://images.unsplash.com/photo-1577096480292-65f319561a0f?w=1600&q=75&auto=format&fit=crop",
        alt: "Two hands pulling a rope over dark green water",
        focus: "40% 50%",
      },
    },
  ],

  dinner: {
    title: "Dinner is what Wyn brought in.",
    paragraphs: [
      "The boat is back at half past one, and by two Ines knows what we’re having. There’s one dinner, at 19:30, for everybody.",
      "Tell us by noon if you don’t eat fish. The same oven does a whole cauliflower.",
    ],
    photo: {
      src: "https://images.unsplash.com/photo-1717465962264-517140fe69b1?w=2400&q=75&auto=format&fit=crop",
      alt: "Two whole fish on a tray coming out of a dark oven",
      focus: "50% 45%",
    },
    example: {
      day: "Thursday 10 June",
      courses: [
        { name: "First", text: "Crab on toast" },
        { name: "Then", text: "Bream, new potatoes, Tom’s chard" },
        { name: "After", text: "Gooseberry fool" },
      ],
    },
    prices: [
      { name: "Three courses", amount: 38 },
      { name: "Two courses", amount: 31 },
      { name: "Under twelve", amount: 16 },
    ],
  },
  breakfast: {
    title: "Breakfast is until eleven.",
    paragraphs: [
      "Nobody has ever been turned away at five past. The bread is from six, the eggs are from up the lane, and the newspaper is yesterday’s until the van comes.",
    ],
    photo: {
      src: "https://images.unsplash.com/photo-1557298935-e8f14e8e3a1f?w=2000&q=75&auto=format&fit=crop",
      alt: "A loaf on a board under a row of copper pans, scales beside the window",
      focus: "35% 70%",
    },
    prices: [
      { name: "If you slept here" },
      { name: "If you aren’t staying", amount: 14 },
    ],
  },
  around: {
    wide: {
      // Without its left edge, where somebody stands.
      src: "https://images.unsplash.com/photo-1780215246435-a510190e161d?w=2400&h=1880&q=75&auto=format&fit=crop&crop=right",
      alt: "Stone houses above a beach at low tide, small boats on the sand at dusk",
      focus: "100% 60%",
    },
    tiles: [
      {
        text: "Breakfast is until eleven. Nobody has been turned away at five past.",
        photo: {
          src: "https://images.unsplash.com/photo-1676250748539-f49fbd3f8407?w=1600&q=75&auto=format&fit=crop",
          alt: "Tea, blue and white plates and a newspaper on a wooden table by a window",
          focus: "50% 75%",
        },
      },
      {
        text: "Two dogs at most. Yours and ours.",
        photo: {
          src: "https://images.unsplash.com/photo-1702832888800-e6ae48292d22?w=1600&q=75&auto=format&fit=crop",
          alt: "A black dog wading along a flat shore at dusk",
          focus: "60% 48%",
        },
      },
      {
        text: "She’s called Patience. She goes out on Fridays if Wyn does.",
        photo: {
          src: "https://images.unsplash.com/photo-1780435787223-c51a495bad40?w=1600&q=75&auto=format&fit=crop",
          alt: "A green boat resting on the mud at low tide, others behind it",
          focus: "50% 50%",
        },
      },
    ],
  },
  photos: {
    hero: {
      src: "https://images.unsplash.com/photo-1710330471652-5af5eb03996f?w=2880&q=75&auto=format&fit=crop",
      alt: "A sailing boat lying on wet mud at low tide, under a pink and blue evening sky",
      focus: "50% 100%",
      focusPhone: "30% 100%",
    },
    gettingHere: {
      src: "https://images.unsplash.com/photo-1787318776940-cfe72c0b40c9?w=2880&q=75&auto=format&fit=crop",
      alt: "Fishing boats on a shingle beach below a small village",
      focus: "60% 60%",
    },
    train: {
      src: "https://images.unsplash.com/photo-1579297206620-c410c4af42e4?w=2000&q=75&auto=format&fit=crop",
      alt: "A stone house with two chimneys, buoys and pots at the door",
      focus: "50% 65%",
    },
    notFound: {
      src: "https://images.unsplash.com/photo-1780435787223-c51a495bad40?w=2880&q=75&auto=format&fit=crop",
      alt: "A green boat resting on the mud at low tide, others behind it",
      focus: "50% 50%",
    },
    menu: {
      src: "https://images.unsplash.com/photo-1579297206620-c410c4af42e4?w=2000&q=75&auto=format&fit=crop",
      alt: "",
      focus: "50% 65%",
    },
  },
  mapHref:
    "https://www.google.com/maps/search/?api=1&query=The+Old+Customs+House+Saltreath",

  copy: {
    nav: {
      rooms: "Rooms",
      kitchen: "Kitchen",
      breakfast: "Breakfast",
      gettingHere: "Getting here",
      book: "Book",
    },
    pickNights: "Pick your nights",
    askFor: "Ask for {room}",
    ring: "Ring the desk",
    priceUnit: "a night, breakfast in",
    home: {
      title: "The tide leaves at four. You don’t have to.",
      description: "Nine rooms in the old customs house at Saltreath.",
      metaDescription:
        "Nine rooms over the harbour in the old customs house at Saltreath, from £145 a night with breakfast. Dinner is whatever the boat brought in.",
      roomsTitle: "Three of the nine.",
      allRooms: "All nine, with prices",
      peopleTitle: "Who’s up when",
      reviewsTitle: "Written on the way home",
    },
    rooms: {
      metaTitle: "Nine rooms and what they cost",
      metaDescription:
        "Every room by the number on its door, with its price, its stairs and what is odd about it. From £145 for the room and the night, breakfast in.",
      title: "Nine rooms, no two the same shape.",
      intro:
        "Every price is for the room and the night, with breakfast for everybody in it.",
      pricesTitle: "All nine, by the number on the door.",
      pricesFor: {
        title: "For the night",
        note: "Ready from 15:00. Out by noon.",
      },
      sleeps: "sleeps {count}",
      askForIt: "Ask for it",
      questionsTitle: "Before you pick one.",
      questions: [
        {
          question: "Which one has no stairs?",
          answer: "Room 1. The dining room is on the same floor.",
          promise: true,
        },
        {
          question: "Can a child sleep in ours?",
          answer:
            "In Room 7, in the third bed. Or take 8 and 9 and open the door.",
        },
        {
          question: "Can the dog come?",
          answer: "To Room 1. Two dogs at most, and one of them is ours.",
          promise: true,
        },
      ],
    },
    room: { othersTitle: "Or one of these." },
    kitchen: {
      metaTitle: "One dinner, at 19:30",
      metaDescription:
        "The boat is back at half past one, and by two Ines knows what we’re having. Three courses for £38. Breakfast is until eleven, and in the price of the room.",
      example: "On {day} it was this:",
      pricesTitle: "What it costs.",
      dinnerPrices: "Dinner",
      breakfastPrices: "Breakfast",
      included: "In the room’s price",
    },
    gettingHere: {
      metaTitle: "Getting here by car or train",
      metaDescription:
        "The road ends at our door, and Tom fetches you from Saltreath Road with the van. Where the car goes, and what to do when you’re late.",
      title: "The road ends at our door.",
      text: "The Old Customs House, Saltreath. Rooms are ready from 15:00.",
      openMap: "Open the map",
      trainTitle: "By train, the last four miles.",
      train: [
        {
          title: "Get off at Saltreath Road.",
          text: "It’s one platform. If you see a second one, stay on.",
        },
        {
          title: "Ring from the platform.",
          text: "The signal is best by the bench.",
        },
        {
          title: "Tom comes with the van.",
          text: "Twelve minutes. He’ll take the bags and tell you about the slugs.",
        },
      ],
      questionsTitle: "Before you set off.",
      questions: [
        {
          question: "Where does the car go?",
          answer:
            "Behind the house, nine spaces. The lane is one car wide, so whoever is nearer the gate goes back.",
        },
        {
          question: "What if we’re late?",
          answer:
            "The desk goes to bed at 21:00. Ring before, and Maud tells you where the key is.",
          promise: true,
        },
        {
          question: "When do we have to be out?",
          answer: "By noon. Breakfast is until eleven.",
        },
        {
          question: "What if we can’t come?",
          answer:
            "Tell us two days before and you pay nothing. After that, the first night.",
          promise: true,
        },
      ],
    },
    book: {
      metaTitle: "Which nights?",
      metaDescription:
        "Pick your nights and a room, and Maud looks in the book and writes back. It’s a question, not a booking, and you pay nothing now.",
      title: "Which nights?",
      intro: "Pick them and Maud looks in the book. You pay nothing now.",
      introRoom:
        "Pick them and Maud looks in the book for {room}. You pay nothing now.",
      any: {
        name: "Any room",
        inSentence: "any room",
        detail: "Whichever Maud finds in the book",
      },
      two: {
        name: "Two rooms",
        inSentence: "two rooms",
        detail: "Side by side, if she can",
      },
      change: "Change room",
      note: "This is a question, not a booking.",
      privacy: "Maud uses your address to answer you, and for nothing else.",
      sent: "Maud has your question about {room} from {day}. Nothing is booked yet. She writes back {when}.",
      failed: "That didn’t send. Everything is still here, or ring {phone}.",
      sentPage:
        "Maud has your question. Nothing is booked yet. Her answer comes by email.",
      notSentPage:
        "That didn’t send. Go back and look at the nights again, or ring this number.",
      tooShortPage:
        "That didn’t send. We make up a room for {nights} nights or more, so go back and pick a later day to leave.",
      closedPage:
        "That didn’t send. We’re closed for some of those nights, so go back and pick others.",
      overPage:
        "That didn’t send. The day you were to arrive is over, so go back and pick a later one.",
      ask: "Ask Maud for {room}",
      askNoRoom: "Ask Maud",
      closedDay: "closed",
      closedLeave: "closed, you can leave on this day",
      closedBetween:
        "We’re closed for a night in between. Pick an earlier day to leave.",
      otherNights: "Ask about {from} to {to}",
      closed: "We’re closed for some of those nights.",
      tooShort:
        "We make up a room for {nights} nights or more. Pick a later day to leave.",
      over: "That day is over. Pick the day you arrive.",
      tooMany: "That’s too many for two rooms. Ring {phone}.",
      questionsTitle: "Then what happens?",
      questions: [
        {
          question: "When do we know?",
          answer:
            "Maud looks in the book and writes back. If your nights are gone she tells you which ones aren’t.",
        },
        {
          question: "Do we pay now?",
          answer: "No. You pay when you leave.",
          promise: true,
        },
        {
          question: "What if we can’t come?",
          answer:
            "Tell us two days before and you pay nothing. After that, the first night.",
          promise: true,
        },
      ],
    },
    tides: {
      ask: "Ask at the desk about today’s water.",
      low: "Low water",
      high: "High water",
      today: "Low water today, {time}.",
      calendar: "The small times are low water.",
    },
    letter: {
      title: "Next week’s tides, every Sunday",
      text: "The boat goes early on Friday. Tom has too many courgettes. The green boat needs paint again.",
      date: "Sunday 6 June 2027",
      sign: "Maud, at the desk",
      days: [
        { day: "2027-06-11", label: "Fri" },
        { day: "2027-06-12", label: "Sat" },
        { day: "2027-06-13", label: "Sun" },
      ],
      lowWater: "Low water",
      send: "Send me Sunday’s",
      sent: "The next one leaves on Sunday at nine.",
      notSent: "That didn’t send. Write to us instead.",
    },
    notFound: {
      title: "This page went out with the tide.",
      text: "The rooms are where they were. If you’re lost on the road and not in here, ring 01632 960117.",
      home: "Back to the house",
    },
  },

  look: {
    heroText: "top",
    homeOrder: ["rooms", "around", "people", "reviews", "answer"],
    roomRow: "start",
    menuTone: "dark",
    bentoGap: 24,
    footer: "letter",
    mode: "system",
    share: { background: "#11131f", foreground: "#f2c26b" },
  },
};
