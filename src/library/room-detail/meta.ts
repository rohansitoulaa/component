import { defineComponent } from "@/registry/define";

export default defineComponent({
  title: "Room Detail",
  description:
    "The top of a page about one room: photos to swipe, the price, and the facts people ring about, down to the number of stairs.",
  category: "Sections",
  subCategory: "Hero",
  tags: [
    "room page",
    "hotel room",
    "room details",
    "accommodation",
    "guesthouse",
    "cabin",
    "photo gallery",
    "amenities",
  ],
  whenToUse: [
    "The page of one hotel room, cabin or holiday flat.",
    "Anything else that is let and has photos, a price and plain facts, such as a studio or a boat.",
  ],
  whenNotToUse: [
    "Something with sizes and a bag. Use Product Detail.",
    "Several rooms at once. Use Room List.",
  ],
  notes: [
    "Write the facts a brochure leaves out: how wide the bed is, how many stairs.",
    "On a phone the photos are 4:5. On a wider screen all but the first are 4:3, so set object-position for both.",
    "Load the first photo at once, with fetchPriority set to high.",
    "From a tablet up the words stay in view beside several photos, 64 to 80 pixels from the top. Change that if your header stays and is higher.",
    "The photos in the demo are of different places. A real room shows itself.",
    "The business, rooms and prices are made up.",
  ],
  version: "1.0.0",
  added: "2026-12-26",
  updated: "2026-12-26",
  preview: "page",
  height: "screen",
  options: {
    photos: {
      type: "slider",
      label: "Photos",
      min: 1,
      max: 4,
      step: 1,
      default: 4,
    },
    imageSide: {
      type: "select",
      label: "Photo side",
      values: ["start", "end"],
      default: "start",
    },
  },
});
