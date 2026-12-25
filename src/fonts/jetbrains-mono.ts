import { defineFont } from "@/registry/define-font";

export default defineFont({
  title: "JetBrains Mono",
  description: "Tall letters made for reading code all day.",
  group: "Code and numbers",
  tags: ["mono", "monospace", "code", "programming", "editor", "documentation"],
  weights: [100, 200, 300, 400, 500, 600, 700, 800],
  headline: { weight: 600, tracking: "-0.03em" },
  line: "const total = items.length * 12;",
  sample: {
    headline: "Read the error first",
    text: "It says which line, which file and what it expected. Copy the last sentence into the search box before you change anything.",
  },
  whenToUse: [
    "Code blocks and documentation.",
    "Mixed letters and numbers: 0 and O, 1 and l are easy to tell apart.",
  ],
  whenNotToUse: ["Large headlines, unless the page is about code."],
  pairs: [
    { font: "inter", as: "both" },
    { font: "space-grotesk", as: "headline" },
  ],
  licence:
    "https://github.com/google/fonts/blob/main/ofl/jetbrainsmono/OFL.txt",
  added: "2026-12-26",
});
