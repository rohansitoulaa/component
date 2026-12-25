import { defineComponent } from "@/registry/define";

export default defineComponent({
  title: "Photo Hero",
  description:
    "One photo or video fills the screen. The words sit in its quiet part and a booking bar along the bottom.",
  category: "Sections",
  subCategory: "Hero",
  tags: [
    "hero",
    "full screen",
    "full bleed photo",
    "background image",
    "background video",
    "booking bar",
    "date search",
    "hotel",
    "restaurant",
    "travel",
  ],
  whenToUse: [
    "A place people want to be in: a hotel, a restaurant, a venue.",
    "When there is one photo with a large calm area, such as sky or water.",
  ],
  whenNotToUse: [
    "A busy photo. Words need somewhere quiet to stand.",
    "A product or a tool. Show the thing itself.",
  ],
  notes: [
    "Give the bar an action, the page with the results, and it also works without scripts.",
    "The section is always dark, so the words stay readable in both modes. Measure the contrast again for every new photo.",
    "Leave autoPlay off a video. The section starts it without sound, stops it off screen and leaves the poster for people who ask for less motion.",
    "HeroBookingBar is in the same file. Give it to children, or leave it out and use actions.",
    "The business, people and prices are made up.",
  ],
  version: "1.1.1",
  added: "2026-12-25",
  updated: "2026-12-26",
  preview: "page",
  height: "screen",
  options: {
    scrim: {
      type: "slider",
      label: "Darkness behind text",
      min: 70,
      max: 95,
      step: 5,
      default: 80,
      unit: "%",
    },
    textPosition: {
      type: "select",
      label: "Text",
      values: ["top", "bottom"],
      default: "top",
    },
    bookingBar: { type: "switch", label: "Booking bar", default: true },
  },
});
