import { defineComponent } from "@/registry/define";

export default defineComponent({
  title: "Photo Gallery",
  description:
    "A wall of photos in their own shapes. Press one and it grows out of its place; close it and it goes back there.",
  category: "Sections",
  subCategory: "Photos",
  tags: [
    "photo gallery",
    "image gallery",
    "lightbox",
    "photo wall",
    "masonry",
    "image grid",
    "zoom photo",
  ],
  whenToUse: [
    "Work people want to look at closely: roofs, bowls, rooms, weddings.",
    "Photos of different shapes that shouldn’t all be cut to one.",
  ],
  whenNotToUse: [
    "Photos that tell something in order. Use Photo Carousel.",
    "Photos of one product. Product Detail has its own.",
  ],
  notes: [
    "Give every photo its real width and height. The wall is laid out from them before a single photo has loaded.",
    "Rows are always full, so there is never a gap at the end. A very tall or very wide photo is cut in the wall and whole when it is large.",
    "Back closes the large photo, on a phone as well, and stays on the page.",
    "Give each photo an href to its file. Without scripts the photo opens there.",
    "The business is made up.",
  ],
  version: "1.0.0",
  added: "2026-12-26",
  updated: "2026-12-26",
  preview: "page",
  options: {
    count: {
      type: "slider",
      label: "Photos",
      min: 1,
      max: 40,
      step: 1,
      default: 9,
    },
    size: {
      type: "select",
      label: "Size",
      values: ["small", "medium", "large"],
      default: "medium",
    },
    captions: { type: "switch", label: "Captions", default: true },
  },
});
