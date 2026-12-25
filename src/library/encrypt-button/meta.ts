import { defineComponent } from "@/registry/define";

export default defineComponent({
  title: "Encrypt Button",
  description:
    "Scrambles its label into code on hover, then a passing band of light puts the letters back one by one.",
  category: "Buttons",
  subCategory: "Animated",
  tags: [
    "encrypt",
    "decrypt",
    "scramble",
    "code",
    "cipher",
    "hacker",
    "secret",
    "security",
    "text",
    "letters",
    "terminal",
    "privacy",
  ],
  whenToUse: [
    "Security, privacy or developer products.",
    "Short labels people already understand, such as Sign in.",
  ],
  whenNotToUse: [
    "Labels people must read quickly under pressure.",
    "Languages with joined letters, such as Arabic or Hindi, because the label is taken apart letter by letter.",
  ],
  notes: [
    "Screen readers always get the real label, and the button's width never changes.",
    "The label must be plain text.",
    "It plays once per hover, focus or tap. Reduced motion leaves the label alone.",
    "Labels stay on one line. Up to about 30 characters fit on a 320px phone, with the w-full class when it gets tight.",
  ],
  version: "1.0.0",
  added: "2026-12-25",
  updated: "2026-12-25",
  options: {
    duration: {
      type: "slider",
      label: "Duration",
      min: 300,
      max: 2500,
      step: 50,
      default: 850,
      unit: "ms",
    },
  },
});
