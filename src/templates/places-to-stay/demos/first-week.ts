import type { Agency, OwnPage } from "../install/lib/agency-type";
import { places } from "../install/lib/places";
import type { Owner, Place } from "../install/lib/places-type";

const withoutPhoto = <Page extends OwnPage>(page: Page): Page => ({
  ...page,
  photo: undefined,
  questions: [],
});

/** The site in its first week, when the client hasn't answered half of it. */
export function beforeAnswers(agency: Agency): Agency {
  const { around, people } = agency.pages;
  return {
    ...agency,
    phone: undefined,
    email: undefined,
    address: undefined,
    answers: undefined,
    homePhoto: undefined,
    hours: [],
    hoursLabel: "We answer in the evening",
    onTheWay: [],
    legal: { ...agency.legal, company: undefined },
    pages: {
      around: around && {
        ...withoutPhoto(around),
        second: around.second && { ...around.second, photo: undefined },
      },
      people: people && {
        ...withoutPhoto(people),
        paragraphs: [
          "She writes back, makes the beds and is there when you come.",
        ],
      },
    },
    // Their own sentences, which don't speak of a telephone.
    copy: {
      ...agency.copy,
      footer: { ...agency.copy.footer, join: "By the lake." },
    },
  };
}

export const firstOwners: Owner[] = [
  { slug: "leena", name: "Leena", line: "All six are hers." },
];

/** Typed in as somebody says it: "June to August only whole weeks, Saturday to
    Saturday, and a week costs six nights". */
const seasons = [
  { name: "before summer", from: "2027-05-01", until: "2027-05-31" },
  {
    name: "in summer",
    from: "2027-06-01",
    until: "2027-08-31",
    week: 720_00,
    changeOn: 6 as const,
  },
  { name: "in autumn", from: "2027-09-01", until: "2027-10-31" },
].map((season) => ({ ...season, night: 120_00 }));

export const firstHouses: Place[] = places.slice(0, 6).map((place, index) => ({
  slug: `cabin-${index + 1}`,
  name: `Cabin ${index + 1}`,
  line: "There is a boat, and the oars are behind the door.",
  owner: "leena",
  area: "The lake",
  sleeps: place.sleeps,
  dogs: "yes",
  facts: [],
  photos: [],
  seasons,
  fees: [{ name: "Cleaning, once", amount: 60_00, per: "stay" }],
  extras: [
    {
      name: "Bed linen, if you don’t bring your own",
      amount: 12_00,
      per: "person-stay",
    },
  ],
  rules: [],
}));
