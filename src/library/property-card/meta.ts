import { defineComponent } from "@/registry/define";

export default defineComponent({
  title: "Property Card",
  description:
    "A home for sale or rent with its price, beds, baths and area. A sign hangs over the photo and drops in again when the status changes.",
  category: "Cards",
  tags: [
    "real estate",
    "house",
    "home",
    "apartment",
    "listing",
    "for sale",
    "rent",
    "sold",
    "bedrooms",
    "estate agent",
  ],
  whenToUse: ["Listings from estate agents, letting agents and builders."],
  whenNotToUse: ["Nightly rentals. Use the Stay Card."],
  notes: [
    "The whole card is one link, so don't put buttons on it.",
    "Set closed with words such as Sold or Let. The sign's words always say it, not only the faded photo.",
    "Facts you leave out take no space.",
  ],
  version: "1.0.1",
  added: "2026-12-25",
  updated: "2026-12-26",
  options: {
    status: {
      type: "select",
      label: "Sign",
      values: ["For sale", "Under offer", "Sold"],
      default: "For sale",
    },
    price: {
      type: "slider",
      label: "Price",
      min: 90000,
      max: 1500000,
      step: 500,
      default: 348500,
    },
    beds: {
      type: "slider",
      label: "Beds",
      min: 1,
      max: 9,
      step: 1,
      default: 3,
    },
    areaUnit: {
      type: "select",
      label: "Area unit",
      values: ["sq ft", "m²"],
      default: "sq ft",
    },
  },
});
