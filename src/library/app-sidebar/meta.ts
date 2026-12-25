import { defineComponent } from "@/registry/define";

export default defineComponent({
  title: "App Sidebar",
  description:
    "The pages of an app down the side, in groups, with how much waits in each. It folds to icons, and is a drawer on a phone.",
  category: "Sections",
  subCategory: "App",
  tags: [
    "sidebar",
    "side navigation",
    "sidebar menu",
    "dashboard sidebar",
    "admin sidebar",
    "collapsible sidebar",
    "app shell",
    "dashboard layout",
    "nav rail",
  ],
  whenToUse: [
    "An app or a dashboard with five to twenty pages that people move between all day.",
  ],
  whenNotToUse: [
    "A website. Use one of the headers.",
    "Three or four parts of one page. Use Tabs.",
  ],
  notes: [
    "The page goes inside it, as children.",
    "The choice to fold it is kept in the browser. A small script restores it before anything is drawn, so nothing jumps. With a Content Security Policy, pass the nonce.",
    "The menu button also opens the drawer before the scripts have loaded, in browsers that know the command attribute.",
    "Two sidebars in one app need a different rememberAs each.",
    "To put the menu button in your own header, turn phoneBar off and use AppSidebarButton, from the same file.",
    "The people and places are made up.",
  ],
  version: "1.0.1",
  added: "2026-12-26",
  updated: "2026-12-26",
  preview: "page",
  height: "screen",
  options: {
    defaultFolded: { type: "switch", label: "Folded", default: false },
    phoneBar: { type: "switch", label: "Bar on a phone", default: true },
    speed: {
      type: "slider",
      label: "Speed",
      min: 100,
      max: 400,
      step: 20,
      default: 220,
      unit: "ms",
    },
  },
});
