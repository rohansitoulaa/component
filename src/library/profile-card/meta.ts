import { defineComponent } from "@/registry/define";

export default defineComponent({
  title: "Profile Card",
  description:
    "A person with their photo, role and numbers. Follow grows into Following, and the follower count rolls.",
  category: "Cards",
  tags: [
    "profile",
    "person",
    "user",
    "avatar",
    "photo",
    "follow",
    "followers",
    "social",
    "team",
    "author",
  ],
  whenToUse: [
    "People someone can follow, such as artists, authors or members.",
  ],
  whenNotToUse: ["A long list of people. A plain row is easier to scan."],
  notes: [
    "Pass the followers without the viewer. Their own follow is added on top.",
    "The photo can have an empty alt, because the name is right beside it.",
  ],
  version: "1.0.0",
  added: "2026-12-25",
  updated: "2026-12-25",
});
