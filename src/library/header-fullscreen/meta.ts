import { defineComponent } from "@/registry/define";

export default defineComponent({
  title: "Fullscreen Menu Header",
  description:
    "A name, one button and a menu that fills the screen with large links. The picture beside them follows the link you point at.",
  category: "Sections",
  subCategory: "Header",
  tags: [
    "header",
    "fullscreen menu",
    "full screen navigation",
    "overlay menu",
    "hamburger menu",
    "circle reveal",
    "image menu",
    "hotel",
  ],
  whenToUse: [
    "A site with a few pages, where the first picture should be left alone.",
    "When there is one line worth saying every day, such as hours or tides.",
  ],
  whenNotToUse: [
    "People come to do something quickly. Show the links with Simple Header.",
    "More than six pages.",
  ],
  notes: [
    "The bar lies over the top of the page. Put it in a box with position relative, before a picture that is calm there.",
    "Pictures show from 1024 pixels up, and only load once the menu is opened.",
    "tone is the ground of the menu. barTone is for the words over your picture.",
    "The business is made up.",
  ],
  version: "1.0.1",
  added: "2026-12-26",
  updated: "2026-12-26",
  preview: "page",
  height: "screen",
  options: {
    pictures: { type: "switch", label: "Pictures", default: true },
    origin: {
      type: "select",
      label: "Opens from",
      values: ["button", "top"],
      default: "button",
    },
    tone: {
      type: "select",
      label: "Ground",
      values: ["dark", "light"],
      default: "dark",
    },
  },
});
