import { defineFont } from "@/registry/define-font";

export default defineFont({
  title: "Unbounded",
  description: "Very wide, round letters. One word fills a line.",
  group: "Headlines",
  tags: ["sans", "wide", "rounded", "game", "music", "crypto", "bold"],
  weights: [200, 300, 400, 500, 600, 700, 800, 900],
  headline: { weight: 700, tracking: "-0.03em" },
  line: "Doors at nine",
  sample: {
    headline: "Louder than last year",
    text: "Three stages, one field and no phone signal after the second gate. Bring boots and a friend who can find the car.",
  },
  whenToUse: [
    "Games, music and events.",
    "Names and titles of one to four words.",
  ],
  whenNotToUse: [
    "Text of any length, and anything small.",
    "Long names. On a phone they break after every word.",
  ],
  pairs: [
    { font: "figtree", as: "text" },
    { font: "geist-mono", as: "text" },
  ],
  licence: "https://github.com/google/fonts/blob/main/ofl/unbounded/OFL.txt",
  added: "2026-12-26",
});
