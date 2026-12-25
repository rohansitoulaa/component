import { defineComponent } from "@/registry/define";

export default defineComponent({
  title: "Avatar",
  description:
    "A small picture of a person, or their initials when there is no picture. A group overlaps and ends in a number, such as +4.",
  category: "Data",
  tags: [
    "avatar",
    "avatar group",
    "initials",
    "profile picture",
    "user photo",
    "user icon",
    "stacked avatars",
    "team members",
    "face pile",
    "facepile",
  ],
  whenToUse: [
    "Next to a name, in a list, a table or a comment.",
    "A group, to show at a glance how many people are in something.",
  ],
  whenNotToUse: [
    "A whole profile, with a role and numbers. Use Profile Card.",
    "Alone, where people have to know who it is. Put the name beside it.",
  ],
  notes: [
    "AvatarGroup comes with it, from the same file. Give it people, and total when you only have the first few.",
    "The initials show until the picture is there, and stay when it fails.",
    "The size goes in size, not in className, because the group works out its overlap from it.",
    "Beside a visible name, pass aria-hidden, so the name isn't read twice.",
  ],
  version: "1.0.0",
  added: "2026-12-26",
  updated: "2026-12-26",
  options: {
    size: {
      type: "select",
      label: "Size",
      values: ["sm", "md", "lg", "xl"],
      default: "md",
    },
    shape: {
      type: "select",
      label: "Shape",
      values: ["circle", "square"],
      default: "circle",
    },
  },
});
