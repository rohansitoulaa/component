import type { Business } from "./business-type";

/**
 * Everything this site says. Thackle Roofing, its people, prices and reviews
 * are made up: replace all of them. The photos are samples from Unsplash.
 * What each field does and where it shows is in business-type.ts and
 * site-type.ts, and an editor shows it when you point at the field.
 */
export const business: Business = {
  name: "Thackle Roofing",
  shortName: "Thackle",
  what: "Roof repairs in Marrow Creek",
  url: "https://thackle.example",
  schemaType: "RoofingContractor",
  phone: { label: "(541) 555-0142", href: "tel:+15415550142" },
  email: "josie@thackle.example",
  address: {
    place: "The yard",
    street: "14 Mill Road",
    town: "Marrow Creek",
    region: "OR",
    postalCode: "00000",
    country: "US",
  },
  timeZone: "America/Los_Angeles",
  locale: "en-US",
  currency: "USD",
  hours: [
    {
      days: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"],
      opens: "07:00",
      closes: "17:00",
    },
  ],
  hoursLabel: "Monday to Friday, 7 to 5",
  answers: {
    always: "Somebody picks up. After five it’s Josie, in her kitchen.",
    open: "Josie’s in the yard until\u00a0{time}. Ring her.",
    closed: "The yard’s shut. This rings in Josie’s kitchen.",
    openShort: "Open until {time}",
    closedShort: "After hours, Josie answers",
  },
  // Without positions for the yard and every town, the towns are a list.
  area: {
    yard: { label: "The yard", x: 37.5, y: 63.3 },
    map: "drawing",
    places: [
      {
        name: "Marrow Creek",
        x: 37.5,
        y: 63.3,
        line: "That’s our town. Josie can be there before the kettle’s on.",
      },
      {
        name: "Tilden",
        x: 77,
        y: 38,
        road: "M150 190 C185 186 205 168 232 160 S282 146 308 114",
        line: "We’re in Tilden on Tuesdays. 25 minutes from the yard.",
      },
      {
        name: "Upper Sawyer",
        x: 53,
        y: 17,
        road: "M150 190 C150 160 176 146 180 118 S198 76 212 51",
        line: "Upper Sawyer is Wednesdays. 40 minutes, more behind a hay truck.",
      },
      {
        name: "Halfway",
        x: 15,
        y: 34,
        road: "M150 190 C128 176 112 168 98 146 S76 116 60 102",
        line: "We drive through Halfway every morning. Ten minutes.",
      },
      {
        name: "Pine Fork",
        x: 80,
        y: 78,
        road: "M150 190 C184 200 200 222 232 224 S292 222 320 234",
        line: "Pine Fork is Thursdays. 35 minutes, the last five on gravel.",
      },
    ],
  },
  owner: "Josie",
  people: [
    { name: "Josie Thackle", role: "Calls and chimneys" },
    { name: "Wes Amaro", role: "Shingles" },
    { name: "Dean Pruitt", role: "Metal" },
    { name: "Biscuit", role: "Guards the yard, badly" },
  ],

  services: [
    {
      slug: "ceiling-stain",
      name: "Chimney and vent flashing",
      seen: "A brown ring on the bedroom ceiling",
      summary:
        "Usually the metal round a chimney or vent, not the shingles. One morning’s work.",
      listText:
        "The metal that keeps water out where something sticks through the roof.",
      group: "Something’s wrong",
      price: { amount: 380, from: true },
      time: "One morning",
      onHome: true,
      page: {
        title: "Brown ring on the ceiling",
        description:
          "A brown ring on the ceiling is usually the metal round a chimney or vent. We find it, fix it in a morning and hose it down before we leave. From $380.",
        intro:
          "It’s usually the metal round a chimney or a vent, not the shingles. That’s one morning’s work.",
        photo: {
          src: "https://images.unsplash.com/photo-1660490483750-855f80aa4cf7?w=2400&q=75&auto=format&fit=crop",
          alt: "An old chimney, with grey metal where it comes out of the slates",
          focus: "60% 100%",
        },
        tag: "Flashing repair",
        stepsTitle: "How the morning goes",
        steps: [
          {
            when: "7:30",
            title: "Josie knocks.",
            text: "She wants to see the ceiling first, so don’t tidy up for the roof.",
          },
          {
            when: "7:50",
            title: "The ladder goes up.",
            text: "She follows the water back. It rarely comes in right above the stain.",
          },
          {
            when: "9:00",
            title: "The old metal comes off.",
            text: "It’s loud for about an hour. Cats prefer the basement.",
          },
          {
            when: "11:00",
            title: "We make it rain.",
            text: "One of us stands on the roof with a hose, one in the attic with a flashlight.",
          },
          {
            when: "Noon",
            title: "You get the bill.",
            text: "It has the number on it that you said yes to.",
          },
        ],
        questions: [
          {
            question: "Could it be a pipe instead?",
            answer:
              "It could. If the ring grows when it’s dry outside, ring a plumber. If it grows after rain, ring us.",
          },
          {
            question: "Can I just paint over it?",
            answer:
              "Painting over it won’t help. We’ve all tried. Fix the leak, let it dry for two weeks, then use a primer that blocks stains.",
          },
          {
            question: "What if it turns out to be more?",
            answer:
              "We stop, show you a photo and give you a new number. Nothing goes on without your yes.",
          },
          {
            question: "Will the insurance pay?",
            answer:
              "Sometimes for a storm, hardly ever for age. You get photos and a page about what we found, and they decide.",
          },
        ],
      },
    },
    {
      slug: "inspection",
      name: "An inspection",
      seen: "Grit in the gutter after rain",
      summary:
        "That’s the coating washing off old shingles. We’ll tell you how many winters are left.",
      listText:
        "Up, round and down again, with photos. It comes off the price if we do the job.",
      group: "Just looking",
      price: { amount: 95, note: "for the look" },
      time: "One hour",
      onHome: true,
      page: {
        title: "Grit in the gutter after rain",
        description:
          "Grit in the gutter is the coating washing off old shingles. An hour on the roof, photos of what we found, and how many winters it has left. $95.",
        intro:
          "That’s the coating washing off old shingles. An hour up there tells you how many winters are left.",
        photo: {
          src: "https://images.unsplash.com/photo-1590365876016-da05ac533e83?w=2400&q=75&auto=format&fit=crop",
          alt: "A dark green dormer in the middle of a plain shingle roof",
          focus: "50% 55%",
        },
        stepsTitle: "What we look at",
        steps: [
          {
            title: "The shingles.",
            text: "How much coating is left, and which side gets the sun.",
          },
          {
            title: "The metal.",
            text: "Round the chimney, the vents and down the valleys.",
          },
          {
            title: "The attic.",
            text: "Bring us a flashlight and an apology for the boxes.",
          },
        ],
        questions: [
          {
            question: "What if it’s fine?",
            answer:
              "Then you’ve paid $95 to hear it, and we’ll see you in five years.",
          },
          {
            question: "Do I have to be home?",
            answer:
              "Only for the attic. We can do the outside while you’re at work, and send you the photos.",
          },
          {
            question: "Will you tell me I need a new roof?",
            answer:
              "Only if you do. Then you get photos of why, and you can show them to any roofer you like.",
          },
        ],
      },
    },
    {
      slug: "wind-damage",
      name: "Wind damage",
      seen: "Shingles on the lawn",
      summary:
        "Photograph the lawn and the roof. Most wind damage is patched the same week.",
      listText:
        "Missing or lifted shingles, matched as closely as the sun allows.",
      group: "Something’s wrong",
      price: { amount: 450, from: true },
      time: "Same week",
      onHome: true,
      page: {
        title: "Shingles on the lawn",
        description:
          "Shingles on the lawn after a storm? Photograph them and the roof from the ground. Most wind damage is patched the same week, from $450.",
        intro:
          "Photograph the lawn and the roof from the ground. Most of it is patched the same week.",
        photo: {
          src: "https://images.unsplash.com/photo-1658798105979-b6f06529fbd0?w=2400&q=75&auto=format&fit=crop",
          alt: "Old wooden shingles, some broken or missing at the edge",
          focus: "60% 75%",
        },
        stepsTitle: "How we patch it",
        steps: [
          {
            title: "We count what’s missing.",
            text: "On the roof, not from the lawn. Some of it lands next door.",
          },
          {
            title: "We find the nearest match.",
            text: "A new shingle looks new for a summer.",
          },
          {
            title: "We press down the neighbors.",
            text: "Wind lifts more than it takes.",
          },
        ],
        questions: [
          {
            question: "Do I keep the pieces?",
            answer: "Yes, one whole one. It tells us the make.",
          },
          {
            question: "It’s still blowing. Can it wait?",
            answer:
              "If it’s dry inside, yes. Nobody goes up a ladder in a storm anyway. If it drips, ask Josie for a tarp.",
          },
          {
            question: "What about my insurance?",
            answer:
              "Take your photos before we touch anything, and ring them first. We’ll write down what we counted, so you can send it along.",
          },
        ],
      },
    },
    {
      slug: "tarp",
      name: "A tarp tonight",
      seen: "Daylight through the attic boards",
      summary: "Put a bucket under it and call. There are tarps on the truck.",
      listText: "It holds until we can fix it properly.",
      group: "Something’s wrong",
      price: { amount: 240 },
      time: "Same day",
      onHome: true,
      page: {
        title: "Daylight through the attic",
        description:
          "Daylight through the attic boards means rain gets in too. We tie a tarp over the hole the same day and fix it properly in daylight. $240.",
        intro: "Put a bucket under it and call. There are tarps on the truck.",
        photo: {
          src: "https://images.unsplash.com/photo-1553969536-7abe08c6132d?w=2400&q=75&auto=format&fit=crop",
          alt: "A long attic with old beams, and daylight coming in between the boards",
          focus: "50% 35%",
        },
        stepsTitle: "Tonight",
        steps: [
          {
            title: "We tie it down.",
            text: "If the wind is over 30 miles an hour, we come when it drops.",
          },
          {
            title: "We come back in daylight.",
            text: "You get the number for the repair then.",
          },
          {
            title: "The tarp comes off.",
            text: "On the day the hole is closed, not before.",
          },
        ],
        questions: [
          {
            question: "How soon can somebody be here tonight?",
            answer:
              "Within an hour of your call the truck leaves the yard. Then it’s ten minutes to Halfway, or forty to Upper Sawyer. If there’s too much wind for a ladder, Josie tells you on the phone.",
            promise: true,
          },
          {
            question: "Does it cost extra at night?",
            answer:
              "No. It’s $240 at three in the afternoon and at three in the morning.",
            promise: true,
          },
          {
            question: "Can I go up in the attic and look?",
            answer:
              "Look from the hatch, with a flashlight. What’s between the beams is your bedroom ceiling, and it won’t hold you.",
          },
        ],
      },
    },
    {
      slug: "skylight",
      name: "A leaking skylight",
      summary: "New flashing round it. The glass is hardly ever to blame.",
      group: "Something’s wrong",
      price: { amount: 540, from: true },
      time: "One day",
    },
    {
      slug: "valley",
      name: "A valley that lets water in",
      summary: "Where two roofs meet and everything ends up.",
      group: "Something’s wrong",
      price: { amount: 620, from: true },
      time: "One day",
    },
    {
      slug: "asphalt",
      about: "Asphalt roof",
      name: "Asphalt",
      summary: "What most houses here have. Quiet and easy to patch.",
      group: "A new roof",
      price: { amount: 9800, from: true },
      time: "Two days",
    },
    {
      slug: "metal",
      about: "Metal roof",
      name: "Metal",
      summary: "Snow slides off it. So do cats.",
      group: "A new roof",
      price: { amount: 15200, from: true },
      time: "Three days",
    },
    {
      slug: "cedar",
      about: "Cedar roof",
      name: "Cedar",
      summary: "Smells good for a year and turns grey for thirty.",
      group: "A new roof",
      price: { amount: 17400, from: true },
      time: "Five days",
    },
  ],

  // A production build leaves out every review that is "made-up".
  reviews: [
    {
      quote:
        "The stain over Ellie’s bed was gone by Thursday. I’d painted over it twice.",
      name: "Dana Whitlow",
      detail: "Chimney flashing, Alder Street",
      service: "ceiling-stain",
      source: "made-up",
      photo: {
        src: "https://images.unsplash.com/photo-1625602812206-5ec545ca1231?w=1600&q=75&auto=format&fit=crop",
        alt: "A white house with a porch, two dormers and flower pots",
        focus: "55% 40%",
      },
    },
    {
      quote:
        "Josie went up, came down and said it had ten good years left. She charged me for the look and that was it.",
      name: "Marcus Bell",
      detail: "Inspection, Quarry Road",
      service: "inspection",
      source: "made-up",
      photo: {
        src: "https://images.unsplash.com/photo-1544805200-b1f763a0d7c4?w=1600&q=75&auto=format&fit=crop",
        alt: "A roof corner dusted with snow, with string lights under the eave",
        focus: "60% 55%",
      },
    },
    {
      quote:
        "They went over the driveway with a magnet. My son found one nail. He’d been looking all afternoon.",
      name: "Priya Raman",
      detail: "New roof, Sawmill Lane",
      service: "asphalt",
      source: "made-up",
      photo: {
        src: "https://images.unsplash.com/photo-1566071634551-224a639a1c7d?w=1600&q=75&auto=format&fit=crop",
        alt: "White siding where two dark roofs meet, with roses below",
        focus: "50% 35%",
      },
    },
  ],

  photos: {
    hero: {
      src: "https://images.unsplash.com/photo-1635424824849-1b09bdcc55b1?w=2400&q=75&auto=format&fit=crop",
      alt: "A man in a yellow shirt kneeling on a shingle roof, a yellow rope beside him, under a clear blue sky",
      focus: "50% 42%",
      focusPhone: "40% 60%",
    },
    spotted: {
      src: "https://images.unsplash.com/photo-1634853982486-c06f0e17940f?w=1600&q=75&auto=format&fit=crop",
      alt: "Rain pouring off a gutter onto dark shingles",
      focus: "70% 45%",
    },
    process: {
      src: "https://images.unsplash.com/photo-1780445392484-5fb7d5610708?w=1200&q=75&auto=format&fit=crop",
      alt: "Two gloved hands and a work boot, fastening a metal roof",
      focus: "45% 55%",
    },
    about: {
      src: "https://images.unsplash.com/photo-1722619734320-9daad59bac19?w=1200&q=75&auto=format&fit=crop",
      alt: "A roofer, tiny at the edge of an orange building, under a wide blue sky",
      focus: "50% 62%",
    },
  },

  copy: {
    nav: {
      services: "Repairs and prices",
      about: "About",
      contact: "Contact",
    },
    home: {
      // Words that belong together are joined by no-break spaces.
      title: "The rain found a\u00a0way\u00a0in. We’ll\u00a0find\u00a0it.",
      description:
        "Josie Thackle and her crew fix and replace roofs around Marrow Creek. Send a photo of the ceiling and she’ll call you back.",
      metaDescription:
        "Water coming through the ceiling? Ring Josie at (541) 555-0142. Roof repairs and new roofs around Marrow Creek, with the price before the ladder goes up.",
      // Without emergencies this is "Before we come", or not in `homeOrder`.
      firstAid: {
        title: "Before we get there",
        steps: [
          {
            title: "Slide a bucket under it.",
            text: "Put an old towel in the bottom. You’ll want to sleep, and dripping is loud.",
          },
          {
            title: "Kill the lights in that room.",
            text: "At the breaker, if water is near a fixture. If the ceiling sags, shut the door and stay out.",
          },
          {
            title: "Stay off the roof.",
            text: "It’s wet, it’s dark, and it’ll still be there in the morning.",
          },
          {
            title: "Take one photo of the ceiling.",
            text: "The whole stain, with the flash on. Josie can tell a lot from the shape.",
          },
        ],
      },
      spottedTitle: "What have you spotted?",
      reviewsTitle: "Ask next door",
    },
    services: {
      title: "What it costs, before the ladder goes up",
      intro:
        "You get a number first, and it stays the number. If we find more, we stop and ask.",
      metaTitle: "Repairs and prices",
      metaDescription:
        "What a roof repair costs around Marrow Creek: leaks from $380, wind damage from $450, a look for $95. New roofs in asphalt, cedar and metal.",
      groupNotes: {
        "A new roof": "For a house of about 1,600 square feet.",
      },
      processTitle: "From your call to the last nail",
      process: [
        {
          title: "You ring or send a photo.",
          text: "Josie asks three questions. One of them is about your attic.",
        },
        {
          title: "She comes to look.",
          text: "It takes an hour. You get photos of the bits you can’t see.",
        },
        {
          title: "You get one number.",
          text: "On paper, with what’s in it. Take a week. The roof can wait longer than people say.",
        },
        {
          title: "We fix it and sweep up.",
          text: "A magnet goes over the driveway before we do.",
        },
      ],
    },
    service: {
      questionsTitle: "Before you ring",
      othersTitle: "Or was it something else?",
    },
    about: {
      title: "Josie’s dad kept hay in this yard. She keeps shingles in it.",
      paragraphs: [
        "She learned on their own barn, which leaked for a whole winter because she’d nailed the flashing upside down. She still tells people about it, usually from the top of their ladder.",
        "There are two trucks now. If you ring, you get Josie. If she’s on a roof, you get the wind and then Josie.",
      ],
      metaTitle: "Josie, Wes, Dean and a dog",
      metaDescription:
        "Two trucks and a yard at 14 Mill Road, Marrow Creek. Josie Thackle takes the calls and climbs the ladder.",
      refusalsTitle: "Things we don’t do",
      refusals: [
        {
          title: "Knock on doors after a storm.",
          text: "If a stranger says your roof is ruined, ask him to wait. Then ring anybody else.",
        },
        {
          title: "Start without a number.",
          text: "You’d be surprised how many roofs begin with “we’ll see”.",
        },
        {
          title: "Leave nails in the grass.",
          text: "The magnet goes round twice. Three times if you have a dog.",
        },
      ],
    },
    contact: {
      title: "Where’s the roof?",
      metaTitle: "Ring Josie or send a photo",
      metaDescription:
        "(541) 555-0142, Monday to Friday 7 to 5, and Josie’s kitchen after that. Marrow Creek, Tilden, Upper Sawyer, Halfway and Pine Fork.",
      elsewhere: "Ring us anyway. We’ve driven further for less.",
      photoLabel: "A photo of the ceiling, if you have one",
      send: "Ask Josie to call",
      privacy: "We use your number to ring you about the roof. That’s all.",
    },
    notFound: {
      title: "This page blew off.",
      text: "The number still works: (541) 555-0142.",
      home: "Back to the start",
    },
    call: "Call {phone}",
    callShort: "Call Josie",
    second: { label: "Send a photo", to: "photo" },
    footerLine: "Roofs around Marrow Creek. Tarps on the truck, day or night.",
  },

  look: {
    hero: "headline",
    photoShape: "21:9",
    homeOrder: ["firstAid", "spotted", "reviews", "answer"],
    linksAlign: "start",
    reviewSide: "end",
    // Only fits "Thackle": use null for another name, or draw your own.
    // Ridges over the tall letters, the valley between them on "ac".
    footerLine: "M8 152 212 34 591 204 956 18 1066 63V6h72v86l134 54",
    footerTone: "dark",
    mode: "system",
    share: { background: "#0b1a1f", foreground: "#f7eddc" },
  },
};
