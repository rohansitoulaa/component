import { defineComponent } from "@/registry/define";

export default defineComponent({
  title: "Map Contact",
  description:
    "A short form beside a map of the towns you go to. Pick one and the road from your yard draws itself.",
  category: "Sections",
  subCategory: "Contact",
  tags: [
    "contact",
    "map",
    "service area",
    "locations",
    "towns",
    "call back",
    "address and hours",
    "trades",
  ],
  whenToUse: [
    "You go to the customer, and the first question is how far.",
    "Three to eight towns around one place.",
  ],
  whenNotToUse: [
    "Customers come to you. A photo of the door and the address help more.",
    "A whole country. Nobody finds their town among fifty.",
  ],
  notes: [
    "Give it an action, a URL that takes a POST, and the form also works without scripts.",
    "Set photoFirst for people who came to send a photo, and about for what they picked on the page before.",
    "The map is any node, 4 wide and 3 high. The demo's is a drawing in the theme's colors, without a map service or a key.",
    "Positions are in percent, and roads are SVG paths on 400 by 300, so both fit whatever you draw.",
    "Without a map, or without a position for every town, the names of the towns stand in its place. Never guess a position.",
    "Set trap for a hidden field against bots. When it has something in it, send nothing and answer as if it failed, because a browser can fill it in too.",
    "Every town is on the list too, so nobody needs the map.",
    "The business, towns and numbers are made up.",
  ],
  version: "1.5.1",
  added: "2026-12-26",
  updated: "2026-12-26",
  preview: "page",
  options: {
    town: {
      type: "select",
      label: "Town",
      values: [
        "none",
        "Marrow Creek",
        "Tilden",
        "Upper Sawyer",
        "Halfway",
        "Pine Fork",
      ],
      default: "Tilden",
    },
    mapSide: {
      type: "select",
      label: "Map",
      values: ["end", "start"],
      default: "end",
    },
    drawRoad: { type: "switch", label: "Draw the road", default: true },
    closed: { type: "switch", label: "Closed today", default: false },
    sending: {
      type: "select",
      label: "Sending",
      values: ["works", "fails"],
      default: "works",
    },
  },
});
