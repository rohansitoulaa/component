import { defineComponent } from "@/registry/define";

export default defineComponent({
  title: "Host Profile",
  description:
    "A host or a business as others see it: a wide picture, the rating with its count, since when, how fast they answer, and what they offer.",
  category: "Sections",
  subCategory: "Profile",
  tags: [
    "host profile",
    "seller profile",
    "business profile",
    "airbnb host",
    "landlord profile",
    "marketplace profile",
    "agent profile",
    "profile page",
    "listings",
  ],
  whenToUse: [
    "A marketplace or a booking site, where people look at who is behind a listing.",
  ],
  whenNotToUse: [
    "Somebody's own work. Use Maker Profile.",
    "The rooms of one hotel on its own site. Use Room List.",
    "A small card for one player or person. Use Player Card or Profile Card.",
  ],
  notes: [
    "Leave the rating out while there are none. It says so, and never shows an empty five stars. On a site without ratings set noRating to null as well.",
    "A listing takes a price a night, or once nights are picked the total with every fee in.",
    "Work out the rating, its count and the answer time on the server, from real reviews and messages.",
    "The hotel, the reviews and the prices are made up.",
  ],
  version: "1.1.0",
  added: "2026-12-26",
  updated: "2026-12-26",
  preview: "page",
  options: {
    cover: { type: "switch", label: "Picture", default: true },
    rating: { type: "switch", label: "Has reviews", default: true },
    shape: {
      type: "select",
      label: "Listings",
      values: ["square", "wide", "tall"],
      default: "square",
    },
    showFirst: {
      type: "slider",
      label: "Show first",
      min: 3,
      max: 6,
      step: 3,
      default: 3,
    },
  },
});
